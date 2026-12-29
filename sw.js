// Garde le site dans le téléphone : il s'ouvre vite, et les jeux à un seul téléphone marchent sans réseau.
// Règles : la page est toujours demandée au réseau d'abord (une mise en ligne arrive tout de suite) ; les fichiers
// « ?v=… » ne changent jamais, on les prend dans le téléphone ; les serveurs de parties ne passent jamais par ici.
const CACHE = 'folie-1', HOME = new URL('./', self.registration.scope).href, WAIT = 3500;
const keep = (cache, req, res) => { if (res && res.ok && res.type === 'basic') return cache.put(req, res.clone()).catch(() => {}); };
// fichiers dont la page a besoin, lus dans la page elle-même
const needs = html => [...html.matchAll(/(?:src|srcset|href)="([^"#:]+\.(?:css|js|woff2|webp|jpg|png|svg)(?:\?v=\w+)?)"/g)].map(m => new URL(m[1], HOME).href);

async function store(res) {   // nouvelle page : on range la page, puis ses fichiers, puis on jette les anciennes versions
  const cache = await caches.open(CACHE), html = await res.clone().text(), list = needs(html);
  await Promise.all(list.map(async u => { if (!await cache.match(u)) await keep(cache, u, await fetch(u)); }));
  for (const u of list.filter(u => /\.css/.test(u))) {   // polices citées dans la feuille de style
    const css = await cache.match(u); if (!css) continue;
    await Promise.all([...(await css.text()).matchAll(/url\((polices\/[\w-]+-latin\.woff2)\)/g)].map(async m => { const f = new URL(m[1], HOME).href; if (!await cache.match(f)) await keep(cache, f, await fetch(f)); }));
  }
  await cache.put(HOME, res);   // seulement quand tout est là : la page gardée est toujours complète
  for (const r of await cache.keys()) if (/\?v=/.test(r.url) && !list.includes(r.url)) await cache.delete(r);
}
const getPage = () => fetch(HOME, { cache: 'no-cache' });

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(getPage().then(r => r.ok && store(r))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !req.url.startsWith(HOME) || url.pathname.endsWith('/sw.js')) return;   // serveurs de parties : jamais touchés
  if (req.mode === 'navigate') {
    if (url.pathname !== new URL(HOME).pathname && !url.pathname.endsWith('/index.html')) return;
    const net = getPage();
    e.waitUntil(net.then(r => r.ok && store(r.clone())).catch(() => {}));
    e.respondWith((async () => {
      const old = await (await caches.open(CACHE)).match(HOME);
      if (!old) return net;
      const slow = new Promise(r => setTimeout(r, WAIT, null));   // réseau absent ou trop lent : la page gardée
      const res = await Promise.race([net.catch(() => null), slow]);
      return res && res.ok ? res : old;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(req);
    const load = () => fetch(req).then(r => { keep(cache, req, r); return r; });
    if (!hit) return load();
    if (!/\?v=/.test(req.url) && !/woff2$/.test(url.pathname)) e.waitUntil(load().catch(() => {}));   // image : affichée tout de suite, rafraîchie derrière
    return hit;
  })());
});

// en ouvrant Anime ou Loup-Garou : toutes les images d'avance, pour qu'aucune ne manque en pleine partie
self.addEventListener('message', e => {
  if (!e.data || !Array.isArray(e.data.images)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const u of e.data.images.slice(0, 300)) {
      const f = new URL(String(u), HOME).href; if (!f.startsWith(HOME + 'img/') || await cache.match(f)) continue;
      try { await keep(cache, f, await fetch(f)); } catch { return; }
    }
  })());
});
