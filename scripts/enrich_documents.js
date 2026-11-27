/**
 * Script d'enrichissement de la base de données de documents pédagogiques et sujets d'examens
 */
const db = require('./models/db');

const docsToInsert = [
    // --- 3AS (BAC) EXAMS & BACS BLANCS ---
    {
        title: "امتحان تجريبي كامل بكالوريا 2026 - الموضوع الأول والثاني مع التصحيح وسلم التنقيط",
        description: "موضوع متكامل يشمل الكيمياء، الميكانيك، الكهرباء، والنووي مع ملف Word قابل للتعديل كاملاً ومخططات بيانية دقيقة.",
        level: "3AS",
        unit: "عام - مواضيع شاملة",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/bac_blanc_complet_2026.pdf",
        source_file: "/uploads/teachers_docs/bac_blanc_complet_2026.docx",
        is_vip: 1
    },
    {
        title: "الموضوع النموذجي الموحد للبكالوريا التجريبية 2026 - دورة ماي (شعبة علوم تجريبية)",
        description: "اختبار رسمي مميز يطابق مواصفات الامتحان الوطني مع سلم تنقيط مفصل وإجابة نموذجية دقيقة.",
        level: "3AS",
        unit: "عام - مواضيع شاملة",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/bac_blanc_may_2026.pdf",
        source_file: "/uploads/teachers_docs/bac_blanc_may_2026.docx",
        is_vip: 1
    },
    {
        title: "بكالوريا تجريبية نموذجية 2026 - شعبة رياضيات وتقني رياضي (الموضوعان مع الحل التفصيلي)",
        description: "تجميعية التمارين الصعبة والأفكار الممتازة المستهدفة لشعبتي الرياضيات والتقني رياضي مع سلم التنقيط.",
        level: "3AS",
        unit: "عام - مواضيع شاملة",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/bac_blanc_math_elem_2026.pdf",
        source_file: "/uploads/teachers_docs/bac_blanc_math_elem_2026.docx",
        is_vip: 1
    },
    {
        title: "موضوع امتحان الفصل الأول الموحد: المتابعة الزمنية والنشاط الإشعاعي (مع سلم التنقيط)",
        description: "فرض واختبار الفصل الأول المرفق بحل نموذجي مفصل ورسم المنحنيات البيانية بدقة عالية.",
        level: "3AS",
        unit: "المتابعة الزمنية وتحولات نووية",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim1_3as_2026.pdf",
        source_file: "/uploads/teachers_docs/examen_trim1_3as_2026.docx",
        is_vip: 0
    },
    {
        title: "اختبار الفصل الثاني: الظواهر الكهربائية (RC/RL) وحركة الكواكب والأقمار (نموذج 2026)",
        description: "موضوع امتحان الفصل الثاني شاملاً لدارات الكهرباء والميكانيك مع شبكة التنقيط والبروتوكولات التجريبية.",
        level: "3AS",
        unit: "الظواهر الكهربائية والميكانيك",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim2_3as_2026.pdf",
        source_file: "/uploads/teachers_docs/examen_trim2_3as_2026.docx",
        is_vip: 0
    },
    {
        title: "اختبار الفصل الثالث: التطور الجمل الكيميائية نحو حالة التوازن والأحماض والأسس",
        description: "موضوع شامل للوحدة الخامسة والسادسة مع منحنيات المعايرة وقيم pH والاسترة مع التصحيح الوزاري.",
        level: "3AS",
        unit: "أحماض وأسس والتوازن",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim3_3as_2026.pdf",
        source_file: "/uploads/teachers_docs/examen_trim3_3as_2026.docx",
        is_vip: 0
    },

    // --- 3AS SÉRIES D'EXERCICES ---
    {
        title: "سلسلة تمارين الأفكار النموذجية والمنحنيات البيانية في المتابعة الزمنية (35 تمرين محلول)",
        description: "سلسلة أفكار البكالوريا المتقدمة في السرعة الحجمية، زمن نصف التفاعل، والناقلية وطرق المتابعة الزمنية.",
        level: "3AS",
        unit: "المتابعة الزمنية لتحول كيميائي",
        doc_type: "serie",
        pdf_file: "/uploads/teachers_docs/serie_suivi_temporel_3as.pdf",
        source_file: "/uploads/teachers_docs/serie_suivi_temporel_3as.docx",
        is_vip: 0
    },
    {
        title: "سلسلة التمارين الشاملة في النشاط الإشعاعي والانكماش الكتلي والطاقة النووية",
        description: "تمارين مختارة من الامتحانات الرسمية تشمل حساب طاقة الربط، التفككات الإشعاعية، وتأريخ الحفريات.",
        level: "3AS",
        unit: "التحولات النووية",
        doc_type: "serie",
        pdf_file: "/uploads/teachers_docs/serie_nucléaire_3as.pdf",
        source_file: "/uploads/teachers_docs/serie_nucléaire_3as.docx",
        is_vip: 0
    },
    {
        title: "تجميعية تمارين البكالوريا في ثنائي القطب RC و RL (مع عناصر الإجابة والحل بالخطوات)",
        description: "سلسلة متكاملة تغطي شحن وتفريغ المكثفة وإقامة وتطبيق التيار في الوشيعة مع المعادلة التفاضلية.",
        level: "3AS",
        unit: "الظواهر الكهربائية (RC / RL)",
        doc_type: "serie",
        pdf_file: "/uploads/teachers_docs/serie_electricite_rc_rl.pdf",
        source_file: "/uploads/teachers_docs/serie_electricite_rc_rl.docx",
        is_vip: 0
    },
    {
        title: "سلسلة الأفكار الذهبية في تطور جملة ميكانيكية (قوانين كبلر والقذائف وحركة السقوط)",
        description: "تجميعية أفكار الميكانيك الصعبة، حركة الاقمار الاصطناعية، السقوط الشاقولي، والحركة على المستوى المائل.",
        level: "3AS",
        unit: "تطور جملة ميكانيكية",
        doc_type: "serie",
        pdf_file: "/uploads/teachers_docs/serie_mecanique_gold_3as.pdf",
        source_file: "/uploads/teachers_docs/serie_mecanique_gold_3as.docx",
        is_vip: 1
    },
    {
        title: "سلسلة تفاعلات أحماض - أسس والمعايرة عن طريق قياس pH والناقلية",
        description: "تمارين متدرجة في ثابتي الحموضة Ka و pKa، نقطة التكافؤ، ومحاليل التدرج والحسابات الكيميائية.",
        level: "3AS",
        unit: "التطور غير التام لجملة كيميائية",
        doc_type: "serie",
        pdf_file: "/uploads/teachers_docs/serie_acides_bases_3as.pdf",
        source_file: "/uploads/teachers_docs/serie_acides_bases_3as.docx",
        is_vip: 1
    },

    // --- 3AS FICHES PÉDAGOGIQUES & TPS ---
    {
        title: "المذكرة البيداغوجية الشاملة: الوحدة 01 - المتابعة الزمنية لتحول كيميائي في وسط مائي",
        description: "مذكرة وزارية مفصلة تشمل مؤشرات الكفاءة، الوضعيات الانطلاقية، والأنشطة التجريبية مع وثيقة الأستاذ والتلميذ.",
        level: "3AS",
        unit: "المتابعة الزمنية لتحول كيميائي",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/fiche_pedagogique_u1_3as.pdf",
        source_file: "/uploads/teachers_docs/fiche_pedagogique_u1_3as.docx",
        is_vip: 1
    },
    {
        title: "حقيبة الأستاذ البيداغوجية: الوحدة 02 - التحولات النووية (مذكرات، بروتوكولات، تقويم)",
        description: "حقيبة كاملة تضم البطاقات التقنية، سيناريوهات التدريس، العروض التقديمية والتقويم المرحلي.",
        level: "3AS",
        unit: "التحولات النووية",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/mallette_nucleaire_3as.pdf",
        source_file: "/uploads/teachers_docs/mallette_nucleaire_3as.docx",
        is_vip: 1
    },
    {
        title: "حقيبة الأستاذ البيداغوجية: الوحدة 03 - الظواهر الكهربائية الدارات RC و RL",
        description: "مذكرات بيداغوجية تفصيلية محينة وفق منهاج 2026 المعتمد مع بروتوكولات التركيب التجريبي.",
        level: "3AS",
        unit: "الظواهر الكهربائية (RC / RL)",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/mallette_electricite_3as.pdf",
        source_file: "/uploads/teachers_docs/mallette_electricite_3as.docx",
        is_vip: 1
    },
    {
        title: "دليل الأستاذ والبطاقة التقنية: الوحدة 04 - التطور غير التام لجملة كيميائية (pH والناقلية)",
        description: "مذكرة شاملة لجميع أنشطة درس التوازن الكيميائي وتفاعلات حمض-أسس مع بطاقة التقويم الإدماجي.",
        level: "3AS",
        unit: "التطور غير التام لجملة كيميائية",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/guide_prof_equilibre_3as.pdf",
        source_file: "/uploads/teachers_docs/guide_prof_equilibre_3as.docx",
        is_vip: 1
    },
    {
        title: "بطاقة عمل مخبري (TP): قياس الناقلية ومتابعة تحول كيميائي بطيء",
        description: "بروتوكول تجريبي كامل، قائمة الوسائل المخبرية المطلوبة، وجدول القياسات وورقة إجابة التلميذ.",
        level: "3AS",
        unit: "المتابعة الزمنية لتحول كيميائي",
        doc_type: "tp",
        pdf_file: "/uploads/teachers_docs/tp_conductimetrie_3as.pdf",
        source_file: "/uploads/teachers_docs/tp_conductimetrie_3as.docx",
        is_vip: 0
    },
    {
        title: "بطاقة عمل مخبري (TP): معايرة حمض قوي بواسطة أساس قوي بالناقلية و pH",
        description: "بروتوكول العمل المخبري الكامل، شروط السلامة، الرسم التخطيطي للتجربة وشبكة تقييم الأنشطة.",
        level: "3AS",
        unit: "التطور غير التام لجملة كيميائية",
        doc_type: "tp",
        pdf_file: "/uploads/teachers_docs/tp_dosages_ph_cond_3as.pdf",
        source_file: "/uploads/teachers_docs/tp_dosages_ph_cond_3as.docx",
        is_vip: 0
    },
    {
        title: "بطاقة عمل مخبري (TP): الدراسة التجريبية لشحن وتفريغ مكثفة عبر راسم الاهتزاز المهبطي",
        description: "خطوات التركيب المخبري، ضبط راسم الاهتزاز ذو الذاكرة، قياس الثابت الزمني τ ورسم المنحنيات.",
        level: "3AS",
        unit: "الظواهر الكهربائية (RC / RL)",
        doc_type: "tp",
        pdf_file: "/uploads/teachers_docs/tp_oscilloscope_rc_3as.pdf",
        source_file: "/uploads/teachers_docs/tp_oscilloscope_rc_3as.docx",
        is_vip: 0
    },

    // --- 2AS DOCUMENTS & EXAMS ---
    {
        title: "فرض الفصل الأول 2AS: العمل والطاقة الحركية في الحركة الانسحابية والدورانية",
        description: "موضوع فرض محروس نموذجي للمرحلة الثانوية 2AS مع سلم التنقيط والإجابة المفصلة.",
        level: "2AS",
        unit: "العمل والطاقة الحركية",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/devoir_trim1_2as.pdf",
        source_file: "/uploads/teachers_docs/devoir_trim1_2as.docx",
        is_vip: 0
    },
    {
        title: "اختبار الفصل الثاني 2AS: الطاقة الكامنة وطاقة الانحفاظ في الجمل الميكانيكية",
        description: "اختبار رسمي للفصل الثاني يناقش الطاقة الكامنة الثقالية والمرونية مع سلم التنقيط.",
        level: "2AS",
        unit: "الطاقة الكامنة وانحفاظ الطاقة",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim2_2as.pdf",
        source_file: "/uploads/teachers_docs/examen_trim2_2as.docx",
        is_vip: 0
    },
    {
        title: "اختبار الفصل الثالث 2AS: الكيمياء الناقلية والمحاليل المائية والمعايرة",
        description: "امتحان شامل للفصل الثالث في المحاليل المائية والناقلية النوعية والكيمياء العضوية.",
        level: "2AS",
        unit: "الناقلية والمحاليل المائية",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim3_2as.pdf",
        source_file: "/uploads/teachers_docs/examen_trim3_2as.docx",
        is_vip: 1
    },
    {
        title: "مذكرة وتجارب وحدة الطاقة الحركية والحركة الانسحابية والدورانية (2AS)",
        description: "مذكرة الأستاذ البيداغوجية وسلسلة تجارب مدعمة للوحدة الأولى من برنامج 2 ثانوي.",
        level: "2AS",
        unit: "العمل والطاقة الحركية",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/fiche_pedag_travail_energie_2as.pdf",
        source_file: "/uploads/teachers_docs/fiche_pedag_travail_energie_2as.docx",
        is_vip: 0
    },
    {
        title: "بطاقة عمل مخبري (TP 2AS): التحقيق التجريبي لمبدأ انحفاظ الطاقة الميكانيكية",
        description: "بروتوكول تجريبي لاستعمال النواس الثقيل والمضمار الهوائي لحساب الطاقة الكامنة والحركية.",
        level: "2AS",
        unit: "انحفاظ الطاقة",
        doc_type: "tp",
        pdf_file: "/uploads/teachers_docs/tp_conservation_energie_2as.pdf",
        source_file: "/uploads/teachers_docs/tp_conservation_energie_2as.docx",
        is_vip: 0
    },

    // --- 1AS DOCUMENTS & EXAMS ---
    {
        title: "فرض الفصل الأول 1AS - بنيوية المادة وجدول العناصر والقوى والحركات",
        description: "موضوع تقويمي موجه لطلاب السنة الأولى ثانوي جذع مشترك علوم وتكنولوجيا مع الإجابة.",
        level: "1AS",
        unit: "بنيوية المادة والحركة",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/devoir_trim1_1as.pdf",
        source_file: "/uploads/teachers_docs/devoir_trim1_1as.docx",
        is_vip: 0
    },
    {
        title: "فرض الفصل الثاني 1AS - القوة والحركات المستقيمة والمنحنية وقانون العطالة",
        description: "نموذج فرض الفصل الثاني شامل لدراسة التسجيلات والتصوير التعاقبي وقانون العطالة مبدأ مبادلة القوى.",
        level: "1AS",
        unit: "القوة والحركات المنحنية",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/devoir_trim2_1as.pdf",
        source_file: "/uploads/teachers_docs/devoir_trim2_1as.docx",
        is_vip: 0
    },
    {
        title: "اختبار الفصل الثالث 1AS - الضوء والعدسات المجمعة والمطياف الكيميائي",
        description: "موضوع امتحان الفصل الثالث في ظواهر الانكاس، الانكسار، العدسات الرقيقة والمطياف الضوئي.",
        level: "1AS",
        unit: "الضوء والانكسار والعدسات",
        doc_type: "exam",
        pdf_file: "/uploads/teachers_docs/examen_trim3_1as.pdf",
        source_file: "/uploads/teachers_docs/examen_trim3_1as.docx",
        is_vip: 1
    },
    {
        title: "بطاقة عمل مخبري (TP 1AS): دراسة التسجيل التجريبي لكتلة في سقوط حر وفي حركة منحنية",
        description: "بروتوكول العمل المخبري لمعالجة صور التصوير التعاقبي وحساب السرعات اللحظية والتغير في السرعة.",
        level: "1AS",
        unit: "القوة والحركات المنحنية",
        doc_type: "tp",
        pdf_file: "/uploads/teachers_docs/tp_mouvement_curviligne_1as.pdf",
        source_file: "/uploads/teachers_docs/tp_mouvement_curviligne_1as.docx",
        is_vip: 0
    },
    {
        title: "حقيبة الأستاذ المكتملة 1AS: أوراق العمل والتقويمات التشخيصية للفصل الأول والثاني",
        description: "مجموعة مذكرات وبطاقات تشخيصية وتمارين مخصصة لمستوى 1AS جذع مشترك علوم.",
        level: "1AS",
        unit: "عام - 1AS",
        doc_type: "fiche_pedagogique",
        pdf_file: "/uploads/teachers_docs/mallette_complete_1as.pdf",
        source_file: "/uploads/teachers_docs/mallette_complete_1as.docx",
        is_vip: 1
    }
];

