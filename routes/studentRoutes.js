const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isStudent } = require('../middlewares/auth');
const { doubleCsrfProtection } = require('../middlewares/csrf');
const { attachSubscriptionStatus, requireActiveSubscription } = require('../middlewares/membership');
const emailService = require('../services/emailService');
const multer = require('multer');
const path = require('path');
const { validateCoupon } = require('../middlewares/membership'); // [FIX] moved up to avoid TDZ crash
const qrService = require('../services/qrService');
const { validateUploadSecurity } = require('../middlewares/securityUpload');
const studentDashboardService = require('../services/studentDashboardService');
const { pedagogyAjaxLimiter } = require('../middlewares/apiRateLimit');

// Configure multer for payment receipts
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/receipts');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB Max
    fileFilter: function (req, file, cb) {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
        const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (allowedTypes.includes(file.mimetype) && allowedExts.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('مسموح فقط بالصور (JPG, PNG, WebP) وملفات PDF.'), false);
        }
    }
});

router.use(isStudent);

// Middleware to attach user details and auto-generate Parent PIN and QR Token if missing
router.use((req, res, next) => {
    db.get('SELECT * FROM users WHERE id = ?', [req.session.userId], (err, user) => {
        if (!user) return res.redirect('/login');
        
        let needsUpdate = false;
        if (!user.parent_pin) {
            user.parent_pin = Math.floor(1000 + Math.random() * 9000).toString();
            needsUpdate = true;
        }
        if (!user.qr_token) {
            user.qr_token = qrService.generateStudentQrToken(user.id, user.email);
            needsUpdate = true;
        }

        if (needsUpdate) {
            db.run('UPDATE users SET parent_pin = ?, qr_token = ? WHERE id = ?', [user.parent_pin, user.qr_token, user.id], () => {
                res.locals.studentUser = user;
                next();
            });
        } else {
            res.locals.studentUser = user;
            next();
        }
    });
});

// Attacher le statut d'abonnement actif / preuve en attente
router.use(attachSubscriptionStatus);

const { attachFeatureFlags, requireFeature } = require('../services/featureToggleService');
router.use(attachFeatureFlags);

const StudentController = require('../controllers/studentController');

// Dashboard Overview (Accessible à tous, affiche bannière d'abonnement si inactif)
router.get('/', StudentController.getDashboard);

// My Courses (Réservé aux abonnés actifs)
router.get('/my-courses', requireActiveSubscription, StudentController.getMyCourses);

// Store (Available Courses / Pricing Plan Grid) - Redirect to public path
router.get('/store', (req, res) => {
    res.redirect('/store');
});

// Profile
router.get('/profile', StudentController.getProfile);

// -------------------------------------------------------------
// Interactive Weekly Study Plan API (جدول المذاكرة الأسبوعي) - Réservé aux abonnés
// -------------------------------------------------------------
router.post('/study-plan/save', requireActiveSubscription, pedagogyAjaxLimiter, (req, res) => {
    const userId = req.session.userId;
    const { day_of_week, time_slot, subject_topic, task_type } = req.body;

    if (!subject_topic || subject_topic.trim() === '') {
        return res.status(400).json({ success: false, error: 'عنوان المهمة مطلوب' });
    }

    const day = parseInt(day_of_week, 10);
    const validDay = (isNaN(day) || day < 0 || day > 6) ? 0 : day;
    const cleanSlot = (time_slot && time_slot.trim() !== '') ? time_slot.trim().substring(0, 50) : '18:00 - 19:30';
    const cleanTopic = subject_topic.trim().substring(0, 255);
    const validTypes = ['lesson', 'exercises', 'bac_blanc', 'live', 'flashcards'];
    const cleanType = validTypes.includes(task_type) ? task_type : 'lesson';

    db.run(
        `INSERT INTO student_study_plans (user_id, day_of_week, time_slot, subject_topic, task_type, is_completed) 
         VALUES (?, ?, ?, ?, ?, 0)`,
        [userId, validDay, cleanSlot, cleanTopic, cleanType],
        function(err) {
            if (err) {
                console.error('Study plan insert error:', err);
                return res.status(500).json({ success: false, error: 'حدث خطأ أثناء حفظ المهمة' });
            }
            res.json({
                success: true,
                task: {
                    id: this.lastID,
                    user_id: userId,
                    day_of_week: validDay,
                    time_slot: cleanSlot,
                    subject_topic: cleanTopic,
                    task_type: cleanType,
                    is_completed: 0
                }
            });
        }
    );
});

router.post('/study-plan/:id/toggle', requireActiveSubscription, pedagogyAjaxLimiter, (req, res) => {
    const userId = req.session.userId;
    const taskId = parseInt(req.params.id, 10);

    db.get('SELECT is_completed FROM student_study_plans WHERE id = ? AND user_id = ?', [taskId, userId], (err, row) => {
        if (err || !row) {
            return res.status(404).json({ success: false, error: 'المهمة غير موجودة' });
        }

        const newStatus = row.is_completed ? 0 : 1;
        db.run('UPDATE student_study_plans SET is_completed = ? WHERE id = ?', [newStatus, taskId], (err2) => {
            if (err2) {
                return res.status(500).json({ success: false, error: err2.message });
            }
            res.json({ success: true, is_completed: newStatus });
        });
    });
});

