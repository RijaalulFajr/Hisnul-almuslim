// رجال الفجر: آف لائن کے لیے سادہ سروس ورکر
const HOSTS = ['cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com','www.gstatic.com'];
const C = 'rjl-shell-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const lib = HOSTS.includes(u.hostname);
  const page = u.origin === location.origin && (r.mode === 'navigate' || /\.html$/.test(u.pathname));
  if (!lib && !page) return;
  e.respondWith(lib ? cacheFirst(r) : networkFirst(r));
});
async function cacheFirst(r) {
  const hit = await caches.match(r);
  if (hit) return hit;
  const res = await fetch(r);
  if (res && (res.ok || res.type === 'opaque')) { const c = await caches.open(C); c.put(r, res.clone()); }
  return res;
}
async function networkFirst(r) {
  try {
    const res = await fetch(r);
    if (res && res.ok) { const c = await caches.open(C); c.put(r, res.clone()); }
    return res;
  } catch (err) {
    const hit = await caches.match(r, { ignoreSearch: true });
    return hit || Response.error();
  }
}
