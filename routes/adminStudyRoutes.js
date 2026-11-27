const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const { upload } = require('../middlewares/uploadMiddleware');


// --- Gestion de la Bibliothèque (Downloads) ---
router.get('/downloads', isAdmin, (req, res) => {
    db.all('SELECT * FROM downloads ORDER BY created_at DESC', (err, downloads) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Erreur de base de données");
        }
        res.render('admin/downloads', { title: 'مكتبة الملفات', currentPath: '/admin/downloads', downloads });
    });
});

router.post('/downloads', isAdmin, upload.fields([{ name: 'pdf', maxCount: 1 }]), (req, res) => {
    const { title, description, level } = req.body;
    let fileUrl = '';
    
    if (req.files && req.files['pdf']) {
        fileUrl = '/uploads/pdfs/' + req.files['pdf'][0].filename;
    } else {
        return res.status(400).send("Fichier PDF requis");
    }

    db.run('INSERT INTO downloads (title, description, level, file_url, is_free) VALUES (?, ?, ?, ?, ?)',
        [title, description, level, fileUrl, 1], (err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/admin/downloads');
    });
});

router.post('/downloads/delete/:id', isAdmin, (req, res) => {
    const id = req.params.id;
    db.get('SELECT file_url FROM downloads WHERE id = ?', [id], (err, row) => {
        if (row && row.file_url) {
            const filePath = path.join(__dirname, '../public', row.file_url);
            const fs = require('fs');
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') console.error(err);
            });
        }
        db.run('DELETE FROM downloads WHERE id = ?', [id], () => {
            res.redirect('/admin/downloads');
        });
    });
});

// ==========================================================
// SYSTEME DE CORRECTION AUTOMATIQUE DES EXERCICES PAR L'IA
// & PHASE 4: MOCK EXAMS (BAC BLANC) ADMIN ROUTES
// Sous-routeur modulaire délégué dans routes/adminExamRoutes.js
// ==========================================================
const adminExamRoutes = require('./adminExamRoutes');
router.use(adminExamRoutes);

// ==========================================
// PHASE 5: FLASHCARDS (SPACED REPETITION) ADMIN ROUTES
// ==========================================

// GET /admin/flashcards - Liste des flashcards
router.get('/flashcards', isAdmin, (req, res) => {
    db.all(`
        SELECT f.*, l.title as lesson_title 
        FROM flashcards f
        LEFT JOIN lessons l ON f.lesson_id = l.id
        ORDER BY f.created_at DESC
    `, [], (err, flashcards) => {
        db.all('SELECT id, title FROM lessons ORDER BY title ASC', [], (err2, lessons) => {
            // ✅ FIX #12: Passer uniquement les données nécessaires à la vue (pas req entier)
            res.render('admin/flashcards', {
                title: 'إدارة البطاقات التعليمية (Flashcards)',
                currentPath: '/admin/flashcards',
                flashcards: flashcards || [],
                lessons: lessons || [],
                successMsg: req.query.success || null,
                seedCount: req.query.count ? parseInt(req.query.count, 10) : 0,
                errorMsg: req.query.error || null
            });
        });
    });
});

