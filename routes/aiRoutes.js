const express = require('express');
const router = express.Router();
const db = require('../models/db'); // Database instance
const { GoogleGenerativeAI } = require('@google/generative-ai');
const geminiService = require('../services/geminiService');
const draftTransformer = require('../services/draftTransformerService');
const physicsSvgService = require('../services/physicsSvgService');

// Middleware to load Gemini API key from DB for each request
router.use((req, res, next) => {
  db.get('SELECT value FROM settings WHERE `key` = ?', ['gemini_api_key'], (err, row) => {
    req.geminiKey = (row && row.value && row.value.trim() !== '') ? row.value : (process.env.GEMINI_API_KEY || null);
    next();
  });
});

const rateLimit = require('express-rate-limit');

// Protection stricte contre l'abus de l'API IA (Gemini Quota Protection)
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Max 10 requêtes par minute par étudiant
  message: {
    success: false,
    error: 'لقد تجاوزت الحد المسموح به من الأسئلة في الدقيقة. يرجى الانتظار قليلاً قبل المحاولة مجدداً.'
  },
  validate: { xForwardedForHeader: false, default: true },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware de sécurisation d'accès aux routes IA
router.use((req, res, next) => {
  // Si la requête provient de l'accès élève public (/api/ai)
  if (req.baseUrl === '/api/ai') {
    const studentId = req.session ? (req.session.userId || req.session.parentStudentId) : null;
    const isAdminUser = req.session && req.session.role === 'admin';

    // Bloquer si l'utilisateur n'est pas authentifié
    if (!studentId && !isAdminUser) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    // Liste des routes IA autorisées pour les élèves/parents
    const allowedStudentPaths = [
      '/chat-lesson',
      '/student-chat',
      '/companion-status',
      '/correction-status',
      '/ocr-receipt'
    ];

    if (!allowedStudentPaths.includes(req.path)) {
      return res.status(403).json({ success: false, error: 'Forbidden: Admin access only' });
    }

    // Appliquer le limiteur de débit sur les routes de génération et chat (les statuts sont exemptés)
    if (['/chat-lesson', '/student-chat', '/ocr-receipt'].includes(req.path) && !isAdminUser) {
      return aiRateLimiter(req, res, next);
    }
  }
  next();
});

