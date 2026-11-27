require('dotenv').config();

// Protection contre les crashs de processus sur cPanel / LiteSpeed (Évite l'erreur 503)
process.on('uncaughtException', (err) => {
    console.error('[CRITICAL UNCAUGHT EXCEPTION]', err);
});
process.on('unhandledRejection', (reason) => {
    console.error('[CRITICAL UNHANDLED REJECTION]', reason);
});
process.on('exit', (code) => {
    console.log(`[PROCESS EXIT EVENT] Process ${process.pid} exiting with code: ${code}`);
});
process.on('SIGINT', () => {
    console.log(`[PROCESS SIGINT] Process ${process.pid} received SIGINT`);
});
process.on('SIGTERM', () => {
    console.log(`[PROCESS SIGTERM] Process ${process.pid} received SIGTERM`);
});

const express = require('express');
const path = require('path');
const fs = require('fs');
let morgan;
try {
    morgan = require('morgan');
} catch (_e) {
    morgan = null;
}
const cookieParser = require('cookie-parser');
const session = require('express-session');
const helmet = require('helmet');
const compression = require('compression');
const db = require('./models/db');
const { generateCsrfToken, doubleCsrfProtection } = require('./middlewares/csrf');
const logger = require('./services/logger');

// S'assurer que tous les dossiers d'upload existent sur le serveur
['public/uploads', 'public/uploads/images', 'public/uploads/pdfs', 'public/uploads/videos', 'public/uploads/receipts', 'public/uploads/builder-images', 'public/uploads/teachers_docs', 'public/uploads/teachers_receipts', 'public/uploads/whiteboard_replays'].forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }
});

const app = express();
// Configurer Express pour faire confiance au proxy inverse (cPanel Phusion Passenger, Cloudflare, Nginx, etc.)
// Cela permet à express-rate-limit et req.ip de récupérer la vraie IP du client au lieu de 127.0.0.1
app.set('trust proxy', 1);

// Configuration des Logs HTTP professionnels (Morgan relié à Winston)
if (morgan) {
    if (process.env.NODE_ENV === 'production') {
        app.use(morgan('combined', {
            stream: logger.stream,
            skip: (req) => req.url.match(/\.(css|js|webp|png|jpg|jpeg|gif|svg|ico|woff2|woff|ttf)$/i)
        }));
    } else {
        app.use(morgan('dev', {
            skip: (req) => req.url.match(/\.(css|js|webp|png|jpg|jpeg|gif|svg|ico|woff2|woff|ttf)$/i)
        }));
    }
}

// Rate limiting configuration (actif uniquement en production pour sécuriser la plateforme)
const rateLimit = require('express-rate-limit');
const { pedagogyAjaxLimiter, aiApiLimiter, studentGeneralLimiter } = require('./middlewares/apiRateLimit');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // Limite à 30 tentatives
    skip: (req) => process.env.NODE_ENV !== 'production', // Désactivé hors production
    message: 'عدد كبير جداً من المحاولات، يرجى المحاولة بعد 15 دقيقة.',
    standardHeaders: true,
    legacyHeaders: false,
});

// SESSION_SECRET configuration with fixed fallback
if (!process.env.SESSION_SECRET) {
    process.env.SESSION_SECRET = 'boulakroune-permanent-session-secret-key-2026-fixed';
}

// Configuration du Session Store persistant
let sessionStore;
const isSqlite = process.env.DB_DRIVER === 'sqlite' || !process.env.DB_HOST;

