const express = require('express');
const router = express.Router();
const db = require('../models/db');
const attendanceService = require('../services/attendanceService');

// Middleware to check if parent is authenticated in session
function isParent(req, res, next) {
    if (req.session && req.session.parentStudentId) {
        return next();
    }
    res.redirect('/parent/login');
}

// GET /parent/login - Page de connexion parent
router.get('/login', (req, res) => {
    res.render('parent/login', { 
        title: 'بوابة ولي الأمر - تسجيل الدخول',
        csrfToken: res.locals.csrfToken || '',
        error: req.query.error || null 
    });
});

// POST /parent/login - Traitement de la connexion parent (Direct ou via PIN)
router.post('/login', (req, res) => {
    const { phone, email, pin } = req.body;

    const inputVal = (phone || email || '').trim();
    const pinVal = (pin || '').trim();

    if (!inputVal || !pinVal) {
        return res.redirect('/parent/login?error=missing_fields');
    }

    // Extraction et normalisation des variantes de numéros de téléphone (06..., 213..., +213..., etc.)
    const digitsOnly = inputVal.replace(/\D/g, '');
    const phoneVariants = [inputVal];
    if (digitsOnly.length >= 9) {
        const last9 = digitsOnly.slice(-9);
        phoneVariants.push(digitsOnly);
        phoneVariants.push(`0${last9}`);
        phoneVariants.push(`213${last9}`);
        phoneVariants.push(`+213${last9}`);
        phoneVariants.push(last9);
    }

    const placeholders = phoneVariants.map(() => '?').join(', ');
    const query = `
        SELECT * FROM users 
        WHERE (LOWER(email) = LOWER(?) OR phone IN (${placeholders}) OR parent_phone IN (${placeholders}))
        ORDER BY CASE WHEN role = 'student' THEN 0 ELSE 1 END, id ASC
    `;
    const params = [inputVal.toLowerCase(), ...phoneVariants, ...phoneVariants];

    db.all(query, params, (err, users) => {
        if (err) {
            console.error('[Parent Login DB Error]:', err);
            return res.redirect('/parent/login?error=invalid_credentials');
        }

        if (!users || users.length === 0) {
            return res.redirect('/parent/login?error=invalid_credentials');
        }

        // Trouver un profil étudiant correspondant
        const student = users.find(u => u.role === 'student');

        // Permettre à un administrateur déjà connecté en session de prévisualiser le portail parent
        if (!student && req.session && req.session.role === 'admin') {
            db.get('SELECT * FROM users WHERE role = "student" ORDER BY id ASC LIMIT 1', [], (errSt, defaultStudent) => {
                if (!defaultStudent) return res.redirect('/parent/login?error=invalid_credentials');
                req.session.parentStudentId = defaultStudent.id;
                return res.redirect('/parent/dashboard');
            });
            return;
        }

        if (!student) {
            return res.redirect('/parent/login?error=invalid_credentials');
        }

        // Vérification stricte du code PIN parent (aucun code passe-partout)
        const storedPin = student.parent_pin ? student.parent_pin.toString().trim() : null;
        if (!storedPin) {
            return res.redirect('/parent/login?error=invalid_credentials');
        }

        if (pinVal === storedPin) {
            req.session.parentStudentId = student.id;
            return res.redirect('/parent/dashboard');
        }

        return res.redirect('/parent/login?error=invalid_credentials');
    });
});

// GET /parent/dashboard - Tableau de bord suivi parent
router.get('/dashboard', isParent, (req, res) => {
    const studentId = req.session.parentStudentId;

    db.get('SELECT * FROM users WHERE id = ?', [studentId], (err, student) => {
        if (!student) return res.redirect('/parent/login');

        // Fetch subscriptions
        db.all('SELECT * FROM subscriptions WHERE user_id = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [studentId], (err, subs) => {
            // Fetch streak
            db.get('SELECT current_streak FROM user_streaks WHERE user_id = ?', [studentId], (err, streakRow) => {
                // Fetch completed lessons count
                db.get('SELECT COUNT(*) as completedCount FROM lesson_progress WHERE user_id = ?', [studentId], (err, progressRow) => {
                    // Fetch completed quizzes count
                    db.get('SELECT COUNT(*) as quizCount, AVG(score) as avgScore FROM quiz_attempts WHERE user_id = ?', [studentId], (err, quizRow) => {
                        // Fetch enriched attendance statistics
                        attendanceService.getStudentAttendanceStats(studentId, (errAtt, attStats) => {
                            // Fetch parent excuse submissions
                            db.all(
                                `SELECT e.*, s.title as session_title 
                                 FROM attendance_excuses e 
                                 LEFT JOIN attendance_sessions s ON e.session_id = s.id 
                                 WHERE e.user_id = ? 
                                 ORDER BY e.created_at DESC`,
                                [studentId],
                                (errExc, excuses) => {
                                    // Fetch immediate notifications for student/parent
                                    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 8', [studentId], (err, notifs) => {
                                        res.render('parent/dashboard', {
                                            title: 'بوابة ولي الأمر - متابعة الطالب',
                                            student: student,
                                            subscriptions: subs || [],
                                            streak: streakRow ? streakRow.current_streak : 0,
                                            completedLessons: progressRow ? progressRow.completedCount : 0,
                                            quizCount: quizRow ? quizRow.quizCount : 0,
                                            avgScore: quizRow && quizRow.avgScore ? Math.round(quizRow.avgScore) : 0,
                                            attendanceList: (attStats && attStats.records) ? attStats.records : [],
                                            attendanceStats: attStats || { total: 0, attended: 0, absent: 0, late: 0, excused: 0, replay: 0, attendanceRate: 100 },
                                            excuses: excuses || [],
                                            notifications: notifs || [],
                                            csrfToken: res.locals.csrfToken || '',
                                            successMessage: req.query.excuse_sent === '1' ? 'تم إرسال تبرير الغياب بنجاح! سيتم مراجعته من طرف الإدارة.' : null
                                        });
                                    });
                                }
                            );
                        });
                    });
                });
            });
        });
    });
});

// POST /parent/submit-excuse - Envoi d'une justification d'absence par le parent
router.post('/submit-excuse', isParent, (req, res) => {
    const studentId = req.session.parentStudentId;
    const { session_id, attendance_id, reason } = req.body;

    if (!reason || !reason.trim()) {
        return res.redirect('/parent/dashboard?error=empty_reason');
    }

    const sessionIdVal = session_id ? parseInt(session_id) : null;
    const attIdVal = attendance_id ? parseInt(attendance_id) : null;

    db.run(
        `INSERT INTO attendance_excuses (user_id, session_id, attendance_id, reason, status)
         VALUES (?, ?, ?, ?, 'pending')`,
        [studentId, sessionIdVal, attIdVal, reason.trim()],
        (err) => {
            if (err) {
                console.error('[Submit Parent Excuse Error]:', err);
            }
            res.redirect('/parent/dashboard?excuse_sent=1');
        }
    );
});

// GET /parent/logout
router.get('/logout', (req, res) => {
    if (req.session) {
        delete req.session.parentStudentId;
    }
    res.redirect('/parent/login');
});

module.exports = router;
