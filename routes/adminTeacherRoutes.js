const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const paymentService = require('../services/paymentService');
const adminDashboardService = require('../services/adminDashboardService');

// GESTION DU ESPACE ENSEIGNANTS, ABONNEMENTS ET PAIEMENTS ENSEIGNANTS
// =========================================================================

// GET /admin/teachers & /profs/admin - Dashboard d'administration des enseignants
router.get(['/teachers', '/profs/admin'], isAdmin, async (req, res) => {
    try {
        const data = await adminDashboardService.getTeachersAdminData();
        res.render('admin/teachers_admin', {
            title: 'إدارة فضاء الأساتذة والاشتراكات والموارد',
            currentPath: '/admin/teachers',
            stats: data.stats,
            payments: data.payments,
            teachers: data.teachers,
            documents: data.documents,
            plans: data.plans,
            verifications: data.verifications,
            success: req.query.success || null,
            error: req.query.error || null
        });
    } catch (err) {
        console.error("Teachers Admin Dashboard Error:", err);
        res.status(500).send("Erreur lors du chargement du tableau de bord enseignants.");
    }
});

// Approuver un paiement d'enseignant
router.post(['/approve-payment/:id', '/payment/approve/:id', '/teachers/payment/approve/:id', '/profs/admin/payment/approve/:id', '/profs/admin/approve-payment/:id'], isAdmin, (req, res) => {
    const paymentId = req.params.id;
    db.get('SELECT * FROM teacher_payments WHERE id = ?', [paymentId], (err, payment) => {
        if (err || !payment) return res.redirect('/admin/teachers?error=payment_not_found');

        db.run("UPDATE teacher_payments SET status = 'approved' WHERE id = ?", [paymentId], (err2) => {
            if (err2) console.error("Erreur validation paiement enseignant:", err2);

            db.run("UPDATE teacher_users SET is_verified = 1 WHERE id = ?", [payment.teacher_id]);

            db.get("SELECT duration_days FROM teacher_plans WHERE id = ?", [payment.plan_id], (err3, plan) => {
                const duration = plan && plan.duration_days ? plan.duration_days : 365;
                db.run(
                    `UPDATE teacher_subscriptions 
                     SET status = 'active', starts_at = datetime('now'), expires_at = datetime('now', '+' || ? || ' days')
                     WHERE teacher_id = ? AND plan_id = ?`,
                    [duration, payment.teacher_id, payment.plan_id],
                    (err4) => {
                        if (err4) console.error("Erreur maj abonnement enseignant:", err4);
                        res.redirect('/admin/teachers?success=payment_approved');
                    }
                );
            });
        });
    });
});

// Rejeter un paiement d'enseignant
router.post(['/reject-payment/:id', '/payment/reject/:id', '/teachers/payment/reject/:id', '/profs/admin/payment/reject/:id', '/profs/admin/reject-payment/:id'], isAdmin, (req, res) => {
    const paymentId = req.params.id;
    db.get('SELECT * FROM teacher_payments WHERE id = ?', [paymentId], (err, payment) => {
        if (err || !payment) return res.redirect('/admin/teachers?error=payment_not_found');

        db.run("UPDATE teacher_payments SET status = 'rejected' WHERE id = ?", [paymentId], () => {
            db.run("UPDATE teacher_subscriptions SET status = 'rejected' WHERE teacher_id = ? AND plan_id = ?", [payment.teacher_id, payment.plan_id], () => {
                res.redirect('/admin/teachers?success=payment_rejected');
            });
        });
    });
});

// Supprimer un paiement / وصل تحويل d'enseignant
router.post(['/delete-payment/:id', '/payment/delete/:id', '/teachers/payment/delete/:id', '/profs/admin/payment/delete/:id', '/profs/admin/delete-payment/:id'], isAdmin, (req, res) => {
    const paymentId = req.params.id;
    db.get('SELECT receipt_image FROM teacher_payments WHERE id = ?', [paymentId], (err, payment) => {
        if (payment && payment.receipt_image && payment.receipt_image.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, '../public', payment.receipt_image);
            const fs = require('fs');
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') console.error('Error deleting receipt image:', err);
            });
        }
        db.run('DELETE FROM teacher_payments WHERE id = ?', [paymentId], (err) => {
            if (err) console.error('Erreur suppression paiement enseignant:', err);
            res.redirect('/admin/teachers?success=payment_deleted');
        });
    });
});