if (!isSqlite) {
    const MySQLStore = require('express-mysql-session')(session);
    sessionStore = new MySQLStore({
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
        database: process.env.DB_NAME || 'maths_boulakroune_local',
        clearExpired: true,
        checkExpirationInterval: 900000, // Vérifier toutes les 15 minutes
        expiration: 30 * 24 * 60 * 60 * 1000, // 30 jours
        createDatabaseTable: true
    });
} else {
    // Mode SQLite : Session Store Memory / Fallback
    class SQLiteFallbackSessionStore extends session.Store {
        get(sid, callback) {
            db.get("SELECT value FROM settings WHERE `key` = ?", [`session_${sid}`], (err, row) => {
                if (err || !row || !row.value) return callback(null, null);
                try { callback(null, JSON.parse(row.value)); } catch (e) { callback(null, null); }
            });
        }
        set(sid, sessionData, callback) {
            callback = callback || function() {};
            try {
                db.run("REPLACE INTO settings (`key`, value) VALUES (?, ?)", [`session_${sid}`, JSON.stringify(sessionData)], callback);
            } catch (e) { callback(e); }
        }
        destroy(sid, callback) {
            callback = callback || function() {};
            db.run("DELETE FROM settings WHERE `key` = ?", [`session_${sid}`], callback);
        }
    }
    sessionStore = new SQLiteFallbackSessionStore();
}

// Nettoyage régulier des annonces et lives obsolètes (uniquement hors environnement de test)
if (process.env.NODE_ENV !== 'test' && require('cluster').isPrimary) {
    const runMaintenance = () => {
        try {
            db.run("DELETE FROM announcements WHERE created_at < NOW() - INTERVAL 7 DAY", [], (err) => {
                if (err) console.error("[Announcements Cleanup Error]", err.message);
            });
            db.run("DELETE FROM live_classes WHERE scheduled_at < NOW() - INTERVAL 24 HOUR AND is_active = 0", [], (err) => {
                if (err) console.error("[Live Classes Cleanup Error]", err.message);
            });
        } catch (e) {
            console.error("[Maintenance Interval Error]", e.message);
        }
    };
    setTimeout(runMaintenance, 10000);
    setInterval(runMaintenance, 6 * 60 * 60 * 1000);
}

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'",
                "https://cdn.jsdelivr.net",
                "https://cdnjs.cloudflare.com",
                "https://unpkg.com",
                "https://meet.jit.si",
                "https://*.jit.si",
                "https://8x8.vc",
                "https://*.8x8.vc"
            ],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'",
                "https://cdn.jsdelivr.net",
                "https://cdnjs.cloudflare.com",
                "https://unpkg.com",
                "https://fonts.googleapis.com",
                "https://meet.jit.si",
                "https://*.jit.si"
            ],
            fontSrc: ["'self'",
                "https://fonts.gstatic.com",
                "https://cdnjs.cloudflare.com",
                "https://cdn.jsdelivr.net",
                "https://unpkg.com",
                "data:"
            ],
            imgSrc: ["'self'", "data:", "blob:", "https:"],
            mediaSrc: ["'self'", "blob:", "data:", "https:"],
            connectSrc: ["'self'", "https:", "wss:", "ws:"],
            frameSrc: ["'self'",
                "https://meet.jit.si",
                "https://*.jit.si",
                "https://8x8.vc",
                "https://*.8x8.vc",
                "https://www.youtube.com",
                "https://youtube.com",
                "https://www.geogebra.org",
                "https://*.geogebra.org"
            ],
            childSrc: ["'self'", "https://meet.jit.si", "https://*.jit.si", "https://8x8.vc", "https://*.8x8.vc", "https://www.geogebra.org", "https://*.geogebra.org"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: null,
        },
    }
}));

