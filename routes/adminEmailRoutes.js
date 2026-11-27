const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const emailService = require('../services/emailService');

// GET /admin/send-email - Afficher l'interface de composition d'email
router.get('/send-email', isAdmin, (req, res) => {
    // Compter le nombre de destinataires par niveau
    db.all(`
        SELECT 
            SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as total,
            SUM(CASE WHEN role = 'student' AND level = '1' THEN 1 ELSE 0 END) as level1,
            SUM(CASE WHEN role = 'student' AND level = '2' THEN 1 ELSE 0 END) as level2,
            SUM(CASE WHEN role = 'student' AND level = '3' THEN 1 ELSE 0 END) as level3
        FROM users
    `, [], (err, rows) => {
        const stats = rows && rows[0] ? rows[0] : { total: 0, level1: 0, level2: 0, level3: 0 };
        
        // Récupérer la liste complète des étudiants pour la sélection individuelle ou multiple
        db.all(`SELECT id, name, first_name, last_name, email, phone, wilaya, level FROM users WHERE role = 'student' AND email IS NOT NULL AND TRIM(email) != '' ORDER BY name ASC`, [], (errStudents, students) => {
            const studentList = students || [];
            
            res.render('admin/send-email', {
                title: 'مراسلة الطلاب بريدياً',
                stats: stats,
                students: studentList,
                preselectedStudentId: req.query.student_id || null,
                preselectedEmail: req.query.to || null,
                preselectedIds: req.query.ids ? req.query.ids.split(',').map(s => s.trim()) : null,
                preselectedLevel: req.query.level || null,
                preselectedSubject: req.query.subject || '',
                successMsg: req.query.success ? (req.query.count ? `تم إرسال البريد بنجاح إلى ${req.query.count} طالب.` : 'تم إرسال البريد بنجاح.') : null,
                errorMsg: req.query.error || null
            });
        });
    });
});

// POST /admin/send-email - Diffuser l'email (Unique / Multiple / Niveau / Direct / AJAX)
router.post('/send-email', isAdmin, async (req, res) => {
    const isAjax = req.xhr || req.headers['content-type']?.includes('application/json') || req.body.is_ajax === 'true' || req.headers.accept?.includes('application/json');
    const { sendMode, student_id, student_ids, level, direct_emails, subject, messageTitle, messageBody } = req.body;

    if (!subject || !messageTitle || !messageBody) {
        const errMsg = 'جميع الحقول (الموضوع، العنوان الداخلي، ونص الرسالة) مطلوبة.';
        if (isAjax) return res.status(400).json({ success: false, error: errMsg });
        return res.redirect('/admin/send-email?error=' + encodeURIComponent(errMsg));
    }

    try {
        let targetStudents = []; // Array of { email, name }

        if (sendMode === 'single' || (student_id && !student_ids && !level)) {
            // Un seul étudiant sélectionné
            const singleId = student_id || (Array.isArray(student_ids) ? student_ids[0] : student_ids);
            if (singleId) {
                const row = await new Promise((resolve, reject) => {
                    db.get(`SELECT id, name, email FROM users WHERE id = ? AND role = 'student'`, [singleId], (err, r) => err ? reject(err) : resolve(r));
                });
                if (row && row.email) targetStudents.push({ email: row.email.trim(), name: row.name });
            }
        } else if (sendMode === 'multi' || (student_ids && Array.isArray(student_ids)) || (typeof student_ids === 'string' && student_ids.includes(','))) {
            // Plusieurs étudiants spécifiques
            let ids = [];
            if (Array.isArray(student_ids)) {
                ids = student_ids;
            } else if (typeof student_ids === 'string') {
                ids = student_ids.split(',').map(s => s.trim()).filter(Boolean);
            }
            if (ids.length > 0) {
                const placeholders = ids.map(() => '?').join(',');
                const rows = await new Promise((resolve, reject) => {
                    db.all(`SELECT id, name, email FROM users WHERE id IN (${placeholders}) AND role = 'student' AND email IS NOT NULL AND TRIM(email) != ''`, ids, (err, r) => err ? reject(err) : resolve(r));
                });
                if (rows) {
                    rows.forEach(r => targetStudents.push({ email: r.email.trim(), name: r.name }));
                }
            }
        } else if (sendMode === 'direct' || direct_emails) {
            // Liste d'emails saisis manuellement
            const emails = (direct_emails || '').split(/[\n,;]+/).map(e => e.trim()).filter(e => e.includes('@'));
            emails.forEach(e => targetStudents.push({ email: e, name: '' }));
        } else {
            // Mode par niveau (level: 'all', '1', '2', '3')
            let sql = `SELECT name, email FROM users WHERE role = 'student' AND email IS NOT NULL AND TRIM(email) != ''`;
            let params = [];
            if (level && level !== 'all') {
                sql += ` AND level = ?`;
                params.push(level);
            }
            const rows = await new Promise((resolve, reject) => {
                db.all(sql, params, (err, r) => err ? reject(err) : resolve(r));
            });
            if (rows) {
                rows.forEach(r => targetStudents.push({ email: r.email.trim(), name: r.name }));
            }
        }

        // Dé-dupliquer par adresse email
        const uniqueRecipients = [];
        const seenEmails = new Set();
        for (const st of targetStudents) {
            const em = st.email.toLowerCase();
            if (!seenEmails.has(em)) {
                seenEmails.add(em);
                uniqueRecipients.push(st);
            }
        }

        if (uniqueRecipients.length === 0) {
            const errMsg = 'لم يتم العثور على أي بريد إلكتروني صالح للوجهة المحددة.';
            if (isAjax) return res.status(400).json({ success: false, error: errMsg });
            return res.redirect('/admin/send-email?error=' + encodeURIComponent(errMsg));
        }

        console.log(`[Admin Email] Envoi de ${uniqueRecipients.length} emails (Mode: ${sendMode || 'level'})...`);

        let successCount = 0;
        for (const recipient of uniqueRecipients) {
            try {
                await emailService.sendCustomEmail(recipient.email, subject, messageTitle, messageBody, recipient.name);
                successCount++;
            } catch (sendErr) {
                console.error(`[Admin Email] Échec de l'envoi à ${recipient.email}:`, sendErr.message);
            }
        }

        const successMessage = `تم إرسال البريد بنجاح إلى ${successCount} طالب.`;
        if (isAjax) {
            return res.json({ success: true, count: successCount, message: successMessage });
        }
        return res.redirect(`/admin/send-email?success=sent&count=${successCount}`);

    } catch (err) {
        console.error('[Admin Email] Error:', err);
        const errMsg = 'حدث خطأ غير متوقع أثناء معالجة وإرسال البريد.';
        if (isAjax) return res.status(500).json({ success: false, error: errMsg });
        return res.redirect('/admin/send-email?error=' + encodeURIComponent(errMsg));
    }
});

