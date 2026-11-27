const db = require('../models/db');

/**
 * Valide un code promo et calcule le montant après réduction
 */
function validateCoupon(code, amount, userId, callback) {
    if (!code) {
        return callback(null, { valid: false, message: 'كود التخفيض غير مدخل', finalAmount: amount, discountAmount: 0 });
    }

    const cleanCode = code.trim().toUpperCase();

    db.get(
        `SELECT * FROM coupons WHERE code = ? AND status = 'active'`,
        [cleanCode],
        (err, coupon) => {
            if (err) return callback(err);

            if (!coupon) {
                return callback(null, { valid: false, message: 'كود التخفيض غير صالح أو غير موجود' });
            }

            // Vérifier expiration
            if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
                return callback(null, { valid: false, message: 'انتهت صلاحية كود التخفيض هذا' });
            }

            // Vérifier limite d'utilisation
            if (coupon.max_uses > 0 && coupon.used_count >= coupon.max_uses) {
                return callback(null, { valid: false, message: 'استُوفد الحد الأقصى لاستخدام كود التخفيض هذا' });
            }

            // Calculer la réduction
            let discountAmount = 0;
            if (coupon.discount_type === 'percent') {
                discountAmount = (amount * coupon.discount_value) / 100;
            } else if (coupon.discount_type === 'fixed') {
                discountAmount = coupon.discount_value;
            }

            // Ne pas dépasser le montant total
            discountAmount = Math.min(discountAmount, amount);
            const finalAmount = Math.max(0, amount - discountAmount);

            return callback(null, {
                valid: true,
                coupon: coupon,
                code: coupon.code,
                discountType: coupon.discount_type,
                discountValue: coupon.discount_value,
                discountAmount: discountAmount,
                finalAmount: finalAmount,
                message: `تم تطبيق التخفيض بنجاح (-${coupon.discount_type === 'percent' ? coupon.discount_value + '%' : discountAmount + ' دج'})`
            });
        }
    );
}

/**
 * Récupère le statut complet d'abonnement et de paiement d'un étudiant
 */
function getStudentSubscriptionDetails(userId, callback) {
    if (!userId) {
        return callback(null, { isSubscribed: false, activeSubs: [], hasPendingProof: false, pendingProof: null });
    }

    // 1. Chercher les abonnements actifs de l'élève
    db.all(
        `SELECT * FROM subscriptions WHERE user_id = ? AND (status = 'active' OR status IS NULL)`,
        [userId],
        (err, subRows) => {
            if (err) return callback(err);

            const now = new Date();
            const activeSubs = (subRows || []).filter(s => {
                if (!s.expires_at) return true; // Sans expiration = abonnement permanent
                const exp = new Date(s.expires_at);
                return !isNaN(exp.getTime()) && exp > now;
            });

            const isSubscribed = activeSubs.length > 0;

            // Si déjà abonné, pas besoin de bloquer
            if (isSubscribed) {
                return callback(null, {
                    isSubscribed: true,
                    activeSubs: activeSubs,
                    hasPendingProof: false,
                    pendingProof: null
                });
            }

            // 2. Si non abonné, vérifier s'il a un reçu de paiement en attente de validation
            db.get(
                `SELECT * FROM payment_proofs WHERE user_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1`,
                [userId],
                (errProof, pendingProof) => {
                    if (errProof) {
                        console.error('[Membership] Error checking pending payment proof:', errProof);
                    }
                    return callback(null, {
                        isSubscribed: false,
                        activeSubs: [],
                        hasPendingProof: !!pendingProof,
                        pendingProof: pendingProof || null
                    });
                }
            );
        }
    );
}

/**
 * Middleware global pour attacher les informations d'abonnement à res.locals
 */
