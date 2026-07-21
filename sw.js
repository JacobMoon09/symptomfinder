/* Symptom Finder — service worker (offline support).
   Precaches the app shell so the whole guide works with no connection.
   Pages: network-first (fresh when online, cached when offline).
   Assets (css/js/json/svg): stale-while-revalidate (instant + self-updating).
   Bump CACHE when you change precached files to roll the cache. */
var CACHE = "sf-v55";
var CORE = [
  "index.html", "generalsymptoms.html", "ailments.html", "symptoms.html", "find-care.html", "directory.html",
  "otc.html", "glossary.html", "privacy.html",
  "respiratory.html", "digestive.html", "pain.html", "skin.html", "fever.html", "mental.html",
  "data-symptoms.html", "data-ailments.html",
  "styles.css", "care-finder.css",
  "config.js", "i18n.js", "a11y.js", "background.js", "script.js", "care-finder.js", "body-map.js", "search.js", "loading.js",
  "lang/en.json", "lang/es.json", "lang/fr.json", "lang/zh.json",
  "lang/tl.json", "lang/vi.json", "lang/ko.json", "lang/ru.json",
  "favicon.ico", "icon.svg", "manifest.webmanifest"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // tolerate any single missing file rather than failing the whole install
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;         // don't touch cross-origin (Google/OSM/NIH)

  // page navigations → network-first, fall back to cache (then index.html) offline
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (m) { return m || caches.match("index.html"); });
      })
    );
    return;
  }

  // assets → stale-while-revalidate
  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