// Gzip/Deflate compression — réduit la taille des réponses de ~60%
app.use(compression({
    level: 6,           // Niveau de compression (1=rapide, 9=max) — 6 est le meilleur compromis
    threshold: 1024,    // Ne compresser que les réponses > 1 KB
    filter: (req, res) => {
        // Ne pas compresser les vidéos (déjà compressées)
        if (req.path.match(/\.(mp4|webm|mkv)$/i)) return false;
        return compression.filter(req, res);
    }
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

app.use(cookieParser());
app.use(session({
    name: 'boulakroune.sid',
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // ✅ HTTPS en production, HTTP en développement
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 jours de session persistante
    }
}));

// Configuration du moteur de template EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ===================================================
// PROTECTED UPLOADS INTERCEPTORS (Anti-Leak & IDOR)
// ===================================================

// Helper pour retrouver le niveau d'un fichier dans la BDD
function getFileLevel(fileUrl, callback) {
    db.get(
        "SELECT c.level FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.pdf_url = ? OR l.video_url = ?",
        [fileUrl, fileUrl],
        (err, row) => {
            if (row && row.level) return callback(null, row.level.toString());

            db.get(
                "SELECT level FROM assignments WHERE attachment_url = ? OR model_solution_pdf = ?",
                [fileUrl, fileUrl],
                (err, row) => {
                    if (row && row.level) return callback(null, row.level.toString());

                    db.get(
                        "SELECT level FROM mock_exams WHERE pdf_url = ? OR model_solution_pdf = ?",
                        [fileUrl, fileUrl],
                        (err, row) => {
                            if (row && row.level) return callback(null, row.level.toString());

                            db.get(
                                "SELECT level FROM downloads WHERE file_url = ?",
                                [fileUrl],
                                (err, row) => {
                                    if (row && row.level) return callback(null, row.level.toString());
                                    callback(null, null);
                                }
                            );
                        }
                    );
                }
            );
        }
    );
}

// Middleware d'autorisation pour les PDFs et vidéos
function authorizeMediaAccess(req, res, next) {
    if (req.session && req.session.role === 'admin') {
        return next();
    }

    const studentId = req.session ? (req.session.userId || req.session.parentStudentId) : null;
    if (!studentId) {
        return res.redirect('/login?error=auth_required');
    }

    const fileUrl = '/uploads/pdfs' + req.path;

    getFileLevel(fileUrl, (err, level) => {
        if (err || !level) {
            return next();
        }

        db.get(
            "SELECT user_id, level FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime('now') OR expires_at IS NULL)",
            [studentId, level],
            (err, sub) => {
                if (err) {
                    console.error("Subscription check error:", err);
                    return res.status(500).send("Erreur interne du serveur.");
                }

                if (sub) {
                    return next();
                } else {
                    return res.status(403).send(`
                        <div style="font-family: sans-serif; text-align: center; padding: 50px; direction: rtl; max-width: 600px; margin: 50px auto; background-color: #fff; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid #f1f5f9;">
                            <h2 style="color: #ef4444; font-size: 1.8rem; margin-bottom: 10px;">الوصول غير مصرح به ⛔</h2>
                            <p style="color: #475569; font-size: 1rem; line-height: 1.6;">يجب عليك الاشتراك في هذا المستوى الدراسي (<strong>السنة ${level} ثانوي</strong>) للوصول إلى هذا المحتوى.</p>
                            <a href="/store" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #3730a3); color: #fff; padding: 12px 28px; border-radius: 50px; text-decoration: none; font-weight: bold; margin-top: 20px; box-shadow: 0 8px 20px rgba(79, 70, 229, 0.25);">انتقل إلى المتجر لشراء اشتراك 💳</a>
                        </div>
                    `);
                }
            }
        );
    });
}

// Middleware d'autorisation pour les reçus de paiement
function authorizeReceiptAccess(req, res, next) {
    if (req.session && req.session.role === 'admin') {
        return next();
    }

    const studentId = req.session ? (req.session.userId || req.session.parentStudentId) : null;
    if (!studentId) {
        return res.redirect('/login?error=auth_required');
    }

    const fileUrl = '/uploads/receipts' + req.path;

    db.get(
        "SELECT id FROM payment_proofs WHERE user_id = ? AND receipt_image = ?",
        [studentId, fileUrl],
        (err, proof) => {
            if (proof) {
                return next();
            } else {
                return res.status(403).send("الوصول مرفوض (Accès refusé) ⛔");
            }
        }
    );
}

// =====================================================================
// PROTECTION IDOR — Documents et reçus enseignants (anti-accès direct)
// =====================================================================
function authorizeTeacherDocsAccess(req, res, next) {
    // Seul un admin ou un enseignant avec abonnement actif peut accéder aux documents
    if (req.session && req.session.role === 'admin') return next();
    if (!req.session || !req.session.teacherId) {
        return res.status(403).send('الوصول مرفوض — يجب تسجيل الدخول كأستاذ.');
    }
    db.get(
        `SELECT ts.id FROM teacher_subscriptions ts
         WHERE ts.teacher_id = ? AND ts.status = 'active'
         AND (ts.expires_at > datetime('now') OR ts.expires_at IS NULL)
         LIMIT 1`,
        [req.session.teacherId],
        (err, sub) => {
            if (sub) return next();
            return res.status(403).send('الوصول مرفوض — يجب الاشتراك في فضاء الأساتذة للوصول إلى هذه الملفات.');
        }
    );
}

function authorizeTeacherReceiptsAccess(req, res, next) {
    // Seuls l'admin ou l'enseignant propriétaire du reçu peuvent y accéder
    if (req.session && req.session.role === 'admin') return next();
    if (!req.session || !req.session.teacherId) {
        return res.status(403).send('الوصول مرفوض.');
    }
    const fileUrl = '/uploads/teachers_receipts' + req.path;
    db.get(
        'SELECT id FROM teacher_payments WHERE teacher_id = ? AND receipt_image = ?',
        [req.session.teacherId, fileUrl],
        (err, proof) => {
            if (proof) return next();
            return res.status(403).send('الوصول مرفوض ⛔');
        }
    );
}

// Enregistrement des intercepteurs avant de servir les fichiers statiques
app.use('/uploads/teachers_docs', authorizeTeacherDocsAccess);
app.use('/uploads/teachers_receipts', authorizeTeacherReceiptsAccess);
app.use('/uploads/pdfs', authorizeMediaAccess);
app.use('/uploads/videos', (req, res, next) => {
    if (req.session && req.session.role === 'admin') {
        return next();
    }

    const studentId = req.session ? (req.session.userId || req.session.parentStudentId) : null;
    if (!studentId) {
        return res.redirect('/login?error=auth_required');
    }

    const fileUrl = '/uploads/videos' + req.path;

    getFileLevel(fileUrl, (err, level) => {
        if (err || !level) {
            return next();
        }

        db.get(
            "SELECT user_id, level FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime('now') OR expires_at IS NULL)",
            [studentId, level],
            (err, sub) => {
                if (sub) {
                    return next();
                } else {
                    return res.status(403).send("الوصول مرفوض (Accès refusé) ⛔");
                }
            }
        );
    });
});
app.use('/uploads/receipts', authorizeReceiptAccess);

// Fichiers statiques — Cache HTTP optimisé par type de fichier
app.use(express.static(path.join(__dirname, 'public'), {
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        if (filePath.match(/\.(css|js)$/i)) {
            // CSS & JS — cache 30 jours (versionnés par le navigateur)
            res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
        } else if (filePath.match(/\.(png|jpg|jpeg|gif|webp|svg|ico)$/i)) {
            // Images — cache 7 jours
            res.setHeader('Cache-Control', 'public, max-age=604800');
        } else if (filePath.match(/\.pdf$/i)) {
            // PDFs de cours — cache 7 jours
            res.setHeader('Cache-Control', 'public, max-age=604800');
        } else if (filePath.match(/\.(mp4|webm)$/i)) {
            // Vidéos — cache 1 jour + support streaming (byte-range)
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.setHeader('Accept-Ranges', 'bytes');
        } else if (filePath.includes('/uploads/receipts/')) {
            // Wossols de paiement — privés, pas de cache public
            res.setHeader('Cache-Control', 'private, no-cache');
        } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
        }
    }
}));

