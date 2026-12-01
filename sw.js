// KLXT CRM — service worker : met l'app en cache pour qu'elle s'ouvre sans réseau.
const CACHE = 'klxt-crm-v1.29.0';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './assets/logo-white.png', './assets/bg.jpg', './assets/liquid-mono.jpg', './fonts/slj.woff2', './fonts/zalando-400.woff2', './fonts/zalando-600.woff2', './fonts/zalando-800.woff2', './fonts/spacemono-400.woff2', './fonts/spacemono-700.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // la synchro Apps Script passe directement
  // Réseau d'abord pour la page, sans le cache du navigateur (GitHub Pages le garde 10 min), cache en secours hors ligne.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })));
});

// Notifications envoyées par Apps Script via Firebase (message « data » : title, body, url).
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (err) { j = { data: { body: e.data && e.data.text() } }; }
  const d = Object.assign({}, j.notification || {}, j.data || {});
  e.waitUntil(self.registration.showNotification(d.title || 'KLXT CRM', { body: d.body || '', icon: './icon-192.png', badge: './icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ type: 'open', url }); return c.focus().catch(() => {}); }
    return self.clients.openWindow(url);
  }));
});
