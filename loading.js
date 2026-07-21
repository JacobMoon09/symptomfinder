/* Symptom Finder — loading UX: skeleton placeholders, a top progress bar, and
   pull-to-reload (overscroll past the top reloads the page). Self-contained. */
(function () {
  "use strict";
  function T(k, en) { return window.SF_t ? window.SF_t(k, en) : en; }
  var root = document.documentElement;

  /* ---------- 1) Top progress bar (initial load + a manual API) ---------- */
  var topbar = document.createElement("div"); topbar.className = "sf-topbar";
  var w = 0, trickle = null, active = false;
  function mount() { if (!topbar.parentNode && document.body) document.body.appendChild(topbar); }
  var Bar = {
    start: function () {
      mount(); active = true; topbar.classList.remove("sf-done"); w = 8; topbar.style.width = w + "%";
      clearInterval(trickle);
      trickle = setInterval(function () { if (w < 90) { w += Math.max(0.4, (90 - w) * 0.08); topbar.style.width = w + "%"; } }, 220);
    },
    done: function () {
      if (!active) return; active = false; clearInterval(trickle);
      topbar.style.width = "100%"; topbar.classList.add("sf-done");
      setTimeout(function () { topbar.style.width = "0"; }, 420);
    }
  };
  window.SF_bar = Bar;
  Bar.start();
  if (document.readyState === "complete") Bar.done();
  else window.addEventListener("load", function () { setTimeout(Bar.done, 120); });

  /* ---------- 2) Skeletons ---------- */
  function tiles(n) { var h = '<div class="sf-sk-tiles">'; for (var i = 0; i < n; i++) h += '<span class="sf-sk sf-sk-tile"></span>'; return h + "</div>"; }
  function cards(n) { var h = ""; for (var i = 0; i < n; i++) h += '<span class="sf-sk sf-sk-card"></span>'; return h; }
  function lines(n) { var h = "", ws = [92, 68, 84, 60]; for (var i = 0; i < n; i++) h += '<span class="sf-sk sf-sk-line" style="width:' + ws[i % 4] + '%"></span>'; return h; }
  window.SF_skeleton = { tiles: tiles, cards: cards, lines: lines };

  // auto-skeleton for static blocky content marked [data-skeleton]; keeps the real
  // (already-translated) nodes in the DOM and just hides them behind a shimmer sibling
  function skOn() {
    var list = document.querySelectorAll("[data-skeleton]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el._sk) continue;
      var type = el.getAttribute("data-skeleton") || "tiles";
      var n = parseInt(el.getAttribute("data-skeleton-count") || (el.children.length || 6), 10);
      var sk = document.createElement("div"); sk.className = "sf-sk-holder";
      sk.innerHTML = type === "tiles" ? tiles(n) : (type === "cards" ? cards(n) : lines(n));
      el.style.display = "none"; el.parentNode.insertBefore(sk, el); el._sk = sk;
    }
  }
  function skOff() {
    var list = document.querySelectorAll("[data-skeleton]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (!el._sk) continue;
      el._sk.parentNode.removeChild(el._sk); el._sk = null;
      el.style.display = ""; el.classList.add("sf-reveal");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", skOn); else skOn();
  window.addEventListener("load", function () { setTimeout(skOff, 420); });

  /* ---------- Site credit (bottom of every page) ---------- */
  function buildCredit() {
    var wrap = document.querySelector(".wrap");
    if (!wrap || document.getElementById("sfCredit")) return;
    // bold physician reminder, immediately above the credit on every page
    var md = document.createElement("div"); md.className = "sf-consult"; md.id = "sfConsult";
    function paintMd() {
      md.innerHTML = "<b data-i18n=\"consult_md\">Always consult a physician before acting on anything you read on this website.</b>";
      if (window.SF_applyI18n) window.SF_applyI18n(md);
    }
    paintMd(); wrap.appendChild(md);
    window.addEventListener("sf:langchange", paintMd);

    var c = document.createElement("div"); c.className = "sf-credit"; c.id = "sfCredit";
    function paint() {
      c.innerHTML = '<span><a href="privacy.html" data-i18n="privacy_title">Privacy</a></span>' +
        '<span class="dot">&middot;</span>' +
        '<span><span data-i18n="credit_by">Created by</span> <a href="https://www.linkedin.com/in/jacob-moon-aboutme" target="_blank" rel="noopener"><b>Jacob Moon</b></a></span>' +
        '<span class="dot">&middot;</span>' +
        '<span><span data-i18n="credit_contact">Contact</span>: ' +
        '<a href="mailto:jacobmoonbusiness@gmail.com">jacobmoonbusiness@gmail.com</a></span>';
      if (window.SF_applyI18n) window.SF_applyI18n(c);
    }
    paint(); wrap.appendChild(c);
    window.addEventListener("sf:langchange", paint);

    // centred institutional attribution, below the credit line. "Silver Institute" is a
    // proper name kept intact across languages; only the framing ("From the") translates.
    // The name will later become a link — kept as plain text for now.
    var inst = document.createElement("div"); inst.className = "sf-inst"; inst.id = "sfInst";
    function paintInst() {
      inst.innerHTML = '<span data-i18n="credit_from">From the Silver Institute</span>';
      if (window.SF_applyI18n) window.SF_applyI18n(inst);
    }
    paintInst(); wrap.appendChild(inst);
    window.addEventListener("sf:langchange", paintInst);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildCredit); else buildCredit();

  /* ---------- Bookmark prompt ----------
     Browsers give no API to add a bookmark, so this is a hint, not an action. It is
     dismissible, remembers the dismissal (sf-bm), and stays out of the way: it waits
     for a second visit and never shows in an installed PWA (already on the home screen). */
  function bookmarkPrompt() {
    var LS = window.localStorage;
    function g(k) { try { return LS.getItem(k); } catch (e) { return null; } }
    function s(k, v) { try { LS.setItem(k, v); } catch (e) {} }
    if (g("sf-bm") === "off") return;
    // already installed / launched from the home screen → nothing to prompt
    try {
      if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) return;
    } catch (e) {}
    // show from the second visit onwards, so a first-time visitor isn't nagged
    var visits = parseInt(g("sf-visits") || "0", 10) + 1;
    s("sf-visits", String(visits));
    if (visits < 2) return;

    var mac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || "");
    var touch = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    var bar = document.createElement("div"); bar.className = "sf-bm"; bar.id = "sfBm";
    function paint() {
      var how = touch ? T("bm_how_mobile", "Use your browser’s Share or menu button, then “Add to Home Screen”.")
        : T("bm_how", "Press {x}").replace("{x}", mac ? "⌘+D" : "Ctrl+D");
      bar.innerHTML = '<span class="tx">🔖 ' + T("bm_text", "Found this useful? Bookmark Symptom Finder so it’s there when you need it.") +
        ' <b>' + how + "</b></span>" +
        '<button class="sf-bm-x" type="button">' + T("bm_dismiss", "Dismiss") + "</button>";
      bar.querySelector(".sf-bm-x").addEventListener("click", function () {
        s("sf-bm", "off");
        bar.classList.remove("sf-bm-in");
        setTimeout(function () { if (bar.parentNode) bar.parentNode.removeChild(bar); }, 260);
      });
    }
    paint();
    document.body.appendChild(bar);
    setTimeout(function () { bar.classList.add("sf-bm-in"); }, 1400);
    window.addEventListener("sf:langchange", paint);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bookmarkPrompt); else bookmarkPrompt();

  /* ---------- Active page in the nav ----------
     The .primary (amber) class used to be hardcoded on the A–Z Ailments link in every
     page's markup, so that button stayed lit no matter where you were. Derive it from
     the URL instead: exactly one button lit on its own page, none lit anywhere else. */
  function markActiveNav() {
    var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (!here) here = "index.html";
    var links = document.querySelectorAll(".topnav .navrow a.navlink");
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute("href") || "").split("/").pop().toLowerCase();
      var on = href === here;
      links[i].classList.toggle("primary", on);
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", markActiveNav); else markActiveNav();

  /* ---------- Nav row scroll cue ----------
     The banner's second row scrolls sideways when the destination buttons don't all fit
     (narrow phones / large text). Overlay scrollbars on macOS + iOS are invisible until
     you actually scroll, so the row would look complete while a button sat off-screen.
     This drives an edge fade (CSS .sf-can-l / .sf-can-r) from the real scroll position. */
  function navScrollCue() {
    var row = document.querySelector(".topnav .navrow");
    if (!row) return;
    function upd() {
      var max = row.scrollWidth - row.clientWidth;
      row.classList.toggle("sf-can-l", row.scrollLeft > 2);
      row.classList.toggle("sf-can-r", max > 2 && row.scrollLeft < max - 2);
    }
    upd();
    row.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    // translated labels change the buttons' width, so re-measure after a language switch
    window.addEventListener("sf:langchange", function () { setTimeout(upd, 80); });
    // and once webfonts/layout settle
    window.addEventListener("load", function () { setTimeout(upd, 120); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", navScrollCue); else navScrollCue();

  /* ---------- 3) Pull-to-reload (overscroll past the top) ---------- */
  var THRESHOLD = 170, pull = 0, ind = null, tStart = null, reloading = false, idle = null;
  function el() {
    if (!ind) {
      ind = document.createElement("div"); ind.className = "sf-pull";
      ind.innerHTML = '<span class="ic" aria-hidden="true">↻</span><span class="tx"></span>';
      if (document.body) document.body.appendChild(ind);
    }
    return ind;
  }
  function atTop() { return (window.pageYOffset || root.scrollTop || 0) <= 0; }
  function setPull(px) {
    pull = Math.max(0, px); var e = el();
    if (pull <= 0) { e.style.transform = "translate(-50%,-120%)"; e.classList.remove("sf-ready"); return; }
    var frac = Math.min(pull / (THRESHOLD + 40), 1);
    e.style.transform = "translate(-50%," + (frac * 100 - 100) + "%)";
    var ready = pull >= THRESHOLD; e.classList.toggle("sf-ready", ready);
    e.querySelector(".tx").textContent = ready ? T("pull_release", "Release to reload") : T("pull_pull", "Pull to reload");
  }
  function reset() { if (!reloading) setPull(0); }
  function fire() {
    if (reloading) return; reloading = true; var e = el();
    e.classList.add("sf-spin", "sf-ready"); e.style.transform = "translate(-50%,0)";
    e.querySelector(".tx").textContent = T("pull_reloading", "Reloading…");
    setTimeout(function () { location.reload(); }, 380);
  }
  window.addEventListener("wheel", function (ev) {
    if (reloading) return;
    if (ev.deltaY < 0 && atTop()) setPull(pull + (-ev.deltaY));
    else if (ev.deltaY > 0 && pull > 0) setPull(pull - ev.deltaY);
    clearTimeout(idle); idle = setTimeout(function () { if (pull >= THRESHOLD) fire(); else reset(); }, 180);
  }, { passive: true });
  window.addEventListener("touchstart", function (ev) { tStart = (atTop() && ev.touches.length === 1) ? ev.touches[0].clientY : null; }, { passive: true });
  window.addEventListener("touchmove", function (ev) {
    if (tStart == null || reloading) return;
    var dy = ev.touches[0].clientY - tStart;
    if (dy > 0 && atTop()) setPull(dy * 0.6); else if (dy <= 0) setPull(0);
  }, { passive: true });
  window.addEventListener("touchend", function () {
    if (tStart == null || reloading) { tStart = null; return; }
    tStart = null; if (pull >= THRESHOLD) fire(); else reset();
  }, { passive: true });
  window.addEventListener("scroll", function () { if (!atTop() && pull > 0 && !reloading) reset(); }, { passive: true });
})();
