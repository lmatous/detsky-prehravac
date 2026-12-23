// Service worker: zatím jen umožní instalaci na plochu; ukládání do mezipaměti přidá položka backlogu.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
