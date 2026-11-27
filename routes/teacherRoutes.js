/**
 * routes/teacherRoutes.js — Espace Enseignants Indépendant (Banque de Ressources Pédagogiques Physique)
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const db = require('../models/db');
const draftTransformer = require('../services/draftTransformerService');
const teacherVerificationService = require('../services/teacherVerificationService');
const { sendTeacherVerificationEmail } = require('../services/emailService');
const { generateCsrfToken } = require('../middlewares/csrf');

// Assurer l'existence des répertoires d'upload
const uploadDirDocs = path.join(__dirname, '../public/uploads/teachers_docs');
const uploadDirReceipts = path.join(__dirname, '../public/uploads/teachers_receipts');
if (!fs.existsSync(uploadDirDocs)) fs.mkdirSync(uploadDirDocs, { recursive: true });
if (!fs.existsSync(uploadDirReceipts)) fs.mkdirSync(uploadDirReceipts, { recursive: true });

// ✅ SÉCURITÉ : Filtres MIME et extensions stricts pour les uploads
const RECEIPT_ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
const RECEIPT_ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.pdf'];

const DOC_ALLOWED_MIMES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip', 'application/x-zip-compressed'
];
const DOC_ALLOWED_EXTS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.zip'];

// Configuration de Multer pour les reçus de paiement
const receiptStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDirReceipts),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `receipt_teacher_${Date.now()}_${Math.round(Math.random() * 1e5)}${ext}`);
    }
});
const uploadReceipt = multer({
    storage: receiptStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (RECEIPT_ALLOWED_MIMES.includes(file.mimetype) && RECEIPT_ALLOWED_EXTS.includes(ext)) {
            return cb(null, true);
        }
        cb(new Error('نوع الملف غير مسموح به. يُرجى رفع صورة (JPG/PNG/WEBP) أو PDF فقط.'));
    }
});

// Configuration de Multer pour l'upload de documents par l'admin
const docStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDirDocs),
    filename: (req, file, cb) => {
        const cleanName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9_\u0600-\u06FF-]/g, '_');
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `doc_${Date.now()}_${cleanName}${ext}`);
    }
});
const uploadDoc = multer({
    storage: docStorage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (DOC_ALLOWED_MIMES.includes(file.mimetype) && DOC_ALLOWED_EXTS.includes(ext)) {
            return cb(null, true);
        }
        cb(new Error('نوع الملف غير مسموح به. الأنواع المقبولة: PDF, Word, PowerPoint, ZIP.'));
    }
});

// ✅ SÉCURITÉ : Helper de validation CSRF pour les routes multipart
const { doubleCsrfProtection } = require('../middlewares/csrf');
function csrfMultipartCheck(req, res, next) {
    doubleCsrfProtection(req, res, next);
}

// ==========================================
// MIDDLEWARES D'AUTHENTIFICATION ENSEIGNANT
// ==========================================

function requireTeacherAuth(req, res, next) {
    if (req.session && req.session.teacherId) {
        return next();
    }
    return res.redirect('/profs/login?redirect=' + encodeURIComponent(req.originalUrl || '/profs/dashboard'));
}

// Middleware pour vérifier si l'enseignant a un abonnement actif (ou est admin)
function requireTeacherActiveSub(req, res, next) {
    if (req.session && req.session.role === 'admin') {
        return next();
    }
    // En mode développement local, faciliter l'accès aux outils de test
    if (process.env.NODE_ENV !== 'production' && (!req.session || !req.session.teacherId)) {
        return next();
    }
    const isApiRequest = req.path.startsWith('/api/') || req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));

    if (!req.session || !req.session.teacherId) {
        if (isApiRequest) {
            return res.status(401).json({ success: false, error: 'auth_required' });
        }
        return res.redirect('/profs/login?redirect=' + encodeURIComponent(req.originalUrl || '/profs/dashboard'));
    }

    const teacherId = req.session.teacherId;
    db.get(
        `SELECT ts.*, tp.code as plan_code, tp.title as plan_title 
         FROM teacher_subscriptions ts 
         JOIN teacher_plans tp ON ts.plan_id = tp.id 
         WHERE ts.teacher_id = ? AND ts.status = 'active'
         AND (ts.expires_at > NOW() OR ts.expires_at IS NULL)
         ORDER BY ts.expires_at DESC LIMIT 1`,
        [teacherId],
        (err, sub) => {
            if (err) {
                console.error("Erreur vérification abonnement prof:", err);
                if (isApiRequest) return res.status(500).json({ success: false, error: 'server_error' });
                return res.status(500).send("Erreur interne du serveur.");
            }
            if (sub) {
                req.teacherSub = sub;
                return next();
            } else {
                if (isApiRequest) return res.status(403).json({ success: false, error: 'sub_required' });
                return res.redirect('/profs/plans?error=sub_required');
            }
        }
    );
}

const TeacherController = require('../controllers/teacherController');

// ==========================================
// 1. PAGE D'ACCUEIL / VITRINE & TARIFS
// ==========================================
router.get('/', TeacherController.getLanding);

// ==========================================
// 2. AUTHENTIFICATION & VALIDATION EMAIL ENSEIGNANT
// ==========================================
router.get('/login', TeacherController.getLogin);
router.post('/login', TeacherController.postLogin);
router.get('/register', TeacherController.getRegister);
router.post('/register', TeacherController.postRegister);
router.get('/logout', TeacherController.logout);

// Écran d'attente de confirmation d'email
router.get('/verify-pending', (req, res) => {
    const email = req.query.email || '';
    const name = req.query.name || 'أستاذنا الفاضل';
    const selectedPlan = req.query.plan || 'bac_pack';
    // ✅ FIX TOKEN URL : token récupéré depuis la session (jamais dans l'URL en production)
    const devToken = process.env.NODE_ENV !== 'production' ? (req.session.devVerifyToken || '') : '';
    if (devToken && req.session.devVerifyToken) {
        delete req.session.devVerifyToken; // Consommer le token de session après affichage
        req.session.save(() => {});
    }
    const resendSuccess = req.query.resend === 'success';

    res.render('teachers/auth', {
        title: 'تأكيد البريد الإلكتروني | فضاء الأساتذة',
        mode: 'verify_pending',
        email: email,
        name: name,
        selectedPlan: selectedPlan,
        devToken: devToken,
        resendSuccess: resendSuccess,
        error: req.query.error,
        success: resendSuccess ? 'تمت إعادة إرسال رابط التفعيل بنجاح! تفقد بريدك الإلكتروني الآن.' : null
    });
});

// Validation effective du lien d'email
router.get('/verify-email', (req, res) => {
    const token = req.query.token;
    if (!token) {
        return res.redirect('/profs/login?error=invalid_token');
    }

    db.get('SELECT * FROM teacher_users WHERE verification_token = ?', [token], (err, teacher) => {
        if (err || !teacher) {
            return res.redirect('/profs/login?error=invalid_token');
        }

        db.run(
            'UPDATE teacher_users SET is_verified = 1, verification_token = NULL WHERE id = ?',
            [teacher.id],
            (err2) => {
                if (err2) {
                    console.error("Erreur activation compte enseignant:", err2);
                    return res.redirect('/profs/login?error=invalid_token');
                }

                // Connexion automatique sécurisée
                req.session.teacherId = teacher.id;
                req.session.teacherName = teacher.name;
                req.session.teacherEmail = teacher.email;

                req.session.save(() => {
                    return res.redirect('/profs/dashboard?success=verified');
                });
            }
        );
    });
});

// Renvoi du lien de confirmation
router.get('/resend-verification', (req, res) => {
    const email = (req.query.email || '').trim().toLowerCase();
    if (!email) {
        return res.redirect('/profs/login');
    }

    db.get('SELECT * FROM teacher_users WHERE email = ?', [email], async (err, teacher) => {
        if (err || !teacher) {
            return res.redirect('/profs/login?error=user_not_found');
        }

        if (teacher.is_verified === 1) {
            return res.redirect('/profs/login?success=already_verified');
        }

        const newToken = crypto.randomBytes(32).toString('hex');
        db.run(
            'UPDATE teacher_users SET verification_token = ? WHERE id = ?',
            [newToken, teacher.id],
            async (err2) => {
                if (err2) {
                    return res.redirect(`/profs/verify-pending?email=${encodeURIComponent(email)}&error=resend_failed`);
                }

                try {
                    await sendTeacherVerificationEmail(teacher.email, teacher.name, newToken, req.get('host'), req.protocol);
                } catch(e) {
                    console.error("Erreur renvoi email:", e);
                }

                // ✅ FIX TOKEN URL : token en session uniquement (jamais dans l'URL)
                if (process.env.NODE_ENV !== 'production') {
                    req.session.devVerifyToken = newToken;
                    req.session.save(() => {});
                }
                return res.redirect(`/profs/verify-pending?email=${encodeURIComponent(email)}&name=${encodeURIComponent(teacher.name)}&resend=success`);
            }
        );
    });
});

// ==========================================
// 4. TABLEAU DE BORD ENSEIGNANT & TÉLÉCHARGEMENT
// ==========================================
router.get('/dashboard', requireTeacherAuth, TeacherController.getDashboard);

// Téléchargement sécurisé de document (PDF ou Fichier Source Word/Zip)
router.get('/download/:id/:format', requireTeacherActiveSub, (req, res) => {
    const docId = parseInt(req.params.id, 10);
    // ✅ FIX : Valider le format (whitelist)
    const allowedFormats = ['pdf', 'source'];
    const format = req.params.format;
    if (!allowedFormats.includes(format)) {
        return res.status(400).send('صيغة التحميل غير صالحة.');
    }
    if (!docId || isNaN(docId)) {
        return res.status(400).send('معرف الملف غير صالح.');
    }
    const teacherId = req.session.teacherId;

    db.get('SELECT * FROM teacher_documents WHERE id = ?', [docId], (err, doc) => {
        if (err || !doc) {
            return res.status(404).send('الملف غير موجود (Document introuvable)');
        }

        // Si format source et le document est VIP, vérifier que le plan de l'enseignant le permet
        if (format === 'source' && doc.is_vip && req.teacherSub && req.teacherSub.plan_code !== 'vip_editable') {
            return res.status(403).send(`
                <div style="font-family: sans-serif; text-align: center; padding: 50px; dir: rtl;">
                    <h2>عفواً، الملفات القابلة للتعديل بصيغة Word متاحة حصرياً لمشتركي الباقة البلاتينية VIP.</h2>
                    <p>يرجى ترقية اشتراكك للتمكن من تحميل الملفات المفتوحة.</p>
                    <a href="/profs#pricing" style="display:inline-block; margin-top:15px; text-decoration:none; background:#4f46e5; color:#fff; padding:10px 20px; border-radius:10px;">ترقية الباقة</a>
                </div>
            `);
        }

        let targetRelPath = format === 'source' ? doc.source_file : doc.pdf_file;
        if (!targetRelPath) {
            targetRelPath = doc.pdf_file; // Fallback
        }
        if (!targetRelPath) {
            return res.status(404).send('الملف غير متوفر بعد.');
        }

        // ✅ FIX Path Traversal : vérifier que le chemin résolu reste dans le dossier autorisé public/uploads
        const basePath = path.resolve(__dirname, '../public/uploads').toLowerCase();
        const cleanRelPath = targetRelPath.replace(/^[/\\]+/, '');
        const resolvedPath = path.resolve(__dirname, '../public', cleanRelPath);
        if (!resolvedPath.toLowerCase().startsWith(basePath)) {
            console.error('[SÉCURITÉ] Tentative de Path Traversal bloquée:', targetRelPath);
            return res.status(403).send('الوصول مرفوض.');
        }

        // Enregistrer le téléchargement
        db.run('INSERT INTO teacher_downloads_log (teacher_id, document_id, file_type) VALUES (?, ?, ?)', [teacherId, doc.id, format]);
        db.run('UPDATE teacher_documents SET download_count = download_count + 1 WHERE id = ?', [doc.id]);

        if (fs.existsSync(resolvedPath)) {
            return res.download(resolvedPath);
        } else {
            // Placeholder à la volée si le fichier n'a pas encore été uploadé physiquement
            const sampleContent = `=======================================================\nمنصة الأساتذة - بنك الموارد البيداغوجية لمادة الرياضيات\n=======================================================\nالعنوان: ${doc.title}\nالمستوى: ${doc.level}\nالوحدة: ${doc.unit}\nالنوع: ${doc.doc_type}\nتاريخ التحميل: ${new Date().toLocaleString('fr-FR')}\nالأستاذ المحمل: ${req.session.teacherName || 'مستخدم مسجل'}\n=======================================================\nملاحظة: هذا الملف نموذج تجريبي وسيتم ربطه بالملف الرسمي قريباً.\n=======================================================`;
            res.setHeader('Content-disposition', `attachment; filename="${encodeURIComponent(doc.title)}.${format === 'source' ? 'docx' : 'pdf'}"`);
            res.setHeader('Content-type', 'text/plain; charset=utf-8');
            return res.send(sampleContent);
        }
    });
});

// ==========================================
// 5. ESPACE D'ADMINISTRATION POUR LES PROFESSEURS
// ==========================================
const { isAdmin: isAdminMw } = require('../middlewares/auth');

router.get('/admin', isAdminMw, (req, res) => {
    // Calcul des statistiques globales (KPIs)
    db.get(`
        SELECT 
            (SELECT COALESCE(SUM(amount), 0) FROM teacher_payments WHERE status = 'approved') as total_revenue,
            (SELECT COUNT(*) FROM teacher_users) as total_teachers,
            (SELECT COUNT(*) FROM teacher_subscriptions WHERE status = 'active' AND (expires_at > NOW() OR expires_at IS NULL)) as active_subscriptions,
            (SELECT COUNT(*) FROM teacher_documents) as total_documents,
            (SELECT COALESCE(SUM(download_count), 0) FROM teacher_documents) as total_downloads
        `, [], (errStats, stats) => {

        db.all(`
            SELECT tp.*, tu.name as teacher_name, tu.email as teacher_email, tu.phone as teacher_phone, tu.school_name, tpl.title as plan_title 
            FROM teacher_payments tp 
            JOIN teacher_users tu ON tp.teacher_id = tu.id 
            JOIN teacher_plans tpl ON tp.plan_id = tpl.id 
            ORDER BY tp.id DESC`, 
            [], 
            (err, payments) => {
                db.all('SELECT * FROM teacher_documents ORDER BY id DESC', [], (err2, documents) => {
                    db.all(`
                        SELECT tu.*, 
                               ts.status as sub_status, 
                               ts.expires_at as sub_expires_at, 
                               tpl.title as current_plan_title
                        FROM teacher_users tu
                        LEFT JOIN teacher_subscriptions ts ON ts.teacher_id = tu.id AND ts.status = 'active' AND (ts.expires_at > NOW() OR ts.expires_at IS NULL)
                        LEFT JOIN teacher_plans tpl ON ts.plan_id = tpl.id
                        ORDER BY tu.id DESC`, 
                        [], 
                        (err3, teachers) => {
                            db.all('SELECT * FROM teacher_plans ORDER BY price ASC', [], (err4, plans) => {
                                teacherVerificationService.getPendingVerifications((err5, verifications) => {
                                    res.render('admin/teachers_admin', {
                                        title: 'إدارة فضاء الأساتذة والموارد البيداغوجية',
                                        stats: stats || { total_revenue: 0, total_teachers: 0, active_subscriptions: 0, total_documents: 0, total_downloads: 0 },
                                        payments: payments || [],
                                        documents: documents || [],
                                        teachers: teachers || [],
                                        plans: plans || [],
                                        verifications: verifications || [],
                                        success: req.query.success,
                                        error: req.query.error
                                    });
                                });
                            });
                        }
                    );
                });
            }
        );
    });
});

// Activation manuelle directe d'un abonnement enseignant par l'admin
router.post('/admin/manual-activate', isAdminMw, (req, res) => {
    const { teacher_id, plan_id, duration_days } = req.body;
    if (!teacher_id || !plan_id) {
        return res.redirect('/profs/admin?error=missing_data');
    }

    db.get('SELECT * FROM teacher_plans WHERE id = ?', [plan_id], (err, plan) => {
        if (err || !plan) return res.redirect('/profs/admin?error=invalid_plan');

        const days = parseInt(duration_days) || plan.duration_days || 365;

        // Désactiver les anciens abonnements
        db.run("UPDATE teacher_subscriptions SET status = 'replaced' WHERE teacher_id = ?", [teacher_id], () => {
            db.run(
                `INSERT INTO teacher_subscriptions (teacher_id, plan_id, plan_code, starts_at, expires_at, status, price_paid) 
                 VALUES (?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? DAY), 'active', ?)`,
                [teacher_id, plan.id, plan.code, days, plan.price],
                (err2) => {
                    if (err2) {
                        console.error("Erreur activation manuelle:", err2);
                        return res.redirect('/profs/admin?error=activation_failed');
                    }
                    res.redirect('/profs/admin?success=manual_activated');
                }
            );
        });
    });
});

// Modification des informations d'un document par l'admin
router.post('/admin/document/update/:id', isAdminMw, uploadDoc.fields([{ name: 'pdf_file', maxCount: 1 }, { name: 'source_file', maxCount: 1 }]), (req, res) => {
    const docId = req.params.id;
    const { title, description, level, unit, doc_type, is_vip } = req.body;

    db.get('SELECT * FROM teacher_documents WHERE id = ?', [docId], (err, doc) => {
        if (err || !doc) return res.redirect('/profs/admin?error=doc_not_found');

        let pdfPath = doc.pdf_file;
        let sourcePath = doc.source_file;

        if (req.files && req.files.pdf_file) {
            pdfPath = `/uploads/teachers_docs/${req.files.pdf_file[0].filename}`;
        }
        if (req.files && req.files.source_file) {
            sourcePath = `/uploads/teachers_docs/${req.files.source_file[0].filename}`;
        }

        db.run(
            `UPDATE teacher_documents 
             SET title = ?, description = ?, level = ?, unit = ?, doc_type = ?, pdf_file = ?, source_file = ?, is_vip = ? 
             WHERE id = ?`,
            [title.trim(), description || '', level || '3AS', unit || 'عام', doc_type || 'exam', pdfPath, sourcePath, is_vip === '1' ? 1 : 0, docId],
            (err2) => {
                if (err2) {
                    console.error("Erreur mise à jour document prof:", err2);
                    return res.redirect('/profs/admin?error=update_failed');
                }
                res.redirect('/profs/admin?success=doc_updated');
            }
        );
    });
});

// Validation paiement enseignant par l'admin
router.post('/admin/approve-payment/:id', isAdminMw, (req, res) => {
    const paymentId = req.params.id;
    db.get('SELECT * FROM teacher_payments WHERE id = ?', [paymentId], (err, payment) => {
        if (err || !payment) return res.redirect('/profs/admin?error=payment_not_found');

        db.get('SELECT * FROM teacher_plans WHERE id = ?', [payment.plan_id], (err2, plan) => {
            const durationDays = plan ? plan.duration_days : 365;

            db.run("UPDATE teacher_payments SET status = 'approved' WHERE id = ?", [paymentId], () => {
                // تفعيل حالة توثيق الأستاذ تلقائياً عند تأكيد وصل الدفع الاسمي (BaridiMob/CCP)
                db.run("UPDATE teacher_users SET is_verified = 1 WHERE id = ?", [payment.teacher_id]);

                db.run(
                    `UPDATE teacher_subscriptions 
                     SET status = 'active', starts_at = NOW(), expires_at = DATE_ADD(NOW(), INTERVAL ? DAY) 
                     WHERE teacher_id = ? AND plan_id = ?`,
                    [durationDays, payment.teacher_id, payment.plan_id],
                    function(err3) {
                        if (this.changes === 0) {
                            db.run(
                                `INSERT INTO teacher_subscriptions (teacher_id, plan_id, plan_code, starts_at, expires_at, status, price_paid) 
                                 VALUES (?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? DAY), 'active', ?)`,
                                [payment.teacher_id, payment.plan_id, plan ? plan.code : 'bac_pack', durationDays, payment.amount]
                            );
                        }
                        res.redirect('/profs/admin?success=payment_approved');
                    }
                );
            });
        });
    });
});

// Rejet paiement enseignant par l'admin
router.post('/admin/reject-payment/:id', isAdminMw, (req, res) => {
    const paymentId = req.params.id;
    db.run("UPDATE teacher_payments SET status = 'rejected' WHERE id = ?", [paymentId], () => {
        db.get('SELECT * FROM teacher_payments WHERE id = ?', [paymentId], (err, payment) => {
            if (payment) {
                db.run("UPDATE teacher_subscriptions SET status = 'rejected' WHERE teacher_id = ? AND plan_id = ?", [payment.teacher_id, payment.plan_id]);
            }
            res.redirect('/profs/admin?success=payment_rejected');
        });
    });
});

// Ajout d'un document par l'admin
router.post('/admin/document/add', isAdminMw, uploadDoc.fields([{ name: 'pdf_file', maxCount: 1 }, { name: 'source_file', maxCount: 1 }]), (req, res) => {
    const { title, description, level, unit, doc_type, is_vip } = req.body;
    if (!title) return res.redirect('/profs/admin?error=title_required');

    const pdfPath = req.files && req.files.pdf_file ? `/uploads/teachers_docs/${req.files.pdf_file[0].filename}` : null;
    const sourcePath = req.files && req.files.source_file ? `/uploads/teachers_docs/${req.files.source_file[0].filename}` : null;

    db.run(
        `INSERT INTO teacher_documents (title, description, level, unit, doc_type, pdf_file, source_file, is_vip) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [title.trim(), description || '', level || '3AS', unit || 'عام', doc_type || 'exam', pdfPath, sourcePath, is_vip === '1' ? 1 : 0],
        (err) => {
            if (err) {
                console.error("Erreur ajout document prof:", err);
                return res.redirect('/profs/admin?error=add_failed');
            }
            res.redirect('/profs/admin?success=doc_added');
        }
    );
});

// Suppression d'un document par l'admin
router.post('/admin/document/delete/:id', isAdminMw, (req, res) => {
    const docId = req.params.id;
    db.run('DELETE FROM teacher_documents WHERE id = ?', [docId], () => {
        res.redirect('/profs/admin?success=doc_deleted');
    });
});

// Suppression d'un compte enseignant par l'admin
router.post('/admin/teacher/delete/:id', isAdminMw, (req, res) => {
    const teacherId = parseInt(req.params.id, 10);
    if (!teacherId || isNaN(teacherId)) {
        return res.redirect('/profs/admin?error=invalid_teacher_id');
    }
    db.run('DELETE FROM teacher_subscriptions WHERE teacher_id = ?', [teacherId], () => {
        db.run('DELETE FROM teacher_payments WHERE teacher_id = ?', [teacherId], () => {
            db.run('DELETE FROM teacher_downloads_log WHERE teacher_id = ?', [teacherId], () => {
                db.run('DELETE FROM teacher_users WHERE id = ?', [teacherId], (err) => {
                    if (err) {
                        console.error('Erreur suppression enseignant:', err);
                        return res.redirect('/profs/admin?error=delete_failed');
                    }
                    res.redirect('/profs/admin?success=teacher_deleted');
                });
            });
        });
    });
});

// Mise à jour des informations et tarifs d'une باقة أستاذ
router.post('/admin/plan/update/:id', isAdminMw, (req, res) => {
    const planId = parseInt(req.params.id, 10);
    const { title, description, price, duration_days, badge, features_text, is_active } = req.body;

    if (!title || isNaN(planId)) {
        return res.redirect('/profs/admin?error=invalid_plan_data');
    }

    let featuresArray = [];
    if (features_text) {
        featuresArray = features_text
            .split('\n')
            .map(f => f.trim())
            .filter(f => f.length > 0);
    }
    const featuresJson = JSON.stringify(featuresArray);

    db.run(
        `UPDATE teacher_plans 
         SET title = ?, description = ?, price = ?, duration_days = ?, badge = ?, features_json = ?, is_active = ?
         WHERE id = ?`,
        [
            title.trim(),
            description ? description.trim() : '',
            parseFloat(price) || 0,
            parseInt(duration_days, 10) || 365,
            badge ? badge.trim() : '',
            featuresJson,
            is_active === '1' || is_active === 'on' ? 1 : 0,
            planId
        ],
        (err) => {
            if (err) {
                console.error("Erreur mise à jour plan enseignant:", err);
                return res.redirect('/profs/admin?error=plan_update_failed');
            }
            res.redirect('/profs/admin?success=plan_updated#tab-plans');
        }
    );
});

// Basculer l'état Actif / Inactif d'une باقة أستاذ (Toggle Status)
router.post('/admin/plan/toggle-status/:id', isAdminMw, (req, res) => {
    const planId = parseInt(req.params.id, 10);
    const isAjax = req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));

    if (isNaN(planId)) {
        if (isAjax) return res.status(400).json({ success: false, error: 'invalid_id' });
        return res.redirect('/profs/admin?error=invalid_plan_id#tab-plans');
    }

    db.get('SELECT id, is_active, title, code FROM teacher_plans WHERE id = ?', [planId], (err, plan) => {
        if (err || !plan) {
            if (isAjax) return res.status(404).json({ success: false, error: 'plan_not_found' });
            return res.redirect('/profs/admin?error=plan_not_found#tab-plans');
        }

        const newStatus = plan.is_active ? 0 : 1;
        db.run('UPDATE teacher_plans SET is_active = ? WHERE id = ?', [newStatus, planId], (err2) => {
            if (err2) {
                console.error("Erreur toggle plan enseignant:", err2);
                if (isAjax) return res.status(500).json({ success: false, error: 'database_error' });
                return res.redirect('/profs/admin?error=plan_toggle_failed#tab-plans');
            }

            if (isAjax) {
                return res.json({ 
                    success: true, 
                    planId, 
                    is_active: newStatus,
                    message: newStatus ? `تم تفعيل عرض ${plan.title} بنجاح` : `تم تعطيل وإخفاء ${plan.title} بنجاح`
                });
            }
            res.redirect(`/profs/admin?success=${newStatus ? 'plan_activated' : 'plan_deactivated'}#tab-plans`);
        });
    });
});

// ==========================================
// 6. OUTILS PÉDAGOGIQUES INTELLIGENTS
// ==========================================

// 1. Générateur IA d'Examens & Devoirs (Accès réservé aux abonnés actifs)
router.get('/generator', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/generator', {
            title: 'مولد الفروض والاختبارات الذكي بالذكاء الاصطناعي',
            teacher: teacher || { name: 'الأستاذ' },
            isTeacherLoggedIn: true
        });
    });
});

// POST /profs/api/generate-exam — Génération intelligente d'examens avec Gemini AI
router.post('/api/generate-exam', requireTeacherActiveSub, async (req, res) => {
    let { 
        level, unit, unitName, type, stream, schoolName, teacherName, 
        customPrompt, difficulty, exerciseCount, includeGraph, subTopics, mode 
    } = req.body;
    
    // ✅ SÉCURITÉ: Whitelist des valeurs critiques injectées dans le prompt AI
    const ALLOWED_LEVELS = ['1AS', '2AS', '3AS'];
    const ALLOWED_TYPES = ['devoir_1', 'devoir_2', 'exam', 'bac_blanc', 'serie', 'situation'];
    const ALLOWED_DIFFICULTIES = ['easy', 'standard', 'hard'];
    level = ALLOWED_LEVELS.includes(level) ? level : '3AS';
    type = ALLOWED_TYPES.includes(type) ? type : 'exam';
    difficulty = ALLOWED_DIFFICULTIES.includes(difficulty) ? difficulty : 'standard';
    // Limiter les champs libres pour éviter l'injection de prompt
    stream = stream ? String(stream).slice(0, 100) : 'علوم تجريبية';
    unit = unit ? String(unit).slice(0, 150) : '';
    unitName = unitName ? String(unitName).slice(0, 150) : '';
    customPrompt = customPrompt ? String(customPrompt).slice(0, 500) : '';
    
    // Si mode !== 'ai', retourner succès pour utiliser les modèles certifiés locaux
    if (mode !== 'ai') {
        return res.json({ success: true, isAi: false });
    }

    // Récupérer la clé Gemini
    db.get('SELECT value FROM settings WHERE `key` = ?', ['gemini_api_key'], async (err, row) => {
        const apiKey = (row && row.value && row.value.trim() !== '') ? row.value : (process.env.GEMINI_API_KEY || null);
        if (!apiKey) {
            return res.json({ success: true, isAi: false, message: 'no_api_key_fallback' });
        }

        try {
            const { GoogleGenerativeAI } = require('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey);

            const typeNames = {
                'devoir_1': 'فرض محروس رقم 01 (المدة: ساعة واحدة - تمرينين متكاملين على 20 نقطة)',
                'devoir_2': 'فرض محروس رقم 02 (المدة: ساعة واحدة - تمرينين تطبيقيين على 20 نقطة)',
                'exam': 'اختبار الفصل الشامل (المدة: ساعتان إلى 3 ساعات - 3 تمارين نموذجية على 20 نقطة)',
                'bac_blanc': 'موضوع بكالوريا تجريبي وزاري نموذجي كامل (الموضوع الأول والموضوع الثاني للاختيار)',
                'serie': 'سلسلة تمارين تدريبية وأفكار منهجية معمقة مع الحلول التفصيلية',
                'situation': 'وضعية إدماجية مركبة ومسألة شاملة على 20 نقطة'
            };
            const typeLabel = typeNames[type] || 'اختبار فصلي رسمي';

            const levelNames = {
                '3AS': 'السنة الثالثة ثانوي بكالوريا (3AS)',
                '2AS': 'السنة الثانية ثانوي (2AS)',
                '1AS': 'السنة الأولى ثانوي (1AS - جذع مشترك علوم وتكنولوجيا / جذع مشترك آداب)'
            };
            const levelLabel = levelNames[level] || level;

            const difficultyNames = {
                'easy': 'مستوى مباشر وفي متناول جميع التلاميذ (تقويم تشخيصي وتثبيت المفاهيم)',
                'standard': 'مستوى قياسي نموذجي مطابق 100% لمواصفات الامتحانات الرسمية الوزارية والبكالوريا',
                'hard': 'مستوى متقدم ذو أفكار مركبة ومميزة للمتفوقين وامتحانات البكالوريا التجريبية'
            };
            const difficultyLabel = difficultyNames[difficulty] || difficultyNames['standard'];

            const prompt = `أنت أستاذ ومفتش بيداغوجي ومؤلف حقائب تعليمية خبير في مادة العلوم الفيزيائية للتعليم الثانوي بالجزائر.
المطلوب منك توليد موضوع اختبار/فرض فيزيائي عالي الجودة والاحترافية:
- نوع الإثبات: ${typeLabel}
- الطور والمستوى: ${levelLabel}
- الشعبة: ${stream || 'علوم تجريبية'}
- الوحدة المقررة: ${unitName || unit}
- درجة الصعوبة البيداغوجية: ${difficultyLabel}
${exerciseCount ? `- عدد وهيكلة التمارين: ${exerciseCount}` : ''}
${subTopics && subTopics.length > 0 ? `- المحاور والمفاهيم المستهدفة بالتحديد: ${Array.isArray(subTopics) ? subTopics.join('، ') : subTopics}` : ''}
${includeGraph ? `- تضمين دراسة منحنى بياني أو جدول قياسات تجريبية أو مخطط دارة/تجربة. يُستحسن إدراج كود SVG نظيف داخل <div class="physics-diagram-wrap"><svg width="420" height="200" viewBox="0 0 420 200">...</svg><div class="diagram-caption">الشكل: توضيح التجربة أو المنحنى</div></div>` : ''}
${customPrompt ? `- تعليمات وتوجيهات خاصة من الأستاذ: ${customPrompt}` : ''}

القواعد البيداغوجية والتقنية الصارمة:
1. الالتزام الدقيق بالتدرج السنوي للتعلمات الوزاري المعتمد لسنة 2026/2027 في الجزائر.
2. سياق علمي وواقعي لكل تمرين (تجربة مخبرية، صناعة دوائية، طاقة نووية، سيارات كهربائية، حركة أقمار اصطناعية...).
3. كتابة جميع القوانين والمتغيرات والمعادلات والرموز الفيزيائية والكيميائية بتنسيق LaTeX القياسي:
   - استخدم $...$ للرموز المضمنة في الأسطر (مثل: $x(t)$, $u_C(t)$, $\\sigma(t)$, $t_{1/2}$, $pH$).
   - استخدم $$...$$ للمعادلات المستقلة وعبارات القوانين والكسور البارزة.
4. إدراج سلم التنقيط المفصل والدقيق لكل تمرين ولكل سؤال فرعي باستخدام الوسم: <span class="q-point">[0X.XX ن]</span> بحيث يكون المجموع الإجمالي 20.00 نقطة بالضبط.
5. تقديم حل نموذجي مفصل جداً خطوة بخطوة مع القوانين الحرفية والتعويضات العددية مع الوحدات الدولية.
6. الإخراج يجب أن يكون حصرياً كائن JSON صالح وبدون أي نصوص قبله أو بعده.

هيكل الـ JSON المطلوب:
{
  "title": "عنوان الموضوع المناسب (مثال: اختبار الفصل الأول في مادة العلوم الفيزيائية)",
  "duration": "المدة المقترحة (مثال: 02 ساعة أو 01 ساعة)",
  "subjectHtml": "<div class=\\"exercise-card\\"><div class=\\"exercise-header-line\\"><span>التمرين الأول: ...</span><span class=\\"exercise-score-badge\\">XX نقطة</span></div><div class=\\"exercise-text\\">نص التمرين وسياقه العلمي...</div><div class=\\"question-tree\\"><div class=\\"question-row\\"><strong>1.</strong> السؤال... <span class=\\"q-point\\">[0X.XX ن]</span></div></div></div>",
  "solutionHtml": "<div class=\\"solution-wrapper\\"><div class=\\"solution-title-bar\\"><span>📋 عناصر الإجابة النموذجية وسلم التنقيط الرسمي (20 / 20)</span><span>20 / 20</span></div><div class=\\"sol-step-box\\"><h4 style=\\"color: #1e3a8a; font-weight: 800;\\">حل التمرين الأول:</h4><p>التفاصيل والحسابات...</p></div></div>"
}`;

            const candidateModels = [
                'gemini-1.5-flash',
                'gemini-1.5-pro',
                'gemini-2.0-flash'
            ];
            let generatedJson = null;

            if (apiKey && apiKey.trim().length > 10) {
                for (const modelName of candidateModels) {
                    try {
                        const model = genAI.getGenerativeModel({ model: modelName });
                        const genPromise = model.generateContent(prompt);
                        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI generation timed out')), 12000));
                        const result = await Promise.race([genPromise, timeoutPromise]);
                        const response = await result.response;
                        const text = response.text();
                        if (text && text.trim().length > 0) {
                            const jsonMatch = text.match(/\{[\s\S]*\}/);
                            if (jsonMatch) {
                                generatedJson = JSON.parse(jsonMatch[0]);
                                break;
                            }
                        }
                    } catch (errModel) {
                        console.warn(`[AI Exam Generator] Model ${modelName} attempt:`, errModel.message);
                    }
                }
            }

            if (generatedJson && generatedJson.subjectHtml && generatedJson.solutionHtml) {
                return res.json({ success: true, isAi: true, data: generatedJson });
            } else {
                return res.json({ success: true, isAi: false, message: 'ai_fallback_local' });
            }
        } catch (apiErr) {
            console.error('Error generating exam via Gemini:', apiErr);
            return res.json({ success: true, isAi: false, error: apiErr.message });
        }
    });
});

// POST /profs/api/transform-draft — Transformation de brouillon physique en sujet officiel pro
router.post('/api/transform-draft', requireTeacherActiveSub, async (req, res) => {
    let { 
        draftText, imageBase64, mimeType, level, stream, docType, unit, 
        enrichmentLevel, includeDiagram 
    } = req.body;

    // ✅ SÉCURITÉ: Whitelist et limitation des champs critiques injectés dans le prompt Gemini
    const ALLOWED_LEVELS = ['1AS', '2AS', '3AS'];
    const ALLOWED_DOCTYPES = ['single_exercise', 'devoir', 'exam', 'bac_exam'];
    const ALLOWED_ENRICHMENTS = ['strict', 'enrich', 'full_exam'];
    level = ALLOWED_LEVELS.includes(level) ? level : '3AS';
    docType = ALLOWED_DOCTYPES.includes(docType) ? docType : 'devoir';
    enrichmentLevel = ALLOWED_ENRICHMENTS.includes(enrichmentLevel) ? enrichmentLevel : 'enrich';
    stream = stream ? String(stream).slice(0, 100) : 'علوم تجريبية';
    unit = unit ? String(unit).slice(0, 150) : '';
    draftText = draftText ? String(draftText).slice(0, 8000) : '';

    if (!draftText && !imageBase64) {
        return res.status(400).json({ 
            success: false, 
            error: 'يرجى كتابة نص المسودة أو رفع صورة للوثيقة المراد تحويلها.' 
        });
    }

    db.get('SELECT value FROM settings WHERE `key` = ?', ['gemini_api_key'], async (err, row) => {
        const apiKey = (row && row.value && row.value.trim() !== '') ? row.value : (process.env.GEMINI_API_KEY || null);
        
        try {
            const result = await draftTransformer.transformDraft({
                apiKey,
                draftText,
                imageBase64,
                mimeType,
                level,
                stream,
                docType,
                unit,
                enrichmentLevel,
                includeDiagram
            });
            return res.json(result);
        } catch (apiErr) {
            console.warn('[Draft Transformer] Gemini call error, falling back:', apiErr.message);
            const fallbackResult = draftTransformer.getFallbackDraftResult({ draftText, level, docType, unit });
            return res.json(fallbackResult);
        }
    });
});

// 2. دفتر التنقيط وكشف المعدلات الآلي (Accès réservé aux abonnés actifs)
router.get('/gradebook', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/gradebook', {
            title: 'دفتر التنقيط وحساب المعدلات الآلي',
            teacher: teacher || { name: 'الأستاذ' },
            isTeacherLoggedIn: true
        });
    });
});

// 3. مكتبة المخططات والرسومات العلمية Vector SVG (Accès réservé aux abonnés actifs)
const schematicsService = require('../services/schematicsService');
router.get('/schematics', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/schematics', {
            title: 'مكتبة المخططات والتجارب العلمية',
            teacher: teacher || { name: 'الأستاذ' },
            schematics: schematicsService.getAllSchematics(),
            isTeacherLoggedIn: true
        });
    });
});

// 4. حاسبة المخبر البيداغوجي وتحضير المحاليل المائية (Accès réservé aux abonnés actifs)
router.get('/lab-calculator', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/lab_calculator', {
            title: 'حاسبة المخبر وتحضير المحاليل المائية',
            teacher: teacher || { name: 'الأستاذ' },
            isTeacherLoggedIn: true
        });
    });
});

// 5. متابعة التدرج السنوي للتعلمات 2026/2027 (Accès réservé aux abonnés actifs)
const progressionService = require('../services/progressionService');
router.get('/progression', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/progression', {
            title: 'متابعة التدرج السنوي للتعلمات 2026/2027',
            teacher: teacher || { name: 'الأستاذ' },
            unitsData: progressionService.getCurriculum('all'),
            isTeacherLoggedIn: true
        });
    });
});

// 6. فضاء التميز والأولمبياد والبكالوريات التجريبية الوطنية (Accès réservé aux abonnés actifs)
const excellenceService = require('../services/excellenceService');
router.get('/excellence', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/excellence', {
            title: 'فضاء التميز والأولمبياد والبكالوريات التجريبية',
            teacher: teacher || { name: 'الأستاذ' },
            olympiads: excellenceService.getOlympiads(),
            pilotBacs: excellenceService.getPilotBacs(),
            bacAnnals: excellenceService.getBacAnnals(),
            isTeacherLoggedIn: true
        });
    });
});

// 7. المذكرات البيداغوجية الرسمية وشبكات التقويم المعياري (Accès réservé aux abonnés actifs)
const memosService = require('../services/memosService');
router.get('/memos', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/memos', {
            title: 'المذكرات البيداغوجية النموذجية وشبكات التقويم (APC)',
            teacher: teacher || { name: 'الأستاذ' },
            memoTemplates: memosService.getMemoTemplates(),
            evaluationCriteria: memosService.getEvaluationCriteria(),
            isTeacherLoggedIn: true
        });
    });
});

// 8. محاكي المنحنيات التجريبية والمعايرة الـ pH-مترية (Accès réservé aux abonnés actifs)
router.get('/simulations', requireTeacherActiveSub, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        res.render('teachers/simulations', {
            title: 'محاكي المنحنيات التجريبية والمعايرة',
            teacher: teacher || { name: 'الأستاذ' },
            isTeacherLoggedIn: true
        });
    });
});

// 3. باقات الاشتراك والترقية (الصفحة المخصصة لاستثمارك التربوي والمهني)
router.get('/plans', requireTeacherAuth, (req, res) => {
    const teacherId = req.session.teacherId;

    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        if (err) console.error('Erreur récupération prof plans:', err);

        db.get(
            `SELECT ts.*, tp.title as plan_title, tp.code as plan_code, tp.price 
             FROM teacher_subscriptions ts 
             JOIN teacher_plans tp ON ts.plan_id = tp.id 
             WHERE ts.teacher_id = ? 
             ORDER BY CASE WHEN ts.status = 'active' THEN 1 WHEN ts.status = 'pending' THEN 2 ELSE 3 END, ts.id DESC 
             LIMIT 1`,
            [teacherId],
            (err2, sub) => {
                const isSubActive = sub && sub.status === 'active' && (new Date(sub.expires_at) > new Date() || !sub.expires_at);

                db.all('SELECT * FROM teacher_plans WHERE is_active = 1 ORDER BY price ASC', [], (err3, plans) => {
                    res.render('teachers/plans', {
                        title: 'باقات الاشتراك السنوية للأساتذة | استثمارك التربوي والمهني',
                        teacher: teacher || {},
                        sub: sub || null,
                        isSubActive: !!isSubActive,
                        plans: plans || [],
                        success: req.query.success,
                        error: req.query.error
                    });
                });
            }
        );
    });
});

// ==========================================
// 4. نظام التحقق من هوية الأستاذ (Anti-Élève Protection)
// ==========================================
router.get('/verify', requireTeacherAuth, (req, res) => {
    const teacherId = req.session.teacherId;
    db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
        teacherVerificationService.getTeacherVerificationStatus(teacherId, (err2, verifStatus) => {
            const isVerified = !!(teacher && teacher.is_verified === 1);
            res.render('teachers/verification', {
                title: 'توثيق هوية الأستاذ وحماية الموارد | منصة الرياضيات 2026',
                teacher: teacher || { name: 'الأستاذ' },
                isVerified: isVerified,
                verifStatus: verifStatus,
                csrfToken: generateCsrfToken(req, res),
                isTeacherLoggedIn: true
            });
        });
    });
});

router.get('/api/verify/quiz-questions', requireTeacherAuth, (req, res) => {
    const questions = teacherVerificationService.getRandomDidacticQuiz();
    res.json({ success: true, questions });
});

router.post('/api/verify/submit-quiz', requireTeacherAuth, (req, res) => {
    const teacherId = req.session.teacherId;
    const { answers } = req.body;
    const result = teacherVerificationService.verifyQuizAnswers(answers || {});

    if (result.isSuccess) {
        teacherVerificationService.approveTeacherVerification(teacherId, 'didactic_quiz', { quiz_score: result.correctCount }, (err) => {
            if (err) return res.status(500).json({ success: false, error: 'حدث خطأ أثناء حفظ حالة التوثيق.' });
            return res.json({ success: true, message: 'تهانينا! تم تأكيد صفتك كأستاذ معتمد بنجاح وتم فتح كافة الصلاحيات.' });
        });
    } else {
        return res.json({
            success: false,
            error: `حصلت على (${result.correctCount}/3). لضمان حماية الموارد ومنع دخول التلاميذ، يشترط الإجابة الصحيحة (3/3)، أو يمكنك رفع وثيقتك المهنية للمراجعة.`
        });
    }
});

router.post('/verify/upload', requireTeacherAuth, uploadReceipt.single('verification_doc'), doubleCsrfProtection, (req, res) => {
    const teacherId = req.session.teacherId;
    const { school_name, wilaya } = req.body;
    const docPath = req.file ? `/uploads/teachers_receipts/${req.file.filename}` : null;

    if (!docPath) {
        return res.redirect('/profs/verify?error=doc_required');
    }

    teacherVerificationService.submitDocumentVerification(teacherId, {
        document_path: docPath,
        school_name: school_name || '',
        wilaya: wilaya || '',
        teaching_level: '3AS'
    }, (err) => {
        if (err) return res.redirect('/profs/verify?error=submit_failed');
        return res.redirect('/profs/verify?success=submitted');
    });
});

router.post('/admin/verification/:id/review', isAdminMw, (req, res) => {
    const verifId = req.params.id;
    const { action, reason } = req.body;
    teacherVerificationService.adminReviewVerification(verifId, action, reason, (err) => {
        if (err) return res.redirect('/profs/admin?error=review_failed#tab-verifications');
        return res.redirect('/profs/admin?success=review_done#tab-verifications');
    });
});

module.exports = router;

