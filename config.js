/* Symptom Finder — feature toggles (load this BEFORE script.js).
   Set any flag to false to "block" that feature site-wide without
   deleting code. Removing a module file/link also disables it. */
window.SF_CONFIG = {
  ageSexSelector: true,   // per-page age/sex notes selector
  intensityScale: true,   // 1–10 pain / intensity scale
  durationScale:  true,   // 1 day → 2+ years length scale
  sidebar:        true,   // slide-out Symptom Checker (needs data-*.html)
  liquidGlass:    true,   // animated liquid-glass background (needs background.js)
  careFinder:     true,   // "Find Care Near You" entry (needs find-care.html)

  // OPTIONAL — Google Places API (New) key. Leave "" for the free version
  // (Find Care opens Google Maps, which lists nearby options itself).
  // Paste a key here to instead show the top 5 named facilities WITH
  // addresses + distance + directions right inside the Find Care page.
  //
  // How to get one (free tier, ~$200/mo Google credit covers light use):
  //   1. console.cloud.google.com → create a project.
  //   2. Enable "Places API (New)". Enable billing.
  //   3. APIs & Services → Credentials → Create API key.
  //   4. RESTRICT it: Application restriction → HTTP referrers → add your
  //      site domain (e.g. https://yoursite.com/*). API restriction →
  //      "Places API (New)". (A client-side key is visible to visitors,
  //      so referrer-restricting it is important.)
  //   5. Paste it below.
  placesApiKey: "",

  // FREE nearby list (no key, no card): uses OpenStreetMap (Overpass) to show
  // nearby facilities right on the Find Care page. If it can't load within
  // osmTimeoutMs, it falls back to a Google Maps link. Only used when
  // placesApiKey is blank. Best for hospitals / urgent care / clinics.
  osmFinder: true,
  osmTimeoutMs: 30000
};