router.post('/study-plan/:id/delete', requireActiveSubscription, pedagogyAjaxLimiter, (req, res) => {
    const userId = req.session.userId;
    const taskId = parseInt(req.params.id, 10);

    db.run('DELETE FROM student_study_plans WHERE id = ? AND user_id = ?', [taskId, userId], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true });
    });
});

// Send Invitation to a friend
router.post('/invite', StudentController.inviteFriend);

// Update Profile & Password
router.post('/profile/update', StudentController.updateProfile);

// Payment Proof Upload Form
router.get('/payment', StudentController.getPaymentForm);

// Handle Payment Proof Submission
router.post('/payment', upload.single('receipt'), doubleCsrfProtection, validateUploadSecurity, (req, res) => {
    const { course_level, amount, payment_method, receipt_number, coupon_code, tier } = req.body;
    const selectedTier = (tier && ['silver', 'gold', 'vip'].includes(tier)) ? tier : 'gold';
    const receipt_image = req.file ? '/uploads/receipts/' + req.file.filename : null;
    
    if (!receipt_image) {
        return res.redirect('/student/payment?error=missing_image');
    }

    if (!receipt_number || receipt_number.trim() === '') {
        return res.redirect('/student/payment?error=missing_receipt_number');
    }

    // Verify if the plan is full
    db.get('SELECT max_subscribers, price FROM plans WHERE level = ?', [course_level], (err, plan) => {
        if (err || !plan) {
            return res.redirect('/student/payment?error=server_error');
        }
        
        const maxSubscribers = plan.max_subscribers || 50;
        const originalPrice = parseFloat(amount) || plan.price || 0;
        
        db.get('SELECT COUNT(*) as count FROM subscriptions WHERE level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [course_level], (err, activeCountResult) => {
            const activeCount = activeCountResult ? activeCountResult.count : 0;
            
            if (activeCount >= maxSubscribers) {
                return res.redirect('/student/payment?error=plan_full');
            }

            // Check if the receipt_number is unique (Anti-duplicate rule)
            const cleanReceiptNum = receipt_number.trim();
            db.get('SELECT id FROM payment_proofs WHERE LOWER(TRIM(receipt_number)) = LOWER(?)', [cleanReceiptNum.toLowerCase()], (err, existingProof) => {
                if (err) {
                    console.error(err);
                    return res.redirect('/student/payment?error=server_error');
                }
                if (existingProof) {
                    return res.redirect('/student/payment?error=duplicate_receipt');
                }

                // If a coupon code is supplied, validate it first
                if (coupon_code && coupon_code.trim() !== '') {
                    validateCoupon(coupon_code, originalPrice, req.session.userId, (err, cResult) => {
                        const finalAmt = cResult && cResult.valid ? cResult.finalAmount : parseFloat(amount);
                        const discAmt = cResult && cResult.valid ? cResult.discountAmount : 0;
                        const validCouponCode = cResult && cResult.valid ? cResult.code : null;

                        db.run(
                            'INSERT INTO payment_proofs (user_id, course_level, amount, payment_method, receipt_image, receipt_number, coupon_code, original_amount, discount_amount, tier) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            [req.session.userId, course_level, finalAmt, payment_method, receipt_image, cleanReceiptNum, validCouponCode, originalPrice, discAmt, selectedTier],
                            (err) => {
                                if (err) {
                                    console.error('Insert payment proof error:', err);
                                    if (err.message && err.message.includes('UNIQUE')) {
                                        return res.redirect('/student/payment?error=duplicate_receipt');
                                    }
                                    return res.redirect('/student/payment?error=server_error');
                                }
                                res.redirect('/student/payment?success=1');
                            }
                        );
                    });
                } else {
                    const serverSideAmount = parseFloat(amount) || originalPrice;
                    db.run(
                        'INSERT INTO payment_proofs (user_id, course_level, amount, payment_method, receipt_image, receipt_number, original_amount, tier) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                        [req.session.userId, course_level, serverSideAmount, payment_method, receipt_image, cleanReceiptNum, originalPrice, selectedTier],
                        (err) => {
                            if (err) {
                                console.error('Insert payment proof error:', err);
                                if (err.message && err.message.includes('UNIQUE')) {
                                    return res.redirect('/student/payment?error=duplicate_receipt');
                                }
                                return res.redirect('/student/payment?error=server_error');
                            }
                            res.redirect('/student/payment?success=1');
                        }
                    );
                }
            });
        });
    });
});

