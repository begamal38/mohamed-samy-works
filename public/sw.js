// Offline copy of the site for the installed app. The two lines below are stamped by tools/build.mjs.
// Pages always come from the network first, so a release shows on the very next open; the saved copy is only
// used when there is no connection (or it is dead for 8 seconds). Every address boots from index.html.
const VERSION = '505e1da320';
const FILES = [
  '/',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/assets/site/fdea9edbb7.css',
  '/assets/site/bdba56da4f/app/filters.js',
  '/assets/site/bdba56da4f/app/header.js',
  '/assets/site/bdba56da4f/app/main.js',
  '/assets/site/bdba56da4f/app/overlay.js',
  '/assets/site/bdba56da4f/app/pen.js',
  '/assets/site/bdba56da4f/app/player.js',
  '/assets/site/bdba56da4f/app/reveal.js',
  '/assets/site/bdba56da4f/app/router.js',
  '/assets/site/bdba56da4f/app/scene.js',
  '/assets/site/bdba56da4f/app/scroll.js',
  '/assets/site/bdba56da4f/app/templates.js',
  '/assets/site/bdba56da4f/app/viewer.js',
  '/assets/site/bdba56da4f/app/zoom.js',
  '/assets/site/bdba56da4f/data/icons.js',
  '/assets/site/bdba56da4f/data/pen.js',
  '/assets/site/bdba56da4f/data/projects.js',
  '/assets/site/bdba56da4f/data/site.js',
  '/assets/site/bdba56da4f/data/videos.js',
  '/assets/v2/three-r128.min.js',
  '/assets/fonts/inter-latin-var-5.3.2.woff2',
  '/assets/samy_logo_dark.webp',
  '/assets/v2/sm/samy_home_hero.webp',
  '/assets/v2/sm/proj_kattameya_r1.webp',
  '/assets/v2/sm/after8_real_1.webp',
  '/assets/v2/sm/proj_kitchen_1.webp',
  '/assets/v2/sm/proj_mokattam_1.webp',
  '/assets/v2/sm/proj_buno_2.webp',
  '/assets/v2/sm/proj_rawda_1.webp',
  '/assets/v2/sm/p_pyramids_12.webp',
  '/assets/v2/sm/p_narges_06.webp',
  '/assets/v2/sm/p_makkah_12.webp',
  '/assets/v2/sm/proj_maadi_4.webp',
  '/assets/v2/sm/proj_eastnile_3.webp',
  '/assets/v2/sm/p_kornish_10.webp',
  '/assets/v2/camp/1703244381521862.webp',
  '/assets/v2/camp/2153455455244741-2.webp',
  '/assets/v2/camp/1664342581780808.webp',
  '/assets/v2/camp/1371888748344970.webp',
  '/assets/v2/camp/1899676780706000.webp',
  '/assets/v2/camp/916669524493963.webp',
  '/assets/v2/camp/1543283100267594.webp',
  '/assets/v2/camp/1461240472234773.webp',
  '/assets/v2/camp/821792230828946.webp',
];

const CACHE = 'samy-works-' + VERSION;
const SHELL = '/';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The page and what it needs to draw: all of them or no install (the previous copy stays in place).
    await cache.addAll(FILES.map((f) => new Request(f, { cache: f.startsWith('/assets/') ? 'default' : 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('samy-works-') && key !== CACHE) await caches.delete(key);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

async function page(event) {
  const saved = async () => (await caches.open(CACHE)).match(SHELL);
  const live = (async () => (await event.preloadResponse) || fetch(event.request))();
  live.catch(() => {});
  let timer;
  const dead = new Promise((resolve) => { timer = setTimeout(resolve, 8000); });
  try {
    const first = await Promise.race([live, dead]);
    if (first) return first;
    return (await saved()) || (await live);
  } catch (err) {
    const copy = await saved();
    if (copy) return copy;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function asset(request, url) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    return await fetch(request);
  } catch (err) {
    // Offline, and this size of the photo was never saved: the small copy stands in for it.
    const small = await cache.match('/assets/v2/sm/' + url.pathname.split('/').pop());
    if (small) return small;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else if (url.pathname.startsWith('/assets/')) event.respondWith(asset(request, url));
});
