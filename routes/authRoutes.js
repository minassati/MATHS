const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../models/db');
const { pageCache } = require('../middlewares/cache');
const emailService = require('../services/emailService');

// Afficher la page de connexion
router.get('/login', (req, res) => {
    let errorMsg = null;
    let successMsg = null;
    if (req.query.error === 'session_expired') {
        errorMsg = 'تم تسجيل الدخول من جهاز آخر. تم تسجيل خروجك لحماية حسابك.';
    } else if (req.query.error === 'unverified') {
        errorMsg = 'حسابك غير مفعل بعد. يرجى تفعيل حسابك عن طريق الرابط المرسل إلى بريدك الإلكتروني.';
    } else if (req.query.registered === 'true') {
        successMsg = 'تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول مباشرة.';
    }
    res.render('login', { title: 'تسجيل الدخول', error: errorMsg, success: successMsg });
});


const authService = require('../services/authService');

// Traiter la connexion
router.post('/login', async (req, res) => {
    const { email, password, remember } = req.body;
    
    try {
        const user = await authService.authenticateUser(email, password);

        // Vérification de l'activation du compte par email
        const requireVerification = process.env.REQUIRE_EMAIL_VERIFICATION !== 'false';
        if (requireVerification && (user.is_verified === 0 || user.is_verified === false)) {
            if (process.env.NODE_ENV !== 'production') {
                const devUrl = user.verification_token ? `${req.protocol}://${req.headers.host}/verify-email?token=${user.verification_token}` : null;
                req.session.lastDevUrl = devUrl;
            }
            return res.redirect('/register-pending?email=' + encodeURIComponent(user.email) + '&unverified=true');
        }

        const token = await authService.generateAndUpdateSessionToken(user.id);
        req.session.sessionToken = token;
        req.session.userId = user.id;
        req.session.role = user.role;
        
        // Si "Se souvenir de moi" est coché, prolonger le cookie à 30 jours
        if (remember) {
            req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        } else {
            req.session.cookie.maxAge = 24 * 60 * 60 * 1000; // 24 heures par défaut
        }
        
        req.session.save((err) => {
            if (user.role === 'admin') {
                return res.redirect('/admin');
            }
            return res.redirect('/student');
        });

    } catch (error) {
        return res.render('login', { title: 'تسجيل الدخول', error: error.message });
    }
});

// Afficher la page d'inscription
router.get('/register', (req, res) => {
    const preselectedLevel = req.query.level || '';
    res.render('register', { title: 'حساب جديد', error: null, preselectedLevel: preselectedLevel });
});

// Traiter l'inscription avec génération de jeton 2FA Email et Validation Zod
router.post('/register', async (req, res) => {
    try {
        const result = await authService.registerUser(req.body, req.headers.host, req.protocol);
        
        if (result.requireVerification) {
            if (process.env.NODE_ENV !== 'production' && result.devUrl) {
                req.session.lastDevUrl = result.devUrl;
            }
            res.redirect('/register-pending?email=' + encodeURIComponent(result.email));
        } else {
            res.redirect('/login?registered=true');
        }
    } catch (error) {
        console.error("Register Error:", error);
        
        // Gérer les erreurs Zod (Validation de Payload)
        if (error.name === 'ZodError') {
            const firstError = error.errors[0].message;
            return res.render('register', { title: 'حساب جديد', error: firstError });
        }
        
        res.render('register', { title: 'حساب جديد', error: error.message || 'حدث خطأ أثناء التسجيل' });
    }
});


// Afficher la page de confirmation d'attente email
router.get('/register-pending', (req, res) => {
    const email = req.query.email || '';
    const isUnverified = req.query.unverified === 'true';
    const message = isUnverified ? 'حسابك يتطلب التأكيد عبر البريد الإلكتروني لتتمكن من الدخول.' : null;
    const devUrl = req.session.lastDevUrl || null;

    res.render('register-pending', {
        title: 'تأكيد البريد الإلكتروني',
        email,
        message,
        devUrl
    });
});

