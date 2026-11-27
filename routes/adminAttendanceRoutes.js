/**
 * routes/adminAttendanceRoutes.js — Sous-routeur modulaire pour la gestion des présences et absences
 */

const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const attendanceService = require('../services/attendanceService');
const qrService = require('../services/qrService');

// =========================================================================
// GESTION DES PRÉSENCES & ABSENCES HYBRIDE (PRÉSENTIEL & EN LIGNE + WHATSAPP)
// =========================================================================

// GET /admin/attendance - Tableau de bord des séances & Statistiques
router.get('/attendance', isAdmin, (req, res) => {
    const query = `
        SELECT s.*, 
            COUNT(a.id) as total_records,
            SUM(CASE WHEN a.status IN ('present', 'attended') THEN 1 ELSE 0 END) as present_count,
            SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
            SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_count,
            SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused_count,
            SUM(CASE WHEN a.status = 'replay' THEN 1 ELSE 0 END) as replay_count
        FROM attendance_sessions s
        LEFT JOIN live_attendance a ON s.id = a.session_id
        GROUP BY s.id
        ORDER BY s.session_date DESC
    `;

    db.all(query, [], (err, sessions) => {
        const excusesQuery = `
            SELECT e.*, u.name as student_name, u.parent_phone, u.phone as student_phone, u.level as student_level, s.title as session_title, s.session_date
            FROM attendance_excuses e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN attendance_sessions s ON e.session_id = s.id
            ORDER BY e.created_at DESC
            LIMIT 20
        `;
        db.all(excusesQuery, [], (errExcuses, excuses) => {
            db.get(`
                SELECT 
                    COUNT(DISTINCT s.id) as total_sessions,
                    SUM(CASE WHEN s.session_type = 'in_person' THEN 1 ELSE 0 END) as in_person_sessions,
                    SUM(CASE WHEN s.session_type = 'online' THEN 1 ELSE 0 END) as online_sessions,
                    (SELECT COUNT(*) FROM live_attendance WHERE status = 'absent') as total_absences,
                    (SELECT COUNT(*) FROM live_attendance WHERE status IN ('present', 'attended')) as total_presents,
                    (SELECT COUNT(*) FROM attendance_excuses WHERE status = 'pending') as pending_excuses
                FROM attendance_sessions s
            `, [], (errStats, statsRow) => {
                res.render('admin/attendance', {
                    title: 'سجل الحضور والغياب (Hybride)',
                    sessions: sessions || [],
                    excuses: excuses || [],
                    stats: {
                        totalSessions: statsRow ? (statsRow.total_sessions || 0) : 0,
                        inPersonSessions: statsRow ? (statsRow.in_person_sessions || 0) : 0,
                        onlineSessions: statsRow ? (statsRow.online_sessions || 0) : 0,
                        totalAbsences: statsRow ? (statsRow.total_absences || 0) : 0,
                        totalPresents: statsRow ? (statsRow.total_presents || 0) : 0,
                        pendingExcuses: statsRow ? (statsRow.pending_excuses || 0) : 0
                    },
                    csrfToken: res.locals.csrfToken || '',
                    success: req.query.success === 'created' ? 'تم إنشاء الحصة بنجاح!' :
                             (req.query.success === 'deleted' ? 'تم حذف الحصة وسجل حضورها بنجاح!' :
                             (req.query.success === 'bulk_deleted' ? `تم حذف ${req.query.count || ''} حصة بنجاح مع جميع سجلات الحضور المرتبطة بها!` :
                             (req.query.success === 'excuse_approved' ? 'تم قبول تبرير الغياب وتحديث السجل!' :
                             (req.query.success === 'excuse_rejected' ? 'تم رفض تبرير الغياب!' : null)))),
                    error: req.query.error === 'no_selection' ? 'لم يتم تحديد أي حصة للحذف!' :
                           (req.query.error ? 'حدث خطأ أثناء معالجة الطلب!' : null)
                });
            });
        });
    });
});