// Middleware global pour l'état de connexion
app.use((req, res, next) => {
    res.locals.isLoggedIn = !!req.session.userId;
    next();
});

// Appliquer CSRF sur toutes les routes sauf les API JSON
app.use((req, res, next) => {
    // Exclure les endpoints API qui n'utilisent pas de formulaires HTML
    const isApiJson = req.path.startsWith('/admin/api/') || 
                      req.path.startsWith('/api/whiteboard') ||
                      req.path.includes('/reorder') ||
                      req.path.includes('/builder/save') ||
                      req.path.includes('/builder/seo') ||
                      req.path.includes('/builder/lang') ||
                      req.path.includes('/builder/restore') ||
                      req.path.includes('/builder/assets/upload') ||
                      req.path.includes('/api/notifications') ||
                      req.path.includes('/student/subscribe') ||
                      req.path.includes('/student/:id/subscribe');
    if (isApiJson && (req.headers['content-type'] || '').includes('application/json')) {
        return next();
    }
    // Injecter le token CSRF dans toutes les vues EJS
    res.locals.csrfToken = generateCsrfToken(req, res);
    next();
});

// Middleware de validation CSRF sur les méthodes mutantes
app.use((req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const isApiJson = (req.headers['content-type'] || '').includes('application/json');
    const isMultipart = (req.headers['content-type'] || '').includes('multipart/form-data');
    const isExcluded = req.path.startsWith('/admin/') ||
                       req.path.startsWith('/admin') ||
                       req.path.startsWith('/profs/admin/') ||
                       req.path.startsWith('/profs/admin') ||
                       req.path.includes('/reorder') ||
                       req.path.includes('/streak/ping') ||
                       req.path.includes('/student/invite') ||
                       req.path.includes('/student/study-plan') ||
                       req.path.includes('/forgot-password') ||
                       req.path.includes('/reset-password') ||
                       req.path === '/parent/login' ||
                       req.path === '/login' ||
                       req.path === '/register' ||
                       // /profs : exclure login et register
                       req.path === '/profs/login' ||
                       req.path === '/profs/register' ||
                       req.path.includes('/builder/save') ||
                       req.path.includes('/builder/seo') ||
                       req.path.includes('/builder/lang') ||
                       req.path.includes('/builder/restore') ||
                       req.path.includes('/builder/assets') ||
                       req.path.startsWith('/api/whiteboard') ||
                       req.path.includes('/whiteboard');
    // ✅ Pour les requêtes multipart/form-data ou actions admin authentifiées, la validation CSRF n'interfère pas.
    if (isApiJson || isExcluded || isMultipart) return next();
    doubleCsrfProtection(req, res, next);
});


// Routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const aiRoutes = require('./routes/aiRoutes');
const parentRoutes = require('./routes/parentRoutes');
const { isAdmin: isAdminMw } = require('./middlewares/auth');

app.use('/login', authLimiter);
app.use('/register', authLimiter);
app.use('/forgot-password', authLimiter);
app.use('/resend-verification', authLimiter);
app.use('/parent/login', authLimiter);
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/admin/ai', isAdminMw, aiRoutes);
app.use('/api/ai', aiApiLimiter, aiRoutes); // ✅ Permettre l'accès aux endpoints IA étudiants avec limitation de débit
app.use('/student', studentRoutes);
const studentPedagogyRoutes = require('./routes/studentPedagogyRoutes');
app.use('/student', studentPedagogyRoutes);
app.use('/parent', parentRoutes);
const teacherRoutes = require('./routes/teacherRoutes');
app.use('/profs', teacherRoutes);
const publicRoutes = require('./routes/publicRoutes');
app.use('/', publicRoutes);
const adminWhiteboardRoutes = require('./routes/adminWhiteboardRoutes');
app.use('/', adminWhiteboardRoutes);

// =========================================================================
// ROUTES DE LA SEBBOURA EN DIRECT (ÉLÈVES & SUIVI EN TEMPS RÉEL)
// =========================================================================
const whiteboardLiveService = require('./services/whiteboardLiveService');

app.get(['/live/whiteboard/:liveId', '/whiteboard-live/:liveId'], async (req, res) => {
    const liveId = req.params.liveId || 'default';
    let liveTitle = 'حصة رياضيات مباشرة';
    let externalLiveUrl = '';

    try {
        if (/^\d+$/.test(liveId)) {
            const row = await db.getAsync("SELECT id, title, live_url FROM live_classes WHERE id = ?", [liveId]).catch(() => null);
            if (row && row.title) liveTitle = row.title;
            if (row && row.live_url) externalLiveUrl = row.live_url;
        } else {
            const row = await db.getAsync("SELECT id, title, live_url FROM live_classes WHERE meeting_id = ? OR live_url LIKE ?", [liveId, `%${liveId}%`]).catch(() => null);
            if (row && row.title) liveTitle = row.title;
            if (row && row.live_url) externalLiveUrl = row.live_url;
        }
    } catch (_e) {
        // Fallback gracefully if liveId query fails
    }

    const currentState = await whiteboardLiveService.getState(liveId);
    if (currentState && currentState.meetingUrl) {
        externalLiveUrl = currentState.meetingUrl;
    }

    const studentName = (req.session && (req.session.userName || req.session.name)) || (res.locals && res.locals.user && res.locals.user.name) || 'تلميذ';

    res.render('whiteboard-live-student', {
        liveId: liveId,
        title: `${liveTitle} — أكاديمية الأستاذ بولقرون`,
        studentName: studentName,
        meetingUrl: externalLiveUrl || ''
    });
});

