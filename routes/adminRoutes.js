const express = require('express');
const router = express.Router();
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../models/db');
const quizService = require('../services/quizService');
const adminDashboardService = require('../services/adminDashboardService');
const paymentService = require('../services/paymentService');
const featureToggleService = require('../services/featureToggleService');
const { purge } = require('../middlewares/cache');
// Import des configurations d'upload (Multer) centralisées depuis le middleware
const { upload } = require('../middlewares/uploadMiddleware');

// ==== DASHBOARD PRINCIPAL DE L'ADMINISTRATION ====
router.get(['/', '/dashboard'], async (req, res) => {
    try {
        const data = await adminDashboardService.getDashboardData();
        res.render('admin/dashboard', {
            title: 'لوحة التحكم والقيادة',
            currentPath: '/admin',
            stats: data.stats,
            subDist: data.subDist,
            pendingPayments: data.pendingPayments,
            pendingTeacherPayments: [],
            recentComments: data.recentComments,
            recentUsers: data.recentUsers,
            recentSubs: data.recentSubs
        });
    } catch (err) {
        console.error("Admin Dashboard Error:", err);
        res.status(500).send("Erreur lors du chargement du tableau de bord.");
    }
});

router.get('/api/notifications', async (req, res) => {
    try {
        const data = await adminDashboardService.getAdminNotificationData();
        res.json(data);
    } catch (err) {
        console.error("Notifications API Error:", err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ==== GESTION DES PAGES (PAGE BUILDER) ====
// Sous-routeur modulaire délégué dans routes/adminPageRoutes.js
const adminPageRoutes = require('./adminPageRoutes');
router.use(adminPageRoutes);

const AdminCourseController = require('../controllers/adminCourseController');

// ==== GESTION DES COURS ====

// Afficher la page des cours (Ajout et Liste)
router.get('/courses', AdminCourseController.getCourses);

// Traiter l'ajout d'un cours
router.post('/add-course', AdminCourseController.addCourse);

// Afficher le formulaire pour ajouter une leçon
router.get(['/course/:id/add-lesson', '/courses/:id/lessons/create', '/course/:id/lessons/create', '/courses/:id/add-lesson'], AdminCourseController.getAddLesson);

// Traiter l'ajout de leçon avec Upload ou Lien YouTube/Web
router.post(['/course/:id/add-lesson', '/courses/:id/lessons/create', '/course/:id/lessons/create', '/courses/:id/add-lesson', '/lesson/add'], upload.fields([{ name: 'video', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), AdminCourseController.addLesson);

// Ajouter un chapitre/unité
router.post(['/course/:id/add-chapter', '/chapter/add'], AdminCourseController.addChapter);

// Supprimer un chapitre/unité
router.post(['/course/:id/delete-chapter/:chapterId', '/chapter/delete/:id'], AdminCourseController.deleteChapter);


const AdminStudentController = require('../controllers/adminStudentController');

// ==== GESTION DES ABONNEMENTS ETUDIANTS ====

// Afficher la liste des étudiants
router.get('/students', AdminStudentController.getStudents);

// Traiter l'activation/désactivation d'un abonnement
router.post('/student/:id/subscribe', AdminStudentController.toggleSubscription);

// Ajouter un étudiant manuellement
router.post('/student/add', AdminStudentController.addStudent);

// Supprimer un étudiant
router.post('/student/delete/:id', AdminStudentController.deleteStudent);

// Modifier les informations de l'étudiant
router.post('/student/edit/:id', AdminStudentController.updateStudentInfo);

// ==== GESTION DES PLANS (PRIX DES ABONNEMENTS) ====

// Afficher les plans
router.get('/plans', (req, res) => {
    db.all("SELECT * FROM plans", [], (err, plans) => {
        res.render('admin/plans', { title: 'إدارة الاشتراكات والأسعار', plans: plans || [] });
    });
});

// Ajouter/Modifier un plan (avec niveau de catégorie Silver, Gold, VIP)
router.post('/plans/save', (req, res) => {
    const { level, price, description, duration_days, max_subscribers, tier } = req.body;
    db.run('REPLACE INTO plans (level, price, description, duration_days, max_subscribers, tier) VALUES (?, ?, ?, ?, ?, ?)', 
        [level, price, description, duration_days || 30, max_subscribers || 9999, tier || 'gold'], (err) => {
            if (err) console.error(err);
            res.redirect('/admin/plans');
    });
});

// ==================== GESTION DES ABONNEMENTS ====================

// Export memberships to CSV
router.get('/memberships/export', (req, res) => {
    db.all(`SELECT s.*, u.name as user_name, u.email as user_email, u.phone as user_phone
            FROM subscriptions s JOIN users u ON s.user_id = u.id ORDER BY s.expires_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).send(err.message);
        const header = 'الاسم,البريد الإلكتروني,الهاتف,المستوى,تاريخ البدء,تاريخ الانتهاء,الحالة,المبلغ المدفوع\n';
        const csv = (rows || []).map(r => {
            const status = r.frozen_at ? 'مجمد' : (r.status === 'cancelled' ? 'ملغي' : (r.expires_at && new Date(r.expires_at) <= new Date() ? 'منتهي' : 'نشط'));
            return `"${r.user_name}","${r.user_email}","${r.user_phone || ''}","المستوى ${r.level}","${r.start_date || ''}","${r.expires_at || ''}","${status}","${r.price_paid || 0}"`;
        }).join('\n');
        // BOM for UTF-8 Excel compatibility
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=memberships_export.csv');
        res.send('\uFEFF' + header + csv);
    });
});

// Rediriger la route /admin/memberships vers /admin/students pour éviter tout conflit
router.get('/memberships', (req, res) => {
    res.redirect('/admin/students');
});


router.post('/memberships/cancel', (req, res) => {
    const { user_id, level } = req.body;
    if (!user_id || !level) return res.redirect('/admin/memberships');
    db.run('UPDATE subscriptions SET status = "cancelled" WHERE user_id = ? AND level = ?', [user_id, level], (err) => {
        db.run('INSERT INTO subscription_history (user_id, level, action, amount) VALUES (?,?,"cancelled",0)', [user_id, level]);
        res.redirect('/admin/memberships');
    });
});

router.post('/memberships/freeze', (req, res) => {
    const { user_id, level } = req.body;
    if (!user_id || !level) return res.redirect('/admin/memberships');
    db.get('SELECT frozen_at, expires_at FROM subscriptions WHERE user_id = ? AND level = ?', [user_id, level], (err, row) => {
        if (!row) return res.redirect('/admin/memberships');
        if (row.frozen_at) {
            // Dégeler: recalculer expires_at en ajoutant les jours gelés
            const frozenSince = new Date(row.frozen_at);
            const now = new Date();
            const frozenMs = now.getTime() - frozenSince.getTime();
            const currentExpiry = row.expires_at ? new Date(row.expires_at) : now;
            const newExpiry = new Date(currentExpiry.getTime() + frozenMs);
            db.run('UPDATE subscriptions SET frozen_at = NULL, expires_at = ? WHERE user_id = ? AND level = ?', [newExpiry.toISOString(), user_id, level], () => {
                db.run('INSERT INTO subscription_history (user_id, level, action, amount) VALUES (?,?,"unfrozen",0)', [user_id, level]);
                res.redirect('/admin/memberships');
            });
        } else {
            // Geler
            db.run('UPDATE subscriptions SET frozen_at = ? WHERE user_id = ? AND level = ?', [new Date().toISOString(), user_id, level], () => {
                db.run('INSERT INTO subscription_history (user_id, level, action, amount) VALUES (?,?,"frozen",0)', [user_id, level]);
                res.redirect('/admin/memberships');
            });
        }
    });
});

// ==================== GESTION DES COUPONS ====================

// Afficher les coupons
router.get('/coupons', (req, res) => {
    db.all(`SELECT c.*, (SELECT COUNT(*) FROM coupon_logs cl WHERE cl.coupon_id = c.id) as real_used_count FROM coupons c`, [], (err, coupons) => {
        if (err) return res.status(500).send(err.message);
        res.render('admin/coupons', { title: 'إدارة كودات التخفيض', coupons: coupons || [] });
    });
});

// Ajouter un coupon
router.post('/coupons/add', (req, res) => {
    const { code, discount_type, discount_value, max_uses, expires_at, applicable_levels } = req.body;
    const maxUses = parseInt(max_uses) || 0;
    const levels = applicable_levels || 'all';
    db.run(
        `INSERT INTO coupons (code, discount_type, discount_value, max_uses, expires_at, applicable_levels) VALUES (?,?,?,?,?,?)`,
        [code.trim().toUpperCase(), discount_type, discount_value, maxUses, expires_at || null, levels],
        (err) => {
            if (err) console.error(err);
            res.redirect('/admin/coupons');
        }
    );
});

// Activer/Désactiver un coupon
router.post('/coupons/toggle/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT status FROM coupons WHERE id = ?', [id], (err, row) => {
        if (err || !row) return res.redirect('/admin/coupons');
        const newStatus = row.status === 'active' ? 'inactive' : 'active';
        db.run('UPDATE coupons SET status = ? WHERE id = ?', [newStatus, id], (errU) => {
            if (errU) console.error(errU);
            res.redirect('/admin/coupons');
        });
    });
});

// Supprimer un coupon
router.post('/coupons/delete/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM coupons WHERE id = ?', [id], (err) => {
        if (err) console.error(err);
        res.redirect('/admin/coupons');
    });
});

router.get('/coupons/:id/users', (req, res) => {
    db.all(`SELECT u.name, u.email, cl.used_at FROM coupon_logs cl JOIN users u ON cl.user_id = u.id WHERE cl.coupon_id = ? ORDER BY cl.used_at DESC`, [req.params.id], (err, rows) => {
        res.json({ users: rows || [] });
    });
});


const AdminPaymentController = require('../controllers/adminPaymentController');

// ==== GESTION DES PAIEMENTS ====

// Afficher les preuves de paiement
router.get('/payments', AdminPaymentController.getPayments);

// Traiter une preuve de paiement
router.post('/payments/action', AdminPaymentController.handlePaymentAction);

// ==== GESTION DES GROUPES ETUDIANTS ====

router.post('/groups', AdminStudentController.addGroup);

router.post('/groups/delete/:id', (req, res) => {
    const groupId = req.params.id;
    db.run("DELETE FROM student_groups WHERE id = ?", [groupId], (err) => {
        if (err) console.error(err);
        // Retirer les étudiants de ce groupe
        db.run("UPDATE users SET group_id = NULL WHERE group_id = ?", [groupId], () => {
            res.redirect('/admin/students?success=group_deleted');
        });
    });
});

router.post('/student/:id/group', (req, res) => {
    const userId = req.params.id;
    const { group_id } = req.body;
    db.run("UPDATE users SET group_id = ? WHERE id = ?", [group_id || null, userId], (err) => {
        if (err) {
            console.error(err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});


// Supprimer une preuve de paiement
router.post('/payments/delete/:id', async (req, res) => {
    try {
        await paymentService.deletePayment(req.params.id);
        res.redirect('/admin/payments');
    } catch (error) {
        console.error(error);
        res.redirect('/admin/payments');
    }
});
                



// ==== GESTION DES QUIZZES (QCM) ====

// Afficher la page des quizzes pour une leçon
router.get('/lesson/:id/quizzes', async (req, res) => {
    try {
        const lessonId = req.params.id;
        const data = await quizService.getLessonWithQuizzes(lessonId);
        if (!data) return res.redirect('/admin/courses');
        
        res.render('admin/quizzes', { 
            title: 'إدارة اختبار الدرس - ' + data.lesson.title, 
            lesson: data.lesson,
            quizzes: data.quizzes
        });
    } catch (error) {
        console.error(error);
        res.redirect('/admin/courses');
    }
});

// Ajouter une question de quiz
router.post('/lesson/:id/quizzes/add', async (req, res) => {
    try {
        const lessonId = req.params.id;
        await quizService.addQuizQuestion(lessonId, req.body);
        res.redirect(`/admin/lesson/${lessonId}/quizzes`);
    } catch (error) {
        console.error(error);
        res.redirect('back');
    }
});

// Supprimer une question de quiz
router.post('/quizzes/delete/:id', async (req, res) => {
    try {
        await quizService.deleteQuizQuestion(req.params.id);
        res.redirect(`/admin/lesson/${req.body.lesson_id}/quizzes`);
    } catch (error) {
        console.error(error);
        res.redirect('back');
    }
});


// ==== GESTION DES QUESTIONS ET DISCUSSIONS ÉTUDIANTS ====

// Afficher la page de gestion des questions et commentaires étudiants
router.get('/comments', (req, res) => {
    try {
        const { level, course_id, lesson_id, search } = req.query;
        
        let query = `
            SELECT 
                c.id, 
                c.lesson_id, 
                c.user_id, 
                c.content, 
                c.created_at,
                u.name as user_name, 
                u.email as user_email, 
                u.role as user_role, 
                u.level as user_level,
                u.phone as user_phone,
                l.title as lesson_title,
                co.id as course_id, 
                co.title as course_title, 
                co.level as course_level
            FROM comments c
            JOIN users u ON c.user_id = u.id
            JOIN lessons l ON c.lesson_id = l.id
            JOIN courses co ON l.course_id = co.id
            WHERE 1=1
        `;
        const params = [];

        if (level && level !== 'all') {
            query += ` AND co.level = ?`;
            params.push(level);
        }

        if (course_id && course_id !== 'all') {
            query += ` AND co.id = ?`;
            params.push(course_id);
        }

        if (lesson_id) {
            query += ` AND l.id = ?`;
            params.push(lesson_id);
        }

        if (search && search.trim()) {
            query += ` AND (u.name LIKE ? OR c.content LIKE ? OR l.title LIKE ?)`;
            params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
        }

        query += ` ORDER BY c.created_at DESC`;

        db.all(query, params, (err, comments) => {
            if (err) {
                console.error("Admin Comments Error:", err);
                return res.status(500).send("Erreur lors de la récupération des questions.");
            }

            db.all("SELECT id, title, level FROM courses ORDER BY level, id", [], (err2, courses) => {
                const totalQuestions = comments ? comments.length : 0;
                const studentQuestions = comments ? comments.filter(c => c.user_role !== 'admin').length : 0;
                const teacherReplies = comments ? comments.filter(c => c.user_role === 'admin').length : 0;

                res.render('admin/comments', {
                    title: 'أسئلة واستفسارات الطلاب',
                    currentPath: '/admin/comments',
                    comments: comments || [],
                    courses: courses || [],
                    filters: { level: level || 'all', course_id: course_id || 'all', search: search || '' },
                    stats: {
                        total: totalQuestions,
                        studentQuestions,
                        teacherReplies
                    },
                    csrfToken: typeof res.locals.csrfToken !== 'undefined' ? res.locals.csrfToken : ''
                });
            });
        });
    } catch (e) {
        console.error("Admin Comments Route Error:", e);
        res.status(500).send("Erreur serveur.");
    }
});

// Répondre directement à un élève en tant qu'enseignant / admin
router.post('/comments/reply', (req, res) => {
    const { lesson_id, content, redirect_url, student_id } = req.body;
    const adminUserId = req.session ? req.session.userId : null;
    
    if (!adminUserId) {
        return res.redirect('/login');
    }

    if (!content || !content.trim()) {
        return res.redirect('/admin/comments?error=empty_content');
    }

    const trimmedContent = content.trim();

    db.run(
        'INSERT INTO comments (lesson_id, user_id, content) VALUES (?, ?, ?)',
        [lesson_id, adminUserId, trimmedContent],
        (err) => {
            if (err) {
                console.error("Erreur insertion réponse admin:", err);
                return res.redirect('/admin/comments?error=db_error');
            }

            // Récupérer le titre de la leçon et du cours pour envoyer une notification à l'élève
            db.get('SELECT l.id, l.title, l.course_id FROM lessons l WHERE l.id = ?', [lesson_id], (errL, lesson) => {
                if (lesson) {
                    const snippet = trimmedContent.length > 60 ? trimmedContent.substring(0, 60) + '...' : trimmedContent;
                    const notifTitle = 'رد جديد من الأستاذ 👨‍🏫';
                    const notifMsg = `قام الأستاذ بالرد على استفسارك في درس "${lesson.title}": "${snippet}"`;
                    const notifLink = `/student/course/${lesson.course_id}?open_comments=${lesson.id}#comments-collapse-${lesson.id}`;

                    if (student_id) {
                        db.run(
                            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                            [student_id, notifTitle, notifMsg, 'success', notifLink],
                            (errN) => { if (errN) console.error("Notification insert error:", errN); }
                        );
                    } else {
                        db.all(
                            'SELECT DISTINCT user_id FROM comments WHERE lesson_id = ? AND user_id != ?',
                            [lesson_id, adminUserId],
                            (errU, usersToNotify) => {
                                if (usersToNotify && usersToNotify.length > 0) {
                                    usersToNotify.forEach(u => {
                                        db.run(
                                            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                                            [u.user_id, notifTitle, notifMsg, 'success', notifLink],
                                            (errN) => { if (errN) console.error("Notification insert error:", errN); }
                                        );
                                    });
                                }
                            }
                        );
                    }
                }
            });

            const safeRedirect = (redirect_url && (redirect_url.startsWith('/admin') || redirect_url.startsWith('/student'))) ? redirect_url : '/admin/comments';
            res.redirect(`${safeRedirect}?success=replied#lesson-${lesson_id}`);
        }
    );
});

// Supprimer un commentaire étudiant (Modération)
router.post('/comments/delete/:id', (req, res) => {
    const commentId = req.params.id;
    const { redirect_url } = req.body;
    
    db.run('DELETE FROM comments WHERE id = ?', [commentId], (err) => {
        if (err) console.error(err);
        // ✅ Valider redirect_url pour éviter l'Open Redirect
        const safeRedirect = (redirect_url && (redirect_url.startsWith('/admin') || redirect_url.startsWith('/student'))) ? redirect_url : '/admin/comments';
        res.redirect(`${safeRedirect}${safeRedirect.includes('?') ? '&' : '?'}success=deleted`);
    });
});

// Modifier le mot de passe d'un étudiant manuellement par l'admin
router.post('/student/change-password/:id', (req, res) => {
    const studentId = req.params.id;
    const { new_password } = req.body;
    
    if (!new_password || new_password.trim() === '') {
        return res.redirect('/admin/students?error=missing_password');
    }
    
    bcrypt.hash(new_password, 10, (err, hash) => {
        if (err) return res.redirect('/admin/students?error=server_error');
        
        db.run('UPDATE users SET password = ? WHERE id = ?', [hash, studentId], (err) => {
            if (err) return res.redirect('/admin/students?error=server_error');
            res.redirect('/admin/students?success=password_changed');
        });
    });
});

// Modifier un cours
router.post('/course/edit/:id', (req, res) => {
    const courseId = req.params.id;
    const { title, description, level } = req.body;
    
    db.run(
        'UPDATE courses SET title = ?, description = ?, level = ? WHERE id = ?',
        [title, description, level, courseId],
        (err) => {
            if (err) console.error(err);
            res.redirect('/admin/courses');
        }
    );
});

// Supprimer un cours (avec suppression en cascade propre et suppression des fichiers physiques)
router.post('/course/delete/:id', async (req, res) => {
    const courseId = req.params.id;
    const fs = require('fs');
    
    try {
        // 1. Récupérer toutes les leçons associées à ce cours
        const lessons = await new Promise((resolve) => {
            db.all('SELECT id, video_url, pdf_url FROM lessons WHERE course_id = ?', [courseId], (err, rows) => {
                resolve(rows || []);
            });
        });

        // 2. Pour chaque leçon, supprimer les fichiers physiques et les données associées
        for (const lesson of lessons) {
            const lessonId = lesson.id;
            if (lesson.video_url && lesson.video_url.startsWith('/uploads/')) {
                const videoPath = path.join(__dirname, '../public', lesson.video_url);
                try { fs.unlinkSync(videoPath); } catch (_err) { /* ignore missing file */ }
            }
            if (lesson.pdf_url && lesson.pdf_url.startsWith('/uploads/')) {
                const pdfPath = path.join(__dirname, '../public', lesson.pdf_url);
                try { fs.unlinkSync(pdfPath); } catch (_err) { /* ignore missing file */ }
            }

            await new Promise((r) => db.run('DELETE FROM quizzes WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('DELETE FROM quiz_attempts WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('DELETE FROM lesson_progress WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('DELETE FROM comments WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('DELETE FROM lesson_notes WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('DELETE FROM flashcards WHERE lesson_id = ?', [lessonId], () => r()));
            await new Promise((r) => db.run('UPDATE assignments SET lesson_id = NULL WHERE lesson_id = ?', [lessonId], () => r()));
        }

        // 3. Supprimer toutes les leçons du cours
        await new Promise((r) => db.run('DELETE FROM lessons WHERE course_id = ?', [courseId], () => r()));

        // 4. Supprimer tous les chapitres du cours
        await new Promise((r) => db.run('DELETE FROM chapters WHERE course_id = ?', [courseId], () => r()));

        // 5. Supprimer le cours
        await new Promise((resolve, reject) => {
            db.run('DELETE FROM courses WHERE id = ?', [courseId], (err) => {
                if (err) return reject(err);
                resolve();
            });
        });

        // 6. Purger le cache LiteSpeed
        purge(['/level/', '/']);
        res.redirect('/admin/courses');
    } catch (err) {
        console.error('[Delete Course Error]:', err);
        res.redirect('/admin/courses');
    }
});

// Supprimer une leçon (avec nettoyage des fichiers uploadés et suppression en cascade)
router.post('/lesson/delete/:id', async (req, res) => {
    const lessonId = req.params.id;
    const { course_id } = req.body;
    const fs = require('fs');
    
    try {
        const lesson = await new Promise((resolve) => {
            db.get('SELECT * FROM lessons WHERE id = ?', [lessonId], (err, row) => {
                resolve(row);
            });
        });

        if (lesson) {
            if (lesson.video_url && lesson.video_url.startsWith('/uploads/')) {
                const videoPath = path.join(__dirname, '../public', lesson.video_url);
                try { fs.unlinkSync(videoPath); } catch (_err) { /* ignore missing file */ }
            }
            if (lesson.pdf_url && lesson.pdf_url.startsWith('/uploads/')) {
                const pdfPath = path.join(__dirname, '../public', lesson.pdf_url);
                try { fs.unlinkSync(pdfPath); } catch (_err) { /* ignore missing file */ }
            }
        }

        await new Promise((r) => db.run('DELETE FROM quizzes WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('DELETE FROM quiz_attempts WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('DELETE FROM lesson_progress WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('DELETE FROM comments WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('DELETE FROM lesson_notes WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('DELETE FROM flashcards WHERE lesson_id = ?', [lessonId], () => r()));
        await new Promise((r) => db.run('UPDATE assignments SET lesson_id = NULL WHERE lesson_id = ?', [lessonId], () => r()));
        
        await new Promise((resolve, reject) => {
            db.run('DELETE FROM lessons WHERE id = ?', [lessonId], (err) => {
                if (err) return reject(err);
                resolve();
            });
        });

        purge(['/level/', '/']);
        const cId = course_id || (lesson ? lesson.course_id : null);
        if (cId) res.redirect(`/admin/course/${cId}/add-lesson`);
        else res.redirect('/admin/courses');
    } catch (err) {
        console.error('[Delete Lesson Error]:', err);
        res.redirect('/admin/courses');
    }
});

// ==== GESTION DES ANNONCES ====
router.get('/announcements', (req, res) => {
    // Delete announcements older than 7 days
    db.run("DELETE FROM announcements WHERE created_at < NOW() - INTERVAL 7 DAY", () => {
        db.all('SELECT * FROM announcements ORDER BY created_at DESC', [], (err, announcements) => {
            res.render('admin/announcements', {
                title: 'إدارة الإعلانات',
                announcements: announcements || []
            });
        });
    });
});

router.post('/announcements', (req, res) => {
    const { title, content, level } = req.body;
    db.run('INSERT INTO announcements (title, content, level) VALUES (?, ?, ?)', 
        [title, content, level || null], (err) => {
            res.redirect('/admin/announcements');
        });
});

router.post('/announcement/delete/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM announcements WHERE id = ?', [id], (err) => {
        res.redirect('/admin/announcements');
    });
});

// ==== GESTION DES DIRECTS (LIVES) ====
// API: Liste des directs actifs ou programmés pour le tableau blanc
router.get(['/api/lives/active', '/lives/active'], async (req, res) => {
    try {
        const rows = await db.allAsync(
            "SELECT id, title, level, live_url, scheduled_at, is_active FROM live_classes ORDER BY id DESC LIMIT 30"
        );
        res.json({ success: true, lives: rows || [] });
    } catch (err) {
        console.error('Error fetching active lives for whiteboard:', err);
        res.status(500).json({ success: false, error: err.message, lives: [] });
    }
});

router.get('/lives', (req, res) => {
    // Supprimer automatiquement les بثوث التي فات موعدها بأكثر من 24 ساعة
    db.run("DELETE FROM live_classes WHERE scheduled_at < NOW() - INTERVAL 24 HOUR OR scheduled_at + INTERVAL 24 HOUR < NOW()", () => {
        db.all('SELECT * FROM live_classes ORDER BY scheduled_at DESC', [], (err, lives) => {
            db.get("SELECT value FROM settings WHERE `key` = 'google_meet_default_url'", [], (errSet, defaultMeetRow) => {
                const defaultGoogleMeet = defaultMeetRow ? defaultMeetRow.value : '';
                res.render('admin/lives', {
                    title: 'إدارة البث المباشر',
                    lives: lives || [],
                    defaultGoogleMeet: defaultGoogleMeet
                });
            });
        });
    });
});

router.post('/lives/default-meet', (req, res) => {
    let url = (req.body.default_google_meet || '').trim();
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }
    db.run("REPLACE INTO settings (`key`, value) VALUES ('google_meet_default_url', ?)", [url], (err) => {
        if (err) console.error(err);
        res.redirect('/admin/lives');
    });
});

router.post('/lives', (req, res) => {
    let { title, description, level, live_url, google_meet_url, save_as_default, meeting_id, meeting_passcode, scheduled_at, live_type } = req.body;
    
    function saveLiveClass(resolvedUrl) {
        db.run('INSERT INTO live_classes (title, description, level, live_url, meeting_id, meeting_passcode, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, description, level, resolvedUrl, meeting_id || null, meeting_passcode || null, scheduled_at], (err) => {
                if (err) console.error(err);
                res.redirect('/admin/lives');
            });
    }

    if (live_type === 'interactive') {
        const liveSlug = 'live-lvl' + (level || 'all') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
        meeting_id = liveSlug;
        live_url = `/live/whiteboard/${liveSlug}`;
        saveLiveClass(live_url);
        return;
    } else if (live_type === 'google_meet') {
        live_url = (google_meet_url || live_url || '').trim();
        if (!live_url) {
            // Fallback to saved permanent Google Meet URL
            db.get("SELECT value FROM settings WHERE `key` = 'google_meet_default_url'", [], (errSet, defaultMeetRow) => {
                const fallbackUrl = (defaultMeetRow && defaultMeetRow.value) ? defaultMeetRow.value : '';
                saveLiveClass(fallbackUrl);
            });
            return;
        } else {
            if (!live_url.startsWith('http://') && !live_url.startsWith('https://')) {
                live_url = 'https://' + live_url;
            }
            if (save_as_default === '1') {
                db.run("REPLACE INTO settings (`key`, value) VALUES ('google_meet_default_url', ?)", [live_url]);
            }
            saveLiveClass(live_url);
            return;
        }
    } else if (live_type === 'jitsi' || (!live_url || !live_url.trim())) {
        // Direct American Jitsi Meet URL (meet.jit.si)
        const cleanSlug = 'maths-boulakroune-lvl' + (level || 'all') + '-' + Math.random().toString(36).substring(2, 9);
        meeting_id = cleanSlug;
        live_url = `https://meet.jit.si/${cleanSlug}`;
        saveLiveClass(live_url);
        return;
    } else {
        saveLiveClass(live_url);
        return;
    }
});

router.post('/live/delete/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM live_classes WHERE id = ?', [id], (err) => {
        res.redirect('/admin/lives');
    });
});

router.post('/live/edit/:id', (req, res) => {
    const id = req.params.id;
    let { title, description, level, live_url, google_meet_url, meeting_id, meeting_passcode, scheduled_at, live_type } = req.body;
    
    if (live_type === 'interactive' && (!live_url || !live_url.trim() || !live_url.includes('whiteboard'))) {
        const liveSlug = meeting_id || ('live-lvl' + (level || 'all') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6));
        meeting_id = liveSlug;
        live_url = `/live/whiteboard/${liveSlug}`;
    } else if (live_type === 'google_meet' && (google_meet_url || live_url)) {
        live_url = (google_meet_url || live_url).trim();
        if (live_url && !live_url.startsWith('http://') && !live_url.startsWith('https://')) {
            live_url = 'https://' + live_url;
        }
    } else if (live_type === 'jitsi' && (!live_url || !live_url.trim())) {
        const cleanSlug = 'maths-boulakroune-lvl' + (level || 'all') + '-' + Math.random().toString(36).substring(2, 9);
        meeting_id = cleanSlug;
        live_url = `https://meet.jit.si/${cleanSlug}`;
    }

    // Convert any legacy framatalk.org or /live-room/ slug to meet.jit.si
    if (live_url && live_url.includes('framatalk.org/')) {
        live_url = live_url.replace('https://framatalk.org/', 'https://meet.jit.si/').replace('http://framatalk.org/', 'https://meet.jit.si/');
    }
    if (live_url && live_url.includes('/live-room/')) {
        const parts = live_url.split('/live-room/');
        if (parts[1]) {
            live_url = `https://meet.jit.si/${parts[1]}`;
        }
    }

    db.run(
        'UPDATE live_classes SET title = ?, description = ?, level = ?, live_url = ?, meeting_id = ?, meeting_passcode = ?, scheduled_at = ? WHERE id = ?',
        [title, description, level, live_url, meeting_id || null, meeting_passcode || null, scheduled_at, id],
        (err) => {
            if (err) console.error(err);
            res.redirect('/admin/lives');
        }
    );
});

// Afficher la page d'إعدادات SEO
router.get('/seo', (req, res) => {
    db.all("SELECT * FROM settings WHERE `key` LIKE 'site_%' OR `key` LIKE 'og_%' OR `key` LIKE 'google_%'", [], (err, rows) => {
        const seoSettings = {};
        if (rows) {
            rows.forEach(r => { seoSettings[r.key] = r.value; });
        }
        res.render('admin/seo', {
            title: 'إعدادات SEO',
            seoSettings: seoSettings,
            success: req.query.success ? 'تم حفظ إعدادات SEO بنجاح!' : null,
            error: req.query.error ? 'حدث خطأ أثناء حفظ إعدادات SEO!' : null
        });
    });
});

// Enregistrer les paramètres SEO
router.post('/seo', (req, res) => {
    const keys = ['site_title', 'site_description', 'site_keywords', 'og_title', 'og_description', 'google_analytics_id', 'google_site_verification'];
    let completed = 0;
    let hasError = false;

    keys.forEach(k => {
        const val = req.body[k] || '';
        db.run(
            'REPLACE INTO settings (`key`, value) VALUES (?, ?)',
            [k, val],
            (err) => {
                if (err) {
                    console.error(`Error saving SEO key ${k}:`, err);
                    hasError = true;
                }
                completed++;
                if (completed === keys.length) {
                    if (hasError) {
                        res.redirect('/admin/seo?error=1');
                    } else {
                        res.redirect('/admin/seo?success=1');
                    }
                }
            }
        );
    });
});

// Afficher la page الإعدادات العامة والنسخ الاحتياطي
router.get('/settings', (req, res) => {
    db.all("SELECT * FROM settings", [], (err, rows) => {
        const settingsObj = {};
        if (rows) {
            rows.forEach(r => { settingsObj[r.key] = r.value; });
        }
        featureToggleService.getFeaturesState((errFeat, featuresState) => {
            res.render('admin/settings', {
                title: 'الإعدادات والنسخ الاحتياطي',
                settingsObj: settingsObj,
                featureDefinitions: featureToggleService.getFeatureDefinitions(),
                featuresState: featuresState || {},
                success: req.query.success === '1' ? 'تم حفظ الإعدادات بنجاح!' :
                         (req.query.success === 'pwd' ? 'تم تغيير كلمة المرور بنجاح!' :
                         (req.query.success === 'cache' ? 'تم تفريغ الكاش بنجاح!' :
                         (req.query.success === 'restore_db' ? 'تم استرجاع النسخة الاحتياطية لقاعدة البيانات بالكامل بنجاح! 🚀' :
                         (req.query.success === 'import_students' ? 'تم استيراد واسترجاع حسابات الطلاب والاشتراكات بنجاح! 🎓' :
                         (req.query.success === 'import_payments' ? 'تم استيراد سجل إثباتات الدفع بنجاح! 💳' : null))))),
                error: req.query.error === 'pwd' ? 'كلمة المرور الحالية غير صحيحة!' :
                       (req.query.error === 'no_file' ? 'يرجى اختيار ملف مرفق للاسترجاع!' :
                       (req.query.error === 'invalid_backup_format' ? 'صيغة ملف النسخة الاحتياطية غير صالحة!' :
                       (req.query.error === 'restore_failed' ? 'فشل عملية استرجاع قاعدة البيانات!' :
                       (req.query.error === 'import_failed' ? 'حدث خطأ أثناء استيراد البيانات من الملف!' : null))))
            });
        });
    });
});

// POST /admin/settings/toggle-feature — Interrupteur AJAX pour activer/désactiver une fonctionnalité
router.post('/settings/toggle-feature', (req, res) => {
    const { feature_key, enabled } = req.body;
    if (!feature_key) {
        return res.status(400).json({ success: false, error: 'missing_feature_key' });
    }
    const isEnabled = enabled === true || enabled === 'true' || enabled === '1' || enabled === 1;
    featureToggleService.setFeatureState(feature_key, isEnabled, (err) => {
        if (err) {
            console.error('Error toggling feature:', err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, feature_key, enabled: isEnabled });
    });
});

// Enregistrer les paramètres généraux
router.post('/settings', (req, res) => {
    let { platform_name, contact_email, contact_phone, ccp_name, ccp_account, ccp_number, ccp_key, baridimob_rip, google_meet_default_url } = req.body;
    
    // Auto-détection et synchronisation intelligente de ccp_number, ccp_key et ccp_account
    if (ccp_account && (!ccp_number || !ccp_key)) {
        const numMatch = ccp_account.match(/(\d{6,14})/);
        const keyMatch = ccp_account.match(/clé\s*:?\s*(\d{1,3})/i) || ccp_account.match(/(?:^|\s)(\d{1,3})(?:\s|$)/);
        if (numMatch && !ccp_number) ccp_number = numMatch[1];
        if (keyMatch && !ccp_key) ccp_key = keyMatch[1];
    }
    if (ccp_number && ccp_key && !ccp_account) {
        ccp_account = `${ccp_number} Clé ${ccp_key}`;
    }

    const payload = {
        platform_name: platform_name || '',
        contact_email: contact_email || '',
        contact_phone: contact_phone || '',
        ccp_name: ccp_name || '',
        ccp_account: ccp_account || '',
        ccp_number: ccp_number || '',
        ccp_key: ccp_key || '',
        baridimob_rip: baridimob_rip || '',
        google_meet_default_url: google_meet_default_url || ''
    };

    const keys = Object.keys(payload);
    let completed = 0;
    let hasError = false;

    keys.forEach(k => {
        const val = payload[k];
        db.run(
            'REPLACE INTO settings (`key`, value) VALUES (?, ?)',
            [k, val],
            (err) => {
                if (err) {
                    console.error(`Error saving setting ${k}:`, err);
                    hasError = true;
                }
                completed++;
                if (completed === keys.length) {
                    if (hasError) {
                        res.redirect('/admin/settings?error=save');
                    } else {
                        res.redirect('/admin/settings?success=1');
                    }
                }
            }
        );
    });
});

// Changer le mot de passe Admin
router.post('/settings/change-password', async (req, res) => {
    const { current_password, new_password } = req.body;
    // ✅ FIX #3: Utiliser req.session.userId (pas req.session.user qui est toujours undefined)
    const userId = req.session.userId;
    
    if (!userId) return res.redirect('/login');

    if (!new_password || new_password.length < 8) {
        return res.redirect('/admin/settings?error=pwd');
    }
    
    db.get('SELECT * FROM users WHERE id = ?', [userId], async (err, user) => {
        if (!user) return res.redirect('/admin/settings?error=pwd');
        
        // ✅ FIX #19: Utiliser await bcrypt.compare (async) au lieu de compareSync (bloque le thread)
        const match = await bcrypt.compare(current_password, user.password);
        if (!match) {
            return res.redirect('/admin/settings?error=pwd');
        }
        
        const newHash = await bcrypt.hash(new_password, 10);
        db.run('UPDATE users SET password = ? WHERE id = ?', [newHash, userId], (err) => {
            if (err) { console.error(err); return res.redirect('/admin/settings?error=pwd'); }
            res.redirect('/admin/settings?success=pwd');
        });
    });
});

// ==================== BACKUP & EXPORT CENTER (DELEGATED) ====================
const adminDataRoutes = require('./adminDataRoutes');
router.use(adminDataRoutes);

// Purger le cache
router.post('/settings/purge-cache', (req, res) => {
    purge('*');
    res.redirect('/admin/settings?success=cache');
});

// ==== LMS AVANCÉ : ÉDITION, RÉORDONNANCEMENT, PREVIEW, STATISTIQUES ====

// Modifier une leçon existante (titre, chapitre, remplacement vidéo/PDF)
router.post('/lesson/edit/:id', upload.fields([{ name: 'video', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), (req, res) => {
    const lessonId = req.params.id;
    const { title, chapter_id, course_id, video_url_link, pdf_url_link } = req.body;
    const fs = require('fs');
    const chId = chapter_id ? parseInt(chapter_id) : null;

    db.get('SELECT * FROM lessons WHERE id = ?', [lessonId], (err, lesson) => {
        if (!lesson) return res.redirect('/admin/courses');

        let videoUrl = (video_url_link && video_url_link.trim() !== '') ? video_url_link.trim() : lesson.video_url;
        let pdfUrl = (pdf_url_link && pdf_url_link.trim() !== '') 
            ? (pdf_url_link.trim().includes('drive.google.com/file/d/') ? pdf_url_link.trim().replace(/\/view.*$/, '/preview') : pdf_url_link.trim()) 
            : lesson.pdf_url;


        // Si une nouvelle vidéo est uploadée, remplacer
        if (req.files && req.files['video']) {
            if (lesson.video_url && lesson.video_url.startsWith('/uploads/')) {
                const oldVideoPath = path.join(__dirname, '../public', lesson.video_url);
                fs.unlink(oldVideoPath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting old video:', err);
                });
            }
            videoUrl = '/uploads/videos/' + req.files['video'][0].filename;
        }


        // Si un nouveau PDF est uploadé, supprimer l'ancien
        if (req.files && req.files['pdf']) {
            if (lesson.pdf_url && lesson.pdf_url.startsWith('/uploads/')) {
                const oldPdfPath = path.join(__dirname, '../public', lesson.pdf_url);
                fs.unlink(oldPdfPath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting old PDF:', err);
                });
            }
            pdfUrl = '/uploads/pdfs/' + req.files['pdf'][0].filename;
        }

        let simulationUrl = (req.body.simulation_url && req.body.simulation_url.trim() !== '') ? req.body.simulation_url.trim() : null;

        db.run(
            'UPDATE lessons SET title = ?, chapter_id = ?, video_url = ?, pdf_url = ?, simulation_url = ? WHERE id = ?',
            [title, chId, videoUrl, pdfUrl, simulationUrl, lessonId],
            (err) => {
                if (err) console.error(err);
                res.redirect(`/admin/course/${course_id || lesson.course_id}/add-lesson`);
            }
        );
    });
});

// Modifier le titre d'un chapitre
router.post('/chapter/edit/:id', (req, res) => {
    const chapterId = req.params.id;
    const { title, course_id } = req.body;

    db.run('UPDATE chapters SET title = ? WHERE id = ?', [title, chapterId], (err) => {
        if (err) console.error(err);
        res.redirect(`/admin/course/${course_id}/add-lesson`);
    });
});

// Réordonnancer les leçons d'un cours (API JSON — appelé par SortableJS)
router.post('/course/:id/reorder-lessons', (req, res) => {
    const { order } = req.body; // Array of { id, order_index }
    if (!order || !Array.isArray(order)) return res.status(400).json({ success: false, error: 'Invalid order data' });

    let completed = 0;
    const total = order.length;

    if (total === 0) return res.json({ success: true });

    order.forEach(item => {
        db.run('UPDATE lessons SET order_index = ?, chapter_id = ? WHERE id = ?',
            [item.order_index, item.chapter_id || null, item.id],
            (err) => {
                if (err) console.error(err);
                completed++;
                if (completed === total) {
                    res.json({ success: true });
                }
            }
        );
    });
});

// Réordonnancer les chapitres d'un cours (API JSON — appelé par SortableJS)
router.post('/course/:id/reorder-chapters', (req, res) => {
    const { order } = req.body; // Array of { id, order_index }
    if (!order || !Array.isArray(order)) return res.status(400).json({ success: false, error: 'Invalid order data' });

    let completed = 0;
    const total = order.length;

    if (total === 0) return res.json({ success: true });

    order.forEach(item => {
        db.run('UPDATE chapters SET order_index = ? WHERE id = ?',
            [item.order_index, item.id],
            (err) => {
                if (err) console.error(err);
                completed++;
                if (completed === total) {
                    res.json({ success: true });
                }
            }
        );
    });
});

// Modifier une question de quiz existante
router.post('/quizzes/edit/:id', (req, res) => {
    const quizId = req.params.id;
    const { question, option_a, option_b, option_c, option_d, correct_option, lesson_id } = req.body;

    db.run(
        'UPDATE quizzes SET question = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ? WHERE id = ?',
        [question, option_a, option_b, option_c, option_d, correct_option, quizId],
        (err) => {
            if (err) console.error(err);
            res.redirect(`/admin/lesson/${lesson_id}/quizzes`);
        }
    );
});

// Statistiques de progression d'un cours (vue détaillée)
router.get('/course/:id/stats', (req, res) => {
    const courseId = req.params.id;

    db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, course) => {
        if (!course) return res.redirect('/admin/courses');

        db.all('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC, id ASC', [courseId], (err, lessons) => {
            // Nombre d'étudiants abonnés à ce niveau
            db.get(
                'SELECT COUNT(DISTINCT user_id) as count FROM subscriptions WHERE level = ? AND (expires_at > NOW() OR expires_at IS NULL)',
                [course.level],
                (err, subCount) => {
                    // Progression par leçon
                    db.all(
                        'SELECT lesson_id, COUNT(DISTINCT user_id) as completed_count FROM lesson_progress WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id = ?) GROUP BY lesson_id',
                        [courseId],
                        (err, progressData) => {
                            const progressMap = {};
                            if (progressData) progressData.forEach(p => progressMap[p.lesson_id] = p.completed_count);

                            // Score moyen des quizzes par leçon
                            db.all(
                                `SELECT qa.lesson_id, 
                                        ROUND(AVG(CAST(qa.score AS REAL) / qa.total * 100), 1) as avg_score,
                                        COUNT(*) as attempt_count
                                 FROM quiz_attempts qa
                                 WHERE qa.lesson_id IN (SELECT id FROM lessons WHERE course_id = ?)
                                 GROUP BY qa.lesson_id`,
                                [courseId],
                                (err, quizData) => {
                                    const quizMap = {};
                                    if (quizData) quizData.forEach(q => quizMap[q.lesson_id] = q);

                                    // Comptage de commentaires par leçon
                                    db.all(
                                        'SELECT lesson_id, COUNT(*) as count FROM comments WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id = ?) GROUP BY lesson_id',
                                        [courseId],
                                        (err, commentData) => {
                                            const commentMap = {};
                                            if (commentData) commentData.forEach(c => commentMap[c.lesson_id] = c.count);

                                            // Comptage de quizzes par leçon
                                            db.all(
                                                'SELECT lesson_id, COUNT(*) as count FROM quizzes WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id = ?) GROUP BY lesson_id',
                                                [courseId],
                                                (err, quizCountData) => {
                                                    const quizCountMap = {};
                                                    if (quizCountData) quizCountData.forEach(q => quizCountMap[q.lesson_id] = q.count);

                                                    res.render('admin/course_stats', {
                                                        title: 'إحصائيات الدورة - ' + course.title,
                                                        course: course,
                                                        lessons: lessons || [],
                                                        totalSubscribers: subCount ? subCount.count : 0,
                                                        progressMap: progressMap,
                                                        quizMap: quizMap,
                                                        commentMap: commentMap,
                                                        quizCountMap: quizCountMap
                                                    });
                                                }
                                            );
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        });
    });
});

// ==========================================
// ULTIMATE MEMBERSHIP PRO ADMIN ROUTES
// ==========================================



// Dashboard de Gestion des Abonnements Membres (Ultimate Membership Pro)
router.get('/memberships', (req, res) => {
    const search = req.query.search || '';
    const statusFilter = req.query.status || 'all';

    let query = `
        SELECT s.*, u.name as user_name, u.email as user_email, u.phone as user_phone, p.price as plan_price
        FROM subscriptions s
        JOIN users u ON s.user_id = u.id
        LEFT JOIN plans p ON s.level = p.level
        WHERE (u.name LIKE ? OR u.email LIKE ? OR s.level LIKE ?)
    `;

    const params = [`%${search}%`, `%${search}%`, `%${search}%`];

    if (statusFilter === 'active') {
        query += ` AND (s.expires_at IS NULL OR s.expires_at > NOW())`;
    } else if (statusFilter === 'expired') {
        query += ` AND s.expires_at IS NOT NULL AND s.expires_at <= NOW()`;
    }

    query += ` ORDER BY s.expires_at IS NULL DESC, s.expires_at DESC`;

    db.all(query, params, (err, subscriptions) => {
        // Statistiques financières et abonnements
        db.get(`SELECT COUNT(*) as total_active FROM subscriptions WHERE expires_at IS NULL OR expires_at > NOW()`, [], (err, activeStats) => {
            db.get(`SELECT COUNT(*) as total_expired FROM subscriptions WHERE expires_at IS NOT NULL AND expires_at <= NOW()`, [], (err, expiredStats) => {
                db.get(`SELECT COUNT(*) as total_coupons FROM coupons WHERE status = 'active'`, [], (err, couponStats) => {
                    res.render('admin/membership_admin', {
                        title: 'إدارة الاشتراكات والأعضاء (Ultimate Membership)',
                        subscriptions: subscriptions || [],
                        totalActive: activeStats ? activeStats.total_active : 0,
                        totalExpired: expiredStats ? expiredStats.total_expired : 0,
                        totalCoupons: couponStats ? couponStats.total_coupons : 0,
                        search: search,
                        statusFilter: statusFilter
                    });
                });
            });
        });
    });
});

// Prolonger ou modifier la date d'expiration d'un abonnement
router.post('/memberships/extend', (req, res) => {
    const { user_id, level, extend_type, days_to_add, custom_expiry } = req.body;

    if (!user_id || !level) {
        return res.redirect('/admin/memberships');
    }

    let newExpiryQuery = ``;
    let params = [];

    if (extend_type === 'date' || (custom_expiry && custom_expiry.trim() !== '')) {
        const formattedDate = custom_expiry.trim() + ' 23:59:59';
        newExpiryQuery = `UPDATE subscriptions SET expires_at = ?, status = 'active', frozen_at = NULL WHERE user_id = ? AND level = ?`;
        params = [formattedDate, user_id, level];
    } else {
        const days = parseInt(days_to_add) || 30;
        newExpiryQuery = `
            UPDATE subscriptions 
            SET expires_at = CASE 
                WHEN expires_at IS NULL OR expires_at < NOW() THEN NOW() + INTERVAL ? DAY
                ELSE expires_at + INTERVAL ? DAY
            END,
            status = 'active',
            frozen_at = NULL
            WHERE user_id = ? AND level = ?
        `;
        params = [days, days, user_id, level];
    }

    db.run(newExpiryQuery, params, (err) => {
        if (err) console.error("Erreur d'extension d'abonnement:", err.message);

        // Enregistrer dans l'historique
        db.run(
            `INSERT INTO subscription_history (user_id, level, action, amount) VALUES (?, ?, 'renewed', 0)`,
            [user_id, level]
        );

        // Envoyer une notification à l'élève
        db.run(
            `INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
            [user_id, 'تم تمديد اشتراكك', `تم تمديد اشتراكك في المستوى (${level}) بنجاح من طرف الإدارة.`]
        );

        res.redirect('/admin/memberships');
    });
});

// --- Gestion de la Bibliothèque (Downloads) & Flashcards (DELEGATED) ---
const adminStudyRoutes = require('./adminStudyRoutes');
router.use(adminStudyRoutes);

// --- Envoi d'Emails & Actions Groupées (Batch) Étudiants (DELEGATED) ---
const adminEmailRoutes = require('./adminEmailRoutes');
router.use(adminEmailRoutes);

// =========================================================================
// GESTION DES PRÉSENCES & ABSENCES HYBRIDE (PRÉSENTIEL & EN LIGNE + WHATSAPP)
// Sous-routeur modulaire délégué dans routes/adminAttendanceRoutes.js
// =========================================================================
const adminAttendanceRoutes = require('./adminAttendanceRoutes');
router.use(adminAttendanceRoutes);

// =========================================================================
// GESTION DU ESPACE ENSEIGNANTS DÉSACTIVÉE (ESPACE PROFS INACTIF)
// =========================================================================


// ==== AFFECTATION EN MASSE DES GROUPES ====
router.post('/students/bulk-group', (req, res) => {
    const { studentIds, group_id } = req.body;
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
        return res.json({ success: false, message: 'Aucun étudiant sélectionné' });
    }
    const gId = (group_id && group_id !== 'null') ? group_id : null;
    const placeholders = studentIds.map(() => '?').join(',');
    const query = `UPDATE users SET group_id = ? WHERE id IN (${placeholders})`;
    
    db.run(query, [gId, ...studentIds], (err) => {
        if (err) {
            console.error('Bulk update error:', err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});

// =========================================================================
// SEBBOURA INTELLIGENTE DU PROFESSEUR (WHITEBOARD MATHÉMATIQUES)
// =========================================================================
const adminWhiteboardRoutes = require('./adminWhiteboardRoutes');
router.use(adminWhiteboardRoutes);

// =========================================================================
// GESTION DU ESPACE ENSEIGNANTS & RESSOURCES PÉDAGOGIQUES
// =========================================================================
const adminTeacherRoutes = require('./adminTeacherRoutes');
router.use(adminTeacherRoutes);

module.exports = router;

