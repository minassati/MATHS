const db = require('./models/db');

console.log("Ensuring table columns and seeding live classes...");

const addCols = [
    "ALTER TABLE live_classes ADD COLUMN subject TEXT",
    "ALTER TABLE live_classes ADD COLUMN teacher_name TEXT",
    "ALTER TABLE live_classes ADD COLUMN replay_url TEXT",
    "ALTER TABLE live_classes ADD COLUMN materials_url TEXT"
];

let pending = addCols.length;
addCols.forEach(cmd => {
    db.run(cmd, () => {
        pending--;
        if (pending === 0) {
            seed();
        }
    });
});

function seed() {
    db.run("DELETE FROM live_classes", () => {
        const lives = [
            // LEVEL 1 (1AS - السنة الأولى ثانوي)
            {
                title: "الفيزياء: القوة والحركات المنحنية والدائرية - دراسة وحل تمارين",
                description: "حصة تفاعلية ممتازة لشرح شعاع السرعة وقانون القصور مع حل تطبيقات نموجية من فروض سابقة.",
                level: "1",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/91234567890",
                meeting_id: "912 3456 7890",
                meeting_passcode: "1AS2026",
                scheduled_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
                materials_url: "/uploads/pdfs/1as_physics_summary.pdf"
            },
            {
                title: "الكيمياء: أفعال التماسك في المادة والفضاء والنموذج الكوكبي",
                description: "شرح بنيات الذرة والروابط الكيميائية وتفسير ظواهر التجاذب الكوني والمجهري.",
                level: "1",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/91234567891",
                meeting_id: "912 3456 7891",
                meeting_passcode: "CHEM1AS",
                scheduled_at: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: "/uploads/pdfs/1as_chem_ex.pdf"
            },
            {
                title: "الفيزياء: الضوء والرؤية وقوانين الانعكاس والانكسار والموشور",
                description: "حصة مراجعة مكثفة في الفيزياء لفائدة تلاميذ 1 ج م ع ت تحضيراً لاختبارات الفصل.",
                level: "1",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/91234567892",
                meeting_id: "912 3456 7892",
                meeting_passcode: "PHYS1AS",
                scheduled_at: new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: null
            },

            // LEVEL 2 (2AS - السنة الثانية ثانوي)
            {
                title: "الفيزياء: العمل والطاقة الحركية الانسحابية - تطبيقات ومسائل حصرية",
                description: "دراسة الحصيلة الطاقوية، معادلة انحفاظ الطاقة ورسم المنحنيات البيانية للقوة والسرعة.",
                level: "2",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/92345678901",
                meeting_id: "923 4567 8901",
                meeting_passcode: "2AS2026",
                scheduled_at: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
                materials_url: "/uploads/pdfs/2as_work_energy.pdf"
            },
            {
                title: "الكيمياء: قياس الناقلية وحساب الناقلية النوعية للمحاليل الشاردية",
                description: "طريقة المعايرة عن طريق قياس الناقلية وكيفية كتابة معادلات الانحلال والمعايرة.",
                level: "2",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/92345678902",
                meeting_id: "923 4567 8902",
                meeting_passcode: "CONDUCT2",
                scheduled_at: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: "/uploads/pdfs/2as_cond_sheet.pdf"
            },
            {
                title: "الفيزياء: الطاقة الكامنة الثقالية والمرونية وانحفاظ الطاقة الميكانيكية",
                description: "حصة تدريبية على أفكار الاختبارات: النوابض، السقوط الشاقولي، وحساب الارتفاع والسرعة.",
                level: "2",
                subject: "الفيزياء والكيمياء",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/92345678903",
                meeting_id: "923 4567 8903",
                meeting_passcode: "ENERGY2AS",
                scheduled_at: new Date(Date.now() + 52 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: null
            },

            // LEVEL 3 (3AS BAC - السنة الثالثة ثانوي بكالوريا)
            {
                title: "🔥 بث مباشر بكالوريا: المتابعة الزمنية لتحول كيميائي وحساب سرعة التفاعل",
                description: "حصة استثنائية لمترشحي البكالوريا: المعايرة اللونية، جدول التقدم، زمن نصف التفاعل t1/2 وتفسير المنحنيات.",
                level: "3",
                subject: "الفيزياء والكيمياء (BAC)",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/93456789012",
                meeting_id: "934 5678 9012",
                meeting_passcode: "BAC2026LIVE",
                scheduled_at: new Date(Date.now() - 5 * 60 * 1000).toISOString().slice(0, 16), // Active right now!
                is_active: 1,
                replay_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
                materials_url: "/uploads/pdfs/bac_chem_unit1.pdf"
            },
            {
                title: "الفيزياء: تطور جملة ميكانيكية - قوانين نيوتن وحركة الكواكب والأقمار الاصطناعية",
                description: "حل تمارين بكالوريات سابقة وتقنيات التعامل مع الأسئلة النظرية والحسابية في الميكانيك.",
                level: "3",
                subject: "الفيزياء والكيمياء (BAC)",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/93456789013",
                meeting_id: "934 5678 9013",
                meeting_passcode: "BACNEWTON",
                scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: "/uploads/pdfs/bac_satellites.pdf"
            },
            {
                title: "الفيزياء: الظواهر الكهربائية (ثنائي القطب RC و RL) وحل مواضيع بكالوريا سابقة",
                description: "مراجعة شاملة لثنائي القطب RC و RL، المعادلات التفاضلية والحلول وحساب طاقة المكثفة والوشيعة.",
                level: "3",
                subject: "الفيزياء والكيمياء (BAC)",
                teacher_name: "الأستاذ قابوش صابر",
                live_url: "https://zoom.us/j/93456789014",
                meeting_id: "934 5678 9014",
                meeting_passcode: "BACELECTRIC",
                scheduled_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16),
                is_active: 1,
                replay_url: null,
                materials_url: "/uploads/pdfs/bac_electric_rc_rl.pdf"
            }
        ];

        let count = 0;
        lives.forEach(l => {
            const sql = `
                INSERT INTO live_classes 
                (title, description, level, subject, teacher_name, live_url, meeting_id, meeting_passcode, scheduled_at, is_active, replay_url, materials_url) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            db.run(sql, [l.title, l.description, l.level, l.subject, l.teacher_name, l.live_url, l.meeting_id, l.meeting_passcode, l.scheduled_at, l.is_active, l.replay_url, l.materials_url], (err) => {
                if (err) console.error("Insert error:", err);
                count++;
                if (count === lives.length) {
                    console.log("Successfully seeded live classes with columns!");
                    process.exit(0);
                }
            });
        });
    });
}
