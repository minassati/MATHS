const db = require('./models/db');

const title = 'كيفية الدفع والاشتراك';
const slug = 'payment';

const html = `
<div class="container my-5" style="max-width: 900px;">
    <div class="card border-0 shadow-lg p-4 p-md-5 text-center" style="border-radius: 1rem; background: linear-gradient(to bottom, #ffffff, #f8f9fa);">
        <span class="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill mb-3 mx-auto fw-bold" style="width: fit-content;">التسجيل والاشتراك</span>
        <h1 class="display-5 fw-bold text-dark mb-4">طرق الدفع المتاحة</h1>
        <p class="lead text-muted mb-5">لتفعيل حسابك والوصول إلى كافة الدروس، يرجى دفع مبلغ الاشتراك الخاص بمستواك الدراسي عبر إحدى الطرق التالية، ثم إرسال إثبات الدفع.</p>
        
        <div class="row g-4 text-start">
            <!-- CCP -->
            <div class="col-md-6">
                <div class="p-4 bg-white rounded shadow-sm h-100" style="border-right: 5px solid #f59e0b;">
                    <div class="d-flex align-items-center mb-3">
                        <div class="bg-warning bg-opacity-10 p-2 rounded me-3 text-warning">💳</div>
                        <h4 class="fw-bold mb-0">بريد الجزائر (CCP)</h4>
                    </div>
                    <p class="mb-2"><strong>رقم الحساب (CCP):</strong> <span class="fs-5 text-primary fw-bold" dir="ltr">0000 1234 5678</span></p>
                    <p class="mb-2"><strong>المفتاح (Clé):</strong> <span class="fw-bold">99</span></p>
                    <p class="mb-0"><strong>الاسم واللقب:</strong> أستاذ الرياضيات</p>
                </div>
            </div>
            
            <!-- BaridiMob -->
            <div class="col-md-6">
                <div class="p-4 bg-white rounded shadow-sm h-100" style="border-right: 5px solid #0ea5e9;">
                    <div class="d-flex align-items-center mb-3">
                        <div class="bg-info bg-opacity-10 p-2 rounded me-3 text-info">📱</div>
                        <h4 class="fw-bold mb-0">تطبيق BaridiMob</h4>
                    </div>
                    <p class="mb-2"><strong>رقم RIP:</strong></p>
                    <p class="fs-5 text-primary fw-bold mb-3" dir="ltr">007 99999 0000 1234 5678 99</p>
                    <p class="mb-0 text-muted small">يمكنك تحويل المبلغ مباشرة عبر تطبيق بريدي موب باستخدام رقم RIP أعلاه.</p>
                </div>
            </div>
        </div>

        <div class="mt-5 p-4 rounded" style="background-color: #eff6ff;">
            <h4 class="fw-bold text-primary mb-3">الخطوة الأخيرة: تفعيل الحساب ✅</h4>
            <p class="fs-5 text-dark">بعد إتمام عملية الدفع، قم بتصوير وصل الدفع (أو لقطة شاشة من تطبيق بريدي موب) وأرسلها إلينا عبر الواتساب.</p>
            <p class="text-muted">تأكد من إرفاق <strong>الاسم الكامل</strong> والبريد الإلكتروني الذي سجلت به في المنصة لتسريع عملية التفعيل.</p>
            <a href="https://wa.me/213000000000" target="_blank" class="btn btn-success btn-lg fw-bold mt-3 px-5 rounded-pill shadow-sm" style="background-color: #25d366; border-color: #25d366;">
                إرسال الوصل عبر الواتساب 💬
            </a>
        </div>
    </div>
</div>
`;

const css = `
body { background-color: #f3f4f6; }
`;

db.get('SELECT id FROM pages WHERE slug = ?', [slug], (err, row) => {
    if (row) {
        db.run('UPDATE pages SET title = ?, html = ?, css = ? WHERE id = ?', [title, html, css, row.id], () => {
            console.log('Page de paiement mise à jour !');
        });
    } else {
        db.run('INSERT INTO pages (title, slug, html, css) VALUES (?, ?, ?, ?)', [title, slug, html, css], () => {
            console.log('Page de paiement créée !');
        });
    }
});
