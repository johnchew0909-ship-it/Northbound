/* NORTHBOUND service worker: app-shell caching, offline page, web push. */
const STATIC = 'nb-static-v1';
const OFFLINE_URL = '/offline';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(STATIC);
    try {
      const r = await fetch(OFFLINE_URL, { credentials: 'same-origin' });
      if (r.ok) {
        const html = await r.clone().text();
        await c.put(OFFLINE_URL, r);
        const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\ )]+/g) || [])];
        await Promise.all(assets.map((a) => c.add(a).catch(() => {})));
      }
    } catch {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('nb-static-') && k !== STATIC) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;       // never touch Supabase/API traffic
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return;
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    e.respondWith((async () => {
      const c = await caches.open(STATIC); const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
    })());
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(async () => (await caches.match(OFFLINE_URL)) || new Response('Offline', { status: 503 })));
  }
});

self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch {}
  const data = d.data || d;
  const title = data.title || 'NORTHBOUND';
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || '', icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
    tag: data.tag || undefined, data: { url: data.url || '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(self.location.origin)) { await c.focus(); return c.navigate(target); }
    return clients.openWindow(target);
  })());
});