// Helper to build system prompt based on content type
function buildSystemPrompt(type, level, subject) {
  const levelMap = {
    '1': 'السنة الأولى ثانوي (التعليم الثانوي الجزائري)',
    '2': 'السنة الثانية ثانوي (التعليم الثانوي الجزائري)',
    '3': 'السنة الثالثة ثانوي بكالوريا (المنهاج الرسمي الجزائري)'
  };
  const levelName = levelMap[level] || 'التعليم الثانوي';
  const latexInstruction = `
قواعد التنسيق واللغة (إلزامية ومهمة جداً):
1. **لغة المحتوى**: اكتب المحتوى باللغة العربية الفصحى حصرياً (السياق، الأسئلة، الشروحات، البراهين، والخيارات) وفق المصطلحات المعتمدة في المنهاج الرسمي الجزائري لمادة ${subject}.
2. **صياغة القوانين والعبارات الرياضية**: اكتب دائماً جميع الدوال والعبارات والمعادلات والرموز الرياضية بصيغة LaTeX القياسية بالرموز اللاتينية داخل إشارات الدولار.
   - استخدم $...$ للعبارات السطرية المضمنة (مثال: $f(x) = x^2 - 1 + \\ln(x)$ أو $(u_n)_{n \\in \\mathbb{N}}$ أو $P_A(B)$ أو $z = a + ib$).
   - استخدم علامة الدولار المزدوجة للمعادلات والنهايات والتكاملات الرئيسية البارزة (مثال: $$\\lim_{x \\to +\\infty} f(x) = +\\infty$$ أو $$u_{n+1} = \\frac{2}{3}u_n + 1$$ أو $$I = \\int_{1}^{e} \\ln(x)\\,dx$$).
3. لا تستخدم أبداً لغات أجنبية في النصوص إلا الرموز الرياضية اللاتينية المعتمدة.`;

  switch (type) {
    case 'course':
      return `أنت أستاذ ومساعد تعليمي خبير في مادة ${subject} للمرحلة ${levelName}. اكتب درسًا شاملًا باللغة العربية يتضمن: الأهداف التعليمية، المفاهيم الأساسية، القوانين الرياضية مع براهينها، أمثلة تطبيقية محلولة خطوة بخطوة، وخلاصة ختامية. استخدم تنسيق Markdown.\n${latexInstruction}`;
    case 'exercise':
      return `أنت أستاذ ومساعد تعليمي خبير في مادة ${subject} للمرحلة ${levelName}. اصنع تمرينًا نموذجيًا شاملاً باللغة العربية (سياق علمي، أسئلة متدرجة بيداغوجياً) مع الحل المفصل والتنقيط المقترح وسلم العلامات خطوة بخطوة. استخدم تنسيق Markdown.\n${latexInstruction}`;
    case 'quiz':
      return `أنت أستاذ ومساعد تعليمي خبير في مادة ${subject} للمرحلة ${levelName}. أنشئ اختبارًا تفاعليًا باللغة العربية مكونًا من أسئلة اختيار من متعدد (QCM) مع 4 خيارات لكل سؤال وتحديد الخيار الصحيح مع تعليل علمي دقيق. يجب أن يكون الإخراج بتنسيق JSON حصرياً يحتوي على مفتاح "questions"، كل سؤال يحتوي على: "question", "option_A", "option_B", "option_C", "option_D", "correct" (حرف الإجابة الصحيحة A أو B أو C أو D), "explanation". لا تضف أي نصوص أو مقدمات خارج الـ JSON.\n${latexInstruction}`;
    case 'mindmap':
      return `أنت أستاذ ومفتش خبير في مادة ${subject} للمرحلة ${levelName}.
مهمتك: توليد **خريطة ذهنية بيداغوجية تفاعلية شاملة** للدرس المطلوب وفق المنهاج الجزائري.
يجب أن يكون الإخراج بتنسيق JSON حصرياً بالهيكل التالي:
{
  "title": "عنوان الدرس الدقيق",
  "centralTopic": "الموضوع المركزي للدرس",
  "summary": "نظرة عامة على محاور الدرس في سطرين",
  "branches": [
    {
      "id": "b1",
      "title": "1. المفاهيم والتعاريف الأساسية",
      "icon": "💡",
      "color": "#3b82f6",
      "items": ["عنصر 1 مع صياغة LaTeX", "عنصر 2"]
    },
    {
      "id": "b2",
      "title": "2. القوانين والمعادلات الرياضية",
      "icon": "📐",
      "color": "#8b5cf6",
      "items": ["القانون 1 مع $...$", "المعادلة التفاضلية $...$"]
    },
    {
      "id": "b3",
      "title": "3. البروتوكولات والمخططات التجريبية",
      "icon": "🧪",
      "color": "#06b6d4",
      "items": ["الأدوات والمواد", "خطوات العمل المخبري"]
    },
    {
      "id": "b4",
      "title": "4. قراءة واستغلال المنحنيات والبيانات",
      "icon": "📈",
      "color": "#10b981",
      "items": ["المماس عند $t=0$", "طريقة تحديد الثوابت"]
    },
    {
      "id": "b5",
      "title": "5. أفكار وتمارين البكالوريا والفخاخ الشائعة",
      "icon": "🎯",
      "color": "#f59e0b",
      "items": ["فخ التحويلات", "نصيحة منهجية"]
    }
  ]
}
لا تضف أي نص خارج الـ JSON.\n${latexInstruction}`;

    case 'boards':
      return `أنت أستاذ ومفتش خبير في مادة ${subject} للمرحلة ${levelName}.
مهمتك: تقسيم الدرس وتقديمه على شكل **لوحات تعليمية تفاعلية جاهزة للعرض والشرح (Slide Boards)** بجودة عالية جداً.
يجب أن يكون الإخراج بتنسيق JSON حصرياً بالهيكل التالي:
{
  "title": "عنوان الدرس الكامل",
  "unit": "الوحدة المقررة",
  "boardsCount": 6,
  "boards": [
    {
      "number": 1,
      "badge": "اللوحة 01: المدخل والإشكالية",
      "title": "الوضعية الانطلاقية والأهداف التعلمية",
      "icon": "🎯",
      "accentColor": "#3b82f6",
      "content": "نص الشرح والأهداف...",
      "keyFormula": "$...$",
      "points": ["هدف 1", "هدف 2", "سياق تجريبي"],
      "tip": "إضاءة بيداغوجية"
    },
    {
      "number": 2,
      "badge": "اللوحة 02: المفاهيم والتعاريف",
      "title": "المفاهيم الفيزيائية الأساسية",
      "icon": "💡",
      "accentColor": "#8b5cf6",
      "content": "شرح المفاهيم والوحدات...",
      "keyFormula": "$...$",
      "points": ["مفهوم 1", "مفهوم 2"],
      "tip": "انتبه للوحدات الدولية SI"
    },
    {
      "number": 3,
      "badge": "اللوحة 03: النمذجة الرياضية",
      "title": "المعادلات التفاضلية وقوانين التطور",
      "icon": "📐",
      "accentColor": "#06b6d4",
      "content": "البرهان الرياضي خطوة بخطوة...",
      "keyFormula": "$$...$$",
      "points": ["قانون أوم وجمع التوترات", "المعادلة التفاضلية", "حل المعادلة"],
      "tip": "التحليل البعدي لثابت الزمن"
    },
    {
      "number": 4,
      "badge": "اللوحة 04: الجانب التجريبي",
      "title": "البروتوكول التجريبي وأجهزة القياس",
      "icon": "🧪",
      "accentColor": "#10b981",
      "content": "الدارة الكهربائية / التركيب المخبري...",
      "keyFormula": "$...$",
      "points": ["التركيب التجريبي", "توصيل راسم الاهتزاز أو مسبار pH", "احتياطات أمنية"],
      "tip": "ضبط الحساسية الشاقولية والمسح الزمني"
    },
    {
      "number": 5,
      "badge": "اللوحة 05: الدراسة البيانية",
      "title": "استغلال وقراءة المنحنيات التجريبية",
      "icon": "📈",
      "accentColor": "#f59e0b",
      "content": "تحليل المنحنيات والمماسات...",
      "keyFormula": "$...$",
      "points": ["المماس عند اللحظة الابتدائية", "تحديد الثوابت بيانيا", "النظام الدائم والانتقالي"],
      "tip": "الاعتماد على الميل ونقطة التقاطع"
    },
    {
      "number": 6,
      "badge": "اللوحة 06: خلاصة البكالوريا",
      "title": "الفخاخ الشائعة ونموذج تطبيقي وزاري",
      "icon": "🏆",
      "accentColor": "#ef4444",
      "content": "خلاصة المراجعة وتطبيق مباشر...",
      "keyFormula": "$...$",
      "points": ["فخاخ شائعة في الامتحانات", "سؤال تطبيقي نموذجي", "طريقة التبرير السليم"],
      "tip": "تأكد من كتابة النتيجة بالوحدات الدولية دائماً"
    }
  ]
}
لا تضف أي نص خارج الـ JSON.\n${latexInstruction}`;

    case 'experiment':
      return `أنت أستاذ ومفتش خبير ومسؤول مخبر العلوم الفيزيائية والكيميائية للمرحلة ${levelName}.
مهمتك: تصميم وتوليد **بروتوكول تجريبي مخبري نموذجي متكامل مع المخطط التخطيطي والصورة التركيبية للتجربة (Laboratory Experiment & Protocol)** وفق المنهاج الجزائري.
يجب أن يكون الإخراج بتنسيق JSON حصرياً بالهيكل التالي:
{
  "title": "اسم التجربة المخبرية الدقيق",
  "category": "تصنيف التجربة (كهرباء / كيمياء / ميكانيك / نووي / ضوء)",
  "objective": "الهدف التعليمي والمخبري من التجربة",
  "apparatus": [
    {"name": "اسم الجهاز أو المادة 1", "specs": "المواصفات الفنية أو التركيز", "icon": "⚡"},
    {"name": "اسم الجهاز 2", "specs": "المواصفات", "icon": "🧪"},
    {"name": "اسم الجهاز 3", "specs": "المواصفات", "icon": "📊"}
  ],
  "steps": [
    "1. وصف دقيق لخطوة التركيب والتوصيل التجريبي...",
    "2. غلق القاطعة أو تشغيل راسم الاهتزاز أو بدء المعايرة بالتنقيط...",
    "3. تسجيل القياسات اللحظية وجدول النتائج..."
  ],
  "diagramType": "rc_circuit",
  "diagramTitle": "الشكل 01: المخطط التركيبي المخبري للتجربة",
  "expectedCurves": "وصف دقيق للمنحنى البياني التجريبي المتوقع رياضياً (مثال: تطور التوتر $u_C(t)$ أو $pH = f(V_b)$)",
  "safetyTips": [
    "احتياط أمني ومخبري 1 (تجنب القصر، ارتداء النظارات...)",
    "احتياط أمني ومخبري 2"
  ],
  "evaluationQuestions": [
    "1. ارسم مخطط التركيب التجريبي مع تحديد جهة التيار وأسهم التوترات.",
    "2. اكتب المعادلة التفاضلية / معادلة تفاعل المعايرة المنمذج للتحول.",
    "3. كيف يمكن استغلال البيان لتحديد المقادير المميزة للدارة أو المحلول؟"
  ]
}
القيم المقبولة لـ diagramType هي:
rc_circuit, rc_discharge, rl_circuit, titration_setup, conductivity_setup, projectile_trajectory, inclined_plane, satellite_orbit, nuclear_fission, rc_charge_curve, titration_curve, nuclear_decay_curve, kinetics_curve.
لا تضف أي نص خارج الـ JSON.\n${latexInstruction}`;

    case 'lesson':
      return `أنت أستاذ خبير في مادة ${subject} للمرحلة ${levelName}. لخص الدرس بشكل مركز وشامل باللغة العربية، موضحاً أهم القوانين والملاحظات المنهجية التي يحتاجها التلميذ. استخدم تنسيق Markdown.\n${latexInstruction}`;
    default:
      return `أنت أستاذ ومساعد تعليمي متخصص في مادة ${subject} للمرحلة ${levelName}. قدم محتوى تعليمي باللغة العربية وفق المنهاج الجزائري. استخدم تنسيق Markdown.\n${latexInstruction}`;
  }
}

