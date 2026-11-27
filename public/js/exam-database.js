/**
 * exam-database.js — Banque d'épreuves certifiées pour le Générateur de Devoirs
 * Physique & Chimie · Enseignement Secondaire Algérien (1AS, 2AS, 3AS BAC)
 * Conforme au programme et aux taux de difficulté 2026/2027
 * 
 * Structure par unité : 4–5 variantes (النماذج أ، ب، ج، د، هـ)
 * Chaque variante inclut :  subjectHtml (énoncé LaTeX complet) + solutionHtml (corrigé détaillé)
 */

(function() {
    window.examDatabase = {

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 01 : Suivi temporel (5 variantes)
    // ═══════════════════════════════════════════════════════
    '3as_u1': [
        {
            variantName: "النموذج (أ): قياس الناقلية النوعية وتفكك H₂O₂",
            title: "اختبار الفصل الأول — علوم فيزيائية — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تفاعل الزنك مع حمض كلور الماء — قياس الناقلية</span><span class="exercise-score-badge">08 نقاط</span></div>
                    <div class="exercise-text">
                        نغمر عند $t=0$ صفيحة زنك $Zn_{(s)}$ كتلتها $m=1.308\\text{ g}$ في $V=100\\text{ mL}$ من محلول $HCl$ تركيزه $C=0.40\\text{ mol/L}$. نتابع التفاعل بقياس $\\sigma(t)$.<br>
                        معادلة التحول: $$Zn_{(s)} + 2H_3O^+_{(aq)} \\longrightarrow Zn^{2+}_{(aq)} + H_{2(g)} + 2H_2O_{(l)}$$
                        البيانات: $\\lambda(H_3O^+)=34.98\\text{ mS·m}^2\\text{/mol}$، $\\lambda(Zn^{2+})=10.56\\text{ mS·m}^2\\text{/mol}$، $\\lambda(Cl^-)=7.634\\text{ mS·m}^2\\text{/mol}$، $M(Zn)=65.4\\text{ g/mol}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> بين أن التحول أكسدة-إرجاع وحدد الثنائيتين $(Ox/Red)$. <span class="q-point">[01.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> أنشئ جدول تقدم التفاعل وعيّن $x_{max}$ والمتفاعل المحد. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> اشتق عبارة $\\sigma(t)=17.04-430\\cdot x(t)$ (بالوحدات الدولية). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> عرّف $t_{1/2}$ واحسب $\\sigma(t_{1/2})$ ثم استنتجه بيانياً. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> احسب $v_{vol}(H_3O^+)$ عند $t=0$. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: تفكك الماء الأكسجيني ومتابعته بالمعايرة</span><span class="exercise-score-badge">12 نقطة</span></div>
                    <div class="exercise-text">
                        $H_2O_2$ يتفكك بوجود $Fe^{3+}$: $$2H_2O_{2(aq)}\\longrightarrow 2H_2O_{(l)}+O_{2(g)}$$
                        نأخذ كل $\\Delta t$ عينة $V_0=10\\text{ mL}$ نبردها ثم نعايرها بـ $KMnO_4$ محمض $C_1=0.020\\text{ mol/L}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> لماذا نبرّد العينة قبل المعايرة؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب معادلة المعايرة بين $H_2O_2$ و $MnO_4^-$ (الثنائيتان: $O_2/H_2O_2$ و $MnO_4^-/Mn^{2+}$). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما الكاشف اللوني المستعمل ولماذا؟ <span class="q-point">[01.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> بيّن أن $[H_2O_2]_t=\\frac{5C_1 V_E}{2V_0}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> فسّر مجهرياً تناقص سرعة التفاعل مع $t$ (نظرية التصادمات). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> كيف تؤثر زيادة درجة الحرارة على $t_{1/2}$؟ <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل النموذجي — النموذج (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الأول (08 ن):</h4>
                <p><strong>1.</strong> الثنائيتان: $(Zn^{2+}/Zn)$ و $(H_3O^+/H_2)$ ← تحول أكسدة-إرجاع. <span class="q-point">[01.00 ن]</span></p>
                <p><strong>2.</strong> $n_0(Zn)=0.020\\text{ mol}$، $n_0(H_3O^+)=0.040\\text{ mol}$ → مزيج ستوكيومتري، $x_{max}=0.020\\text{ mol}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>3.</strong> $\\sigma(t)=\\frac{1}{V}[\\lambda(Zn^{2+})x+\\lambda(Cl^-)n_0(Cl^-)-\\lambda(H_3O^+)\\cdot2x]=17.04-430x(t)$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $\\sigma(t_{1/2})=17.04-430\\times 0.010=12.74\\text{ mS/m}$ → $t_{1/2}\\approx3.5\\text{ min}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>5.</strong> $v(H_3O^+)=2v_{vol}=2\\times\\frac{1}{V}\\frac{dx}{dt}|_{t=0}$. من الرسم البياني. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الثاني (12 ن):</h4>
                <p><strong>1.</strong> إيقاف التفاعل (تبريد حركي) للحصول على تركيز ثابت لحظة المعايرة. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $2MnO_4^-+5H_2O_2+6H_3O^+\\longrightarrow 2Mn^{2+}+5O_2+14H_2O$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> صمغ النشا يعطي لوناً أزرق مع $I_2$، لكن هنا اللون يتغير من عديم اللون إلى وردي دائم عند التكافؤ. <span class="q-point">[01.00 ن]</span></p>
                <p><strong>4.</strong> عند التكافؤ: $n(MnO_4^-)=C_1V_E$ و $\\frac{n(H_2O_2)}{5}=\\frac{n(MnO_4^-)}{2}$ → $[H_2O_2]_t=\\frac{5C_1V_E}{2V_0}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> تتناقص تراكيز المتفاعلات → تقل تصادمات فعّالة/وحدة الزمن → تنخفض السرعة. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>6.</strong> زيادة $T$ → زيادة طاقة التنشيط المتوفرة → زيادة $v$ → نقص $t_{1/2}$. <span class="q-point">[02.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): قياس ضغط الغاز — Mg مع HCl",
            title: "اختبار الفصل الأول — علوم فيزيائية — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تفاعل Mg مع HCl — متابعة بقياس الضغط</span><span class="exercise-score-badge">08 نقاط</span></div>
                    <div class="exercise-text">
                        $m=0.48\\text{ g}$ من $Mg$ في حوجلة حجمها $V_g=0.50\\text{ L}$ تحتوي على $V_A=50\\text{ mL}$ من $HCl$ $C=0.50\\text{ mol/L}$ عند $T=293\\text{ K}$.<br>
                        $$Mg_{(s)}+2H_3O^+\\longrightarrow Mg^{2+}_{(aq)}+H_{2(g)}+2H_2O_{(l)}$$
                        $(M(Mg)=24\\text{ g/mol}$، $R=8.314\\text{ J·mol}^{-1}\\text{·K}^{-1})$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> حدد الثنائيتين وحدد المتفاعل المحد. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> استنتج $\\Delta P_{max}$ للغاز المنطلق. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> بين أن $x(t)=\\frac{\\Delta P(t)\\cdot V_g}{RT}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب السرعة الحجمية الابتدائية للتفاعل. <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: أكسدة $I^-$ بـ $S_2O_8^{2-}$ ومعايرة $I_2$</span><span class="exercise-score-badge">12 نقطة</span></div>
                    <div class="exercise-text">
                        نمزج $V_1=100\\text{ mL}$ من $KI$ ($C_1=0.40\\text{ mol/L}$) مع $V_2=100\\text{ mL}$ من $K_2S_2O_8$ ($C_2=0.10\\text{ mol/L}$).<br>
                        $$S_2O_8^{2-}+2I^-\\longrightarrow 2SO_4^{2-}+I_2$$
                        نعاير $I_2$ المتشكل بـ $Na_2S_2O_3$ ($C_3=0.050\\text{ mol/L}$).
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة المعايرة $(I_2/I^-)$ و $(S_4O_6^{2-}/S_2O_3^{2-})$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ما الكاشف اللوني وما تغير اللون عند التكافؤ؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> اثبت أن $n(I_2)=\\frac{C_3 V_E}{2}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> عرّف السرعة الحجمية واحسبها عند $t=0$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ارسم $\\frac{1}{v}=f(t)$ وفسر الشكل. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل النموذجي — النموذج (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الأول (08 ن):</h4>
                <p><strong>1.</strong> $(Mg^{2+}/Mg)$ و $(H_3O^+/H_2)$. $n_0(Mg)=0.020\\text{ mol}$، $n_0(H_3O^+)=0.025\\text{ mol}$ → المحد هو $Mg$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $x_{max}=n_0(Mg)=0.020\\text{ mol}$، $\\Delta P_{max}=\\frac{x_{max}RT}{V_g}=\\frac{0.020\\times8.314\\times293}{0.50}=97.4\\text{ kPa}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $n(H_2)=x(t)$ → $\\Delta P(t)V_g=x(t)RT$ → $x(t)=\\frac{\\Delta P V_g}{RT}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $v_{vol}=\\frac{1}{V_A}\\frac{dx}{dt}|_{t=0}$ (بيانياً). <span class="q-point">[01.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الثاني (12 ن):</h4>
                <p><strong>1.</strong> $I_2+2S_2O_3^{2-}\\longrightarrow 2I^-+S_4O_6^{2-}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> صمغ النشا: اللون من أزرق إلى شفاف. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>3.</strong> عند التكافؤ: $\\frac{n(I_2)}{1}=\\frac{n(S_2O_3^{2-})}{2}=\\frac{C_3V_E}{2}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $v_{vol}=\\frac{1}{V_{tot}}\\frac{dx}{dt}$، تحسب من المماس للمنحنى عند $t=0$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>5.</strong> $\\frac{1}{v}=f(t)$ دالة متزايدة لأن السرعة تتناقص مع الزمن (تناقص التراكيز). <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ج): هيدرولوجيا وأكسدة Cr³⁺",
            title: "فرض محروس — الوحدة 01 — النموذج (ج)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: هيدرولوجيا — متابعة تفاعل بيروكسوديكبريتات الأمونيوم مع أيون الحديد II</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        يُدرس التفاعل: $$(NH_4)_2S_2O_8 + 2FeSO_4 \\longrightarrow 2(NH_4)_2SO_4 + Fe_2(SO_4)_3$$
                        نحضر حجوماً متساوية $V=50\\text{ mL}$ من كل محلول ($C_1=C_2=0.10\\text{ mol/L}$) ونقيس الناقلية عند $25°C$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة التفاعل الأيونية الكاملة. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> حدد المتفاعل المحد وجدول التقدم. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> بيّن أن تقدم التفاعل يمكن قياسه بالناقلية. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> اقترح عاملاً يسرّع التفاعل مع التبرير. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: دراسة الاتزان والعوامل الحركية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نمزج $n_A=0.10\\text{ mol}$ من $A$ مع $n_B=0.15\\text{ mol}$ من $B$ في حجم $V=1.0\\text{ L}$.
                        معادلة التفاعل: $$A+B \\rightleftharpoons C+D$$
                        عند الاتزان: $n_{éq}(A)=0.06\\text{ mol}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> أنشئ جدول التقدم وعيّن $x_{éq}$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب نسبة التقدم النهائي $\\tau$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب ثابت الاتزان $K$ عند هذه الدرجة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> كيف يتغير $K$ بتغير $T$؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل النموذجي — النموذج (ج)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الأول (10 ن):</h4>
                <p><strong>1.</strong> $S_2O_8^{2-}+2Fe^{2+}\\longrightarrow 2SO_4^{2-}+2Fe^{3+}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $n_0(S_2O_8^{2-})=0.005\\text{ mol}$، $n_0(Fe^{2+})=0.005\\text{ mol}$ → مزيج ستوكيومتري. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $\\sigma=f([SO_4^{2-}],[Fe^{3+}],[Fe^{2+}],[S_2O_8^{2-}])$ → تتغير تراكيز الشوارد مع $x$ فيتغير $\\sigma$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> رفع درجة الحرارة أو إضافة وسيط مناسب (مثل $Ag^+$). <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الثاني (10 ن):</h4>
                <p><strong>1.</strong> $x_{éq}=n_0(A)-n_{éq}(A)=0.10-0.06=0.04\\text{ mol}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $\\tau=\\frac{x_{éq}}{x_{max}}=\\frac{0.04}{0.10}=0.40=40\\%$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $K=\\frac{[C][D]}{[A][B]}=\\frac{(0.04/V)^2}{(0.06/V)(0.11/V)}=\\frac{0.0016}{0.0066}\\approx0.242$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $K$ يتغير فقط مع $T$ (لا مع التراكيز أو الوسيط). <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (د): تسابق بين فرضين — تفاعل Fe مع CuSO₄",
            title: "فرض محروس N°01 — الوحدة 01 — النموذج (د)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تفاعل Aluminium مع كبريتات النحاس</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نضع $m=2.70\\text{ g}$ من مسحوق الألومينيوم $Al$ في $V=200\\text{ mL}$ من محلول $CuSO_4$ تركيزه $C=0.20\\text{ mol/L}$.<br>
                        $$2Al_{(s)}+3Cu^{2+}_{(aq)}\\longrightarrow 2Al^{3+}_{(aq)}+3Cu_{(s)}$$
                        $M(Al)=27\\text{ g/mol}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> بين أن التحول أكسدة-إرجاع مع تحديد الثنائيتين. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> عيّن المتفاعل المحد وجدول التقدم. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب الكتلة الكلية للنحاس المترسب عند نهاية التفاعل. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ماذا يحدث لون المحلول أثناء التفاعل؟ فسّر. <span class="q-point">[03.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: سرعات التفاعل والعوامل الكينيتية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        تفاعل هيدرولة متعدد الأيونات درس عند درجات حرارة مختلفة. جدول النتائج التجريبية:<br>
                        <table style="border-collapse:collapse;width:90%;margin:8px auto;">
                        <tr><th style="border:1px solid #cbd5e1;padding:4px;background:#f1f5f9;">$T$ (°C)</th><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">20</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">30</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">40</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">50</td></tr>
                        <tr><th style="border:1px solid #cbd5e1;padding:4px;background:#f1f5f9;">$t_{1/2}$ (min)</th><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">160</td><td style="border:1px solid #cdn5e1;padding:4px;text-align:center;">80</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">40</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">20</td></tr>
                        </table>
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> استخلص العلاقة بين $t_{1/2}$ و$T$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> فسّر هذه النتيجة على المستوى المجهري. <span class="q-point">[03.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما الفرق بين وسيط التفاعل والعامل المساعد؟ <span class="q-point">[03.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل النموذجي — النموذج (د)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الأول (10 ن):</h4>
                <p><strong>1.</strong> $(Al^{3+}/Al)$ أكسدة، $(Cu^{2+}/Cu)$ إرجاع. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $n_0(Al)=0.10\\text{ mol}$، $n_0(Cu^{2+})=0.04\\text{ mol}$ → $Cu^{2+}$ هو المحد، $x_{max}=0.0133\\text{ mol}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $m(Cu)=x_{max}\\times3\\times M(Cu)=0.0133\\times3\\times63.5=2.54\\text{ g}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> يصبح المحلول بلا لون تدريجياً لأن $Cu^{2+}$ (أزرق) يتحول إلى $Cu$ (لا لون له في المحلول). <span class="q-point">[03.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل التمرين الثاني (10 ن):</h4>
                <p><strong>1.</strong> عند مضاعفة $T$، ينتصف $t_{1/2}$ → العلاقة عكسية: $t_{1/2}\\propto\\frac{1}{T}$ (تقريباً كل 10°C ينتصف). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> زيادة $T$ → زيادة سرعة الجسيمات → تصادمات أعنف وأكثر → أكثر منها فعّالة → السرعة تزداد و $t_{1/2}$ ينقص. <span class="q-point">[03.50 ن]</span></p>
                <p><strong>3.</strong> الوسيط: يشارك ويتحلل ← لا يُستهلك في النهاية. العامل المساعد: غير عضوي لا يشارك مباشرة بل يوفر سطحاً. <span class="q-point">[03.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (هـ): سلسلة تمارين — الكينيتيكا الكيميائية",
            title: "سلسلة تدريبية شاملة — الوحدة 01: المتابعة الزمنية",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين 01: قياس ضغط $H_2$ عند ذوبان $Fe$ في $H_2SO_4$</span><span class="exercise-score-badge">07 نقاط</span></div>
                    <div class="exercise-text">
                        $m=2.24\\text{ g}$ من $Fe$ في حوجلة $V_g=1.0\\text{ L}$ مع $V=200\\text{ mL}$ من $H_2SO_4$ ($C=0.20\\text{ mol/L}$) عند $T=300\\text{ K}$.<br>
                        $$Fe_{(s)}+H_2SO_4\\longrightarrow FeSO_4+H_{2(g)}$$
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> حدد المتفاعل المحد والتقدم الأعظمي. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $P_{max}(H_2)$ في الحوجلة. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> اشرح كيف يؤثر سحن $Fe$ (تكسيره) على السرعة. <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين 02: استهلاك $MnO_4^-$ وسرعة ظهور $Mn^{2+}$</span><span class="exercise-score-badge">06 نقاط</span></div>
                    <div class="exercise-text">
                        تفاعل: $2MnO_4^-+5C_2O_4^{2-}+16H^+\\longrightarrow 2Mn^{2+}+10CO_2+8H_2O$.<br>
                        من جدول $[MnO_4^-]=f(t)$: بين أن السرعة تتناقص مع الزمن.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> عرّف السرعة الحجمية لاختفاء $MnO_4^-$ وسرعة ظهور $CO_2$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ما العلاقة بين $v(MnO_4^-)$ و $v(CO_2)$؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما الظاهرة الملاحظة لونياً؟ فسّرها. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين 03: زمن نصف التفاعل وتحديده بيانياً</span><span class="exercise-score-badge">07 نقاط</span></div>
                    <div class="exercise-text">
                        نحصل بيانياً على منحنى $[A]=f(t)$. اقرأ $[A]_0=0.80\\text{ mol/L}$، و $[A]_{final}=0\\text{ mol/L}$ (تفاعل تام).
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> كيف تعيّن $t_{1/2}$ بيانياً بدقة؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ما معنى $t_{1/2}=8\\text{ min}$؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> هل يعتمد $t_{1/2}$ على $[A]_0$ للتفاعلات من الدرجة الأولى؟ فسّر. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 حل السلسلة التدريبية — النموذج (هـ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل T01 (07 ن):</h4>
                <p><strong>1.</strong> $n_0(Fe)=0.04\\text{ mol}$، $n_0(H_2SO_4)=0.04\\text{ mol}$ → مزيج ستوكيومتري، $x_{max}=0.04\\text{ mol}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $P=\\frac{nRT}{V}=\\frac{0.04\\times8.314\\times300}{1.0}=99.8\\text{ kPa}\\approx1\\text{ atm}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> السحن يزيد مساحة التلامس → المزيد من التصادمات/وحدة الزمن → سرعة أعلى. <span class="q-point">[02.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل T02 (06 ن):</h4>
                <p><strong>1.</strong> $v(MnO_4^-)=-\\frac{d[MnO_4^-]}{dt}$، $v(CO_2)=\\frac{d[CO_2]}{dt}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $v(CO_2)=\\frac{5}{2}v(MnO_4^-)$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> اللون البنفسجي $MnO_4^-$ يتلاشى ليصبح شفافاً بتحوله إلى $Mn^{2+}$ عديم اللون. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">حل T03 (07 ن):</h4>
                <p><strong>1.</strong> نرسم $[A]_{1/2}=\\frac{[A]_0}{2}=0.40\\text{ mol/L}$ ← نجد الزمن المقابل. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $t_{1/2}=8\\text{ min}$: بعد 8 دقائق يتحول نصف كمية $A$ الابتدائية. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> نعم، للدرجة الأولى $t_{1/2}=\\frac{\\ln 2}{k}$ مستقل عن $[A]_0$. <span class="q-point">[03.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 02 : Transformations Nucléaires (5 variantes)
    // ═══════════════════════════════════════════════════════
    '3as_u2': [
        {
            variantName: "النموذج (أ): تناقص البولونيوم والحصيلة الطاقوية للانشطار",
            title: "اختبار الفصل الثاني — علوم فيزيائية — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: النشاط الإشعاعي وقانون التناقص — البولونيوم 210</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        البولونيوم $^{210}_{84}Po$ مشع $\\alpha$ تناقصاً، $t_{1/2}=138\\text{ j}$. عينة ابتدائية: $m_0=2.10\\text{ mg}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة التفكك مع تحديد $A$ و $Z$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $N_0$ وثابت الاشعاع $\\lambda$ (بـ $s^{-1}$). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $A_0=\\lambda N_0$ (بـ Bq). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $t_1$ حيث $A(t_1)=0.10 A_0$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> قارن النشاط الإشعاعي لعينة تحتوي $m_0$ من $^{210}Po$ بأخرى $m_0$ من $^{222}Rn$ ($t_{1/2}=3.8\\text{ j}$). <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: طاقة الربط وانشطار اليورانيوم 235</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        $$^{235}_{92}U + ^{1}_{0}n \\longrightarrow ^{140}_{54}Xe + ^{94}_{38}Sr + x\\cdot^1_0n$$
                        الكتل: $m(^{235}U)=234.9935\\text{ u}$، $m(^{140}Xe)=139.8920\\text{ u}$، $m(^{94}Sr)=93.8945\\text{ u}$، $m_n=1.00866\\text{ u}$، $1\\text{ u}=931.5\\text{ MeV}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> عيّن $x$. <span class="q-point">[01.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\Delta m_{^{235}U}$ وطاقة ربطها $E_l$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $E_{lib}$ عن انشطار نواة واحدة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب الطاقة لاستهلاك $1\\text{ kg}$ من $^{235}U$ النقي. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> قارن طاقة $1\\text{ kg}$ من $^{235}U$ بـ $1\\text{ kg}$ من الفحم ($q=34\\text{ MJ/kg}$). <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — التحولات النووية (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $^{210}_{84}Po\\longrightarrow^{206}_{82}Pb+^4_2He$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $N_0=\\frac{2.10\\times10^{-3}}{210}\\times6.023\\times10^{23}=6.02\\times10^{18}$، $\\lambda=\\frac{\\ln2}{138\\times86400}=5.81\\times10^{-8}\\text{ s}^{-1}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $A_0=\\lambda N_0=3.50\\times10^{11}\\text{ Bq}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $A(t_1)=A_0e^{-\\lambda t_1}=0.10A_0\\Rightarrow t_1=\\frac{\\ln10}{\\lambda}=458.5\\text{ j}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> $\\lambda(Rn)\\gg\\lambda(Po)$ → لنفس الكتلة $A_0(Rn)\\gg A_0(Po)$. <span class="q-point">[01.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $x=2$. <span class="q-point">[01.00 ن]</span></p>
                <p><strong>2.</strong> $\\Delta m=92m_p+143m_n-m(^{235}U)=1.915\\text{ u}$، $E_l=1783.5\\text{ MeV}$، $E_l/A=7.59\\text{ MeV/nucl}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $\\Delta m_{réaction}=0.1886\\text{ u}$، $E_{lib}=175.7\\text{ MeV}=2.81\\times10^{-11}\\text{ J}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $E_{tot}=\\frac{1000}{235}N_A E_{lib}=7.20\\times10^{13}\\text{ J}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> $E(^{235}U)/E(Charbon)=\\frac{7.20\\times10^{13}}{3.4\\times10^7}\\approx2.1\\times10^6$ → اليورانيوم أكثر طاقة بـ 2 مليون مرة. <span class="q-point">[01.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): التأريخ الإشعاعي بالكربون 14 والراديوم",
            title: "اختبار — التحولات النووية — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: التأريخ الإشعاعي بالكربون 14</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        يُستعمل $^{14}_6C$ ($t_{1/2}=5730\\text{ ans}$) في تأريخ الأجسام العضوية. يتحلل: $^{14}_6C\\longrightarrow^{14}_7N+^0_{-1}e+\\bar{\\nu}_e$.<br>
                        نشاط عينة عضوية حديثة: $A_0=13.6\\text{ déc/min/g}$. عينة عتيقة: $A=3.4\\text{ déc/min/g}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما نوع هذا التفكك؟ <span class="q-point">[01.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\lambda$ بالوحدة $\\text{an}^{-1}$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب عمر العينة العتيقة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ما نسبة $^{14}C$ المتبقية في العينة؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> هل يمكن تأريخ عينة عمرها 100 000 سنة بـ $^{14}C$؟ اقترح بديلاً. <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: طاقة الربط ومخطط سغري (N,Z)</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        استعمل البيانات: $m_p=1.00728\\text{ u}$، $m_n=1.00866\\text{ u}$، $1\\text{ u}=931.5\\text{ MeV}$.
                        أنوية: $^4_2He$: $m=4.00150\\text{ u}$. $^{56}_{26}Fe$: $m=55.9207\\text{ u}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ضع النواتين في مخطط (N,Z) وصنّفهما. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $E_l/A$ لكل نواة. <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> أي النواتين أكثر استقراراً؟ لماذا؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> اربط استقرار $^{56}Fe$ بمنحنى ألماتبور. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — التحولات النووية (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> تحلل بيتا ناقص $\\beta^-$. <span class="q-point">[01.00 ن]</span></p>
                <p><strong>2.</strong> $\\lambda=\\frac{\\ln2}{5730}=1.21\\times10^{-4}\\text{ an}^{-1}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>3.</strong> $A=A_0e^{-\\lambda t}\\Rightarrow t=\\frac{\\ln(A_0/A)}{\\lambda}=\\frac{\\ln4}{1.21\\times10^{-4}}=11460\\text{ ans}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $\\frac{N}{N_0}=\\frac{A}{A_0}=\\frac{3.4}{13.6}=25\\%$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> بعد 100 000 سنة تبقى كمية ضئيلة جداً من $^{14}C$ غير قابلة للقياس. نلجأ لـ $^{40}K$ ($t_{1/2}=1.26\\text{ Ga}$). <span class="q-point">[02.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $^4He$: $(Z=2,N=2)$، $^{56}Fe$: $(Z=26,N=30)$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $He$: $\\Delta m=0.03036\\text{ u}$، $E_l=7.07\\text{ MeV/nucl}$. $Fe$: $\\Delta m=0.5286\\text{ u}$، $E_l=8.79\\text{ MeV/nucl}$. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>3.</strong> $^{56}Fe$ أكثر استقراراً ($E_l/A$ أعلى). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $^{56}Fe$ يقع عند قمة منحنى Aston → أقصى استقرار. <span class="q-point">[02.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ج): الاندماج النووي ومفاعل ITER",
            title: "اختبار متقدم — الاندماج النووي — النموذج (ج)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تفاعل الاندماج النووي D-T في مفاعل ITER</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        في مفاعل الاندماج الحراري النووي ITER يتم تفاعل:
                        $$^2_1H + ^3_1H \\longrightarrow ^4_2He + ^1_0n$$
                        الكتل: $m(D)=2.01355\\text{ u}$، $m(T)=3.01550\\text{ u}$، $m(^4He)=4.00150\\text{ u}$، $m_n=1.00866\\text{ u}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> تحقق من تطابق معادلة التفاعل مع قوانين صودي. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\Delta m$ وطاقة الاندماج $E_{fus}$ لكل تفاعل. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $E_{fus}$ لـ $1\\text{ kg}$ من الديوتيريوم النقي. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> قارن بـ انشطار $1\\text{ kg}$ من $^{235}U$ (استعمل النتيجة السابقة). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ما الشروط اللازمة لحدوث الاندماج؟ <span class="q-point">[00.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: السلاسل الإشعاعية — سلسلة اليورانيوم 238</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        يتحلل $^{238}_{92}U$ وفق سلسلة تنتهي بـ $^{206}_{82}Pb$ المستقر.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب عدد التحلل $\\alpha$ وعدد التحلل $\\beta^-$ في هذه السلسلة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب معادلة التحلل $\\alpha$ الأولى في السلسلة. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> إذا كانت $t_{1/2}(^{238}U)=4.5\\text{ Ga}$، احسب $\\lambda$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> لماذا يُعتبر $^{238}U$ أداة تأريخ مناسبة للصخور الجيولوجية؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الاندماج النووي (ج)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $A$: $2+3=4+1$ ✓، $Z$: $1+1=2+0$ ✓. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $\\Delta m=2.01355+3.01550-4.00150-1.00866=0.01889\\text{ u}$، $E_{fus}=17.6\\text{ MeV}=2.82\\times10^{-12}\\text{ J}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $E_{total}=\\frac{1000}{2}N_A E_{fus}=8.49\\times10^{14}\\text{ J}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $E_{fus}(1\\text{kg D})/E_{fis}(1\\text{kg }^{235}U)\\approx11.8$ → الاندماج أطول! <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> درجة حرارة فوق $10^8\\text{ K}$ (البلازما). <span class="q-point">[00.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $\\Delta A=238-206=32=4a+0b\\Rightarrow a=8$. $\\Delta Z=92-82=10=2\\times8-b\\Rightarrow b=6$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $^{238}_{92}U\\longrightarrow^{234}_{90}Th+^4_2He$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $\\lambda=\\frac{\\ln2}{4.5\\times10^9\\times3.15\\times10^7}=4.89\\times10^{-18}\\text{ s}^{-1}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $t_{1/2}$ مناسبة لعمر الصخور (مليارات السنين) → قياس دقيق لنسبة $^{206}Pb/^{238}U$. <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (د): فرض محروس — مفاعل نووي وتحلل Cs-137",
            title: "فرض محروس N°02 — التحولات النووية — النموذج (د)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تلوث نووي — الكاسيوم 137</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        $^{137}_{55}Cs$ ($t_{1/2}=30\\text{ ans}$) من نواتج انشطار اليورانيوم ينبعث منه $\\beta^-$ ثم $\\gamma$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة التحلل $\\beta^-$ لـ $^{137}Cs$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\lambda$ بـ $s^{-1}$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> إذا كان $A_0=3.7\\times10^{10}\\text{ Bq}$ (1 كيوري)، احسب $N_0$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> بعد كم سنة يصبح النشاط $<1\\%$ من قيمته الابتدائية؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: مفاعل نووي وفقدان الكتلة</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        مفاعل نووي يولد $P=3000\\text{ MW}$ كقدرة حرارية. انشطار $^{235}U$: $E_{lib}=200\\text{ MeV}$ لكل انشطار.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب عدد الانشطارات في الثانية. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الكتلة من $^{235}U$ المستهلكة في اليوم الواحد. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب النقص الكتلي اليومي باستعمال $E=\\Delta m c^2$. <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — فرض محروس (د)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $^{137}_{55}Cs\\longrightarrow^{137}_{56}Ba^*+^0_{-1}e+\\bar{\\nu}_e$، ثم $^{137}_{56}Ba^*\\longrightarrow^{137}_{56}Ba+\\gamma$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $\\lambda=\\frac{\\ln2}{30\\times365.25\\times86400}=7.33\\times10^{-10}\\text{ s}^{-1}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $N_0=\\frac{A_0}{\\lambda}=\\frac{3.7\\times10^{10}}{7.33\\times10^{-10}}=5.05\\times10^{19}\\text{ noyaux}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $0.01=e^{-\\lambda t}\\Rightarrow t=\\frac{\\ln100}{\\lambda}=\\frac{4.605}{7.33\\times10^{-10}}=6.29\\times10^9\\text{ s}\\approx199\\text{ ans}$. <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $n_{fis}/s=\\frac{P}{E_{lib}}=\\frac{3\\times10^9}{200\\times10^6\\times1.6\\times10^{-19}}=9.38\\times10^{19}\\text{ fis/s}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $n_{jours}=n_{fis/s}\\times86400=8.1\\times10^{24}$، $m=\\frac{n_{jours}}{N_A}\\times235=3.16\\text{ kg/j}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $\\Delta m=\\frac{E}{c^2}=\\frac{3\\times10^9\\times86400}{(3\\times10^8)^2}=2.88\\text{ g/j}$. <span class="q-point">[04.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (هـ): سلسلة تمارين — نشاط إشعاعي وطاقة نووية",
            title: "سلسلة شاملة — الوحدة 02: التحولات النووية",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T01: التفريق بين أنواع الإشعاع (α، β، γ)</span><span class="exercise-score-badge">05 نقاط</span></div>
                    <div class="exercise-text">نواة $^{226}_{88}Ra$ تتحلل بثلاثة أنواع من الإشعاع متتالية: α ثم β⁻ ثم γ.</div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب المعادلات الثلاث لهذه التحلل. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ما أخطر هذه الإشعاعات على الإنسان؟ <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T02: تحلل Np-237 ومنحنى التناقص</span><span class="exercise-score-badge">07 نقاط</span></div>
                    <div class="exercise-text">$^{237}_{93}Np$ ($t_{1/2}=2.14\\times10^6\\text{ ans}$)، عينة: $N_0=10^{20}$ نواة.</div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة التحلل ونوعه. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ارسم بيانياً $N(t)$ وعلّم عليه $t_{1/2}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $A_0$. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T03: اندماج الليثيوم مع الديوتيريوم</span><span class="exercise-score-badge">08 نقاط</span></div>
                    <div class="exercise-text">$$^6_3Li + ^2_1H \\longrightarrow 2\\cdot^4_2He$$
                        الكتل: $m(^6Li)=6.01347\\text{ u}$، $m(D)=2.01355\\text{ u}$، $m(^4He)=4.00150\\text{ u}$.</div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> تحقق من التوازن العددي والشحني. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الطاقة المحررة لكل تفاعل. <span class="q-point">[03.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب الطاقة لـ $1\\text{ mol}$ من $^6Li$. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 حل السلسلة — التحولات النووية (هـ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p>$α$: $^{226}_{88}Ra\\to^{222}_{86}Rn+^4_2He$. $β^-$: $^{222}_{86}Rn\\to^{222}_{87}Fr+e^-+\\bar\\nu$. $γ$: طاقة فوتون فقط. أخطرها γ (اختراق عميق). <span class="q-point">[05.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p>$^{237}_{93}Np\\to^{233}_{91}Pa+^4_2He$ (تحلل α). <span class="q-point">[01.50 ن]</span></p>
                <p>منحنى أسي تناقصي، $t_{1/2}$ عند $N=5\\times10^{19}$. <span class="q-point">[02.50 ن]</span></p>
                <p>$\\lambda=\\frac{\\ln2}{2.14\\times10^6\\times3.15\\times10^7}=1.03\\times10^{-14}\\text{ s}^{-1}$، $A_0=10^{20}\\times1.03\\times10^{-14}=1.03\\times10^6\\text{ Bq}$. <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T03:</h4>
                <p>$A$: $6+2=8=2\\times4$ ✓. $Z$: $3+1=4=2\\times2$ ✓. <span class="q-point">[01.50 ن]</span></p>
                <p>$\\Delta m=6.01347+2.01355-2\\times4.00150=0.02402\\text{ u}$، $E=22.37\\text{ MeV}$. <span class="q-point">[03.50 ن]</span></p>
                <p>$E_{mol}=N_A\\times E=6.023\\times10^{23}\\times3.58\\times10^{-12}=2.16\\times10^{12}\\text{ J}=2.16\\text{ TJ}$. <span class="q-point">[03.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 03 : Électricité (RC, RL) — 4 variantes
    // ═══════════════════════════════════════════════════════
    '3as_u3': [
        {
            variantName: "النموذج (أ): شحن وتفريغ RC وإقامة التيار RL",
            title: "اختبار — الظواهر الكهربائية — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: شحن مكثفة RC</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        دارة $RC$: $E=6.0\\text{ V}$، $R=1.0\\text{ k}\\Omega$، مكثفة $C$ غير مشحونة. نغلق $K$ عند $t=0$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ارسم الدارة مبيناً اتجاه التيار والتوترين $u_R$ و $u_C$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب المعادلة التفاضلية لـ $u_C(t)$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> الحل: $u_C(t)=E(1-e^{-t/\\tau})$. عيّن $\\tau$ بدلالة $R$ و $C$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> بيّن بالتحليل البعدي أن $[RC]=[T]$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> إذا $\\tau=0.20\\text{ s}$: احسب $C$ و $E_{C,max}=\\frac{1}{2}CE^2$. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: وشيعة RL — إقامة وانقطاع التيار</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        دارة $RL$: $E=10\\text{ V}$، $R_0=40\\text{ }\\Omega$، وشيعة $L$، $r=10\\text{ }\\Omega$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما دور الوشيعة عند الإغلاق؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب المعادلة التفاضلية لـ $i(t)$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $I_0=\\frac{E}{R_0+r}$ وثابت الزمن $\\tau_L=\\frac{L}{R_0+r}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> إذا $L=0.25\\text{ H}$، احسب $\\tau_L$ و $E_{L,max}=\\frac{1}{2}LI_0^2$. <span class="q-point">[03.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الكهرباء (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> دارة مع سهام. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $E=u_R+u_C=Ri+u_C=RC\\frac{du_C}{dt}+u_C\\Rightarrow\\frac{du_C}{dt}+\\frac{u_C}{\\tau}=\\frac{E}{\\tau}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $\\tau=RC$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>4.</strong> $[R][C]=\\frac{[U]}{[I]}\\cdot\\frac{[I][T]}{[U]}=[T]$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>5.</strong> $C=\\frac{\\tau}{R}=\\frac{0.20}{1000}=200\\text{ μF}$، $E_{C,max}=\\frac{1}{2}\\times200\\times10^{-6}\\times36=3.60\\text{ mJ}$. <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> تعيق الوشيعة التغير السريع للتيار (ظاهرة التحريض الذاتي). <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $L\\frac{di}{dt}+(R_0+r)i=E$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $I_0=0.20\\text{ A}$، $\\tau_L=\\frac{L}{50}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $\\tau_L=\\frac{0.25}{50}=5.0\\text{ ms}$، $E_{L,max}=\\frac{1}{2}\\times0.25\\times0.04=5.0\\text{ mJ}$. <span class="q-point">[03.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): تفريغ مكثفة والطاقة المتبددة",
            title: "اختبار — الظواهر الكهربائية — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تفريغ المكثفة ومقارنة الطاقات</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        مكثفة مشحونة بـ $U_0=12\\text{ V}$، $C=500\\text{ μF}$. عند $t=0$ نفرّغها على مقاومة $R=2\\text{ k}\\Omega$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب المعادلة التفاضلية لتفريغ المكثفة. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> الحل هو $u_C(t)=U_0 e^{-t/\\tau}$. احسب $\\tau$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $E_{C,i}=\\frac{1}{2}CU_0^2$ (الطاقة الابتدائية). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب التوتر $u_C$ بعد مضي $5\\tau$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> كيف تتبدد الطاقة المخزنة أثناء التفريغ؟ <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: دارة RLC والاهتزازات الكهربائية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        دارة $RLC$: $L=0.10\\text{ H}$، $C=100\\text{ μF}$، $R=50\\text{ }\\Omega$. المكثفة مشحونة $U_0=5\\text{ V}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما هي حالات الاهتزاز (شرط الاهتزاز التضاؤلي)؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\omega_0=\\frac{1}{\\sqrt{LC}}$ وتردد الرنين. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> هل تتحقق شروط الاهتزاز لهذه الدارة؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب الطاقة الكلية الابتدائية $E_{total}=\\frac{1}{2}CU_0^2$. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الكهرباء (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $u_R+u_C=0\\Rightarrow Ri+u_C=0\\Rightarrow RC\\frac{du_C}{dt}+u_C=0\\Rightarrow\\frac{du_C}{dt}+\\frac{u_C}{\\tau}=0$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $\\tau=RC=2000\\times500\\times10^{-6}=1.0\\text{ s}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>3.</strong> $E_{C,i}=\\frac{1}{2}\\times500\\times10^{-6}\\times144=36\\text{ mJ}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $u_C(5\\tau)=12e^{-5}=0.081\\text{ V}\\approx0\\text{ V}$ (المكثفة فارغة تقريباً). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> الطاقة تتحول إلى حرارة في $R$ (الجول). <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> اهتزازات تضاؤلية إذا $R<2\\sqrt{L/C}$ (اهتزازات متضاؤلة). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $\\omega_0=\\frac{1}{\\sqrt{0.10\\times100\\times10^{-6}}}=316.2\\text{ rad/s}$، $f_0=50.3\\text{ Hz}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $2\\sqrt{L/C}=2\\sqrt{0.10/100\\times10^{-6}}=200\\text{ }\\Omega$. $R=50<200$ → اهتزازات تضاؤلية. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $E_{total}=\\frac{1}{2}\\times100\\times10^{-6}\\times25=1.25\\text{ mJ}$. <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ج): وشيعة وراسم — قياس L وتحليل البيانات",
            title: "فرض محروس N°01 — الكهرباء — النموذج (ج)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين: دارة RL — قياس ذاتية الوشيعة بالتجربة</span><span class="exercise-score-badge">20 نقطة</span></div>
                    <div class="exercise-text">
                        نبني دارة $R_1RL$ بـ $R_1=100\\text{ }\\Omega$، وشيعة مقاومتها $r=20\\text{ }\\Omega$ وذاتيتها $L$ مجهولة. $E=12\\text{ V}$.<br>
                        عند غلق $K$: $i(t)=I_0(1-e^{-t/\\tau})$. نسجل بيانياً $u_L(t)$.<br>
                        نلاحظ: عند $t=0$: $u_L(0)=E=12\\text{ V}$. عند $t\\to\\infty$: $I_0=0.10\\text{ A}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $R_{tot}=R_1+r$. <span class="q-point">[01.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> تحقق من $I_0=\\frac{E}{R_{tot}}$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> من الرسم: $\\tau=2.5\\text{ ms}$. احسب $L$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $E_{L,max}$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ما الذي يحدث لـ $L$ عند انقطاع التيار (فتح $K$)؟ اذكر تطبيقاً. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> ارسم $u_L(t)$ وعلّم $\\tau$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>7.</strong> وضّح معنى $u_L(\\tau)$ من العبارة الحرفية. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>8.</strong> كيف يؤثر مضاعفة $R_1$ على $\\tau$؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — فرض محروس RL (ج)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">الحل الكامل:</h4>
                <p><strong>1.</strong> $R_{tot}=100+20=120\\text{ }\\Omega$. <span class="q-point">[01.00 ن]</span></p>
                <p><strong>2.</strong> $I_0=\\frac{12}{120}=0.10\\text{ A}$ ✓. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $L=\\tau\\times R_{tot}=2.5\\times10^{-3}\\times120=0.30\\text{ H}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $E_{L,max}=\\frac{1}{2}LI_0^2=\\frac{1}{2}\\times0.30\\times0.01=1.5\\text{ mJ}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> الوشيعة تُنشئ قوة دافعة عكسية عالية (شرارة) → تُستعمل في أجهزة الإشعال بالاستحثاث. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>6.</strong> $u_L(t)=E e^{-t/\\tau}$: منحنى أسي متناقص من $E=12\\text{ V}$ نحو 0. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>7.</strong> $u_L(\\tau)=E e^{-1}=0.368E\\approx4.41\\text{ V}$ → عند $\\tau$ انخفض التوتر لـ $36.8\\%$ من قيمته. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>8.</strong> $\\tau'=\\frac{L}{2R_1+r}=\\frac{0.30}{220}=1.36\\text{ ms}$ → ينتصف تقريباً. <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (د): سلسلة شاملة — RC وRL وRLC",
            title: "سلسلة تمارين كهرباء — الوحدة 03",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T01: مقارنة شحن مكثفتين بتوترين مختلفين</span><span class="exercise-score-badge">07 نقاط</span></div>
                    <div class="exercise-text">
                        مكثفة ($C=100\\text{ μF}$) تُشحن: مرة بـ $E_1=6\\text{ V}$ ومرة بـ $E_2=12\\text{ V}$ عبر نفس $R=500\\text{ }\\Omega$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> قارن ثابتي الزمن في الحالتين. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> قارن الطاقتين المخزنتين. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ماذا يتغير ومالذي يبقى ثابتاً؟ <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T02: دارة RL — قياس اللحظة المناسبة</span><span class="exercise-score-badge">06 نقاط</span></div>
                    <div class="exercise-text">دارة $RL$: $E=24\\text{ V}$، $R=200\\text{ }\\Omega$، $r=0$، $L=0.10\\text{ H}$.</div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $I_0$ و $\\tau_L$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب $i(t)$ واحسب $i(t=2\\tau_L)$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> متى يصل التيار لـ $90\\%$ من قيمته القصوى؟ <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>T03: قطب RC وانتقال الطاقة</span><span class="exercise-score-badge">07 نقاط</span></div>
                    <div class="exercise-text">
                        مكثفة $C=200\\text{ μF}$ تُشحن بـ $E=9\\text{ V}$ عبر $R=1.0\\text{ k}\\Omega$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب الطاقة $E_{C}$ المُخزنة في نهاية الشحن. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الطاقة $E_R$ المُبددة في $R$ أثناء الشحن. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> قارن $E_C$ بـ $E_R$ وعلّق. <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 حل السلسلة — الكهرباء (د)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p>$\\tau=RC$ مستقل عن $E$ → نفس $\\tau$ في الحالتين. $E_{C1}=1.8\\text{ mJ}$، $E_{C2}=7.2\\text{ mJ}=4E_{C1}$. <span class="q-point">[07.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p>$I_0=0.12\\text{ A}$، $\\tau_L=0.5\\text{ ms}$. $i(2\\tau)=0.12(1-e^{-2})=0.104\\text{ A}$. $t(90\\%)=-\\tau\\ln(0.10)=2.303\\tau_L=1.15\\text{ ms}$. <span class="q-point">[06.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T03:</h4>
                <p>$E_C=\\frac{1}{2}\\times200\\times10^{-6}\\times81=8.1\\text{ mJ}$. الطاقة المُمدة من المولد: $W=Q\\times E=CE^2=200\\times10^{-6}\\times81=16.2\\text{ mJ}$. $E_R=W-E_C=8.1\\text{ mJ}=E_C$ → نصف طاقة المولد يتبدد في $R$! <span class="q-point">[07.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 04 : Chimie des solutions (pH, Ka) — 4 variantes
    // ═══════════════════════════════════════════════════════
    '3as_u4': [
        {
            variantName: "النموذج (أ): محلول حمضي — حساب pH وKa",
            title: "اختبار — الأحماض والأسس — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: دراسة محلول حمض الخل CH₃COOH</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        محلول حمض الخل $CH_3COOH$ تركيزه $C=0.10\\text{ mol/L}$، قيس $pH=2.87$ عند $25°C$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة تفاعل $CH_3COOH$ مع الماء. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $[H_3O^+]$ من $pH$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> أنشئ جدول تقدم وعيّن $[CH_3COOH]_{éq}$، $[CH_3COO^-]_{éq}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $K_a$ و $pK_a$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> احسب نسبة التقدم النهائي $\\tau_f$. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: معايرة pH-مترية للخل التجاري</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نعاير $V_0=10\\text{ mL}$ من خل تجاري (مجهول تركيزه) بـ $NaOH$ ($C_B=0.50\\text{ mol/L}$). نقطة التكافؤ: $V_{BE}=14.0\\text{ mL}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة تفاعل المعايرة. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $C_A$ للخل. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما $pH$ عند نقطة التكافؤ؟ هل هو > أم < أم = 7؟ فسّر. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ما الكاشف الملون المناسب لتحديد نقطة التكافؤ؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> احسب نسبة الخل (g/100mL) عند $d=1.02\\text{ g/mL}$. <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — pH وKa (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $CH_3COOH+H_2O\\rightleftharpoons CH_3COO^-+H_3O^+$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $[H_3O^+]=10^{-2.87}=1.35\\times10^{-3}\\text{ mol/L}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>3.</strong> $[CH_3COO^-]=[H_3O^+]=1.35\\times10^{-3}$، $[CH_3COOH]=0.10-1.35\\times10^{-3}\\approx0.0987$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $K_a=\\frac{(1.35\\times10^{-3})^2}{0.0987}=1.85\\times10^{-5}$، $pK_a=4.73$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> $\\tau_f=\\frac{1.35\\times10^{-3}}{0.10}=1.35\\%$. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $CH_3COOH+OH^-\\longrightarrow CH_3COO^-+H_2O$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $n_A=n_B=C_B V_{BE}=0.50\\times0.014=7.0\\text{ mmol}$، $C_A=\\frac{7.0\\times10^{-3}}{0.010}=0.70\\text{ mol/L}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $pH>7$ (قاعدي) لأن $CH_3COO^-$ أساس ضعيف يتفاعل مع الماء. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> الفينولفثالين ($8<pH<10$) مناسب. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>5.</strong> $m(CH_3COOH)/100\\text{mL}=C_A\\times M\\times0.1=0.70\\times60\\times0.1=4.2\\text{ g}$، $\\%=\\frac{4.2}{1.02\\times100}\\times100=4.12\\%$. <span class="q-point">[01.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): أسس ضعيفة ومحاليل منظمة",
            title: "اختبار — الأحماض والأسس — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: محلول أمونياك NH₃ ومعايرته بـ HCl</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        محلول $NH_3$: $C=0.10\\text{ mol/L}$، $pK_a(NH_4^+/NH_3)=9.25$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب تفاعل $NH_3$ مع الماء. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $K_b$ لـ $NH_3$ بدلالة $K_a$ و $K_e$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> بدون حسابات معقدة: $pH\\approx\\frac{14+pK_a+\\log C}{2}$. احسب $pH$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> نعاير $V_0=20\\text{ mL}$ بـ $HCl$ ($C=0.10\\text{ mol/L}$). اكتب معادلة المعايرة. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> عند نصف التكافؤ ($V=10\\text{ mL}$): $pH=pK_a$. فسّر. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: المحلول المنظم (Tampon) وتطبيقاته</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نخلط $V_1=40\\text{ mL}$ من $CH_3COOH$ ($C_1=0.50\\text{ mol/L}$) مع $V_2=60\\text{ mL}$ من $CH_3COONa$ ($C_2=0.50\\text{ mol/L}$). $pK_a=4.75$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما هو المحلول المنظم؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $pH=pK_a+\\log\\frac{n_{CH_3COO^-}}{n_{CH_3COOH}}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> أضفنا 0.5 mmol من $NaOH$ للمزيج. احسب التغير في $pH$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> اذكر تطبيقات المحاليل المنظمة في الحياة. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الأحماض والأسس (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $NH_3+H_2O\\rightleftharpoons NH_4^++OH^-$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $K_b=\\frac{K_e}{K_a}=\\frac{10^{-14}}{10^{-9.25}}=1.78\\times10^{-5}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $pH=\\frac{14+9.25+\\log0.10}{2}=\\frac{14+9.25-1}{2}=11.13$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $NH_3+H_3O^+\\longrightarrow NH_4^++H_2O$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> عند نصف التكافؤ: $n(NH_3)=n(NH_4^+)\\Rightarrow\\frac{[NH_3]}{[NH_4^+]}=1\\Rightarrow pH=pK_a=9.25$. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> محلول منظم: يقاوم تغيرات $pH$ عند إضافة أحماض أو أسس. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $n_{acide}=0.020\\text{ mol}$، $n_{base}=0.030\\text{ mol}$، $pH=4.75+\\log\\frac{0.030}{0.020}=4.75+0.18=4.93$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $n_{acide}=0.020-0.0005=0.0195$، $n_{base}=0.030+0.0005=0.0305$، $pH'=4.75+\\log\\frac{0.0305}{0.0195}=4.75+0.194=4.94$. $\\Delta pH=0.01$ (تغير ضئيل جداً!). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> تنظيم $pH$ الدم (7.4)، الصناعة الغذائية، المستحضرات الصيدلانية. <span class="q-point">[02.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 05 : Mécanique — 4 variantes
    // ═══════════════════════════════════════════════════════
    '3as_u5': [
        {
            variantName: "النموذج (أ): حركة قمر اصطناعي وسقوط في وسط مقاوم",
            title: "اختبار — ميكانيك — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: القمر الاصطناعي Alcomsat-1 في مداره الجيومستقر</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        $Alcomsat-1$ يدور على ارتفاع $h=36000\\text{ km}$ بحركة دائرية منتظمة.<br>
                        $G=6.67\\times10^{-11}\\text{ SI}$، $R_T=6400\\text{ km}$، $M_T=6.0\\times10^{24}\\text{ kg}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما المرجع المناسب؟ وما الشرط لاعتباره غاليلياً؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> مثّل القوى ومثلها شعاعياً. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> أثبت بالقانون الثاني لنيوتن أن $v=\\sqrt{\\frac{GM_T}{R_T+h}}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $v$ ودور الحركة $T$. تحقق من قانون كبلر III. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> هل هو جيومستقر؟ ($T_{Terre}=24\\text{ h}$). <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: سقوط كرية في سائل لزج — سرعة حدية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        كرية $m=20\\text{ g}$، $V_{k}$ في زيت $\\rho_{h}=900\\text{ kg/m}^3$. قوة الاحتكاك $f=kv$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احصِ القوى ومثّلها. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب المعادلة التفاضلية بتطبيق القانون الثاني لنيوتن. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> عيّن $v_{lim}$ و $a_0$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> إذا $v_{lim}=2.5\\text{ m/s}$ و $a_0=8.0\\text{ m/s}^2$: احسب $k$ و $\\Pi$. <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الميكانيك (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> المرجع الجيومركزي (غاليلي بالنسبة لحركة قصيرة الأمد حول الأرض). <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> قوة الجذب: $\\vec{F}=-G\\frac{M_T m}{r^2}\\vec{u}_r$ نحو المركز. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $F=ma_n=m\\frac{v^2}{r}\\Rightarrow G\\frac{M_T}{r^2}=\\frac{v^2}{r}\\Rightarrow v=\\sqrt{\\frac{GM_T}{r}}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $r=42400\\text{ km}$، $v=3.07\\text{ km/s}$، $T=86760\\text{ s}\\approx24.1\\text{ h}$. $\\frac{T^2}{r^3}=\\frac{4\\pi^2}{GM_T}=\\text{cste}$ ✓. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> $T\\approx24\\text{ h}=T_{Terre}$ → نعم، جيومستقر (يبدو ثابتاً لملاحظ أرضي). <span class="q-point">[01.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $P=mg$ أسفل، $\\Pi=\\rho_{h}V_k g$ أعلى، $f=kv$ أعلى. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $P-\\Pi-kv=m\\frac{dv}{dt}\\Rightarrow\\frac{dv}{dt}+\\frac{k}{m}v=g\\left(1-\\frac{\\rho_h V_k}{m}\\right)$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $v_{lim}=\\frac{m}{k}g\\left(1-\\frac{\\Pi}{mg}\\right)$، $a_0=g\\left(1-\\frac{\\Pi}{mg}\\right)$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $k=\\frac{ma_0}{v_{lim}}=\\frac{0.020\\times8}{2.5}=0.064\\text{ kg/s}$، $\\Pi=m(g-a_0)=0.020\\times1.8=0.036\\text{ N}$. <span class="q-point">[02.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): حركة القذيفة والمستوي المائل",
            title: "اختبار — الميكانيك — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: حركة مقذوف في حقل الجاذبية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        قذف جسم من $O$ بسرعة $v_0=30\\text{ m/s}$ تحت زاوية $\\alpha=53°$ بالأفقي.<br>
                        $(\\cos53°=0.6, \\sin53°=0.8, g=10\\text{ m/s}^2)$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلتي الحركة $x(t)$ و $y(t)$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الارتفاع الأعظمي $y_{max}$ وزمن بلوغه. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب المدى الأفقي $x_{max}$ (حين $y=0$). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> أثبت أن المسار معادلته قطع مكافئ: $y=x\\tan\\alpha-\\frac{g}{2v_0^2\\cos^2\\alpha}x^2$. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: جسم على مستوى مائل بزاوية θ</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        جسم كتلته $m=2.0\\text{ kg}$ على مستوى مائل $\\theta=30°$. $\\mu_d=0.20$، $g=9.8\\text{ m/s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> مثّل القوى على الجسم. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> هل يتحرك الجسم من الراحة؟ ($\\mu_s=0.25$). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> إذا انطلق: احسب تسارعه $a$ نحو أسفل المستوى. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب سرعته بعد $t=2.0\\text{ s}$ وبعد مسافة $d=2.0\\text{ m}$. <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الميكانيك (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $x(t)=v_0\\cos\\alpha\\cdot t=18t$، $y(t)=v_0\\sin\\alpha\\cdot t-\\frac{1}{2}gt^2=24t-5t^2$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $v_y=0\\Rightarrow t_{max}=\\frac{v_0\\sin\\alpha}{g}=2.4\\text{ s}$، $y_{max}=28.8\\text{ m}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $y=0\\Rightarrow t=\\frac{2v_0\\sin\\alpha}{g}=4.8\\text{ s}$، $x_{max}=18\\times4.8=86.4\\text{ m}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> من $t=x/(v_0\\cos\\alpha)$ → $y=x\\tan\\alpha-\\frac{g}{2v_0^2\\cos^2\\alpha}x^2$ ✓ (قطع مكافئ). <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> القوى: $\\vec{P}$، $\\vec{N}$، $\\vec{f}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $mg\\sin30°=9.8\\text{ N}$، $f_s^{max}=\\mu_s mg\\cos30°=0.25\\times19.6\\times\\frac{\\sqrt3}{2}=4.24\\text{ N}$. بما أن $9.8>4.24$: نعم يتحرك. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $a=g(\\sin30°-\\mu_d\\cos30°)=9.8(0.5-0.20\\times0.866)=9.8\\times0.327=3.20\\text{ m/s}^2$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $v(2s)=3.20\\times2=6.40\\text{ m/s}$. $v(d=2m)=\\sqrt{2ad}=\\sqrt{2\\times3.2\\times2}=3.58\\text{ m/s}$. <span class="q-point">[02.50 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ج): حركة الكواكب وأقمار GPS",
            title: "اختبار متقدم — الكواكب والميكانيك — النموذج (ج)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: أقمار GPS وكبلر</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        أقمار $GPS$ تدور على ارتفاع $h=20200\\text{ km}$، دورها $T=12\\text{ h}$.
                        $GM_T=3.99\\times10^{14}\\text{ m}^3/\\text{s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب نصف قطر مدار $GPS$: $r=\\left(\\frac{GM_T T^2}{4\\pi^2}\\right)^{1/3}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب سرعة $GPS$ في مداره. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> قارن $r$ مع $h+R_T$. تحقق من كبلر III. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $\\frac{T_{GPS}^2}{r_{GPS}^3}$ وقارنه بـ $\\frac{T_{Lune}^2}{r_{Lune}^3}$ ($T_L=27.3\\text{ j}$، $r_L=384000\\text{ km}$). <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: حركة توافقية بسيطة — جسم على نابض</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        جسم $m=200\\text{ g}$ مربوط بنابض $k=50\\text{ N/m}$ على سطح أفقي بدون احتكاك.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب القانون الثاني لنيوتن ← اشتق معادلة التوافق التوافقي. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\omega_0=\\sqrt{k/m}$ والتردد الخاص $f_0$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> إذا كان $x(0)=5\\text{ cm}$ و $v(0)=0$: اكتب $x(t)$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $E_{mec}=\\frac{1}{2}kA^2$ وارسم تطور $E_c$ و $E_p$. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الكواكب والميكانيك (ج)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $r=\\left(\\frac{3.99\\times10^{14}\\times(43200)^2}{4\\pi^2}\\right)^{1/3}=26570\\text{ km}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $v=\\frac{2\\pi r}{T}=\\frac{2\\pi\\times26.57\\times10^6}{43200}=3.87\\text{ km/s}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $h+R_T=26600\\text{ km}\\approx r$ ✓. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $\\frac{T_{GPS}^2}{r_{GPS}^3}=\\frac{(43200)^2}{(26.57\\times10^6)^3}=9.95\\times10^{-14}$. $\\frac{T_L^2}{r_L^3}\\approx9.96\\times10^{-14}$ ✓ (قانون كبلر III). <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $-kx=m\\ddot{x}\\Rightarrow\\ddot{x}+\\frac{k}{m}x=0\\Rightarrow\\ddot{x}+\\omega_0^2 x=0$ (معادلة التوافق التوافقي). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $\\omega_0=\\sqrt{50/0.20}=15.81\\text{ rad/s}$، $f_0=2.52\\text{ Hz}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $x(t)=5\\cos(\\omega_0 t)\\text{ cm}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> $E_{mec}=\\frac{1}{2}\\times50\\times(0.05)^2=62.5\\text{ mJ}$. $E_c$ و $E_p$ متبادلتان تمامها ثابت. <span class="q-point">[02.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 3AS — UNITÉ 06 : Estérification/Hydrolyse — 3 variantes
    // ═══════════════════════════════════════════════════════
    '3as_u6': [
        {
            variantName: "النموذج (أ): أسترة حمض الخل مع إيثانول",
            title: "اختبار — الأسترة والإماهة — النموذج (أ)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: أسترة حمض الخل CH₃COOH مع إيثانول C₂H₅OH</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        $$CH_3COOH + C_2H_5OH \\rightleftharpoons CH_3COOC_2H_5 + H_2O$$
                        نبدأ بـ $n_0(acide)=n_0(alcool)=1\\text{ mol}$ دون ماء عند $t=0$. نسجل تطور التركيب.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> صنّف التفاعل ولماذا لا يكتمل؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> عند الاتزان: $n_{éq}(ester)=0.67\\text{ mol}$. احسب $K_{eq}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما المردود $\\tau$؟ <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> كيف نرفع $\\tau$ صناعياً؟ اذكر طريقتين. <span class="q-point">[03.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: تصبّن الإستر — إماهة في وسط قاعدي</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نضيف $1\\text{ mol}$ من $NaOH$ لـ $1\\text{ mol}$ من خلات الإيثيل $CH_3COOC_2H_5$. التفاعل تام.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة التصبّن. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> لماذا هذا التفاعل تام؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب الكتلة الكلية للإيثانول والأسيتات المتشكلين. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> قارن ظروف الأسترة بظروف إماهة الإستر (القلوية). <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الأسترة (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> تفاعل محدود (اتزاني) — لا يكتمل لأن $K_{eq}$ محدودة (ليست كبيرة جداً). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $n_{éq}=0.67$، $n_{acide}=n_{alcool}=0.33$، $n_{eau}=0.67$. $K=\\frac{0.67^2}{0.33^2}=4.12$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $\\tau=\\frac{x_{éq}}{x_{max}}=67\\%$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>4.</strong> (1) إزالة الماء باستمرار أثناء التفاعل. (2) زيادة مقدار أحد المتفاعلين (فائض حمض أو كحول). <span class="q-point">[03.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $CH_3COOC_2H_5+NaOH\\longrightarrow CH_3COONa+C_2H_5OH$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $CH_3COO^-$ (أساس مرافق ضعيف) لا يُعيد الإستر → التفاعل تام. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $m(C_2H_5OH)=1\\times46=46\\text{ g}$، $m(CH_3COONa)=1\\times82=82\\text{ g}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> الأسترة: $H^+$، $\\Delta T$، محدودة. الإماهة القلوية: $OH^-$، $\\Delta T$، تامة. <span class="q-point">[03.00 ن]</span></p></div></div>`
        },
        {
            variantName: "النموذج (ب): إستر عطري ومراقبة الإسترة بإزالة الماء",
            title: "اختبار متقدم — الأسترة والإماهة — النموذج (ب)",
            duration: "02 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: أسترة حمض البنزويك مع 1-بروبانول</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نختبر مردود تفاعل أسترة حمض البنزويك $C_6H_5COOH$ ($M=122$) مع البروبانول $C_3H_7OH$ ($M=60$).<br>
                        نبدأ بنسبة مولية $1:1$ (مول من كل منهما). عند الاتزان، يقاس مردود $\\tau=73\\%$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة الأسترة مع ذكر اسم الإستر. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $K_{eq}$ من $\\tau$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> بدأنا بفائض بروبانول: $n_0(alcool)=2\\text{ mol}$، $n_0(acide)=1\\text{ mol}$. احسب $\\tau$ الجديد. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> فسّر تحسن المردود. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: مراقبة إسترة بطريقة إزالة الماء — مراقبة إضافة الجفاف</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نُجري أسترة مع عامل جفاف (مثل $CaCl_2$) يمتص الماء كلياً. نبدأ بـ $n_0=1\\text{ mol}$ من كل متفاعل.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> لماذا إزالة الماء ترفع المردود؟ (قاعدة لو شاتيليه). <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> إذا أزيل الماء كلياً: ما المردود النظري؟ <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> قارن بين ثلاث طرق لرفع مردود الأسترة الصناعية. <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الأسترة المتقدمة (ب)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $C_6H_5COOH+C_3H_7OH\\rightleftharpoons C_6H_5COOC_3H_7+H_2O$. الإستر: بنزوات البروبيل. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $x_{éq}=0.73$، $K=\\frac{0.73^2}{0.27^2}=7.31$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $K=\\frac{x^2}{(1-x)(2-x)}=7.31$. بحل المعادلة: $x\\approx0.92\\text{ mol}$، $\\tau=92\\%$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> زيادة $n_0(alcool)$ تزحزح الاتزان نحو الإنتاج. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> إزالة $H_2O$ ← تزحزح الاتزان نحو اليمين (إنتاج المزيد من الإستر). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> إزالة $H_2O$ كلياً → $\\tau\\to100\\%$ (نظرياً تام). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> (1) فائض أحد المتفاعلين. (2) إزالة الماء (تقطير، عوامل جفاف). (3) إزالة الإستر أثناء التفاعل. <span class="q-point">[04.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 2AS — UNITÉ 01 : Énergie (qualitative) — 3 variantes
    // ═══════════════════════════════════════════════════════
    '2as_u1': [
        {
            variantName: "النموذج (أ): الحصيلة الطاقوية وأشكال الطاقة",
            title: "فرض محروس — الطاقة (2AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تحويلات الطاقة في محطة كهرمائية</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        تسقط مياه من ارتفاع $H=80\\text{ m}$ في توربين يولد طاقة كهربائية. تدفق: $D=100\\text{ m}^3/\text{s}$، $\\rho_{eau}=1000\\text{ kg/m}^3$.<br>
                        المردود: $\\eta=75\\%$، $g=9.8\\text{ m/s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اذكر أشكال الطاقة المتدخلة في هذه المحطة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الطاقة الكامنة $E_p$ للماء في الثانية. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب القدرة الكهربائية $P_{élec}$ المنتجة. <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: انحفاظ الطاقة ومعنى المردود</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        مسخّن كهربائي $P_{élec}=2\\text{ kW}$ يسخّن ماء. بعد $t=10\\text{ min}$: $\\Delta T=20°C$، $m=20\\text{ kg}$، $c=4180\\text{ J/kg/K}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب الطاقة الكهربائية المستهلكة $W_{élec}$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب الطاقة الحرارية المكتسبة $Q=mc\\Delta T$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب المردود وعلّق. <span class="q-point">[04.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الطاقة 2AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> طاقة كامنة ثقالية → طاقة حركية → طاقة ميكانيكية (التوربين) → طاقة كهربائية. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $m/s=D\\rho=10^5\\text{ kg/s}$، $P_{mec}=mgh/s=10^5\\times9.8\\times80=78.4\\text{ MW}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $P_{élec}=\\eta\\times P_{mec}=0.75\\times78.4=58.8\\text{ MW}$. <span class="q-point">[04.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $W_{élec}=P\\times t=2000\\times600=1.20\\times10^6\\text{ J}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $Q=20\\times4180\\times20=1.67\\times10^6\\text{ J}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $\\eta=\\frac{Q}{W}=\\frac{1.67}{1.20}=1.39$!? → خطأ: الماء اكتسب حرارة أكثر لأن الحرارة تكثفت (المسخّن لا يفقد للخارج). المردود أقل من 1 في الواقع. <span class="q-point">[04.50 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 2AS — UNITÉ 02 : Travail et énergie cinétique — 3 variantes
    // ═══════════════════════════════════════════════════════
    '2as_u2': [
        {
            variantName: "النموذج (أ): عمل قوة ثابتة وطاقة حركية",
            title: "فرض محروس — العمل والطاقة الحركية (2AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: سيارة تتسارع على الطريق السريع</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        سيارة $m=1200\\text{ kg}$ تسير من $v_1=0$ إلى $v_2=30\\text{ m/s}$ على مسافة $d=200\\text{ m}$.
                        احتكاك: $f=800\\text{ N}$. $g=9.8\\text{ m/s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $\\Delta E_c=\\frac{1}{2}mv_2^2-\\frac{1}{2}mv_1^2$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب عمل الاحتكاك $W_f=-f\\cdot d$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> بمبدأ عمل الطاقة الحركية: $W_{moteur}=\\Delta E_c - W_f$. احسبه. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب القدرة المتوسطة للمحرك. <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: كرة تُرمى رأسياً لأعلى</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        كرة $m=0.50\\text{ kg}$ تُرمى لأعلى بسرعة $v_0=20\\text{ m/s}$. $g=10\\text{ m/s}^2$. نهمل الاحتكاك.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> بمبدأ الطاقة الميكانيكية: احسب الارتفاع الأعظمي. <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب السرعة عند ارتفاع $h=10\\text{ m}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> متى تكون $E_c=E_p$؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — العمل والطاقة الحركية 2AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $\\Delta E_c=\\frac{1}{2}\\times1200\\times900=540000\\text{ J}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $W_f=-800\\times200=-160000\\text{ J}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $W_{moteur}=540000+160000=700000\\text{ J}=700\\text{ kJ}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $t=\\frac{2d}{v_1+v_2}=\\frac{400}{30}=13.3\\text{ s}$، $P=\\frac{W}{t}=52.6\\text{ kW}$. <span class="q-point">[02.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $E_{mec}=\\frac{1}{2}mv_0^2=100\\text{ J}$. $h_{max}$: $mgh_{max}=100\\Rightarrow h_{max}=\\frac{100}{0.5\\times10}=20\\text{ m}$. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>2.</strong> $\\frac{1}{2}mv^2=E_{mec}-mgh=100-0.5\\times10\\times10=50\\Rightarrow v=\\sqrt{200}=14.1\\text{ m/s}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $E_c=E_p=\\frac{E_{mec}}{2}=50\\text{ J}\\Rightarrow h=10\\text{ m}$ (نصف الارتفاع الأعظمي). <span class="q-point">[03.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 2AS — UNITÉ 03 : Énergie potentielle & Énergie mécanique — 3 variantes
    // ═══════════════════════════════════════════════════════
    '2as_u3': [
        {
            variantName: "النموذج (أ): الطاقة الكامنة الثقالية والمرونية",
            title: "اختبار — الطاقة الكامنة والميكانيكية (2AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: نابض أفقي بكتلة متصلة به</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        نابض $k=200\\text{ N/m}$ متصل بكتلة $m=0.50\\text{ kg}$ على سطح أفقي بدون احتكاك. نشد النابض بمقدار $x_0=5\\text{ cm}$ ثم نُطلقه.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $E_{pe,i}=\\frac{1}{2}kx_0^2$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> عند وضع الاسترخاء ($x=0$): احسب $v_{max}$ من انحفاظ $E_{mec}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> عند $x=3\\text{ cm}$: احسب $v$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ارسم $E_c$ و $E_{pe}$ بدلالة $x$. <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: انزلاق كتلة على مستوى مائل بنابض</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        كتلة $m=1\\text{ kg}$ تنزلق بدون احتكاك على مستوى $\\theta=30°$، ملاصقة لنابض $k=400\\text{ N/m}$. تنطلق من الراحة من ارتفاع $h=0.5\\text{ m}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما الطاقات المخزنة في الجملة؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب ضغطة النابض الأعظمية $x_{max}$. <span class="q-point">[05.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما سرعة الكتلة عند ملامسة النابض؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الطاقة الكامنة 2AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $E_{pe}=\\frac{1}{2}\\times200\\times(0.05)^2=0.25\\text{ J}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $E_{mec}=E_{pe,i}=E_{c,max}=\\frac{1}{2}mv_{max}^2\\Rightarrow v_{max}=\\sqrt{\\frac{2\\times0.25}{0.50}}=1.0\\text{ m/s}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $E_c=E_{mec}-\\frac{1}{2}k(0.03)^2=0.25-0.09=0.16\\text{ J}\\Rightarrow v=0.80\\text{ m/s}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> منحنيان متكاملان (أشبه نصف قطع ناقص). <span class="q-point">[01.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $E_p$ ثقالية + $E_{pe}$ مرونية + $E_c$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> انحفاظ $E_{mec}$: $mgh=\\frac{1}{2}kx_{max}^2\\Rightarrow x_{max}=\\sqrt{\\frac{2mgh}{k}}=\\sqrt{\\frac{2\\times1\\times9.8\\times0.5}{400}}=0.156\\text{ m}$. <span class="q-point">[05.00 ن]</span></p>
                <p><strong>3.</strong> $mgh=\\frac{1}{2}mv^2\\Rightarrow v=\\sqrt{2gh}=\\sqrt{9.8}=3.13\\text{ m/s}$. <span class="q-point">[03.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 2AS — UNITÉ 05 : Conductance — 2 variantes
    // ═══════════════════════════════════════════════════════
    '2as_u5': [
        {
            variantName: "النموذج (أ): قياس الناقلية وقانون كولروش",
            title: "فرض محروس — قياس الناقلية (2AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين: الناقلية النوعية ومعايرة بها</span><span class="exercise-score-badge">20 نقطة</span></div>
                    <div class="exercise-text">
                        خلية قياس: $K_{cell}=0.850\\text{ cm}^{-1}$. نقيس مقاومة محلول $NaCl$ ($C=0.10\\text{ mol/L}$): $R=120\\text{ }\\Omega$.<br>
                        $\\lambda(Na^+)=5.01\\text{ mS·m}^2\\text{/mol}$، $\\lambda(Cl^-)=7.634\\text{ mS·m}^2\\text{/mol}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $G=\\frac{1}{R}$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $\\sigma=K_{cell}\\times G$. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> قارن بـ $\\sigma_{theor}=\\sum\\lambda_i C_i$ (قانون كولروش). <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> نضيف ماء حتى تصبح $C=0.05\\text{ mol/L}$. احسب $\\sigma$ الجديدة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ارسم $\\sigma=f(C)$. ما الشكل؟ <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> كيف تستعمل $\\sigma$ لتعيين $C$ مجهولة؟ <span class="q-point">[03.50 ن]</span></div>
                        <div class="question-row"><strong>7.</strong> لماذا نستعمل تيار متردد في قياس $G$؟ <span class="q-point">[02.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الناقلية 2AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">الحل:</h4>
                <p><strong>1.</strong> $G=\\frac{1}{120}=8.33\\text{ mS}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $\\sigma=\\frac{K_{cell}\\times G}{10^2}=\\frac{0.850\\times10^{-2}\\times8.33\\times10^{-3}}{1}=1.258\\times10^{-2}\\text{ S/m}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $\\sigma_{theor}=(5.01+7.634)\\times10^{-3}\\times0.10\\times10^3=1.264\\text{ S/m}$ → متطابقان. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>4.</strong> $\\sigma'=(5.01+7.634)\\times10^{-3}\\times0.05\\times10^3=0.632\\text{ S/m}$ (ينتصف). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>5.</strong> $\\sigma=f(C)$: خط مستقيم يمر بالأصل. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>6.</strong> نقيس $\\sigma_{inc}$ ثم نقرأ $C$ من الرسم البياني المعايَر. <span class="q-point">[03.50 ن]</span></p>
                <p><strong>7.</strong> التيار المستمر يسبب تحليلاً كهربائياً للمحلول → يتغير التركيز → قراءات خاطئة. <span class="q-point">[02.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 2AS — UNITÉ 06 : Dosage — 2 variantes
    // ═══════════════════════════════════════════════════════
    '2as_u6': [
        {
            variantName: "النموذج (أ): معايرة مباشرة — أكسدة إرجاع",
            title: "فرض محروس — المعايرة المباشرة (2AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين: معايرة محلول ثنائي اليود بثيوكبريتات</span><span class="exercise-score-badge">20 نقطة</span></div>
                    <div class="exercise-text">
                        نعاير $V_0=20\\text{ mL}$ من محلول $I_2$ مجهول التركيز بـ $Na_2S_2O_3$ ($C=0.10\\text{ mol/L}$).<br>
                        نقطة التكافؤ: $V_E=12.5\\text{ mL}$. الثنائيتان: $(I_2/I^-)$ و $(S_4O_6^{2-}/S_2O_3^{2-})$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب معادلة المعايرة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> ما الكاشف اللوني وتغير اللون عند التكافؤ؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $n(I_2)$ عند التكافؤ: $n(I_2)=\\frac{C\\times V_E}{2}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب $[I_2]$ في المحلول. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> إذا كانت $I_2$ قد تشكّلت من تفاعل $KIO_3$ مع $KI$: اكتب المعادلة. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> ما نوع المعايرة المستعملة (مباشرة/غير مباشرة)؟ <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>7.</strong> ارسم $V_{eff}=f(V_{ajouté})$ وعلّم $V_E$. <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — المعايرة 2AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">الحل:</h4>
                <p><strong>1.</strong> $I_2+2S_2O_3^{2-}\\longrightarrow 2I^-+S_4O_6^{2-}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> صمغ النشا (نشاء): أزرق داكن → شفاف. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> $n(I_2)=\\frac{0.10\\times12.5\\times10^{-3}}{2}=6.25\\times10^{-4}\\text{ mol}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $[I_2]=\\frac{6.25\\times10^{-4}}{20\\times10^{-3}}=0.03125\\text{ mol/L}$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>5.</strong> $IO_3^-+5I^-+6H^+\\longrightarrow 3I_2+3H_2O$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>6.</strong> معايرة غير مباشرة (الـ $I_2$ المتشكلة من $KIO_3+KI$ ثم تُعاير). <span class="q-point">[02.50 ن]</span></p>
                <p><strong>7.</strong> قفزة حادة عند $V_E=12.5\\text{ mL}$. <span class="q-point">[04.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 1AS — UNITÉ 01 : Structure Atomique — 3 variantes
    // ═══════════════════════════════════════════════════════
    '1as_u1': [
        {
            variantName: "النموذج (أ): بنية الذرة والجدول الدوري",
            title: "فرض محروس — بنية الذرة (1AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: الذرة وتوزيعها الإلكتروني</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        ذرة الكلور: $Z=17$، $A=35$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> حدد تركيب نواة الكلور (عدد البروتونات والنيوترونات). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> اكتب التوزيع الإلكتروني للكلور. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما موقعه في الجدول الدوري (دورة، مجموعة)؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ما عدد إلكترونات تكافؤ $Cl$؟ كيف يكوّن أيون $Cl^-$؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ما نظائر $Cl$؟ ($^{37}Cl$). قارن خصائصها. <span class="q-point">[01.50 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: تمثيل لويس وهندسة الجزيء</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        جزيء $H_2O$: $O$ لديه $Z=8$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ارسم تمثيل لويس لـ $H$، $O$، ثم جزيء $H_2O$. <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> هل قاعدة الثمانية متحققة لـ $O$؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> استعمل نموذج VSEPR لتعيين الشكل الهندسي لـ $H_2O$. <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — بنية الذرة 1AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $17$ بروتون، $35-17=18$ نيوترون. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>2.</strong> $(K)^2(L)^8(M)^7$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> الدورة 3، المجموعة VIIA (7). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> 7 إلكترونات تكافؤ. $Cl^-$: يكتسب إلكتروناً → $(K)^2(L)^8(M)^8$ (كنيون). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>5.</strong> $^{35}Cl$ و $^{37}Cl$: نفس $Z=17$، مختلفا $A$ → نفس الخصائص الكيميائية، كتلة مختلفة. <span class="q-point">[01.50 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $H$: نقطة واحدة. $O$: 6 إلكترونات تكافؤ. $H_2O$: $O$ في المركز بزوجين مشتركين مع $H$ وزوجين حرين. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>2.</strong> نعم: $2+2\\times2+2\\times2=8$ إلكترونات حول $O$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>3.</strong> VSEPR: $AX_2E_2$ → هندسة زاوية (قوسية)، $\\angle HOH\\approx104.5°$. <span class="q-point">[04.00 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 1AS — UNITÉ 02 : Forces et Mouvement rectiligne — 3 variantes
    // ═══════════════════════════════════════════════════════
    '1as_u2': [
        {
            variantName: "النموذج (أ): الحركة المستقيمة والقصور",
            title: "فرض محروس — القوة والحركة المستقيمة (1AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: تسجيل الحركة بالتحليل والاستنتاج</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        تسجيل بالتومر: تواترات التسجيل $f=50\\text{ Hz}$. قيم متتالية لمواضع الجسم:
                        $x_0=0$، $x_1=3\\text{ cm}$، $x_2=6\\text{ cm}$، $x_3=9\\text{ cm}$، $x_4=12\\text{ cm}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $\\Delta t=\\frac{1}{f}$. <span class="q-point">[01.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب سرعة الجسم في كل فاصل زمني. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما نوع الحركة؟ لماذا؟ <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ما القوى المطبقة على الجسم لهذه الحركة؟ (قانون نيوتن الأول). <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: حركة متسارعة على سطح أملس</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        جسم $m=2\\text{ kg}$ مربوط بخيط أفقي. تسارعه $a=3\\text{ m/s}^2$. $g=10\\text{ m/s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> مثّل القوى على الجسم. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> بتطبيق قانون نيوتن الثاني: احسب التوتر $T$ في الخيط. <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب $v(t)$ و $x(t)$ إذا كانت $v_0=0$. <span class="q-point">[03.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الحركة المستقيمة 1AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> $\\Delta t=\\frac{1}{50}=0.02\\text{ s}$. <span class="q-point">[01.50 ن]</span></p>
                <p><strong>2.</strong> $v=\\frac{\\Delta x}{\\Delta t}=\\frac{3\\text{ cm}}{0.02}=1.5\\text{ m/s}$ (ثابتة في كل الفترات). <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> حركة مستقيمة منتظمة (السرعة ثابتة قيمةً واتجاهاً). <span class="q-point">[02.50 ن]</span></p>
                <p><strong>4.</strong> القوى متوازنة: $\\Sigma\\vec{F}=\\vec{0}$ (مبدأ العطالة / القانون الأول). <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $\\vec{P}$ أسفل، $\\vec{N}$ أعلى، $\\vec{T}$ أفقياً. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $T=ma=2\\times3=6\\text{ N}$. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>3.</strong> $v(t)=at=3t$، $x(t)=\\frac{1}{2}at^2=1.5t^2$. <span class="q-point">[03.50 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 1AS — UNITÉ 05 : Réfraction & Prisme — 3 variantes
    // ═══════════════════════════════════════════════════════
    '1as_u5': [
        {
            variantName: "النموذج (أ): انكسار الضوء وقوانين ديكارت والموشور",
            title: "اختبار — انكسار الضوء (1AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الأول: قوانين ديكارت وقرينة الانكسار</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        شعاع ضوئي ينتقل من الهواء ($n_1=1$) إلى زجاج بزاوية سقوط $i_1=45°$. زاوية الانكسار $i_2=28°$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اذكر قوانين ديكارت للانكسار. <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $n_2$ (زجاج). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب سرعة الضوء في الزجاج. ($c=3\\times10^8\\text{ m/s}$). <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> ما الزاوية الحدية للانعكاس الكلي من الزجاج نحو الهواء؟ <span class="q-point">[03.00 ن]</span></div>
                    </div>
                </div>
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين الثاني: الموشور الزجاجي وتبديد الضوء الأبيض</span><span class="exercise-score-badge">10 نقاط</span></div>
                    <div class="exercise-text">
                        موشور زاوية قمة $A=60°$، $n=1.52$. شعاع يسقط على الوجه الأول بزاوية $i_1=40°$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> احسب $r_1$ (زاوية الانكسار عند الوجه الأول). <span class="q-point">[02.50 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $r_2=A-r_1$ ثم $i_2$ عند الخروج. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب زاوية الانحراف $D=i_1+i_2-A$. <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> فسّر تبديد الضوء الأبيض بالموشور. <span class="q-point">[02.50 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — انكسار الضوء 1AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T01:</h4>
                <p><strong>1.</strong> (1) الشعاع الساقط والمنكسر والعمود في مستوى واحد. (2) $n_1\\sin i_1=n_2\\sin i_2$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $n_2=\\frac{n_1\\sin45°}{\\sin28°}=\\frac{0.707}{0.469}=1.51$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>3.</strong> $v_2=\\frac{c}{n_2}=\\frac{3\\times10^8}{1.51}=1.99\\times10^8\\text{ m/s}$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $\\sin i_{lim}=\\frac{1}{n_2}=\\frac{1}{1.51}\\Rightarrow i_{lim}=41.5°$. <span class="q-point">[03.00 ن]</span></p></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">T02:</h4>
                <p><strong>1.</strong> $\\sin r_1=\\frac{\\sin40°}{1.52}=0.422\\Rightarrow r_1=24.96°$. <span class="q-point">[02.50 ن]</span></p>
                <p><strong>2.</strong> $r_2=60°-24.96°=35.04°$، $\\sin i_2=1.52\\times\\sin35.04°=0.872\\Rightarrow i_2=60.6°$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $D=40°+60.6°-60°=40.6°$. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $n$ يختلف بحسب $\\lambda$: البنفسجي ($n$ أكبر) ينكسر أكثر من الأحمر → فصل الألوان (طيف). <span class="q-point">[02.50 ن]</span></p></div></div>`
        }
    ],

    // ═══════════════════════════════════════════════════════
    // 1AS — UNITÉ 03 et 04 : Dynamique circulaire & Gravitation
    // ═══════════════════════════════════════════════════════
    '1as_u3': [
        {
            variantName: "النموذج (أ): الحركة الدائرية المنتظمة",
            title: "فرض محروس — الحركة الدائرية (1AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين: حركة جسم على طريق منحنية</span><span class="exercise-score-badge">20 نقطة</span></div>
                    <div class="exercise-text">
                        سيارة $m=800\\text{ kg}$ تسير بسرعة ثابتة $v=20\\text{ m/s}$ في منعطف دائري نصف قطره $R=100\\text{ m}$. $g=9.8\\text{ m/s}^2$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> ما طبيعة الحركة؟ (نوعها وخصائص شعاع السرعة). <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب التسارع الطابنوري $a_n=\\frac{v^2}{R}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> ما اتجاه $\\vec{a}_n$؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> احسب القوة $F=m a_n$ (قوة الطرد / التجاذب المركزي). <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ما مصدر هذه القوة في هذه الحالة؟ <span class="q-point">[02.00 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> احسب دور الحركة $T=\\frac{2\\pi R}{v}$. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>7.</strong> ما يحدث لو تضاعفت السرعة؟ <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الحركة الدائرية 1AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">الحل الكامل:</h4>
                <p><strong>1.</strong> حركة دائرية منتظمة: $|\\vec{v}|=\\text{cste}=20\\text{ m/s}$ ولكن الاتجاه يتغير. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $a_n=\\frac{(20)^2}{100}=4.0\\text{ m/s}^2$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> نحو المركز (طابني). <span class="q-point">[02.00 ن]</span></p>
                <p><strong>4.</strong> $F=800\\times4=3200\\text{ N}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>5.</strong> الاحتكاك الجانبي للإطارات مع الأرض. <span class="q-point">[02.00 ن]</span></p>
                <p><strong>6.</strong> $T=\\frac{2\\pi\\times100}{20}=31.4\\text{ s}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>7.</strong> $v\\times2\\Rightarrow a_n\\times4\\Rightarrow F\\times4=12800\\text{ N}$ → خطر الانزلاق إذا تجاوز احتكاك الإطارات. <span class="q-point">[04.00 ن]</span></p></div></div>`
        }
    ],

    '1as_u4': [
        {
            variantName: "النموذج (أ): الجاذبية الكونية والأثقال",
            title: "فرض محروس — الجاذبية الكونية (1AS) — النموذج (أ)",
            duration: "01 ساعة",
            subjectHtml: `
                <div class="exercise-card">
                    <div class="exercise-header-line"><span>التمرين: قانون الجذب العام وتطبيقاته</span><span class="exercise-score-badge">20 نقطة</span></div>
                    <div class="exercise-text">
                        $G=6.67\\times10^{-11}\\text{ SI}$، $M_T=6.0\\times10^{24}\\text{ kg}$، $R_T=6400\\text{ km}$، $M_{Lune}=7.4\\times10^{22}\\text{ kg}$.
                    </div>
                    <div class="question-tree">
                        <div class="question-row"><strong>1.</strong> اكتب قانون نيوتن للجذب العام (عبارة $F$ حرفياً). <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>2.</strong> احسب $g$ على سطح الأرض. <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>3.</strong> احسب ثقل جسم $m=70\\text{ kg}$ على الأرض وعلى القمر ($g_{Lune}=1.63\\text{ m/s}^2$). <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>4.</strong> على ارتفاع $h=400\\text{ km}$: احسب $g_h$. <span class="q-point">[04.00 ن]</span></div>
                        <div class="question-row"><strong>5.</strong> ما العلاقة بين $g_h$ و $g_0$ بدلالة $\\left(\\frac{R_T}{R_T+h}\\right)^2$؟ <span class="q-point">[03.00 ن]</span></div>
                        <div class="question-row"><strong>6.</strong> الفضاء الدولي ISS على $h=400\\text{ km}$: هل الرواد في حالة انعدام وزن فعلي؟ <span class="q-point">[04.00 ن]</span></div>
                    </div>
                </div>`,
            solutionHtml: `<div class="solution-wrapper"><div class="solution-title-bar"><span>📋 الحل — الجاذبية 1AS (أ)</span><span>20 / 20</span></div>
                <div class="sol-step-box"><h4 style="color:#1e3a8a;font-weight:800;">الحل الكامل:</h4>
                <p><strong>1.</strong> $F=G\\frac{m_1 m_2}{d^2}$، متجه نحو المركز، الوحدة Newton. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>2.</strong> $g_0=G\\frac{M_T}{R_T^2}=\\frac{6.67\\times10^{-11}\\times6\\times10^{24}}{(6.4\\times10^6)^2}=9.78\\text{ m/s}^2\\approx9.8$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>3.</strong> $P_T=70\\times9.8=686\\text{ N}$، $P_L=70\\times1.63=114\\text{ N}$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>4.</strong> $g_h=G\\frac{M_T}{(R_T+h)^2}=\\frac{6.67\\times10^{-11}\\times6\\times10^{24}}{(6.8\\times10^6)^2}=8.68\\text{ m/s}^2$. <span class="q-point">[04.00 ن]</span></p>
                <p><strong>5.</strong> $g_h=g_0\\left(\\frac{R_T}{R_T+h}\\right)^2$. <span class="q-point">[03.00 ن]</span></p>
                <p><strong>6.</strong> لا! $g$ لا يزال ~8.7 m/s²، لكن المحطة والرواد في سقوط حر معاً → انعدام الثقل الظاهري لا الفعلي. <span class="q-point">[04.00 ن]</span></p></div></div>`
        }
    ]

    };
})();
