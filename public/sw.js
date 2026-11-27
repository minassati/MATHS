/**
 * Service Worker — Académie Boulakroune (PWA & Offline Resilience)
 * Gère le cache statique, la résilience hors-ligne et la consultation des documents de révision.
 */

const STATIC_CACHE_NAME = 'boulakroune-static-v2';
const PAGES_CACHE_NAME = 'boulakroune-pages-v2';

const PRECACHE_ASSETS = [
    '/',
    '/offline.html',
    '/manifest.json',
    '/css/style.css',
    '/images/math_visual_symbols.webp'
];

// Installation : Mise en cache immédiate des assets vitaux et de la page offline
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_ASSETS);
        }).then(() => self.skipWaiting())
    );
});

// Activation : Nettoyage des anciennes versions de caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== STATIC_CACHE_NAME && key !== PAGES_CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Interception des requêtes
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Ignorer les requêtes non-GET (POST, PUT, DELETE...)
    if (request.method !== 'GET') {
        return;
    }

    // Ignorer les zones sécurisées de gestion et d'authentification
    if (
        url.pathname.startsWith('/admin') ||
        url.pathname.startsWith('/teacher') ||
        url.pathname.startsWith('/parent') ||
        url.pathname.startsWith('/api') ||
        url.pathname.startsWith('/auth') ||
        url.pathname.includes('/login') ||
        url.pathname.includes('/register') ||
        url.pathname.includes('/logout')
    ) {
        return;
    }

    // 1. Navigation HTML (Quand l'élève clique sur un lien ou change de page)
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    // Si la page se charge correctement (code 200)
                    if (networkResponse && networkResponse.status === 200) {
                        // Enregistrer une copie des pages de révision (ex: manuel geogebra ou pages élèves)
                        if (url.pathname.startsWith('/student')) {
                            const responseClone = networkResponse.clone();
                            caches.open(PAGES_CACHE_NAME).then((cache) => {
                                cache.put(request, responseClone);
                            });
                        }
                    }
                    return networkResponse;
                })
                .catch(async () => {
                    // En cas de panne de réseau / coupure d'internet
                    const cachedPage = await caches.match(request);
                    if (cachedPage) {
                        // Si l'élève a déjà visité cette page (ex: Manuel GeoGebra), on lui sert la version en cache !
                        return cachedPage;
                    }
                    // Sinon, on lui affiche l'écran de secours élégant avec reconnexion automatique
                    const offlinePage = await caches.match('/offline.html');
                    return offlinePage || new Response('Hors-ligne', { status: 503, statusText: 'Offline' });
                })
        );
        return;
    }

    // 2. Fichiers Statiques (CSS, JS, Polices, Images, KaTeX, CDNs)
    const isStaticAsset = url.pathname.match(/\.(css|js|webp|png|jpg|jpeg|svg|woff2|woff|ttf|ico)$/i) ||
                          url.hostname.includes('cdn.jsdelivr.net') ||
                          url.hostname.includes('cdnjs.cloudflare.com') ||
                          url.hostname.includes('fonts.googleapis.com') ||
                          url.hostname.includes('fonts.gstatic.com');

    if (isStaticAsset) {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) {
                    // Stale-While-Revalidate : Servir le cache tout de suite et mettre à jour en arrière-plan
                    fetch(request).then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200) {
                            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, networkResponse));
                        }
                    }).catch(() => {});
                    return cachedResponse;
                }

                // Pas en cache : chercher sur le réseau et sauvegarder
                return fetch(request).then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, responseClone));
                    }
                    return networkResponse;
                }).catch(() => {
                    // Fallback silencieux si l'asset ne peut être chargé
                    return new Response('', { status: 408, statusText: 'Request Timeout' });
                });
            })
        );
    }
});
