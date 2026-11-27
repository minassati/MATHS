const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../models/db');
const { sendTeacherVerificationEmail } = require('../services/emailService');

/**
 * Controller pour la gestion de l'espace Enseignants (Vitrine, Auth, Dashboard, Souscriptions)
 */
class TeacherController {
    // 1. Vitrine & Landing Page
    static getLanding(req, res) {
        const teacherId = req.session ? req.session.teacherId : null;

        db.all('SELECT * FROM teacher_plans WHERE is_active = 1 ORDER BY price ASC', [], (err, plans) => {
            if (err) console.error('TeacherController.getLanding: Erreur chargement plans:', err);
            db.all('SELECT * FROM teacher_documents ORDER BY download_count DESC LIMIT 6', [], (err2, topDocs) => {
                if (err2) console.error('TeacherController.getLanding: Erreur chargement documents:', err2);
                const renderLanding = (activeSub, isSubActive) => {
                    res.render('teachers/landing', {
                        title: 'فضاء الأساتذة | منصة الموارد البيداغوجية لمادة الرياضيات',
                        plans: plans || [],
                        topDocs: topDocs || [],
                        activeSub: activeSub || null,
                        isSubActive: !!isSubActive,
                        isTeacherLoggedIn: !!teacherId,
                        error: req.query.error,
                        success: req.query.success
                    });
                };
                if (teacherId) {
                    db.get(
                        `SELECT ts.*, tp.title as plan_title, tp.code as plan_code 
                         FROM teacher_subscriptions ts 
                         JOIN teacher_plans tp ON ts.plan_id = tp.id 
                         WHERE ts.teacher_id = ? 
                         ORDER BY CASE WHEN ts.status = 'active' THEN 1 WHEN ts.status = 'pending' THEN 2 ELSE 3 END, ts.id DESC 
                         LIMIT 1`,
                        [teacherId],
                        (err3, sub) => {
                            const isSubActive = sub && sub.status === 'active' && (new Date(sub.expires_at) > new Date() || !sub.expires_at);
                            renderLanding(sub, isSubActive);
                        }
                    );
                } else {
                    renderLanding(null, false);
                }
            });
        });
    }

    // 2. Vue Login
    static getLogin(req, res) {
        if (req.session && req.session.teacherId) {
            return res.redirect('/profs/dashboard');
        }
        
        let errorMsg = null;
        let resendEmail = null;
        if (req.query.error === 'invalid_token') {
            errorMsg = 'رابط تأكيد البريد الإلكتروني غير صالح أو تم استخدامه مسبقاً.';
        } else if (req.query.error === 'unverified') {
            errorMsg = 'يرجى تأكيد بريدك الإلكتروني أولاً لتفعيل حسابك.';
            resendEmail = req.query.email ? req.query.email.toString().slice(0, 200) : null;
        }

        let successMsg = null;
        if (req.query.success === 'verified') {
            successMsg = '🎉 تم تأكيد بريدك الإلكتروني بنجاح! مرحباً بك في فضاء الأساتذة.';
        } else if (req.query.success === 'already_verified') {
            successMsg = 'حسابك مفعل بالفعل، يمكنك تسجيل الدخول مباشرة.';
        }

        res.render('teachers/auth', {
            title: 'تسجيل دخول الأساتذة',
            mode: 'login',
            redirect: req.query.redirect || '/profs/dashboard',
            error: errorMsg,
            resendEmail: resendEmail,
            success: successMsg
        });
    }