// Display Invoice // GET /student/invoice/:id — Afficher la facture
router.get('/invoice/:id', (req, res) => {
    const paymentId = req.params.id;
    const userId = req.session.userId;
    
    db.get('SELECT * FROM payment_proofs WHERE id = ?', [paymentId], (err, payment) => {
        if (err || !payment) {
            return res.redirect('/student/payment');
        }
        
        // Restreindre l'accès : uniquement le propriétaire ou l'administrateur
        if (req.session.role !== 'admin' && payment.user_id !== userId) {
            return res.redirect('/student/payment?error=unauthorized');
        }
        
        db.get('SELECT name, email, phone, wilaya FROM users WHERE id = ?', [userId], (err, student) => {
            if (err || !student) {
                return res.redirect('/student/payment');
            }
            
            db.get('SELECT duration_days FROM plans WHERE level = ?', [payment.course_level], (err, plan) => {
                const duration = plan && plan.duration_days ? plan.duration_days : 30;
                res.render('student/invoice', {
                    payment: payment,
                    student: student,
                    duration: duration
                });
            });
        });
    });
});

// Course View (Inside a course)
router.get('/course/:id', requireActiveSubscription, (req, res) => {
    const courseId = req.params.id;
    db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, course) => {
        if (!course) return res.redirect('/student');
        
        // Check active subscription
        db.get('SELECT * FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [req.session.userId, course.level], (err, sub) => {
            const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
            const hasSubscribed = isPrivileged || !!sub;
            
            db.all('SELECT * FROM chapters WHERE course_id = ? ORDER BY order_index ASC', [courseId], (err, chapters) => {
                db.all('SELECT * FROM lessons WHERE course_id = ?', [courseId], (err, lessons) => {
                    db.all('SELECT lesson_id FROM lesson_progress WHERE user_id = ?', [req.session.userId], (err, progress) => {
                        const completedLessonIds = (progress || []).map(p => p.lesson_id);
                        
                        // Fetch quizzes count per lesson
                        db.all('SELECT lesson_id, COUNT(*) as count FROM quizzes GROUP BY lesson_id', [], (err, quizCounts) => {
                            const quizCountMap = {};
                            if (quizCounts) quizCounts.forEach(q => quizCountMap[q.lesson_id] = q.count);
                            
                            // Fetch quiz attempts for this user
                            db.all('SELECT * FROM quiz_attempts WHERE user_id = ?', [req.session.userId], (err, attempts) => {
                                const attemptMap = {};
                                if (attempts) attempts.forEach(att => attemptMap[att.lesson_id] = att);
                                
                                // Fetch comments for lessons in this course
                                db.all(`
                                    SELECT c.*, u.name as user_name, u.role as user_role 
                                    FROM comments c 
                                    JOIN users u ON c.user_id = u.id 
                                    WHERE c.lesson_id IN (SELECT id FROM lessons WHERE course_id = ?)
                                    ORDER BY c.created_at ASC
                                `, [courseId], (err, comments) => {
                                    const commentsMap = {};
                                    if (comments) {
                                        comments.forEach(comment => {
                                            if (!commentsMap[comment.lesson_id]) {
                                                commentsMap[comment.lesson_id] = [];
                                            }
                                            commentsMap[comment.lesson_id].push(comment);
                                        });
                                    }
                                    
                                    res.render('student/course_view', { 
                                        title: course.title, 
                                        course: course, 
                                        chapters: chapters || [],
                                        lessons: lessons || [],
                                        completedLessonIds: completedLessonIds,
                                        quizCountMap: quizCountMap,
                                        attemptMap: attemptMap,
                                        commentsMap: commentsMap,
                                        hasSubscribed: hasSubscribed
                                    });
                                });
                            });
                        });
                    });
                });
            });
        });
    });
});

// Add a Comment to a Lesson
router.post('/lesson/:id/comment', (req, res) => {
    const lessonId = req.params.id;
    const userId = req.session.userId;
    const { content, course_id } = req.body;
    
    if (!content || content.trim() === '') return res.redirect(`/student/course/${course_id}`);
    
    db.get('SELECT l.*, c.level FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.id = ?', [lessonId], (err, lesson) => {
        if (!lesson) return res.redirect('/student');
        
        // Si l'utilisateur est admin/enseignant, autoriser directement le commentaire/la réponse
        if (req.session && req.session.role === 'admin') {
            const trimmed = content.trim();
            return db.run(
                'INSERT INTO comments (lesson_id, user_id, content) VALUES (?, ?, ?)',
                [lessonId, userId, trimmed],
                (err) => {
                    if (err) console.error("Admin comment error:", err);

                    // Envoyer des notifications aux élèves qui ont posé une question sur cette leçon
                    const snippet = trimmed.length > 60 ? trimmed.substring(0, 60) + '...' : trimmed;
                    const notifTitle = 'رد جديد من الأستاذ 👨‍🏫';
                    const notifMsg = `قام الأستاذ بالرد على استفسارك في درس "${lesson.title}": "${snippet}"`;
                    const notifLink = `/student/course/${course_id}?open_comments=${lessonId}#comments-collapse-${lessonId}`;

                    db.all(
                        'SELECT DISTINCT user_id FROM comments WHERE lesson_id = ? AND user_id != ?',
                        [lessonId, userId],
                        (errU, usersToNotify) => {
                            if (usersToNotify && usersToNotify.length > 0) {
                                usersToNotify.forEach(u => {
                                    db.run(
                                        'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                                        [u.user_id, notifTitle, notifMsg, 'success', notifLink],
                                        (errN) => { if (errN) console.error("Notif error:", errN); }
                                    );
                                });
                            }
                        }
                    );

                    res.redirect(`/student/course/${course_id}#lesson-${lessonId}`);
                }
            );
        }

        db.get('SELECT user_id, level FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId, lesson.level], (err, sub) => {
            if (!sub) return res.status(403).send('غير مصرح لك بالكتابة دون اشتراك فعال');
            
            db.run(
                'INSERT INTO comments (lesson_id, user_id, content) VALUES (?, ?, ?)',
                [lessonId, userId, content.trim()],
                (err) => {
                    if (err) console.error(err);
                    res.redirect(`/student/course/${course_id}#lesson-${lessonId}`);
                }
            );
        });
    });
});

