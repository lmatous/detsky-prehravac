// Service worker: instalace na plochu a otevření stránky i bez internetu.
// Vlastní soubory stránky: nejdřív síť (nová verze hned), bez sítě z mezipaměti. Cizí adresy (zvuk, YouTube, Spotify) neřeší.
const CACHE = 'prehravac-v6';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'catalog.json',
  'js/app.js', 'js/trial.js', 'js/pkce.js', 'js/engines.js', 'js/icons.js', 'js/catalog.js', 'js/playing.js', 'js/kids.js', 'js/player.js', 'js/parent.js', 'js/parent-ui.js', 'js/github.js', 'js/heard.js', 'js/timer.js', 'js/plan.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Katalog se stahuje s proměnnou v adrese (obejde mezipaměť Pages); v mezipaměti jen jednou, bez ní.
  const key = url.pathname.endsWith('/catalog.json') ? new URL('catalog.json', self.registration.scope).href : req;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))),
  );
});