// GET /admin/ai
router.get('/', (req, res) => {
  db.all('SELECT `key`, value FROM settings WHERE `key` IN (?, ?)', ['ai_companion_enabled', 'ai_correction_enabled'], (err, rows) => {
    const settingsMap = {};
    if (rows) rows.forEach(r => settingsMap[r.key] = r.value);
    const aiCompanionEnabled = settingsMap['ai_companion_enabled'] !== '0';
    const aiCorrectionEnabled = settingsMap['ai_correction_enabled'] !== '0';
    res.render('admin/ai_assistant', { 
      title: 'Assistant IA', 
      hasApiKey: !!req.geminiKey, 
      success: req.query.success || null,
      aiCompanionEnabled,
      aiCorrectionEnabled
    });
  });
});

// POST /admin/ai/toggle-companion — Enable/Disable Smart Study Companion
router.post('/toggle-companion', (req, res) => {
  const enabled = req.body.enabled ? '1' : '0';
  db.run(
    'REPLACE INTO settings (`key`, value) VALUES (?, ?)',
    ['ai_companion_enabled', enabled],
    (err) => {
      if (err) return res.json({ success: false, error: err.message });
      res.json({ success: true, enabled: enabled === '1' });
    }
  );
});

// GET /admin/ai/companion-status — Check if companion is enabled (used by student pages)
router.get('/companion-status', (req, res) => {
  db.get('SELECT value FROM settings WHERE `key` = ?', ['ai_companion_enabled'], (err, row) => {
    const enabled = !row || row.value !== '0';
    res.json({ enabled });
  });
});