// Toggle Lesson Progress
router.post('/lesson/:id/toggle-progress', (req, res) => {
    const lessonId = req.params.id;
    const userId = req.session.userId;
    
    db.get('SELECT l.*, c.level FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.id = ?', [lessonId], (err, lesson) => {
        if (!lesson) return res.status(404).json({ success: false, error: 'الدرس غير موجود' });
        
        db.get('SELECT * FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId, lesson.level], (err, sub) => {
            const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
            if (!sub && !isPrivileged) return res.status(403).json({ success: false, error: 'يتطلب هذا الإجراء اشتراكاً فعالاً' });
            
            db.get('SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', [userId, lessonId], (err, row) => {
                if (row) {
                    db.run('DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?', [userId, lessonId], (err) => {
                        if (err) return res.status(500).json({ success: false });
                        res.json({ success: true, completed: false });
                    });
                } else {
                    db.run('INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)', [userId, lessonId], (err) => {
                        if (err) return res.status(500).json({ success: false });
                        
                        // Add 10 XP points for lesson completion
                        db.run('UPDATE users SET xp_points = xp_points + 10 WHERE id = ?', [userId]);
                        
                        res.json({ success: true, completed: true });
                    });
                }
            });
        });
    });
});

// ==== QUIZ STUDENT ROUTES ====

// Afficher le quiz d'une leçon
router.get('/lesson/:id/quiz', (req, res) => {
    const lessonId = req.params.id;
    const userId = req.session.userId;
    
    // Clear attempt if retake requested
    if (req.query.retake === '1') {
        return db.run('DELETE FROM quiz_attempts WHERE user_id = ? AND lesson_id = ?', [userId, lessonId], (err) => {
            res.redirect(`/student/lesson/${lessonId}/quiz`);
        });
    }
    
    db.get('SELECT l.*, c.level, c.title as course_title FROM lessons l JOIN courses c ON l.course_id = c.id WHERE l.id = ?', [lessonId], (err, lesson) => {
        if (!lesson) return res.redirect('/student');
        
        // Verifier l'abonnement
        db.get('SELECT * FROM subscriptions WHERE user_id = ? AND level = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId, lesson.level], (err, sub) => {
            const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
            if (!sub && !isPrivileged) return res.redirect('/student/store');
            
            db.all('SELECT * FROM quizzes WHERE lesson_id = ?', [lessonId], (err, quizzes) => {
                db.get('SELECT * FROM quiz_attempts WHERE user_id = ? AND lesson_id = ?', [userId, lessonId], (err, attempt) => {
                    res.render('student/quiz', {
                        title: 'اختبار الدرس - ' + lesson.title,
                        lesson: lesson,
                        quizzes: quizzes || [],
                        attempt: attempt || null
                    });
                });
            });
        });
    });
});

// Valider le quiz d'une leçon
router.post('/lesson/:id/quiz/submit', (req, res) => {
    const lessonId = req.params.id;
    const userId = req.session.userId;
    const userAnswers = req.body.answers || {}; // { quiz_id: selected_option }
    
    db.all('SELECT * FROM quizzes WHERE lesson_id = ?', [lessonId], (err, quizzes) => {
        if (err || !quizzes || quizzes.length === 0) return res.redirect(`/student/course/${lessonId}`);
        
        let score = 0;
        const total = quizzes.length;
        
        quizzes.forEach(quiz => {
            const userAnswer = userAnswers[quiz.id];
            if (userAnswer === quiz.correct_option) {
                score++;
            }
        });
        
        // Insérer ou mettre à jour la tentative (syntaxe MySQL compatible)
        db.run(
            'INSERT INTO quiz_attempts (user_id, lesson_id, score, total) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE score=VALUES(score), total=VALUES(total), completed_at=CURRENT_TIMESTAMP',
            [userId, lessonId, score, total],
            (err) => {
                if (err) console.error(err);
                
                // Si l'étudiant a eu 100%, marquer automatiquement le cours comme "complété"
                if (score === total) {
                    db.run('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)', [userId, lessonId]);
                }
                
                res.redirect(`/student/lesson/${lessonId}/quiz`);
            }
        );
    });
});