// Traiter la vérification du lien d'email (GET /verify-email?token=...)
router.get('/verify-email', (req, res) => {
    const { token } = req.query;
    if (!token) {
        return res.redirect('/login?error=unverified');
    }

    db.get('SELECT * FROM users WHERE verification_token = ?', [token], (err, user) => {
        if (err || !user) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'رابط التفعيل غير صالح أو قد تم استخدامه من قبل.' });
        }

        // Vérification de l'expiration du jeton
        if (user.verification_expires && new Date(user.verification_expires) < new Date()) {
            return res.render('register-pending', {
                title: 'انتهت صلاحية الرابط',
                email: user.email,
                message: 'انتهت صلاحية رابط التفعيل (24 ساعة). يرجى طلب رابط تفعيل جديد.',
                devUrl: null
            });
        }

        // Activer le compte
        db.run(
            'UPDATE users SET is_verified = 1, verification_token = NULL, verification_expires = NULL WHERE id = ?',
            [user.id],
            (err) => {
                if (err) {
                    return res.render('login', { title: 'تسجيل الدخول', error: 'حدث خطأ أثناء تفعيل الحساب' });
                }
                res.render('verify-success', { title: 'تم تفعيل الحساب بنجاح' });
            }
        );
    });
});

// Renvoyer le lien de vérification par email
router.post('/resend-verification', (req, res) => {
    const { email } = req.body;
    const cleanEmail = email ? email.trim().toLowerCase() : '';

    if (!cleanEmail) {
        return res.redirect('/login');
    }

    db.get('SELECT * FROM users WHERE LOWER(TRIM(email)) = ?', [cleanEmail], async (err, user) => {
        if (err || !user) {
            return res.redirect('/register-pending?email=' + encodeURIComponent(cleanEmail));
        }

        if (user.is_verified === 1) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'حسابك مفعل بالفعل، يمكنك تسجيل الدخول مباشرة.' });
        }

        const newToken = crypto.randomBytes(32).toString('hex');
        const newExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ');

        db.run(
            'UPDATE users SET verification_token = ?, verification_expires = ? WHERE id = ?',
            [newToken, newExpires, user.id],
            async (err) => {
                const devUrl = await emailService.sendVerificationEmail(cleanEmail, newToken, req.headers.host, req.protocol);
                // ✅ FIX #8/#9: Ne stocker le devUrl en session qu'en développement
                if (process.env.NODE_ENV !== 'production') {
                    req.session.lastDevUrl = devUrl;
                }

                res.render('register-pending', {
                    title: 'تأكيد البريد الإلكتروني',
                    email: cleanEmail,
                    message: 'تم إعادة إرسال رابط التفعيل بنجاح إلى بريدك الإلكتروني.',
                    devUrl
                });
            }
        );
    });
});

// Déconnexion
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) console.error("Error destroying session:", err);
        res.redirect('/');
    });
});

// Alias /plans -> Redirection intelligente vers /admin/plans ou /store
router.get('/plans', (req, res) => {
    if (req.session && req.session.role === 'admin') {
        return res.redirect('/admin/plans');
    }
    res.redirect('/store');
});

