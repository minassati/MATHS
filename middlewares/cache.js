const cacheStore = new Map();
const MAX_CACHE_ENTRIES = 50; // Plafond mémoire 1 Go : Max 50 pages HTML (~5 Mo max)

/**
 * LiteSpeed-like Smart Caching System for Express
 */
module.exports = {
    cacheStore,
    
    // Express Caching Middleware
    pageCache: (ttlSeconds = 300) => {
        return (req, res, next) => {
            // Bypass in development mode to see changes instantly
            if (process.env.NODE_ENV !== 'production') {
                res.setHeader('X-LiteSpeed-Cache', 'bypass-dev');
                return next();
            }

            // Only cache GET requests
            if (req.method !== 'GET') {
                res.setHeader('X-LiteSpeed-Cache', 'bypass-method');
                return next();
            }

            // DO NOT cache logged-in student/teacher/admin pages to prevent session leak
            if (req.session && (req.session.userId || req.session.isAdmin || req.session.teacherId || req.session.role)) {
                res.setHeader('X-LiteSpeed-Cache', 'bypass-logged-in');
                return next();
            }

            // Bypass search or custom query endpoints if needed
            if (req.query && req.query.noCache) {
                res.setHeader('X-LiteSpeed-Cache', 'bypass-query');
                return next();
            }

            const cacheKey = req.originalUrl || req.url;

            // Check Cache Hit
            if (cacheStore.has(cacheKey)) {
                const cachedData = cacheStore.get(cacheKey);
                
                // Verify Expiry
                if (Date.now() < cachedData.expiry) {
                    res.setHeader('X-LiteSpeed-Cache', 'hit');
                    res.setHeader('X-LiteSpeed-Cache-TTL', Math.round((cachedData.expiry - Date.now()) / 1000) + 's');
                    res.setHeader('Content-Type', 'text/html; charset=utf-8');
                    return res.send(cachedData.html);
                } else {
                    // Evict expired entry
                    cacheStore.delete(cacheKey);
                }
            }

            // Cache Miss - Capture the response HTML
            res.setHeader('X-LiteSpeed-Cache', 'miss');
            const originalSend = res.send;

            res.send = function (body) {
                // Cache only 200 OK HTML responses
                if (res.statusCode === 200 && typeof body === 'string') {
                    // Protection mémoire : supprimer la plus ancienne entrée si le quota est atteint
                    if (cacheStore.size >= MAX_CACHE_ENTRIES) {
                        const oldestKey = cacheStore.keys().next().value;
                        if (oldestKey) cacheStore.delete(oldestKey);
                    }
                    cacheStore.set(cacheKey, {
                        html: body,
                        expiry: Date.now() + (ttlSeconds * 1000)
                    });
                }
                originalSend.call(this, body);
            };

            next();
        };
    },

    // Purge cache by exact keys, partial URLs, or wildcards
    purge: (patterns) => {
        if (!patterns) return;
        const keysToPurge = Array.isArray(patterns) ? patterns : [patterns];
        
        for (const pattern of keysToPurge) {
            if (pattern === '*') {
                cacheStore.clear();
                console.log('[LiteSpeed Cache] Purged ALL keys.');
            } else {
                for (const key of cacheStore.keys()) {
                    if (key === pattern || key.includes(pattern)) {
                        cacheStore.delete(key);
                        console.log(`[LiteSpeed Cache] Purged key: ${key}`);
                    }
                }
            }
        }
    }
};
