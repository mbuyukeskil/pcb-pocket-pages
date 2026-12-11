'use strict';
const version = "4c3c1818581b6fc1f098";
const files = ["assets/AssemblyPage-DBl2XStg.js","assets/BoardPage-aSXUA8uN.js","assets/ModelPage-BOhClGeg.js","assets/SchematicPage-DSdeefWP.js","assets/board-BRd5EZxk.js","assets/common-Cu3lTdpm.js","assets/gestures-Cm9Et2Rn.js","assets/glb-jWycmNON.js","assets/graphics-session-BLC3q-9_.js","assets/index-BckhdW__.css","assets/index-ColpLi0c.js","assets/inspection-BHFPlVxA.js","assets/model-viewer-A6vZWg_h.js","assets/note-drafts-B1IXeY6s.js","assets/painter-DIvTYT3r.js","assets/project-package-BT9rr-wy.js","assets/reader-BSkiDwys.js","assets/reader-Bu3zTifo.js","assets/validate-worker-5Ak7n1MH.js","assets/viewer-Cw4eBB1Z.js","assets/viewer-Dzz-ubWm.js","icons/pocket-180.png","icons/pocket-192.png","icons/pocket-512.png","index.html","kicanvas-notice.txt","manifest.webmanifest","third-party-licenses.md"];
const digests = ["d3a4e9cd7198ebfe2611ee923a497a5813ab4e8e63c374d2d5d826edffe7d54f","a15683d32f780e678dcbee9131979f1c51eb9cc0e05e47951e29657a7c6dab7c","d93a744d8f604a55dc21190e4c6b46c52bfdfac01532296878ccfcba1c2dcd46","f641d5151d5e7666325079b7e053c862972d5b34fabb644a19a276bdfc5f6d42","6dd870179dca3ee5232766ec1c9a3c842e802da43a73f393a2aeed08a58939f3","53292468b12b71d49fa79904017ad685d6773a3eedffcf39a5ae395b475c2863","1408ce2104ad762b73b030ecb1dc35b6444fe1a13d323bee4c17078334586926","1648a6f90d46e99a3998bafe9e66aef6e39d8df84762c347d3f56400ddcf4ec0","202e3a9181572cb89a38254562ef7325a7e715a93e556bd6daa90f43a24c9d48","04e3921a6f482449aef41f59d5b297cb5c541d4454c04998814ec1a8cb22c88e","036b28dfe56f06ecaad139da566acc7b2023ea6498b354ada6b5ed85a68615be","ff397b067f67679240d7d560426ae3bfbcbe36581818b34839c4eb5e9da3d092","e5205e8991ad48f26cc3e3bc0f817981f88a15961a6d92b6368b4faacc6b6d74","f21605fdee2f10d1650e7d91a8c7fa6b55da97472371f5ac47a0a78368744d85","fe18d0538e44fd44da114fe34cfa333b2a139c8960f00962c1312c3857a17608","07ee50cb750115934f7794297700ae1cecd95bfdf85b591f39f6ad49d850b02d","24979927f7780b24243659685aa9dba0b7729071c1424ed04fe6f9f3dbe1fc80","6a905eaee495a5940393e5e3a5237ce7be975ae7eeaafc90d08ad40ed9ccf32b","9ece228783827c8e5fae6deee32c7bc932776388550c651929c54f681da25099","8747642a97af818255c6001065894cbd8353821ca9484f7e395bb306678df8e7","6d526d7e47b9447f27a5ae9a5ede4c9dafac0a996d87d939129be6e797f67c3e","3576812fd151095a466040b6df5802d77237582098166e8fc71a7e73348617fb","ac733b113d8062ca327d15654c7f5393cf3bd2dc79fb7ee87063f9810b7d36d8","b564f286bffa8e9a1c9b5df5ccfa8c908ded92b991703557adcbf71110c8fc93","4d7ebc73e34a0577b7e99fe2a26653acb2e9ef76a55429d00b4d861b4d469f65","52b15fee3002edb7bc09a340446e66bb1be2ed72cf64f492c7e7a9f1ca1a4a02","a41b22929f4c91dfb5d1a0e45651bd5705e4c96d2a37af0ecbdc87a767a32b36","340550e5a2c63b08ac10ddfdef2a7205b2750a21092189f80e7233a628fcd34d"];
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