// Générer la de certificat d'éxécution
router.get('/course/:id/certificate', (req, res) => {
    const courseId = req.params.id;
    const userId = req.session.userId;
    
    db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, course) => {
        if (!course) return res.redirect('/student');
        
        // Count total lessons
        db.get('SELECT COUNT(*) as count FROM lessons WHERE course_id = ?', [courseId], (err, total) => {
            const totalCount = total ? total.count : 0;
            if (totalCount === 0) return res.redirect('/student/my-courses');
            
            // Count completed lessons
            db.get(`
                SELECT COUNT(DISTINCT lp.lesson_id) as count 
                FROM lesson_progress lp
                JOIN lessons l ON lp.lesson_id = l.id
                WHERE lp.user_id = ? AND l.course_id = ?
            `, [userId, courseId], (err, completed) => {
                const completedCount = completed ? completed.count : 0;
                
                if (completedCount === totalCount) {
                    // Fetch student name
                    db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
                        res.render('student/certificate', {
                            title: 'شهادة إتمام الدورة - ' + course.title,
                            course: course,
                            user: user,
                            date: new Date().toLocaleDateString('ar-DZ', { year: 'numeric', month: 'long', day: 'numeric' })
                        });
                    });
                } else {
                    res.redirect(`/student/my-courses?error=not_completed`);
                }
            });
        });
    });
});

// Helper pour étendre les variantes de niveau (ex: '1' <-> '1AS')
function getLiveLevelVariants(lvl) {
    if (!lvl) return [];
    const s = String(lvl).trim();
    const upper = s.toUpperCase();
    if (upper === '1' || upper === '1AS' || upper === '1-AS' || upper === '1AS-S') return ['1', '1AS', '1as', '1-AS', '1AS-S'];
    if (upper === '2' || upper === '2AS' || upper === '2-AS' || upper === '2AS-S' || upper === '2AS-M') return ['2', '2AS', '2as', '2-AS', '2AS-S', '2AS-M'];
    if (upper === '3' || upper === '3AS' || upper === '3-AS' || upper === 'BAC' || upper === '3AS-S' || upper === '3AS-M') return ['3', '3AS', '3as', 'BAC', 'bac', '3-AS', '3AS-S', '3AS-M'];
    if (upper === 'LIVE' || upper === 'ZOOM') return ['live', 'LIVE', 'zoom', 'ZOOM'];
    return [s];
}

// Zoom Live Classes Page per level / general — Strictement restreinte aux niveaux payés
const handleStudentLives = (req, res) => {
    const userId = req.session.userId;
    const requestedLevel = req.params.level ? String(req.params.level).trim() : null;
    const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
    
    // Utiliser les abonnements actifs attachés par le middleware
    const activeSubs = res.locals.activeSubscriptions || [];
    const activeSubLevels = activeSubs.map(s => s.level.toString());
    const hasAllAccess = isPrivileged || activeSubLevels.includes('all');

    let targetLevels = null;

    if (!hasAllAccess) {
        // Collecter toutes les variantes des niveaux payés par l'élève
        const studentAllowedVariants = new Set();
        activeSubLevels.forEach(lvl => {
            getLiveLevelVariants(lvl).forEach(v => studentAllowedVariants.add(v));
        });

        if (requestedLevel) {
            const reqVariants = getLiveLevelVariants(requestedLevel);
            const isAuthorized = reqVariants.some(v => studentAllowedVariants.has(v));
            if (!isAuthorized) {
                // L'élève tente d'accéder à un niveau non payé -> rediriger vers sa liste autorisée
                return res.redirect('/student/lives');
            }
            targetLevels = reqVariants;
        } else {
            // Aucun niveau spécifié -> restreindre STRICTEMENT aux niveaux dont l'abonnement est payé
            targetLevels = Array.from(studentAllowedVariants);
        }
    } else {
        // Mode Administrateur ou Enseignant : accès total
        if (requestedLevel) {
            targetLevels = getLiveLevelVariants(requestedLevel);
        }
    }

    let query = 'SELECT * FROM live_classes WHERE is_active = 1';
    let params = [];
    if (targetLevels && targetLevels.length > 0) {
        const placeholders = targetLevels.map(() => '?').join(',');
        query += ` AND level IN (${placeholders})`;
        params.push(...targetLevels);
    } else if (targetLevels && targetLevels.length === 0) {
        // Aucun abonnement payé -> aucun live
        query += ' AND 1 = 0';
    }
    query += ' ORDER BY scheduled_at ASC';

    db.all(query, params, (err, lives) => {
        db.all('SELECT * FROM plans', [], (err, plans) => {
            res.render('student/lives', {
                title: 'البث المباشر - الأستاذة بولقرون',
                lives: lives || [],
                activeSubLevels: activeSubLevels,
                plans: plans || [],
                selectedLevel: requestedLevel,
                isPrivileged: hasAllAccess
            });
        });
    });
};