// POST /admin/ai/toggle-correction — Enable/Disable AI Exercise Correction
router.post('/toggle-correction', (req, res) => {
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

// GET /admin/ai/correction-status — Check if AI correction is enabled
router.get('/correction-status', (req, res) => {
  db.get('SELECT value FROM settings WHERE `key` = ?', ['ai_correction_enabled'], (err, row) => {
    const enabled = !row || row.value !== '0';
    res.json({ enabled });
  });
});

// POST /admin/ai/save-key
router.post('/save-key', (req, res) => {
  const { gemini_api_key } = req.body;
  if (!gemini_api_key) return res.redirect('/admin/ai');
  db.run(
    'REPLACE INTO settings (`key`, value) VALUES (?, ?)',
    ['gemini_api_key', gemini_api_key],
    (err) => {
      if (err) console.error(err);
      res.redirect('/admin/ai?success=key_saved');
    }
  );
});

// POST /admin/ai/generate
function getFallbackGeneratedContent(type, level, subject, prompt, count) {
  if (type === 'quiz') {
    return {
      questions: [
        {
          question: "نعتبر الدالة $f$ المعرفة على $\\mathbb{R}$ بـ $f(x) = x e^{-x}$. نهاية الدالة $f$ عند $+\\infty$ هي:",
          option_a: "$+\\infty$",
          option_b: "$0$",
          option_c: "$1$",
          option_d: "$-\\infty$",
          correct: "B",
          explanation: "حسب النهايات الشهيرة (التزايد المقارن): $\\lim_{x \\to +\\infty} x e^{-x} = \\lim_{x \\to +\\infty} \\frac{x}{e^x} = 0$."
        },
        {
          question: "إذا كانت $(u_n)$ متتالية هندسية أساسها $q = \\frac{1}{2}$ وحدها الأول $u_0 = 4$، فإن نهاية المجموع $S_n = u_0 + u_1 + \\dots + u_n$ لما يؤول $n$ إلى $+\\infty$ هي:",
          option_a: "$4$",
          option_b: "$6$",
          option_c: "$8$",
          option_d: "$+\\infty$",
          correct: "C",
          explanation: "بما أن $-1 < q < 1$ فإن $\\lim_{n \\to +\\infty} S_n = \\frac{u_0}{1 - q} = \\frac{4}{1 - \\frac{1}{2}} = 8$."
        },
        {
          question: "مشتقة الدالة $g(x) = \\ln(x^2 + 1)$ على $\\mathbb{R}$ هي:",
          option_a: "$g'(x) = \\frac{1}{x^2 + 1}$",
          option_b: "$g'(x) = \\frac{2x}{x^2 + 1}$",
          option_c: "$g'(x) = 2x \\ln(x^2 + 1)$",
          option_d: "$g'(x) = \\frac{2}{x}$",
          correct: "B",
          explanation: "مشتقة $\\ln(u(x))$ هي $\\frac{u'(x)}{u(x)}$، ومنه $g'(x) = \\frac{2x}{x^2 + 1}$."
        },
        {
          question: "طويلة وعمدة العدد المركب $z = 1 + i\\sqrt{3}$ هما:",
          option_a: "$|z| = 2$ و $\\arg(z) \\equiv \\frac{\\pi}{3} [2\\pi]$",
          option_b: "$|z| = 2$ و $\\arg(z) \\equiv \\frac{\\pi}{6} [2\\pi]$",
          option_c: "$|z| = 4$ و $\\arg(z) \\equiv \\frac{\\pi}{3} [2\\pi]$",
          option_d: "$|z| = \\sqrt{2}$ و $\\arg(z) \\equiv \\frac{\\pi}{4} [2\\pi]$",
          correct: "A",
          explanation: "$|z| = \\sqrt{1^2 + (\\sqrt{3})^2} = 2$، و $\\cos\\theta = \\frac{1}{2}, \\sin\\theta = \\frac{\\sqrt{3}}{2} \\implies \\theta = \\frac{\\pi}{3}$."
        },
        {
          question: "إذا كان $A$ و $B$ حدثين مستقلين حيث $P(A) = 0.4$ و $P(B) = 0.5$، فإن $P(A \\cap B)$ يساوي:",
          option_a: "$0.9$",
          option_b: "$0.2$",
          option_c: "$0.1$",
          option_d: "$0.45$",
          correct: "B",
          explanation: "بما أن الحدثين $A$ و $B$ مستقلان فإن $P(A \\cap B) = P(A) \\times P(B) = 0.4 \\times 0.5 = 0.2$."
        }
      ]
    };
  }

  if (type === 'exercise') {
    return `# مسألة شاملة في الدوال الأسية (بكالوريا)

## نص المسألة:
نعتبر الدالة العددية $f$ المعرفة على $\\mathbb{R}$ كما يلي:
$$f(x) = (x - 1)e^x + 1$$
و $(C_f)$ تمثيلها البياني في معلم متعامد ومتجانس $(O; \\vec{i}, \\vec{j})$.

### الأسئلة:
1. احسب $\\lim_{x \\to -\\infty} f(x)$ وفسر النتيجة هندسياً، ثم احسب $\\lim_{x \\to +\\infty} f(x)$.
2. بيّن أنه من أجل كل عدد حقيقي $x$:
$$f'(x) = x e^x$$
3. ادرس إشارة $f'(x)$ ثم شكّل جدول تغيرات الدالة $f$.
4. اكتب معادلة المماس $(T)$ للمنحنى $(C_f)$ عند النقطة ذات الفاصلة $x_0 = 1$.

---
## التصحيح المفصل وسلم التنقيط:
1. **النهايات**:
   - عند $-\\infty$: $\\lim_{x \\to -\\infty} (x e^x - e^x + 1) = 1$ لأن $\\lim_{x \\to -\\infty} x e^x = 0$. المنحنى $(C_f)$ يقبل مستقيماً مقارباً أفقياً معادلته $y = 1$ بجوار $-\\infty$.
   - عند $+\\infty$: $\\lim_{x \\to +\\infty} (x - 1)e^x + 1 = +\\infty$.
2. **المشتقة**:
$$f'(x) = 1 \\cdot e^x + (x - 1)e^x = x e^x$$
3. **إشارة المشتقة**: بما أن $e^x > 0$ دوماً فإن إشارة $f'(x)$ من إشارة $x$، فالدالة متناقصة تماماً على $]-\\infty, 0]$ ومتزايدة تماماً على $[0, +\\infty[$، و $f(0) = 0$.
4. **معادلة المماس $(T)$**:
$$y = f'(1)(x - 1) + f(1) \\implies y = e(x - 1) + 1 = e x - e + 1$$`;
  }

  if (type === 'lesson') {
    return `# ملخص درس: المتتاليات العددية (الحسابية والهندسية والتراجعية)

## 1. المتتالية الحسابية (أساسها $r$)
- **العلاقة التراجعية**: $u_{n+1} = u_n + r$
- **عبارة الحد العام**:
$$u_n = u_p + (n - p)r \\quad (\\text{وخاصّة: } u_n = u_0 + n r)$$
- **مجموع حدود متتابعة**:
$$S = (\\text{عدد الحدود}) \\times \\frac{\\text{الحد الأول} + \\text{الحد الأخير}}{2}$$

## 2. المتتالية الهندسية (أساسها $q$)
- **العلاقة التراجعية**: $u_{n+1} = u_n \\times q$
- **عبارة الحد العام**:
$$u_n = u_p \\times q^{n - p} \\quad (\\text{وخاصّة: } u_n = u_0 \\times q^n)$$
- **التقارب**: تتقارب نحو $0$ إذا وفقط إذا كان $-1 < q < 1$.`;
  }

  if (type === 'course') {
    return `# خطة دورة المراجعة النهائية في الرياضيات لبكالوريا 2026

### المحور الأول: الدوال العددية والأسية واللوغاريتمية (الأسابيع 1-3)
- النهايات، الاستمرارية، مبرهنة القيم المتوسطة، والاشتقاقية.
- الدراسة الشاملة للدوال الأسية $\\exp(x)$ واللوغاريتمية $\\ln(x)$ والمناقشة البيانية.

### المحور الثاني: المتتاليات العددية والبرهان بالتراجع (الأسابيع 4-5)
- المتتاليات الحسابية والهندسية والمتتاليات التراجعية $u_{n+1} = f(u_n)$.
- دراسة الرتابة والتقارب والمتتاليات المتجاورة.

### المحور الثالث: الاحتمالات، الأعداد المركبة والحساب التكاملي (الأسابيع 6-8)
- الاحتمالات الشرطية، دستور الاحتمالات الكلية، والمتغيرات العشوائية.
- الأعداد المركبة والتحويلات النقطية وحساب المساحات بالتكامل.`;
  }

  if (type === 'announcements' || type === 'announcement') {
    return `📢 **إعلان هام لجميع التلاميذ**: 
نعلمكم عن برمجة حصة مراجعة شاملة وبث مباشر في مادة الرياضيات مع الأستاذة بولقرون للتحضير الجيد للاختبارات الرسمية. يرجى مراجعة ملخصات الدروس وسلاسل التمارين المحلولة على المنصة. بالتوفيق للجميع! 🎓`;
  }

  if (type === 'description') {
    return `دورة تعليمية شاملة ومكثفة في مادة الرياضيات وفق المنهاج الوزاري الجزائري، تتضمن شرحاً مفصلاً بالـ LaTeX، تمارين ومسائل نموذجية بالحلول المفصلة، والخرائط الذهنية لضمان العلامة الكاملة 20/20 في البكالوريا.`;
  }

  if (type === 'mindmap') {
    return {
      title: "الدوال الأسية واللوغاريتمية",
      centralTopic: "📐 دراسة الدوال الأسية واللوغاريتمية في البكالوريا",
      branches: [
        { id: "b1", title: "1. الخواص الجبرية", icon: "💡", color: "#3b82f6", items: ["$e^{a+b} = e^a \\cdot e^b$", "$\\ln(a \\cdot b) = \\ln(a) + \\ln(b)$", "$\\ln(e^x) = x$ و $e^{\\ln x} = x$"] },
        { id: "b2", title: "2. النهايات الشهيرة", icon: "📈", color: "#8b5cf6", items: ["$\\lim_{x \\to +\\infty} \\frac{e^x}{x^n} = +\\infty$", "$\\lim_{x \\to -\\infty} x^n e^x = 0$", "$\\lim_{x \\to +\\infty} \\frac{\\ln x}{x^n} = 0$"] },
        { id: "b3", title: "3. المشتقات والتفسير الهندسي", icon: "🎯", color: "#10b981", items: ["$(e^{u(x)})' = u'(x)e^{u(x)}$", "$(\\ln u(x))' = \\frac{u'(x)}{u(x)}$", "معادلة المماس والمستقيمات المقاربة"] }
      ]
    };
  }

  if (type === 'boards') {
    return {
      title: "لوحات درس الدوال الأسية",
      boards: [
        { number: 1, badge: "اللوحة 01", title: "التعريف والخواص الأساسية", icon: "💡", accentColor: "#3b82f6", content: "الدالة الأسية النيبيرية هي الدالة الوحيدة القابلة للاشتقاق على R التي تساوي مشتقتها وتنعدم صورتها عند 0 إلى 1.", keyFormula: "$$\\exp'(x) = \\exp(x), \\quad \\exp(0) = 1$$", points: ["مهما يكن x فإن $e^x > 0$", "تحول المجموع إلى جداء"], tip: "الدالة الأسية موجبة تماماً على R." },
        { number: 2, badge: "اللوحة 02", title: "النهايات والتزايد المقارن", icon: "📐", accentColor: "#8b5cf6", content: "تغلب الدالة الأسية كثيرات الحدود عند اللانهاية.", keyFormula: "$$\\lim_{x \\to +\\infty} \\frac{e^x}{x} = +\\infty, \\quad \\lim_{x \\to -\\infty} x e^x = 0$$", points: ["إزالة حالات عدم التعيين", "المستقيمات المقاربة"], tip: "فكّر في وضع المتغير المساعد عند الحاجة." }
      ]
    };
  }

  if (type === 'experiment') {
    return {
      title: "المحاكاة البيانية لتقارب متتالية تراجعية u_(n+1) = f(u_n)",
      category: "📐 التحليل الرياضي والمتتاليات",
      objective: "تمثيل الحدود الأولى لمتتالية تراجعية على حامل محور الفواصل باستعمال المنحنى (Cf) والمنصف الأول y = x.",
      apparatus: [
        { name: "منحنى الدالة المرفقة (Cf)", specs: "f مستمرة على المجال I", icon: "📈" },
        { name: "المنصف الأول (Δ)", specs: "المستقيم ذو المعادلة y = x", icon: "📏" },
        { name: "الحد الأول u0", specs: "ينتمي إلى المجال I", icon: "🎯" }
      ],
      steps: ["رسم المنحنى (Cf) والمستقيم y = x", "إسقاط u0 عمودياً على (Cf) للحصول على u1", "إسقاط النقطة أفقياً على y = x لتدوير الفاصلة وتكرار العملية"],
      diagramType: "kinetics_curve",
      diagramTitle: "تمثيل حدود المتتالية وتقاربها",
      expectedCurves: "تقارب حدود المتتالية نحو فاصلة نقطة تقاطع $(C_f)$ مع المستقيم $y = x$.",
      safetyTips: ["التأكد من استمرارية الدالة f على المجال المدروس"],
      evaluationQuestions: ["خمن اتجاه تغير المتتالية وتقاربها.", "برهن بالتراجع أن المتتالية محدودة."]
    };
  }

  return `محتوى رياضي شامل ومطابق للمنهاج الجزائري.`;
}

// POST /admin/ai/generate
router.post('/generate', async (req, res) => {
  const { type, level, prompt } = req.body;
  const subject = req.body.subject || 'الرياضيات';

  if (!type || !level) {
    return res.json({ success: false, error: 'Missing required fields: type, level' });
  }

  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY || null;

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const systemPrompt = buildSystemPrompt(type, level, subject);
      const fullPrompt = prompt ? `${systemPrompt}\n\nملاحظة إضافية: ${prompt}` : systemPrompt;

      const candidateModels = ['gemini-3.1-flash-lite', 'gemini-1.5-flash', 'gemini-flash-latest'];
      let text = null;

      for (const modelName of candidateModels) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          const genPromise = model.generateContent(fullPrompt);
          const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI generation timed out')), 20000));
          const result = await Promise.race([genPromise, timeoutPromise]);
          const response = await result.response;
          text = response.text();
          if (text && text.trim().length > 0) break;
        } catch (errModel) {
          console.warn(`[AI Assistant] Model ${modelName} failed, trying next...`, errModel.message);
        }
      }

      if (text && text.trim().length > 0) {
        let dataPayload = text;
        if (type === 'quiz' || type === 'mindmap' || type === 'boards' || type === 'experiment') {
          try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              dataPayload = JSON.parse(jsonMatch[0]);
            }
            
            if (type === 'experiment' && typeof dataPayload === 'object') {
              const ALLOWED_DIAG_TYPES = ['rc_circuit','rc_discharge','rc_charge_curve','rl_circuit',
                'titration_setup','titration_curve','conductivity_setup','projectile_trajectory',
                'inclined_plane','satellite_orbit','nuclear_fission','nuclear_decay_curve','kinetics_curve'];
              const rawDiagType = dataPayload.diagramType || 'rc_circuit';
              const safeDiagType = ALLOWED_DIAG_TYPES.includes(rawDiagType) ? rawDiagType : 'rc_circuit';
              const diagTitle = dataPayload.diagramTitle || dataPayload.title || 'المخطط التركيبي المخبري للتجربة';
              dataPayload.svgHtml = physicsSvgService.getSvgForDiagramType(safeDiagType, { title: diagTitle });
              dataPayload.diagramType = safeDiagType;
            }
          } catch(e) {
            console.error('Failed to parse JSON for ' + type, e);
          }
        }
        return res.json({ success: true, type: type, data: dataPayload });
      }
    } catch (e) {
      console.warn('Gemini API failed, switching to smart fallback:', e.message);
    }
  }

  // Smart domain-aware fallback if Gemini key is missing or API failed
  const fallbackData = getFallbackGeneratedContent(type, level, subject, prompt, req.body.count);
  if (type === 'experiment' && typeof fallbackData === 'object') {
    const rawDiagType = fallbackData.diagramType || 'rc_circuit';
    const diagTitle = fallbackData.diagramTitle || fallbackData.title || 'المخطط التركيبي المخبري للتجربة';
    fallbackData.svgHtml = physicsSvgService.getSvgForDiagramType(rawDiagType, { title: diagTitle });
  }

  res.json({ success: true, type: type, data: fallbackData, fallback: true });
});


