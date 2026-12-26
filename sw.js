// Simpan fail aplikasi supaya boleh dimain tanpa internet.
// Rangkaian didahulukan supaya versi baharu sentiasa sampai; simpanan digunakan bila tiada talian.
const AWAL = 'pandai-matematik-', CACHE = AWAL + '3';
const FAIL = ['./', 'js/enjin.js?v=3', 'manifest.webmanifest', 'ikon/192.png', 'ikon/512.png', 'ikon/180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL)).then(() => self.skipWaiting())));
// Domain github.io dikongsi dengan projek lain: padam simpanan aplikasi ini sahaja.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(AWAL) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (u.origin !== location.origin && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), ada = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    if (font && ada) return ada;
    try {
      const had = ada ? AbortSignal.timeout(4000) : undefined; // talian perlahan: guna simpanan
      const r = await fetch(e.request, had && { signal: had });
      if (r.ok || font && r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()));
      return r;
    } catch (x) {
      return ada || (e.request.mode === 'navigate' && await c.match('./')) || Response.error();
    }
  })());
});
