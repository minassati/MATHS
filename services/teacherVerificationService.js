/**
 * services/teacherVerificationService.js — نظام التحقق من هوية الأستاذ وحماية الموارد التعليمية
 * يمنع وصول التلاميذ للحلول النموذجية وسلالم التنقيط والمذكرات الوزارية
 */

const db = require('../models/db');

// بنك أسئلة الكفاءة الديداكتيكية والبيداغوجية لمادة الرياضيات (خاصة بالأساتذة فقط)
const didacticQuestionsBank = [
    {
        id: 1,
        question: 'ما هي المعايير الأربعة المعتمدة رسمياً في شبكة التقويم المعياري والتشخيص البيداغوجي وفق المقاربة بالكفاءات (APC)؟',
        options: [
            'الوجاهة (م1)، الاستعمال السليم لأدوات المادة (م2)، الانسجام (م3)، والإتقان (م4)',
            'الحفظ، الاسترجاع، التطبيق المباشر، والسرعة',
            'الكتابة بخط واضح، استخدام الآلة الحاسبة، الرسم، والرأي الشخصي',
            'المقدمة، العرض، الخاتمة، وجودة الملاحظات'
        ],
        correctIndex: 0,
        explanation: 'شبكة التقويم الوزارية تعتمد المعايير الأربعة: الوجاهة، استعمال أدوات المادة، الانسجام، والإتقان والتميز.'
    },
    {
        id: 2,
        question: 'في منهجية النشاط البيداغوجي لمادة الرياضيات، أين تتموضع مرحلة "صياغة الفرضيات والتخمينات الرياضية"؟',
        options: [
            'مباشرة بعد قراءة الوضعية المشكلة وتحديد المشكل الرياضي وقبل البرهان والتصديق',
            'في نهاية الحصة أثناء التقويم المرحلي',
            'بعد كتابة المبرهنة النهائية واستخلاص النتيجة فقط',
            'لا توجد مرحلة للتخمين في المنهاج الجزائري'
        ],
        correctIndex: 0,
        explanation: 'ينطلق بناء المفهوم الرياضي من الوضعية المشكلة، ثم البحث والتخمين، تليه المناقشة والبرهان فالحوصلة.'
    },
    {
        id: 3,
        question: 'ما هو المعامل الرسمي لمادة الرياضيات لشعبة الرياضيات في امتحان شهادة البكالوريا (3AS)؟',
        options: [
            'المعامل 07 (بحجم ساعي 07 ساعات أسبوعياً)',
            'المعامل 02 فقط',
            'المعامل 04',
            'المعامل 03'
        ],
        correctIndex: 0,
        explanation: 'المعامل الرسمي لمادة الرياضيات في شعبة الرياضيات بالبكالوريا هو 7 (ومعامل 5 لشعبة العلوم التجريبية، و6 لشعبة تقني رياضي).'
    },
    {
        id: 4,
        question: 'وفق المنهاج الرسمي للسنة الثالثة ثانوي، ما هو الشرط الكافي واللازم لتطبيق مبرهنة القيم المتوسطة لإثبات وجود حل وحيد للمعادلة f(x) = k على مجال [a, b]؟',
        options: [
            'أن تكون الدالة f مستمرة ورتيبة تماماً على المجال [a, b] والعدد k محصور بين f(a) و f(b)',
            'أن تكون الدالة f موجبة فقط على المجال [a, b]',
            'أن تكون الدالة f زوجية ودورية',
            'أن تنعدم المشتقة الثانية عند طرفي المجال'
        ],
        correctIndex: 0,
        explanation: 'الاستمرار والرتابة التامة مع كون k بين f(a) و f(b) يضمن وجود ووحدانية الحل وفق مبرهنة القيم المتوسطة.'
    },
    {
        id: 5,
        question: 'في دراسة المتتاليات العددية (3AS)، متى نقول عن متتالية أنها متقاربة حسب مبرهنة التقارب الرتيب؟',
        options: [
            'إذا كانت متزايدة ومحدودة من الأعلى، أو متناقصة ومحدودة من الأسفل',
            'إذا كان حدها الأول معدوماً فقط',
            'إذا كانت حسابية أساسها موجب تماماً',
            'إذا كانت حدودها موجبة فقط'
        ],
        correctIndex: 0,
        explanation: 'كل متتالية متزايدة ومحدودة من الأعلى (أو متناقصة ومحدودة من الأسفل) هي متتالية متقاربة.'
    },
    {
        id: 6,
        question: 'في محور الأعداد المركبة والتحويلات النقطية، ماذا يمثل التحويل النقطي الذي يرفق بكل نقطة M(z) النقطة M\'(z\') حيث z\' - ω = e^(iθ)(z - ω)؟',
        options: [
            'دوران مركزه النقطة Ω ذات اللاحقة ω وزاويته θ',
            'انسحاب شعاعه ذو اللاحقة ω',
            'تحاكي مركزه المبدأ ونسبته θ',
            'تناظر محوري بالنسبة لحامل محور الفواصل'
        ],
        correctIndex: 0,
        explanation: 'الكتابة المركبة z\' - ω = e^(iθ)(z - ω) تمثل دوراناً مركزه Ω(ω) وزاويته θ.'
    }
];

