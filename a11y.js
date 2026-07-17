/* Symptom Finder — accessibility controls
   Dark mode, reading-text size, and dyslexia-friendly typography.
   Prefs persist in localStorage (sf-theme / sf-fs / sf-dys) and are applied to
   <html> as data-theme / data-fs / data-dys. A tiny inline <head> script applies
   them pre-paint (no flash); this file re-applies and builds the live control UI. */
(function () {
  "use strict";
  var D = document.documentElement, LS = window.localStorage;
  function get(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) LS.removeItem(k); else LS.setItem(k, v); } catch (e) {} }

  // effective theme = explicit choice, else light (site default is Bright; the OS
  // dark preference is NOT auto-followed — users opt in via the Display control)
  function effectiveTheme() { return get("sf-theme") === "dark" ? "dark" : "light"; }
  function applyAll() {
    D.setAttribute("data-theme", effectiveTheme() === "dark" ? "dark" : "light");
    // default text size is the smallest step ("sm") until the user chooses otherwise
    var fs = get("sf-fs") || "sm"; D.setAttribute("data-fs", fs);
    if (get("sf-dys") === "on") D.setAttribute("data-dys", "on"); else D.removeAttribute("data-dys");
  }
  applyAll();

  // translation helper (falls back to the given English if i18n not ready)
  function T(key, en) { return (window.SF_t ? window.SF_t(key, en) : en); }

  function seg(labelKey, labelEn, options, current, onPick) {
    // options: [ [value, i18nKey, enText, extraClass?], ... ]
    var row = document.createElement("div"); row.className = "a11y-row";
    var lab = document.createElement("span"); lab.className = "a11y-lab";
    lab.setAttribute("data-i18n", labelKey); lab.textContent = labelEn; row.appendChild(lab);
    var wrap = document.createElement("div"); wrap.className = "a11y-seg";
    options.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button";
      b.setAttribute("data-val", o[0]);
      b.className = (o[3] || "") + (o[0] === current ? " active" : "");
      b.innerHTML = '<span data-i18n="' + o[1] + '">' + o[2] + '</span>';
      b.addEventListener("click", function () {
        wrap.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active"); onPick(o[0]);
      });
      wrap.appendChild(b);
    });
    row.appendChild(wrap); return row;
  }

  function build() {
    var nav = document.querySelector(".topnav .inner");
    if (!nav || document.getElementById("sfA11y")) return;

    var box = document.createElement("div"); box.className = "a11y-select"; box.id = "sfA11y";
    var btn = document.createElement("button");
    btn.className = "a11y-btn"; btn.type = "button";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("data-i18n-aria", "a11y_btn"); btn.setAttribute("aria-label", "Display & accessibility");
    btn.innerHTML = '<span class="ico" aria-hidden="true">◐</span><span data-i18n="a11y_btn_short">Display</span>';

    var menu = document.createElement("div"); menu.className = "a11y-menu"; menu.setAttribute("role", "menu");

    // Theme
    menu.appendChild(seg("a11y_theme", "Theme", [
      ["light", "a11y_light", "☀ Light"],
      ["dark", "a11y_dark", "☾ Dark"]
    ], effectiveTheme(), function (v) {
      set("sf-theme", v); applyAll();
    }));

    // Text size
    menu.appendChild(seg("a11y_textsize", "Text size", [
      ["sm", "a11y_sz_s", "A", "sz-s"],
      ["md", "a11y_sz_m", "A", "sz-m"],
      ["lg", "a11y_sz_l", "A", "sz-l"],
      ["xl", "a11y_sz_x", "A", "sz-x"]
    ], get("sf-fs") || "sm", function (v) {
      set("sf-fs", v); applyAll();
    }));

    // Reading (dyslexia-friendly typography)
    menu.appendChild(seg("a11y_reading", "Reading", [
      ["off", "a11y_standard", "Standard"],
      ["on", "a11y_dyslexia", "Dyslexia-friendly"]
    ], get("sf-dys") === "on" ? "on" : "off", function (v) {
      set("sf-dys", v === "on" ? "on" : null); applyAll();
    }));

    box.appendChild(btn); box.appendChild(menu);
    nav.appendChild(box);

    // give the size buttons visibly different glyph sizes
    var sizes = { "sz-s": "12px", "sz-m": "15px", "sz-l": "19px", "sz-x": "23px" };
    Object.keys(sizes).forEach(function (c) {
      var el = menu.querySelector("." + c + " span"); if (el) el.style.fontSize = sizes[c];
    });

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = box.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function () { box.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
    menu.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.classList.remove("open"); });

    // translate freshly-built labels; keep them translated on language change
    if (window.SF_applyI18n) window.SF_applyI18n(box);
    window.addEventListener("sf:langchange", function () { if (window.SF_applyI18n) window.SF_applyI18n(box); });
  }

  /* The OS dark preference is deliberately not followed: the site default is Bright.
     Dark mode is opt-in through the Display control. */

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
