/* 沒有網路時也能打開網頁。有網路時一律先拿最新版。資料不在這裡，只存網頁本身。 */
const NAME = 'wtw-page', FILES = ['./', 'config.js', 'icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/privacy.html') || u.pathname.includes('/pc-check')) return;   // 說明頁、下載頁和壓縮檔都不進快取，也不能蓋掉存好的主網頁
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(key);
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => old.clone()), new Promise(ok => setTimeout(() => ok(old.clone()), 4000))]);
  })());
});
