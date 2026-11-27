const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../models/db');
const { upload } = require('../middlewares/uploadMiddleware');
const { requireFeature } = require('../services/featureToggleService');
const { doubleCsrfProtection } = require('../middlewares/csrf');
const { validateUploadSecurity } = require('../middlewares/securityUpload');

// ==========================================================
// SYSTEME DE DEVOIRS ET CORRECTION AUTOMATIQUE IA (ETUDIANT)
// ==========================================================

// GET /student/assignments — Liste des exercices attribués à l'étudiant
router.get('/assignments', (req, res) => {
    const user = res.locals.studentUser;
    const userLevel = user.level || '1';

    let query = `
        SELECT a.*, l.title as lesson_title,
               s.id as submission_id, s.score, s.status as submission_status, s.submitted_at
        FROM assignments a
        LEFT JOIN lessons l ON a.lesson_id = l.id
        LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.user_id = ?
        WHERE a.level = ? OR a.level = 'all'
        ORDER BY a.id DESC
    `;

    let params = [user.id, userLevel];
    if (user.role === 'admin' || userLevel === 'all') {
        query = `
            SELECT a.*, l.title as lesson_title,
                   s.id as submission_id, s.score, s.status as submission_status, s.submitted_at
            FROM assignments a
            LEFT JOIN lessons l ON a.lesson_id = l.id
            LEFT JOIN assignment_submissions s ON s.assignment_id = a.id AND s.user_id = ?
            ORDER BY a.id DESC
        `;
        params = [user.id];
    }

    db.all(query, params, (err, assignments) => {
        res.render('student/assignments', {
            title: 'تماريني وتصحيح الذكاء الاصطناعي',
            studentUser: user,
            assignments: assignments || []
        });
    });
});

// GET /student/assignment/:id — Consulter un devoir et sa correction IA
router.get('/assignment/:id', (req, res) => {
    const assignmentId = req.params.id;
    const user = res.locals.studentUser;

    db.get('SELECT a.*, l.title as lesson_title FROM assignments a LEFT JOIN lessons l ON a.lesson_id = l.id WHERE a.id = ?', [assignmentId], (err, assignment) => {
        if (err || !assignment) return res.redirect('/student/assignments');

        // Vérifier l'accès selon le rôle ou l'abonnement actif au niveau
        const isPrivileged = req.session && (req.session.role === 'admin' || req.session.role === 'teacher');
        const hasSub = isPrivileged || assignment.level === 'all' || (res.locals.activeSubscriptions && res.locals.activeSubscriptions.some(s => s.level === assignment.level || s.level === 'all'));

        if (!hasSub) {
            return res.redirect('/student/assignments?error=subscription_required');
        }

        proceedToRender(assignment);

        function proceedToRender(assignmentObj) {
            db.get('SELECT * FROM assignment_submissions WHERE assignment_id = ? AND user_id = ?', [assignmentId, user.id], (err2, submission) => {
                let feedback = null;
                if (submission && submission.ai_feedback_json) {
                    try {
                        feedback = JSON.parse(submission.ai_feedback_json);
                    } catch(e) {
                        feedback = null;
                    }
                }

                res.render('student/assignment_view', {
                    title: 'حل التمرين - ' + assignmentObj.title,
                    studentUser: user,
                    assignment: assignmentObj,
                    submission: submission || null,
                    feedback
                });
            });
        }
    });
});