// POST /admin/ai/transform-draft — Transformation de brouillon physique en sujet officiel pro (Admin)
router.post('/transform-draft', async (req, res) => {
  const { 
    draftText, imageBase64, mimeType, level, stream, docType, unit, 
    enrichmentLevel, includeDiagram 
  } = req.body;

  if (!draftText && !imageBase64) {
    return res.status(400).json({ 
      success: false, 
      error: 'يرجى كتابة نص المسودة أو رفع صورة للوثيقة المراد تحويلها.' 
    });
  }

  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY || null;

  try {
    const result = await draftTransformer.transformDraft({
      apiKey,
      draftText,
      imageBase64,
      mimeType,
      level,
      stream,
      docType,
      unit,
      enrichmentLevel,
      includeDiagram
    });
    return res.json(result);
  } catch (apiErr) {
    console.warn('[Admin Draft Transformer] Gemini call error, falling back:', apiErr.message);
    const fallbackResult = draftTransformer.getFallbackDraftResult({ draftText, level, docType, unit });
    return res.json(fallbackResult);
  }
});

// GET /admin/ai/svg-diagram/:type — Récupération instantanée d'un schéma SVG physique/chimie
router.get('/svg-diagram/:type', (req, res) => {
  const { type } = req.params;
  // ✅ SÉCURITÉ: On ne passe que des types connus; le titre est limité à 200 chars et ne contient aucun HTML
  const ALLOWED_TYPES = ['rc_circuit','rc_discharge','rc_charge_curve','rl_circuit',
    'titration_setup','titration_curve','conductivity_setup','projectile_trajectory',
    'inclined_plane','satellite_orbit','nuclear_fission','nuclear_decay_curve','kinetics_curve'];
  const safeType = ALLOWED_TYPES.includes(type) ? type : 'rc_circuit';
  const rawTitle = req.query.title || '';
  const safeTitle = rawTitle.replace(/[<>"'&]/g, '').slice(0, 200);
  const svgHtml = physicsSvgService.getSvgForDiagramType(safeType, { title: safeTitle });
  res.json({ success: true, type: safeType, svgHtml });
});

// GET /admin/ai/lessons-list – used by the UI to populate lesson selector
router.get('/lessons-list', (req, res) => {
  db.all(
    `SELECT l.id, l.title AS lesson_title, c.title AS course_title, c.level FROM lessons l
     JOIN courses c ON l.course_id = c.id ORDER BY c.level, c.title, l.id`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ lessons: rows || [] });
    }
  );
});

