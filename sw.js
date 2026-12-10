// Panda German offline copy, build 6736c05. Generated; do not edit.
const CACHE = "du-6736c05";
const FILES = ["./","assets/Inter-C2S99t-D.woff2","assets/P001-BDrEAoIa.mp3","assets/P002-Dj9Z1Lc4.mp3","assets/P003-oPbszPvM.mp3","assets/P004--eaK9qdL.mp3","assets/P005-B0AnMzXE.mp3","assets/P006-EBEnOjFh.mp3","assets/P007-By5cRWfo.mp3","assets/P008-B6udu1iL.mp3","assets/index-BeuBPSvY.css","assets/index-Cu6u518Q.js","assets/item-bamboo-Wt3ygtpL.webp","assets/panda-cheering-saTSwJ3Y.webp","assets/panda-comfort-Dtiqb9Um.webp","assets/panda-eating-x1-Og8Jb.webp","assets/panda-happy-hello-DZZRgY_q.webp","assets/panda-sleeping-CW9fkba5.webp","assets/panda-waking-up-IOLrikRC.webp","icons/panda-german-180.png","icons/panda-german-192.png","icons/panda-german-512.png","icons/panda-german-maskable-512.png","manifest.webmanifest"];
const scope = () => self.registration.scope;
const abs = (f) => new URL(f, scope()).href;
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FILES.map(async (f) => {
    let res = await fetch(abs(f), { cache: 'reload' });
    if (!res.ok) throw new Error('offline copy: ' + f + ' ' + res.status);
    // A response the host redirected cannot answer a page load; keep a clean copy instead.
    if (res.redirected) res = new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers });
    await cache.put(abs(f), res);
  }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('du-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function answer(req) {
  const hit = await caches.match(req, { ignoreSearch: true, ignoreVary: true });
  if (!hit) return fetch(req);
  const header = req.headers.get('range');
  if (!header) return hit;
  const body = await hit.arrayBuffer();
  const r = parseRange(header, body.byteLength);
  const type = hit.headers.get('content-type') || 'application/octet-stream';
  if (r === null) return new Response(body, { status: 200, headers: { 'content-type': type } });
  if (r === 'unsatisfiable') return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + body.byteLength } });
  return new Response(body.slice(r.start, r.end + 1), { status: 206, headers: {
    'content-type': type,
    'content-range': 'bytes ' + r.start + '-' + r.end + '/' + body.byteLength,
    'content-length': String(r.end - r.start + 1),
    'accept-ranges': 'bytes',
  } });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match(abs('./'), { ignoreVary: true }).then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(answer(req));
});