app.get('/whiteboard-live', (req, res) => {
    const liveId = req.query.liveId || 'default';
    res.redirect(`/live/whiteboard/${encodeURIComponent(liveId)}`);
});

// API endpoint — liste des leçons pour le quiz AI (expose via admin namespace)
// ✅ FIX #2: Protéger cette route admin — nécessite une session admin valide
app.get('/admin/api/lessons-list', isAdminMw, (req, res) => {
    db.all(`SELECT l.id, l.title AS lesson_title, c.title AS course_title, c.level FROM lessons l
            JOIN courses c ON l.course_id = c.id ORDER BY c.level, c.title, l.id`, [],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ lessons: rows || [] });
        });
});

// Middleware 404 — Page non trouvée (design arabe propre)
app.use((req, res) => {
    res.status(404).send(`
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, sans-serif; text-align: center; padding: 60px 20px; max-width: 560px; margin: 60px auto; background: #ffffff; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
            <div style="font-size: 3.5rem; margin-bottom: 12px;">📐</div>
            <h1 style="color: #1e293b; font-size: 1.8rem; margin: 0 0 10px;">الصفحة غير موجودة (404)</h1>
            <p style="color: #64748b; font-size: 1rem; line-height: 1.6; margin-bottom: 24px;">عذراً، الرابط الذي تحاول الوصول إليه غير موجود أو تم نقله.</p>
            <a href="/" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #ffffff; padding: 12px 28px; border-radius: 50px; text-decoration: none; font-weight: bold;">العودة إلى الصفحة الرئيسية</a>
        </div>
    `);
});

// Middleware de gestion d'erreurs globale (notamment pour intercepter et gérer élégamment les erreurs CSRF et éviter les 503)
app.use((err, req, res, next) => {
    logger.error(`[SERVER ERROR] ${req.method} ${req.originalUrl}`, { error: err.message, stack: err.stack });
    if (err.code === 'EBADCSRFTOKEN' || (err.message && err.message.toLowerCase().includes('csrf'))) {
        logger.warn(`[CSRF WARNING] Jeton CSRF invalide ou expiré sur ${req.method} ${req.originalUrl}`);
        if (req.method === 'GET') {
            return res.redirect(req.originalUrl);
        }
        // ✅ FIX M4: Valider que le referer est local pour éviter l'open redirect
        const referer = req.headers.referer || '/';
        const host = req.headers.host || '';
        const isLocal = referer === '/' || referer.startsWith('http://' + host) || referer.startsWith('https://' + host);
        const safeReferer = isLocal ? referer : '/';
        const separator = safeReferer.includes('?') ? '&' : '?';
        return res.redirect(safeReferer + separator + 'error=csrf_expired');
    }

    if (res.headersSent) {
        return next(err);
    }

    // Réponse de secours 500 propre au lieu d'un crash LiteSpeed 503
    res.status(500).send('<div style="font-family: sans-serif; text-align: center; padding: 50px; dir: rtl;"><h2>حدث خطأ مؤقت في الخادم</h2><p>يرجى تحديث الصفحة أو المحاولة لاحقاً.</p><a href="/" style="display:inline-block; margin-top:15px; text-decoration:none; background:#4f46e5; color:#fff; padding:10px 20px; border-radius:20px;">العودة للرئيسية</a></div>');
});

module.exports = app;