// POST /student/assignment/:id/submit — Soumettre sa réponse et recevoir la correction IA instantanée
router.post('/assignment/:id/submit', (req, res, next) => {
    upload.single('attachment')(req, res, async (err) => {
        if (err) return res.redirect('back?error=upload_error');
        await new Promise(resolve => validateUploadSecurity(req, res, resolve));

        if (err) {
            console.error("Assignment upload error:", err.message);
            return res.redirect(`/student/assignment/${req.params.id}?error=invalid_file`);
        }
        next();
    });
}, doubleCsrfProtection, async (req, res) => {
    const assignmentId = req.params.id;
    const user = res.locals.studentUser;
    const rawAnswer = req.body.student_answer;
    const attachmentUrl = req.file ? `/uploads/receipts/${req.file.filename}` : null;
    const student_answer = (rawAnswer && rawAnswer.trim().length > 0) ? rawAnswer.trim() : (attachmentUrl ? 'إجابة مرفقة كملف / صورة (ورقة المحاولة المرفقة أسفله).' : '');

    if ((!rawAnswer || rawAnswer.trim().length === 0) && !attachmentUrl) {
        return res.redirect(`/student/assignment/${assignmentId}?error=empty_answer`);
    }

    db.get('SELECT * FROM assignments WHERE id = ?', [assignmentId], async (err, assignment) => {
        if (err || !assignment) return res.redirect('/student/assignments');

        // Check if submission already exists
        db.get('SELECT id FROM assignment_submissions WHERE assignment_id = ? AND user_id = ?', [assignmentId, user.id], async (err2, existingSub) => {
            const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

            // Fetch Gemini API Key and AI Correction Enabled setting from settings DB
            db.all('SELECT `key`, value FROM settings WHERE `key` IN (?, ?)', ['gemini_api_key', 'ai_correction_enabled'], async (err3, settingsRows) => {
                const settingsMap = {};
                if (settingsRows) settingsRows.forEach(r => settingsMap[r.key] = r.value);
                const apiKey = settingsMap['gemini_api_key'] || process.env.GEMINI_API_KEY;
                const isCorrectionEnabled = settingsMap['ai_correction_enabled'] !== '0';

                let score = null;
                let aiFeedbackJson = null;
                let finalStatus = (isCorrectionEnabled && apiKey) ? 'graded_by_ai' : 'submitted';

                if (isCorrectionEnabled && apiKey) {
                    score = 0;
                    try {
                        const geminiService = require('../services/geminiService');

                        const systemPromptText = `أنت أستاذ رياضيات جزائري خبير ومصحح نموذجي في امتحانات البكالوريا والثانوي (أكاديمية الأستاذة بولقرون للرياضيات).
مهامك: تقييم وتصحيح محاولة الطالب في التمرين المرفق بدقة وبيداعوجية، وإعطائه علامة مستحقة من ${assignment.max_score || 20.0}.

📋 نص التمرين الأصلي:
${assignment.statement}

🔑 الحل النموذجي والعناصر المقبولة للإجابة:
${assignment.model_solution || 'راجع الملف المرفق.'}

✍️ إجابة الطالب المراد تصحيحها:
${student_answer}

اسم الطالب: ${user.name}
المستوى: ${assignment.level}

⚠️ المطلوب منك إرجاعه حصرياً بتنسيق JSON (بدون أي نص خارجي أو مقدمات) بالشكل التالي:
{
  "score": 15.5,
  "max_score": ${assignment.max_score || 20.0},
  "summary": "ملخص عام للتقييم والتنويه بالجهد المبذول",
  "strengths": ["نقطة قوة 1", "نقطة قوة 2"],
  "mistakes": ["ملاحظة أو خطأ 1", "ملاحظة أو خطأ 2"],
  "step_by_step_corrections": [
    {
      "step": "السؤال 1",
      "earned": 5.0,
      "max": 5.0,
      "comment": "ملاحظة تفصيلية وتصحيح إن وجد"
    }
  ],
  "advice": "نصيحة بيداغوجية موجهة للطالب لتفادي الأخطاء مستقبلاً"
}

ملاحظات هامة:
- قم بكتابة العلاقات والمعادلات الرياضية باستخدام تنسيق LaTeX (مثل $f'(x) = 2x e^x$).
- كن عادلاً ومشجعاً وموضوعياً في منح العلامات بناءً على مدى مطابقة الإجابة للحل النموذجي.`;

                        const promptParts = [{ text: systemPromptText }];
                        const fs = require('fs');
                        const path = require('path');

                        // 1. Read and attach Énoncé file
                        if (assignment.attachment_url) {
                            const filePath = path.join(__dirname, '../public', assignment.attachment_url);
                            if (fs.existsSync(filePath)) {
                                const ext = path.extname(filePath).toLowerCase();
                                let mimeType = 'application/pdf';
                                if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                                else if (ext === '.png') mimeType = 'image/png';

                                const fileData = fs.readFileSync(filePath).toString("base64");
                                promptParts.push({
                                    inlineData: {
                                        data: fileData,
                                        mimeType
                                    }
                                });
                                promptParts.push({ text: "📋 الملف المرفق أعلاه هو نص التمرين والأسئلة الأصلي (Énoncé) الذي يحتوي على جميع الأسئلة والمعطيات والرسومات المنشورة من طرف الأستاذ." });
                            }
                        }

                        // 2. Read and attach Corrigé Type file
                        if (assignment.model_solution_pdf) {
                            const filePath = path.join(__dirname, '../public', assignment.model_solution_pdf);
                            if (fs.existsSync(filePath)) {
                                const ext = path.extname(filePath).toLowerCase();
                                let mimeType = 'application/pdf';
                                if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                                else if (ext === '.png') mimeType = 'image/png';

                                const fileData = fs.readFileSync(filePath).toString("base64");
                                promptParts.push({
                                    inlineData: {
                                        data: fileData,
                                        mimeType
                                    }
                                });
                                promptParts.push({ text: "🔑 الملف المرفق أعلاه هو الحل النموذجي والعناصر المقبولة للإجابة (Corrigé Type) المعتمدة من طرف الأستاذ لتقييم محاولة الطالب بناءً عليه." });
                            }
                        }

                        // 3. Read and attach Student's Answer File
                        if (attachmentUrl) {
                            const filePath = path.join(__dirname, '../public', attachmentUrl);
                            if (fs.existsSync(filePath)) {
                                const ext = path.extname(filePath).toLowerCase();
                                let mimeType = 'application/pdf';
                                if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                                else if (ext === '.png') mimeType = 'image/png';

                                const fileData = fs.readFileSync(filePath).toString("base64");
                                promptParts.push({
                                    inlineData: {
                                        data: fileData,
                                        mimeType
                                    }
                                });
                                promptParts.push({ text: "✍️ الملف المرفق أعلاه هو ورقة محاولة إجابة الطالب المرفقة مع الإجابة النصية." });
                            }
                        }

                        const { text } = await geminiService.generateWithFallback({
                            apiKey,
                            content: promptParts
                        });

                        const jsonMatch = text.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            const evalData = JSON.parse(jsonMatch[0]);
                            score = parseFloat(evalData.score) || 0;
                            aiFeedbackJson = JSON.stringify(evalData);
                        } else {
                            aiFeedbackJson = JSON.stringify({ score: 10, max_score: assignment.max_score || 20, summary: text, strengths: [], mistakes: [], step_by_step_corrections: [], advice: "" });
                        }
                    } catch(e) {
                        console.error("AI correction error:", e);
                        aiFeedbackJson = JSON.stringify({ score: 0, max_score: assignment.max_score || 20, summary: "تم تسجيل إجابتك، وسيتم تصحيحها قريباً من طرف الأستاذ.", strengths: [], mistakes: [], step_by_step_corrections: [], advice: "" });
                    }
                }

                if (existingSub) {
                    db.run(
                        `UPDATE assignment_submissions SET student_answer = ?, attachment_url = ?, score = ?, ai_feedback_json = ?, status = ?, graded_at = ? WHERE id = ?`,
                        [student_answer.trim(), attachmentUrl || existingSub.attachment_url, score, aiFeedbackJson, finalStatus, now, existingSub.id],
                        (err4) => {
                            res.redirect(`/student/assignment/${assignmentId}?success=submitted`);
                        }
                    );
                } else {
                    db.run(
                        `INSERT INTO assignment_submissions (assignment_id, user_id, student_answer, attachment_url, score, ai_feedback_json, status, submitted_at, graded_at)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [assignmentId, user.id, student_answer.trim(), attachmentUrl, score, aiFeedbackJson, finalStatus, now, now],
                        (err4) => {
                            // Award XP points (Score * 5) if score available
                            if (score && score > 0) {
                                const earnedXp = Math.floor(score * 5);
                                if (earnedXp > 0) {
                                    db.run('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [earnedXp, user.id]);
                                }
                            }
                            res.redirect(`/student/assignment/${assignmentId}?success=submitted`);
                        }
                    );
                }
            });
        });
    });
});

// GET /student/leaderboard — Leadeboard system
router.get('/leaderboard', requireFeature('feature_leaderboard', 'لوحة المتصدرين'), (req, res) => {
    const user = res.locals.studentUser;
    const userLevel = user.level || '3';
    
    db.all(`
        SELECT id, name, xp_points 
        FROM users 
        WHERE role = 'student' AND level = ? 
        ORDER BY xp_points DESC 
        LIMIT 10
    `, [userLevel], (err, topStudents) => {
        db.get(`
            SELECT COUNT(*) + 1 as rank 
            FROM users 
            WHERE role = 'student' AND level = ? AND xp_points > ?
        `, [userLevel, user.xp_points || 0], (err, rankRow) => {
            const userRank = rankRow ? rankRow.rank : '-';
            res.render('student/leaderboard', {
                title: 'سجل فرسان الرياضيات',
                studentUser: user,
                topStudents: topStudents || [],
                userRank: userRank
            });
        });
    });
});

// ==========================================
// PHASE 4: MOCK EXAMS (BAC BLANC) STUDENT ROUTES
// ==========================================

// GET /student/mock_exams - Liste des examens blancs disponibles
// GET /student/mock_exams - Liste des examens blancs disponibles
router.get('/mock_exams', (req, res) => {
    const user = res.locals.studentUser;
    
    // Restriction: seul le niveau 3AS (BAC) et les admins ont accès à la section بكالوريا تجريبي
    if (user.role !== 'admin' && String(user.level) !== '3') {
        return res.redirect('/student');
    }
    
    // Get mock exams for this level or 'all'
    const query = `
        SELECT m.*, s.status as submission_status, s.score, s.id as submission_id
        FROM mock_exams m
        LEFT JOIN mock_exam_submissions s ON s.mock_exam_id = m.id AND s.user_id = ?
        WHERE m.level = ? OR m.level = 'all'
        ORDER BY m.created_at DESC
    `;
    
    db.all(query, [user.id, user.level || '3'], (err, mock_exams) => {
        res.render('student/mock_exams', {
            title: 'الامتحانات التجريبية (بكالوريا تجريبي)',
            studentUser: user,
            mock_exams: mock_exams || []
        });
    });
});

// GET /student/mock_exam/:id - Consulter un examen blanc
router.get('/mock_exam/:id', (req, res) => {
    const mockExamId = req.params.id;
    const user = res.locals.studentUser;
    
    if (user.role !== 'admin' && String(user.level) !== '3') {
        return res.redirect('/student');
    }
    
    db.get('SELECT * FROM mock_exams WHERE id = ?', [mockExamId], (err, mock_exam) => {
        if (err || !mock_exam) return res.redirect('/student/mock_exams');
        
        db.get('SELECT * FROM mock_exam_submissions WHERE mock_exam_id = ? AND user_id = ?', [mockExamId, user.id], (err2, submission) => {
            let feedback = null;
            if (submission && submission.ai_feedback_json) {
                try {
                    feedback = JSON.parse(submission.ai_feedback_json);
                } catch(e) {
                    feedback = null;
                }
            }

            res.render('student/mock_exam_view', {
                title: 'امتحان تجريبي - ' + mock_exam.title,
                studentUser: user,
                mock_exam,
                submission: submission || null,
                feedback
            });
        });
    });
});

// POST /student/mock_exam/:id/submit - Soumettre l'examen et recevoir la correction IA instantanée
router.post('/mock_exam/:id/submit', upload.single('attachment'), doubleCsrfProtection, validateUploadSecurity, async (req, res) => {
    const mockExamId = req.params.id;
    const user = res.locals.studentUser;
    const attachmentUrl = req.file ? `/uploads/receipts/${req.file.filename}` : null;

    if (!attachmentUrl) {
        return res.redirect(`/student/mock_exam/${mockExamId}?error=empty_answer`);
    }

    db.get('SELECT * FROM mock_exams WHERE id = ?', [mockExamId], async (err, mock_exam) => {
        if (err || !mock_exam) return res.redirect('/student/mock_exams');

        db.get('SELECT id FROM mock_exam_submissions WHERE mock_exam_id = ? AND user_id = ?', [mockExamId, user.id], async (err2, existingSub) => {
            const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

            // Fetch Gemini API Key from settings DB
            db.get('SELECT value FROM settings WHERE `key` = ?', ['gemini_api_key'], async (err3, keyRow) => {
                const apiKey = (keyRow && keyRow.value) ? keyRow.value : process.env.GEMINI_API_KEY;

                let score = 0;
                let aiFeedbackJson = null;

                if (apiKey) {
                    try {
                        const geminiService = require('../services/geminiService');

                        const systemPromptText = `أنت مصحح امتحانات بكالوريا جزائري خبير.
مهمتك: تقييم وتصحيح ورقة إجابة الطالب المرفقة (صورة أو PDF) للامتحان التجريبي، بناءً على الحل النموذجي.
ستعطي للطالب علامة من 20.

🔑 الحل النموذجي والعناصر المقبولة:
${mock_exam.model_solution_text || 'لا يوجد نص. اعتمد على الملف النموذجي إن وجد.'}

اسم الطالب: ${user.name}
مستوى الامتحان: ${mock_exam.level}

⚠️ المطلوب منك إرجاعه حصرياً بتنسيق JSON (بدون أي نص خارجي):
{
  "score": 14.5,
  "max_score": 20,
  "summary": "ملخص عام للتقييم والتنويه بالجهد المبذول",
  "strengths": ["نقطة قوة 1", "نقطة قوة 2"],
  "mistakes": ["ملاحظة أو خطأ 1"],
  "step_by_step_corrections": [
    { "step": "التمرين الأول", "earned": 4.5, "max": 6.0, "comment": "ملاحظة تفصيلية..." }
  ],
  "advice": "نصيحة بيداغوجية موجهة للطالب"
}`;

                        const promptParts = [{ text: systemPromptText }];

                        // Append Student Answer File
                        const fs = require('fs');
                        const path = require('path');
                        const studentAnswerPath = path.join(__dirname, '../public', attachmentUrl);
                        
                        if (fs.existsSync(studentAnswerPath)) {
                            const ext = path.extname(studentAnswerPath).toLowerCase();
                            let mimeType = 'application/pdf';
                            if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                            else if (ext === '.png') mimeType = 'image/png';

                            const fileData = fs.readFileSync(studentAnswerPath).toString("base64");
                            promptParts.push({
                                inlineData: { data: fileData, mimeType }
                            });
                            promptParts.push({ text: "ورقة إجابة الطالب مرفقة أعلاه. قم بتصحيحها." });
                        }

                        // Append Model Solution PDF if exists
                        if (mock_exam.model_solution_pdf) {
                            const solutionPath = path.join(__dirname, '../public', mock_exam.model_solution_pdf);
                            if (fs.existsSync(solutionPath)) {
                                const ext = path.extname(solutionPath).toLowerCase();
                                let mimeType = 'application/pdf';
                                if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
                                else if (ext === '.png') mimeType = 'image/png';

                                const fileData = fs.readFileSync(solutionPath).toString("base64");
                                promptParts.push({
                                    inlineData: { data: fileData, mimeType }
                                });
                                promptParts.push({ text: "الملف المرفق الأخير هو الحل النموذجي. اعتمد عليه لتصحيح ورقة الطالب." });
                            }
                        }

                        const { text } = await geminiService.generateWithFallback({
                            apiKey,
                            content: promptParts
                        });

                        const jsonMatch = text.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            const evalData = JSON.parse(jsonMatch[0]);
                            score = parseFloat(evalData.score) || 0;
                            aiFeedbackJson = JSON.stringify(evalData);
                        } else {
                            aiFeedbackJson = JSON.stringify({ score: 10, max_score: 20, summary: text, strengths: [], mistakes: [], step_by_step_corrections: [], advice: "" });
                        }
                    } catch(e) {
                        console.error("AI correction error (Mock Exam):", e);
                        aiFeedbackJson = JSON.stringify({ score: 0, max_score: 20, summary: "تم تسجيل إجابتك، وسيتم تصحيحها قريباً.", strengths: [], mistakes: [], step_by_step_corrections: [], advice: "" });
                    }
                }

                if (existingSub) {
                    db.run(
                        `UPDATE mock_exam_submissions SET attachment_url = ?, score = ?, ai_feedback_json = ?, status = 'graded_by_ai', graded_at = ? WHERE id = ?`,
                        [attachmentUrl || existingSub.attachment_url, score, aiFeedbackJson, now, existingSub.id],
                        (err4) => {
                            res.redirect(`/student/mock_exam/${mockExamId}?success=submitted`);
                        }
                    );
                } else {
                    db.run(
                        `INSERT INTO mock_exam_submissions (mock_exam_id, user_id, attachment_url, score, ai_feedback_json, status, submitted_at, graded_at)
                         VALUES (?, ?, ?, ?, ?, 'graded_by_ai', ?, ?)`,
                        [mockExamId, user.id, attachmentUrl, score, aiFeedbackJson, now, now],
                        (err4) => {
                            // Award XP points (Score * 5)
                            const earnedXp = Math.floor(score * 5);
                            if (earnedXp > 0) {
                                db.run('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [earnedXp, user.id]);
                            }
                            res.redirect(`/student/mock_exam/${mockExamId}?success=submitted`);
                        }
                    );
                }
            });
        });
    });
});


module.exports = router;
