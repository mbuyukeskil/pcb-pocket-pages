'use strict';
const version = "f7a28426eae3713ea0b5";
const files = ["assets/AssemblyPage-CJbKiZ7B.js","assets/BoardPage-BuL7olZw.js","assets/ModelPage-D45B-wtg.js","assets/SchematicPage-nqTVV8Fz.js","assets/board-BouqtNjt.js","assets/gestures-BVcEZLjH.js","assets/glb-jWycmNON.js","assets/graphics-session-DZf4Sdky.js","assets/index-CDCU0jGR.css","assets/index-CPcFRMOs.js","assets/inspection-BHFPlVxA.js","assets/model-viewer-Ci0WAZLh.js","assets/note-drafts-D8_9dsgl.js","assets/painter-zHLPpC-H.js","assets/project-package-DPMMhoJ5.js","assets/reader-KOodtCJa.js","assets/reader-kHxaq50b.js","assets/rule-area-D5NiYDv9.js","assets/text-FjWg0hne.js","assets/validate-worker-Dd5MZLx5.js","assets/viewer-CuOQlPvg.js","assets/viewer-Xr-8PH8_.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["26c0285c656f4020fc3f75d0a386e238cf6fd5ab3992ccc1ea99feccc623a72a","fffa0eefa853bd9d7dcb253e3bb533b34fed569be5354e9f1b1d2688b49ce1f3","156d17d2482f5e4c55ed0aa6c9894c55743baa9c2a5efca32f21ca5dcbd1963e","fb44fd2a32ff097106d14927d2409bb461f93748489795c304e3f17bb5d1fb75","60c01c3b1ca5f1e9a8eebc6f0380451d51eeeefa0b75e7297532dc010a9124f3","92aea797abff535646373f95ea6dcc6f127ec0e96b039345395462242d453db8","1648a6f90d46e99a3998bafe9e66aef6e39d8df84762c347d3f56400ddcf4ec0","e44feb997afab3ad3e4eabbbde500660b6c7f40e3abfb3864b9a0e8c143aede9","0e7836de004176251b9e446bccc5898f5336eb6b1f7913f2b2e6eec197a325d5","abefe79d800261262fe2956a0f7ba6809790fa564292028f1d72d013c44dbd66","ff397b067f67679240d7d560426ae3bfbcbe36581818b34839c4eb5e9da3d092","ae46120b5a93bd1984f946fdcea1513d9d5b6d61d6eee2c6f6037a2a8a148e35","c54b1e09ae13ac37177dd1258bb806a8fd084b0d0f9e4ddaf236d6a63b065bdc","e3aaf9535fe1c671ba072c8853d365dde3d2c2aeba294de5d1ebd6d0d1dc734b","b813a059e5e6fd7535fdb78015d1585b76947192acc6a958412f509faf5af043","e1ae9617fc1bd9b13e066478de88b2a0e2f373cc0f57fb2e812be0ce8f2a9079","737f347736a5a6dd47dd2de35b3ded0245579cfea4dc1b62b59f6171893c41cb","6884f3868dd6016f60416a943d82b3f9060eeb299e79d15e67ae394a689649a7","17dcce0aca9e0bf05e82a70762cbb18e8fb32426d949b624f4d72666e2561294","9d168df1c084f9f7673c1728b8b51e4a1241f1f9817b58a50e9acfe3e38e9f2f","7ea202a45637707f847d3aea78c215a16b2a2e3425231f6159dab476accf9caa","d8d596ab00f8e726f74c823ea92c62b2269cce0042d589f4574ddd1abf0e843f","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","1c297b8cae6ee8ea6ba993393a390d58f7b882f85c63335161ce8f8b258f9053","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