    // 3. Action Login
    static postLogin(req, res) {
        const { email, password, redirect } = req.body;
        if (!email || !password) {
            return res.render('teachers/auth', {
                title: 'تسجيل دخول الأساتذة',
                mode: 'login',
                error: 'يرجى ملء جميع الحقول المطلوبة.',
                redirect: redirect || '/profs/dashboard'
            });
        }

        db.get('SELECT * FROM teacher_users WHERE email = ?', [email.trim().toLowerCase()], async (err, teacher) => {
            if (err || !teacher) {
                return res.render('teachers/auth', {
                    title: 'تسجيل دخول الأساتذة',
                    mode: 'login',
                    error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
                    redirect: redirect || '/profs/dashboard'
                });
            }

            const match = await bcrypt.compare(password, teacher.password);
            if (!match) {
                return res.render('teachers/auth', {
                    title: 'تسجيل دخول الأساتذة',
                    mode: 'login',
                    error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
                    redirect: redirect || '/profs/dashboard'
                });
            }

            if (teacher.is_verified === 0) {
                return res.render('teachers/auth', {
                    title: 'تسجيل دخول الأساتذة',
                    mode: 'login',
                    error: '⚠️ يرجى تفعيل حسابك أولاً من خلال رابط التأكيد المرسل إلى بريدك الإلكتروني.',
                    resendEmail: teacher.email,
                    redirect: redirect || '/profs/dashboard'
                });
            }

            req.session.teacherId = teacher.id;
            req.session.teacherName = teacher.name;
            req.session.teacherEmail = teacher.email;

            req.session.save(() => {
                const safeRedirectRegex = /^\/profs(\/[a-zA-Z0-9\-_/]*)?$/;
                const target = (redirect && safeRedirectRegex.test(redirect)) ? redirect : '/profs/dashboard';
                return res.redirect(target);
            });
        });
    }

    // 4. Vue Register
    static getRegister(req, res) {
        if (req.session && req.session.teacherId) {
            return res.redirect('/profs/dashboard');
        }
        const selectedPlan = req.query.plan || 'bac_pack';
        res.render('teachers/auth', {
            title: 'حساب جديد للأساتذة',
            mode: 'register',
            selectedPlan: selectedPlan,
            error: req.query.error,
            success: req.query.success
        });
    }