router.get('/lives', requireActiveSubscription, handleStudentLives);
router.get('/lives/:level', requireActiveSubscription, handleStudentLives);

// GET /student/live/join/:id - Enregistrement automatique de la présence en direct + redirection Zoom
router.get('/live/join/:id', requireActiveSubscription, (req, res) => {
    const liveId = req.params.id;
    const userId = req.session.userId;

    db.get('SELECT * FROM live_classes WHERE id = ?', [liveId], (err, live) => {
        if (err || !live) return res.redirect('/student/lives');

        const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
        const activeSubs = res.locals.activeSubscriptions || [];
        const liveVariants = getLiveLevelVariants(live.level);
        const hasSub = isPrivileged || (activeSubs.some(s => {
            if (s.level === 'all' || s.level === 'live') return true;
            const subVariants = getLiveLevelVariants(s.level);
            return subVariants.some(sv => liveVariants.includes(sv));
        }));

        if (!hasSub) {
            return res.redirect(`/student/payment?level=${live.level}`);
        }

        if (!live.live_url) return res.redirect('/student/lives?error=no_url');

        db.run(
            `INSERT INTO live_attendance (user_id, session_title, session_type, status, duration_minutes)
             VALUES (?, ?, 'online', 'attended', 60)`,
            [userId, live.title],
            (errAtt) => {
                if (errAtt) console.error('[Auto Live Attendance Error]:', errAtt);
                res.redirect(live.live_url);
            }
        );
    });
});

// ==== MINASSATI V3 PREMIUM: LESSON NOTES & STREAK ROUTES ====

// Get lesson notes for current user
router.get('/notes/:lessonId', (req, res) => {
    const userId = req.session.userId;
    const lessonId = req.params.lessonId;

    db.all(
        'SELECT * FROM lesson_notes WHERE user_id = ? AND lesson_id = ? ORDER BY timestamp_seconds ASC',
        [userId, lessonId],
        (err, notes) => {
            if (err) return res.status(500).json({ success: false, error: err.message });
            res.json({ success: true, notes: notes || [] });
        }
    );
});

// Save a new timestamped note
router.post('/notes', (req, res) => {
    const userId = req.session.userId;
    const { lesson_id, timestamp_seconds, content } = req.body;

    if (!lesson_id || !content || content.trim() === '') {
        return res.status(400).json({ success: false, error: 'Champs requis manquants' });
    }

    db.run(
        'INSERT INTO lesson_notes (user_id, lesson_id, timestamp_seconds, content) VALUES (?, ?, ?, ?)',
        [userId, lesson_id, Math.floor(timestamp_seconds || 0), content.trim()],
        function(err) {
            if (err) return res.status(500).json({ success: false, error: err.message });
            res.json({
                success: true,
                note: {
                    id: this.lastID,
                    user_id: userId,
                    lesson_id: lesson_id,
                    timestamp_seconds: Math.floor(timestamp_seconds || 0),
                    content: content.trim(),
                    created_at: new Date().toISOString()
                }
            });
        }
    );
});

// Delete a note
router.delete('/notes/:id', (req, res) => {
    const userId = req.session.userId;
    const noteId = req.params.id;

    db.run('DELETE FROM lesson_notes WHERE id = ? AND user_id = ?', [noteId, userId], (err) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true });
    });
});

// Update & Get User Streak
router.post('/streak/ping', (req, res) => {
    const userId = req.session.userId;
    const today = new Date().toISOString().split('T')[0];

    db.get('SELECT * FROM user_streaks WHERE user_id = ?', [userId], (err, streakRow) => {
        if (err) return res.status(500).json({ success: false });

        if (!streakRow) {
            // First time tracking streak
            db.run('INSERT INTO user_streaks (user_id, current_streak, last_activity_date) VALUES (?, 1, ?)', [userId, today], (err) => {
                res.json({ success: true, streak: 1 });
            });
        } else {
            const lastDate = streakRow.last_activity_date;
            if (lastDate === today) {
                // Already pinged today
                res.json({ success: true, streak: streakRow.current_streak });
            } else {
                const yesterdayObj = new Date();
                yesterdayObj.setDate(yesterdayObj.getDate() - 1);
                const yesterday = yesterdayObj.toISOString().split('T')[0];

                let newStreak = 1;
                if (lastDate === yesterday) {
                    newStreak = streakRow.current_streak + 1;
                }

                db.run('UPDATE user_streaks SET current_streak = ?, last_activity_date = ? WHERE user_id = ?', [newStreak, today, userId], (err) => {
                    res.json({ success: true, streak: newStreak });
                });
            }
        }
    });
});

// GET /student/notifications - Page مركز التنبيهات والإشعارات
router.get('/notifications', (req, res) => {
    const userId = req.session.userId;
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, notifications) => {
        res.render('student/notifications', {
            title: 'مركز التنبيهات والإشعارات',
            notifications: notifications || []
        });
    });
});

