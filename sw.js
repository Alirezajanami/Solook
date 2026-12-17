/* سلوک | SOLOOK — Service Worker
   برای انتشار نسخه‌ی جدید، فقط عدد VERSION را عوض کنید. */
const VERSION = 'v3.1';
const CACHE = 'solook-' + VERSION;
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
const OPTIONAL = ['./Vazirmatn-Regular.woff2', './Vazirmatn-Medium.woff2', './Vazirmatn-Bold.woff2', './Vazirmatn-ExtraBold.woff2'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    await Promise.allSettled(OPTIONAL.map(u => c.add(u))); // فونت‌ها اختیاری‌اند؛ نبودنشان نصب را خراب نمی‌کند
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('solook-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) return hit;                       // اول کش، در پس‌زمینه به‌روز می‌شود
    const res = await net;
    if (res) return res;
    if (r.mode === 'navigate') return (await c.match('./index.html')) || new Response('', { status: 504 });
    return new Response('', { status: 504 });
  })());
});