// POST /admin/flashcards/seed-defaults - Insérer des flashcards de mathématiques par défaut
router.post('/flashcards/seed-defaults', isAdmin, async (req, res) => {
    const defaultFlashcards = [
        { q: "ما هي مبرهنة القيم المتوسطة (TVI) للدوال المستمرة؟", a: "إذا كانت الدالة f مستمرة ورتيبة تماماً على المجال [a, b] وكان العدد k محصوراً بين f(a) و f(b)، فإن المعادلة f(x) = k تقبل حلاً وحيداً α في المجال [a, b].", level: "3" },
        { q: "ما هي النهايات الشهيرة للدالة الأسية بجوار 0 و -∞ و +∞؟", a: "• lim (x→+∞) e^x / x^n = +∞\n• lim (x→-∞) x^n · e^x = 0\n• lim (x→0) (e^x - 1) / x = 1", level: "3" },
        { q: "ما هي النهايات الشهيرة للدالة اللوغاريتمية النيبيرية ln؟", a: "• lim (x→+∞) ln(x) / x^n = 0\n• lim (x→0+) x^n · ln(x) = 0\n• lim (x→0) ln(1 + x) / x = 1", level: "3" },
        { q: "ما هي عبارة الحد العام ومجموع حدود متتالية حسابية أساسها r؟", a: "• الحد العام: u_n = u_p + (n - p) · r\n• المجموع: S = (عدد الحدود) × (الحد الأول + الحد الأخير) / 2", level: "3" },
        { q: "ما هي عبارة الحد العام ومجموع حدود متتالية هندسية أساسها q ≠ 1؟", a: "• الحد العام: u_n = u_p × q^(n - p)\n• المجموع: S = الحد الأول × (1 - q^(عدد الحدود)) / (1 - q)", level: "3" },
        { q: "متى تكون المتتالية العددية (u_n) متقاربة حسب مبرهنة التقارب الرتيب؟", a: "• كل متتالية متزايدة ومحدودة من الأعلى هي متتالية متقاربة.\n• كل متتالية متناقصة ومحدودة من الأسفل هي متتالية متقاربة.", level: "3" },
        { q: "ما هي معادلة المماس (T) لمنحنى الدالة f عند النقطة ذات الفاصلة x₀؟", a: "y = f'(x₀)(x - x₀) + f(x₀)\nحيث f'(x₀) هو معامل توجيه المماس عند النقطة (x₀, f(x₀)).", level: "2" },
        { q: "كيف نحل المعادلة من الدرجة الثانية ax² + bx + c = 0 في ℝ؟", a: "نحسب المميز Δ = b² - 4ac:\n• إذا كان Δ > 0: حلان متمايزان (-b ± √Δ) / (2a)\n• إذا كان Δ = 0: حل مضاعف x₀ = -b / (2a)\n• إذا كان Δ < 0: لا توجد حلول في ℝ (توجد حلول مركبة في ℂ).", level: "1" },
        { q: "ما هي علاقة شال في الأشعة والجداء السلمي لشعاعين u و v؟", a: "• علاقة شال: AB + BC = AC\n• الجداء السلمي: u · v = ||u|| × ||v|| × cos(u, v) = xx' + yy'", level: "2" },
        { q: "ما هو دستور الاحتمالات الكلية والاحتمال الشرطي P_A(B)؟", a: "• الاحتمال الشرطي: P_A(B) = P(A ∩ B) / P(A) حيث P(A) > 0\n• حادثتان مستقلتان: P(A ∩ B) = P(A) × P(B)", level: "3" }
    ];

    try {
        let insertedCount = 0;
        for (const fc of defaultFlashcards) {
            await new Promise((resolve) => {
                db.run(
                    `INSERT INTO flashcards (question, answer, level) VALUES (?, ?, ?)`,
                    [fc.q, fc.a, fc.level],
                    (err) => { if (!err) insertedCount++; resolve(); }
                );
            });
        }
        res.redirect(`/admin/flashcards?success=seeded&count=${insertedCount}`);
    } catch (e) {
        console.error('Erreur Seed Defaults Flashcards:', e.message);
        res.redirect('/admin/flashcards?error=seed_failed');
    }
});

// POST /admin/flashcards/add - Ajouter manuellement une flashcard
router.post('/flashcards/add', isAdmin, (req, res) => {
    const { question, answer, lesson_id, level } = req.body;
    db.run(
        `INSERT INTO flashcards (question, answer, lesson_id, level) VALUES (?, ?, ?, ?)`,
        [question, answer, lesson_id || null, level || 'all'],
        (err) => {
            if (err) console.error(err);
            res.redirect('/admin/flashcards');
        }
    );
});