function attachSubscriptionStatus(req, res, next) {
    const userId = req.session.userId;
    const userRole = req.session.role;

    // Administrateurs et Enseignants ont accès total
    if (userRole === 'admin' || userRole === 'teacher') {
        res.locals.hasActiveSubscription = true;
        res.locals.hasPendingPayment = false;
        res.locals.activeSubscriptions = [{ level: '1' }, { level: '2' }, { level: '3' }, { level: 'live' }, { level: 'all' }];
        res.locals.pendingProof = null;
        return next();
    }

    if (!userId) {
        res.locals.hasActiveSubscription = false;
        res.locals.hasPendingPayment = false;
        res.locals.activeSubscriptions = [];
        res.locals.pendingProof = null;
        return next();
    }

    getStudentSubscriptionDetails(userId, (err, details) => {
        if (err) {
            console.error('[Membership] Error attaching subscription status:', err);
            res.locals.hasActiveSubscription = false;
            res.locals.hasPendingPayment = false;
            res.locals.activeSubscriptions = [];
            res.locals.pendingProof = null;
            return next();
        }

        res.locals.hasActiveSubscription = details.isSubscribed;
        res.locals.hasPendingPayment = details.hasPendingProof;
        res.locals.activeSubscriptions = details.activeSubs;
        res.locals.pendingProof = details.pendingProof;
        next();
    });
}

/**
 * Middleware Express : Verrouille l'accès aux sections pédagogiques payantes
 */
function requireActiveSubscription(req, res, next) {
    const userRole = req.session.role;

    // Admin et Enseignants : Accès total
    if (userRole === 'admin' || userRole === 'teacher') {
        return next();
    }

    const userId = req.session.userId;
    if (!userId) {
        return res.redirect('/login');
    }

    // Si les détails sont déjà attachés par attachSubscriptionStatus
    if (typeof res.locals.hasActiveSubscription !== 'undefined') {
        if (res.locals.hasActiveSubscription) {
            return next();
        }
        return handleSubscriptionLock(req, res);
    }

    // Sinon, calcul à la volée
    getStudentSubscriptionDetails(userId, (err, details) => {
        if (err) {
            console.error('[Membership] Error verifying subscription:', err);
            return res.redirect('/student/subscription?error=server_error');
        }

        res.locals.hasActiveSubscription = details.isSubscribed;
        res.locals.hasPendingPayment = details.hasPendingProof;
        res.locals.activeSubscriptions = details.activeSubs;
        res.locals.pendingProof = details.pendingProof;

        if (details.isSubscribed) {
            return next();
        }

        return handleSubscriptionLock(req, res);
    });
}

function handleSubscriptionLock(req, res) {
    const isAjax = req.xhr || 
        (req.headers && req.headers.accept && req.headers.accept.includes('application/json')) ||
        (req.headers && req.headers['content-type'] && req.headers['content-type'].includes('application/json'));
    if (isAjax) {
        return res.status(403).json({
            success: false,
            requireSubscription: true,
            hasPendingPayment: res.locals.hasPendingPayment || false,
            message: res.locals.hasPendingPayment 
                ? 'وصل الدفع الخاص بك قيد المراجعة من طرف الإدارة' 
                : 'يتطلب هذا المحتوى اشتراكاً مفعلاً في المنصة'
        });
    }

    if (res.locals.hasPendingPayment) {
        return res.redirect('/student/subscription?pending=1');
    }

    return res.redirect('/student/subscription?locked=1');
}

/**
 * Rétro-compatibilité pour l'ancien helper checkMembershipStatus
 */
function checkMembershipStatus(userId, level, callback) {
    getStudentSubscriptionDetails(userId, (err, details) => {
        if (err) return callback(err);
        if (!details.isSubscribed) {
            return callback(null, { active: false, reason: 'no_subscription' });
        }
        if (!level || level === 'all') {
            return callback(null, { active: true, subscription: details.activeSubs[0] });
        }
        const match = details.activeSubs.find(s => String(s.level) === String(level));
        if (match) {
            return callback(null, { active: true, subscription: match });
        }
        return callback(null, { active: false, reason: 'level_mismatch' });
    });
}

module.exports = {
    validateCoupon,
    getStudentSubscriptionDetails,
    attachSubscriptionStatus,
    requireActiveSubscription,
    checkMembershipStatus
};
