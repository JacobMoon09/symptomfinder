/* Symptom Finder — client-side site search.
   Searches pages, the 250 A–Z ailments, and every symptom. Selecting a page
   navigates to it; an ailment deep-links to ailments.html and scrolls to that
   entry; a symptom opens its section on the matching category page. All data is
   read from the (SW-cached) lang JSON, so it works offline and follows language. */
(function () {
  "use strict";
  function T(k, en) { return window.SF_t ? window.SF_t(k, en) : en; }

  // static public pages (label i18n key + url)
  var PAGES = [
    ["crumb_home", "index.html"], ["nav_categories", "generalsymptoms.html"],
    ["nav_ailments", "ailments.html"], ["nav_symptoms", "symptoms.html"], ["sc_findcare", "find-care.html"],
    ["otc_title", "otc.html"], ["glossary_title", "glossary.html"],
    ["privacy_title", "privacy.html"], ["dir_title", "directory.html"],
    ["tile_resp", "respiratory.html"], ["tile_dig", "digestive.html"],
    ["tile_pain", "pain.html"], ["tile_skin", "skin.html"],
    ["tile_fever", "fever.html"], ["tile_mental", "mental.html"]
  ];

  var INDEX = null;          // { ail:[{name,en,url}], sym:[{name,en,url}] } (lazy)
  var loading = null;

  function norm(s) { return (s || "").toLowerCase().replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/[()]/g, " ").replace(/\s+/g, " ").trim(); }

  /* lang JSON holds HTML-escaped text (it feeds innerHTML elsewhere), but results are
     rendered with textContent — so "Nausea &amp; Vomiting" would show the raw entity.
     Decode for DISPLAY only. Safe: textContent never parses markup. */
  function deent(s) {
    return (s || "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'")
      .replace(/&quot;/g, '"').replace(/&ndash;/g, "\u2013").replace(/&mdash;/g, "\u2014")
      .replace(/&nbsp;/g, "\u00a0").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  }

  function buildFromJson(en, loc) {
    var ail = [], sym = [];
    Object.keys(en).forEach(function (k) {
      if (k.indexOf("ail.") === 0) {
        var slug = k.slice(4);
        ail.push({ name: deent((loc && loc[k]) || en[k]), en: en[k], url: "ailments.html#ail-" + slug });
      } else {
        var m = /^([a-z]+)\.s(\d+)\.name$/.exec(k);
        // `.alias` = lay-term search synonyms for this symptom (en.json only). Never
        // displayed — folded into the searchable text so "throwing up" finds Nausea.
        // Symptoms resolve to their row on the A-Z list (symptoms.html), the same
        // way ailments resolve to their row on ailments.html. The A-Z row carries
        // data-sym="sym-<cat>-s<n>", so no slug has to be derived here, and the row
        // itself links on to the full section on the category page.
        if (m) sym.push({ name: deent((loc && loc[k]) || en[k]), en: en[k],
          alias: en[k.replace(".name", ".alias")] || "",
          url: "symptoms.html#sym-" + m[1] + "-s" + m[2] });
      }
    });
    return { ail: ail, sym: sym };
  }

  function ensureIndex() {
    if (INDEX) return Promise.resolve(INDEX);
    if (loading) return loading;
    var code = (window.SF_LANG || "en");
    var jobs = [fetch("lang/en.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })];
    jobs.push(code === "en" ? Promise.resolve(null)
      : fetch("lang/" + code + ".json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }));
    loading = Promise.all(jobs).then(function (r) { INDEX = buildFromJson(r[0], r[1]); return INDEX; });
    return loading;
  }
  // rebuild localized names when the language changes
  window.addEventListener("sf:langchange", function () { INDEX = null; loading = null; });

  function score(hayLocal, hayEn, q, alias) {
    var a = norm(hayLocal), b = norm(hayEn);
    if (a === q || b === q) return 100;
    if (a.indexOf(q) === 0 || b.indexOf(q) === 0) return 70;
    if (a.indexOf(q) >= 0 || b.indexOf(q) >= 0) return 40;
    // lay-term aliases rank below any real name match, so "cough" still surfaces
    // Persistent Cough itself ahead of things that merely list it as a synonym
    if (alias && norm(alias).indexOf(q) >= 0) return 25;
    return 0;
  }

  function search(q, cb) {
    q = norm(q);
    if (q.length < 2) { cb(null); return; }
    ensureIndex().then(function (idx) {
      function rank(list, isPage) {
        return list.map(function (it) {
          var name = isPage ? T(it[0], it[0]) : it.name;
          var en = isPage ? it[0] : it.en;
          var url = isPage ? it[1] : it.url;
          return { name: name, url: url, s: score(name, en, q, isPage ? "" : it.alias) };
        }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s || a.name.length - b.name.length; });
      }
      cb({
        pages: rank(PAGES, true).slice(0, 5),
        ail: rank(idx.ail, false).slice(0, 7),
        sym: rank(idx.sym, false).slice(0, 5)
      });
    });
  }

  function build() {
    // the search owns its own full-width row (.navsearch); fall back to .inner so the
    // module still works if a page has the older single-row nav
    var nav = document.querySelector(".topnav .navsearch") || document.querySelector(".topnav .inner");
    if (!nav || document.getElementById("sfSearch")) return;
    var box = document.createElement("div"); box.className = "site-search"; box.id = "sfSearch";
    var input = document.createElement("input");
    input.type = "search"; input.className = "ss-input"; input.autocomplete = "off";
    input.setAttribute("data-i18n-ph", "search_ph"); input.setAttribute("placeholder", "Search symptoms, ailments, pages…");
    input.setAttribute("data-i18n-aria", "search_aria"); input.setAttribute("aria-label", "Search the site");
    var res = document.createElement("div"); res.className = "ss-results"; res.setAttribute("role", "listbox");
    box.appendChild(input); box.appendChild(res);
    // place after the nav links, before the language / display controls
    nav.appendChild(box);

    var items = [], active = -1;
    function close() { box.classList.remove("open"); res.innerHTML = ""; items = []; active = -1; }
    function go(url) { close(); input.blur(); location.href = url; }

    function render(r) {
      res.innerHTML = ""; items = []; active = -1;
      if (!r) { box.classList.remove("open"); return; }
      var total = r.pages.length + r.ail.length + r.sym.length;
      if (!total) {
        res.innerHTML = '<div class="ss-none">' + T("search_none", "No matches — try another word.") + '</div>';
        box.classList.add("open"); return;
      }
      function group(label, arr, icon) {
        if (!arr.length) return;
        var h = document.createElement("div"); h.className = "ss-group"; h.textContent = label; res.appendChild(h);
        arr.forEach(function (it) {
          var b = document.createElement("button"); b.type = "button"; b.className = "ss-opt"; b.setAttribute("role", "option");
          b.innerHTML = '<span class="ss-ic" aria-hidden="true">' + icon + '</span><span class="ss-nm"></span>';
          b.querySelector(".ss-nm").textContent = it.name;
          b.addEventListener("mousedown", function (e) { e.preventDefault(); go(it.url); });
          res.appendChild(b); items.push(b);
        });
      }
      group(T("search_g_pages", "Pages"), r.pages, "📄");
      group(T("search_g_ail", "Ailments"), r.ail, "🩺");
      group(T("search_g_sym", "Symptoms"), r.sym, "🔎");
      box.classList.add("open");
    }

    var t;
    input.addEventListener("input", function () {
      clearTimeout(t); var q = input.value;
      t = setTimeout(function () { search(q, render); }, 110);
    });
    input.addEventListener("focus", function () { if (input.value.trim().length >= 2) search(input.value, render); });
    input.addEventListener("keydown", function (e) {
      if (!items.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, items.length - 1); paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
      else if (e.key === "Enter") { e.preventDefault(); (items[active] || items[0]).dispatchEvent(new MouseEvent("mousedown")); }
      else if (e.key === "Escape") { close(); input.blur(); }
    });
    function paint() { items.forEach(function (b, i) { b.classList.toggle("active", i === active); }); if (items[active]) items[active].scrollIntoView({ block: "nearest" }); }
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) close(); });

    if (window.SF_applyI18n) window.SF_applyI18n(box);
    window.addEventListener("sf:langchange", function () { if (window.SF_applyI18n) window.SF_applyI18n(box); });
  }

  // ---- deep-link: scroll to (and open) an ailment / symptom target from the hash ----
  // The A–Z page rebuilds its list asynchronously (loadBody + resortAZ), which reflows
  // the page after a one-shot scroll. So we re-scroll on a short interval until the
  // scroll position holds steady (or a time budget runs out), and highlight once.
  // A category page carries the target as an element id; the A-Z symptom list
  // carries the same token in data-sym on the row. Look in both.
  function findTarget(id) {
    return document.getElementById(id) ||
           document.querySelector('[data-sym="' + id + '"]');
  }

  // Every call supersedes the one before it, so two deep-links in quick succession
  // cannot leave two loops fighting over the scroll position.
  var hashTimer = null, hashSeq = 0;

  function scrollToHashTarget() {
    var h = location.hash; if (!h || !/^#(ail|sym)-/.test(h)) return;
    var id = h.slice(1);
    if (hashTimer) { clearInterval(hashTimer); hashTimer = null; }
    var seq = ++hashSeq, tries = 0, lastTop = null, held = 0, marked = false, abort = false;
    var EV = ["wheel", "touchstart", "keydown"];
    function userTookOver() { abort = true; }
    EV.forEach(function (e) { window.addEventListener(e, userTookOver, { passive: true }); });
    function stop() {
      clearInterval(myTimer); hashTimer = null;
      EV.forEach(function (e) { window.removeEventListener(e, userTookOver); });
    }

    /* The page keeps reflowing after we arrive: body text is swapped in by loadBody,
       a <details> may open, and the sticky nav resizes AS WE SCROLL. So do not wait
       for the document height to settle first -- it may never settle, precisely
       because scrolling changes it. Re-assert the position instead, until it holds
       still or the reader takes over.

       Every scroll must be INSTANT. `html` sets scroll-behavior:smooth, and
       behavior:"auto" defers to that, so a plain scrollIntoView here starts a long
       smooth animation that the next reflow cancels -- leaving the reader stranded
       at the top of the page with no idea the link did anything. */
    var myTimer = setInterval(function () {
      if (seq !== hashSeq || abort) { stop(); return; }
      tries++;
      var el = findTarget(id);
      if (el) {
        if (el.tagName === "DETAILS" && !el.open) el.open = true;
        if (!marked) {
          marked = true;
          el.classList.add("sf-hl");
          setTimeout(function () { el.classList.remove("sf-hl"); }, 2800);
        }
        try { el.scrollIntoView({ block: "center", behavior: "instant" }); }
        catch (e) {
          var y = el.getBoundingClientRect().top + window.pageYOffset
                  - (window.innerHeight / 2);
          window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
        }
        var top = Math.round(el.getBoundingClientRect().top);
        if (lastTop !== null && Math.abs(top - lastTop) <= 2) held++; else held = 0;
        lastTop = top;
        if (held >= 2) { stop(); return; }          // it has come to rest
      }
      if (tries >= 20) stop();                      // ~4s budget
    }, 200);
    hashTimer = myTimer;
  }

  window.addEventListener("load", function () { setTimeout(scrollToHashTarget, 300); });
  window.addEventListener("hashchange", scrollToHashTarget);
  window.addEventListener("sf:langchange", function () { setTimeout(scrollToHashTarget, 450); });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
