/* TimeFlow Service Worker：离线缓存应用外壳（仅处理同源 GET 请求）
   策略：stale-while-revalidate（先出缓存、后台更新，离线可用；无缓存时才等网络） */
const CACHE = 'timeflow-shell-v4';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return ASSETS.reduce(function (p, u) {
        return p.then(function () {
          return fetch(u, { cache: 'no-cache' }).then(function (r) {
            if (r && r.ok) return c.put(u, r);
          }).catch(function () { /* 单个资源失败不阻塞安装 */ });
        });
      }, Promise.resolve());
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;                       /* 非 GET 不拦截 */
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        /* 跨域不拦截 */

  const isNav = req.mode === 'navigate';

  /* 一次网络请求（成功才写回缓存）；无缓存时等它，缓存命中时它只做后台更新
     导航请求统一写回 ./index.html 这一个键（避免 #/today、#/tasks 等 hash 产生重复缓存） */
  const network = fetch(req).then(function (res) {
    if (res && res.ok) {
      const copy = res.clone();
      const key = isNav ? './index.html' : req;
      return caches.open(CACHE).then(function (c) {
        return c.put(key, copy).then(function () { return res; }, function () { return res; });
      }, function () { return res; });
    }
    return res;
  });

  /* 先查缓存：页面导航优先 ./index.html，其它同源静态资源按请求本身匹配 */
  const cacheHit = caches.open(CACHE).then(function (c) {
    if (isNav) return c.match('./index.html').then(function (h) { return h || c.match(req); });
    return c.match(req);
  }).catch(function () { return undefined; });

  /* stale-while-revalidate：缓存命中立即返回；没有缓存才等网络；网络失败回退缓存，最后兜底 Response.error() */
  const respond = cacheHit.then(function (hit) {
    if (hit) return hit;
    return network.catch(function () {
      return cacheHit.then(function (h2) { return h2 || Response.error(); }, function () { return Response.error(); });
    });
  });

  e.respondWith(respond);
  e.waitUntil(network.catch(function () { /* 后台更新失败不影响返回的缓存 */ }));
});