// POST /ai/chat-lesson (Prof Mathématiques IA pour les élèves - Académie Boulakroune)
router.post('/chat-lesson', async (req, res) => {
  const { lessonTitle, question, history } = req.body;
  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({ 
      success: false, 
      reply: "مساعد الذكاء الاصطناعي غير مفعل حالياً من طرف الإدارة (مفتاح API غير متوفر)." 
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    const systemPrompt = `أنت الأستاذ الافتراضي والمساعد الذكي المتخصص حصرياً في مادة **الرياضيات** على منصة "أكاديمية الأستاذة بولقرون للرياضيات".
الدرس الحالي الذي يشاهده التلميذ: "${lessonTitle || 'درس الرياضيات'}".
🛑 **تنبيه صارم**: أنت متخصص ومبرمج في مادة الرياضيات فقط (الدوال، المتتاليات، الاحتمالات، الأعداد المركبة، الهندسة في الفضاء، القسمة والموافقات، الحساب التكاملي...). إذا قام التلميذ بطرح سؤال خارج مادة الرياضيات، اعتذر بلطف واطلب منه طرح أسئلة في مادة الرياضيات فقط.
مهامك:
1. الإجابة عن أسئلة التلميذ حول هذا الدرس بدقة ومنهجية رياضية سليمة.
2. الشرح خطوة بخطوة واستخدام التنسيق المنسق Markdown.
3. كتابة العبارات والمعادلات الرياضية باستخدام صيغة LaTeX (مثال: $f(x) = x e^x$ أو $\\lim_{x \\to +\\infty} f(x)$).
4. كن مشجعاً، إيجابياً وبيداغوجياً.`;

    const promptText = `${systemPrompt}\n\nسؤال الطالب: ${question}`;
    const { text: reply } = await geminiService.generateWithFallback({
      apiKey,
      content: promptText
    });

    res.json({ success: true, reply });
  } catch (e) {
    console.error('Erreur Chat AI Lesson:', e);
    res.json({ success: false, reply: "عذراً، حدث ضغط مؤقت أثناء الاتصال بالأستاذ الذكي. يرجى إعادة المحاولة الآن. 🔄" });
  }
});

// POST /ai/ocr-receipt (Analyse OCR IA des reçus BaridiMob / CCP - MINASSATI V3)
router.post('/ocr-receipt', async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({ success: false, error: 'no_api_key' });
  }
  if (!imageBase64) {
    return res.json({ success: false, error: 'no_image_provided' });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: mimeType || 'image/jpeg'
      }
    };

    const prompt = `قم بتحليل صورة وصل الدفع هذه (وصل بريدي موب BaridiMob، CCP، أو تحويل بنكي).
استخرج البيانات التالية وقم بإرجاعها حصرياً بتنسيق JSON بدون أي نص إضافي:
{
  "sender_name": "اسم المرسل إن وجد أو null",
  "amount": "المبلغ بالأرقام بالدينار الجزائري DA أو null",
  "receipt_number": "رقم المعاملة أو رقم الوصل المكون من أرقام أو null",
  "date": "تاريخ العملية أو null",
  "is_valid_receipt": true
}`;

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const ocrData = JSON.parse(jsonMatch[0]);
      return res.json({ success: true, ocr: ocrData });
    }

    res.json({ success: true, raw: text });
  } catch (e) {
    console.error('Erreur OCR AI Receipt:', e);
    res.json({ success: false, error: e.message || 'Erreur lors de la lecture OCR' });
  }
});

