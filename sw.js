/* 흥양기 서비스워커 — 배포 시 __DEPLOY_SHA__가 실제 커밋 SHA로 치환됩니다. */
const APP_VERSION = '107.0.0';
const BUILD_ID = '__DEPLOY_SHA__';
const CACHE_PREFIX = 'hy-';
const STATIC_CACHE = `${CACHE_PREFIX}static-${APP_VERSION}-${BUILD_ID}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${APP_VERSION}-${BUILD_ID}`;
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './update-client.js',
  './server-api.js',
  './version.json',
  './heungyanggi_card_catalog.json',
  './build-info.json',
  './admin/dungeon-flow.html',
  './admin/card-battle-v85.js',
  './admin/shadow-stage-v90.js',
  './admin/card-battle-v85.css',
  './portrait.css',
  './card-system.js',
  './card-combat.js',
  './assets/ui/encounters.js',
  './assets/ui/wishes.js','./assets/ui/hunts.js','./admin/hunt.js','./assets/ui/materials.js', './assets/ui/chapter-1.js','./admin/chapter.js','./assets/story/jars.webp','./assets/story/village.webp','./assets/story/flat.webp', './assets/story/dokssal.webp','./assets/story/dangsan.webp','./assets/story/frozen.webp','./assets/story/farewell.webp','./assets/story/grandma.webp','./assets/story/buni.webp','./assets/story/gaetmari.webp','./assets/battle-v97/road-geogeum.webp','./assets/battle-v97/road-goheung.webp','./assets/battle-v97/road-naro.webp','./assets/battle-v97/road-nokdong.webp','./assets/battle-v97/road-palyoung.webp','./assets/battle-v97/road-sorok.webp','./assets/battle-v97/road-yeoja.webp',
  './admin/encounter-v96.js',
  './admin/portrait-journey.css',
  './admin/battle-v97.css',
  './admin/battle-fx-v97.js',
  './admin/boss-rig.js',
  './admin/ghost-rig.js',
  './admin/jangdan.js',
  './assets/portrait/title.webp',
  './assets/portrait/logo.webp',
  './assets/companion-3d/C075.webp',
  './assets/cards-v99/C075.webp','./assets/codex/name-brush.woff2','./assets/codex/gate.webp','./assets/ui/scenes.js','./assets/ui/map-scene.js','./assets/ui/back.js','./assets/ui/scroll.js','./assets/scenes/bag-open.webp','./assets/scenes/map-read.webp','./assets/scenes/map-goheung.webp','./assets/scenes/ain-base.webp','./assets/scenes/ain-happy.webp','./assets/scenes/ain-worry.webp','./assets/scenes/bg-yeojaman.webp','./assets/scenes/bg-goheung.webp','./assets/scenes/bg-nokdong.webp','./assets/scenes/bg-palyoung.webp','./assets/scenes/bg-geogeum.webp','./assets/scenes/bg-naro.webp','./assets/scenes/bg-sorok.webp','./assets/ui/tap.js','./assets/ui/card-grow.js','./assets/items/paper.webp','./assets/items/rope.webp','./assets/items/food.webp','./assets/codex/scene-water.webp','./assets/codex/scene-hall.webp','./assets/codex/scene-dark.webp','./assets/codex/orb-water-1.webp','./assets/codex/orb-water-2.webp','./assets/codex/orb-water-3.webp','./assets/codex/orb-water-4.webp','./assets/codex/orb-hall-1.webp','./assets/codex/orb-hall-2.webp','./assets/codex/orb-hall-3.webp','./assets/codex/orb-hall-4.webp','./assets/codex/orb-dark-1.webp','./assets/codex/orb-dark-2.webp','./assets/codex/orb-dark-3.webp','./assets/codex/orb-dark-4.webp',
  './assets/hub_poster.png',
  './assets/dungeon-v75/stage-01-threshold.webp',
  './assets/dungeon-v75/stage-02-village.webp',
  './assets/dungeon-v75/stage-03-tidal-maze.webp',
  './assets/dungeon-v75/stage-04-ridge.webp',
  './assets/dungeon-v75/stage-05-ritual-rest.webp',
  './assets/dungeon-v75/stage-06-sea-cave.webp',
  './assets/dungeon-v75/stage-07-taboo-gate.webp',
  './assets/battle-v77/ain-recorder-combat.png',
  './assets/scenes/clue/geogeum-2.webp','./assets/scenes/clue/geogeum-3.webp','./assets/scenes/clue/naro-2.webp','./assets/scenes/clue/naro-3.webp','./assets/scenes/clue/nokdong-2.webp','./assets/scenes/clue/nokdong-3.webp','./assets/scenes/clue/palyoung-2.webp','./assets/scenes/clue/palyoung-3.webp','./assets/scenes/clue/yeoja-2.webp','./assets/scenes/clue/yeoja-3.webp','./assets/scenes/travel/geogeum-1.webp','./assets/scenes/travel/geogeum-3.webp','./assets/scenes/travel/geogeum-4.webp','./assets/scenes/travel/naro-1.webp','./assets/scenes/travel/naro-2.webp','./assets/scenes/travel/naro-3.webp','./assets/scenes/travel/naro-4.webp','./assets/scenes/travel/nokdong-1.webp','./assets/scenes/travel/nokdong-2.webp','./assets/scenes/travel/nokdong-4.webp','./assets/scenes/travel/palyoung-2.webp','./assets/scenes/travel/palyoung-3.webp','./assets/scenes/travel/palyoung-4.webp','./assets/scenes/travel/palyoung-saja.webp','./assets/scenes/travel/palyoung-oro.webp','./assets/scenes/travel/palyoung-duryu.webp','./assets/scenes/travel/palyoung-jeokchwi.webp','./assets/scenes/travel/yeoja-1.webp','./assets/scenes/travel/yeoja-2.webp','./assets/scenes/travel/yeoja-3.webp',
  './assets/travel-v78/yeojaman-golden-road.webp',
  './assets/travel-v78/nokdong-night-harbor.webp',
  './assets/travel-v78/palyoung-eight-peaks.webp',
  './assets/travel-v78/geogeum-bridge-coast.webp',
  './assets/travel-v78/naro-space-harbor.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      for (const url of CORE) {
        try { await cache.add(new Request(url, { cache: 'reload' })); }
        catch (error) { console.warn('[HY SW] precache skipped:', url, error); }
      }
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE && key !== RUNTIME_CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  if (type === 'CLEAR_CACHES') {
    event.waitUntil(caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith(CACHE_PREFIX)).map((key) => caches.delete(key))
    )));
  }
  if (type === 'GET_VERSION') {
    event.source?.postMessage({ type: 'HY_SW_VERSION', version: APP_VERSION, build: BUILD_ID });
  }
});

const isFreshControlFile = (url) => /\/(version|build-info)\.json$/.test(url.pathname)
  || /\/(update-client|server-api|sw)\.js$/.test(url.pathname);

async function networkFirst(request, fallbackUrl = null) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request).then((response) => {
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => null);
  return cached || network || Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 동영상 Range 응답은 부분 캐시 충돌을 피하기 위해 브라우저 네트워크에 맡긴다.
  if (request.headers.has('range') || request.destination === 'video' || request.destination === 'audio') {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  if (isFreshControlFile(url)) {
    event.respondWith(networkFirst(new Request(request, { cache: 'no-store' })));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, './index.html'));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});
