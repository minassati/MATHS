const db = require('../models/db');
const studentDashboardService = require('../services/studentDashboardService');
const emailService = require('../services/emailService');
const bcrypt = require('bcryptjs');

/**
 * Controller pour l'espace étudiant (Dashboard, Cours, Profil, Paiements)
 */
class StudentController {
    // 1. Dashboard principal
    static async getDashboard(req, res) {
        try {
            const dashboardData = await studentDashboardService.getStudentDashboardData(req.session.userId, req.session.role);
            res.render('student/dashboard', { 
                title: 'لوحة التحكم', 
                query: req.query || {},
                ...dashboardData
            });
        } catch (error) {
            console.error('StudentController.getDashboard Error:', error);
            try {
                res.render('student/dashboard', {
                    title: 'لوحة التحكم',
                    query: req.query || {},
                    totalCourses: 0,
                    activeSubsCount: 0,
                    totalLessons: 0,
                    completedLessons: 0,
                    announcements: [],
                    lives: [],
                    activeSubs: [],
                    studyPlans: []
                });
            } catch (_renderError) {
                res.status(500).send("Erreur interne");
            }
        }
    }

    // 2. Mes cours avec progression
    static getMyCourses(req, res) {
        const userId = req.session.userId;
        db.all('SELECT * FROM courses ORDER BY id DESC', [], (err, courses) => {
            db.all('SELECT level, expires_at FROM subscriptions WHERE user_id = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId], (err, subs) => {
                const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
                const activeSubs = isPrivileged ? [{ level: '1' }, { level: '2' }, { level: '3' }] : (subs || []);
                const subLevels = activeSubs.map(s => s.level);
                const myCourses = isPrivileged ? (courses || []) : (courses || []).filter(c => subLevels.includes(c.level));
                
                db.all('SELECT course_id, COUNT(*) as count FROM lessons GROUP BY course_id', [], (err, totalLessons) => {
                    db.all(`
                        SELECT l.course_id, COUNT(*) as count 
                        FROM lesson_progress lp
                        JOIN lessons l ON lp.lesson_id = l.id
                        WHERE lp.user_id = ?
                        GROUP BY l.course_id
                    `, [userId], (err, completedLessons) => {
                        const totalMap = {};
                        if (totalLessons) totalLessons.forEach(item => totalMap[item.course_id] = item.count);
                        
                        const completedMap = {};
                        if (completedLessons) completedLessons.forEach(item => completedMap[item.course_id] = item.count);
                        
                        myCourses.forEach(c => {
                            const total = totalMap[c.id] || 0;
                            const completed = completedMap[c.id] || 0;
                            c.totalLessons = total;
                            c.completedLessons = completed;
                            c.progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
                        });
                        
                        res.render('student/my_courses', { 
                            title: 'دوراتي',
                            courses: myCourses,
                            activeSubs: activeSubs
                        });
                    });
                });
            });
        });
    }

    // 3. Profil & Historique
    static getProfile(req, res) {
        const userId = req.session.userId;
        db.all('SELECT * FROM payment_proofs WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, paymentHistory) => {
            db.all('SELECT * FROM invitations WHERE sender_id = ? ORDER BY created_at DESC', [userId], (err, invitations) => {
                res.render('student/profile', { 
                    title: 'حسابي', 
                    success: req.query.success || null,
                    error: req.query.error || null,
                    paymentHistory: paymentHistory || [],
                    invitations: invitations || [],
                    userId: userId
                });
            });
        });
    }

    // 4. Inviter un ami
    static inviteFriend(req, res) {
        const { email } = req.body;
        const senderId = req.session.userId;
        
        if (!email || email.trim() === '') {
            return res.redirect('/student/profile?error=missing_email');
        }
        
        db.get('SELECT id FROM invitations WHERE sender_id = ? AND recipient_email = ?', [senderId, email.trim().toLowerCase()], (err, existing) => {
            if (existing) {
                return res.redirect('/student/profile?error=already_invited');
            }
            
            db.run('INSERT INTO invitations (sender_id, recipient_email) VALUES (?, ?)', [senderId, email.trim().toLowerCase()], async (err) => {
                if (err) {
                    console.error('StudentController.inviteFriend Error:', err);
                    return res.redirect('/student/profile?error=server_error');
                }
                
                db.get('SELECT name FROM users WHERE id = ?', [senderId], async (err, user) => {
                    const senderName = user ? user.name : 'صديقك';
                    const refLink = `${process.env.BASE_URL || `${req.protocol}://${req.get('host')}`}/register?ref=${senderId}`;
                    
                    await emailService.sendInvitationEmail(email.trim().toLowerCase(), senderName, refLink);
                    res.redirect('/student/profile?success=invitation_sent');
                });
            });
        });
    }

    // 5. Mise à jour Profil & Mot de passe
    static async updateProfile(req, res) {
        const userId = req.session.userId;
        const { name, parent_phone, parent_pin, current_password, new_password } = req.body;
        
        db.get('SELECT * FROM users WHERE id = ?', [userId], async (err, user) => {
            if (err || !user) return res.redirect('/student/profile?error=server_error');
            
            if (current_password && new_password) {
                const match = await bcrypt.compare(current_password, user.password);
                if (!match) {
                    return res.redirect('/student/profile?error=wrong_password');
                }
                
                try {
                    const hashedPassword = await bcrypt.hash(new_password, 10);
                    db.run('UPDATE users SET parent_phone = ?, parent_pin = ?, password = ? WHERE id = ?', 
                        [parent_phone || null, parent_pin || null, hashedPassword, userId], (err) => {
                            if (err) return res.redirect('/student/profile?error=server_error');
                            res.redirect('/student/profile?success=profile_updated');
                        });
                } catch (e) {
                    res.redirect('/student/profile?error=server_error');
                }
            } else {
                db.run('UPDATE users SET parent_phone = ?, parent_pin = ? WHERE id = ?', 
                    [parent_phone || null, parent_pin || null, userId], (err) => {
                        if (err) return res.redirect('/student/profile?error=server_error');
                        res.redirect('/student/profile?success=profile_updated');
                    });
            }
        });
    }

    // 6. Formulaire d'envoi de preuve de paiement
    static getPaymentForm(req, res) {
        const userId = req.session.userId;
        db.all("SELECT `key`, value FROM settings WHERE `key` IN ('ccp_name', 'ccp_number', 'ccp_key', 'ccp_account', 'baridimob_rip')", [], (errSettings, setRows) => {
            const settingsMap = {};
            if (setRows) setRows.forEach(r => settingsMap[r.key] = r.value);

            let ccpName = settingsMap.ccp_name || 'الأستاذة بولقرون (BOULAKROUNE)';
            let ccpNumber = settingsMap.ccp_number || '0025849120';
            let ccpKey = settingsMap.ccp_key || '45';
            let baridimobRip = settingsMap.baridimob_rip || '00799999002584912045';

            if (!settingsMap.ccp_number && settingsMap.ccp_account) {
                const numMatch = settingsMap.ccp_account.match(/(\d{6,14})/);
                const keyMatch = settingsMap.ccp_account.match(/clé\s*:?\s*(\d{1,3})/i) || settingsMap.ccp_account.match(/(?:^|\s)(\d{1,3})(?:\s|$)/);
                if (numMatch) ccpNumber = numMatch[1];
                if (keyMatch) ccpKey = keyMatch[1];
            }

            db.all('SELECT * FROM plans', [], (err, plans) => {
                db.all('SELECT level FROM subscriptions WHERE user_id = ? AND (expires_at > datetime("now") OR expires_at IS NULL)', [userId], (err, subs) => {
                    db.all('SELECT level, COUNT(*) as count FROM subscriptions WHERE (expires_at > datetime("now") OR expires_at IS NULL) GROUP BY level', [], (err, activeCounts) => {
                        const activeCountMap = {};
                        if (activeCounts) activeCounts.forEach(c => { activeCountMap[c.level.toString()] = c.count; });
                        
                        const fullLevels = [];
                        if (plans) {
                            plans.forEach(p => {
                                const activeCount = activeCountMap[p.level.toString()] || 0;
                                const maxSubscribers = p.max_subscribers || 50;
                                if (activeCount >= maxSubscribers) fullLevels.push(p.level.toString());
                            });
                        }

                        const activeSubLevels = subs ? subs.map(s => s.level.toString()) : [];
                        
                        db.all('SELECT * FROM payment_proofs WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, paymentHistory) => {
                            res.render('student/payment', { 
                                title: 'إرسال إثبات الدفع', 
                                plans: plans || [],
                                success: req.query.success,
                                error: req.query.error,
                                activeSubLevels: activeSubLevels,
                                fullLevels: fullLevels,
                                paymentHistory: paymentHistory || [],
                                ccpName: ccpName,
                                ccpNumber: ccpNumber,
                                ccpKey: ccpKey,
                                baridimobRip: baridimobRip
                            });
                        });
                    });
                });
            });
        });
    }
}

module.exports = StudentController;