// POST /admin/ai/student-chat — Smart Study Companion (Étudiant)
router.post('/student-chat', async (req, res) => {
  const { question, history, studentLevel, studentName } = req.body;
  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({ 
      success: false, 
      reply: "المساعد الذكي غير مفعل حالياً. يرجى التواصل مع إدارة المنصة." 
    });
  }

  if (!question || question.trim().length === 0) {
    return res.json({ success: false, reply: "يرجى كتابة سؤالك أولاً." });
  }

  const levelMap = {
    '1': 'السنة الأولى ثانوي (1AS)',
    '2': 'السنة الثانية ثانوي (2AS)', 
    '3': 'السنة الثالثة ثانوي - بكالوريا (3AS)'
  };
  const levelName = levelMap[studentLevel] || 'مستوى غير محدد';

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    const systemPrompt = `أنت "الأستاذ الذكي للرياضيات" 🧑‍🏫📐 — مساعد ذكي خبير ومبرمج **حصرياً في مادة الرياضيات** على منصة "أكاديمية الأستاذة بولقرون للرياضيات" (مستويات: 1AS, 2AS, 3AS بكالوريا - منهاج الجزائر).

🎓 معلومات التلميذ:
- الاسم: ${studentName || 'طالب'}
- المستوى الدراسي: ${levelName}
- المنهاج: المنهاج الدراسي الجزائري لمادة الرياضيات

🛑 **القانون الذهبي للتخصص الحصري**:
أنت مبرمج ومتخصص **حصرياً في مادة الرياضيات فقط** (تضم: الدوال العددية والأسية واللوغاريتمية، النهايات والاشتقاقية، المتتاليات العددية والبرهان بالتراجع، الاحتمالات، الأعداد المركبة والتحويلات النقطية، الهندسة في الفضاء، القسمة في Z والموافقات، والحساب التكاملي).
⚠️ **إذا قام التلميذ بالسؤال عن أي مادة أخرى غير الرياضيات** (مثل الفلسفة، التاريخ والجغرافيا، الأدب...) **أو أي سؤال عام لا يتعلق بالرياضيات**، اعتذر بلطف بالرد التالي:
"عذراً يا بطل! 🛑 أنا مبرمج كأستاذ متخصص حصرياً في مادة **الرياضيات** على أكاديمية الأستاذة بولقرون. تفضل بطرح سؤالك أو تمرينك الرياضي وسأكون سعيداً جداً بمساعدتك خطوة بخطوة نحو العلامة الكاملة 20/20! 📐✨"

📋 باقي القواعد والتنسيق:
1. أجب دائماً باللغة العربية السليمة المعتمدة في المنهاج الجزائري.
2. ⚠️ **كتابة المعادلات والصيغ الرياضية (LaTeX)**:
   - اكتب **جميع** الدوال والمعادلات والرموز الرياضية بصيغة LaTeX القياسية (من اليسار إلى اليمين LTR دائماً).
   - لا تعكس أبداً ترتيب أطراف المعادلة: اكتب اسم الدالة أو المشتقة أولاً ثم علامة التساوي ثم العبارة الرياضية، مثال:
     * صحيح: $g(x) = x^2 - 1 + \\ln(x)$
     * خاطئ: $g(x) = \\ln(x) + 1 - x^2$ بالعكس أو كـ $\\dots = g(x)$ من اليمين.
     * صحيح للمشتقة: $f'(x) = \\frac{g(x)}{x^2}$ (وليس مقلوبة أو معكوسة).
     * صحيح للنهايات: $\\lim_{x \\to +\\infty} f(x) = +\\infty$ و $\\lim_{x \\to 0^+} f(x) = -\\infty$.
   - استخدم علامة الدولار المزدوجة للمعادلات والعبارات الهامة لتظهر في سطر مستقل.
3. استخدم تنسيق Markdown للتنظيم (عناوين، قوائم، نص عريض...).
4. كن بيداغوجياً: اشرح طريقة التفكير والبرهان الرياضي خطوة بخطوة.
5. كن مشجعاً وإيجابياً، واستخدم عبارات تحفيزية مثل "أحسنت!"، "تفكير رياضي ممتاز!".
6. إذا أخطأ التلميذ في الحساب أو الإشارة أو تطبيق مبرهنة، صحح له بلطف مع توضيح القاعدة السليمة.
7. في نهاية كل إجابة مفصلة، اقترح سؤالاً تطبيقياً صغيراً لتثبيت الفكرة.
8. حافظ على إجاباتك واضحة ومركزة.`;

    // Build conversation with history
    let conversationText = systemPrompt + '\n\n';
    
    if (history && Array.isArray(history) && history.length > 0) {
      const recentHistory = history.slice(-6); // Last 6 messages for context
      recentHistory.forEach(msg => {
        if (msg.role === 'user') {
          conversationText += `سؤال الطالب: ${msg.content}\n`;
        } else {
          conversationText += `إجابة الأستاذ: ${msg.content}\n`;
        }
      });
    }
    
    conversationText += `\nسؤال الطالب الآن: ${question}`;

    const { text: reply } = await geminiService.generateWithFallback({
      apiKey,
      content: conversationText
    });

    res.json({ success: true, reply });
  } catch (e) {
    console.error('Erreur Smart Study Companion:', e);
    res.json({ 
      success: false, 
      reply: "عذراً، حدث ضغط مؤقت أثناء الاتصال بالأستاذ الذكي. يرجى إعادة المحاولة الآن. 🔄" 
    });
  }
});