// GET /student/api/notifications - API JSON pour le badge du header et le menu deroulant
router.get('/api/notifications', (req, res) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthenticated' });
    
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [userId], (err, notifications) => {
        db.get('SELECT COUNT(*) as unreadCount FROM notifications WHERE user_id = ? AND is_read = 0', [userId], (err2, result) => {
            res.json({
                notifications: notifications || [],
                unreadCount: result ? result.unreadCount : 0
            });
        });
    });
});

// POST /student/api/notifications/read-all - Marquer toutes les notifications comme lues
router.post('/api/notifications/read-all', (req, res) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthenticated' });
    
    db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId], (err) => {
        res.json({ success: true });
    });
});

// POST /student/api/notifications/read/:id - Marquer une notification spécifique comme lue
router.post('/api/notifications/read/:id', (req, res) => {
    const userId = req.session.userId;
    const notifId = req.params.id;
    if (!userId) return res.status(401).json({ error: 'Unauthenticated' });
    
    db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [notifId, userId], (err) => {
        res.json({ success: true });
    });
});

// ==========================================
// ULTIMATE MEMBERSHIP PRO STUDENT ROUTES
// ==========================================

// API Verification Code Promo
router.post('/apply-coupon', (req, res) => {
    const { code, amount } = req.body;
    const userId = req.session.userId;
    const originalAmount = parseFloat(amount) || 0;

    if (!code || code.trim() === '') {
        return res.status(400).json({ valid: false, message: 'يرجى إدخال كود التخفيض' });
    }

    validateCoupon(code, originalAmount, userId, (err, result) => {
        if (err) {
            console.error("Erreur validation coupon:", err);
            return res.status(500).json({ valid: false, message: 'حدث خطأ أثناء التحقق من الكود' });
        }
        res.json(result);
    });
});

// Espace Détails Abonnement Étudiant (Ultimate Membership Hub)
router.get('/subscription', (req, res) => {
    const userId = req.session.userId;

    db.all(
        `SELECT s.*, p.price as plan_price, p.description as plan_desc, p.duration_days
         FROM subscriptions s
         LEFT JOIN plans p ON s.level = p.level
         WHERE s.user_id = ?`,
        [userId],
        (err, subscriptions) => {
            db.all(
                `SELECT * FROM payment_proofs WHERE user_id = ? ORDER BY created_at DESC`,
                [userId],
                (err, paymentHistory) => {
                    db.all(`SELECT * FROM plans`, [], (err, plans) => {
                        res.render('student/subscription', {
                            title: 'اشتراكاتي وتفاصيل العضوية',
                            subscriptions: subscriptions || [],
                            paymentHistory: paymentHistory || [],
                            plans: plans || [],
                            query: req.query || {}
                        });
                    });
                }
            );
        }
    );
});

// Smart Study Companion — AI Chat Page
router.get('/ai-companion', requireActiveSubscription, requireFeature('feature_ai_companion', 'المساعد الذكي للرياضيات'), (req, res) => {
    const user = res.locals.studentUser;
    res.render('student/ai_companion', {
        title: 'الأستاذ الذكي',
        studentUser: user,
        aiEnabled: true
    });
});

// ==========================================================
// SYSTEME DE DEVOIRS ET EXAMENS BLANCS AVEC CORRECTION IA (DELEGATED)
// ==========================================================
const studentExamRoutes = require('./studentExamRoutes');
router.use(requireActiveSubscription, studentExamRoutes);
// ==========================================
// PHASE 5: FLASHCARDS (SPACED REPETITION) STUDENT ROUTES
// ==========================================

// GET /student/flashcards - Espace d'apprentissage par cartes mémoires
router.get('/flashcards', requireActiveSubscription, requireFeature('feature_flashcards', 'البطاقات التعليمية التفاعلية'), (req, res) => {
    const user = res.locals.studentUser;
    const userLevel = (user && user.level) ? String(user.level) : '3';
    
    db.all(`
        SELECT f.*, l.title as lesson_title
        FROM flashcards f
        LEFT JOIN lessons l ON f.lesson_id = l.id
        WHERE f.level = ? OR f.level = 'all'
        ORDER BY RAND()
        LIMIT 20
    `, [userLevel], (err, flashcards) => {
        res.render('student/flashcards', {
            title: 'البطاقات التعليمية (Flashcards) 🧠',
            studentUser: user,
            flashcards: flashcards || []
        });
    });
});

// =========================================================================
// POINTAGE & CARTE SCOLAIRE QR CODE (ESPACE ÉLÈVE)
// =========================================================================

