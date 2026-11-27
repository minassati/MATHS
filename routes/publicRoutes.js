const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { pageCache } = require('../middlewares/cache');

// Redirection spécifique pour la page de paiement
router.get('/page/payment', (req, res) => {
    res.redirect('/payment-info');
});

// Route dynamique pour les pages générées par le Page Builder (multi-langue)
router.get('/page/:slug', pageCache(600), (req, res) => {
    db.get('SELECT * FROM pages WHERE slug = ?', [req.params.slug], (err, page) => {
        if (err || !page) return res.status(404).send('الصفحة غير موجودة (Page Not Found)');

        const acceptLang = req.headers['accept-language'] || '';
        const prefersFr = acceptLang.toLowerCase().startsWith('fr');
        const pageIsAr = !page.lang || page.lang === 'ar';

        if (prefersFr && pageIsAr) {
            db.get('SELECT * FROM pages WHERE lang_parent_id = ? AND lang = ?', [page.id, 'fr'], (err2, frPage) => {
                if (!err2 && frPage) {
                    return res.render('page', { title: frPage.title, page: frPage, isLoggedIn: !!req.session.userId });
                }
                res.render('page', { title: page.title, page: page, isLoggedIn: !!req.session.userId });
            });
        } else {
            res.render('page', { title: page.title, page: page, isLoggedIn: !!req.session.userId });
        }
    });
});

// Route pour les informations de paiement (CCP)
router.get('/payment-info', (req, res) => {
    db.all("SELECT `key`, value FROM settings WHERE `key` IN ('ccp_name', 'ccp_number', 'ccp_key', 'ccp_account', 'baridimob_rip')", [], (errSettings, setRows) => {
        const settingsMap = {};
        if (setRows) setRows.forEach(r => settingsMap[r.key] = r.value);

        let ccpName = settingsMap.ccp_name || 'الأستاذة بولقرون (BOULAKROUNE)';
        let ccpNumber = settingsMap.ccp_number || '0025849120';
        let ccpKey = settingsMap.ccp_key || '45';
        let baridimobRip = settingsMap.baridimob_rip || '00799999002584912045';

        if (!settingsMap.ccp_number && settingsMap.ccp_account) {
            const numMatch = settingsMap.ccp_account.match(/(\d{6,14})/);
            const keyMatch = settingsMap.ccp_account.match(/clé\s*:?\s*(\d{1,3})/i) || settingsMap.ccp_account.match(/(?:^|\s)(\d{1,3})(?:\s|$)/);
            if (numMatch) ccpNumber = numMatch[1];
            if (keyMatch) ccpKey = keyMatch[1];
        }

        res.render('payment_info', {
            title: 'طرق الدفع - الأستاذة بولقرون',
            isLoggedIn: !!req.session.userId,
            ccpName: ccpName,
            ccpNumber: ccpNumber,
            ccpKey: ccpKey,
            baridimobRip: baridimobRip
        });
    });
});

