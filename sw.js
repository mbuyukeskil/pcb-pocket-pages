'use strict';
const version = "2ca8cd82dbd6bb1f5e64";
const files = ["assets/board-ZhApV6Un.js","assets/graphics-session-CqJQ_9tS.js","assets/index-BuDmvc3a.js","assets/index-CYcpEt_S.css","assets/model-viewer-ComhBb6f.js","assets/reader-BfTTOOYD.js","assets/validate-worker-BLU6bdRx.js","assets/viewer-dg2eRjQw.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["f281cf657c4080161cae76dd23f30c178c175c64d7ffeeabf16e62e89f739eb8","8cab53b4ff2ce7f7071394603cfb7393c902b18db039fb5118fd6fae4cf84452","19c1b2706fde0acb5d01ae9c4b58a8fbce1aaa89f2e37f01ab0927d9ad3b67c1","d1799e6172606001b1d9f5d5d8e53d5ea2b84c36bca5038b7e1f7ca428ffc0fa","93b99b3c5a653a281c88adbedcbffbd2cd6d2413b882389138fa72af31a92700","21be7e7e2ca3dfaf864bfb534dd023cc3904829f35eef4cfd26e7c28b2083be3","93efc79e972aaa4b5e8012b4dc9f1b2bf44f6e48f845cba3dda5861d3b1716b6","8772408f1f84246ad5b0264388dc98b6f567c82caa3116ae996ef2031f35d2b9","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","99765a0018c9f6a25ddbc5d9c986baf03d06751f7a457bc29828c5a6a2ddddca","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
