const CACHE = 'platina-v12-0';
const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './css/aero-cobalt.css',
    './js/voice.js',
    './js/app.js',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

self.addEventListener('install', e => {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE).then(c => c.addAll(ASSETS))
    );
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.map(k => (k !== CACHE ? caches.delete(k) : null))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;

    const url = new URL(e.request.url);
    if (url.origin !== self.location.origin) return;

    if (e.request.mode === 'navigate') {
        e.respondWith(
            caches.match('./index.html').then(cached => {
                const netFetch = fetch(e.request).then(res => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then(c => c.put('./index.html', copy));
                    }
                    return res;
                }).catch(() => cached);
                return cached || netFetch;
            })
        );
        return;
    }

    e.respondWith(
        caches.match(e.request).then(cached => {
            const netFetch = fetch(e.request).then(res => {
                if (res && res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE).then(c => c.put(e.request, copy));
                }
                return res;
            }).catch(() => cached);
            return cached || netFetch;
        })
    );
});
