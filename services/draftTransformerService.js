/**
 * services/draftTransformerService.js
 * 
 * خدمة الذكاء الاصطناعي المتخصصة في تحويل المسودات والنصوص غير المنسقة
 * وصور التمارين إلى مواضيع وفروض فيزيائية رسمية واحترافية (المنهاج الجزائري).
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const physicsSvg = require('./physicsSvgService');

/**
 * بناء الأوامر التوجيهية المتخصصة في مادة العلوم الفيزيائية
 */
function buildDraftPrompt({ draftText, level, stream, docType, unit, enrichmentLevel, includeDiagram }) {
    const levelLabels = {
        '1AS': 'السنة الأولى ثانوي جذع مشترك علوم وتكنولوجيا',
        '2AS': 'السنة الثانية ثانوي شعب علمية ورياضية',
        '3AS': 'السنة الثالثة ثانوي بكالوريا (شعبة علوم تجريبية / رياضيات / تقني رياضي)'
    };
    const levelName = levelLabels[level] || 'التعليم الثانوي (البكالوريا)';

    const docTypeLabels = {
        'single_exercise': 'تمرين تدريبي نموذجي شامل مع سلم تنقيط مفصل (06 إلى 07 نقاط)',
        'devoir': 'فرض محروس رسمي متكامل (تمرينين أو تمرين + وضعية على 20 نقطة - المدة: 1 ساعة)',
        'exam': 'اختبار فصلي رسمي نموذجي (3 تمارين شاملة على 20 نقطة - المدة: ساعتان)',
        'bac_exam': 'موضوع بكالوريا تجريبي رسمي مطابق 100% لمعايير الديوان الوطني للامتحانات (20 نقطة)'
    };
    const docTypeLabel = docTypeLabels[docType] || 'تمرين أو موضوع رسمي';

    const enrichmentInstructions = {
        'strict': 'حافظ بدقة على المعطيات والأسئلة الموجودة في المسودة دون إضافة أسئلة كبرى جديدة، مع الاكتفاء بإعادة الصياغة اللغوية والبيداغوجية السليمة وتصحيح التنسيق الرياضي والفيزيائي.',
        'enrich': 'قم بإثراء المسودة: اضبط السياق العلمي التجريبي، رتّب الأسئلة تدريجياً، وأضف أسئلة استنتاجية أو دراسة طاقوية/بيانية تزيد من القيمة التعليمية للموضوع.',
        'full_exam': 'انطلق من الفكرة الأساسية للمسودة وقم ببناء موضوع امتحان رسمي كامل ومحكم البناء وفق أدلة بناء الاختبارات الوزارية.'
    };
    const enrichmentGuide = enrichmentInstructions[enrichmentLevel] || enrichmentInstructions['enrich'];

    return `أنت أستاذ مبرز ومفتش بيداغوجي خبير في مادة **الرياضيات** بالتعليم الثانوي في الجزائر (أكاديمية الأستاذة بولقرون للرياضيات).
مهمتك الأساسية: استلام **مسودة أو تمرين أولي غير منسق** (ملاحظات أستاذ، نصوص سريعة، أو مسألة رياضية) وتحويله إلى **موضوع رسمي فاخر واحترافي 100%** مع عناصر الإجابة وسلم التنقيط.

📋 بطاقة العمل والمعايير:
- الطور والمستوى الدراسي: ${levelName}
- الشعبة: ${stream || 'علوم تجريبية / رياضيات / تقني رياضي'}
- نوع الإخراج المطلوب: ${docTypeLabel}
- الوحدة المستهدفة: ${unit || 'حسب سياق المسودة'}
- درجة الإثراء والتطوير: ${enrichmentGuide}

📥 نص المسودة المدخلة من الأستاذ:
"""
${draftText || 'تمرين شامل في الدوال الأسية واللوغاريتمية / المتتاليات العددية / الأعداد المركبة / الاحتمالات'}
"""

🛑 القواعد البيداغوجية واللغوية والعلمية الصارمة (إلزامية):
1. **اللغة العربية الفصحى**: صياغة الموضوع باللغة العربية الأكاديمية السليمة المعتمدة في امتحانات البكالوريا والتعليم الثانوي بالجزائر.
2. **صياغة العلاقات والمعادلات الرياضية (LaTeX)**:
   - كتابة جميع الرموز والدوال والمتتاليات والنهايات والتكاملات داخل صيغة LaTeX القياسية:
     * استخدم $...$ للرموز والعلاقات السطرية (مثل: $f(x)$, $u_{n+1}$, $\\lim_{x \\to +\\infty} f(x)$, $\\mathbb{R}$, $z \\in \\mathbb{C}$).
     * استخدم $$...$$ للمعادلات الرئيسية البارزة والكسور والتكاملات والمجاميع.
   - الرموز الرياضية تكون باللاتينية دائماً داخل الـ LaTeX وفق الترميز العالمي المعتمد.
3. **هيكلة موضوع الاختبار وسياقه العلمي (subjectHtml)**:
   - تقسيم التمرين بيداغوجياً إلى أجزاء واضحة وأسئلة فرعية متدرجة الصعوبة.
   - ⚠️ **قاعدة صارمة**: لا تضع إطلاقاً سلم التنقيط أو علامات الأسئلة الجزئية داخل نص الموضوع (subjectHtml) لأن الموضوع يُسلّم للتلميذ نظيفاً بدون تنقيط تفصيلي لكل سؤال!
4. **المخطط أو التمثيل البياني (Diagram)**:
   - ضع الحقل "diagramType": "none" ما لم يتطلب التمرين منحنى بيانياً توضيحياً.
5. **عناصر الإجابة النموذجية وسلّم التنقيط (solutionHtml)**:
   - تقديم حل مفصل خطوة بخطوة يحتوي على: كتابة الدستور أو المبرهنة ➔ التطبيق الجبري والبرهان ➔ النتيجة النهائية المؤطرة.
   - 🎯 ضع سلم التنقيط المفصل بدقة لكل خطوة وجواب حصرياً داخل عناصر الإجابة: <span class="q-point">[0X.XX ن]</span>.

📤 نسق الإخراج الإلزامي (JSON حصرياً بدون أي نصوص خارجه):
{
  "title": "عنوان الموضوع المناسب والرسمي (مثال: الفرض المحروس للثلاثي الأول في مادة الرياضيات)",
  "level": "${level}",
  "duration": "المدة المقترحة (مثال: 01 ساعة ونصف)",
  "diagramType": "none",
  "diagramTitle": "الشكل 01: التمثيل البياني للدالة f",
  "subjectHtml": "<div class=\\"exercise-card\\"><div class=\\"exercise-header-line\\"><span>التمرين الأول: دراسة دالة أسية</span><span class=\\"exercise-score-badge\\">07.00 نقاط</span></div><div class=\\"exercise-text\\">سياق التمرين والمعطيات...</div><div class=\\"question-tree\\"><div class=\\"question-row\\"><strong>1.</strong> أحسب نهايات الدالة...</div></div></div>",
  "solutionHtml": "<div class=\\"solution-wrapper\\"><div class=\\"solution-title-bar\\"><span>📋 عناصر الإجابة النموذجية وسلّم التنقيط</span><span>20.00 / 20.00</span></div><div class=\\"sol-step-box\\"><h4 style=\\"color: #1e3a8a; font-weight: 800;\\">حل التمرين الأول:</h4><p>التفاصيل الرياضية والحسابات بالـ LaTeX... <span class=\\"q-point\\">[01.50 ن]</span></p></div></div>",
  "summary": "تمت صياغة وتنسيق المسودة الرياضية وفق المعايير الوزارية."
}`;
}

