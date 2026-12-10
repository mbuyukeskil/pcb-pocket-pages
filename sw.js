'use strict';
const version = "8ff519af0c1803db4a2d";
const files = ["assets/AssemblyPage-B28PpkYz.js","assets/SchematicPage-CS32GvI1.js","assets/board-BRd5EZxk.js","assets/common-Cu3lTdpm.js","assets/gestures-Do2UapU7.js","assets/graphics-session-DYGGKUqg.js","assets/index-BckhdW__.css","assets/index-CYqwt9aO.js","assets/model-viewer-DsDWT0bP.js","assets/painter-RHopQx9e.js","assets/reader-Bu3zTifo.js","assets/validate-worker-5Ak7n1MH.js","assets/viewer-CW2l8y0F.js","assets/viewer-D6X2RUwB.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["9de3103a73d0c81c3adb1a70558b91957c42d1c55a37603dc0b8882215c2eddd","68e26bb690a780deb1165fcaf5201c68ada84d7708f491a10fc556f5a2248c9a","6dd870179dca3ee5232766ec1c9a3c842e802da43a73f393a2aeed08a58939f3","53292468b12b71d49fa79904017ad685d6773a3eedffcf39a5ae395b475c2863","4ed69606e4b9de4392123771c77a56e8d5d6e2fac21e753989cd2a180943bc51","7dda04ac3426fe45b05b77c5d39c8e8085fabe91766a211240eff6dafa6b5937","04e3921a6f482449aef41f59d5b297cb5c541d4454c04998814ec1a8cb22c88e","5ad13c7948f85e0e41057d0effc3bc2ca8c0f5ffddb38cf17fbec5e354d50c68","b7edf89008e4a807e0d3cfb308b25077e65ad879035a17063c68920b3d603d86","b2c4cbc733ab2ae1fd74b94a4160d92f9a084891c608b19e0ba37a5994bf5c9b","6a905eaee495a5940393e5e3a5237ce7be975ae7eeaafc90d08ad40ed9ccf32b","9ece228783827c8e5fae6deee32c7bc932776388550c651929c54f681da25099","09ad2c73a988106b84913bd927e203758626e376cdaa350de8685d690144601c","9758c9adaee77448ece5ea15d974b8d7ac475e5e16a704d032577c1d2cb8c10c","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","96809e0f8ad807402f464a4d292e958fb5f4bebe31b65ae12c79cae6aa02d40f","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
