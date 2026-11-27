/**
 * middlewares/apiRateLimit.js
 * Rate Limiting dédié aux routes AJAX pédagogiques et API internes
 * Protège contre les abus de bots et les attaques par déni de service
 * sur les endpoints dynamiques de l'espace élève.
 */

const rateLimit = require('express-rate-limit');

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Formateur de message de rejet uniforme
 */
function rateLimitMessage(ar, fr) {
    return (req, res) => {
        const isAjax = (req.headers['accept'] || '').includes('application/json') ||
                       (req.headers['content-type'] || '').includes('application/json') ||
                       req.xhr;
        if (isAjax) {
            res.status(429).json({
                success: false,
                error: ar,
                retryAfter: res.getHeader('Retry-After')
            });
        } else {
            res.status(429).send(`<div style="font-family:sans-serif;text-align:center;padding:40px;direction:rtl"><h2>⏳ ${ar}</h2></div>`);
        }
    };
}

/**
 * Limiter AJAX pédagogique : routes /student/* POST (compétences, exercices, planning)
 * 60 requêtes / 10 minutes par IP — usage normal max ~5-10 req/min
 */
const pedagogyAjaxLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 60,
    skip: () => !isProduction,
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitMessage(
        'عدد كبير جداً من الطلبات. يرجى الانتظار 10 دقائق.',
        'Trop de requêtes. Veuillez patienter 10 minutes.'
    )
});

/**
 * Limiter API IA : /api/ai/* — plus stricte (coût token Gemini)
 * 20 requêtes / 5 minutes par IP
 */
const aiApiLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 20,
    skip: () => !isProduction,
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitMessage(
        'لقد تجاوزت الحد المسموح به للمساعد الذكي. انتظر 5 دقائق.',
        'Limite IA atteinte. Attendez 5 minutes.'
    )
});

/**
 * Limiter général étudiant : toutes les routes /student/* GET
 * 200 requêtes / 10 minutes par IP (navigation normale)
 */
const studentGeneralLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 200,
    skip: () => !isProduction,
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitMessage(
        'عدد كبير جداً من الطلبات. يرجى الانتظار قليلاً.',
        'Trop de requêtes. Attendez un moment.'
    )
});

module.exports = {
    pedagogyAjaxLimiter,
    aiApiLimiter,
    studentGeneralLimiter
};
