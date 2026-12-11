'use strict';
const version = "c66c0a0328f9e0d6e5ae";
const files = ["assets/AssemblyPage-C7UAIMrX.js","assets/BoardPage-X5IEXicc.js","assets/ModelPage-CVCo5yV9.js","assets/SchematicPage-BES3gent.js","assets/board-BouqtNjt.js","assets/gestures-BVcEZLjH.js","assets/glb-jWycmNON.js","assets/graphics-session-DjaYRBCQ.js","assets/index-C8MF0jNu.js","assets/index-CDCU0jGR.css","assets/inspection-BHFPlVxA.js","assets/model-viewer-Clf6X7cd.js","assets/note-drafts-il5pDjjH.js","assets/painter-zHLPpC-H.js","assets/project-package-BrgKsfj7.js","assets/reader-KOodtCJa.js","assets/reader-kHxaq50b.js","assets/rule-area-D5NiYDv9.js","assets/text-FjWg0hne.js","assets/validate-worker-Dd5MZLx5.js","assets/viewer-ceyec_R5.js","assets/viewer-iBosxTPP.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["b5e450c5fec1757136107d9d5a69a32c94e0737d1b69e37e9583c253617b70e8","b913f7d4b5faa708408f3adcbd7d3baba68f80911b05c91660be9d247a13d014","403eab9794815f0551eb1bf54300744ec25a1c71bfb6bb78b4fb5de9a0e69745","42a8f6a240e1634c8679a92b2600d6a6568eecd2678bb2b2c81e9fef6833eb72","60c01c3b1ca5f1e9a8eebc6f0380451d51eeeefa0b75e7297532dc010a9124f3","92aea797abff535646373f95ea6dcc6f127ec0e96b039345395462242d453db8","1648a6f90d46e99a3998bafe9e66aef6e39d8df84762c347d3f56400ddcf4ec0","817c93f19d8cbd9247fa23fdcbe0074f07f2f6c6f02ff72f5bf831a0a572a2e4","ab14452699403b9fe927286d9b812d7377fd1371631cc4a074ca651bd78c4ad6","0e7836de004176251b9e446bccc5898f5336eb6b1f7913f2b2e6eec197a325d5","ff397b067f67679240d7d560426ae3bfbcbe36581818b34839c4eb5e9da3d092","da823c3dd70f30ca603c005c90a0211d537710123783bfe982e7c0466110413c","e8ad760e87fd5eae90080773640f0392822a42f2153b643cb25af8725a34d3a2","e3aaf9535fe1c671ba072c8853d365dde3d2c2aeba294de5d1ebd6d0d1dc734b","77903fc2162f2bc6ec144d71b6673a84268608ac4dd6985ef9c85215f1d1b728","e1ae9617fc1bd9b13e066478de88b2a0e2f373cc0f57fb2e812be0ce8f2a9079","737f347736a5a6dd47dd2de35b3ded0245579cfea4dc1b62b59f6171893c41cb","6884f3868dd6016f60416a943d82b3f9060eeb299e79d15e67ae394a689649a7","17dcce0aca9e0bf05e82a70762cbb18e8fb32426d949b624f4d72666e2561294","9d168df1c084f9f7673c1728b8b51e4a1241f1f9817b58a50e9acfe3e38e9f2f","8ea43589a77fe0fc96e4a647a989fa6e3fa20f4360f9e002a66257608db2c549","19d053e65ff89313755825435f72387012ff5192e6cd6884996b5e0a7810d8eb","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","cf8ba85ea85456651ef9385191f7dcd9223eab634d6e728d9e41776bc12c7f77","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
