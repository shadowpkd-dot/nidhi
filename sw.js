const CACHE = 'nidhi-v198';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'pnb.svg', 'sbi.svg', 'bank-hdfc.svg', 'bank-icici.png', 'bank-axis.svg', 'bank-sib.svg', 'bank-canara.svg', 'bank-bob.svg', 'bank-kotak.svg', 'bank-federal.svg', 'bank-cash.svg', 'ocr.min.js', 'ocr-worker.min.js', 'ocr-core.wasm.js', 'eng.traineddata.gz'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('nidhi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
