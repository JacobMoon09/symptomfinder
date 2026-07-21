/* Symptom Finder — liquid-glass background (self-contained feature module).
   ------------------------------------------------------------------------
   Injects a fixed behind-everything layer with:
     • soft drifting colour "blobs" (the liquid),
     • slowly floating, very faint medical line-icons (stethoscope, syringe,
       pill, heart, DNA, thermometer, flask, lungs, molecule, cross, …),
   then frosts the page surfaces (nav, sheet, cards, sidebar) into glass.

   Everything is deliberately LOW-CONTRAST and SLOW so medical text stays the
   focus and remains crisp. Honours prefers-reduced-motion (freezes motion).
   Disable entirely with  SF_CONFIG.liquidGlass = false  in config.js. */
(function () {
  "use strict";
  var C = window.SF_CONFIG || {};
  if (C.liquidGlass === false) return;

  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- medical line-icons (24x24, stroked, no fill) ---- */
  var ICONS = {
    stethoscope: '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M4 3h3M13 3h3"/>' +
                 '<path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="9" r="2.4"/>',
    syringe:     '<path d="M17 3l4 4"/><path d="M19.5 5.5 14 11"/><path d="M13 6l5 5"/>' +
                 '<path d="M12.5 7.5 5 15v4h4l7.5-7.5z"/><path d="M8 13l3 3M10.5 10.5l3 3"/><path d="M5 19l-3 3"/>',
    pill:        '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/>' +
                 '<path d="M8.5 8.5 15.5 15.5"/>',
    heart:       '<path d="M12 20s-7-4.4-7-9a3.8 3.8 0 0 1 7-2.3A3.8 3.8 0 0 1 19 11c0 4.6-7 9-7 9z"/>' +
                 '<path d="M5.5 12h3l1.4-2.6 2 5.2 1.4-2.6h4.2"/>',
    dna:         '<path d="M7 2c0 5 10 5 10 10S7 17 7 22"/><path d="M17 2c0 5-10 5-10 10s10 5 10 10"/>' +
                 '<path d="M8.4 6h7.2M7.2 10h9.6M7.2 14h9.6M8.4 18h7.2"/>',
    thermometer: '<path d="M13.5 14.2V5a2 2 0 1 0-4 0v9.2a4.2 4.2 0 1 0 4 0z"/><path d="M11.5 8h2M11.5 11h2"/>',
    flask:       '<path d="M9 2h6"/><path d="M10 2v6.4L4.7 18a2 2 0 0 0 1.7 3h11.2a2 2 0 0 0 1.7-3L14 8.4V2"/>' +
                 '<path d="M7 15h10"/>',
    lungs:       '<path d="M12 3v9"/><path d="M9.5 12c0-2.6-4.5-2-4.5 2.4V19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-7z"/>' +
                 '<path d="M14.5 12c0-2.6 4.5-2 4.5 2.4V19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-7z"/>',
    molecule:    '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="17" r="2.2"/><circle cx="19" cy="17" r="2.2"/>' +
                 '<circle cx="12" cy="13" r="2.2"/><path d="M12 7.2v3.6M10.2 14.4 6.6 16M13.8 14.4l3.6 1.6"/>',
    cross:       '<path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/>',
    microscope:  '<path d="M9 20h9"/><path d="M6 20h1"/><path d="M11 17a6 6 0 0 0 6-6 6 6 0 0 0-3-5.2"/>' +
                 '<path d="M10.5 4.5 8 3l-3 5 2.5 1.5z"/><path d="M6.7 9.3 5.2 12"/><path d="M4 20h3"/>',
    virus:       '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4' +
                 'M5 5l2.8 2.8M16.2 16.2 19 19M19 5l-2.8 2.8M7.8 16.2 5 19"/>',
    drop:        '<path d="M12 3s6.5 7.2 6.5 11.2A6.5 6.5 0 1 1 5.5 14.2C5.5 10.2 12 3 12 3z"/>',
    bandage:     '<rect x="2" y="8.5" width="20" height="7" rx="3.5" transform="rotate(-40 12 12)"/>' +
                 '<circle cx="10" cy="14" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="14" cy="10" r=".6"/>' +
                 '<circle cx="14" cy="14" r=".6"/><circle cx="10" cy="10" r=".6"/>',
    ecg:         '<path d="M2 12h4l2-6 4 12 2.5-6H22"/>'
  };

  /* deterministic layout so it always looks composed, never random-junky.
     [icon, left%, top%, size(px), rotate(deg), driftDuration(s), delay(s), opacity] */
  var PLACE = [
    ["stethoscope",  6, 14, 118, -12, 46,  0,  .10],
    ["syringe",     78,  8,  96,  14, 54, -7,  .09],
    ["dna",         88, 46, 132,  -6, 62, -3,  .08],
    ["heart",       14, 62, 104,   8, 50, -12, .10],
    ["pill",        68, 74, 110, -20, 58, -5,  .09],
    ["thermometer", 40,  4,  84,  10, 44, -9,  .08],
    ["lungs",       50, 52, 140,  -4, 66, -16, .07],
    ["molecule",    24, 34,  92,  16, 52, -2,  .08],
    ["flask",       92, 80,  88, -14, 48, -11, .09],
    ["cross",        3, 88,  76,  12, 42, -6,  .08],
    ["virus",       60, 26,  80,  -8, 56, -14, .07],
    ["microscope",  30, 86, 100,   6, 60, -1,  .08],
    ["drop",        82, 62,  70,  18, 40, -8,  .09],
    ["bandage",     46, 90,  94, -10, 50, -4,  .08],
    ["ecg",         18,  4, 120,   4, 38, -13, .07],
    ["ecg",         70, 96, 110,  -4, 44, -6,  .06]
  ];

  var css = [
    /* ---------- the moving layer ---------- */
    '.sf-bg{position:fixed;inset:0;z-index:-2;overflow:hidden;pointer-events:none;',
    '  background:linear-gradient(160deg,#f7f9fc 0%,#eef2f8 40%,#e8eef7 75%,#f7f9fc 100%)}',
    /* soft liquid blobs */
    '.sf-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;will-change:transform}',
    '.sf-b1{width:52vw;height:52vw;left:-12vw;top:-14vw;background:radial-gradient(circle,#bfdbfe 0%,rgba(191,219,254,0) 68%)}',
    '.sf-b2{width:46vw;height:46vw;right:-10vw;top:6vh;background:radial-gradient(circle,#c7d7f0 0%,rgba(199,215,240,0) 68%)}',
    '.sf-b3{width:58vw;height:58vw;left:18vw;bottom:-24vw;background:radial-gradient(circle,#d6e4f7 0%,rgba(214,228,247,0) 68%)}',
    '.sf-b4{width:40vw;height:40vw;right:6vw;bottom:-8vw;background:radial-gradient(circle,#dbe6f5 0%,rgba(219,230,245,0) 68%)}',
    /* floating medical icons */
    '.sf-ico{position:absolute;color:#1e3a8a;will-change:transform;filter:blur(.3px)}',
    '.sf-ico svg{width:100%;height:100%;display:block;fill:none;stroke:currentColor;stroke-width:1.15;',
    '  stroke-linecap:round;stroke-linejoin:round}',

    /* ---------- glass surfaces ---------- */
    '.topnav{background:rgba(30,58,138,.86)!important;-webkit-backdrop-filter:blur(16px) saturate(150%);',
    '  backdrop-filter:blur(16px) saturate(150%)}',
    '.wrap{background:rgba(255,255,255,.74)!important;-webkit-backdrop-filter:blur(20px) saturate(135%);',
    '  backdrop-filter:blur(20px) saturate(135%);',
    '  border-color:rgba(255,255,255,.75)!important;',
    '  box-shadow:0 4px 20px rgba(30,58,138,.10),inset 0 1px 0 rgba(255,255,255,.85)!important}',
    '.card,.legend,.scale,.dscale,.info,.selector,.az-bar{background:rgba(255,255,255,.62)!important;',
    '  -webkit-backdrop-filter:blur(12px) saturate(130%);backdrop-filter:blur(12px) saturate(130%);',
    '  border-color:rgba(255,255,255,.8)!important;',
    '  box-shadow:0 2px 12px rgba(30,58,138,.07),inset 0 1px 0 rgba(255,255,255,.9)!important}',
    '.tile{background:rgba(255,255,255,.60)!important;-webkit-backdrop-filter:blur(12px) saturate(130%);',
    '  backdrop-filter:blur(12px) saturate(130%);border-color:rgba(255,255,255,.8)!important}',
    '.sidebar{background:rgba(250,251,253,.88)!important;-webkit-backdrop-filter:blur(22px) saturate(140%);',
    '  backdrop-filter:blur(22px) saturate(140%)}',
    '.sb-head{background:rgba(30,58,138,.92)!important}',
    /* keep text surfaces readable: callouts stay solid-ish */
    '.emergency,.crisis,.disclaimer{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',

    /* ---------- motion ---------- */
    '@keyframes sf-drift{0%{transform:translate3d(0,0,0) scale(1)}',
    '  33%{transform:translate3d(3vw,-2vh,0) scale(1.07)}',
    '  66%{transform:translate3d(-2vw,2.5vh,0) scale(.95)}',
    '  100%{transform:translate3d(0,0,0) scale(1)}}',
    '@keyframes sf-float{0%{transform:translate3d(0,0,0) rotate(var(--r));opacity:0}',
    '  12%{opacity:var(--o)}',
    '  50%{transform:translate3d(1.6vw,-4.5vh,0) rotate(calc(var(--r) + 7deg));opacity:var(--o)}',
    '  88%{opacity:var(--o)}',
    '  100%{transform:translate3d(0,-9vh,0) rotate(calc(var(--r) + 14deg));opacity:0}}',
    '.sf-blob{animation:sf-drift var(--d,48s) ease-in-out infinite;animation-delay:var(--dl,0s)}',
    '.sf-ico{opacity:0;animation:sf-float var(--d,50s) ease-in-out infinite;animation-delay:var(--dl,0s)}',
    '@media (prefers-reduced-motion: reduce){',
    '  .sf-blob,.sf-ico{animation:none!important}.sf-ico{opacity:var(--o)}}',
    /* phones: fewer, calmer */
    '@media (max-width:640px){.sf-ico{display:none}.sf-ico.keep{display:block}.sf-blob{filter:blur(52px)}}'
  ].join("");

  function boot() {
    if (document.querySelector(".sf-bg")) return;

    var st = document.createElement("style");
    st.id = "sfBgStyle"; st.textContent = css;
    document.head.appendChild(st);

    var bg = document.createElement("div");
    bg.className = "sf-bg"; bg.setAttribute("aria-hidden", "true");

    ["sf-b1", "sf-b2", "sf-b3", "sf-b4"].forEach(function (c, i) {
      var b = document.createElement("div");
      b.className = "sf-blob " + c;
      b.style.setProperty("--d", (42 + i * 9) + "s");
      b.style.setProperty("--dl", (-i * 6) + "s");
      bg.appendChild(b);
    });

    PLACE.forEach(function (p, i) {
      var name = p[0];
      var d = document.createElement("div");
      d.className = "sf-ico" + (i % 4 === 0 ? " keep" : "");
      d.style.left = p[1] + "%";
      d.style.top = p[2] + "%";
      d.style.width = p[3] + "px";
      d.style.height = p[3] + "px";
      d.style.setProperty("--r", p[4] + "deg");
      d.style.setProperty("--d", p[5] + "s");
      d.style.setProperty("--dl", p[6] + "s");
      d.style.setProperty("--o", REDUCED ? Math.min(p[7], .07) : p[7]);
      d.innerHTML = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' + ICONS[name] + "</svg>";
      bg.appendChild(d);
    });

    document.body.appendChild(bg);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