// POST /admin/students/batch - Actions par lot
router.post('/students/batch', isAdmin, async (req, res) => {
    const { studentIds, action } = req.body;
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
        return res.json({ success: false, error: 'لم يتم تحديد أي طالب.' });
    }

    if (action === 'delete') {
        try {
            await purgeStudents(studentIds);
            res.json({ success: true, message: `تم حذف ${studentIds.length} طالب بنجاح.` });
        } catch (err2) {
            console.error('[Batch Delete] Error:', err2);
            return res.json({ success: false, error: 'حدث خطأ أثناء الحذف الجماعي.' });
        }
    } else if (action.startsWith('subscribe_')) {
        const level = action.split('_')[1];
        try {
            const studentAdminService = require('../services/studentAdminService');
            for (const id of studentIds) {
                await studentAdminService.toggleSubscription(id, level, 'add');
            }
            res.json({ success: true, message: `تم تفعيل المستوى ${level} للطلاب المحددين بنجاح.` });
        } catch (errSub) {
            console.error('[Batch Subscribe] Error:', errSub);
            res.json({ success: false, error: 'حدث خطأ أثناء تفعيل الاشتراكات الجماعي.' });
        }
    } else if (action === 'unsubscribe_all') {
        try {
            const knex = require('../models/database');
            await knex('subscriptions').whereIn('user_id', studentIds).delete();
            await knex('users').whereIn('id', studentIds).update({ level: null });
            res.json({ success: true, message: 'تم إلغاء تفعيل كافة الاشتراكات للطلاب المحددين بنجاح.' });
        } catch (errUnsub) {
            console.error('[Batch Unsubscribe] Error:', errUnsub);
            return res.json({ success: false, error: 'حدث خطأ أثناء إلغاء الاشتراكات الجماعي.' });
        }
    } else {
        res.json({ success: false, error: 'إجراء غير معروف.' });
    }
});

async function purgeStudents(studentIds) {
    if (!studentIds || studentIds.length === 0) return;
    const promisePool = db.pool.promise();
    const placeholders = studentIds.map(() => '?').join(',');

    const deleteQueries = [
        `DELETE FROM subscriptions WHERE user_id IN (${placeholders})`,
        `DELETE FROM payment_proofs WHERE user_id IN (${placeholders})`,
        `DELETE FROM lesson_progress WHERE user_id IN (${placeholders})`,
        `DELETE FROM quiz_attempts WHERE user_id IN (${placeholders})`,
        `DELETE FROM comments WHERE user_id IN (${placeholders})`,
        `DELETE FROM invitations WHERE sender_id IN (${placeholders})`,
        `DELETE FROM lesson_notes WHERE user_id IN (${placeholders})`,
        `DELETE FROM user_streaks WHERE user_id IN (${placeholders})`,
        `DELETE FROM user_badges WHERE user_id IN (${placeholders})`,
        `DELETE FROM notifications WHERE user_id IN (${placeholders})`,
        `DELETE FROM parent_reports WHERE student_id IN (${placeholders})`,
        `DELETE FROM live_attendance WHERE user_id IN (${placeholders})`,
        `DELETE FROM attendance_excuses WHERE user_id IN (${placeholders})`,
        `DELETE FROM coupon_logs WHERE user_id IN (${placeholders})`,
        `DELETE FROM subscription_history WHERE user_id IN (${placeholders})`,
        `DELETE FROM assignment_submissions WHERE user_id IN (${placeholders})`,
        `DELETE FROM mock_exam_submissions WHERE user_id IN (${placeholders})`
    ];

    for (const query of deleteQueries) {
        await promisePool.query(query, studentIds);
    }

    await promisePool.query(`DELETE FROM users WHERE id IN (${placeholders}) AND role = 'student'`, studentIds);
}

module.exports = router;
module.exports.purgeStudents = purgeStudents;