// POST /admin/attendance/session/create - Créer une nouvelle séance hybride
router.post('/attendance/session/create', isAdmin, (req, res) => {
    const { title, session_type, level, session_date, duration_minutes, location_or_link, teacher_notes } = req.body;
    
    if (!title || !level || !session_date) {
        return res.redirect('/admin/attendance?error=missing_fields');
    }

    const duration = parseInt(duration_minutes) || 60;
    const type = session_type === 'online' ? 'online' : 'in_person';

    db.run(
        `INSERT INTO attendance_sessions (title, session_type, level, session_date, duration_minutes, location_or_link, teacher_notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title.trim(), type, level, session_date, duration, location_or_link || null, teacher_notes || null],
        function(err) {
            if (err) {
                console.error('[Create Attendance Session Error]:', err);
                return res.redirect('/admin/attendance?error=create_failed');
            }
            res.redirect(`/admin/attendance/session/${this.lastID}?created=1`);
        }
    );
});

// GET /admin/attendance/session/:id - Feuille d'appel interactive
router.get('/attendance/session/:id', isAdmin, (req, res) => {
    const sessionId = req.params.id;

    db.get('SELECT * FROM attendance_sessions WHERE id = ?', [sessionId], (err, session) => {
        if (err || !session) {
            return res.redirect('/admin/attendance?error=session_not_found');
        }

        let studentQuery = `SELECT id, name, email, phone, parent_phone, level, qr_token FROM users WHERE role = 'student'`;
        let params = [];
        if (session.level && session.level !== 'all') {
            studentQuery += ` AND level = ?`;
            params.push(session.level);
        }
        studentQuery += ` ORDER BY name ASC`;

        db.all(studentQuery, params, (errStudents, students) => {
            db.all('SELECT * FROM live_attendance WHERE session_id = ?', [sessionId], (errAtt, records) => {
                const recordMap = {};
                (records || []).forEach(r => {
                    recordMap[r.user_id] = r;
                });

                const studentList = (students || []).map(st => {
                    const existing = recordMap[st.id];
                    const currentStatus = existing ? existing.status : 'present';
                    const remark = existing ? existing.remark : '';
                    
                    const phoneToContact = st.parent_phone || st.phone || '';
                    const whatsappUrl = attendanceService.getWhatsAppUrl(phoneToContact, {
                        studentName: st.name,
                        sessionTitle: session.title,
                        sessionDate: session.session_date,
                        sessionType: session.session_type,
                        status: currentStatus,
                        portalUrl: `${req.protocol}://${req.get('host')}/parent/login`
                    });
                    const smsUrl = attendanceService.getSmsUrl(phoneToContact, {
                        studentName: st.name,
                        sessionTitle: session.title,
                        sessionDate: session.session_date,
                        sessionType: session.session_type,
                        status: currentStatus,
                        portalUrl: `${req.protocol}://${req.get('host')}/parent/login`
                    });

                    return {
                        ...st,
                        status: currentStatus,
                        remark: remark,
                        recordId: existing ? existing.id : null,
                        checkInTime: existing ? existing.check_in_time : null,
                        scannedVia: existing ? existing.scanned_via : null,
                        whatsappUrl: whatsappUrl,
                        smsUrl: smsUrl,
                        contactPhone: phoneToContact
                    };
                });

                res.render('admin/attendance_sheet', {
                    title: `ورقة الحضور - ${session.title}`,
                    session: session,
                    students: studentList,
                    csrfToken: res.locals.csrfToken || '',
                    saved: req.query.saved === '1',
                    created: req.query.created === '1'
                });
            });
        });
    });
});