// Route pour les pages de niveaux (1, 2, 3)
router.get('/level/:level', pageCache(60), async (req, res) => {
    try {
        const levelId = req.params.level;
        let levelName = '';
        
        if (levelId === '1') levelName = 'السنة الأولى ثانوي';
        else if (levelId === '2') levelName = 'السنة الثانية ثانوي';
        else if (levelId === '3') levelName = 'السنة الثالثة ثانوي (بكالوريا)';
        else return res.status(404).send('المستوى غير موجود');

        const userId = req.session ? req.session.userId : null;

        const [courses, lessons, sub, plan] = await Promise.all([
            db.allAsync('SELECT * FROM courses WHERE level = ? ORDER BY id DESC', [levelId]),
            db.allAsync('SELECT l.*, c.title as course_title FROM lessons l JOIN courses c ON l.course_id = c.id WHERE c.level = ?', [levelId]),
            userId
                ? db.getAsync('SELECT * FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId, levelId])
                : Promise.resolve(null),
            db.getAsync('SELECT * FROM plans WHERE level = ?', [levelId])
        ]);

        res.render('level', { 
            title: levelName, 
            levelName: levelName, 
            levelId: levelId,
            courses: courses || [],
            lessons: lessons || [],
            plan: plan || null,
            hasSubscribed: !!sub,
            isLoggedIn: !!userId
        });
    } catch (err) {
        console.error('Erreur /level/:level:', err);
        res.status(500).send('Erreur serveur');
    }
});

// Redirect default /lives to Level 3 (BAC)
router.get('/lives', (req, res) => {
    res.redirect('/lives/3');
});

// Route pour afficher l'espace de بث مباشر
router.get('/lives/:level', pageCache(60), async (req, res) => {
    try {
        const levelId = req.params.level;
        let levelName = '';
        
        if (levelId === '1') levelName = 'السنة الأولى ثانوي (1AS)';
        else if (levelId === '2') levelName = 'السنة الثانية ثانوي (2AS)';
        else if (levelId === '3') levelName = 'السنة الثالثة ثانوي (3AS - بكالوريا)';
        else return res.status(404).send('المستوى غير موجود');

        const userId = req.session ? req.session.userId : null;

        const [sub, lives, plan] = await Promise.all([
            userId
                ? db.getAsync('SELECT * FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId, levelId])
                : Promise.resolve(null),
            db.allAsync('SELECT * FROM live_classes WHERE level = ? AND is_active = 1 ORDER BY scheduled_at ASC', [levelId]),
            db.getAsync('SELECT * FROM plans WHERE level = ?', [levelId])
        ]);

        res.render('public_lives', {
            title: 'البث المباشر التفاعلي - ' + levelName,
            levelName: levelName,
            levelId: levelId,
            lives: lives || [],
            plan: plan || null,
            hasSubscribed: !!sub,
            isLoggedIn: !!userId
        });
    } catch (err2) {
        console.error('Erreur /lives/:level:', err2);
        res.status(500).send('Erreur serveur');
    }
});

// Embedded Jitsi Room Route
router.get('/live-room/:roomId', (req, res) => {
    // Only logged in users (students, teachers, admins)
    if (!req.session || (!req.session.userId && !req.session.teacherId && req.session.role !== 'admin')) {
        return res.redirect('/login?error=auth_required');
    }
    
    let userName = 'طالب';
    const isAdmin = (req.session.role === 'admin');
    if (isAdmin) userName = 'الأستاذة بولقرون (Admin)';
    else if (req.session.teacherId) userName = req.session.teacherName || 'أستاذ';
    else if (req.session.userName) userName = req.session.userName;
    else if (req.session.name) userName = req.session.name;
    
    const roomId = req.params.roomId;
    const returnUrl = isAdmin ? '/admin/lives' : '/student/dashboard';
    
    db.get('SELECT * FROM live_classes WHERE live_url LIKE ? OR meeting_id = ? LIMIT 1', 
        [`%${roomId}%`, roomId], (err, live) => {
        const liveTitle = (live && live.title) ? live.title : 'غرفة البث المباشر التفاعلي';
        
        res.render('jitsi_room', {
            title: liveTitle,
            roomId: roomId,
            userName: userName,
            isAdmin: isAdmin,
            live: live || { title: liveTitle, level: null },
            returnUrl: returnUrl,
            isLoggedIn: true
        });
    });
});

// --- Bibliothèque Publique / Étudiante ---
const { getStudentSubscriptionDetails } = require('../middlewares/membership');

router.get('/library', (req, res) => {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login?redirect=/library');
    }

    db.get('SELECT * FROM users WHERE id = ?', [req.session.userId], (err, user) => {
        if (err || !user) {
            return res.redirect('/login');
        }

        const proceedWithLibrary = () => {
            const userLevel = user.level || 'all';
            let query = 'SELECT * FROM downloads WHERE level = ? OR level = "all" ORDER BY created_at DESC';
            let params = [userLevel];

            if (userLevel === 'all') {
                query = 'SELECT * FROM downloads ORDER BY created_at DESC';
                params = [];
            }

            db.all(query, params, (err, downloads) => {
                if (err) {
                    console.error(err);
                    downloads = [];
                }
                res.render('library', { 
                    title: 'المكتبة | فضاء التحميلات', 
                    downloads, 
                    user, 
                    isLoggedIn: true
                });
            });
        };

        // Si l'utilisateur est un étudiant, vérifier son abonnement actif
        if (user.role === 'student') {
            return getStudentSubscriptionDetails(user.id, (errSub, details) => {
                if (errSub || !details.isSubscribed) {
                    if (details && details.hasPendingProof) {
                        return res.redirect('/student/subscription?pending=1');
                    }
                    return res.redirect('/student/subscription?locked=1');
                }
                proceedWithLibrary();
            });
        }

        proceedWithLibrary();
    });
});

// Page d'accueil
router.get('/', pageCache(600), (req, res) => {
    db.all('SELECT * FROM plans', [], (err, plans) => {
        res.render('index', { title: 'الأستاذة بولقرون', plans: plans || [], isLoggedIn: !!(req.session && req.session.userId) });
    });
});

// Route dynamique pour les pages générées par le Page Builder
router.get('/p/:slug', (req, res, next) => {
    const slug = req.params.slug;
    db.get("SELECT * FROM pages WHERE slug = ?", [slug], (err, page) => {
        if (err) return res.status(500).send("Erreur serveur");
        if (!page) return next();
        res.render('dynamic_page', { 
            title: page.title, 
            html: page.html, 
            css: page.css 
        });
    });
});

module.exports = router;