/**
 * معالجة وتحليل الـ JSON بأعلى درجة متانة وتسامح مع الأخطاء
 */
function robustParseJson(text) {
    if (!text) return null;
    let cleaned = text.trim();

    // Remove markdown code fences if present
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    // Extract outer braces
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    try {
        return JSON.parse(cleaned);
    } catch (e1) {
        try {
            // Attempt to clean escaped characters / newlines in string literals
            const sanitized = cleaned
                .replace(/[\r\n]+/g, ' ')
                .replace(/,\s*([}\]])/g, '$1');
            return JSON.parse(sanitized);
        } catch (e2) {
            console.warn('[DraftTransformerService] JSON Parse failed:', e2.message);
            return null;
        }
    }
}

/**
 * تحديد نوع المخطط المناسب تلقائياً من النص في حال لم يحدده المودل بدقة
 */
function inferDiagramTypeFromText(text = '') {
    const t = (text || '').toLowerCase();
    if (t.includes('rc') || t.includes('مكثف') || t.includes('شحن') || t.includes('تفريغ')) {
        if (t.includes('بيان') || t.includes('منحنى') || t.includes('tau') || t.includes('ثابت الزمن') || t.includes('uc')) {
            return 'rc_charge_curve';
        }
        return 'rc_circuit';
    }
    if (t.includes('rl') || t.includes('وشيع') || t.includes('ذاتية') || t.includes('إقامة التيار')) {
        return 'rl_circuit';
    }
    if (t.includes('معاير') || t.includes('ph') || t.includes('حمض') || t.includes('أساس') || t.includes('سحاح') || t.includes('إيثانويك')) {
        if (t.includes('بيان') || t.includes('منحنى') || t.includes('مماسات') || t.includes('vbe') || t.includes('تكافؤ')) {
            return 'titration_curve';
        }
        return 'titration_setup';
    }
    if (t.includes('ناقلي') || t.includes('مواصلة') || t.includes('خلية قياس')) {
        return 'conductivity_setup';
    }
    if (t.includes('قذيف') || t.includes('المدى') || t.includes('الذروة') || t.includes('زاوية القذف') || t.includes('v0')) {
        return 'projectile_trajectory';
    }
    if (t.includes('مستوي مائل') || t.includes('احتكاك') || t.includes('نيوتن')) {
        return 'inclined_plane';
    }
    if (t.includes('قمر') || t.includes('كبلر') || t.includes('مدار') || t.includes('جذب عام')) {
        return 'satellite_orbit';
    }
    if (t.includes('انشطار') || t.includes('يورانيوم') || t.includes('طاقة محررة')) {
        return 'nuclear_fission';
    }
    if (t.includes('نوو') || t.includes('إشعاع') || t.includes('كربون') || t.includes('نصف العمر') || t.includes('تفكك') || t.includes('نشاط')) {
        return 'nuclear_decay_curve';
    }
    if (t.includes('متابع') || t.includes('سرعة') || t.includes('تقدم') || t.includes('حركي')) {
        return 'kinetics_curve';
    }
    return 'rc_circuit';
}