// POST /admin/attendance/session/:id/save - Enregistrement en masse des présences
router.post('/attendance/session/:id/save', isAdmin, (req, res) => {
    const sessionId = req.params.id;
    const { attendance } = req.body;

    db.get('SELECT * FROM attendance_sessions WHERE id = ?', [sessionId], async (err, session) => {
        if (err || !session) return res.redirect('/admin/attendance');

        if (!attendance || typeof attendance !== 'object') {
            return res.redirect(`/admin/attendance/session/${sessionId}?saved=1`);
        }

        const entries = Object.entries(attendance);
        const promisePool = db.pool.promise();

        try {
            const VALID_STATUSES = ['present', 'absent', 'late', 'excused', 'replay', 'attended'];
            for (const [userId, data] of entries) {
                const uid = parseInt(userId, 10);
                if (isNaN(uid) || uid <= 0) continue;

                // Verify user exists to satisfy foreign key constraint
                const [userExists] = await promisePool.query('SELECT id FROM users WHERE id = ?', [uid]);
                if (!userExists || userExists.length === 0) continue;

                const rawStatus = (data && data.status ? String(data.status) : 'present').toLowerCase();
                const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : 'present';
                const remark = (data && data.remark ? String(data.remark) : '').trim().substring(0, 500);

                const [existing] = await promisePool.query(
                    'SELECT id, status FROM live_attendance WHERE session_id = ? AND user_id = ?',
                    [sessionId, uid]
                );

                if (existing && existing.length > 0) {
                    await promisePool.query(
                        `UPDATE live_attendance 
                         SET status = ?, remark = ?, session_title = ?, session_type = ?, session_date = ?, duration_minutes = ?
                         WHERE id = ?`,
                        [status, remark, session.title, session.session_type, session.session_date, session.duration_minutes, existing[0].id]
                    );
                } else {
                    await promisePool.query(
                        `INSERT INTO live_attendance (user_id, session_id, session_title, session_type, session_date, status, duration_minutes, remark)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [uid, sessionId, session.title, session.session_type, session.session_date, status, session.duration_minutes, remark]
                    );
                }

                if (status === 'absent' || status === 'late') {
                    attendanceService.sendInAppNotification({
                        userId: uid,
                        sessionTitle: session.title,
                        sessionType: session.session_type,
                        status: status
                    });
                }
            }

            res.redirect(`/admin/attendance/session/${sessionId}?saved=1`);
        } catch (saveErr) {
            console.error('[Save Attendance Error]:', saveErr);
            res.redirect(`/admin/attendance/session/${sessionId}?error=save_failed`);
        }
    });
});

// POST /admin/attendance/session/:id/scan - API AJAX de pointage instantané par QR Code / Douchette
router.post('/attendance/session/:id/scan', isAdmin, async (req, res) => {
    const sessionId = req.params.id;
    const { scanned_data, status: requestedStatus } = req.body;

    if (!scanned_data) {
        return res.status(400).json({ success: false, message: 'لم يتم استلام أي بيانات رمز QR.' });
    }

    try {
        const session = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM attendance_sessions WHERE id = ?', [sessionId], (err, row) => err ? reject(err) : resolve(row));
        });

        if (!session) {
            return res.status(404).json({ success: false, message: 'الحصة غير موجودة أو تم حذفها.' });
        }

        const parsed = qrService.parseScannedStudentData(scanned_data);
        if (!parsed || (!parsed.id && !parsed.token)) {
            return res.status(400).json({ success: false, message: 'رمز QR غير صالح أو غير معترف به.' });
        }

        let student = null;
        if (parsed.token) {
            student = await new Promise((resolve, reject) => {
                db.get('SELECT id, name, email, phone, parent_phone, level, qr_token FROM users WHERE qr_token = ? AND role = "student"', [parsed.token], (err, row) => err ? reject(err) : resolve(row));
            });
        }
        if (!student && parsed.id) {
            student = await new Promise((resolve, reject) => {
                db.get('SELECT id, name, email, phone, parent_phone, level, qr_token FROM users WHERE id = ? AND role = "student"', [parsed.id], (err, row) => err ? reject(err) : resolve(row));
            });
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'لم يتم العثور على أي تلميذ مطابق لرمز QR الممسوح.' });
        }

        // Vérification de compatibilité de niveau (avertissement)
        let levelWarning = null;
        if (session.level && session.level !== 'all' && student.level && String(student.level) !== String(session.level)) {
            const levelNames = { '1': '1AS', '2': '2AS', '3': '3AS (BAC)' };
            levelWarning = `تنبيه: التلميذ مسجل في مستوى (${levelNames[student.level] || student.level}) بينما الحصة مخصصة لـ (${levelNames[session.level] || session.level})`;
        }

        const now = new Date();
        const checkInTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const finalStatus = (requestedStatus && ['present', 'late'].includes(requestedStatus)) ? requestedStatus : 'present';

        // Vérifier si l'élève est déjà enregistré
        const existing = await new Promise((resolve, reject) => {
            db.get('SELECT id, status, check_in_time FROM live_attendance WHERE session_id = ? AND user_id = ?', [sessionId, student.id], (err, row) => err ? reject(err) : resolve(row));
        });

        const isAlreadyPresent = existing && (existing.status === 'present' || existing.status === 'attended');

        if (existing) {
            await new Promise((resolve, reject) => {
                db.run(
                    `UPDATE live_attendance 
                     SET status = ?, check_in_time = COALESCE(check_in_time, ?), scanned_via = 'qr_scanner', session_title = ?, session_type = ?
                     WHERE id = ?`,
                    [finalStatus, checkInTime, session.title, session.session_type, existing.id],
                    (err) => err ? reject(err) : resolve()
                );
            });
        } else {
            await new Promise((resolve, reject) => {
                db.run(
                    `INSERT INTO live_attendance (user_id, session_id, session_title, session_type, session_date, status, duration_minutes, check_in_time, scanned_via)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'qr_scanner')`,
                    [student.id, sessionId, session.title, session.session_type, session.session_date, finalStatus, session.duration_minutes, checkInTime],
                    (err) => err ? reject(err) : resolve()
                );
            });
        }

        // Compter les statistiques actualisées de la séance
        const stats = await new Promise((resolve, reject) => {
            db.get(
                `SELECT 
                    SUM(CASE WHEN status IN ('present', 'attended') THEN 1 ELSE 0 END) as presentCount,
                    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as lateCount,
                    SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absentCount,
                    SUM(CASE WHEN status = 'excused' THEN 1 ELSE 0 END) as excusedCount
                 FROM live_attendance WHERE session_id = ?`,
                [sessionId],
                (err, row) => err ? reject(err) : resolve(row || {})
            );
        });

        return res.json({
            success: true,
            action: isAlreadyPresent ? 'already_present' : 'marked_present',
            isAlreadyPresent: !!isAlreadyPresent,
            message: isAlreadyPresent 
                ? `التلميذ ${student.name} مسجل كحاضر مسبقاً (${existing.check_in_time || 'سابقاً'})`
                : `تم تسجيل حضور التلميذ ${student.name} بنجاح ✅ (${checkInTime})`,
            student: {
                id: student.id,
                name: student.name,
                level: student.level,
                phone: student.phone,
                parent_phone: student.parent_phone,
                check_in_time: existing?.check_in_time || checkInTime,
                status: finalStatus
            },
            stats: {
                presentCount: stats.presentCount || 0,
                lateCount: stats.lateCount || 0,
                absentCount: stats.absentCount || 0,
                excusedCount: stats.excusedCount || 0
            },
            levelWarning: levelWarning
        });
    } catch (scanErr) {
        console.error('[Attendance Scan Error]:', scanErr);
        return res.status(500).json({ success: false, message: 'حدث خطأ في الخادم أثناء معالجة رمز QR.' });
    }
});

// GET /admin/attendance/session/:id/projector - Mode Plein Écran Vidéoprojecteur avec QR dynamique
router.get('/attendance/session/:id/projector', isAdmin, async (req, res) => {
    const sessionId = req.params.id;
    try {
        const session = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM attendance_sessions WHERE id = ?', [sessionId], (err, row) => err ? reject(err) : resolve(row));
        });

        if (!session) {
            return res.redirect('/admin/attendance?error=session_not_found');
        }

        // Assurer la présence d'un secret token pour la séance
        if (!session.qr_secret_token) {
            const crypto = require('crypto');
            session.qr_secret_token = crypto.randomBytes(16).toString('hex');
            db.run('UPDATE attendance_sessions SET qr_secret_token = ? WHERE id = ?', [session.qr_secret_token, sessionId]);
        }

        const projectorData = qrService.generateProjectorToken(session.id, session.qr_secret_token);
        const qrDataUrl = await qrService.generateQrDataUrl(projectorData.token, { width: 420 });

        const recentStudents = await new Promise((resolve) => {
            db.all(
                `SELECT u.name, u.level, a.check_in_time, a.status 
                 FROM live_attendance a
                 JOIN users u ON a.user_id = u.id
                 WHERE a.session_id = ? AND a.status IN ('present', 'attended', 'late')
                 ORDER BY a.id DESC LIMIT 8`,
                [sessionId],
                (err, rows) => resolve(rows || [])
            );
        });

        const countRow = await new Promise((resolve) => {
            db.get(
                `SELECT COUNT(*) as cnt FROM live_attendance WHERE session_id = ? AND status IN ('present', 'attended', 'late')`,
                [sessionId],
                (err, row) => resolve(row || { cnt: 0 })
            );
        });

        res.render('admin/attendance_projector', {
            title: `شاشة العرض المباشر (QR Code) - ${session.title}`,
            session: session,
            qrDataUrl: qrDataUrl,
            pin: projectorData.pin,
            token: projectorData.token,
            expiresIn: projectorData.expiresIn,
            presentCount: countRow.cnt,
            recentStudents: recentStudents,
            csrfToken: res.locals.csrfToken || ''
        });
    } catch (err) {
        console.error('[Projector View Error]:', err);
        res.redirect(`/admin/attendance/session/${sessionId}?error=projector_error`);
    }
});

// GET /admin/attendance/session/:id/dynamic-token - API de rafraîchissement du token projecteur (30s)
router.get('/attendance/session/:id/dynamic-token', isAdmin, async (req, res) => {
    const sessionId = req.params.id;
    try {
        const session = await new Promise((resolve, reject) => {
            db.get('SELECT id, qr_secret_token FROM attendance_sessions WHERE id = ?', [sessionId], (err, row) => err ? reject(err) : resolve(row));
        });

        if (!session) return res.status(404).json({ success: false, message: 'Séance introuvable' });

        const projectorData = qrService.generateProjectorToken(session.id, session.qr_secret_token);
        const qrDataUrl = await qrService.generateQrDataUrl(projectorData.token, { width: 420 });

        const recentStudents = await new Promise((resolve) => {
            db.all(
                `SELECT u.name, u.level, a.check_in_time, a.status 
                 FROM live_attendance a
                 JOIN users u ON a.user_id = u.id
                 WHERE a.session_id = ? AND a.status IN ('present', 'attended', 'late')
                 ORDER BY a.id DESC LIMIT 8`,
                [sessionId],
                (err, rows) => resolve(rows || [])
            );
        });

        const countRow = await new Promise((resolve) => {
            db.get(
                `SELECT COUNT(*) as cnt FROM live_attendance WHERE session_id = ? AND status IN ('present', 'attended', 'late')`,
                [sessionId],
                (err, row) => resolve(row || { cnt: 0 })
            );
        });

        res.json({
            success: true,
            qrDataUrl: qrDataUrl,
            pin: projectorData.pin,
            token: projectorData.token,
            expiresIn: projectorData.expiresIn,
            presentCount: countRow.cnt,
            recentStudents: recentStudents
        });
    } catch (err) {
        console.error('[Dynamic Token Error]:', err);
        res.status(500).json({ success: false });
    }
});

// GET /admin/attendance/badges - Planche d'impression des badges et cartes élèves (Format A4)
router.get('/attendance/badges', isAdmin, async (req, res) => {
    const levelFilter = req.query.level || 'all';
    try {
        let query = `SELECT id, name, email, phone, parent_phone, level, qr_token FROM users WHERE role = 'student'`;
        const params = [];
        if (levelFilter && levelFilter !== 'all') {
            query += ` AND level = ?`;
            params.push(levelFilter);
        }
        query += ` ORDER BY level ASC, name ASC`;

        const students = await new Promise((resolve, reject) => {
            db.all(query, params, (err, rows) => err ? reject(err) : resolve(rows || []));
        });

        // Générer le QR Code pour chaque élève
        for (const stu of students) {
            if (!stu.qr_token) {
                stu.qr_token = qrService.generateStudentQrToken(stu.id, stu.email);
                db.run('UPDATE users SET qr_token = ? WHERE id = ?', [stu.qr_token, stu.id]);
            }
            const payload = qrService.formatStudentQrPayload(stu);
            stu.qrDataUrl = await qrService.generateQrDataUrl(payload, { width: 180 });
        }

        res.render('admin/student_badges', {
            title: 'طباعة بطاقات الطلاب (QR Code) 🪪',
            students: students,
            levelFilter: levelFilter,
            csrfToken: res.locals.csrfToken || ''
        });
    } catch (err) {
        console.error('[Badges View Error]:', err);
        res.redirect('/admin/attendance?error=badges_error');
    }
});

// POST /admin/attendance/session/delete/:id - Supprimer une séance
router.post('/attendance/session/delete/:id', isAdmin, (req, res) => {
    const sessionId = req.params.id;
    db.run('DELETE FROM live_attendance WHERE session_id = ?', [sessionId], () => {
        db.run('DELETE FROM attendance_excuses WHERE session_id = ?', [sessionId], () => {
            db.run('DELETE FROM attendance_sessions WHERE id = ?', [sessionId], (err) => {
                if (err) console.error('[Delete Session Error]:', err);
                res.redirect('/admin/attendance?success=deleted');
            });
        });
    });
});

// GET /admin/attendance/session/bulk-delete - Redirection vers la liste
router.get('/attendance/session/bulk-delete', isAdmin, (req, res) => {
    res.redirect('/admin/attendance');
});

// POST /admin/attendance/session/bulk-delete - Supprimer plusieurs séances en une fois
router.post('/attendance/session/bulk-delete', isAdmin, (req, res) => {
    let ids = req.body['ids[]'] || req.body.ids || [];
    if (!Array.isArray(ids)) ids = [ids];
    ids = ids.map(id => parseInt(id, 10)).filter(id => !isNaN(id));

    if (ids.length === 0) {
        return res.redirect('/admin/attendance?error=no_selection');
    }

    const placeholders = ids.map(() => '?').join(',');

    db.run(`DELETE FROM live_attendance WHERE session_id IN (${placeholders})`, ids, (err1) => {
        if (err1) console.error('[Bulk Delete live_attendance Error]:', err1);
        db.run(`DELETE FROM attendance_excuses WHERE session_id IN (${placeholders})`, ids, (err2) => {
            if (err2) console.error('[Bulk Delete attendance_excuses Error]:', err2);
            db.run(`DELETE FROM attendance_sessions WHERE id IN (${placeholders})`, ids, (err3) => {
                if (err3) {
                    console.error('[Bulk Delete attendance_sessions Error]:', err3);
                    return res.redirect('/admin/attendance?error=bulk_delete_failed');
                }
                res.redirect(`/admin/attendance?success=bulk_deleted&count=${ids.length}`);
            });
        });
    });
});

// POST /admin/attendance/excuses/:id/action - Valider / Rejeter un justificatif de parent
router.post('/attendance/excuses/:id/action', isAdmin, (req, res) => {
    const excuseId = req.params.id;
    const { action, admin_reply } = req.body;
    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    db.get('SELECT * FROM attendance_excuses WHERE id = ?', [excuseId], (err, excuse) => {
        if (err || !excuse) return res.redirect('/admin/attendance');

        db.run(
            'UPDATE attendance_excuses SET status = ?, admin_reply = ? WHERE id = ?',
            [newStatus, (admin_reply || '').trim(), excuseId],
            (errU) => {
                if (errU) console.error('[Update Excuse Error]:', errU);

                if (action === 'approve') {
                    if (excuse.session_id && excuse.user_id) {
                        db.run(
                            'UPDATE live_attendance SET status = "excused" WHERE user_id = ? AND session_id = ?',
                            [excuse.user_id, excuse.session_id],
                            (errUpdate) => { if (errUpdate) console.error('[Excuse Approve Update Error]:', errUpdate); }
                        );
                    } else if (excuse.attendance_id) {
                        db.run(
                            'UPDATE live_attendance SET status = "excused" WHERE id = ?',
                            [excuse.attendance_id],
                            (errUpdate) => { if (errUpdate) console.error('[Excuse Approve Update Error]:', errUpdate); }
                        );
                    }

                    db.run(
                        'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                        [
                            excuse.user_id,
                            '✅ تم قبول تبرير الغياب',
                            `تم قبول تبرير الغياب المقدم من طرفكم واعتماده رسمياً في سجل التلميذ.`,
                            'success',
                            '/parent/dashboard'
                        ]
                    );
                    res.redirect('/admin/attendance?success=excuse_approved');
                } else {
                    db.run(
                        'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                        [
                            excuse.user_id,
                            '❌ تم رفض تبرير الغياب',
                            `نعتذر، لم يتم قبول تبرير الغياب المقدم. ملاحظة الإدارة: ${admin_reply || 'يرجى تقديم وثيقة رسمية.'}`,
                            'warning',
                            '/parent/dashboard'
                        ]
                    );
                    res.redirect('/admin/attendance?success=excuse_rejected');
                }
            }
        );
    });
});

// GET /admin/attendance/session/:id/export - Export CSV de la feuille d'appel
router.get('/attendance/session/:id/export', isAdmin, (req, res) => {
    const sessionId = req.params.id;
    db.get('SELECT * FROM attendance_sessions WHERE id = ?', [sessionId], (err, session) => {
        if (!session) return res.redirect('/admin/attendance');

        const query = `
            SELECT u.name, u.email, u.phone, u.parent_phone, u.level,
                   COALESCE(a.status, 'present') as status,
                   a.remark
            FROM users u
            LEFT JOIN live_attendance a ON u.id = a.user_id AND a.session_id = ?
            WHERE u.role = 'student' ${session.level !== 'all' ? 'AND u.level = ?' : ''}
            ORDER BY u.name ASC
        `;
        const params = session.level !== 'all' ? [sessionId, session.level] : [sessionId];

        db.all(query, params, (errRows, rows) => {
            const header = 'اسم التلميذ,الطور,البريد الإلكتروني,هاتف التلميذ,هاتف ولي الأمر,حالة الحضور,ملاحظات\n';
            const csv = (rows || []).map(r => {
                let stArabic = 'حاضر';
                if (r.status === 'absent') stArabic = 'غائب';
                else if (r.status === 'late') stArabic = 'متأخر';
                else if (r.status === 'excused') stArabic = 'مبرر';
                else if (r.status === 'replay') stArabic = 'شاهد التسجيل';

                const lvlName = r.level === '1' ? '1 ثانوي' : (r.level === '2' ? '2 ثانوي' : '3 ثانوي (بكالوريا)');
                return `"${r.name}","${lvlName}","${r.email}","${r.phone || ''}","${r.parent_phone || ''}","${stArabic}","${r.remark || ''}"`;
            }).join('\n');

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename=presence_session_${sessionId}.csv`);
            res.send('\uFEFF' + header + csv);
        });
    });
});

module.exports = router;