    // 5. Action Register
    static async postRegister(req, res) {
        const { first_name, last_name, email, password, phone, wilaya, school_name, teaching_levels, selected_plan } = req.body;
        const arabicRegex = /^[\u0600-\u06FF\s-]+$/;
        const fName = (first_name || '').trim();
        const lName = (last_name || '').trim();

        if (!fName || !lName) {
            return res.render('teachers/auth', {
                title: 'حساب جديد للأساتذة',
                mode: 'register',
                selectedPlan: selected_plan || 'bac_pack',
                error: 'يرجى إدخال كل من اللقب والاسم بشكل إلزامي.'
            });
        }

        if (!arabicRegex.test(fName) || !arabicRegex.test(lName)) {
            return res.render('teachers/auth', {
                title: 'حساب جديد للأساتذة',
                mode: 'register',
                selectedPlan: selected_plan || 'bac_pack',
                error: 'عذراً، يجب كتابة اللقب والاسم بالحروف العربية فقط (دون رموز أو أحرف لاتينية).'
            });
        }

        if (!email || !password || !phone) {
            return res.render('teachers/auth', {
                title: 'حساب جديد للأساتذة',
                mode: 'register',
                selectedPlan: selected_plan || 'bac_pack',
                error: 'يرجى ملء كافة البيانات الإلزامية (البريد الإلكتروني، رقم الهاتف، وكلمة المرور).'
            });
        }

        const fullName = `${fName} ${lName}`;

        db.get('SELECT id, is_verified FROM teacher_users WHERE email = ?', [email.trim().toLowerCase()], async (err, existing) => {
            if (existing) {
                if (existing.is_verified === 0) {
                    return res.redirect(`/profs/verify-pending?email=${encodeURIComponent(email.trim().toLowerCase())}&name=${encodeURIComponent(fullName)}&plan=${encodeURIComponent(selected_plan || '')}`);
                }
                return res.render('teachers/auth', {
                    title: 'حساب جديد للأساتذة',
                    mode: 'register',
                    selectedPlan: selected_plan || 'bac_pack',
                    error: 'هذا البريد الإلكتروني مسجل ومفعل مسبقاً، يمكنك تسجيل الدخول مباشرة.'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const verificationToken = crypto.randomBytes(32).toString('hex');

            db.run(
                `INSERT INTO teacher_users (name, email, password, phone, wilaya, school_name, teaching_levels, is_verified, verification_token) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
                [fullName, email.trim().toLowerCase(), hashedPassword, phone.trim(), wilaya || '', school_name || '', teaching_levels || 'all', verificationToken],
                async function(err2) {
                    if (err2) {
                        console.error("Erreur inscription prof:", err2);
                        return res.render('teachers/auth', {
                            title: 'حساب جديد للأساتذة',
                            mode: 'register',
                            error: 'حدث خطأ أثناء التسجيل، يرجى المحاولة لاحقاً.'
                        });
                    }

                    try {
                        await sendTeacherVerificationEmail(email.trim().toLowerCase(), fullName, verificationToken, req.get('host'), req.protocol);
                    } catch(mailErr) {
                        console.error("Erreur lors de l'envoi de l'email de confirmation:", mailErr);
                    }

                    if (process.env.NODE_ENV !== 'production') {
                        req.session.devVerifyToken = verificationToken;
                        req.session.save(() => {});
                    }
                    return res.redirect(`/profs/verify-pending?email=${encodeURIComponent(email.trim().toLowerCase())}&name=${encodeURIComponent(fullName)}&plan=${encodeURIComponent(selected_plan || '')}`);
                }
            );
        });
    }

    // 6. Logout
    static logout(req, res) {
        delete req.session.teacherId;
        delete req.session.teacherName;
        delete req.session.teacherEmail;
        res.redirect('/profs');
    }

    // 7. Dashboard Enseignant
    static getDashboard(req, res) {
        const teacherId = req.session.teacherId;
        const levelFilter = req.query.level || 'all';
        const unitFilter = req.query.unit || 'all';
        const typeFilter = req.query.type || 'all';
        const searchQuery = req.query.q ? `%${req.query.q.trim()}%` : null;

        db.get('SELECT * FROM teacher_users WHERE id = ?', [teacherId], (err, teacher) => {
            if (err) console.error('TeacherController.getDashboard: Erreur prof:', err);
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

                    let query = 'SELECT * FROM teacher_documents WHERE 1=1';
                    const params = [];

                    if (levelFilter !== 'all') {
                        query += ' AND (level = ? OR level = "all")';
                        params.push(levelFilter);
                    }
                    if (unitFilter !== 'all') {
                        query += ' AND unit = ?';
                        params.push(unitFilter);
                    }
                    if (typeFilter !== 'all') {
                        query += ' AND doc_type = ?';
                        params.push(typeFilter);
                    }
                    if (searchQuery) {
                        query += ' AND (title LIKE ? OR description LIKE ? OR unit LIKE ?)';
                        params.push(searchQuery, searchQuery, searchQuery);
                    }

                    query += ' ORDER BY id DESC';

                    db.all(query, params, (err3, documents) => {
                        db.all('SELECT DISTINCT unit FROM teacher_documents WHERE unit IS NOT NULL AND unit != ""', [], (err4, units) => {
                            db.all(
                                `SELECT dl.*, d.title as doc_title, d.level as doc_level 
                                 FROM teacher_downloads_log dl 
                                 JOIN teacher_documents d ON dl.document_id = d.id 
                                 WHERE dl.teacher_id = ? 
                                 ORDER BY dl.downloaded_at DESC LIMIT 5`,
                                [teacherId],
                                (err5, recentDownloads) => {
                                    db.all('SELECT * FROM teacher_plans WHERE is_active = 1 ORDER BY price ASC', [], (err6, plans) => {
                                        res.render('teachers/dashboard', {
                                            title: 'لوحة تحكم الأستاذ | بنك الموارد البيداغوجية',
                                            teacher: teacher || {},
                                            sub: sub || null,
                                            isSubActive: !!isSubActive,
                                            documents: documents || [],
                                            units: units || [],
                                            recentDownloads: recentDownloads || [],
                                            plans: plans || [],
                                            filters: { level: levelFilter, unit: unitFilter, type: typeFilter, q: req.query.q || '' },
                                            error: req.query.error,
                                            success: req.query.success
                                        });
                                    });
                                }
                            );
                        });
                    });
                }
            );
        });
    }
}

module.exports = TeacherController;
