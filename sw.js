'use strict';
const version = "60fd371b84481bba8dfe";
const files = ["assets/index-DR-nRwXk.css","assets/index-DmYnisZI.js","assets/model-viewer-CzM-cBUD.js","assets/reader-CxOUJXJO.js","assets/validate-worker-S08Mk9nA.js","assets/viewer-C9a5t18V.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["5d5e73d20c66d34b1402f00d3384fa33e565a5ea8ece253bd7ae56cd6740c1b0","bce7fd6587a8865ecbff0bffd2ef31dc777b0df8e2848d72164e34a0f1518069","83c88ce6a56b91039f3a957079122fa48723e36096654775bbeb9eb192b6c733","b05b0bd4da2a7a372d8cdf8d5d992434d744eb7867ecf07409e3806e7c476246","8536132593aa46bd8e130c6f977c3958797c04c44ad030efd0c379d04c978aa3","5caa342a3cd3ad2b9afffdd933e90f5f504547f63cbf3469f80dd94dfd7a39bf","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","5f81e198b9a5ffe1d826e5ecf41d98c132af35a420c62714bc9d2ab5bf11f08d","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
const scope = new URL(self.registration.scope);
const cachePrefix = `pcb-pocket:${scope.pathname}:`;
const cacheName = cachePrefix + version;
const shellAssets = files.map((file) => new URL(file, scope).href);
const shellAssetSet = new Set(shellAssets);
const appEntry = new URL('index.html', scope);

async function fetchVerified(url, expected) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const requestUrl = new URL(url);
    if (attempt) requestUrl.searchParams.set('_pcb_release', `${version}.${attempt}`);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(requestUrl, { cache: 'reload', signal: controller.signal });
      if (response.ok && new URL(response.url).origin === scope.origin) {
        const bytes = await response.clone().arrayBuffer();
        const hash = await crypto.subtle.digest('SHA-256', bytes);
        const actual = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
        if (actual === expected) return response;
      }
    } catch {
      // A short-lived network failure should not discard the active release.
    } finally {
      clearTimeout(timer);
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
  }
  throw new Error('Could not verify a PCB Pocket release asset');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const responses = await Promise.all(shellAssets.map((url, index) => fetchVerified(url, digests[index])));
    const cache = await caches.open(cacheName);
    // Finish each pending write before removing a partial cache on a quota error.
    const writes = await Promise.allSettled(responses.map((response, index) => cache.put(shellAssets[index], response)));
    if (writes.some((write) => write.status === 'rejected')) {
      await caches.delete(cacheName);
      throw new Error('Could not store a complete PCB Pocket release');
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  const inApp = url.pathname === scope.pathname || url.pathname === appEntry.pathname;
  const cacheKey = request.mode === 'navigate' && inApp ? appEntry.href : url.href;
  if (!shellAssetSet.has(cacheKey)) return;

  event.respondWith((async () => {
    const cached = await caches.match(cacheKey, { cacheName });
    return cached ?? fetch(request);
  })());
});

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  if (event.data !== 'PCB_POCKET_CHECK_CACHE' || !port) return;

  event.waitUntil((async () => {
    try {
      const matches = await Promise.all(shellAssets.map((url) => caches.match(url, { cacheName })));
      port.postMessage(matches.every((response) => response?.ok));
    } catch {
      port.postMessage(false);
    }
  })());
});
