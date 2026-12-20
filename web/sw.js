/* TimeFlow Service Worker：离线缓存应用外壳（仅处理同源 GET 请求）
   策略：网络优先（在线时永远拿最新页面并刷新缓存；离线/网络失败时回退缓存） */
const CACHE = 'timeflow-shell-v3';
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
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        const cl = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, cl); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
