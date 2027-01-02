const CACHE = 'nidhi-v202';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'pnb.svg', 'sbi.svg', 'bank-hdfc.svg', 'bank-icici.png', 'bank-axis.svg', 'bank-sib.svg', 'bank-canara.svg', 'bank-bob.svg', 'bank-kotak.svg', 'bank-federal.svg', 'bank-cash.svg', 'ocr.min.js', 'ocr-worker.min.js', 'ocr-core.wasm.js', 'eng.traineddata.gz'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('nidhi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// a photo shared to Nidhi from another app is kept here until the app has read it; it never leaves the phone
async function takeShare(request) {
  const file = (await request.formData()).get('bill');
  if (file && file.size) await (await caches.open('shared-bill')).put('bill', new Response(file, { headers: { 'Content-Type': file.type } }));
  return Response.redirect('./?shared', 303);
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share')) return e.respondWith(takeShare(e.request));
  const page = e.request.mode === 'navigate' && url.searchParams.has('shared');
  e.respondWith(caches.match(page ? './' : e.request).then(r => r || fetch(e.request)));
});
