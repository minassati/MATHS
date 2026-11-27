/**
 * routes/adminExamRoutes.js — Sous-routeur modulaire pour la gestion des Devoirs et Examens Blancs (IA)
 */

const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const { doubleCsrfProtection } = require('../middlewares/csrf');
const { upload } = require('../middlewares/uploadMiddleware');

// ==========================================================
// SYSTEME DE CORRECTION AUTOMATIQUE DES EXERCICES PAR L'IA
// ==========================================================

// GET /admin/assignments — Liste des exercices / devoirs
router.get('/assignments', isAdmin, (req, res) => {
    let successMsg = null;
    let errorMsg = null;
    if (req.query.success === 'created') successMsg = 'تم إنشاء ونشر التمرين بنجاح!';
    if (req.query.success === 'deleted') successMsg = 'تم حذف التمرين بنجاح!';
    if (req.query.error === 'missing_fields') errorMsg = 'يرجى ملء كافة الحقول المطلوبة وقراءة نص التمرين.';
    if (req.query.error === 'db_error') errorMsg = 'حدث خطأ في قاعدة البيانات أثناء حفظ التمرين.';

    db.get('SELECT value FROM settings WHERE `key` = ?', ['ai_correction_enabled'], (errSetting, settingRow) => {
        const aiCorrectionEnabled = !settingRow || settingRow.value !== '0';

        db.all(`
            SELECT a.*, l.title as lesson_title, c.title as course_title,
                   (SELECT COUNT(*) FROM assignment_submissions s WHERE s.assignment_id = a.id) as total_submissions
            FROM assignments a
            LEFT JOIN lessons l ON a.lesson_id = l.id
            LEFT JOIN courses c ON l.course_id = c.id
            ORDER BY a.id DESC
        `, [], (err, assignments) => {
            db.all('SELECT id, title FROM lessons ORDER BY id DESC', [], (err2, lessons) => {
                res.render('admin/assignments', {
                    title: 'تصحيح التمارين بالذكاء الاصطناعي',
                    currentPath: '/admin/assignments',
                    assignments: assignments || [],
                    lessons: lessons || [],
                    aiCorrectionEnabled,
                    successMsg,
                    errorMsg
                });
            });
        });
    });
});

// POST /admin/assignments/toggle-correction — Enable/Disable AI Exercise Correction
router.post('/assignments/toggle-correction', isAdmin, (req, res) => {
    const enabled = req.body.enabled ? '1' : '0';
    db.run(
        'REPLACE INTO settings (`key`, value) VALUES (?, ?)',
        ['ai_correction_enabled', enabled],
        (err) => {
            if (err) return res.json({ success: false, error: err.message });
            res.json({ success: true, enabled: enabled === '1' });
        }
    );
});