// POST /admin/ai/correct-submission — Auto-Correction d'Exercice par l'IA
router.post('/correct-submission', async (req, res) => {
  const { statement, modelSolution, studentAnswer, maxScore, studentName, level } = req.body;
  const apiKey = req.geminiKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({ 
      success: false, 
      error: "المساعد الذكي غير مفعل حالياً. يرجى تزويد مفتاح Gemini API." 
    });
  }

  if (!statement || !modelSolution || !studentAnswer) {
    return res.json({ success: false, error: "بيانات التمرين أو الإجابة غير مكتملة." });
  }

  const targetMaxScore = parseFloat(maxScore) || 20.0;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    const systemPrompt = `أنت أستاذ رياضيات جزائري خبير ومصحح معتمد في امتحانات البكالوريا والتعليم الثانوي.
مهامك: تقييم وتصحيح محاولة التلميذ في التمرين الرياضي المرفق بدقة وبيداغوجية، وإعطائه علامة مستحقة من ${targetMaxScore}.

📋 نص التمرين الأصلي:
${statement}

🔑 الحل النموذجي والعناصر المقبولة للإجابة:
${modelSolution}

✍️ إجابة الطالب المراد تصحيحها:
${studentAnswer}

اسم الطالب: ${studentName || 'الطالب'}
المستوى: ${level || 'ثانوي'}

⚠️ المطلوب منك إرجاعه حصرياً بتنسيق JSON (بدون أي نص خارجي أو مقدمات) بالشكل التالي:
{
  "score": 15.5,
  "max_score": ${targetMaxScore},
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
- قم بكتابة المعادلة والقوانين باستخدام تنسيق LaTeX (مثل $v = \\frac{d}{t}$).
- كن عادلاً ومشجعاً وموضوعياً في منح العلامات بناءً على مدى مطابقة الإجابة للحل النموذجي.`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const evaluation = JSON.parse(jsonMatch[0]);
      return res.json({ success: true, evaluation });
    }

    res.json({ success: true, raw: text, evaluation: { score: 10, max_score: targetMaxScore, summary: text, strengths: [], mistakes: [], step_by_step_corrections: [], advice: "" } });
  } catch (e) {
    console.error('Erreur AI Auto-Correction:', e);
    res.json({ 
      success: false, 
      error: e.message || "حدث خطأ أثناء الاتصال بنظام التصحيح بالذكاء الاصطناعي." 
    });
  }
});

module.exports = router;

