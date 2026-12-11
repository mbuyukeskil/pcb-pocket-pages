'use strict';
const version = "02880da866d82305e0a5";
const files = ["assets/AssemblyPage-DwwTUV9w.js","assets/BoardPage-DWuao4xB.js","assets/ModelPage-CXiWIHNv.js","assets/SchematicPage-zOUoGALB.js","assets/board-25lsebl2.js","assets/common-DD51IcWa.js","assets/gestures-Bob1YuqX.js","assets/glb-jWycmNON.js","assets/graphics-session-BW-qpEPs.js","assets/index-BOX2pD6B.js","assets/index-BckhdW__.css","assets/inspection-BHFPlVxA.js","assets/model-viewer-C6A9a7SW.js","assets/note-drafts-D8MIuaoF.js","assets/painter-BHgP3V7f.js","assets/project-package-BcPeMil6.js","assets/reader-Bith7DDh.js","assets/reader-D9ORr2Uc.js","assets/validate-worker-KrNeoo5b.js","assets/viewer-Cgfn7EZ0.js","assets/viewer-D83wr-M1.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["9ccc9869df9690c4985100fb224b0597c74c91a814bc7c9cbfa155d2c102a322","787721158eb5b8bf06a71d85de771e0716838c4c5d7607d2b86d20fd45845108","8212e50da58450c67adc0a2502c43106fef0cf465744159c4cdb420bee8db3e2","42c9c155a30c4d1d990415f292541fac6875ca32f5ac2142e7c9c4fc4816be66","9cea06fef0f257a69d35e25deea43af6022ca839a805c67a5e867659ad76f25a","c7e1f9552dd392ed037fb5031f266ddbc6c12e56430629de0210ad003ba16e99","1767438678b2cc85afded1010c7211034f41f8cd39506eb567cb7622a24ecc1e","1648a6f90d46e99a3998bafe9e66aef6e39d8df84762c347d3f56400ddcf4ec0","64317aaf5e2d4e8a6eaba5adf09d3a99696a122bb14026efde8479526737898a","af78345c05d751fe8c89ca912f29a43d124d173a74607e1fcd9aec1fe3933dd6","04e3921a6f482449aef41f59d5b297cb5c541d4454c04998814ec1a8cb22c88e","ff397b067f67679240d7d560426ae3bfbcbe36581818b34839c4eb5e9da3d092","87a1994f822b12d4716551484cc30254df892f692f0de77b75088b8a93743313","79645f73ebeebaeb131e99814374ce91a26de4dad5ecc22649f8e65605fb3a0e","efc4fde7f3f1b20811174eadad75850243526141ee690efa6938c5b47a462652","f51b9ca62ed7863695d0179ca8a06244be011bb193a58e8d322550cd7aef1cb9","f4c3694c72432cfd9e561a5827e2664a7eeee7beaf6d1f4fe2a7b0d6426e17d8","ed2a90e63dbf90162b8e76f25dd6bc1cab98a539557c994e2c1cf19311d14a48","7ca2b4a7ce0e24affe84b02e24bf7c527c3eacb98e2ca8f0509e0c4377582ce9","3638e4f08197a3b850a16b5275d6295b3e6b383a1a2079baa705238b326672d8","6440c48dac815068322cde7c893dc74c8ba81ffec95e70c93ac7ecee0ad12a38","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","651bde064c7e81ba70fd90d31872df2a6eb2119ee268bc2194bde0465f53e562","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
