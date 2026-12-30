/**
 * 太阁英语立志传 · PWA 离线运行与资产缓存 Service Worker (sw.js)
 * - 纯单机离线可用：断网也能畅玩战术卡牌决斗、宅邸装扮与集市贸易
 * - 极速加载：核心 App Shell 秒开
 * - 防白屏设计：ignoreSearch 匹配版本化文件，避免网络抖动导致白屏
 * - 智能缓存更新：Stale-While-Revalidate 机制，自动感知版本更新并平滑替换
 */

const CACHE_NAME = 'taikou-english-v57';

const PRECACHE_ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'css/v44-rush.css',
  'assets/ui/sengoku_crest_3d.webp',
  'assets/ui/antique_japan_map.jpg',
  'assets/environment/scenic_adventure_bg.jpg',
  'assets/environment/tenshu_castle.png',
  'assets/environment/sakura_tree.png',
  'assets/environment/torii_gate.png',
  'assets/environment/stone_lantern.png',
  'assets/environment/castle_gate.png',
  'assets/environment/stone_wall_block.png',
  'assets/characters/tokichiro.png',
  'assets/characters/goblin.png',
  'assets/characters/ninja.png',
  'assets/characters/general.png',
  'assets/characters/shiba.png',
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

// 请求拦截阶段：HTML 页面网络优先确保实时更新；静态资产 Stale-While-Revalidate 离线秒开
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 仅拦截 http/https 的 GET 请求
  if (req.method !== 'GET' || !req.url.startsWith('http')) {
    return;
  }

  // 页面导航请求 (index.html)：网络优先保证最新版本即时可见，断网时离线回退
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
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

  // 静态资产请求：优先匹配本地缓存秒开 (ignoreSearch 兼容 ?v=41 参数)，后台异步更新
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // 1. 优先查缓存 (忽略 ?v=41 查询参数，彻底杜绝缓存穿透白屏)
      const cachedResponse = await cache.match(req, { ignoreSearch: true });
      if (cachedResponse) {
        // 后台静默刷新缓存
        fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(req, networkResponse.clone());
          }
        }).catch(() => {});
        return cachedResponse;
      }

      // 2. 缓存未命中则发起网络请求
      try {
        const networkResponse = await fetch(req);
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          cache.put(req, networkResponse.clone());
        }
        return networkResponse;
      } catch (err) {
        // 网络失败时的离线兜底
        const fallback = await caches.match(req, { ignoreSearch: true });
        if (fallback) return fallback;
        // 杜绝返回 null 导致 TypeError 崩溃
        return new Response('', { status: 408, statusText: 'Offline Asset Unavailable' });
      }
    })
  );
});
