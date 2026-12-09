'use strict';
const version = "c20e46fdb52c20853546";
const files = ["assets/AssemblyPage-DJZCw9xV.js","assets/board-BfZCvS_7.js","assets/graphics-session-HJsdFJPZ.js","assets/index-1XmBnBbS.css","assets/index-B_uWPzNB.js","assets/model-viewer-CT5ydixp.js","assets/reader-qzxDoRp0.js","assets/validate-worker-5Ak7n1MH.js","assets/viewer-m28Vhz70.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["b1d84f5a7d544797fcc0c8b5b4cbeea675694aa2ba851fb4d310fa2ab12412d6","aa00670f35475354b571393ccbd22f6cf41b4c6b3d7e15fad15c9e8e61c39492","1e152a885822a07bed4dba212f9c9a21b007cf2604c55732141fcc9996fd94b1","1c41be2349f8e0464b05a75d7b521cb3346070e19c961136fc6af9981382ae29","a196e0527c17f203319334a99dd4b51c02298c30b2c25742f4f4da16d0188f3c","72a84777246d289d8537f18b7b1f2c6a1f75f481253876e510fbbd7082bcb3f4","1b990273cbb4401101da187a24911ef95ce5fc7f94f7f3737e22f30a06e73284","9ece228783827c8e5fae6deee32c7bc932776388550c651929c54f681da25099","ea1099ddcb0cf36ab31007b586b9066a757ac0f22d68276a493043f34538d43d","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","0df0d66d5a772f10eb217c13756c204d8718b80d161c321bcbdb89e96f3e3350","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
