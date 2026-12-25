// ─────────────────────────────────────────────────────
//  SERVICE WORKER — SDH Častohostice
//  Umožní otevřít web i bez signálu. Zásady:
//   • stránky a archivní JSON: vždy nejdřív ze sítě, uložená kopie jen
//     bez spojení — online návštěvník nikdy nedostane starou verzi
//   • obrázky: hned z uložené kopie, na pozadí se obnoví ze sítě
//   • knihovny s verzí v adrese a písma: z uložené kopie (nemění se)
//   • Firebase (databáze, přihlášení) a vše ostatní: bez zásahu
// ─────────────────────────────────────────────────────

// Změna čísla smaže všechny uložené kopie a stáhne je znovu
const CACHE = 'sdh-castohostice-v1';
const CACHE_PREFIX = 'sdh-castohostice-';

// Bez těchto souborů se service worker nenainstaluje
const CORE = ['./', './archiv.html'];

// Stáhnou se předem, ale výpadek některého z nich instalaci nezastaví.
// Adresy knihoven musí odpovídat adresám v index.html a archiv.html.
const EXTRA = [
  './manifest.json',
  './images/logo_nadpis_1.webp',
  './images/logo_nadpis_2.webp',
  'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js',
  'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js',
  'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js',
];

// Cizí adresy, které se smí ukládat
const LIBS = [
  'https://www.gstatic.com/firebasejs/',
  'https://cdn.jsdelivr.net/npm/',
  'https://fonts.googleapis.com/',
  'https://fonts.gstatic.com/',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })));
    await Promise.allSettled(EXTRA.map(u => cache.add(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(n => n.startsWith(CACHE_PREFIX) && n !== CACHE)
      .map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.includes('/images/')) event.respondWith(staleWhileRevalidate(event));
    else event.respondWith(networkFirst(event));
  } else if (LIBS.some(prefix => req.url.startsWith(prefix))) {
    event.respondWith(cacheFirst(event));
  }
});

// Klíč bez parametrů: ?tv i ?akce=… je pořád tatáž stránka a index.html
// je totéž co kořen webu
function pageKey(url) {
  const u = new URL(url);
  return u.origin + u.pathname.replace(/\/index\.html$/, '/');
}

// Uložit jen úspěšné odpovědi; zápis doběhne i po odeslání odpovědi
function store(event, key, res) {
  if (!res.ok) return;
  const copy = res.clone();
  event.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}));
}

async function networkFirst(event) {
  const key = pageKey(event.request.url);
  try {
    // no-cache: ověřit u serveru, GitHub Pages jinak dovolí 10 minut starou kopii
    const res = await fetch(event.request, { cache: 'no-cache' });
    store(event, key, res);
    return res;
  } catch (err) {
    const cached = await caches.match(key);
    if (cached) return cached;
    throw err;
  }
}

async function staleWhileRevalidate(event) {
  const key = pageKey(event.request.url);
  const cached = await caches.match(key);
  const fresh = fetch(event.request).then(res => { store(event, key, res); return res; });
  if (!cached) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return cached;
}

async function cacheFirst(event) {
  const url = event.request.url;
  const cached = await caches.match(url);
  if (cached) return cached;
  // cors: jinak by odpověď byla neprůhledná a nešlo by poznat chybu
  const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
  store(event, url, res);
  return res;
}
