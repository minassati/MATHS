const db = require('../models/db');

const validateSession = (req, res, next, roleCheck) => {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login');
    }
    
    db.get('SELECT session_token, role, is_verified FROM users WHERE id = ?', [req.session.userId], (err, user) => {
        if (err || !user) {
            if (req.session) req.session.destroy(() => {});
            return res.redirect('/login');
        }
        
        // Vérification de la validation email (0 or false)
        const requireVerification = process.env.REQUIRE_EMAIL_VERIFICATION !== 'false';
        if (requireVerification && (user.is_verified === 0 || user.is_verified === false)) {
            if (req.session) req.session.destroy(() => {});
            return res.redirect('/login?error=unverified');
        }

        // Check session token (sécurité anti-partage multi-appareils pour les élèves uniquement)
        if (user.role !== 'admin' && user.session_token && req.session.sessionToken && user.session_token !== req.session.sessionToken) {
            if (req.session) req.session.destroy(() => {});
            return res.redirect('/login?error=session_expired');
        }
        
        // Check role
        if (!roleCheck(user.role)) {
            return res.redirect('/login');
        }
        
        next();
    });
};

const isAdmin = (req, res, next) => {
    validateSession(req, res, next, (role) => role === 'admin');
};

const isStudent = (req, res, next) => {
    validateSession(req, res, next, (role) => role === 'student' || role === 'admin');
};

module.exports = { isAdmin, isStudent };
