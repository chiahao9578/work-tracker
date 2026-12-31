/* 沒有網路時也能打開網頁。有網路時一律先拿最新版。資料不在這裡，只存網頁本身。 */
const NAME = 'wtw-page', FILES = ['./', 'config.js', 'icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  /* 只管自己這個資料夾的網頁和 FILES 裡的檔案。同一份網站放在 / 和 /work-tracker/ 兩個網址，
     不能插手對方，也不能讓說明頁、下載檔蓋掉存好的主網頁 */
  const u = new URL(e.request.url), here = new URL('./', location.href).pathname, name = u.pathname.startsWith(here) ? u.pathname.slice(here.length) : null;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !['', 'index.html', 'config.js', 'icon.png'].includes(name)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(key);
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => old.clone()), new Promise(ok => setTimeout(() => ok(old.clone()), 4000))]);
  })());
});