// Store (Available Courses / Pricing Plan Grid) - PUBLIC & STUDENT ROUTE
router.get('/store', (req, res) => {
    const userId = req.session.userId || null;
    
    db.all('SELECT level, COUNT(*) as count FROM courses GROUP BY level', [], (err, courseCounts) => {
        db.all('SELECT c.level, COUNT(l.id) as count FROM lessons l JOIN courses c ON l.course_id = c.id GROUP BY c.level', [], (err, lessonCounts) => {
            db.all('SELECT level, expires_at, status, frozen_at FROM subscriptions WHERE user_id = ? AND status != "cancelled"', [userId], (err, subs) => {
                db.all('SELECT level, COUNT(*) as count FROM subscriptions WHERE (expires_at > datetime("now") OR expires_at IS NULL) AND status != "cancelled" GROUP BY level', [], (err, activeCounts) => {
                    db.all('SELECT * FROM plans', [], (err, plans) => {
                        db.all('SELECT * FROM courses', [], (err, courses) => {
                            const now = new Date();
                            const activeSubLevels = (subs || []).filter(s => {
                                if (s.status === 'cancelled') return false;
                                if (!s.expires_at) return true; // lifetime or active
                                const exp = s.expires_at instanceof Date ? s.expires_at : new Date(String(s.expires_at).replace(' ', 'T'));
                                return !isNaN(exp.getTime()) && exp > now;
                            }).map(s => String(s.level));

                            const activeCountMap = {};
                            if (activeCounts) {
                                activeCounts.forEach(c => {
                                    activeCountMap[c.level.toString()] = c.count;
                                });
                            }
                            
                            // Initialize stats for all level keys ('1', '2', '3', 'live')
                            const stats = {
                                '1': { courses: 0, lessons: 0, isSubscribed: userId ? activeSubLevels.includes('1') : false, activeSubscribers: activeCountMap['1'] || 0, maxSubscribers: 50, remainingSeats: 50 },
                                '2': { courses: 0, lessons: 0, isSubscribed: userId ? activeSubLevels.includes('2') : false, activeSubscribers: activeCountMap['2'] || 0, maxSubscribers: 50, remainingSeats: 50 },
                                '3': { courses: 0, lessons: 0, isSubscribed: userId ? activeSubLevels.includes('3') : false, activeSubscribers: activeCountMap['3'] || 0, maxSubscribers: 50, remainingSeats: 50 },
                                'live': { courses: 0, lessons: 0, isSubscribed: userId ? activeSubLevels.includes('live') : false, activeSubscribers: activeCountMap['live'] || 0, maxSubscribers: 50, remainingSeats: 50 }
                            };
                            
                            if (plans) {
                                plans.forEach(p => {
                                    const lvlStr = String(p.level);
                                    const activeCount = activeCountMap[lvlStr] || 0;
                                    const maxSubscribers = p.max_subscribers || 50;
                                    stats[lvlStr] = {
                                        courses: stats[lvlStr] ? stats[lvlStr].courses : 0,
                                        lessons: stats[lvlStr] ? stats[lvlStr].lessons : 0,
                                        isSubscribed: userId ? activeSubLevels.includes(lvlStr) : false,
                                        activeSubscribers: activeCount,
                                        maxSubscribers: maxSubscribers,
                                        remainingSeats: Math.max(0, maxSubscribers - activeCount)
                                    };
                                });
                            }
                            
                            if (courseCounts) {
                                courseCounts.forEach(c => {
                                    const lvlStr = String(c.level);
                                    if (stats[lvlStr]) stats[lvlStr].courses = c.count;
                                });
                            }
                            if (lessonCounts) {
                                lessonCounts.forEach(l => {
                                    const lvlStr = String(l.level);
                                    if (stats[lvlStr]) stats[lvlStr].lessons = l.count;
                                });
                            }
                            
                            res.render('student/store', { 
                                title: 'خطط الاشتراك والمستويات',
                                plans: plans || [],
                                courses: courses || [],
                                stats: stats,
                                isLoggedIn: !!userId
                            });
                        });
                    });
                });
            });
        });
    });
});

// Route publique pour la politique de confidentialité
router.get('/privacy', (req, res) => {
    db.get("SELECT value FROM settings WHERE `key` = 'privacy_policy'", [], (err, row) => {
        const privacyPolicy = row ? row.value : 'لم يتم تحديد سياسة الخصوصية بعد.';
        res.render('privacy', { 
            title: 'سياسة الخصوصية وشروط الاستخدام - الأستاذة بولقرون',
            privacyPolicy,
            isLoggedIn: !!req.session.userId
        });
    });
});

// GET /forgot-password - Afficher la page de demande
router.get('/forgot-password', (req, res) => {
    res.render('forgot-password', { 
        title: 'نسيت كلمة المرور', 
        error: null, 
        success: null, 
        devUrl: null 
    });
});