// Activation manuelle d'un enseignant
router.post(['/manual-activate', '/teachers/manual-activate', '/profs/admin/manual-activate'], isAdmin, (req, res) => {
    const { teacher_id, plan_id, duration_days } = req.body;
    if (!teacher_id || !plan_id) return res.redirect('/admin/teachers?error=missing_fields');

    const duration = parseInt(duration_days, 10) || 365;

    db.run("UPDATE teacher_users SET is_verified = 1 WHERE id = ?", [teacher_id], () => {
        db.get("SELECT price, code FROM teacher_plans WHERE id = ?", [plan_id], (err, plan) => {
            const price = plan ? plan.price : 0;
            const code = plan ? plan.code : 'default';

            db.run(
                `INSERT INTO teacher_subscriptions (teacher_id, plan_id, plan_code, starts_at, expires_at, status, price_paid)
                 VALUES (?, ?, ?, datetime('now'), datetime('now', '+' || ? || ' days'), 'active', ?)`,
                [teacher_id, plan_id, code, duration, price],
                (err2) => {
                    if (err2) {
                        db.run(
                            `UPDATE teacher_subscriptions 
                             SET status = 'active', starts_at = datetime('now'), expires_at = datetime('now', '+' || ? || ' days')
                             WHERE teacher_id = ? AND plan_id = ?`,
                            [duration, teacher_id, plan_id]
                        );
                    }
                    res.redirect('/admin/teachers?success=manual_activated');
                }
            );
        });
    });
});

// Configuration Multer pour les documents d'enseignants (avec fileFilter strict PDF/Word uniquement)
const uploadDirTeacherDocs = path.join(__dirname, '../public/uploads/teachers_docs');
const fsExtra = require('fs');
if (!fsExtra.existsSync(uploadDirTeacherDocs)) fsExtra.mkdirSync(uploadDirTeacherDocs, { recursive: true });

const docTeacherStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDirTeacherDocs),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9\-_]/g, '_').substring(0, 60);
        cb(null, `doc_${Date.now()}_${cleanName}${ext}`);
    }
});

// ✅ SÉCURITÉ: Filtrage strict MIME + extension — PDF et Word (.docx) uniquement
const ALLOWED_DOC_MIMES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
];
const ALLOWED_DOC_EXTS = ['.pdf', '.docx', '.doc'];

const uploadTeacherDoc = multer({
    storage: docTeacherStorage,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max par fichier
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (ALLOWED_DOC_MIMES.includes(file.mimetype) && ALLOWED_DOC_EXTS.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Seuls les fichiers PDF et Word (.docx/.doc) sont autorisés.'), false);
        }
    }
});

