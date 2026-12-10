'use strict';
const version = "eb90ba108485a048ad41";
const files = ["assets/AssemblyPage-Bk19DaIa.js","assets/BoardPage-BD78ECwR.js","assets/ModelPage-TOruQz2_.js","assets/SchematicPage-Bk1WbTiG.js","assets/board-BRd5EZxk.js","assets/common-Cu3lTdpm.js","assets/gestures-Do2UapU7.js","assets/graphics-session-Cf_bhgKY.js","assets/index-B4csGahN.js","assets/index-BckhdW__.css","assets/inspection-BHFPlVxA.js","assets/model-viewer-C7IrPSFv.js","assets/painter-RHopQx9e.js","assets/reader-Bu3zTifo.js","assets/validate-worker-5Ak7n1MH.js","assets/viewer-DyJd3Y9h.js","assets/viewer-SQYndwTi.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["3492c65e09ad7ebe183872710103481f08f869921c24ff90a3011292186de592","6e0c8c237fecf78db63cc1521954f4a82eb808bc023f686f3c8c6cbc4dba5e0d","ce8c8de7d9a4b4473b3be0b3850238da1f3b1d959ef4036d527a55f47b6388db","648e7d10ea9018f52e4a46e34fca18eeed89092da7423f3fb6712e2baa8055da","6dd870179dca3ee5232766ec1c9a3c842e802da43a73f393a2aeed08a58939f3","53292468b12b71d49fa79904017ad685d6773a3eedffcf39a5ae395b475c2863","4ed69606e4b9de4392123771c77a56e8d5d6e2fac21e753989cd2a180943bc51","55777e0556505b2f0b0627c57f051e357bf28c347c91d1d3341b061c4c625d7a","e45815fd0e283769c520dd830d67571bc0cf7fefb80493632fd49d9a7db2faa3","04e3921a6f482449aef41f59d5b297cb5c541d4454c04998814ec1a8cb22c88e","ff397b067f67679240d7d560426ae3bfbcbe36581818b34839c4eb5e9da3d092","e2a2a8095f81d87144d5db050bb276ef50b4a743eb80aa4e82affa536fc60364","b2c4cbc733ab2ae1fd74b94a4160d92f9a084891c608b19e0ba37a5994bf5c9b","6a905eaee495a5940393e5e3a5237ce7be975ae7eeaafc90d08ad40ed9ccf32b","9ece228783827c8e5fae6deee32c7bc932776388550c651929c54f681da25099","3ba83be2efd28a2e7a0bb545d5b9c592ae7a3280e9d4fe47db9b23e8a82d1563","54ebe142d76a8b38fc44276ea0cd16f9b108e4af26ccc37a31b031a40c335074","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","5045187fe0f399495c0d0a9075df8ecddd19bd106ec3d5c8eee267cce43cd9cb","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
const scope = new URL(self.registration.scope);
const cachePrefix = `pcb-pocket:${scope.pathname}:`;
const cacheName = cachePrefix + version;
const shellAssets = files.map((file) => new URL(file, scope).href);
const expectedAssets = new Map(shellAssets.map((url, index) => [url, digests[index]]));
const appEntry = new URL('index.html', scope);
const repairs = new Map();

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

function repairAsset(url) {
  const current = repairs.get(url);
  if (current) return current;
  const repair = (async () => {
    const response = await fetchVerified(url, expectedAssets.get(url));
    try {
      const cache = await caches.open(cacheName);
      await cache.put(url, response.clone());
    } catch {
      // A verified response can still open the current screen if storage is full.
    }
    return response;
  })().finally(() => repairs.delete(url));
  repairs.set(url, repair);
  return repair;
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
  if (!expectedAssets.has(cacheKey)) return;

  event.respondWith((async () => {
    const cached = await caches.match(cacheKey, { cacheName }).catch(() => undefined);
    if (cached?.ok) return cached;
    try {
      return (await repairAsset(cacheKey)).clone();
    } catch {
      return new Response('PCB Pocket çevrimdışı paketinde eksik dosya var. İnternete bağlanıp yeniden aç.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  })());
});

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  const repair = event.data === 'PCB_POCKET_REPAIR_CACHE';
  if ((!repair && event.data !== 'PCB_POCKET_CHECK_CACHE') || !port) return;

  event.waitUntil((async () => {
    try {
      let matches = await Promise.all(shellAssets.map((url) => caches.match(url, { cacheName })));
      if (repair && matches.some(response => !response?.ok)) {
        await Promise.allSettled(shellAssets.filter((_, index) => !matches[index]?.ok).map(repairAsset));
        matches = await Promise.all(shellAssets.map((url) => caches.match(url, { cacheName })));
      }
      port.postMessage(matches.every((response) => response?.ok));
    } catch {
      port.postMessage(false);
    }
  })());
});