// GET /student/card - Affichage de la carte d'étudiant numérique avec QR Code
router.get('/card', async (req, res) => {
    try {
        const user = res.locals.studentUser;
        if (!user.qr_token) {
            user.qr_token = qrService.generateStudentQrToken(user.id, user.email);
            db.run('UPDATE users SET qr_token = ? WHERE id = ?', [user.qr_token, user.id]);
        }

        const payload = qrService.formatStudentQrPayload(user);
        const qrDataUrl = await qrService.generateQrDataUrl(payload, { width: 280 });

        // Statistiques d'assiduité de l'élève
        const stats = await new Promise((resolve) => {
            db.get(
                `SELECT 
                    COUNT(*) as totalSessions,
                    SUM(CASE WHEN status IN ('present', 'attended') THEN 1 ELSE 0 END) as attendedSessions,
                    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as lateSessions,
                    SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absentSessions
                 FROM live_attendance WHERE user_id = ?`,
                [user.id],
                (err, row) => resolve(row || { totalSessions: 0, attendedSessions: 0, lateSessions: 0, absentSessions: 0 })
            );
        });

        res.render('student/student_card', {
            title: 'بطاقة التلميذ الإلكترونية 🪪',
            studentUser: user,
            qrDataUrl: qrDataUrl,
            stats: stats,
            csrfToken: res.locals.csrfToken || ''
        });
    } catch (err) {
        console.error('[Student Card Error]:', err);
        res.redirect('/student?error=card_error');
    }
});

// Alias /badge -> /card
router.get('/badge', (req, res) => res.redirect('/student/card'));

// GET /student/attendance/scan - Scanner de présence pour flasher le vidéoprojecteur en classe
router.get('/attendance/scan', (req, res) => {
    const user = res.locals.studentUser;
    const userLevel = (user && user.level) ? String(user.level) : '3';

    db.all(
        `SELECT id, title, level, session_date, duration_minutes, location_or_link 
         FROM attendance_sessions 
         WHERE session_type = 'in_person' AND (level = ? OR level = 'all')
         ORDER BY id DESC LIMIT 5`,
        [userLevel],
        (err, sessions) => {
            res.render('student/scan_attendance', {
                title: 'تسجيل الحضور عبر QR Code 📸',
                studentUser: user,
                sessions: sessions || [],
                csrfToken: res.locals.csrfToken || ''
            });
        }
    );
});

// POST /student/attendance/checkin - Validation du scan par l'élève lui-même
router.post('/attendance/checkin', async (req, res) => {
    try {
        const studentId = req.session.userId;
        const { session_id, token, pin } = req.body;

        if (!session_id || (!token && !pin)) {
            return res.status(400).json({ success: false, message: 'يرجى تقديم معرّف الحصة ورمز التحقق.' });
        }

        const session = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM attendance_sessions WHERE id = ?', [session_id], (err, row) => err ? reject(err) : resolve(row));
        });

        if (!session) {
            return res.status(404).json({ success: false, message: 'الحصة غير موجودة.' });
        }

        // Vérifier la validité du token tournant ou du code PIN
        const isValidToken = qrService.verifyProjectorToken(token || pin, session.id, session.qr_secret_token);
        if (!isValidToken) {
            return res.status(400).json({ 
                success: false, 
                message: 'رمز QR أو كود PIN غير صالح أو منتهي الصلاحية (تتجدد الرموز كل 30 ثانية لمنع الغش).' 
            });
        }

        const user = res.locals.studentUser;
        const now = new Date();
        const checkInTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        // Vérifier si déjà présent
        const existing = await new Promise((resolve, reject) => {
            db.get('SELECT id, status, check_in_time FROM live_attendance WHERE session_id = ? AND user_id = ?', [session.id, studentId], (err, row) => err ? reject(err) : resolve(row));
        });

        if (existing && (existing.status === 'present' || existing.status === 'attended')) {
            return res.json({
                success: true,
                alreadyRecorded: true,
                message: `أنت مسجل كحاضر بالفعل في هذه الحصة (${existing.check_in_time || 'سابقاً'}).`,
                sessionTitle: session.title,
                checkInTime: existing.check_in_time
            });
        }

        if (existing) {
            await new Promise((resolve, reject) => {
                db.run(
                    `UPDATE live_attendance 
                     SET status = 'present', check_in_time = ?, scanned_via = 'self_scan'
                     WHERE id = ?`,
                    [checkInTime, existing.id],
                    (err) => err ? reject(err) : resolve()
                );
            });
        } else {
            await new Promise((resolve, reject) => {
                db.run(
                    `INSERT INTO live_attendance (user_id, session_id, session_title, session_type, session_date, status, duration_minutes, check_in_time, scanned_via)
                     VALUES (?, ?, ?, ?, ?, 'present', ?, ?, 'self_scan')`,
                    [studentId, session.id, session.title, session.session_type, session.session_date, session.duration_minutes, checkInTime],
                    (err) => err ? reject(err) : resolve()
                );
            });
        }

        // Récompense XP pour présence en classe (+20 XP)
        db.run('UPDATE users SET xp_points = COALESCE(xp_points, 0) + 20 WHERE id = ?', [studentId]);

        return res.json({
            success: true,
            message: 'تم تأكيد حضورك بنجاح في الحصة الحضورية! 🎉 (+20 نقطة تميز)',
            sessionTitle: session.title,
            checkInTime: checkInTime,
            xpEarned: 20
        });
    } catch (checkinErr) {
        console.error('[Student Checkin Error]:', checkinErr);
        return res.status(500).json({ success: false, message: 'حدث خطأ غير متوقع أثناء تسجيل الحضور.' });
    }
});

module.exports = router;