// POST /admin/assignments/create — Créer un nouveau devoir avec corrigé type
router.post('/assignments/create', isAdmin, upload.fields([{ name: 'attachment', maxCount: 1 }, { name: 'model_solution_pdf', maxCount: 1 }]), doubleCsrfProtection, (req, res) => {
    let { title, statement, model_solution, level, lesson_id, max_score, due_date } = req.body;
    
    let attachmentUrl = null;
    let modelSolutionPdfUrl = null;

    if (req.files) {
        if (req.files['attachment'] && req.files['attachment'][0]) {
            const file = req.files['attachment'][0];
            if (file.mimetype.startsWith('image/')) {
                attachmentUrl = '/uploads/images/' + file.filename;
            } else if (file.mimetype === 'application/pdf') {
                attachmentUrl = '/uploads/pdfs/' + file.filename;
            } else {
                attachmentUrl = '/uploads/' + file.filename;
            }
        }
        
        if (req.files['model_solution_pdf'] && req.files['model_solution_pdf'][0]) {
            const file = req.files['model_solution_pdf'][0];
            if (file.mimetype === 'application/pdf') {
                modelSolutionPdfUrl = '/uploads/pdfs/' + file.filename;
            } else if (file.mimetype.startsWith('image/')) {
                modelSolutionPdfUrl = '/uploads/images/' + file.filename;
            } else {
                modelSolutionPdfUrl = '/uploads/' + file.filename;
            }
        }
    }

    if (!statement || statement.trim().length === 0) {
        if (attachmentUrl) {
            statement = 'نص التمرين والأسئلة مرفق كملف / صورة (Énoncé).';
        } else {
            return res.redirect('/admin/assignments?error=missing_fields');
        }
    }

    if (!title || !level) {
        return res.redirect('/admin/assignments?error=missing_fields');
    }

    db.run(
        `INSERT INTO assignments (title, statement, model_solution, level, lesson_id, max_score, due_date, attachment_url, model_solution_pdf)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title.trim(), statement.trim(), model_solution ? model_solution.trim() : '', level, lesson_id || null, parseFloat(max_score) || 20.0, due_date || null, attachmentUrl, modelSolutionPdfUrl],
        (err) => {
            if (err) {
                console.error("Erreur création devoir:", err.message);
                return res.redirect('/admin/assignments?error=db_error');
            }
            res.redirect('/admin/assignments?success=created');
        }
    );
});

// POST /admin/assignments/delete/:id — Supprimer un devoir
router.post('/assignments/delete/:id', isAdmin, (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM assignments WHERE id = ?', [id], (err) => {
        if (err) console.error("Erreur suppression devoir:", err.message);
        res.redirect('/admin/assignments');
    });
});

// GET /admin/assignments/:id/submissions — Liste des rendus des étudiants et corrections IA
router.get('/assignments/:id/submissions', isAdmin, (req, res) => {
    const assignmentId = req.params.id;
    db.get('SELECT * FROM assignments WHERE id = ?', [assignmentId], (err, assignment) => {
        if (err || !assignment) return res.redirect('/admin/assignments');

        db.all(`
            SELECT s.*, u.name as student_name, u.email as student_email, u.level as student_level
            FROM assignment_submissions s
            JOIN users u ON s.user_id = u.id
            WHERE s.assignment_id = ?
            ORDER BY s.submitted_at DESC
        `, [assignmentId], (err2, submissions) => {
            res.render('admin/assignment_submissions', {
                title: 'تصحيح الـ IA لإجابات الطلاب - ' + assignment.title,
                currentPath: '/admin/assignments',
                assignment,
                submissions: submissions || []
            });
        });
    });
});

// POST /admin/assignments/submission/:id/update-score — Réviser la note attribuée par l'IA
router.post('/admin/assignments/submission/:id/update-score', isAdmin, (req, res) => {
    const submissionId = req.params.id;
    const { score, assignment_id } = req.body;

    db.run(
        `UPDATE assignment_submissions SET score = ?, status = 'reviewed_by_teacher' WHERE id = ?`,
        [parseFloat(score) || 0, submissionId],
        (err) => {
            if (err) console.error("Erreur révision note:", err.message);
            res.redirect(`/admin/assignments/${assignment_id}/submissions`);
        }
    );
});

// ==========================================
// PHASE 4: MOCK EXAMS (BAC BLANC) ADMIN ROUTES
// ==========================================

// GET /admin/mock_exams - Liste des examens blancs
router.get('/mock_exams', isAdmin, (req, res) => {
    db.all(`
        SELECT m.*, 
               (SELECT COUNT(*) FROM mock_exam_submissions s WHERE s.mock_exam_id = m.id) as total_submissions
        FROM mock_exams m
        ORDER BY m.created_at DESC
    `, [], (err, mock_exams) => {
        if (err) console.error(err);
        res.render('admin/mock_exams', {
            title: 'إدارة الامتحانات التجريبية (بكالوريا تجريبي)',
            currentPath: '/admin/mock_exams',
            mock_exams: mock_exams || []
        });
    });
});

// POST /admin/mock_exams/create - Créer un nouvel examen blanc
router.post('/mock_exams/create', isAdmin, upload.fields([{ name: 'pdf_url', maxCount: 1 }, { name: 'model_solution_pdf', maxCount: 1 }]), doubleCsrfProtection, (req, res) => {
    const { title, description, level, model_solution_text, duration_minutes } = req.body;
    
    let pdfUrl = req.body.pdf_url_link || null;
    let modelSolutionPdf = req.body.model_solution_pdf_link || null;
    
    if (req.files && req.files['pdf_url']) {
        pdfUrl = '/uploads/pdfs/' + req.files['pdf_url'][0].filename;
    }
    if (req.files && req.files['model_solution_pdf']) {
        modelSolutionPdf = '/uploads/pdfs/' + req.files['model_solution_pdf'][0].filename;
    }

    db.run(
        `INSERT INTO mock_exams (title, description, level, pdf_url, model_solution_pdf, model_solution_text, duration_minutes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, description || '', level, pdfUrl, modelSolutionPdf, model_solution_text || '', duration_minutes || 120],
        (err) => {
            if (err) console.error(err);
            res.redirect('/admin/mock_exams');
        }
    );
});

// POST /admin/mock_exams/delete/:id - Supprimer un examen blanc
router.post('/mock_exams/delete/:id', isAdmin, (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM mock_exams WHERE id = ?', [id], (err) => {
        if (err) console.error(err);
        res.redirect('/admin/mock_exams');
    });
});

// GET /admin/mock_exams/:id/submissions - Liste des rendus des étudiants et corrections IA
router.get('/mock_exams/:id/submissions', isAdmin, (req, res) => {
    const mockExamId = req.params.id;
    db.get('SELECT * FROM mock_exams WHERE id = ?', [mockExamId], (err, mock_exam) => {
        if (err || !mock_exam) return res.redirect('/admin/mock_exams');
        
        db.all(`
            SELECT s.*, u.name as user_name, u.email as user_email
            FROM mock_exam_submissions s
            JOIN users u ON s.user_id = u.id
            WHERE s.mock_exam_id = ?
            ORDER BY s.submitted_at DESC
        `, [mockExamId], (err2, submissions) => {
            res.render('admin/mock_exam_submissions', {
                title: 'تصحيحات الذكاء الاصطناعي - ' + mock_exam.title,
                currentPath: '/admin/mock_exams',
                mock_exam,
                submissions: submissions || []
            });
        });
    });
});

// POST /admin/mock_exams/submission/:id/update-score - Réviser la note attribuée par l'IA
router.post('/mock_exams/submission/:id/update-score', isAdmin, (req, res) => {
    const subId = req.params.id;
    const { score, mock_exam_id } = req.body;
    
    db.run(
        `UPDATE mock_exam_submissions SET score = ?, status = 'reviewed_by_teacher' WHERE id = ?`,
        [score, subId],
        (err) => {
            if (err) console.error(err);
            res.redirect(`/admin/mock_exams/${mock_exam_id}/submissions`);
        }
    );
});

module.exports = router;
