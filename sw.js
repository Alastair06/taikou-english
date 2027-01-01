/**
 * 太阁英语立志传 · PWA 离线运行与资产缓存 Service Worker (sw.js)
 * - 纯单机离线可用：断网也能畅玩战术卡牌决斗、宅邸装扮与集市贸易
 * - 极速加载：核心 App Shell 秒开
 * - 防白屏设计：ignoreSearch 匹配版本化文件，避免网络抖动导致白屏
 * - 智能缓存更新：Stale-While-Revalidate 机制，自动感知版本更新并平滑替换
 */

const CACHE_NAME = 'taikou-english-v65';

const PRECACHE_ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'css/v44-rush.css',
  'assets/ui/sengoku_crest_3d.webp',
  'assets/ui/antique_japan_map.jpg',
  'assets/environment/town_castle_map.jpg',
  'assets/environment/town_port_map.jpg',
  'assets/environment/scenic_adventure_bg.jpg',
  'assets/environment/tenshu_castle.png',
  'assets/environment/sakura_tree.png',
  'assets/environment/torii_gate.png',
  'assets/environment/stone_lantern.png',
  'assets/environment/castle_gate.png',
  'assets/environment/stone_wall_block.png',
  'assets/environment/tile_grass.png',
  'assets/environment/tile_road.png',
  'assets/environment/tile_water.png',
  'assets/environment/tile_stone_wall.png',
  'assets/environment/bridge_taiko.png',
  'assets/environment/bridge_taiko_ns.png',
  'assets/environment/palace_wing.png',
  'assets/environment/garden_bush.png',
  'assets/environment/fern_bush.png',
  'assets/environment/stepping_stone.png',
  'assets/characters/chest.png',
  'assets/characters/tokichiro.png',
  'assets/characters/goblin.png',
  'assets/characters/ninja.png',
  'assets/characters/general.png',
  'assets/characters/shiba.png',
  'assets/characters/v63/enemy_armored.png',
  'assets/characters/v63/enemy_general.png',
  'assets/characters/v63/enemy_goblin.png',
  'assets/characters/v63/enemy_ninja.png',
  'assets/characters/v63/folk_guard.png',
  'assets/characters/v63/folk_maiden.png',
  'assets/characters/v63/folk_peddler.png',
  'assets/characters/v63/gen_hanbei.png',
  'assets/characters/v63/gen_koroku.png',
  'assets/characters/v63/gen_nobunaga.png',
  'assets/characters/v63/gen_toshiie.png',
  'assets/characters/v63/hero_hashiba_down_0.png',
  'assets/characters/v63/hero_hashiba_down_1.png',
  'assets/characters/v63/hero_hashiba_side_0.png',
  'assets/characters/v63/hero_hashiba_side_1.png',
  'assets/characters/v63/hero_hashiba_up_0.png',
  'assets/characters/v63/hero_hashiba_up_1.png',
  'assets/characters/v63/hero_tokichiro_down_0.png',
  'assets/characters/v63/hero_tokichiro_down_1.png',
  'assets/characters/v63/hero_tokichiro_side_0.png',
  'assets/characters/v63/hero_tokichiro_side_1.png',
  'assets/characters/v63/hero_tokichiro_up_0.png',
  'assets/characters/v63/hero_tokichiro_up_1.png',
  'assets/characters/v63/hero_toyotomi_down_0.png',
  'assets/characters/v63/hero_toyotomi_down_1.png',
  'assets/characters/v63/hero_toyotomi_side_0.png',
  'assets/characters/v63/hero_toyotomi_side_1.png',
  'assets/characters/v63/hero_toyotomi_up_0.png',
  'assets/characters/v63/hero_toyotomi_up_1.png',
  'assets/characters/v63/npc_hidenaga.png',
  'assets/characters/v63/npc_ieyasu.png',
  'assets/characters/v63/npc_kanbei.png',
  'assets/characters/v63/npc_kiyomasa.png',
  'assets/characters/v63/npc_masamune.png',
  'assets/characters/v63/npc_nene.png',
  'assets/characters/v63/npc_rikyu.png',
  'assets/characters/v63/npc_sandalmaker.png',
  'assets/characters/v63/npc_shingen.png',
  'assets/characters/v63/npc_sokyu.png',
  'assets/characters/v63/pet_cat.png',
  'assets/characters/v63/pet_kuromaru.png',
  'assets/characters/v63/pet_shiba.png',
  'assets/characters/v63/prop_chest.png',
  'assets/characters/v63/ride_matsukaze.png',
  'assets/characters/v63/ride_tsukige.png',
  'assets/portraits/tokichiro.jpg',
  'assets/portraits/toshiie.jpg',
  'assets/portraits/koroku.jpg',
  'assets/portraits/hanbei.jpg',
  'assets/portraits/hidenaga.jpg',
  'assets/portraits/nene.jpg',
  'assets/portraits/kanbei.jpg',
  'assets/portraits/ieyasu.jpg',
  'assets/portraits/kiyomasa.jpg',
  'assets/portraits/masamune.jpg',
  'assets/portraits/shingen.jpg',
  'assets/portraits/sokyu.jpg',
  'assets/portraits/rikyu.jpg',
  'assets/portraits/sandalmaker.jpg',
  'assets/portraits/nobunaga.jpg',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/apple-touch-icon.png',
  'js/words-data.js',
  'js/speech.js',
  'js/curriculum-extra.js',
  'js/curriculum-data.js',
  'js/taikou-chronicle.js',
  'js/rush-store.js',
  'js/rush-engine.js',
  'js/taikou-map.js',
  'js/taikou-town.js',
  'js/dojo-games.js',
  'js/dojo-extra.js'
];

