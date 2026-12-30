/* SunmoonCampus(sunmoon) 서비스워커 — 홈 화면 설치와 오프라인 실행용.
   network-first: 온라인이면 항상 최신 파일을 받고, 오프라인일 때만 캐시로 폴백한다. */
var CACHE = "sunmoon-v5";
var CACHE_PREFIX = "sunmoon-";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=2",
  "./icon.svg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () { return caches.match(e.request); }));
});