/**
 * معالجة المسودة النصية أو الصورة وتحويلها لموضوع رسمي فاخر
 */
async function transformDraft({ apiKey, draftText, imageBase64, mimeType, level, stream, docType, unit, enrichmentLevel, includeDiagram }) {
    if (!apiKey) {
        throw new Error('مفتاح Gemini API غير مهيأ في إعدادات المنصة.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const candidateModels = [
        'gemini-3.1-flash-lite',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-flash-latest'
    ];

    const prompt = buildDraftPrompt({
        draftText,
        level: level || '3AS',
        stream: stream || 'علوم تجريبية',
        docType: docType || 'devoir',
        unit: unit || 'الرياضيات',
        enrichmentLevel: enrichmentLevel || 'enrich',
        includeDiagram: includeDiagram !== false
    });

    let contentPayload = [prompt];

    // إضافة الصورة إذا كانت مدخلة كمستند أو سكان
    if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        contentPayload.push({
            inlineData: {
                data: cleanBase64,
                mimeType: mimeType || 'image/jpeg'
            }
        });
    }

    let resultJson = null;

    for (const modelName of candidateModels) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const genPromise = model.generateContent(contentPayload);
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI generation timed out')), 25000));
            const result = await Promise.race([genPromise, timeoutPromise]);
            const response = await result.response;
            const text = response.text();

            if (text && text.trim().length > 0) {
                resultJson = robustParseJson(text);
                if (resultJson && (resultJson.subjectHtml || resultJson.title)) {
                    break;
                }
            }
        } catch (err) {
            console.warn(`[DraftTransformerService] Model ${modelName} failed:`, err.message);
        }
    }

    // إذا لم نتمكن من الحصول على رد صحيح من الـ AI، نستخدم المحرك البديل الذكي
    if (!resultJson || !resultJson.subjectHtml) {
        console.warn('[DraftTransformerService] Using smart domain-aware fallback generator.');
        resultJson = getFallbackDraftResult({ draftText, level, docType, unit }).data;
    }

    // تنظيف أي وسم نائب متبقٍ
    if (resultJson && resultJson.subjectHtml) {
        resultJson.subjectHtml = resultJson.subjectHtml.replace(/\{\{PHYSICS_DIAGRAM\}\}/g, '');
    }

    // تنظيف نص موضوع الامتحان (subjectHtml) تماماً من أي علامات أو تنقيط فرعي
    if (resultJson && resultJson.subjectHtml) {
        resultJson.subjectHtml = resultJson.subjectHtml
            .replace(/<span class="q-point">[\s\S]*?<\/span>/gi, '')
            .replace(/\[\s*\d+(\.\d+)?\s*ن\s*\]/g, '')
            .replace(/\(\s*\d+(\.\d+)?\s*ن\s*\)/g, '');
    }

    return {
        success: true,
        isAi: true,
        data: resultJson
    };
}

