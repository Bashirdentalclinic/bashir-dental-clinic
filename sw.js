/* Bashir Dental Clinic — tiny offline cache. Pages are fetched fresh when online (network-first); the cache is only a fallback so
   the timings, contact numbers and price list still open with a weak connection. Cross-origin requests (Firebase, fonts, maps) are never cached. */
var V = "bdc-v1", CORE = ["./", "index.html", "contact.html", "treatments.html", "estimate.html", "emergency.html", "first-visit.html", "tips.html", "style.css", "extras.css", "config.js", "site.js", "extras.js", "home-extras.js", "home-extras.css", "i18n.js", "assets/logo.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin || /login|admin/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("index.html"); }); }));
});