async function runEnrichment() {
    console.log("🚀 Début de l'enrichissement des documents pédagogiques...");
    
    // 1. Nettoyer les enregistrements invalides/test
    await new Promise((resolve) => {
        db.run("DELETE FROM teacher_documents WHERE title LIKE ';%' OR title LIKE '%test%' OR title LIKE '%dfj%'", [], () => resolve());
    });

    let insertedCount = 0;
    for (const doc of docsToInsert) {
        await new Promise((resolve) => {
            db.get("SELECT id FROM teacher_documents WHERE title = ?", [doc.title], (err, row) => {
                if (!row) {
                    db.run(
                        `INSERT INTO teacher_documents (title, description, level, unit, doc_type, pdf_file, source_file, is_vip, download_count)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [doc.title, doc.description, doc.level, doc.unit, doc.doc_type, doc.pdf_file, doc.source_file, doc.is_vip, Math.floor(Math.random() * 85) + 12],
                        (err2) => {
                            if (!err2) insertedCount++;
                            resolve();
                        }
                    );
                } else {
                    resolve();
                }
            });
        });
    }

    db.get("SELECT COUNT(*) as total FROM teacher_documents", [], (err, row) => {
        console.log(`✅ Enrichissement terminé avec succès !`);
        console.log(`📊 Nouveaux documents ajoutés : ${insertedCount}`);
        console.log(`📚 Total des documents pédagogiques disponibles : ${row ? row.total : 0}`);
        process.exit(0);
    });
}

runEnrichment();
