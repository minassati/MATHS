const { doubleCsrf } = require('csrf-csrf');

const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
    getSecret: () => process.env.SESSION_SECRET || 'secret-key-elearning',
    getSessionIdentifier: () => 'boulakroune_auth_session',
    cookieName: '_csrf_boulakroune',
    cookieOptions: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false, // ✅ Desactivé secure: true pour éviter le rejet de cookie CSRF sur les mobiles en proxy LiteSpeed
    },
    size: 64,
    getCsrfTokenFromRequest: (req) => req.body?._csrf || req.body?.csrfToken || req.query?._csrf || req.query?.csrfToken || req.headers['x-csrf-token'],
});

module.exports = {
    generateCsrfToken,
    doubleCsrfProtection
};