// Ajout de document d'enseignant par l'admin (avec upload PDF / Word)
router.post(['/document/add', '/teachers/document/add', '/profs/admin/document/add'], isAdmin, uploadTeacherDoc.fields([{ name: 'pdf_file', maxCount: 1 }, { name: 'source_file', maxCount: 1 }]), (req, res) => {
    const { title, description, level, unit, doc_type, is_vip } = req.body;
    const pdfPath = req.files && req.files.pdf_file ? `/uploads/teachers_docs/${req.files.pdf_file[0].filename}` : null;
    const sourcePath = req.files && req.files.source_file ? `/uploads/teachers_docs/${req.files.source_file[0].filename}` : null;
    const vipVal = (is_vip === '1' || is_vip === 1) ? 1 : 0;

    // Validation des champs obligatoires
    if (!title || title.trim() === '') {
        return res.redirect('/admin/teachers?error=title_required');
    }

    db.run(
        `INSERT INTO teacher_documents (title, description, level, unit, doc_type, pdf_file, source_file, is_vip, download_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [title.trim(), description || '', level || 'all', unit || 'عمومي', doc_type || 'memo', pdfPath, sourcePath, vipVal],
        (err) => {
            if (err) console.error("Erreur ajout document enseignant:", err);
            res.redirect('/admin/teachers?success=doc_added');
        }
    );
});

// Modification (Update) d'un document d'enseignant (avec mise à jour des informations et fichiers)
router.post(['/document/update/:id', '/teachers/document/update/:id', '/profs/admin/document/update/:id'], isAdmin, uploadTeacherDoc.fields([{ name: 'pdf_file', maxCount: 1 }, { name: 'source_file', maxCount: 1 }]), (req, res) => {
    // ✅ SÉCURITÉ: Validation de l'ID comme entier positif
    const docId = parseInt(req.params.id, 10);
    if (isNaN(docId) || docId <= 0) return res.redirect('/admin/teachers?error=invalid_id');

    const { title, description, level, unit, doc_type, is_vip } = req.body;
    const vipVal = (is_vip === '1' || is_vip === 1) ? 1 : 0;

    if (!title || title.trim() === '') {
        return res.redirect('/admin/teachers?error=title_required');
    }

    db.get('SELECT * FROM teacher_documents WHERE id = ?', [docId], (err, doc) => {
        if (err || !doc) return res.redirect('/admin/teachers?error=doc_not_found');

        let pdfPath = doc.pdf_file;
        let sourcePath = doc.source_file;

        if (req.files && req.files.pdf_file && req.files.pdf_file[0]) {
            pdfPath = `/uploads/teachers_docs/${req.files.pdf_file[0].filename}`;
        }
        if (req.files && req.files.source_file && req.files.source_file[0]) {
            sourcePath = `/uploads/teachers_docs/${req.files.source_file[0].filename}`;
        }

        db.run(
            `UPDATE teacher_documents
             SET title = ?, description = ?, level = ?, unit = ?, doc_type = ?, pdf_file = ?, source_file = ?, is_vip = ?
             WHERE id = ?`,
            [title.trim(), description || '', level || 'all', unit || 'عمومي', doc_type || 'memo', pdfPath, sourcePath, vipVal, docId],
            (err2) => {
                if (err2) console.error("Erreur maj document enseignant:", err2);
                res.redirect('/admin/teachers?success=doc_updated');
            }
        );
    });
});

// Supprimer un document d'enseignant
router.post(['/document/delete/:id', '/teachers/document/delete/:id', '/profs/admin/document/delete/:id'], isAdmin, (req, res) => {
    // ✅ SÉCURITÉ: Validation de l'ID comme entier positif
    const docId = parseInt(req.params.id, 10);
    if (isNaN(docId) || docId <= 0) return res.redirect('/admin/teachers?error=invalid_id');
    db.get('SELECT pdf_file, source_file FROM teacher_documents WHERE id = ?', [docId], (err, doc) => {
        if (doc) {
            const fs = require('fs');
            ['pdf_file', 'source_file'].forEach(field => {
                if (doc[field] && doc[field].startsWith('/uploads/')) {
                    const filePath = path.join(__dirname, '../public', doc[field]);
                    fs.unlink(filePath, (e) => {
                        if (e && e.code !== 'ENOENT') console.error('Error deleting doc file:', e);
                    });
                }
            });
        }
        db.run('DELETE FROM teacher_documents WHERE id = ?', [docId], (err2) => {
            if (err2) console.error("Erreur suppression document enseignant:", err2);
            res.redirect('/admin/teachers?success=doc_deleted');
        });
    });
});

// Suppression par batch (دفعة واحدة) de documents d'enseignants
router.post(['/document/batch-delete', '/teachers/document/batch-delete', '/profs/admin/document/batch-delete'], isAdmin, (req, res) => {
    const { doc_ids } = req.body;
    if (!doc_ids || typeof doc_ids !== 'string') return res.redirect('/admin/teachers?error=no_selection');

    const ids = doc_ids.split(',').map(id => parseInt(id.trim(), 10)).filter(n => !isNaN(n) && n > 0);
    if (ids.length === 0) return res.redirect('/admin/teachers?error=no_selection');

    // ✅ SÉCURITÉ: Limite de 200 documents par opération batch (anti-DoS / mass delete)
    if (ids.length > 200) return res.redirect('/admin/teachers?error=batch_limit_exceeded');

    const placeholders = ids.map(() => '?').join(',');
    db.all(`SELECT pdf_file, source_file FROM teacher_documents WHERE id IN (${placeholders})`, ids, (err, docs) => {
        if (docs && docs.length > 0) {
            const fs = require('fs');
            docs.forEach(doc => {
                ['pdf_file', 'source_file'].forEach(field => {
                    if (doc[field] && doc[field].startsWith('/uploads/')) {
                        const filePath = path.join(__dirname, '../public', doc[field]);
                        fs.unlink(filePath, (e) => {
                            if (e && e.code !== 'ENOENT') console.error('Error deleting doc file:', e);
                        });
                    }
                });
            });
        }

        db.run(`DELETE FROM teacher_documents WHERE id IN (${placeholders})`, ids, (err2) => {
            if (err2) console.error("Erreur suppression batch documents:", err2);
            res.redirect('/admin/teachers?success=doc_deleted');
        });
    });
});

// Supprimer un profil d'enseignant
router.post(['/teacher/delete/:id', '/teachers/delete/:id', '/profs/admin/teacher/delete/:id'], isAdmin, (req, res) => {
    const teacherId = req.params.id;
    db.run("DELETE FROM teacher_payments WHERE teacher_id = ?", [teacherId], () => {
        db.run("DELETE FROM teacher_subscriptions WHERE teacher_id = ?", [teacherId], () => {
            db.run("DELETE FROM teacher_users WHERE id = ?", [teacherId], () => {
                res.redirect('/admin/teachers?success=teacher_deleted');
            });
        });
    });
});

module.exports = router;