// POST /forgot-password - Traiter la demande
router.post('/forgot-password', (req, res) => {
    const { email } = req.body;
    const cleanEmail = email ? email.trim().toLowerCase() : '';

    if (!cleanEmail) {
        return res.render('forgot-password', { title: 'نسيت كلمة المرور', error: 'البريد الإلكتروني مطلوب', success: null, devUrl: null });
    }

    db.get('SELECT * FROM users WHERE LOWER(TRIM(email)) = ?', [cleanEmail], async (err, user) => {
        if (err || !user) {
            // Pour des raisons de sécurité, ne pas confirmer explicitement si l'email n'existe pas
            return res.render('forgot-password', {
                title: 'نسيت كلمة المرور',
                error: null,
                success: 'إذا كان البريد الإلكتروني مسجلاً لدينا، فقد تم إرسال رابط لإعادة تعيين كلمة المرور.',
                devUrl: null
            });
        }

        const token = crypto.randomBytes(32).toString('hex');
        const expires = new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' '); // 1 heure

        db.run(
            'UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
            [token, expires, user.id],
            async (err2) => {
                if (err2) {
                    return res.render('forgot-password', { title: 'نسيت كلمة المرور', error: 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً', success: null, devUrl: null });
                }

                const devUrl = await emailService.sendPasswordResetEmail(cleanEmail, token, req.headers.host, req.protocol);
                
                let sessionDevUrl = null;
                if (process.env.NODE_ENV !== 'production') {
                    sessionDevUrl = devUrl;
                }

                res.render('forgot-password', {
                    title: 'نسيت كلمة المرور',
                    error: null,
                    success: 'إذا كان البريد الإلكتروني مسجلاً لدينا، فقد تم إرسال رابط لإعادة تعيين كلمة المرور.',
                    devUrl: sessionDevUrl
                });
            }
        );
    });
});

// GET /reset-password - Saisie du nouveau mot de passe
router.get('/reset-password', (req, res) => {
    const { token } = req.query;
    if (!token) {
        return res.redirect('/login');
    }

    db.get('SELECT * FROM users WHERE reset_token = ?', [token], (err, user) => {
        if (err || !user) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'رابط إعادة تعيين كلمة المرور غير صالح أو منتهي الصلاحية.' });
        }

        if (user.reset_expires && new Date(user.reset_expires) < new Date()) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'انتهت صلاحية رابط إعادة التعيين. يرجى طلب رابط جديد.' });
        }

        res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: null });
    });
});

// POST /reset-password - Enregistrer le nouveau mot de passe
router.post('/reset-password', async (req, res) => {
    const { token, password, confirm_password } = req.body;

    if (!token) {
        return res.redirect('/login');
    }

    if (!password || !confirm_password) {
        return res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: 'جميع الحقول مطلوبة.' });
    }

    if (password !== confirm_password) {
        return res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: 'كلمات المرور غير متطابقة.' });
    }

    if (password.length < 6) {
        return res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' });
    }

    db.get('SELECT * FROM users WHERE reset_token = ?', [token], async (err, user) => {
        if (err || !user) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'رابط إعادة تعيين كلمة المرور غير صالح.' });
        }

        if (user.reset_expires && new Date(user.reset_expires) < new Date()) {
            return res.render('login', { title: 'تسجيل الدخول', error: 'انتهت صلاحية رابط إعادة التعيين. يرجى طلب رابط جديد.' });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            db.run(
                'UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
                [hashedPassword, user.id],
                (err2) => {
                    if (err2) {
                        return res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: 'حدث خطأ أثناء حفظ كلمة المرور الجديدة.' });
                    }
                    res.render('login', { title: 'تسجيل الدخول', error: null, success: 'تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.' });
                }
            );
        } catch (error2) {
            res.render('reset-password', { title: 'تعيين كلمة المرور الجديدة', token, error: 'حدث خطأ فني أثناء التشفير.' });
        }
    });
});

module.exports = router;
