const db = require('../models/db');

const refinedFlashcards = [
    {
        id: 1,
        question: 'ما هي مبرهنة القيم المتوسطة (TVI) للدالة المستمرة؟',
        answer: 'إذا كانت $f$ دالة مستمرة ورتيبة تماماً على المجال $[a, b]$ وكان العدد $k$ محصوراً بين $f(a)$ و $f(b)$، فإن المعادلة $f(x) = k$ تقبل حلاً وحيداً $\\alpha$ في المجال $[a, b]$.'
    },
    {
        id: 2,
        question: 'ما هي النهايات الشهيرة للتزايد المقارن للدالة الأسية؟',
        answer: '• عند $+\\infty$:\n$$\\lim_{x \\to +\\infty} \\frac{e^x}{x^n} = +\\infty$$\n• وعند $-\\infty$:\n$$\\lim_{x \\to -\\infty} x^n e^x = 0$$\n(من أجل كل $n \\in \\mathbb{N}^*$).'
    },
    {
        id: 3,
        question: 'ما هي عبارة الحد العام ومجموع متتالية حسابية أساسها $r$؟',
        answer: '• **عبارة الحد العام**:\n$$u_n = u_p + (n - p)r$$\n• **مجموع الحدود المتعاقبة**:\n$$S_n = (n - p + 1) \\times \\frac{u_p + u_n}{2}$$'
    },
    {
        id: 4,
        question: 'ما هي عبارة الحد العام ومجموع متتالية هندسية أساسها $q \\neq 1$؟',
        answer: '• **عبارة الحد العام**:\n$$u_n = u_p \\times q^{n - p}$$\n• **مجموع الحدود المتعاقبة**:\n$$S_n = u_p \\times \\frac{1 - q^{n - p + 1}}{1 - q}$$'
    },
    {
        id: 5,
        question: 'ما هي معادلة المماس $(T)$ لمنحنى الدالة $f$ عند الفاصلة $x_0$؟',
        answer: 'معادلة المماس $(T)$ هي:\n$$y = f\'(x_0)(x - x_0) + f(x_0)$$'
    },
    {
        id: 6,
        question: 'متى نقول عن حدثين $A$ و $B$ أنهما مستقلان في الاحتمالات؟',
        answer: 'يكون الحدثان $A$ و $B$ مستقلين إذا وفقط إذا تحقق الشرط:\n$$P(A \\cap B) = P(A) \\times P(B)$$'
    }
];

async function updateCards() {
    for (const card of refinedFlashcards) {
        await new Promise((resolve, reject) => {
            db.run('UPDATE flashcards SET question = ?, answer = ? WHERE id = ?', [card.question, card.answer, card.id], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        console.log('Updated card', card.id);
    }
    console.log('All flashcards successfully updated with LaTeX formulas!');
    process.exit();
}

updateCards();
