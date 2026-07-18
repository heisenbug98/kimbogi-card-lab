const CACHE_PREFIX = "kbg-card-lab";
const CACHE_VERSION = "v8";
const CACHE_NAME = `${CACHE_PREFIX}-${CACHE_VERSION}`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./catalog.js",
  "./app.js",
  "./style.css",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-192.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./pack-lobby/",
  "./pack-lobby/index.html",
  "./pack-lobby/app.js",
  "./pack-lobby/style.css",
  "./pack-opening/",
  "./pack-opening/index.html",
  "./pack-opening/app.js",
  "./pack-opening/style.css",
  "./assets/thumbs/kkolchogi-sr.webp",
  "./assets/thumbs/daepohyuk-ex-ur.webp",
  "./assets/thumbs/mega-leehyunggyu-ex-ur.webp",
  "./assets/thumbs/mega-phantom-ex-ur.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function cachedFallback(cache, request) {
  return (await cache.match(request, { ignoreSearch: true }))
    || (request.mode === "navigate" ? await cache.match("./") : undefined);
}

async function fetchWithTimeout(request, timeout = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetchWithTimeout(request);
    if (response.ok) {
      cache.put(request, response.clone());
      return response;
    }
    if (request.mode === "navigate" && response.status === 404) return response;
    return (await cachedFallback(cache, request)) || response;
  } catch {
    return (await cachedFallback(cache, request))
      || Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  const update = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => undefined);
  return cached || (await update) || Response.error();
}

function allowedOfflineAssets(urls) {
  if (!Array.isArray(urls)) return [];
  return [...new Set(urls)]
    .slice(0, 250)
    .map((value) => {
      try { return new URL(value, self.location.href); } catch { return null; }
    })
    .filter((url) => url?.origin === self.location.origin && /\/assets\/(?:optimized|thumbs|icons)\//.test(url.pathname))
    .map((url) => url.href);
}

async function offlineStatus(urls) {
  const cache = await caches.open(CACHE_NAME);
  const assets = allowedOfflineAssets(urls);
  const matches = await Promise.all(assets.map((url) => cache.match(url, { ignoreSearch: true })));
  return { cached: matches.filter(Boolean).length, total: assets.length };
}

async function cacheOfflineAssets(urls, port) {
  const cache = await caches.open(CACHE_NAME);
  const assets = allowedOfflineAssets(urls);
  let completed = 0;
  const failed = [];

  for (let offset = 0; offset < assets.length; offset += 3) {
    const batch = assets.slice(offset, offset + 3);
    await Promise.all(batch.map(async (url) => {
      try {
        const cached = await cache.match(url, { ignoreSearch: true });
        if (!cached) {
          const response = await fetch(new Request(url, { credentials: "same-origin" }));
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          await cache.put(url, response.clone());
        }
      } catch {
        failed.push(url);
      } finally {
        completed += 1;
        port?.postMessage({ type: "progress", completed, total: assets.length });
      }
    }));
  }

  return { cached: assets.length - failed.length, total: assets.length, failed };
}

self.addEventListener("message", (event) => {
  const port = event.ports?.[0];
  const type = event.data?.type;
  if (!port || !["KBG_OFFLINE_STATUS", "KBG_CACHE_ASSETS"].includes(type)) return;

  const task = (type === "KBG_OFFLINE_STATUS"
    ? offlineStatus(event.data.urls)
    : cacheOfflineAssets(event.data.urls, port))
    .then((result) => port.postMessage({ type: "complete", ...result }))
    .catch((error) => port.postMessage({ type: "error", message: error?.message || "offline-cache-failed" }));
  event.waitUntil(task);
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const isImage = request.destination === "image" || /\/assets\//.test(url.pathname);
  event.respondWith(isImage ? staleWhileRevalidate(request) : networkFirst(request));
});
