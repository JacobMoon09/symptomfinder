/* Symptom Finder — age/sex selector.
   Sets data-age / data-sex on <html>; CSS reveals the matching notes.
   Choice is remembered across pages via localStorage. */
(function () {
  var root = document.documentElement;

  // starting values before the user picks anything (care-finder.js mirrors these)
  var DEF = { age: "adult", sex: "all" };

  /* Symptom -> OTC category. KEEP IN SYNC with the identical map in care-finder.js
     (the two files never load on the same page, so they cannot share one copy without
     adding a file). Mapped only where otc.html already documents a sourced option for
     that symptom; categories only, never a brand or a dose; surfaced only when every
     match is mild. */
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

  // translation shim: uses i18n.js if present, else falls back to the English text
  function T(k, en) { return (window.SF_t ? window.SF_t(k, en) : en); }
  // severity order for the ranking tiebreak (see the sort in the ranker)
  var SEV_ORDER = { g: 0, y: 1, r: 2 };

  function apply(dim, val) {
    root.setAttribute("data-" + dim, val);
    try { localStorage.setItem("sf-" + dim, val); } catch (e) {}
    var group = document.querySelector('.sel-group[data-dim="' + dim + '"]');
    if (group) {
      group.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-val") === val);
        b.setAttribute("aria-pressed", b.getAttribute("data-val") === val);
      });
    }
    // keep the (non-modal) sidebar in sync when the page selector changes
    if (typeof syncSidebarSelectors === "function") syncSidebarSelectors();
    if (typeof renderRank === "function") renderRank();
  }

  function init() {
    ["age", "sex"].forEach(function (dim) {
      var saved = null;
      try { saved = localStorage.getItem("sf-" + dim); } catch (e) {}
      apply(dim, saved || DEF[dim]);
    });
    document.querySelectorAll(".sel-group").forEach(function (group) {
      var dim = group.getAttribute("data-dim");
      group.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-val]");
        if (btn) apply(dim, btn.getAttribute("data-val"));
      });
    });
  }

  var BANDS = [
    { max: 3, cls: "band-mild", label: "Mild (1–3)",
      desc: "Barely noticeable and easily ignored during normal activities." },
    { max: 6, cls: "band-mod", label: "Moderate (4–6)",
      desc: "Distracting and interferes with daily tasks or concentration, but you can still function with effort." },
    { max: 10, cls: "band-sev", label: "Severe (7–10)",
      desc: "Disabling — it prevents normal activities, severely limits physical capacity, and may require bed rest or emergency care." }
  ];

  function bandFor(v) {
    for (var i = 0; i < BANDS.length; i++) if (v <= BANDS[i].max) return BANDS[i];
    return BANDS[BANDS.length - 1];
  }

  function initScale() {
    document.querySelectorAll("[data-scale]").forEach(function (scale) {
      var range = scale.querySelector(".scale-range");
      var num = scale.querySelector(".scale-num");
      var band = scale.querySelector(".scale-band");
      var desc = scale.querySelector(".scale-desc");
      var match = scale.querySelector(".scale-match");
      if (!range) return;

      function update() {
        var v = parseInt(range.value, 10);
        var b = bandFor(v);
        if (num) num.textContent = v;
        if (band) { band.className = "scale-band " + b.cls; band.textContent = b.label.split(" (")[0]; }
        if (desc) desc.textContent = b.desc;
        var n = 0;
        document.querySelectorAll("li[data-min]").forEach(function (li) {
          var mn = parseInt(li.getAttribute("data-min"), 10);
          var mx = parseInt(li.getAttribute("data-max"), 10);
          var hit = v >= mn && v <= mx;
          li.classList.toggle("match", hit);
          if (hit) n++;
        });
        if (match) match.textContent = n
          ? n + " listed cause" + (n === 1 ? "" : "s") + " commonly reach a level " + v + "."
          : "No listed cause is typically rated exactly " + v + ".";
      }
      range.addEventListener("input", update);
      update();
    });
  }

  /* ---- duration ("symptom length") scale ---- */
  var DUR = ["1 day", "a few days", "1 week", "2–5 weeks", "3 months", "6 months", "1 year", "2+ years"];
  function durCat(i) {
    if (i <= 2) return { cls: "cat-acute", label: "Acute",
      desc: "A recent, short-lived symptom — most often from an infection or a temporary cause." };
    if (i === 3) return { cls: "cat-sub", label: "Subacute",
      desc: "Lasting a few weeks — worth review if it isn't settling." };
    return { cls: "cat-chronic", label: "Chronic",
      desc: "A long-standing symptom — ongoing or recurring problems usually need medical assessment." };
  }
  function initDurationScale() {
    document.querySelectorAll("[data-dscale]").forEach(function (d) {
      var range = d.querySelector(".dscale-range");
      var num = d.querySelector(".dscale-num");
      var cat = d.querySelector(".dscale-cat");
      var desc = d.querySelector(".dscale-desc");
      if (!range) return;
      function update() {
        var i = parseInt(range.value, 10);
        var c = durCat(i);
        if (num) num.textContent = DUR[i];
        if (cat) { cat.className = "dscale-cat " + c.cls; cat.textContent = c.label; }
        if (desc) desc.textContent = c.desc;
      }
      range.addEventListener("input", update);
      update();
    });
  }

  /* ---- symptom-checker sidebar ---- */
  var DB = null, chosen = [];   // chosen = [{ id, pain }]
  /* Conditions the user says they already have, added directly (not inferred from
     symptoms). Stored as ailment `q` values in localStorage `sf-ailments`; shown pinned
     at the top of the matches and never fabricate symptoms. */
  var chosenAil = [];
  function loadChosen() {
    try { chosen = JSON.parse(localStorage.getItem("sf-symptoms")) || []; } catch (e) { chosen = []; }
    chosen = chosen.map(function (c) { return typeof c === "string" ? { id: c, pain: null } : c; });
    try { chosenAil = JSON.parse(localStorage.getItem("sf-ailments")) || []; } catch (e) { chosenAil = []; }
    if (!Array.isArray(chosenAil)) chosenAil = [];
  }
  function saveChosen() { try { localStorage.setItem("sf-symptoms", JSON.stringify(chosen)); } catch (e) {} }
  function saveAil() { try { localStorage.setItem("sf-ailments", JSON.stringify(chosenAil)); } catch (e) {} }
  function ailByQ(q) { if (!DB) return null; for (var i = 0; i < DB.ailments.length; i++) if (DB.ailments[i].q === q) return DB.ailments[i]; return null; }
  function hasAil(q) { return chosenAil.indexOf(q) >= 0; }
  function get(dim) { try { return localStorage.getItem("sf-" + dim) || DEF[dim]; } catch (e) { return DEF[dim]; } }
  var PBAND = function (mx) { return mx <= 3 ? "mild" : (mx <= 6 ? "mod" : "sev"); };
  function chosenEntry(id) { for (var i = 0; i < chosen.length; i++) if (chosen[i].id === id) return chosen[i]; return null; }
  function defaultPain(s) { return s ? Math.round((s.pmin + s.pmax) / 2) : 5; }

  function fetchDB(file) {
    return fetch(file).then(function (r) { return r.text(); }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, "text/html");
      var el = doc.getElementById("sf-db");
      return JSON.parse(el.textContent);
    });
  }

  function buildSidebar() {
    var nav = document.querySelector(".topnav .inner");
    if (nav && !document.getElementById("sbToggle")) {
      var b = document.createElement("button");
      b.id = "sbToggle"; b.className = "sb-toggle";
      b.innerHTML = '<span class="sf-emoji">🩺</span><span data-i18n="sc_title">Symptom Checker</span> <span class="cnt">0</span>';
      nav.appendChild(b);
      b.addEventListener("click", openSidebar);
    }
    if (document.getElementById("sfSidebar")) return;
    var ov = document.createElement("div"); ov.className = "sb-overlay"; ov.id = "sbOverlay";
    var sb = document.createElement("aside"); sb.className = "sidebar"; sb.id = "sfSidebar";
    sb.setAttribute("aria-hidden", "true");
    sb.innerHTML =
      '<div class="sb-head"><h2><span class="sf-emoji">🩺</span><span data-i18n="sc_title">Symptom Checker</span></h2><button class="sb-close" id="sbClose" aria-label="Close">×</button></div>' +
      '<div class="sb-body">' +
        '<div class="sb-section-t" data-i18n="sc_about">About you</div>' +
        '<div class="sb-selector">' +
          '<div class="sb-selrow" data-dim="age"><span class="sb-lab" data-i18n="lbl_age">Age</span></div>' +
          '<div class="sb-selrow" data-dim="sex"><span class="sb-lab" data-i18n="lbl_sex">Sex</span></div>' +
        '</div>' +
        '<div class="sb-section-t" data-i18n="sc_add">Add your symptoms</div>' +
        '<input type="text" class="sb-search" id="sbSearch" placeholder="Search symptoms or conditions…" data-i18n-ph="sc_search_all" autocomplete="off">' +
        '<div class="sb-results" id="sbResults"></div>' +
        '<div class="sb-chosen" id="sbChosen"></div>' +
        '<div id="sbConditions"></div>' +
        '<div data-bodymap></div>' +
        '<div id="sbSevPain"></div>' +
        '<div class="sb-section-t" data-i18n="sc_matches">Possible matches</div>' +
        '<div class="sb-results-box" id="sbRank"></div>' +
        '<div id="sbOtc"></div>' +
        '<a class="sb-findcare" href="find-care.html">📍 <span data-i18n="sc_findcare">Find Care Near You</span> <span>&rsaquo;</span></a>' +
        '<div class="sb-disc" data-i18n-html="sc_disc"><b>Not a diagnosis.</b> This tool ranks conditions by how many of your selected symptoms they commonly involve — it cannot diagnose you, weigh how serious a symptom is, or account for your full history. Many conditions share symptoms. Use it to prepare for a conversation with a clinician, and seek professional or emergency care for anything severe, sudden, or worrying.</div>' +
      '</div>';
    document.body.appendChild(ov); document.body.appendChild(sb);
    // the sidebar is built lazily, after body-map.js has already run its initial
    // mountAll() sweep — so mount the map explicitly here
    if (window.SF_bodyMap) window.SF_bodyMap.mountAll();

    // always-visible circle launcher → opens the half-page checker (two states: circle or panel)
    var circle = document.createElement("button"); circle.className = "sf-launch-circle"; circle.id = "sfLaunchCircle";
    circle.setAttribute("aria-label", "Open the Symptom Checker");
    circle.innerHTML = '<span class="arw">&lsaquo;</span><span class="cnt3">0</span>' +
      '<span class="sf-tip" data-i18n-html="sc_tip"><b>Symptom Checker.</b> Add the symptoms you’re feeling to see possible conditions, how serious they may be, and where to get care.</span>';
    document.body.appendChild(circle);
    circle.addEventListener("click", openSidebar);

    // minimize handle on the panel's outer (left) edge → arrow points toward the screen
    // edge to signal "collapse", and pressing it minimizes the panel
    var minC = document.createElement("button");
    minC.className = "sb-min-circle"; minC.id = "sbMinCircle";
    minC.setAttribute("aria-label", "Minimize the Symptom Checker");
    minC.setAttribute("title", "Minimize");
    minC.innerHTML = '<span class="arw">&rsaquo;</span>';
    sb.appendChild(minC);
    minC.addEventListener("click", closeSidebar);

    var AGE = [["all","General","opt_general"],["infant","Infant","opt_infant"],["child","Child","opt_child"],["teen","Teen","opt_teen"],["adult","Adult","opt_adult"],["senior","65+","opt_senior"]];
    var SEX = [["all","All","opt_all"],["female","Female","opt_female"],["male","Male","opt_male"]];
    function fillRow(dim, opts) {
      var row = sb.querySelector('.sb-selrow[data-dim="' + dim + '"]');
      opts.forEach(function (o) {
        var btn = document.createElement("button");
        btn.textContent = o[1]; btn.setAttribute("data-val", o[0]); btn.setAttribute("data-i18n", o[2]);
        btn.addEventListener("click", function () { apply(dim, o[0]); syncSidebarSelectors(); renderRank(); });
        row.appendChild(btn);
      });
    }
    fillRow("age", AGE); fillRow("sex", SEX);
    ov.addEventListener("click", closeSidebar);
    sb.querySelector("#sbClose").addEventListener("click", closeSidebar);
    var search = sb.querySelector("#sbSearch");
    search.addEventListener("input", function () { renderResults(search.value.trim().toLowerCase()); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSidebar(); });

    // translate the freshly built chrome, and re-render dynamic parts when the language changes
    if (window.SF_applyI18n) window.SF_applyI18n();
    function repaint() {
      syncSidebarSelectors();
      if (DB) { renderChosen(); renderRank(); }
    }
    window.addEventListener("sf:langchange", repaint);
    // sf:langchange fires while lang/<code>.json is still downloading, so the symptom
    // names would still be English at that point — repaint again once it lands
    window.addEventListener("sf:bodyready", repaint);
    // selecting a body region changes the ranking — re-rank immediately
    window.addEventListener("sf:regionchange", function () { if (DB) renderRank(); });
  }

  function syncSidebarSelectors() {
    ["age", "sex"].forEach(function (dim) {
      var v = get(dim);
      document.querySelectorAll('.sb-selrow[data-dim="' + dim + '"] button').forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-val") === v);
      });
    });
  }
  function updateCount() {
    var n = chosen.length + chosenAil.length;   // symptoms + added conditions
    var t = document.getElementById("sbToggle");
    if (t) { t.classList.toggle("has", n > 0); var c = t.querySelector(".cnt"); if (c) c.textContent = n; }
    var cc = document.querySelector("#sfLaunchCircle .cnt3");
    if (cc) { cc.textContent = n; cc.style.display = n > 0 ? "flex" : "none"; }
  }

  function symptomById(id) { return DB && DB.symptoms.filter(function (s) { return s.id === id; })[0]; }

  function renderResults(q) {
    var box = document.getElementById("sbResults"); if (!box || !DB) return;
    if (!q) { box.className = "sb-results"; box.innerHTML = ""; return; }
    var hits = DB.symptoms.filter(function (s) {
      return !chosenEntry(s.id) &&
        // match the translated text AND the English, so an English term still finds a
        // symptom while the UI is in another language; plus the lay-term aliases
        (symName(s).toLowerCase().indexOf(q) >= 0 || symDesc(s).toLowerCase().indexOf(q) >= 0 ||
         s.name.toLowerCase().indexOf(q) >= 0 || (s.desc && s.desc.toLowerCase().indexOf(q) >= 0) ||
         aliasHit(s, q));
    }).sort(function (a, b) { return symRankKey(a, q) - symRankKey(b, q); }).slice(0, 8);
    // also match real ailments (conditions) by translated + English name, so the user can
    // add a known diagnosis directly. Exclude symptom-duplicate records and already-added.
    var ailHits = DB.ailments.filter(function (a) {
      return !a.isSymptom && !hasAil(a.q) && ailMatch(a, q);
    }).sort(function (x, y) { return ailRankKey(x, q) - ailRankKey(y, q); }).slice(0, 5);
    box.className = "sb-results show";
    box.innerHTML = (hits.length || ailHits.length) ? "" : '<div class="sb-opt">' + T("sc_nomatch_word", "No match — try another word.") + '</div>';
    hits.forEach(function (s) {
      var b = document.createElement("button");
      b.className = "sb-opt";
      b.innerHTML = "🔎 <b>" + symName(s) + "</b> <span class=\"cat\">· " + medLabel(s.catLabel) + "</span>";
      b.addEventListener("click", function () {
        chosen.push({ id: s.id, pain: defaultPain(s) }); saveChosen();
        document.getElementById("sbSearch").value = ""; renderResults(""); renderChosen(); renderRank(); updateCount();
      });
      box.appendChild(b);
    });
    ailHits.forEach(function (a) {
      var b = document.createElement("button");
      b.className = "sb-opt sb-opt-cond";
      b.innerHTML = "🩺 <b>" + ailName(a) + "</b> <span class=\"cat\">· " + T("cond_result", "condition") + "</span>";
      b.addEventListener("click", function () {
        chosenAil.push(a.q); saveAil();
        document.getElementById("sbSearch").value = ""; renderResults(""); renderConditions(); renderRank(); updateCount();
      });
      box.appendChild(b);
    });
  }

  /* Chips for conditions the user has added directly. */
  function renderConditions() {
    var box = document.getElementById("sbConditions"); if (!box) return;
    if (!chosenAil.length) { box.innerHTML = ""; return; }
    var html = '<div class="sb-section-t sb-cond-t" data-i18n="cond_heading">Conditions you have</div><div class="sb-cond-list">';
    chosenAil.forEach(function (q) {
      var a = ailByQ(q); if (!a) return;
      html += '<span class="sb-cond care-' + a.sev + '"><span class="sev sev-' + a.sev + '"></span>' +
        '<span class="nm">' + ailName(a) + '</span>' +
        '<span class="sp">' + medLabel(a.specShort) + '</span>' +
        '<button class="rm" data-q="' + q.replace(/"/g, "&quot;") + '" title="' + T("fc_remove", "Remove") + '">×</button></span>';
    });
    box.innerHTML = html + "</div>";
    box.querySelectorAll(".sb-cond .rm").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-q");
        chosenAil = chosenAil.filter(function (x) { return x !== q; });
        saveAil(); renderConditions(); renderRank(); updateCount();
      });
    });
    if (window.SF_applyI18n) window.SF_applyI18n(box);
  }

  function renderChosen() {
    var box = document.getElementById("sbChosen"); if (!box) return;
    if (!chosen.length) { box.innerHTML = '<div class="sb-empty">' + T("sc_none", "No symptoms added yet. Search above to add what you’re experiencing.") + '</div>'; return; }
    box.innerHTML = "";
    chosen.forEach(function (entry) {
      var s = symptomById(entry.id); if (!s) return;
      if (entry.pain == null) entry.pain = defaultPain(s);
      var chip = document.createElement("div"); chip.className = "sb-chip";
      chip.innerHTML =
        '<div class="top"><span class="nm">' + symName(s) + '</span><button class="rm" title="Remove">×</button></div>' +
        '<div class="ds">' + symDesc(s) + '</div>' +
        '<div class="sb-painrow"><span class="pl">' + T("sc_yourpain", "Your pain") + '</span>' +
          '<input type="range" min="1" max="10" value="' + entry.pain + '" class="sb-pain" aria-label="' +
            T("sc_yourpain", "Your pain") + ": " + symName(s) + '">' +
          '<span class="pv lvl lvl-' + PBAND(entry.pain) + '">' + entry.pain + '</span></div>' +
        '<div class="typ">' + T("sc_typical", "Typical for its causes:") + ' <b>' + s.pmin + '–' + s.pmax + '</b> / 10</div>';
      chip.querySelector(".rm").addEventListener("click", function () {
        chosen = chosen.filter(function (x) { return x.id !== entry.id; });
        saveChosen(); renderChosen(); renderRank(); updateCount();
      });
      var rng = chip.querySelector(".sb-pain"), pv = chip.querySelector(".pv");
      rng.addEventListener("input", function () {
        entry.pain = parseInt(rng.value, 10);
        pv.textContent = entry.pain; pv.className = "pv lvl lvl-" + PBAND(entry.pain);
        saveChosen(); renderRank();
      });
      box.appendChild(chip);
    });
  }

  /* The symptom DB is English-only, so names/descriptions come from the body dictionary
     (lang/<code>.json, keys sym.<id>.n / sym.<id>.d) via SF_bt, falling back to the DB's
     English. Anything rendering a symptom name MUST go through these two. */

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
  /* Ailment name: each record carries `k`, the lang-JSON key holding its translated name
     (100 of 193 reuse a key that already existed for the A–Z page or a category cause
     list; the rest got new ail.<slug> keys). Falls back to the DB's English. */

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
  /* spec / specShort / care / catLabel are short English DB labels with a small set of
     distinct values — translated via the med_<slug> chrome keys. */
  function medLabel(v) {
    if (!v) return "";
    var key = "med_" + String(v).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return T(key, v);
  }

  /* Body-region boost.
     Regions come from the SYMPTOM tags (data-symptoms.html `.r`), never from invented
     per-ailment tags. An ailment is "in" a selected region when one of the user's chosen
     symptoms that it explains is felt there.

     It is a BOOST, never a filter: selecting a region must not hide a serious match.
     Systemic symptoms (fever, fatigue, low mood — 19 of 58) carry no region on purpose,
     so ailments matched only through them simply get no boost rather than being pushed
     down. */
  var REGION_BOOST = 0.8;
  function regionBoost(a, chosenList) {
    var sel = (window.SF_regions ? window.SF_regions() : []);
    if (!sel.length) return 0;
    for (var i = 0; i < a.symptoms.length; i++) {
      var link = a.symptoms[i], picked = null;
      for (var j = 0; j < chosenList.length; j++) if (chosenList[j].id === link.id) picked = chosenList[j];
      if (!picked) continue;
      var s = symptomById(link.id);
      if (!s || !s.r) continue;
      for (var k = 0; k < s.r.length; k++) if (sel.indexOf(s.r[k]) >= 0) return REGION_BOOST;
    }
    return 0;
  }

  // exposed so the Find Care page can reuse the exact same ranking
  window.SF_rankAilments = function (chosenList, age, sex) {
    if (!DB) return [];
    return DB.ailments.map(function (a) {
      var m = 0, painFit = 0;
      a.symptoms.forEach(function (link) {
        var ce = null;
        for (var i = 0; i < chosenList.length; i++) if (chosenList[i].id === link.id) ce = chosenList[i];
        if (ce) {
          m++;
          var p = ce.pain == null ? (link.pmin + link.pmax) / 2 : ce.pain;
          var fit = (p >= link.pmin && p <= link.pmax) ? 1
            : Math.max(0, 1 - (p < link.pmin ? link.pmin - p : p - link.pmax) / 5);
          painFit += fit;
        }
      });
      var avgFit = m ? painFit / m : 0, boost = 0;
      if (age && age !== "all" && a.age && a.age.indexOf(age) >= 0) boost += 0.3;
      if (sex && sex !== "all" && a.sex && a.sex.indexOf(sex) >= 0) boost += 0.3;
      var rb = regionBoost(a, chosenList);
      boost += rb;
      return { a: a, m: m, avgFit: avgFit, region: rb > 0, score: m * 10 + avgFit * 3 + boost };
    }).filter(function (x) { return x.m > 0 && !x.a.isSymptom; }).sort(function (x, y) {
      // On an EQUAL match score, lead with the LESS severe cause (g<y<r). Ties happen
      // when the reported intensity fits several causes equally — leading with the benign
      // one avoids fear (e.g. mild rectal bleeding must not headline "Colorectal Cancer").
      // Serious causes still show, with their red dot + the emergency banner. Verified: no
      // change to the emergency banner or top-3 red presence for any symptom at pain 5/9.
      return (y.score - x.score) || (SEV_ORDER[x.a.sev] - SEV_ORDER[y.a.sev]) ||
        (x.a.name < y.a.name ? -1 : x.a.name > y.a.name ? 1 : 0);
    });
  };

  /* OTC suggestions for the sidebar. Gated on "no red-severity match" rather than
     "every match is green" — the stricter gate was measured to never fire (see the same
     note in care-finder.js). OTC relieves symptoms; it does not replace the care advice,
     and it stays hidden whenever anything red is in play. */
  function renderOtc(scored) {
    var box = document.getElementById("sbOtc"); if (!box) return;
    box.innerHTML = "";
    if (!scored || !scored.length) return;
    if (scored.some(function (x) { return x.a.sev === "r"; })) return;
    var seen = {}, cats = [];
    chosen.forEach(function (c) {
      var cat = OTC_FOR[c.id];
      if (cat && !seen[cat]) { seen[cat] = 1; cats.push(cat); }
    });
    if (!cats.length) return;
    box.innerHTML = '<div class="sb-otc">' +
      '<div class="sb-otc-h">💊 ' + T("fc_otc_h", "Over-the-counter options") + "</div>" +
      '<div class="sb-otc-why">' + T("fc_otc_why", "Your symptoms look mild, so an over-the-counter medicine may be enough. These categories match what you added. Read the label, follow the dosing on it, and ask the pharmacist if you are unsure or take other medicines.") + "</div>" +
      '<div class="sb-otc-chips">' + cats.map(function (c) {
        return '<a class="sb-otc-chip" href="otc.html#otc-' + c + '">' + T("otc_lab_" + c, OTC_EN[c]) + "</a>";
      }).join("") + "</div>" +
      '<div class="sb-otc-disc">' + T("fc_otc_disc", "Categories only — not a prescription or a dosing recommendation. Symptom Finder does not recommend specific brands or doses.") + "</div>" +
      "</div>";
  }

  /* Symptoms the user rated >= 8/10 — their own report of debilitating pain, independent
     of how well any ailment matches. Mirrors severePain() in care-finder.js. */
  var SEVERE_PAIN = 8;
  function renderSeverePain() {
    var box = document.getElementById("sbSevPain"); if (!box) return;
    var names = [];
    chosen.forEach(function (c) { if (c.pain != null && c.pain >= SEVERE_PAIN) names.push(nameOf(c.id)); });
    if (!names.length) { box.innerHTML = ""; return; }
    box.innerHTML = '<div class="sb-sevpain"><b>⚠ ' + T("sev_pain_t", "You reported severe pain") + "</b>" +
      "<div>" + T("sev_pain_d", "Pain at this level is debilitating and warrants prompt medical attention — don’t wait it out. If it came on suddenly, is getting worse, or comes with other warning signs, call 911 (US) or your local emergency number, or go to an emergency room now.") + "</div>" +
      '<div class="which">' + T("sev_pain_which", "Severe: {x}").replace("{x}", names.join(", ")) + "</div></div>";
  }

  function renderRank() {
    var box = document.getElementById("sbRank"); if (!box || !DB) return;
    renderSeverePain(); renderConditions();
    var age = get("age"), sex = get("sex");
    box.innerHTML = "";

    // 1) conditions the user told us they have — pinned at the top, with a badge. Shown
    //    even when no symptoms are added. Never fabricate symptoms from them.
    chosenAil.forEach(function (q) {
      var a = ailByQ(q); if (!a) return;
      var el = document.createElement("div"); el.className = "sb-rank sb-rank-cond";
      el.innerHTML =
        '<div class="rt"><span class="rn">' + ailName(a) + '</span><span class="pct sb-known">' + T("cond_badge", "You told us you have this") + "</span></div>" +
        '<div class="rmeta"><span class="spec">' + medLabel(a.specShort) + '</span> <span class="care care-' + a.sev + '">' + medLabel(a.care) + "</span></div>" +
        '<a href="' + a.url + '" target="_blank" rel="noopener">' + T("sc_readnih", "Read on NIH MedlinePlus ›") + "</a>";
      box.appendChild(el);
    });

    // 2) symptom-based matches
    if (chosen.length < 1) {
      if (!chosenAil.length) box.insertAdjacentHTML("beforeend", '<div class="sb-empty">' + T("sc_addmore", "Add one or more symptoms to see possible matching conditions.") + "</div>");
      renderOtc(null); return;
    }
    // exclude anything already pinned as a known condition, so it isn't listed twice
    var scored = window.SF_rankAilments(chosen, age, sex).filter(function (x) { return !hasAil(x.a.q); }).slice(0, 6);
    if (!scored.length) {
      if (!chosenAil.length) box.insertAdjacentHTML("beforeend", '<div class="sb-empty">' + T("sc_nomatch", "No listed condition matches those symptoms together. That doesn’t rule anything out — see a clinician if you’re concerned.") + "</div>");
      renderOtc(null); return;
    }
    renderOtc(scored);
    // nudge while the picture is still thin — ranking sharpens with more symptoms
    if (chosen.length < 3) {
      var more = document.createElement("div");
      more.className = "sb-more";
      more.innerHTML = "💡 " + T("fc_moresymptoms", "Adding more symptoms usually gives more precise results.");
      box.appendChild(more);
    }
    scored.forEach(function (x) {
      var a = x.a, pct = Math.round(100 * x.m / chosen.length);
      var others = a.symptoms.map(function (l) { return l.id; })
        .filter(function (id) { return !chosenEntry(id); }).map(nameOf);
      var fitLabel = x.avgFit >= 0.75 ? T("sc_fit_well", "pain fits well") : (x.avgFit >= 0.4 ? T("sc_fit_partial", "pain a partial fit") : T("sc_fit_differs", "pain differs"));
      var flags = [];
      if (age !== "all" && a.age && a.age.indexOf(age) >= 0) flags.push(T("sc_flag_age", "common in your age group"));
      if (sex !== "all" && a.sex && a.sex.indexOf(sex) >= 0) flags.push(T("sc_flag_sex", "common in your sex"));
      if (x.region) flags.push(T("sc_flag_region", "matches the area you selected"));
      var el = document.createElement("div"); el.className = "sb-rank";
      el.innerHTML =
        '<div class="rt"><span class="rn">' + ailName(a) + '</span><span class="pct">' + x.m + " " + T("sc_of", "of") + " " + chosen.length + "</span></div>" +
        '<div class="sb-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="rmeta"><span class="spec">' + medLabel(a.specShort) + '</span> <span class="care care-' + a.sev + '">' + medLabel(a.care) + '</span> <span class="fit">' + fitLabel + '</span></div>' +
        (others.length ? '<div class="assoc"><b>' + T("sc_other", "Other common symptoms:") + '</b> ' + others.slice(0, 6).join(", ") + (others.length > 6 ? ", …" : "") + '</div>' : "") +
        (flags.length ? '<div class="mt">' + flags.join(" · ") + "</div>" : "") +
        '<a href="' + a.url + '" target="_blank" rel="noopener">' + T("sc_readnih", "Read on NIH MedlinePlus ›") + '</a>';
      box.appendChild(el);
    });
  }

  function openSidebar() {
    var sb = document.getElementById("sfSidebar"), ov = document.getElementById("sbOverlay");
    sb.classList.add("open"); ov.classList.add("open"); sb.setAttribute("aria-hidden", "false");
    document.body.classList.add("sf-sb-open");
    if (!DB) {
      var rank = document.getElementById("sbRank");
      rank.innerHTML = '<div class="sb-empty">' + T("sc_loading", "Loading symptom database…") + '</div>' +
        (window.SF_skeleton ? window.SF_skeleton.cards(3) : "");
      Promise.all([fetchDB("data-symptoms.html"), fetchDB("data-ailments.html")])
        .then(function (r) {
          DB = { symptoms: r[0], ailments: r[1] };
          syncSidebarSelectors(); renderChosen(); renderRank();
        })
        .catch(function () {
          rank.innerHTML = '<div class="sb-empty">' + T("sc_loaderr", "Couldn’t load the symptom database. Open the site through a web server (not a file:// path) for the checker to work.") + '</div>';
        });
    } else { syncSidebarSelectors(); renderChosen(); renderRank(); }
  }
  function closeSidebar() {
    var sb = document.getElementById("sfSidebar"), ov = document.getElementById("sbOverlay");
    if (sb) { sb.classList.remove("open"); sb.setAttribute("aria-hidden", "true"); }
    if (ov) ov.classList.remove("open");
    document.body.classList.remove("sf-sb-open");
  }

  function initSidebar() { loadChosen(); buildSidebar(); updateCount(); }

  function boot() {
    var C = window.SF_CONFIG || {};
    var on = function (k) { return C[k] !== false; };   // default on if config absent
    if (on("ageSexSelector")) init();
    if (on("intensityScale")) initScale();
    if (on("durationScale")) initDurationScale();
    if (on("sidebar")) initSidebar();
    // the "Find Care" link inside the sidebar is hidden if careFinder is off:
    if (C.careFinder === false) {
      var s = document.createElement("style");
      s.textContent = ".sb-findcare{display:none!important}";
      document.head.appendChild(s);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