// التأكد من وجود جدول التوثيق
function initVerificationTable() {
    const query = `CREATE TABLE IF NOT EXISTS teacher_verifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        teacher_id INT NOT NULL,
        method VARCHAR(50) NOT NULL,
        document_path VARCHAR(500),
        school_name VARCHAR(255),
        wilaya VARCHAR(100),
        teaching_level VARCHAR(50) DEFAULT '3AS',
        quiz_score INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'pending',
        rejection_reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME
    )`;
    db.run(query, [], (err) => {
        if (err) console.error('[Teacher Verification Table Init Error]', err);
    });
}
initVerificationTable();

module.exports = {
    // جلب 3 أسئلة ديداكتيكية عشوائية
    getRandomDidacticQuiz: () => {
        const shuffled = [...didacticQuestionsBank].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 3).map(q => ({
            id: q.id,
            question: q.question,
            options: q.options
        }));
    },

    // تقييم إجابات الكويز الديداكتيكي
    verifyQuizAnswers: (userAnswers) => {
        // userAnswers = { "1": 0, "2": 0, "3": 0 }
        let correctCount = 0;
        let total = 0;

        for (const [qIdStr, ansIndex] of Object.entries(userAnswers)) {
            const qId = parseInt(qIdStr);
            const question = didacticQuestionsBank.find(q => q.id === qId);
            if (question) {
                total++;
                if (parseInt(ansIndex) === question.correctIndex) {
                    correctCount++;
                }
            }
        }

        const isSuccess = total >= 3 && correctCount === 3;
        return {
            isSuccess,
            correctCount,
            total,
            scorePercentage: total > 0 ? Math.round((correctCount / total) * 100) : 0
        };
    },

    // اعتماد وتوثيق أستاذ فورياً
    approveTeacherVerification: (teacherId, method, meta = {}, callback) => {
        db.run(
            `UPDATE teacher_users SET 
                is_verified = 1,
                wilaya = COALESCE(?, wilaya),
                school_name = COALESCE(?, school_name),
                teaching_levels = COALESCE(?, teaching_levels)
             WHERE id = ?`,
            [meta.wilaya || null, meta.school_name || null, meta.teaching_level || 'all', teacherId],
            (err) => {
                if (err) return callback(err);

                db.run(
                    `INSERT INTO teacher_verifications 
                        (teacher_id, method, document_path, school_name, wilaya, teaching_level, quiz_score, status, reviewed_at) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, 'approved', datetime('now'))`,
                    [
                        teacherId,
                        method,
                        meta.document_path || null,
                        meta.school_name || null,
                        meta.wilaya || null,
                        meta.teaching_level || '3AS',
                        meta.quiz_score || 3
                    ],
                    callback
                );
            }
        );
    },

    // تقديم طلب توثيق عبر الوثيقة الرسمية (شهادة عمل أو بطاقة مهنية)
    submitDocumentVerification: (teacherId, data, callback) => {
        db.run(
            `INSERT INTO teacher_verifications 
                (teacher_id, method, document_path, school_name, wilaya, teaching_level, status) 
             VALUES (?, 'document', ?, ?, ?, ?, 'pending')`,
            [
                teacherId,
                data.document_path,
                data.school_name,
                data.wilaya,
                data.teaching_level || '3AS'
            ],
            (err) => {
                if (err) return callback(err);
                // تحديث بيانات الأستاذ كـ pending
                db.run(
                    `UPDATE teacher_users SET 
                        school_name = ?, wilaya = ?, teaching_levels = ?
                     WHERE id = ?`,
                    [data.school_name, data.wilaya, data.teaching_level || '3AS', teacherId],
                    callback
                );
            }
        );
    },

    // جلب حالة التوثيق لأستاذ
    getTeacherVerificationStatus: (teacherId, callback) => {
        db.get(
            `SELECT u.is_verified, u.school_name, u.wilaya, u.teaching_levels,
                    v.id as verification_id, v.method, v.document_path, v.status as verification_status, v.created_at, v.reviewed_at, v.rejection_reason
             FROM teacher_users u
             LEFT JOIN teacher_verifications v ON u.id = v.teacher_id
             WHERE u.id = ?
             ORDER BY v.id DESC LIMIT 1`,
            [teacherId],
            callback
        );
    },

    // جلب جميع طلبات التوثيق المعلقة للإدارة
    getPendingVerifications: (callback) => {
        db.all(
            `SELECT v.*, u.name as teacher_name, u.email as teacher_email, u.phone as teacher_phone
             FROM teacher_verifications v
             JOIN teacher_users u ON v.teacher_id = u.id
             WHERE v.status = 'pending'
             ORDER BY v.id DESC`,
            [],
            callback
        );
    },

    // قرار الإدارة بالقبول أو الرفض
    adminReviewVerification: (verificationId, action, reason, callback) => {
        const newStatus = action === 'approve' ? 'approved' : 'rejected';
        db.get('SELECT * FROM teacher_verifications WHERE id = ?', [verificationId], (err, verif) => {
            if (err || !verif) return callback(err || new Error('طلب التوثيق غير موجود'));

            db.run(
                `UPDATE teacher_verifications SET status = ?, rejection_reason = ?, reviewed_at = datetime('now') WHERE id = ?`,
                [newStatus, reason || null, verificationId],
                (err2) => {
                    if (err2) return callback(err2);

                    if (action === 'approve') {
                        db.run(
                            `UPDATE teacher_users SET is_verified = 1 WHERE id = ?`,
                            [verif.teacher_id],
                            callback
                        );
                    } else {
                        db.run(
                            `UPDATE teacher_users SET is_verified = 0 WHERE id = ?`,
                            [verif.teacher_id],
                            callback
                        );
                    }
                }
            );
        });
    }
};