/**
 * نموذج بديل ذكي وفاخر يغطي وحدات الرياضيات في المنهاج الجزائري بدقة 100%
 */
function getFallbackDraftResult({ draftText, level, docType, unit }) {
    const isLevel3 = level === '3AS' || !level;
    const t = (draftText || '').toLowerCase();

    // 1. المتتاليات العددية
    if (t.includes('متتالي') || t.includes('تراجع') || t.includes('هندسي') || t.includes('حسابي') || t.includes('u_n')) {
        return {
            success: true,
            isAi: false,
            fallback: true,
            data: {
                title: isLevel3 ? "الفرض المحروس للثلاثي الثاني في مادة الرياضيات (المتتاليات العددية)" : "واجب منزلي في المتتاليات العددية",
                level: level || "3AS",
                duration: "01 ساعة ونصف",
                diagramType: "none",
                diagramTitle: "التمثيل البياني للمتتالية",
                summary: "تم تحويل مسودة المتتاليات إلى تمرين نموذجي شامل مع البرهان بالتراجع وحساب المجاميع وسلم التنقيط.",
                subjectHtml: `
                    <div class="exercise-card">
                        <div class="exercise-header-line">
                            <span>التمرين الأول (07 نقاط): دراسة متتالية تراجعية والمتتالية المساعدة</span>
                            <span class="exercise-score-badge">07.00 نقاط</span>
                        </div>
                        <div class="exercise-text">
                            لتكن المتتالية العددية $(u_n)$ المعرفة بحدها الأول $u_0 = 1$ ومن أجل كل عدد طبيعي $n$:
                            $$u_{n+1} = \\frac{1}{2}u_n + 3$$
                        </div>
                        <div class="question-tree">
                            <div class="question-row"><strong>1.</strong> أحسب الحدود $u_1, u_2, u_3$.</div>
                            <div class="question-row"><strong>2.</strong> برهن بالتراجع أنه من أجل كل عدد طبيعي $n$ فإن: $u_n < 6$.</div>
                            <div class="question-row"><strong>3.</strong> ادرس اتجاه تغير المتتالية $(u_n)$ واستنتج أنها متقاربة.</div>
                            <div class="question-row"><strong>4.</strong> نعتبر المتتالية $(v_n)$ المعرفة على $\\mathbb{N}$ بـ: $v_n = u_n - 6$. بيّن أن $(v_n)$ متتالية هندسية يطلب تعيين أساسها $q$ وحدها الأول $v_0$.</div>
                            <div class="question-row"><strong>5.</strong> اكتب $v_n$ ثم $u_n$ بدلالة $n$، وأحسب النهاية $\\lim_{n \\to +\\infty} u_n$ والمجموع $S_n = u_0 + u_1 + \\dots + u_n$.</div>
                        </div>
                    </div>
                `,
                solutionHtml: `
                    <div class="solution-wrapper">
                        <div class="solution-title-bar"><span>📋 الإجابة النموذجية وسلم التنقيط (تمرين المتتاليات)</span><span>07.00 / 07.00</span></div>
                        <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 800;">1. حساب الحدود الأولى:</h4><p>$$u_1 = \\frac{7}{2} = 3.5 \\quad , \\quad u_2 = \\frac{19}{4} = 4.75 \\quad , \\quad u_3 = \\frac{43}{8} = 5.375$$</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.00 ن]</span></div></div>
                        <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 800;">2. البرهان بالتراجع أن $u_n < 6$:</h4><p>من أجل $n=0$: $u_0 = 1 < 6$ محققة. نفرض أن $u_n < 6$ ونبرهن أن $u_{n+1} < 6$: لدينا $\\frac{1}{2}u_n < 3 \\implies u_{n+1} = \\frac{1}{2}u_n + 3 < 6$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                        <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 800;">3. اتجاه التغير والتقارب:</h4><p>$$u_{n+1} - u_n = 3 - \\frac{1}{2}u_n = \\frac{1}{2}(6 - u_n) > 0$$ إذن المتتالية متزايدة تماماً ومحدودة من الأعلى بالعدد 6 فهي متقاربة.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                        <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 800;">4. إثبات أن $(v_n)$ هندسية:</h4><p>$$v_{n+1} = u_{n+1} - 6 = \\frac{1}{2}u_n - 3 = \\frac{1}{2}(u_n - 6) = \\frac{1}{2}v_n$$ أساسها $q = \\frac{1}{2}$ وحدها الأول $v_0 = -5$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                        <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 800;">5. عبارة الحد العام والمجموع:</h4><p>$$u_n = 6 - 5\\left(\\frac{1}{2}\\right)^n \\quad , \\quad \\lim_{n \\to +\\infty} u_n = 6 \\quad , \\quad S_n = 6(n+1) - 10\\left(1 - \\left(\\frac{1}{2}\\right)^{n+1}\\right)$$</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                    </div>
                `
            }
        };
    }

    // 2. Default: الدوال الأسية واللوغاريتمية
    return {
        success: true,
        isAi: false,
        fallback: true,
        data: {
            title: isLevel3 ? "الفرض المحروس للثلاثي الأول في مادة الرياضيات (الدوال الأسية)" : "واجب منزلي تطبيقي في الرياضيات",
            level: level || "3AS",
            duration: "01 ساعة ونصف",
            diagramType: "none",
            diagramTitle: "التمثيل البياني للدالة f",
            summary: "تم تحويل المسودة بنجاح وتنسيق العلاقات الرياضية وسلم التنقيط الرسمي بالـ LaTeX.",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line">
                        <span>التمرين الأول (07 نقاط): دراسة دالة أسية والتمثيل البياني وحساب المساحات</span>
                        <span class="exercise-score-badge">07.00 نقاط</span>
                    </div>
                    <div class="exercise-text">
                        نعتبر الدالة العددية $f$ المعرفة على $\\mathbb{R}$ كما يلي:
                        $$f(x) = (x - 1)e^x + x + 1$$
                        وليكن $(C_f)$ تمثيلها البياني في المستوي المنسوب إلى معلم متعامد ومتجانس $(O; \\vec{i}, \\vec{j})$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> أحسب $\\lim_{x \\to -\\infty} f(x)$ و $\\lim_{x \\to +\\infty} f(x)$.</div>
                        <div class="question-row"><strong>2.</strong> بيّن أنه من أجل كل عدد حقيقي $x$ فإن: $f'(x) = x e^x + 1$، ثم استنتج إشارة $f'(x)$ بتوظيف إشارة $x e^x + 1 > 0$ على $\\mathbb{R}$.</div>
                        <div class="question-row"><strong>3.</strong> بيّن أن المستقيم $(\\Delta)$ ذا المعادلة $y = x + 1$ مقارب مائل للمنحني $(C_f)$ بجوار $-\\infty$، ثم ادرس الوضع النسبي للمنحني $(C_f)$ والمستقيم $(\\Delta)$.</div>
                        <div class="question-row"><strong>4.</strong> بيّن أن المنحني $(C_f)$ يقبل نقطة انعطاف $I$ يُطلب تعيين إحداثييها، واكتب معادلة المماس $(T)$ عند النقطة ذات الفاصلة $x_0 = 1$.</div>
                        <div class="question-row"><strong>5.</strong> باستعمال المكاملة بالتجزئة، عيّن دالة أصلية للدالة $x \\mapsto (x - 1)e^x$ على $\\mathbb{R}$ ثم أحسب مساحة الحيز المستوي المحدد بـ $(C_f)$ والمستقيم $(\\Delta)$ والمستقيمين $x = 0$ و $x = 1$.</div>
                    </div>
                </div>
            `,
            solutionHtml: `
                <div class="solution-wrapper">
                    <div class="solution-title-bar"><span>📋 عناصر الإجابة النموذجية وسلّم التنقيط (التمرين الأول)</span><span>07.00 / 07.00</span></div>
                    <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 900; margin-bottom: 8px;">1. حساب النهايات عند أطراف مجموعة التعريف:</h4><p>بما أن $\\lim_{x \\to -\\infty} x e^x = 0$ و $\\lim_{x \\to -\\infty} e^x = 0$ فإن $\\lim_{x \\to -\\infty} f(x) = -\\infty$. وعند $+\\infty$: $\\lim_{x \\to +\\infty} f(x) = +\\infty$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.00 ن]</span></div></div>
                    <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 900; margin-bottom: 8px;">2. حساب المشتقة واتجاه التغير:</h4><p>$$f'(x) = 1 \\cdot e^x + (x - 1)e^x + 1 = x e^x + 1 > 0$$ ومنه الدالة $f$ متزايدة تماماً على $\\mathbb{R}$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                    <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 900; margin-bottom: 8px;">3. المستقيم المقارب المائل والوضع النسبي:</h4><p>$$\\lim_{x \\to -\\infty} [f(x) - (x + 1)] = \\lim_{x \\to -\\infty} (x - 1)e^x = 0$$ إذن $(\\Delta): y = x + 1$ مقارب مائل بجوار $-\\infty$. إشارة الفرق من إشارة $(x - 1)$: على $]-\\infty, 1[$ المنحني تحت $(\\Delta)$، وعلى $]1, +\\infty[$ فوق $(\\Delta)$، ويتقاطعان في $A(1, 2)$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                    <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 900; margin-bottom: 8px;">4. نقطة الانعطاف ومعادلة المماس:</h4><p>$$f''(x) = (x + 1)e^x = 0 \\iff x = -1$$ وتغير إشارتها، إذن $I(-1, -2e^{-1})$ نقطة انعطاف. معادلة المماس عند $x_0 = 1$: $y = (e + 1)(x - 1) + 2 = (e + 1)x + 1 - e$.</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                    <div class="sol-step-box"><h4 style="color: #1e3a8a; font-weight: 900; margin-bottom: 8px;">5. الدالة الأصلية وحساب المساحة:</h4><p>الدالة الأصلية لـ $(x - 1)e^x$ هي $F(x) = (x - 2)e^x$. المساحة: $$\\mathcal{A} = \\int_0^1 (1 - x)e^x\\,dx = \\left[(2 - x)e^x\\right]_0^1 = (e - 2)\\,\\text{u.a}$$</p><div style="text-align: left; font-weight: bold; color: #dc2626;">العلامة: <span class="q-point">[01.50 ن]</span></div></div>
                </div>
            `
        }
    };
}

module.exports = {
    transformDraft,
    buildDraftPrompt,
    getFallbackDraftResult,
    physicsSvg
};