// POST /admin/flashcards/delete/:id - Supprimer une flashcard
router.post('/flashcards/delete/:id', isAdmin, (req, res) => {
    db.run('DELETE FROM flashcards WHERE id = ?', [req.params.id], (err) => {
        if (err) console.error(err);
        res.redirect('/admin/flashcards');
    });
});

// POST /admin/flashcards/generate - Générer des flashcards via IA
router.post('/flashcards/generate', isAdmin, async (req, res) => {
    const { topic, level } = req.body;

    db.get('SELECT value FROM settings WHERE `key` = ?', ['gemini_api_key'], async (err, row) => {
        const apiKey = (row && row.value) ? row.value : process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.redirect('/admin/flashcards?error=no_api_key');
        }

        try {
            const { GoogleGenerativeAI } = require('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey);

            // ✅ FIX #4: Valider et sanitiser topic et level pour éviter le Prompt Injection
            const ALLOWED_LEVELS = ['1', '2', '3', 'all'];
            const safeTopic = topic ? String(topic).substring(0, 200).replace(/["`\\]/g, '').trim() : 'الرياضيات (الدوال والمتتاليات)';
            const safeLevel = ALLOWED_LEVELS.includes(String(level)) ? String(level) : 'all';
            const safeLevelLabel = safeLevel === '1' ? 'السنة الأولى ثانوي' : safeLevel === '2' ? 'السنة الثانية ثانوي' : safeLevel === '3' ? 'البكالوريا' : 'الكل';

            const prompt = `أنت أستاذ رياضيات متميز للمرحلة الثانوية والبكالوريا في الجزائر (أكاديمية الأستاذة بولقرون). قم بإنشاء 5 إلى 8 بطاقات تعليمية (Flashcards) قوية ومباشرة لمراجعة الموضوع التالي: ${safeTopic}. المستهدفون هم تلاميذ التعليم الثانوي في الجزائر (مستوى: ${safeLevelLabel}).
يجب أن ترجع النتيجة كـ JSON مصفوفة بالشكل التالي فقط بدون أي نص إضافي:
[
  { "question": "السؤال الرياضي أو المبرهنة هنا؟", "answer": "الجواب المباشر والدستور الرياضي هنا." }
]`;

            const candidateModels = ['gemini-3.1-flash-lite', 'gemini-flash-latest'];
            let text = null;
            for (const modelName of candidateModels) {
                try {
                    const model = genAI.getGenerativeModel({ model: modelName });
                    const result = await model.generateContent(prompt);
                    const response = await result.response;
                    text = response.text();
                    if (text && text.trim().length > 0) break;
                } catch (errModel) {
                    console.warn(`[Flashcards AI] Model ${modelName} failed, trying next...`, errModel.message);
                }
            }

            if (!text) {
                throw new Error("No response received from AI models");
            }
            
            console.log("[Flashcards AI] Raw response length:", text.length);
            
            const match = text.match(/\[[\s\S]*\]/);
            if (match) {
                const cards = JSON.parse(match[0]);
                console.log("[Flashcards AI] Parsed", cards.length, "cards successfully");
                
                // ✅ FIX C4: db.prepare() n'existe pas dans le wrapper MySQL — utiliser db.run() en boucle
                let completed = 0;
                const total = cards.length;
                cards.forEach(card => {
                    db.run(`INSERT INTO flashcards (question, answer, level) VALUES (?, ?, ?)`,
                        [card.question, card.answer, level || 'all'],
                        () => {
                            completed++;
                            if (completed === total) {
                                res.redirect('/admin/flashcards?success=generated');
                            }
                        }
                    );
                });
            } else {
                console.error("[Flashcards AI] Could not parse JSON from response:", text.substring(0, 500));
                res.redirect('/admin/flashcards?error=ai_parse_failed');
            }
        } catch (error) {
            console.error("[Flashcards AI] Generation error:", error.message || error);
            res.redirect('/admin/flashcards?error=ai_generation_failed');
        }
    });
});

module.exports = router;
