const CACHE = 'nidhi-v169';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'pnb.svg', 'sbi.svg', 'bank-hdfc.svg', 'bank-icici.png', 'bank-axis.svg', 'bank-sib.svg', 'bank-canara.svg', 'bank-bob.svg', 'bank-kotak.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('nidhi-') && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
