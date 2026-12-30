// Offline cache for لعبة الكشافة الجزائرية (PWA)
// Network-first: updates apply on next open; cache is the offline fallback.
const CACHE = 'tamim-game-v13';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/activities-arts.js",
  "./js/activities-camp.js",
  "./js/activities-data.js",
  "./js/activities-earth.js",
  "./js/activities-hobbies.js",
  "./js/activities-nature.js",
  "./js/activities-outdoor.js",
  "./js/activities-pros.js",
  "./js/activities-safety.js",
  "./js/activities-skills.js",
  "./js/anthems-data.js",
  "./js/app.js",
  "./js/auth.js",
  "./js/club-data.js",
  "./js/data-advanced.js",
  "./js/data-cubs.js",
  "./js/data-leaders.js",
  "./js/data-rovers.js",
  "./js/data-scouts.js",
  "./js/encyclopedia-data.js",
  "./js/firebase-config.js",
  "./js/i18n.js",
  "./js/league.js",
  "./js/leader-data.js",
  "./js/promise-data.js",
  "./js/seasons-data.js",
  "./js/story-data.js",
  "./js/tamim-data.js",
  "./js/wilayas-data.js"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