// 安装阶段：预缓存核心静态资源
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] 预缓存太阁英语核心资产...');
      return cache.addAll(PRECACHE_ASSETS.map((url) => new Request(url, { cache: 'no-cache' })))
        .catch((err) => {
          console.warn('[ServiceWorker] 部分资产预缓存跳过:', err);
        });
    })
  );
});

// 激活阶段：清理旧版本缓存，立即接管所有客户端
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[ServiceWorker] 移除历史旧缓存:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 请求拦截阶段：HTML / CSS / JS 网络优先保证版本一致；图片/图标等静态媒体 Cache-First 离线秒开
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 仅拦截 http/https 的 GET 请求
  if (req.method !== 'GET' || !req.url.startsWith('http')) {
    return;
  }

  let url;
  try {
    url = new URL(req.url);
  } catch (err) {
    return;
  }
  const isSameOrigin = url.origin === self.location.origin;

  // 页面导航请求 (index.html)：网络优先保证最新版本即时可见，断网时离线回退
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const resClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('./', { ignoreSearch: true }).then(res => res || caches.match('index.html', { ignoreSearch: true })))
    );
    return;
  }

  // CSS 与 JS 代码文件：同源改为网络优先，杜绝「新 HTML + 旧 CSS/JS」版本撕裂
  const isCodeAsset = isSameOrigin && (
    req.destination === 'style' ||
    req.destination === 'script' ||
    /\.(css|js)$/i.test(url.pathname)
  );
  if (isCodeAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const networkResponse = await fetch(req, { cache: 'no-cache' });
          if (networkResponse && networkResponse.status === 200) {
            cache.put(req, networkResponse.clone());
          }
          return networkResponse;
        } catch (err) {
          const exact = await cache.match(req);
          if (exact) return exact;
          const ignored = await cache.match(req, { ignoreSearch: true });
          if (ignored) return ignored;
          const globalFallback = await caches.match(req, { ignoreSearch: true });
          if (globalFallback) return globalFallback;
          return new Response('', { status: 408, statusText: 'Offline Asset Unavailable' });
        }
      })
    );
    return;
  }

  // 静态媒体资产请求（图片/字体/图标）：优先匹配本地缓存秒开，后台异步更新
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(req, { ignoreSearch: true });
      if (cachedResponse) {
        fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(req, networkResponse.clone());
          }
        }).catch(() => {});
        return cachedResponse;
      }

      try {
        const networkResponse = await fetch(req);
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          cache.put(req, networkResponse.clone());
        }
        return networkResponse;
      } catch (err) {
        const fallback = await caches.match(req, { ignoreSearch: true });
        if (fallback) return fallback;
        return new Response('', { status: 408, statusText: 'Offline Asset Unavailable' });
      }
    })
  );
});
