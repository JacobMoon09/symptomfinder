/* Symptom Finder — Find Care Near You (self-contained module).
   Carries over sidebar state (symptoms + pains + age/sex via localStorage),
   lets the user keep editing, then builds Google Maps care links.
   No API key: Maps itself shows the ranked nearby list. */
(function () {
  if (!document.getElementById("fcApp")) return;

  // translation shim (same idiom as script.js/search.js): uses i18n.js when present,
  // else falls back to the English passed in. T1 also fills a single {x} placeholder.
  function T(k, en) { return (window.SF_t ? window.SF_t(k, en) : en); }
  // severity order for the ranking tiebreak (see the sort in the ranker)
  var SEV_ORDER = { g: 0, y: 1, r: 2 };
  function T1(k, en, x) { return T(k, en).replace("{x}", x); }

  if (window.SF_CONFIG && window.SF_CONFIG.careFinder === false) {
    document.getElementById("fcApp").innerHTML =
      '<div class="fc-loading">' + T("fc_off", "The care finder is currently turned off.") + "</div>";
    return;
  }

  // escape any third-party text (OpenStreetMap/Places names + addresses) before it
  // goes into innerHTML, to prevent DOM-based XSS from crafted place data.
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var DB = null, chosen = [], age = "adult", sex = "all";
  // resolved = the human-readable address actually in use right now (shown to the user);
  // usingTyped = true when the typed address overrides an earlier GPS fix.
  var loc = { lat: null, lng: null, text: "", resolved: "", usingTyped: false };
  var KEY = (window.SF_CONFIG && window.SF_CONFIG.placesApiKey) || "";
  var OSM = !KEY && (window.SF_CONFIG ? window.SF_CONFIG.osmFinder !== false : true);
  var OSM_MS = (window.SF_CONFIG && window.SF_CONFIG.osmTimeoutMs) || 30000;
  var USE_LIST = KEY || OSM;   // show an inline facility list vs. a plain Maps link
  var PBAND = function (v) { return v <= 3 ? "mild" : (v <= 6 ? "mod" : "sev"); };

  function haversine(la1, lo1, la2, lo2) {
    var R = 6371, dLa = (la2 - la1) * Math.PI / 180, dLo = (lo2 - lo1) * Math.PI / 180;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) +
      Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function fmtDist(km) { if (km == null) return ""; var mi = km * 0.621371; return (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + " mi"; }

  // Google Places API (New) — Text Search. Returns up to 5 nearby facilities.
  function getPlaces(term) {
    if (!KEY) return Promise.reject("no-key");
    if (loc.lat == null && !loc.text) return Promise.reject("no-location");
    var body = { maxResultCount: 5, textQuery: term };
    if (loc.lat != null) body.locationBias = { circle: { center: { latitude: loc.lat, longitude: loc.lng }, radius: 25000 } };
    else body.textQuery = term + " near " + loc.text;
    return fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY,
        "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.location,places.id" },
      body: JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw "http-" + r.status; return r.json(); }).then(function (j) {
      var places = (j.places || []).map(function (p) {
        var lat = p.location && p.location.latitude, lng = p.location && p.location.longitude;
        return { name: (p.displayName && p.displayName.text) || T("fc_facility", "Care facility"), addr: p.formattedAddress || "",
          id: p.id, lat: lat, lng: lng, dist: (loc.lat != null && lat != null) ? haversine(loc.lat, loc.lng, lat, lng) : null };
      });
      places.sort(function (a, b) { return (a.dist == null ? 1e9 : a.dist) - (b.dist == null ? 1e9 : b.dist); });
      return places.slice(0, 5);
    });
  }
  function dirUrl(p) {
    var u = "https://www.google.com/maps/dir/?api=1";
    if (loc.lat != null) u += "&origin=" + loc.lat + "," + loc.lng;
    var dest = (p.lat != null && p.lng != null) ? (p.lat + "," + p.lng) : (p.name + " " + p.addr);
    u += "&destination=" + encodeURIComponent(dest);
    if (p.id) u += "&destination_place_id=" + encodeURIComponent(p.id);
    return u;
  }

  /* ---- free OpenStreetMap finder (no key / no card) ---- */
  function withTimeout(promise, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej("timeout"); }, ms);
      promise.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  /* Which location wins: a typed address always overrides the GPS fix (the user typed
     it on purpose). getCoords() and the displayed status both read this one function,
     so what we search is always what we show. */
  function typedWins() { return !!(loc.text && loc.usingTyped); }
  function getCoords() {
    if (loc.lat != null && !typedWins()) return Promise.resolve({ lat: loc.lat, lng: loc.lng });
    if (loc.text) return fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(loc.text))
      .then(function (r) { return r.json(); })
      .then(function (a) {
        if (a && a[0]) {
          if (a[0].display_name) { loc.resolved = a[0].display_name; paintLocStatus(); }
          return { lat: parseFloat(a[0].lat), lng: parseFloat(a[0].lon) };
        }
        throw "geocode-failed";
      });
    if (loc.lat != null) return Promise.resolve({ lat: loc.lat, lng: loc.lng });
    return Promise.reject("no-location");
  }

  /* Turn the GPS fix into a readable address so the user can see exactly where we are
     searching, rather than a bare "using your current location". Falls back to the
     coordinates if the lookup fails — it never blocks the search. */
  function reverseGeocode() {
    if (loc.lat == null) return;
    loc.resolved = "";
    paintLocStatus();
    fetch("https://nominatim.openstreetmap.org/reverse?format=json&zoom=14&lat=" + loc.lat + "&lon=" + loc.lng)
      .then(function (r) { return r.json(); })
      .then(function (j) { loc.resolved = (j && j.display_name) ? j.display_name : ""; paintLocStatus(); })
      .catch(function () { loc.resolved = ""; paintLocStatus(); });
  }
  function osmFilters(term) {
    term = term.toLowerCase();
    if (term.indexOf("pharmacy") >= 0) return ["[amenity=pharmacy]", "[healthcare=pharmacy]"];
    if (term.indexOf("emergency") >= 0) return ["[amenity=hospital]"];
    if (term.indexOf("urgent") >= 0) return ["[healthcare=urgent_care]", "[amenity=clinic]"];
    if (term.indexOf("primary") >= 0 || term.indexOf("walk-in") >= 0) return ["[amenity=clinic]", "[amenity=doctors]"];
    return ["[amenity=hospital]", "[amenity=clinic]", "[amenity=doctors]"]; // specialties → nearby medical facilities
  }
  function overpass(term, lat, lng) {
    var R = 16000, q = "[out:json][timeout:25];(";
    osmFilters(term).forEach(function (f) { q += "nwr" + f + "(around:" + R + "," + lat + "," + lng + ");"; });
    q += ");out center 60;";
    return fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: q })
      .then(function (r) { if (!r.ok) throw "http-" + r.status; return r.json(); })
      .then(function (j) {
        var seen = {}, places = [];
        (j.elements || []).forEach(function (el) {
          var t = el.tags || {}; if (!t.name) return;
          var la = el.lat != null ? el.lat : (el.center && el.center.lat);
          var lo = el.lon != null ? el.lon : (el.center && el.center.lon);
          if (la == null) return;
          var key = t.name + "|" + la.toFixed(3) + "|" + lo.toFixed(3); if (seen[key]) return; seen[key] = 1;
          var addr = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
          if (t["addr:city"]) addr = (addr ? addr + ", " : "") + t["addr:city"];
          places.push({ name: t.name, addr: addr, lat: la, lng: lo, dist: haversine(lat, lng, la, lo) });
        });
        places.sort(function (a, b) { return a.dist - b.dist; });
        return places.slice(0, 5);
      });
  }
  function getPlacesOSM(term) { return getCoords().then(function (c) { return overpass(term, c.lat, c.lng); }); }

  /* Symptom -> OTC category, mapped ONLY where the OTC guide (otc.html) already
     documents a sourced option for that symptom. Anything not listed here gets no OTC
     suggestion. Categories only: never a brand, never a dose. These are surfaced only
     at the green (self-care) level — see renderPlan(). */
  var OTC_FOR = {
    "pain-back-pain": "pain",
    "pain-tension-type-headache": "pain",
    "pain-migraine": "pain",
    "pain-muscle-aches-myalgia": "pain",
    "pain-joint-pain-arthralgia": "pain",
    "pain-neck-pain": "pain",
    "fever-fever": "pain",
    "respiratory-sore-throat": "pain",
    "respiratory-nasal-congestion": "congestion",
    "respiratory-persistent-cough": "cough",
    "skin-hives-urticaria": "allergy",
    "skin-itching-pruritus": "allergy",
    "skin-rash": "skin",
    "skin-dry-flaky-or-scaly-skin": "skin",
    "digestive-heartburn-indigestion": "heartburn",
    "digestive-diarrhea": "diarrhea",
    "digestive-constipation": "constipation"
  };
  var OTC_EN = { pain: "Pain & fever", allergy: "Allergy & itching", congestion: "Nasal congestion",
    cough: "Cough & cold", heartburn: "Heartburn & indigestion", diarrhea: "Diarrhea",
    constipation: "Constipation", skin: "Skin care" };

  function ls(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function setLs(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  // conditions the user says they already have (added directly), as ailment `q` values
  var chosenAil = [];
  function load() {
    try { chosen = JSON.parse(localStorage.getItem("sf-symptoms")) || []; } catch (e) { chosen = []; }
    chosen = chosen.map(function (c) { return typeof c === "string" ? { id: c, pain: null } : c; });
    try { chosenAil = JSON.parse(localStorage.getItem("sf-ailments")) || []; } catch (e) { chosenAil = []; }
    if (!Array.isArray(chosenAil)) chosenAil = [];
    age = ls("sf-age", "adult"); sex = ls("sf-sex", "all"); loc.text = ls("sf-loc", "");
    loc.usingTyped = !!loc.text;
  }
  function save() { setLs("sf-symptoms", JSON.stringify(chosen)); }
  function saveAil() { setLs("sf-ailments", JSON.stringify(chosenAil)); }
  function ailByQ(q) { if (!DB) return null; for (var i = 0; i < DB.ailments.length; i++) if (DB.ailments[i].q === q) return DB.ailments[i]; return null; }
  function hasAil(q) { return chosenAil.indexOf(q) >= 0; }
  function symptomById(id) { return DB && DB.symptoms.filter(function (s) { return s.id === id; })[0]; }
  /* The symptom DB is English-only; translated names/descriptions live in the body
     dictionary (lang/<code>.json, keys sym.<id>.n / sym.<id>.d). Mirrors script.js. */

  /* Lay-term search aliases (symptom record `.a`). People search "throwing up", not
     "Nausea & Vomiting" — measured, these take realistic lay searches from 32%% to 100%%
     hit-rate. Search synonyms only: never displayed, never a medical claim.
     Two directions: the alias contains the query ("cough" finds "hacking cough"), and a
     long query contains the alias ("my stomach ache is bad" finds "stomach ache"). The
     >=4 length guard stops tiny aliases matching inside unrelated words. */
  function aliasHit(s, q) {
    if (!s || !s.a || !q) return false;
    for (var i = 0; i < s.a.length; i++) {
      var a = s.a[i];
      if (a.indexOf(q) >= 0) return true;
      if (a.length >= 4 && q.indexOf(a) >= 0) return true;
    }
    return false;
  }

  function symName(s) { return s ? (window.SF_bt ? window.SF_bt("sym." + s.id + ".n", s.name) : s.name) : ""; }
  function symDesc(s) { return s ? (window.SF_bt ? window.SF_bt("sym." + s.id + ".d", s.desc) : s.desc) : ""; }
  function nameOf(id) { var s = symptomById(id); return s ? symName(s) : id; }
  // translated ailment name (record carries `k`) + specialty/care labels; mirrors script.js

  /* ---- finding a CONDITION by the words people actually use -------------------------
     Symptoms carry 397 lay-term aliases; ailments carried none, so they matched only an
     exact substring of their display name. Typing "IBS", "piles" or "high blood pressure"
     returned nothing, which reads as "conditions can't be added at all" — the exact
     complaint this fixes. Three additions, all English-side only (like symptom aliases):
       * normalisation, so a straight apostrophe finds "Swimmer’s Ear" and punctuation
         in "Guillain-Barré" doesn't block a match;
       * initials, so IBS / DVT / UTI / PID find the full name;
       * a curated lay-term map, every target verified to exist in the ailment DB.        */
  var AIL_ALIAS = {
    "acid reflux": "gerd",
    "b12": "vitamin b12 deficiency",
    "bladder infection": "urinary tract infection",
    "blood clot": "deep vein thrombosis",
    "bp": "high blood pressure",
    "carpal tunnel": "carpal tunnel syndrome",
    "chest infection": "pneumonia",
    "clot": "deep vein thrombosis",
    "cold sore": "cold sores",
    "copd": "copd",
    "dementia": "dementia",
    "dvt": "deep vein thrombosis",
    "enlarged prostate": "enlarged prostate",
    "food poisoning": "gastroenteritis",
    "frozen shoulder": "rotator cuff tear",
    "gall stones": "gallstones",
    "gallbladder": "gallstones",
    "gerd": "gerd",
    "glandular fever": "mononucleosis",
    "gord": "gerd",
    "hay fever": "allergic rhinitis",
    "heartburn": "gerd",
    "high blood pressure": "high blood pressure",
    "hypertension": "high blood pressure",
    "ibd": "inflammatory bowel disease",
    "ibs": "irritable bowel syndrome",
    "iron deficiency": "anemia",
    "kidney infection": "kidney infection",
    "kidney stone": "kidney stones",
    "low iron": "anemia",
    "mini stroke": "stroke",
    "ocd": "obsessive-compulsive disorder",
    "overactive thyroid": "hyperthyroidism",
    "pcos": "polycystic ovary syndrome",
    "pid": "pelvic inflammatory disease",
    "piles": "hemorrhoids",
    "prostate": "enlarged prostate",
    "psoriatic": "psoriasis",
    "ptsd": "post-traumatic stress disorder",
    "reflux": "gerd",
    "rheumatoid": "rheumatoid arthritis",
    "sciatica": "sciatica",
    "shingles": "shingles",
    "sinus infection": "sinusitis",
    "sleep apnoea": "sleep apnea",
    "stomach bug": "gastroenteritis",
    "sugar": "diabetes",
    "tummy bug": "gastroenteritis",
    "underactive thyroid": "hypothyroidism",
    "uti": "urinary tract infection",
    "water infection": "urinary tract infection",
    "wear and tear arthritis": "osteoarthritis"
  };
  function ailNorm(s) {
    return String(s || "").toLowerCase().replace(/[\u2019'`]/g, "")
      .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function ailInitials(s) {
    var w = ailNorm(s).split(" ").filter(function (x) { return x.length > 2; });
    return w.length > 1 ? w.map(function (x) { return x.charAt(0); }).join("") : "";
  }
  function ailWordHit(hay, nq) {
    // Short queries must hit a WHOLE word. A bare substring made "uti" match
    // "Hirs(uti)sm" and "pid" match "E(pid)idymitis" — confident-looking nonsense.
    if (nq.length > 4) return hay.indexOf(nq) >= 0;
    var w = hay.split(" ");
    for (var i = 0; i < w.length; i++) if (w[i] === nq) return true;
    return false;
  }
  /* Rank symptom hits before truncating. The list was previously sliced to 8 in raw
     database order, so a genuine match could be silently cut off by weaker ones that
     happened to sit earlier in the file — "trouble" put "Difficulty Getting or Keeping an
     Erection" 11th and it never appeared, even though the nav search (which scores its
     results) found it fine. Order: exact name, name prefix, name contains, description,
     alias-only. `ailNorm` is a shared normaliser, not ailment-specific. */
  function symRankKey(s, q) {
    var nq = ailNorm(q), n = ailNorm(symName(s)), en = ailNorm(s.name);
    if (n === nq || en === nq) return 0;
    if (n.indexOf(nq) === 0 || en.indexOf(nq) === 0) return 1;
    if (n.indexOf(nq) >= 0 || en.indexOf(nq) >= 0) return 2;
    if (ailNorm(symDesc(s)).indexOf(nq) >= 0 || ailNorm(s.desc).indexOf(nq) >= 0) return 3;
    return 4;
  }

  function ailMatch(a, q) {
    var nq = ailNorm(q);
    if (!nq) return false;
    if (ailWordHit(ailNorm(ailName(a)), nq)) return true;   // translated name
    if (ailWordHit(ailNorm(a.name), nq)) return true;       // English name
    if (ailWordHit(ailNorm(a.q), nq)) return true;          // search key
    if (nq.length >= 3 && ailInitials(a.name) === nq) return true;
    return AIL_ALIAS[nq] === a.q;
  }
  /* Rank an exact or leading name match above a mid-string one. */
  function ailRankKey(a, q) {
    var n = ailNorm(ailName(a)) || ailNorm(a.name), nq = ailNorm(q);
    return n === nq ? 0 : n.indexOf(nq) === 0 ? 1 : 2;
  }
  function ailName(a) { return a ? (window.SF_bt ? window.SF_bt(a.k, a.name) : a.name) : ""; }
  function medLabel(v) {
    if (!v) return "";
    return T("med_" + String(v).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""), v);
  }
  function chosenEntry(id) { for (var i = 0; i < chosen.length; i++) if (chosen[i].id === id) return chosen[i]; return null; }
  function defaultPain(s) { return s ? Math.round((s.pmin + s.pmax) / 2) : 5; }

  /* Body-region boost — mirrors script.js. Regions come from the SYMPTOM tags
     (data-symptoms.html `.r`), never invented per-ailment tags. It is a BOOST, never a
     filter: selecting a region must not hide a serious match. Systemic symptoms carry no
     region, so ailments matched only through them get no boost rather than a penalty. */
  var REGION_BOOST = 0.8;
  function regionBoost(a) {
    var sel = (window.SF_regions ? window.SF_regions() : []);
    if (!sel.length) return 0;
    for (var i = 0; i < a.symptoms.length; i++) {
      if (!chosenEntry(a.symptoms[i].id)) continue;
      var s = symptomById(a.symptoms[i].id);
      if (!s || !s.r) continue;
      for (var k = 0; k < s.r.length; k++) if (sel.indexOf(s.r[k]) >= 0) return REGION_BOOST;
    }
    return 0;
  }

  function rank() {
    return DB.ailments.map(function (a) {
      var m = 0, painFit = 0, maxPain = 0;
      a.symptoms.forEach(function (link) {
        var ce = chosenEntry(link.id);
        if (ce) {
          m++;
          var p = ce.pain == null ? (link.pmin + link.pmax) / 2 : ce.pain;
          if (p > maxPain) maxPain = p;
          var fit = (p >= link.pmin && p <= link.pmax) ? 1
            : Math.max(0, 1 - (p < link.pmin ? link.pmin - p : p - link.pmax) / 5);
          painFit += fit;
        }
      });
      var avgFit = m ? painFit / m : 0, boost = 0;
      if (age !== "all" && a.age && a.age.indexOf(age) >= 0) boost += 0.3;
      if (sex !== "all" && a.sex && a.sex.indexOf(sex) >= 0) boost += 0.3;
      boost += regionBoost(a);
      // maxPain = worst intensity the user reported among this ailment's symptoms;
      // emergencyMatch() uses it to tell "chest pain 2/10" from "chest pain 9/10".
      return { a: a, m: m, avgFit: avgFit, maxPain: maxPain, score: m * 10 + avgFit * 3 + boost };
    }).filter(function (x) { return x.m > 0 && !x.a.isSymptom; }).sort(function (x, y) {
      // On equal score, lead with the less-severe cause (mirrors script.js — see note there).
      return (y.score - x.score) || (SEV_ORDER[x.a.sev] - SEV_ORDER[y.a.sev]) ||
        (x.a.name < y.a.name ? -1 : x.a.name > y.a.name ? 1 : 0);
    });
  }

  /* ---------------- editor (left panel) ---------------- */
  function renderEditor() {
    var box = document.getElementById("fcEditor");
    // labels reuse the chrome keys the sidebar/category selectors already translate
    var AGE = [["all","opt_general","General"],["infant","opt_infant","Infant"],["child","opt_child","Child"],
      ["teen","opt_teen","Teen"],["adult","opt_adult","Adult"],["senior","opt_senior","65+"]];
    var SEX = [["all","opt_all","All"],["female","opt_female","Female"],["male","opt_male","Male"]];
    function row(dim, opts, cur) {
      var lab = dim === "age" ? T("lbl_age", "Age") : T("lbl_sex", "Sex");
      return '<div class="fc-selrow" data-dim="' + dim + '"><span class="lab">' + lab + '</span>' +
        opts.map(function (o) {
          return '<button data-val="' + o[0] + '" class="' + (o[0] === cur ? "active" : "") + '">' + T(o[1], o[2]) + "</button>";
        }).join("") + "</div>";
    }
    box.innerHTML =
      '<div class="fc-sub">' + T("fc_aboutyou", "About you") + "</div>" + row("age", AGE, age) + row("sex", SEX, sex) +
      '<div data-bodymap></div>' +
      '<div class="fc-sub">' + T("fc_yoursymptoms", "Your symptoms") + "</div>" +
      '<input type="text" class="fc-search" id="fcSearch" placeholder="' +
        esc(T("sc_search_all", "Search symptoms or conditions…")) + '" autocomplete="off">' +
      '<div class="fc-results" id="fcResults"></div>' +
      '<div id="fcConditions"></div>' +
      '<div id="fcChips"></div>';
    box.querySelectorAll(".fc-selrow").forEach(function (r) {
      var dim = r.getAttribute("data-dim");
      r.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-val]"); if (!b) return;
        var v = b.getAttribute("data-val");
        if (dim === "age") { age = v; setLs("sf-age", v); } else { sex = v; setLs("sf-sex", v); }
        r.querySelectorAll("button").forEach(function (x) { x.classList.toggle("active", x.getAttribute("data-val") === v); });
        renderPlan();
      });
    });
    // renderEditor runs after the symptom DB resolves — i.e. after body-map.js has
    // already done its initial mountAll() sweep — so mount the fresh node explicitly
    if (window.SF_bodyMap) window.SF_bodyMap.mountAll();
    var search = box.querySelector("#fcSearch");
    search.addEventListener("input", function () { renderResults(search.value.trim().toLowerCase()); });
    renderConditions();
    renderChips();
  }
  function renderResults(q) {
    var box = document.getElementById("fcResults");
    if (!q) { box.className = "fc-results"; box.innerHTML = ""; return; }
    var hits = DB.symptoms.filter(function (s) {
      // match translated text AND English, so an English term still finds a symptom
      // while the UI is in another language
      return !chosenEntry(s.id) && (
        symName(s).toLowerCase().indexOf(q) >= 0 || symDesc(s).toLowerCase().indexOf(q) >= 0 ||
        s.name.toLowerCase().indexOf(q) >= 0 || (s.desc && s.desc.toLowerCase().indexOf(q) >= 0) ||
        aliasHit(s, q));
    }).sort(function (a, b) { return symRankKey(a, q) - symRankKey(b, q); }).slice(0, 8);
    // real ailments (conditions) the user can add as a known diagnosis
    var ailHits = DB.ailments.filter(function (a) {
      return !a.isSymptom && !hasAil(a.q) && ailMatch(a, q);
    }).sort(function (x, y) { return ailRankKey(x, q) - ailRankKey(y, q); }).slice(0, 5);
    box.className = "fc-results show";
    box.innerHTML = (hits.length || ailHits.length) ? "" : '<div class="fc-opt">' + T("sc_nomatch_word", "No match — try another word.") + "</div>";
    hits.forEach(function (s) {
      var b = document.createElement("button"); b.className = "fc-opt";
      b.innerHTML = "🔎 <b>" + symName(s) + '</b> <span class="cat">· ' + medLabel(s.catLabel) + "</span>";
      b.addEventListener("click", function () {
        chosen.push({ id: s.id, pain: defaultPain(s) }); save();
        document.getElementById("fcSearch").value = ""; renderResults(""); renderChips(); renderPlan();
      });
      box.appendChild(b);
    });
    ailHits.forEach(function (a) {
      var b = document.createElement("button"); b.className = "fc-opt fc-opt-cond";
      b.innerHTML = "🩺 <b>" + ailName(a) + '</b> <span class="cat">· ' + T("cond_result", "condition") + "</span>";
      b.addEventListener("click", function () {
        chosenAil.push(a.q); saveAil();
        document.getElementById("fcSearch").value = ""; renderResults(""); renderConditions(); renderPlan();
      });
      box.appendChild(b);
    });
  }

  /* Chips for conditions the user added directly (Find Care editor). */
  function renderConditions() {
    var box = document.getElementById("fcConditions"); if (!box) return;
    if (!chosenAil.length) { box.innerHTML = ""; return; }
    var html = '<div class="fc-cond-t">' + T("cond_heading", "Conditions you have") + "</div><div class=\"fc-cond-list\">";
    chosenAil.forEach(function (q) {
      var a = ailByQ(q); if (!a) return;
      html += '<span class="fc-cond care-' + a.sev + '"><span class="sev sev-' + a.sev + '"></span>' +
        '<span class="nm">' + esc(ailName(a)) + '</span>' +
        '<span class="sp">' + esc(medLabel(a.specShort)) + '</span>' +
        '<button class="rm" data-q="' + esc(q) + '" title="' + esc(T("fc_remove", "Remove")) + '">×</button></span>';
    });
    box.innerHTML = html + "</div>";
    box.querySelectorAll(".fc-cond .rm").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-q");
        chosenAil = chosenAil.filter(function (x) { return x !== q; });
        saveAil(); renderConditions(); renderPlan();
      });
    });
  }
  function renderChips() {
    var box = document.getElementById("fcChips");
    if (!chosen.length) {
      box.innerHTML = '<div class="fc-empty">' +
        T("fc_nosymptoms", "No symptoms yet. Add what you’re experiencing above — or open the Symptom Checker on any page first.") + "</div>";
      return;
    }
    box.innerHTML = "";
    chosen.forEach(function (entry) {
      var s = symptomById(entry.id); if (!s) return;
      if (entry.pain == null) entry.pain = defaultPain(s);
      var chip = document.createElement("div"); chip.className = "fc-chip";
      chip.innerHTML =
        '<div class="top"><span class="nm">' + symName(s) + '</span><button class="rm" title="' +
          esc(T("fc_remove", "Remove")) + '">×</button></div>' +
        '<div class="ds">' + symDesc(s) + '</div>' +
        '<div class="fc-painrow"><span class="pl">' + T("sc_yourpain", "Your pain") + "</span>" +
          '<input type="range" min="1" max="10" value="' + entry.pain + '" class="fc-pain">' +
          '<span class="pv lvl lvl-' + PBAND(entry.pain) + '">' + entry.pain + '</span></div>';
      chip.querySelector(".rm").addEventListener("click", function () {
        chosen = chosen.filter(function (x) { return x.id !== entry.id; }); save(); renderChips(); renderPlan();
      });
      var rng = chip.querySelector(".fc-pain"), pv = chip.querySelector(".pv");
      rng.addEventListener("input", function () {
        entry.pain = parseInt(rng.value, 10); pv.textContent = entry.pain;
        pv.className = "pv lvl lvl-" + PBAND(entry.pain); save(); renderPlan();
      });
      box.appendChild(chip);
    });
  }

  /* ---------------- care plan (right panel) ---------------- */
  function mapsUrl(term) {
    var t = encodeURIComponent(term);
    if (loc.lat != null && loc.lng != null)
      return "https://www.google.com/maps/search/" + t + "/@" + loc.lat + "," + loc.lng + ",13z";
    if (loc.text) return "https://www.google.com/maps/search/" + encodeURIComponent(term + " near " + loc.text);
    return "https://www.google.com/maps/search/" + t;
  }
  function mapsFallback(term, label, msg) {
    return '<div class="fc-note">' + msg + "</div>" +
      '<a class="fc-map" href="' + mapsUrl(term) + '" target="_blank" rel="noopener">🗺️ ' +
      esc(T1("fc_findmaps", "Find {x} near you", label)) + " &rsaquo;</a>";
  }
  /* Always state the location actually being searched right now. A typed address wins
     over a GPS fix, so say so plainly instead of claiming "using your current location"
     while quietly searching somewhere else. */
  function locStatusHtml() {
    var shown = "";
    if (typedWins()) shown = loc.resolved || loc.text;
    else if (loc.lat != null) shown = loc.resolved || (loc.lat.toFixed(4) + ", " + loc.lng.toFixed(4) +
      " (" + T("fc_using_gps", "your device’s GPS position") + ")");
    else if (loc.text) shown = loc.resolved || loc.text;
    if (!shown) return "";
    var note = (typedWins() && loc.lat != null)
      ? '<div class="fc-locnote">' + T("fc_typed_wins", "Typed address is being used instead of your GPS position.") + "</div>" : "";
    return '<div class="fc-locstatus"><span class="lbl">' + T("fc_using", "Using this location now:") +
      '</span> <b>' + esc(shown) + "</b>" + note + "</div>";
  }
  function paintLocStatus() {
    var host = document.querySelector(".fc-loc"); if (!host) return;
    var cur = host.querySelector(".fc-locstatus");
    var html = locStatusHtml();
    if (!html) { if (cur) cur.parentNode.removeChild(cur); return; }
    if (cur) { cur.outerHTML = html; } else { host.insertAdjacentHTML("beforeend", html); }
  }
  function locBox() {
    return '<div class="fc-loc">' +
      '<button class="fc-locbtn" id="fcGeo">📍 ' + T("fc_uselocation", "Use my location") + "</button>" +
      '<div class="fc-or">' + T("fc_ortype", "— or type it —") + "</div>" +
      '<input class="fc-locinput" id="fcLoc" placeholder="' + esc(T("fc_loc_ph", "City, State or full address (e.g. Boston, MA)")) +
        '" value="' + esc(loc.text || "") + '">' +
      locStatusHtml() + "</div>";
  }
  function optionCard(o, top) {
    var t = o.term.replace(/"/g, "&quot;");
    var lab = o.label.replace(/"/g, "&quot;");
    var icon = o.cls === "ph" ? "💊" : "🏥";
    var action = USE_LIST
      ? '<button class="fc-map ' + (o.cls || "") + ' fc-shownear" data-term="' + t + '" data-label="' + lab + '">' + icon + " " +
          esc(T1("fc_shownear", "Show {x} near me", o.label)) + " &rsaquo;</button>" +
        '<div class="fc-places"></div>' +
        '<a class="fc-maplink" data-term="' + t + '" href="' + mapsUrl(o.term) + '" target="_blank" rel="noopener">' +
          T("fc_openmaps", "or open in Google Maps") + " &rsaquo;</a>"
      : '<a class="fc-map ' + (o.cls || "") + '" data-term="' + t + '" href="' + mapsUrl(o.term) + '" target="_blank" rel="noopener">🗺️ ' +
          esc(T1("fc_findmaps", "Find {x} near you", o.label)) + " &rsaquo;</a>";
    return '<div class="fc-opt-card' + (top ? " top" : "") + '">' +
      '<div class="fc-oc-head"><span class="tt">' + esc(o.tt) + "</span></div>" +
      '<div class="fc-oc-why">' + esc(o.why) + "</div>" + action + (o.extra || "") + "</div>";
  }
  function wireShowNear(box) {
    box.querySelectorAll(".fc-shownear").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var term = btn.getAttribute("data-term"), label = btn.getAttribute("data-label") || "care";
        var cont = btn.parentNode.querySelector(".fc-places");
        if (loc.lat == null && !loc.text) {
          cont.innerHTML = '<div class="fc-note">' +
            T("fc_addloc", "Add your location above first (use the button or type a city/address).") + "</div>";
          return;
        }
        cont.innerHTML = '<div class="fc-note">' + T("fc_finding", "Finding nearby options…") +
          (OSM ? " " + T("fc_freeosm", "(free OpenStreetMap search)") : "") + "</div>" +
          '<div class="sf-progress"></div>' + (window.SF_skeleton ? window.SF_skeleton.cards(3) : "");
        if (window.SF_bar) window.SF_bar.start();
        var provider = KEY ? getPlaces(term) : withTimeout(getPlacesOSM(term), OSM_MS);
        provider.then(function (ps) {
          if (window.SF_bar) window.SF_bar.done();
          if (!ps.length) {
            cont.innerHTML = mapsFallback(term, label, T("fc_nofacilities", "No named facilities found nearby in the free data."));
            return;
          }
          cont.innerHTML = ps.map(function (p) {
            return '<div class="fc-place"><div class="pn">' + esc(p.name) +
              (p.dist != null ? ' <span class="pd">' + fmtDist(p.dist) + "</span>" : "") + "</div>" +
              (p.addr ? '<div class="pa">' + esc(p.addr) + "</div>" : "") +
              '<a class="fc-dir" href="' + dirUrl(p) + '" target="_blank" rel="noopener">' +
              T("fc_directions", "Directions") + " &rsaquo;</a></div>";
          }).join("");
        }).catch(function (e) {
          if (window.SF_bar) window.SF_bar.done();
          if (KEY) {
            cont.innerHTML = '<div class="fc-note">' + (e === "no-location"
              ? T("fc_addloc", "Add your location above first (use the button or type a city/address).")
              : T("fc_err_places", "Couldn’t load nearby places. Check the API key &amp; billing, or use the map link.")) + "</div>";
          } else {
            var why = e === "timeout" ? T("fc_err_timeout", "That took too long")
              : (e === "geocode-failed" ? T("fc_err_geocode", "Couldn’t find that location")
              : T("fc_err_busy", "The free search is busy"));
            cont.innerHTML = mapsFallback(term, label, why + " " + T("fc_err_tail", "— opening Google Maps is more reliable."));
          }
        });
      });
    });
  }
  /* An ailment that genuinely means "go to the ER". The database states this itself via
     spec/search — several red-severity entries (Cancer, Dementia, Lung Cancer …) are
     serious but are NOT emergency-room situations, and must never produce an ER banner. */
  function isER(a) { return a.spec === "Emergency (ER)" || a.search === "emergency room"; }

  /* Does anything the user reported actually warrant an emergency warning?
     Merely appearing in the ranked list is far too weak a signal: one vague symptom
     pulls a rare emergency into the top 8, so the banner used to fire for ~60% of all
     single symptoms and frightened people for no reason. Require a CREDIBLE match:
       1. it is an ER-type condition (not just red severity),
       2. it ranks among the strongest matches,
       3. the reported intensity actually falls inside the range that condition expects,
       4. and either several reported symptoms point at it, or the one that does is
          reported as severe (>= 7/10).
     Measured against the real database: fires for 0/58 single symptoms at default pain,
     while still firing for chest pain at 9-10 (Heart Attack) and wheezing at 9
     (Anaphylaxis). Under-warning is the dangerous failure here, so the pain gate stays
     at 7 rather than higher. */
  function emergencyMatch(top) {
    for (var i = 0; i < Math.min(3, top.length); i++) {
      var x = top[i];
      if (x.a.sev !== "r" || !isER(x.a)) continue;
      if (x.avgFit >= 1 && (x.m >= 2 || x.maxPain >= 7)) return x;
    }
    return null;
  }

  /* Symptoms the user has rated >= 8/10. This is their OWN report of debilitating pain,
     so it is independent of how well any ailment matches — it fires even when every
     ranked match looks mild. No symptom's default pain is >= 8, so this only ever
     triggers on a deliberate slider move, never on merely adding a symptom. */
  var SEVERE_PAIN = 8;
  function severePain() {
    var out = [];
    chosen.forEach(function (c) {
      if (c.pain != null && c.pain >= SEVERE_PAIN) out.push(nameOf(c.id));
    });
    return out;
  }

  /* May we offer OTC at all? Gate on "no red-severity match anywhere in the top 8" —
     NOT on the green tier. Gating on green looked safer but was measured to fire for
     0 of the 17 OTC-eligible symptoms (nearly every symptom drags in some yellow
     ailment), i.e. the feature could never appear. "No red" shows for 10/17 while still
     keeping OTC chips away from anything serious — including red-but-not-ER matches like
     a suspected cancer, next to which OTC advice would be both useless and tasteless. */
  function otcAllowed(top) {
    if (!chosen.length) return false;
    return !top.some(function (x) { return x.a.sev === "r"; });
  }

  /* OTC categories matching the reported symptoms — only for symptoms the OTC guide
     already covers. */
  function otcCats() {
    var seen = {}, out = [];
    chosen.forEach(function (c) {
      var cat = OTC_FOR[c.id];
      if (cat && !seen[cat]) { seen[cat] = 1; out.push(cat); }
    });
    return out;
  }
  function otcBlock() {
    var cats = otcCats();
    if (!cats.length) return "";
    var chips = cats.map(function (c) {
      return '<a class="fc-otc-chip" href="otc.html#otc-' + c + '">' + T("otc_lab_" + c, OTC_EN[c]) + "</a>";
    }).join("");
    return '<div class="fc-otc">' +
      '<div class="fc-oc-head"><span class="tt">💊 ' + T("fc_otc_h", "Over-the-counter options") + "</span></div>" +
      '<div class="fc-oc-why">' + T("fc_otc_why", "Your symptoms look mild, so an over-the-counter medicine may be enough. These categories match what you added. Read the label, follow the dosing on it, and ask the pharmacist if you are unsure or take other medicines.") + "</div>" +
      '<div class="fc-otc-chips">' + chips + "</div>" +
      '<a class="fc-otc-link" href="otc.html">' + T("fc_otc_link", "Read the full OTC guide") + " &rsaquo;</a>" +
      '<div class="fc-otc-disc">' + T("fc_otc_disc", "Categories only — not a prescription or a dosing recommendation. Symptom Finder does not recommend specific brands or doses.") + "</div>" +
      "</div>";
  }

  function renderPlan() {
    var box = document.getElementById("fcPlan");
    var top = DB ? rank().slice(0, 8) : [];
    var emerg = chosen.length ? emergencyMatch(top) : null;

    // worst severity among the conditions the user added directly (for the conditions-only
    // level styling). Conditions never trigger the acute emergency banner — they are
    // things the user says they already have, not an acute presentation.
    var condWorst = null;
    chosenAil.forEach(function (q) { var a = ailByQ(q); if (!a) return;
      if (a.sev === "r") condWorst = "r"; else if (a.sev === "y" && condWorst !== "r") condWorst = "y"; else if (!condWorst) condWorst = "g"; });

    // tier: null = nothing chosen, "r" = credible emergency, "y" = worth a doctor,
    // "g" = only mild matches, "cond" = only conditions added (no symptoms). A red-but-not-
    // ER match (e.g. suspected cancer) lands in "y": it needs a doctor, not an ambulance.
    var tier;
    if (!chosen.length && !chosenAil.length) tier = null;
    else if (!chosen.length) tier = "cond";
    else if (emerg) tier = "r";
    else if (top.some(function (x) { return x.a.sev === "r" || x.a.sev === "y"; })) tier = "y";
    else tier = "g";

    var level;
    if (tier === null) level = { cls: "lv-g", t: T("sc_add", "Add your symptoms"),
      d: T("fc_lv_none_d", "Add symptoms on the left and we’ll suggest the right type of care and find it near you.") };
    else if (tier === "cond") level = { cls: condWorst === "g" ? "lv-g" : "lv-y", t: T("fc_lv_cond_t", "Care for the conditions you added"),
      d: T("fc_lv_cond_d", "Below is the type of care usually involved for the condition(s) you added — pick one to find it near you. This does not replace your own doctor’s advice.") };
    else if (tier === "r") level = { cls: "lv-r", t: T("fc_lv_r_t", "Consider urgent or emergency care"),
      d: T("fc_lv_r_d", "What you described closely matches a condition that can be serious. If it is severe, sudden, or getting worse, call 911 (US) or your local emergency number, or go to an emergency room now.") };
    else if (tier === "y") level = { cls: "lv-y", t: T("fc_lv_y_t", "You should see a doctor"),
      d: T("fc_lv_y_d", "Your symptoms are worth a medical review, though they’re not usually an emergency. Urgent care or a same-day appointment is a reasonable start.") };
    else level = { cls: "lv-g", t: T("fc_lv_g_t", "Likely self-care or routine care"),
      d: T("fc_lv_g_d", "Your symptoms are usually mild. Self-care or a routine primary-care visit is typically enough — seek care sooner if things change.") };

    // build care options
    var opts = [];
    if (tier === "r") opts.push({ tt: T("fc_er_tt", "Emergency room"), label: T("fc_er_lab", "an ER"),
      term: "emergency room", cls: "er", top: true,
      why: T("fc_er_why", "What you described closely matches a condition that can be serious. If it is severe or sudden, call 911 (US) or your local emergency number instead of driving.") });
    var seenSpec = {};
    // care for conditions the user told us about — their specialty, shown first (these are
    // known diagnoses, so they take precedence over speculative symptom-based specialties)
    chosenAil.forEach(function (q) {
      var a = ailByQ(q); if (!a) return;
      if (tier === "r" && isER(a)) return;
      if (seenSpec[a.spec]) return; seenSpec[a.spec] = 1;
      opts.push({ tt: medLabel(a.spec), label: medLabel(a.specShort), term: a.search, top: false, cls: "cond",
        why: T1("cond_care_why", "For {x} — a condition you told us about.", ailName(a)) });
    });
    top.forEach(function (x) {
      var a = x.a;
      if (tier === "r" && isER(a)) return; // already covered by the ER card
      if (seenSpec[a.spec] || Object.keys(seenSpec).length >= 4) return; seenSpec[a.spec] = 1;
      opts.push({ tt: medLabel(a.spec), label: medLabel(a.specShort), term: a.search, top: false,
        why: x.m > 1 ? T1("fc_spec_why_multi", "Suggested for possible {x} and related matches.", ailName(a))
                     : T1("fc_spec_why", "Suggested for possible {x}.", ailName(a)) });
    });
    // pharmacy: where the OTC options below are actually sold
    if (otcAllowed(top) && otcCats().length) {
      opts.push({ tt: T("fc_ph_tt", "Pharmacy"), label: T("fc_ph_lab", "a pharmacy"), term: "pharmacy", cls: "ph",
        why: T("fc_ph_why", "Pharmacies stock the over-the-counter options below, and the pharmacist can answer questions for free — no appointment needed."),
        extra: otcBlock() });
    }
    // always offer general fallbacks
    if (tier !== "r") {
      opts.push({ tt: T("fc_uc_tt", "Urgent care"), label: T("fc_uc_lab", "urgent care"), term: "urgent care",
        why: T("fc_uc_why", "Walk-in option for problems that need attention today but aren’t emergencies.") });
    }
    opts.push({ tt: T("fc_pc_tt", "Primary care / walk-in"), label: T("fc_pc_lab", "a clinic"),
      term: "primary care doctor or walk-in clinic",
      why: T("fc_pc_why", "For a routine check, ongoing symptoms, or a referral to a specialist.") });

    var specNote = (top.length && tier !== "r")
      ? '<div class="fc-note">' + esc(T1("fc_note_matches", "Care types are based on your top matches ({x}). The map ranks the actual nearby options by distance.",
          top.slice(0, 3).map(function (x) { return ailName(x.a); }).join(", "))) + "</div>"
      : '<div class="fc-note">' + T("fc_note_generic", "The map shows nearby options ranked by distance. Pick one, then tap it for turn-by-turn directions.") + "</div>";

    // nudge: more symptoms => better ranking (hidden once they've added a few)
    var moreNote = (chosen.length && chosen.length < 3)
      ? '<div class="fc-more">💡 ' + T("fc_moresymptoms", "Adding more symptoms usually gives more precise results.") + "</div>" : "";

    // severe pain the user reported themselves (>=8/10) — independent of the ailment
    // match, and shown even when the ranked matches all look mild
    var severe = severePain();
    var sevNote = severe.length
      ? '<div class="fc-sevpain"><b>⚠ ' + T("sev_pain_t", "You reported severe pain") + "</b>" +
        "<div>" + T("sev_pain_d", "Pain at this level is debilitating and warrants prompt medical attention — don’t wait it out. If it came on suddenly, is getting worse, or comes with other warning signs, call 911 (US) or your local emergency number, or go to an emergency room now.") + "</div>" +
        '<div class="which">' + esc(T1("sev_pain_which", "Severe: {x}", severe.join(", "))) + "</div></div>"
      : "";

    box.innerHTML =
      '<div class="fc-level ' + level.cls + '"><b>' + level.t + "</b>" + level.d + "</div>" + sevNote + moreNote +
      '<div class="fc-sub">' + T("fc_where", "Where are you?") + "</div>" + locBox() +
      '<div class="fc-sub">' + T("fc_recommended", "Recommended care near you") + "</div>" +
      opts.map(function (o, i) { return optionCard(o, o.top); }).join("") +
      specNote;

    // wire location controls
    var geo = document.getElementById("fcGeo");
    if (geo) geo.addEventListener("click", function () {
      function errBox(msg) {
        var host = document.querySelector(".fc-loc"); if (!host) return;
        var st = host.querySelector(".fc-locerr");
        if (!st) { st = document.createElement("div"); st.className = "fc-locerr"; host.appendChild(st); }
        st.textContent = msg;
      }
      if (!navigator.geolocation) {
        errBox(T("fc_geo_unavail", "Geolocation isn’t available in this browser — type your location below."));
        return;
      }
      geo.textContent = "📍 " + T("fc_locating", "Locating…");
      navigator.geolocation.getCurrentPosition(function (p) {
        loc.lat = p.coords.latitude; loc.lng = p.coords.longitude;
        // an explicit tap on "use my location" overrides a previously typed address
        loc.usingTyped = false; loc.resolved = "";
        renderPlan();
        reverseGeocode();
      }, function () {
        geo.textContent = "📍 " + T("fc_uselocation", "Use my location");
        errBox(T("fc_geo_denied", "Couldn’t get your location (permission denied or unavailable) — type it below."));
      }, { enableHighAccuracy: false, timeout: 8000 });
    });
    var li = document.getElementById("fcLoc");
    if (li) li.addEventListener("input", function () {
      loc.text = li.value.trim(); setLs("sf-loc", loc.text);
      // typing takes precedence over the GPS fix; clearing the box hands it back
      loc.usingTyped = !!loc.text; loc.resolved = "";
      paintLocStatus(); updateLinks();
    });
    wireShowNear(box);
  }
  // update map link hrefs in place (keeps input focus while typing a location)
  function updateLinks() {
    document.querySelectorAll("a[data-term]").forEach(function (a) {
      a.href = mapsUrl(a.getAttribute("data-term"));
    });
  }

  /* ---------------- boot ---------------- */
  load();
  function fetchDB(file) {
    return fetch(file).then(function (r) { return r.text(); }).then(function (t) {
      return JSON.parse(new DOMParser().parseFromString(t, "text/html").getElementById("sf-db").textContent);
    });
  }
  Promise.all([fetchDB("data-symptoms.html"), fetchDB("data-ailments.html")]).then(function (r) {
    DB = { symptoms: r[0], ailments: r[1] };
    renderEditor(); renderPlan();
  }).catch(function () {
    document.getElementById("fcEditor").innerHTML = '<div class="fc-empty">' +
      T("fc_db_error", "Couldn’t load the symptom database. Open this site through a web server (not a file:// path).") + "</div>";
    document.getElementById("fcPlan").innerHTML = "";
  });

  // keep the whole page translated when the language changes (everything here is
  // rendered by JS, so SF_applyI18n alone would not reach it)
  function repaintAll() {
    if (!DB) return;
    renderEditor(); renderPlan();
  }
  window.addEventListener("sf:langchange", repaintAll);
  // sf:langchange fires while lang/<code>.json is still downloading; repaint again once
  // the dictionary is actually in memory or symptom names would stay English
  window.addEventListener("sf:bodyready", repaintAll);
  // a body-region change re-ranks; only the plan needs redrawing, not the editor
  window.addEventListener("sf:regionchange", function () { if (DB) renderPlan(); });
})();
