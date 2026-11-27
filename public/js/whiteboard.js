/**
 * public/js/whiteboard.js
 * Moteur interactif du Tableau Blanc Virtuel Minassati (Fabric.js & MathJax)
 */

/* ══════════════════════════════════════════════════════════
   SÉCURITÉ — Utilitaires d'assainissement (XSS prevention)
   ══════════════════════════════════════════════════════════ */
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safePreviewSrc(src) {
  if (!src) return null;
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=\n]+$/.test(src)) return src;
  return null; // Rejeter toute valeur non conforme
}

/* ══════════════════════════════════════════════════════════
   DATA — Programme Algérien (Mathématiques complet 1AS→3AS BAC)
   ══════════════════════════════════════════════════════════ */
const FORMULAS = [
  /* ─────────── 1AS (Tronc Commun Sciences & Tech + Lettres) ─────────── */
  { year:'1AS', chapterAr:'مجموعات الأعداد والحساب', chapterFr:'Ensembles de nombres & Calcul', nameAr:'احتواء مجموعات الأعداد', nameFr:'Inclusion des ensembles', tex:'\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{D} \\subset \\mathbb{Q} \\subset \\mathbb{R}' },
  { year:'1AS', chapterAr:'مجموعات الأعداد والحساب', chapterFr:'Ensembles de nombres & Calcul', nameAr:'المطابقات الشهيرة (مربع مجموع)', nameFr:'Identité remarquable (somme)', tex:'(a + b)^2 = a^2 + 2ab + b^2' },
  { year:'1AS', chapterAr:'مجموعات الأعداد والحساب', chapterFr:'Ensembles de nombres & Calcul', nameAr:'المطابقات الشهيرة (مربع فرق)', nameFr:'Identité remarquable (différence)', tex:'(a - b)^2 = a^2 - 2ab + b^2' },
  { year:'1AS', chapterAr:'مجموعات الأعداد والحساب', chapterFr:'Ensembles de nombres & Calcul', nameAr:'فرق مربعي عددين', nameFr:'Différence de deux carrés', tex:'a^2 - b^2 = (a - b)(a + b)' },
  { year:'1AS', chapterAr:'مجموعات الأعداد والحساب', chapterFr:'Ensembles de nombres & Calcul', nameAr:'قوى الأعداد وخواصها', nameFr:'Propriétés des puissances', tex:'a^n \\cdot a^m = a^{n+m} \\quad,\\quad \\dfrac{a^n}{a^m} = a^{n-m}' },

  { year:'1AS', chapterAr:'الترتيب والمجالات والقيمة المطلقة', chapterFr:'Ordre, Intervalles & Valeur absolue', nameAr:'القيمة المطلقة كمسافة', nameFr:'Valeur absolue et distance', tex:'|x - a| = d(x, a)' },
  { year:'1AS', chapterAr:'الترتيب والمجالات والقيمة المطلقة', chapterFr:'Ordre, Intervalles & Valeur absolue', nameAr:'حصر ومجال بالقيمة المطلقة', nameFr:'Encadrement et intervalle', tex:'|x - a| \\le r \\iff a - r \\le x \\le a + r' },
  { year:'1AS', chapterAr:'الترتيب والمجالات والقيمة المطلقة', chapterFr:'Ordre, Intervalles & Valeur absolue', nameAr:'المتباينة المثلثية للقيمة المطلقة', nameFr:'Inégalité triangulaire', tex:'|x + y| \\le |x| + |y|' },

  { year:'1AS', chapterAr:'الدوال المرجعية (1AS)', chapterFr:'Fonctions de référence (1AS)', nameAr:'الدالة التآلفية ومعامل التوجيه', nameFr:'Fonction affine & pente', tex:'f(x) = ax + b \\quad,\\quad a = \\dfrac{f(x_2) - f(x_1)}{x_2 - x_1}' },
  { year:'1AS', chapterAr:'الدوال المرجعية (1AS)', chapterFr:'Fonctions de référence (1AS)', nameAr:'دالة المربع (قطع مكافئ)', nameFr:'Fonction carré', tex:'f(x) = x^2 \\quad (D_f = \\mathbb{R})' },
  { year:'1AS', chapterAr:'الدوال المرجعية (1AS)', chapterFr:'Fonctions de référence (1AS)', nameAr:'دالة المقلوب (قطع زائد)', nameFr:'Fonction inverse', tex:'f(x) = \\dfrac{1}{x} \\quad (D_f = \\mathbb{R}^*)' },
  { year:'1AS', chapterAr:'الدوال المرجعية (1AS)', chapterFr:'Fonctions de référence (1AS)', nameAr:'دالة الجذر التربيعي', nameFr:'Fonction racine carrée', tex:'f(x) = \\sqrt{x} \\quad (D_f = [0, +\\infty[)' },

  { year:'1AS', chapterAr:'الهندسة المستوية والأشعة', chapterFr:'Géométrie & Vecteurs (1AS)', nameAr:'مبرهنة فيثاغورس في مثلث قائم', nameFr:'Théorème de Pythagore', tex:'BC^2 = AB^2 + AC^2' },
  { year:'1AS', chapterAr:'الهندسة المستوية والأشعة', chapterFr:'Géométrie & Vecteurs (1AS)', nameAr:'مبرهنة طالس للتوازي والنسب', nameFr:'Théorème de Thalès', tex:'\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}' },
  { year:'1AS', chapterAr:'الهندسة المستوية والأشعة', chapterFr:'Géométrie & Vecteurs (1AS)', nameAr:'شرط الارتباط الخطي لشعاعين', nameFr:'Condition de colinéarité', tex:'\\vec{u}(x, y) \\parallel \\vec{v}(x\', y\') \\iff xy\' - x\'y = 0' },
  { year:'1AS', chapterAr:'الهندسة المستوية والأشعة', chapterFr:'Géométrie & Vecteurs (1AS)', nameAr:'إحداثيتا منتصف قطعة مستقيمة', nameFr:'Coordonnées du milieu', tex:'I\\left(\\dfrac{x_A + x_B}{2}, \\dfrac{y_A + y_B}{2}\\right)' },
  { year:'1AS', chapterAr:'الهندسة المستوية والأشعة', chapterFr:'Géométrie & Vecteurs (1AS)', nameAr:'المسافة بين نقطتين في معلم م.م', nameFr:'Distance entre deux points', tex:'AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}' },

  { year:'1AS', chapterAr:'الإحصاء والنسب المئوية', chapterFr:'Statistiques (1AS)', nameAr:'المتوسط الحسابي لسلسلة', nameFr:'Moyenne arithmétique', tex:'\\bar{x} = \\dfrac{\\sum n_i x_i}{N}' },

  /* ─────────── 2AS (Sciences Exp, Maths, Math-Tech, Gestion) ─────────── */
  { year:'2AS', chapterAr:'كثيرات الحدود والدرجة الثانية', chapterFr:'Polynômes & Degré 2', nameAr:'الشكل النموذجي لثلاثي الحدود', nameFr:'Forme canonique du trinôme', tex:'f(x) = a\\left(x + \\dfrac{b}{2a}\\right)^2 - \\dfrac{\\Delta}{4a}' },
  { year:'2AS', chapterAr:'كثيرات الحدود والدرجة الثانية', chapterFr:'Polynômes & Degré 2', nameAr:'مميز معادلة الدرجة الثانية', nameFr:'Discriminant Δ', tex:'\\Delta = b^2 - 4ac' },
  { year:'2AS', chapterAr:'كثيرات الحدود والدرجة الثانية', chapterFr:'Polynômes & Degré 2', nameAr:'جذرا ثلاثي الحدود (Δ > 0)', nameFr:'Racines du trinôme (Δ > 0)', tex:'x_{1,2} = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}' },
  { year:'2AS', chapterAr:'كثيرات الحدود والدرجة الثانية', chapterFr:'Polynômes & Degré 2', nameAr:'مجموع وجداء الحلين', nameFr:'Somme et produit des racines', tex:'S = x_1 + x_2 = -\\dfrac{b}{a} \\quad,\\quad P = x_1 \\cdot x_2 = \\dfrac{c}{a}' },

  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'تعريف العدد المشتق عند نقطة', nameFr:'Nombre dérivé en un point', tex:'f\'(x_0) = \\lim_{h \\to 0} \\dfrac{f(x_0 + h) - f(x_0)}{h}' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'معادلة المماس لمنحنى دالة', nameFr:'Équation de la tangente', tex:'y = f\'(x_0)(x - x_0) + f(x_0)' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'مشتق جداء دالتين', nameFr:'Dérivée d\'un produit', tex:'(u \\cdot v)\' = u\'v + u v\'' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'مشتق حاصل قسمة دالتين', nameFr:'Dérivée d\'un quotient', tex:'\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v - u v\'}{v^2}' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'مشتق مقلوب دالة', nameFr:'Dérivée de l\'inverse 1/v', tex:'\\left(\\dfrac{1}{v}\\right)\' = -\\dfrac{v\'}{v^2}' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'مشتق قوة دالة n-ième', nameFr:'Dérivée de puissance u^n', tex:'(u^n)\' = n \\cdot u\' \\cdot u^{n-1}' },
  { year:'2AS', chapterAr:'الاشتقاقية وتطبيقاتها (2AS)', chapterFr:'Dérivation & Applications (2AS)', nameAr:'مشتق الجذر التربيعي لدالة', nameFr:'Dérivée de racine carrée', tex:'(\\sqrt{u})\' = \\dfrac{u\'}{2\\sqrt{u}}' },

  { year:'2AS', chapterAr:'المتتاليات العددية (2AS)', chapterFr:'Suites numériques (2AS)', nameAr:'الحد العام لمتتالية حسابية', nameFr:'Terme général suite arithmétique', tex:'u_n = u_p + (n - p)\\,r' },
  { year:'2AS', chapterAr:'المتتاليات العددية (2AS)', chapterFr:'Suites numériques (2AS)', nameAr:'مجموع حدود متتالية حسابية', nameFr:'Somme suite arithmétique', tex:'S_n = \\dfrac{(n - p + 1)}{2}\\,(u_p + u_n)' },
  { year:'2AS', chapterAr:'المتتاليات العددية (2AS)', chapterFr:'Suites numériques (2AS)', nameAr:'الحد العام لمتتالية هندسية', nameFr:'Terme général suite géométrique', tex:'u_n = u_p \\cdot q^{n - p}' },
  { year:'2AS', chapterAr:'المتتاليات العددية (2AS)', chapterFr:'Suites numériques (2AS)', nameAr:'مجموع حدود متتالية هندسية (q ≠ 1)', nameFr:'Somme suite géométrique', tex:'S_n = u_p \\cdot \\dfrac{1 - q^{n - p + 1}}{1 - q}' },

  { year:'2AS', chapterAr:'المرجح والجداء السلمي في المستوي', chapterFr:'Barycentre & Produit scalaire', nameAr:'تعريف مرجح نقطتين مثقلتين', nameFr:'Barycentre de 2 points', tex:'\\alpha\\,\\vec{GA} + \\beta\\,\\vec{GB} = \\vec{0} \\iff \\vec{AG} = \\dfrac{\\beta}{\\alpha + \\beta}\\vec{AB}' },
  { year:'2AS', chapterAr:'المرجح والجداء السلمي في المستوي', chapterFr:'Barycentre & Produit scalaire', nameAr:'الجداء السلمي باستعمال الطول والتجيب', nameFr:'Produit scalaire (cosinus)', tex:'\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\| \\cdot \\cos(\\vec{u}, \\vec{v})' },
  { year:'2AS', chapterAr:'المرجح والجداء السلمي في المستوي', chapterFr:'Barycentre & Produit scalaire', nameAr:'الجداء السلمي التحليلي في معلم م.م', nameFr:'Produit scalaire analytique', tex:'\\vec{u} \\cdot \\vec{v} = xx\' + yy\'' },
  { year:'2AS', chapterAr:'المرجح والجداء السلمي في المستوي', chapterFr:'Barycentre & Produit scalaire', nameAr:'معادلة الدائرة ذات المركز ونصف القطر', nameFr:'Équation d\'un cercle', tex:'(x - x_0)^2 + (y - y_0)^2 = R^2' },

  { year:'2AS', chapterAr:'الزوايا الموجهة وحساب المثلثات', chapterFr:'Trigonométrie (2AS)', nameAr:'العلاقة الأساسية لحساب المثلثات', nameFr:'Relation fondamentale', tex:'\\cos^2 x + \\sin^2 x = 1' },
  { year:'2AS', chapterAr:'الزوايا الموجهة وحساب المثلثات', chapterFr:'Trigonométrie (2AS)', nameAr:'دساتير الجمع لتجيب الزاوية', nameFr:'Formule d\'addition cos(a+b)', tex:'\\cos(a + b) = \\cos a \\cos b - \\sin a \\sin b' },
  { year:'2AS', chapterAr:'الزوايا الموجهة وحساب المثلثات', chapterFr:'Trigonométrie (2AS)', nameAr:'دساتير الجمع لجيب الزاوية', nameFr:'Formule d\'addition sin(a+b)', tex:'\\sin(a + b) = \\sin a \\cos b + \\cos a \\sin b' },
  { year:'2AS', chapterAr:'الزوايا الموجهة وحساب المثلثات', chapterFr:'Trigonométrie (2AS)', nameAr:'دساتير الضعف (ضعف الزاوية)', nameFr:'Formules d\'angle double', tex:'\\cos(2x) = 2\\cos^2 x - 1 \\quad,\\quad \\sin(2x) = 2\\sin x \\cos x' },

  /* ─────────── 3AS (BAC Terminale - Toutes Séries) ─────────── */
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'نهاية الدالة المركبة (مبرهنة التركيب)', nameFr:'Limite d\'une fonction composée', tex:'\\lim_{x \\to x_0} f(x) = L \\land \\lim_{X \\to L} g(X) = \\ell \\implies \\lim_{x \\to x_0} (g \\circ f)(x) = \\ell' },
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'مبرهنة القيم المتوسطة (TVI)', nameFr:'Théorème des Valeurs Intermédiaires', tex:'f \\text{ مستمرة على } [a,b] \\land f(a)\\cdot f(b) < 0 \\implies \\exists c \\in ]a,b[,\\, f(c) = 0' },
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'المستقيم المقارب المائل', nameFr:'Asymptote oblique', tex:'\\lim_{x \\to \\pm\\infty} [f(x) - (ax + b)] = 0' },
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'إثبات مركز التناظر لنقطة', nameFr:'Centre de symétrie Ω(a,b)', tex:'\\Omega(a, b) \\iff f(2a - x) + f(x) = 2b' },
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'إثبات محور التناظر لمستقيم', nameFr:'Axe de symétrie (x = a)', tex:'(D): x = a \\iff f(2a - x) = f(x)' },
  { year:'3AS', chapterAr:'الدوال العددية والنهايات', chapterFr:'Fonctions & Limites (3AS)', nameAr:'نقطة الانعطاف والمشتق الثاني', nameFr:'Point d\'inflexion (f\'\')', tex:'f\'\'(x) \\text{ تنعدم وتغير إشارتها عند } x_0' },

  { year:'3AS', chapterAr:'الدالة الأسية النيبيرية', chapterFr:'Fonction Exponentielle', nameAr:'تعريف وخواص الدالة الأسية', nameFr:'Propriétés de l\'exponentielle', tex:'e^{a+b} = e^a \\cdot e^b \\quad,\\quad e^{-a} = \\dfrac{1}{e^a} \\quad,\\quad e^0 = 1' },
  { year:'3AS', chapterAr:'الدالة الأسية النيبيرية', chapterFr:'Fonction Exponentielle', nameAr:'مشتق الدالة الأسية المركبة', nameFr:'Dérivée de e^u', tex:'(e^{u(x)})\' = u\'(x) \\cdot e^{u(x)}' },
  { year:'3AS', chapterAr:'الدالة الأسية النيبيرية', chapterFr:'Fonction Exponentielle', nameAr:'النهاية الشهيرة للدالة الأسية عند 0', nameFr:'Limite remarquable en 0', tex:'\\lim_{x \\to 0} \\dfrac{e^x - 1}{x} = 1' },
  { year:'3AS', chapterAr:'الدالة الأسية النيبيرية', chapterFr:'Fonction Exponentielle', nameAr:'التزايد المقارن للأسية عند +∞', nameFr:'Croissances comparées (+∞)', tex:'\\lim_{x \\to +\\infty} \\dfrac{e^x}{x^n} = +\\infty \\quad (n \\in \\mathbb{N}^*)' },
  { year:'3AS', chapterAr:'الدالة الأسية النيبيرية', chapterFr:'Fonction Exponentielle', nameAr:'التزايد المقارن للأسية عند -∞', nameFr:'Croissances comparées (-∞)', tex:'\\lim_{x \\to -\\infty} x^n e^x = 0 \\quad (n \\in \\mathbb{N}^*)' },

  { year:'3AS', chapterAr:'الدالة اللوغاريتمية النيبيرية', chapterFr:'Fonction Logarithme népérien', nameAr:'تعريف وخواص اللوغاريتم النيبيري', nameFr:'Propriétés du logarithme', tex:'\\ln(ab) = \\ln a + \\ln b \\quad,\\quad \\ln\\left(\\dfrac{a}{b}\\right) = \\ln a - \\ln b' },
  { year:'3AS', chapterAr:'الدالة اللوغاريتمية النيبيرية', chapterFr:'Fonction Logarithme népérien', nameAr:'مشتق اللوغاريتم النيبيري لمركب', nameFr:'Dérivée de ln(u)', tex:'(\\ln|u|)\' = \\dfrac{u\'}{u}' },
  { year:'3AS', chapterAr:'الدالة اللوغاريتمية النيبيرية', chapterFr:'Fonction Logarithme népérien', nameAr:'النهاية الشهيرة للوغاريتم عند 0', nameFr:'Limite remarquable de ln en 0', tex:'\\lim_{x \\to 0} \\dfrac{\\ln(1 + x)}{x} = 1' },
  { year:'3AS', chapterAr:'الدالة اللوغاريتمية النيبيرية', chapterFr:'Fonction Logarithme népérien', nameAr:'التزايد المقارن للوغاريتم عند +∞', nameFr:'Croissances comparées ln (+∞)', tex:'\\lim_{x \\to +\\infty} \\dfrac{\\ln x}{x^n} = 0 \\quad (n \\in \\mathbb{N}^*)' },
  { year:'3AS', chapterAr:'الدالة اللوغاريتمية النيبيرية', chapterFr:'Fonction Logarithme népérien', nameAr:'التزايد المقارن للوغاريتم عند 0+', nameFr:'Croissances comparées ln (0+)', tex:'\\lim_{x \\to 0^+} x^n \\ln x = 0 \\quad (n \\in \\mathbb{N}^*)' },

  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'الدالة الأصلية لـ u\' · u^n', nameFr:'Primitive de u\' · u^n', tex:'\\int u\'(x) \\cdot [u(x)]^n dx = \\dfrac{[u(x)]^{n+1}}{n + 1} + C' },
  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'الدالة الأصلية لـ u\' / u', nameFr:'Primitive de u\' / u', tex:'\\int \\dfrac{u\'(x)}{u(x)} dx = \\ln|u(x)| + C' },
  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'الدالة الأصلية لـ u\' · e^u', nameFr:'Primitive de u\' · e^u', tex:'\\int u\'(x) \\cdot e^{u(x)} dx = e^{u(x)} + C' },
  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'قاعدة المكاملة بالتجزئة', nameFr:'Intégration par parties', tex:'\\int_a^b u(x)v\'(x)dx = [u(x)v(x)]_a^b - \\int_a^b u\'(x)v(x)dx' },
  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'حساب مساحة الحيز بين منحنيين', nameFr:'Calcul d\'aire entre 2 courbes', tex:'\\mathcal{A} = \\int_a^b [f(x) - g(x)] dx \\times (\\text{u.a})' },
  { year:'3AS', chapterAr:'الحساب التكاملي والدوال الأصلية', chapterFr:'Primitives & Calcul intégral', nameAr:'القيمة المتوسطة لدالة على مجال', nameFr:'Valeur moyenne d\'une fonction', tex:'\\mu = \\dfrac{1}{b - a} \\int_a^b f(x) dx' },

  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'الشكل الجبري والمثلثي والآسي', nameFr:'Formes algébrique, trig. et exp.', tex:'z = x + iy = r(\\cos\\theta + i\\sin\\theta) = r e^{i\\theta}' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'طويلة وعمدة عدد مركب', nameFr:'Module et argument', tex:'|z| = \\sqrt{x^2 + y^2} \\quad,\\quad \\arg(z) \\equiv \\theta \\pmod{2\\pi}' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'دستور دو موافر (Moivre)', nameFr:'Formule de Moivre', tex:'(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'العبارة المركبة للانسحاب', nameFr:'Écriture complexe : Translation', tex:'z\' = z + b \\quad (\\vec{u} \\text{ لاحقته } b)' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'العبارة المركبة للتحاكي', nameFr:'Écriture complexe : Homothétie', tex:'z\' - \\omega = k(z - \\omega) \\quad (k \\in \\mathbb{R}^*)' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'العبارة المركبة للدوران', nameFr:'Écriture complexe : Rotation', tex:'z\' - \\omega = e^{i\\theta}(z - \\omega)' },
  { year:'3AS', chapterAr:'الأعداد المركبة والتحويلات النقطية', chapterFr:'Nombres complexes & Géométrie', nameAr:'تعيين طبيعة المثلث ABC', nameFr:'Nature du triangle ABC', tex:'\\dfrac{z_C - z_A}{z_B - z_A} = e^{i\\frac{\\pi}{3}} \\implies ABC \\text{ متقايس الأضلاع}' },

  { year:'3AS', chapterAr:'الهندسة في الفضاء والجداء السلمي', chapterFr:'Géométrie dans l\'espace', nameAr:'الجداء السلمي التحليلي في الفضاء', nameFr:'Produit scalaire dans l\'espace', tex:'\\vec{u} \\cdot \\vec{v} = xx\' + yy\' + zz\'' },
  { year:'3AS', chapterAr:'الهندسة في الفضاء والجداء السلمي', chapterFr:'Géométrie dans l\'espace', nameAr:'معادلة ديكارتية لمستو في الفضاء', nameFr:'Équation d\'un plan', tex:'ax + by + cz + d = 0 \\quad (\\vec{n}(a, b, c))' },
  { year:'3AS', chapterAr:'الهندسة في الفضاء والجداء السلمي', chapterFr:'Géométrie dans l\'espace', nameAr:'تمثيل وسيطي لمستقيم في الفضاء', nameFr:'Représentation paramétrique droite', tex:'\\begin{cases} x = x_A + \\alpha t \\\\ y = y_A + \\beta t \\\\ z = z_A + \\gamma t \\end{cases} \\quad (t \\in \\mathbb{R})' },
  { year:'3AS', chapterAr:'الهندسة في الفضاء والجداء السلمي', chapterFr:'Géométrie dans l\'espace', nameAr:'مسافة نقطة عن مستو في الفضاء', nameFr:'Distance d\'un point à un plan', tex:'d(A, (P)) = \\dfrac{|a x_A + b y_A + c z_A + d|}{\\sqrt{a^2 + b^2 + c^2}}' },
  { year:'3AS', chapterAr:'الهندسة في الفضاء والجداء السلمي', chapterFr:'Géométrie dans l\'espace', nameAr:'معادلة سطح كرة (فلكة)', nameFr:'Équation d\'une sphère', tex:'(x - x_0)^2 + (y - y_0)^2 + (z - z_0)^2 = R^2' },

  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'حساب التوفيقات والتنظيمات', nameFr:'Combinaisons et Arrangements', tex:'C_n^k = \\dfrac{n!}{k!(n-k)!} \\quad,\\quad A_n^k = \\dfrac{n!}{(n-k)!}' },
  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'دستور ثنائي الحد لنيوتن', nameFr:'Binôme de Newton', tex:'(a + b)^n = \\sum_{k=0}^n C_n^k a^{n-k} b^k' },
  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'الاحتمال الشرطي لحدث A علما B', nameFr:'Probabilité conditionnelle', tex:'P_B(A) = \\dfrac{P(A \\cap B)}{P(B)}' },
  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'قانون الاحتمال الكلي', nameFr:'Formule des probabilités totales', tex:'P(B) = \\sum_{i=1}^n P(A_i) \\cdot P_{A_i}(B)' },
  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'قانون ثنائي الحد B(n, p)', nameFr:'Loi binomiale B(n, p)', tex:'P(X = k) = C_n^k p^k (1 - p)^{n - k}' },
  { year:'3AS', chapterAr:'الاحتمالات والإحصاء والعد', chapterFr:'Probabilités & Dénombrement', nameAr:'الأمل والتباين للمتغير العشوائي', nameFr:'Espérance & Variance', tex:'E(X) = np \\quad,\\quad V(X) = np(1 - p) \\quad,\\quad \\sigma(X) = \\sqrt{V(X)}' },

  { year:'3AS', chapterAr:'القسمة في Z والموافقات (Maths/TM)', chapterFr:'Arithmétique dans Z (Maths/TM)', nameAr:'القسمة الإقليدية في Z', nameFr:'Division euclidienne dans Z', tex:'a = bq + r \\quad (0 \\le r < |b|)' },
  { year:'3AS', chapterAr:'القسمة في Z والموافقات (Maths/TM)', chapterFr:'Arithmétique dans Z (Maths/TM)', nameAr:'الموافقات بترديد n وخواصها', nameFr:'Congruences modulo n', tex:'a \\equiv b \\pmod n \\iff n \\mid (a - b)' },
  { year:'3AS', chapterAr:'القسمة في Z والموافقات (Maths/TM)', chapterFr:'Arithmétique dans Z (Maths/TM)', nameAr:'مبرهنة بيزو (Bézout)', nameFr:'Théorème de Bézout', tex:'\\text{PGCD}(a, b) = 1 \\iff \\exists u, v \\in \\mathbb{Z},\\, au + bv = 1' },
  { year:'3AS', chapterAr:'القسمة في Z والموافقات (Maths/TM)', chapterFr:'Arithmétique dans Z (Maths/TM)', nameAr:'مبرهنة غوص (Gauss)', nameFr:'Théorème de Gauss', tex:'a \\mid bc \\land \\text{PGCD}(a, b) = 1 \\implies a \\mid c' }
];

/* ══════════════════════════════════════════════════════════
   DATA — Constantes & Ensembles mathématiques (الثوابت والرموز الرياضية)
   ══════════════════════════════════════════════════════════ */
const CONSTANTS = [
  { sym:'π',   nameAr:'العدد بي (نسبة محيط الدائرة لقطرها)', nameFr:'Nombre Pi (Archimède)', val:'3.14159265...', tex:'\pi \approx 3{,}14159' },
  { sym:'e',   nameAr:'أساس اللوغاريتم النيبيري (أويلر)', nameFr:'Base du logarithme népérien (Euler)', val:'2.71828182...', tex:'e \approx 2{,}71828' },
  { sym:'i',   nameAr:'الوحدة التخيلية في الأعداد المركبة', nameFr:'Unité imaginaire pure', val:'i² = -1', tex:'i^2 = -1' },
  { sym:'φ',   nameAr:'النسبة الذهبية (العدد الذهبي)', nameFr:'Nombre d\'or (Phi)', val:'1.61803398...', tex:'\phi = \dfrac{1 + \sqrt{5}}{2} \approx 1{,}618' },
  { sym:'√2',  nameAr:'الجذر التربيعي للعدد 2 (قطر المربع)', nameFr:'Racine carrée de 2', val:'1.41421356...', tex:'\sqrt{2} \approx 1{,}414' },
  { sym:'√3',  nameAr:'الجذر التربيعي للعدد 3 (ارتفاع المثلث)', nameFr:'Racine carrée de 3', val:'1.73205080...', tex:'\sqrt{3} \approx 1{,}732' },
  { sym:'ln 2',nameAr:'اللوغاريتم النيبيري للعدد 2', nameFr:'Logarithme népérien de 2', val:'0.693147...', tex:'\ln 2 \approx 0{,}693' },
  { sym:'ln 10',nameAr:'اللوغاريتم النيبيري للعدد 10', nameFr:'Logarithme népérien de 10', val:'2.302585...', tex:'\ln 10 \approx 2{,}302' },
  { sym:'∞',   nameAr:'رمز اللانهاية', nameFr:'Symbole de l\'infini', val:'+∞ / -∞', tex:'+\infty \quad,\quad -\infty' },
  { sym:'ℕ',   nameAr:'مجموعة الأعداد الطبيعية', nameFr:'Ensemble des entiers naturels', val:'{0, 1, 2, ...}', tex:'\mathbb{N} = \{0, 1, 2, \dots\}' },
  { sym:'ℤ',   nameAr:'مجموعة الأعداد الصحيحة النسبية', nameFr:'Ensemble des entiers relatifs', val:'{..., -2, -1, 0, 1, 2, ...}', tex:'\mathbb{Z}' },
  { sym:'𝔻',   nameAr:'مجموعة الأعداد العشرية', nameFr:'Ensemble des nombres décimaux', val:'a / 10^n', tex:'\mathbb{D} = \left\{\dfrac{a}{10^n} \mid a\in\mathbb{Z}, n\in\mathbb{N}\right\}' },
  { sym:'ℚ',   nameAr:'مجموعة الأعداد الناطقة', nameFr:'Ensemble des nombres rationnels', val:'p / q', tex:'\mathbb{Q} = \left\{\dfrac{p}{q} \mid p\in\mathbb{Z}, q\in\mathbb{N}^*\right\}' },
  { sym:'ℝ',   nameAr:'مجموعة الأعداد الحقيقية', nameFr:'Ensemble des nombres réels', val:']-∞, +∞[', tex:'\mathbb{R} = ]-\infty, +\infty[' },
  { sym:'ℂ',   nameAr:'مجموعة الأعداد المركبة', nameFr:'Ensemble des nombres complexes', val:'x + iy', tex:'\mathbb{C} = \{x + iy \mid x, y \in \mathbb{R}\}' },
  { sym:'∅',   nameAr:'المجموعة الخالية', nameFr:'Ensemble vide', val:'∅', tex:'\emptyset' },
];

/* ══════════════════════════════════════════════════════════
   DATA — Unit Converters (تحويل الزوايا والوحدات الرياضية)
   ══════════════════════════════════════════════════════════ */
const CONVERTERS = [
  { label:'الزوايا (Angles)', units:['درجة (deg)','راديان (rad)','غراد (grad)'], factors:[1, 180/Math.PI, 180/200] },
  { label:'الأطوال والمسافات (Longueurs)', units:['m','cm','mm','km','dm'], factors:[1, 0.01, 0.001, 1000, 0.1] },
  { label:'المساحات (Aires)', units:['m²','cm²','mm²','km²','هكتار (ha)'], factors:[1, 1e-4, 1e-6, 1e6, 1e4] },
  { label:'الحجوم (Volumes)', units:['m³','L (لتر)','mL','cm³','dm³'], factors:[1, 0.001, 1e-6, 1e-6, 0.001] },
  { label:'الزمن والمواقيت (Temps)', units:['ثانية (s)','دقيقة (min)','ساعة (h)','يوم (j)'], factors:[1, 60, 3600, 86400] },
];

/* ══════════════════════════════════════════════════════════
   FABRIC.JS INIT
   ══════════════════════════════════════════════════════════ */
const canvas = new fabric.Canvas('c', {
  isDrawingMode:false, selection:true, preserveObjectStacking:true,
  fireRightClick:true, fireMiddleClick:true, stopContextMenu:true,
  renderOnAddRemove: true,
  stateful: false,
  skipTargetFind: false
});

// ⚡ Optimisation Stylet / Tracé fluide ultra-rapide (zéro latence)
if (canvas.freeDrawingBrush) {
  canvas.freeDrawingBrush.decimate = 2.5; // Supprime les micropoints redondants pour un tracé léger et fluide
  canvas.freeDrawingBrush.strokeLineCap = 'round';
  canvas.freeDrawingBrush.strokeLineJoin = 'round';
  canvas.freeDrawingBrush.shadow = null; // Pas d'ombrage lourd lors du dessin
}
fabric.Object.prototype.objectCaching = true; // Accélération graphique par mise en cache des objets statiques
fabric.Object.prototype.noScaleCache = false;

function resizeCanvas(){ canvas.setWidth(window.innerWidth); canvas.setHeight(window.innerHeight); canvas.renderAll(); }
window.addEventListener('resize', resizeCanvas); resizeCanvas();

const cpicker = document.getElementById('colorPicker');
const lwidth  = document.getElementById('lineWidth');
const fsize   = document.getElementById('fontSize');

if(cpicker) canvas.freeDrawingBrush.color = cpicker.value;
if(lwidth) canvas.freeDrawingBrush.width = +lwidth.value;

if(cpicker){
  cpicker.addEventListener('change', e => {
    canvas.freeDrawingBrush.color = e.target.value;
    const obj = canvas.getActiveObject();
    if(obj){ obj.set(obj.type==='i-text'?{fill:e.target.value}:{stroke:e.target.value}); canvas.renderAll(); saveState(); }
  });
}
if(lwidth){
  lwidth.addEventListener('input', e => {
    canvas.freeDrawingBrush.width = +e.target.value;
    const obj = canvas.getActiveObject();
    if(obj && obj.type!=='i-text'){ obj.set({strokeWidth:+e.target.value}); canvas.renderAll(); saveState(); }
  });
}
if(fsize){
  fsize.addEventListener('change', e => {
    const obj = canvas.getActiveObject();
    if(obj && obj.type==='i-text'){ obj.set({fontSize:+e.target.value}); canvas.renderAll(); saveState(); }
  });
}

// Canvas selection change listeners to adapt context properties
canvas.on('selection:created', () => { if(typeof updateContextualToolbar === 'function') updateContextualToolbar(); });
canvas.on('selection:updated', () => { if(typeof updateContextualToolbar === 'function') updateContextualToolbar(); });
canvas.on('selection:cleared', () => { if(typeof updateContextualToolbar === 'function') updateContextualToolbar(); });

/* ── Tool switching ── */
let currentTool='select', isDrawingShape=false, origX, origY, activeShape=null;

document.querySelectorAll('#toolbar-draw .tb[data-tool]').forEach(btn=>{
  btn.addEventListener('click',function(){
    document.querySelectorAll('#toolbar-draw .tb').forEach(b=>b.classList.remove('active'));
    this.classList.add('active'); setTool(this.dataset.tool);
  });
});

let lastDrawnVectorGroup = null;
let isBoardPanning = false, panLastX = 0, panLastY = 0;
let lastEraserClickTime = 0, lastEraserTarget = null, lastEraserCharIdx = -1;

const ERASER_CURSOR_DATA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cpath d='M17.5 3.5 L24.5 10.5 L12 23 L3 23 L2 21 L13 10 Z' fill='%23ffffff' stroke='%230f172a' stroke-width='1.8' stroke-linejoin='round'/%3E%3Cpath d='M7 23 L3 23 L2 21 L8 15 L12 19 L8 23 Z' fill='%23fb7185' stroke='%230f172a' stroke-width='1.8' stroke-linejoin='round'/%3E%3Cline x1='12' y1='19' x2='16.5' y2='14.5' stroke='%230f172a' stroke-width='1.5'/%3E%3Ccircle cx='2.5' cy='22.5' r='1.5' fill='%23ef4444'/%3E%3C/svg%3E") 2 22, crosshair`;

function getEraserTargetAtPointer(e, p) {
  if (!p && e) p = canvas.getPointer(e);
  // 1. Détection directe native Fabric
  let target = (e && canvas.findTarget) ? canvas.findTarget(e, false) : null;
  if (target) return target;

  if (!p) return null;

  // 2. Scan géométrique précis des objets de haut en bas (du plus récent au plus ancien)
  const objs = canvas.getObjects().slice().reverse();
  for (const obj of objs) {
    if (!obj.visible) continue;
    if (typeof obj.setCoords === 'function') obj.setCoords();

    // Test direct point
    if (typeof obj.containsPoint === 'function' && obj.containsPoint(p)) {
      return obj;
    }

    // Test boîte englobante avec tolérance de 10px pour stylet et souris
    const b = (typeof obj.getBoundingRect === 'function') ? obj.getBoundingRect(true) : null;
    if (b && p.x >= (b.left - 10) && p.x <= (b.left + b.width + 10) && p.y >= (b.top - 10) && p.y <= (b.top + b.height + 10)) {
      return obj;
    }
  }
  return null;
}

function setTool(t){
  currentTool=t;
  if(typeof closeInlineMathBubble === 'function') closeInlineMathBubble();
  const panBtn = document.getElementById('btnPanBoard');
  if(panBtn){
    if(t==='pan') panBtn.classList.add('active', 'bg-primary', 'text-white');
    else panBtn.classList.remove('active', 'bg-primary', 'text-white');
  }
  canvas.isDrawingMode=(t==='draw');
  canvas.selection=(t==='select');
  document.body.classList.toggle('tool-eraser-active', t === 'eraser');
  if(t === 'eraser'){
    canvas.discardActiveObject();
    canvas.defaultCursor = ERASER_CURSOR_DATA;
    canvas.hoverCursor = ERASER_CURSOR_DATA;
    if(canvas.upperCanvasEl) canvas.upperCanvasEl.style.cursor = ERASER_CURSOR_DATA;
  } else {
    canvas.defaultCursor = t==='pan'?'grab':((!['select','draw','laser'].includes(t))?'crosshair':'default');
    canvas.hoverCursor = t==='pan'?'grab':(t==='select'?'move':'crosshair');
    if(canvas.upperCanvasEl) canvas.upperCanvasEl.style.cursor = canvas.defaultCursor;
  }
  canvas.getObjects().forEach(o=>{
    if(typeof o.setCoords === 'function') o.setCoords();
    o.set({selectable:t==='select', evented:t==='select'||t==='eraser'});
  });

  if(t==='laser'){
    activateLaser();
  } else {
    deactivateLaser();
  }

  if(typeof updateContextualToolbar === 'function') updateContextualToolbar();
}

/* ── Drawing Shapes & Panning ── */
canvas.on('mouse:down', o=>{
  if(currentTool==='pan' || (o.e && (o.e.button===1 || o.e.button===2 || o.e.altKey || window.isSpacePanKeyHeld))){
    isBoardPanning = true;
    canvas.isDrawingMode = false;
    panLastX = o.e ? o.e.clientX : 0;
    panLastY = o.e ? o.e.clientY : 0;
    canvas.defaultCursor = 'grabbing';
    return;
  }
  if(currentTool==='laser') return;
  if(currentTool==='eraser'){
    const p = canvas.getPointer(o.e);
    let target = o.target || getEraserTargetAtPointer(o.e, p);
    if(target){
      // 📝 Effacement sur texte : Clic simple = lettre exacte, Double-clic (< 450ms) = mot entier
      if (target.type === 'i-text' || target.type === 'textbox' || target.type === 'text') {
        const txtObj = target;
        const str = txtObj.text || '';
        let charIdx = -1;
        if (typeof txtObj.getSelectionStartFromPointer === 'function' && o.e) {
          try { charIdx = txtObj.getSelectionStartFromPointer(o.e); } catch (e) {}
        }
        if (charIdx < 0) {
          charIdx = str.length > 0 ? (lastEraserCharIdx >= 0 ? Math.min(lastEraserCharIdx, str.length - 1) : 0) : 0;
        }

        const now = Date.now();
        const isDoubleClick = (now - lastEraserClickTime < 450) && (lastEraserTarget === txtObj);
        lastEraserClickTime = now;
        lastEraserTarget = txtObj;
        lastEraserCharIdx = charIdx;

        let newStr = '';
        if (isDoubleClick) {
          // ⚡ Double-clic : effacer le mot entier ciblé
          let start = Math.min(charIdx, Math.max(0, str.length - 1));
          let end = start;
          while (start > 0 && !/\s/.test(str[start - 1])) start--;
          while (end < str.length && !/\s/.test(str[end])) end++;
          while (end < str.length && /\s/.test(str[end])) end++;
          newStr = (str.slice(0, start) + str.slice(end)).trim();
        } else {
          // ⚡ Clic simple : effacer la lettre exacte sous la pointe de la gomme
          const targetIdx = Math.min(charIdx, Math.max(0, str.length - 1));
          newStr = str.slice(0, targetIdx) + str.slice(targetIdx + 1);
        }

        if (newStr.trim().length === 0) {
          canvas.remove(txtObj);
          lastEraserTarget = null;
        } else {
          txtObj.set({ text: newStr });
        }
        canvas.requestRenderAll();
        saveState();
        if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function'){
          debouncedPushLiveSync();
        }
        return;
      }

      canvas.remove(target);
      canvas.requestRenderAll();
      saveState();
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function'){
        debouncedPushLiveSync();
      }
    }
    return;
  }
  if(currentTool==='text'){
    const p=canvas.getPointer(o.e);
    const chosenSize = (fsize && fsize.value) ? +fsize.value : 28;
    const chosenColor = (cpicker && cpicker.value) ? cpicker.value : '#1e293b';
    const txt=new fabric.IText('Texte',{left:p.x,top:p.y,fontFamily:'Inter',fill:chosenColor,fontSize:chosenSize});
    canvas.add(txt); canvas.setActiveObject(txt); txt.enterEditing(); txt.selectAll();
    setTool('select');
    document.querySelectorAll('#toolbar-draw .tb').forEach(b=>b.classList.remove('active'));
    document.querySelector('[data-tool="select"]').classList.add('active');
    saveState(); return;
  }
  if(['select','draw'].includes(currentTool)) return;

  isDrawingShape=true;
  const p=canvas.getPointer(o.e); origX=p.x; origY=p.y;
  const sc=(cpicker && cpicker.value)?cpicker.value:'#1e293b', sw=(lwidth && lwidth.value)?+lwidth.value:4;

  if(currentTool==='rect'){
    activeShape=new fabric.Rect({left:origX,top:origY,originX:'left',originY:'top',width:0,height:0,fill:'transparent',stroke:sc,strokeWidth:sw});
  } else if(currentTool==='circle'){
    activeShape=new fabric.Ellipse({left:origX,top:origY,originX:'left',originY:'top',rx:0,ry:0,fill:'transparent',stroke:sc,strokeWidth:sw});
  } else if(currentTool==='triangle'){
    activeShape=new fabric.Triangle({left:origX,top:origY,originX:'left',originY:'top',width:0,height:0,fill:'transparent',stroke:sc,strokeWidth:sw});
  } else if(['line','arrow','vector'].includes(currentTool)){
    activeShape=new fabric.Line([origX,origY,origX,origY],{stroke:sc,strokeWidth:sw,originX:'center',originY:'center'});
  }
  if(activeShape) {
    activeShape.isInteractivelyDrawing = true;
    canvas.add(activeShape);
  }
});

canvas.on('mouse:move', o=>{
  if(isBoardPanning && o.e){
    const vpt = canvas.viewportTransform;
    vpt[4] += (o.e.clientX - panLastX);
    vpt[5] += (o.e.clientY - panLastY);
    panLastX = o.e.clientX;
    panLastY = o.e.clientY;
    canvas.requestRenderAll();
    return;
  }
  // ⚡ Effacement fluide par glissement continu (Drag-Erase)
  if(currentTool==='eraser' && o.e && (o.e.buttons === 1)){
    const p = canvas.getPointer(o.e);
    const target = o.target || getEraserTargetAtPointer(o.e, p);
    if(target){
      // 🛡️ Protection : ne jamais effacer accidentellement les blocs de texte ou images en glissant la gomme
      if(target.type === 'i-text' || target.type === 'textbox' || target.type === 'text' || target.type === 'image') {
        return;
      }
      canvas.remove(target);
      canvas.requestRenderAll();
      saveState();
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function'){
        debouncedPushLiveSync();
      }
    }
    return;
  }
  if(!isDrawingShape) return;
  const p=canvas.getPointer(o.e);
  if(currentTool==='rect'||currentTool==='triangle'){
    activeShape.set({left:Math.min(origX,p.x),top:Math.min(origY,p.y),width:Math.abs(origX-p.x),height:Math.abs(origY-p.y)});
  } else if(currentTool==='circle'){
    const rx=Math.abs(origX-p.x)/2, ry=Math.abs(origY-p.y)/2;
    activeShape.set({rx,ry,left:Math.min(origX,p.x),top:Math.min(origY,p.y)});
  } else if(['line','arrow','vector'].includes(currentTool)){
    activeShape.set({x2:p.x,y2:p.y});
  }
  canvas.renderAll();
});

canvas.on('mouse:up', o=>{
  if(isBoardPanning){
    canvas.setViewportTransform(canvas.viewportTransform);
    if(currentTool === 'draw' && !window.isSpacePanKeyHeld) canvas.isDrawingMode = true;
    canvas.defaultCursor = currentTool==='pan'?'grab':(currentTool==='eraser'?ERASER_CURSOR_DATA:((!['select','draw','laser'].includes(currentTool))?'crosshair':'default'));
    if(currentTool==='eraser' && canvas.upperCanvasEl) canvas.upperCanvasEl.style.cursor = ERASER_CURSOR_DATA;
    if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function'){
      debouncedPushLiveSync();
    }
    return;
  }
  if(!isDrawingShape) return; isDrawingShape=false;
  if((currentTool==='arrow'||currentTool==='vector') && activeShape){
    const p=canvas.getPointer(o.e), sw=(lwidth && lwidth.value)?+lwidth.value:4, sc=(cpicker && cpicker.value)?cpicker.value:'#1e293b';
    const ang=Math.atan2(p.y-origY,p.x-origX)*180/Math.PI;
    const tri=new fabric.Triangle({left:p.x,top:p.y,originX:'center',originY:'center',
      angle:ang+90,width:Math.max(12,sw*5),height:Math.max(14,sw*5),fill:sc,selectable:false});
    const grp=new fabric.Group([activeShape,tri],{selectable:true});
    grp.isPhysicsVector=true;
    canvas.remove(activeShape);
    canvas.add(grp);
    canvas.setActiveObject(grp);

    if(currentTool==='vector'){
      lastDrawnVectorGroup = grp;
      const clientX = o.e ? (o.e.clientX || (p.x + 20)) : (p.x + 20);
      const clientY = o.e ? (o.e.clientY || p.y) : p.y;
      openVectorPicker(clientX, clientY);
    }
  } else if (activeShape) {
    delete activeShape.isInteractivelyDrawing;
    const isTiny = (
      (activeShape.width !== undefined && activeShape.width < 3 && activeShape.height < 3) ||
      (activeShape.rx !== undefined && activeShape.rx < 2 && activeShape.ry < 2) ||
      (activeShape.x1 !== undefined && Math.hypot(activeShape.x2 - activeShape.x1, activeShape.y2 - activeShape.y1) < 3)
    );
    if (isTiny) {
      canvas.remove(activeShape);
    } else {
      if(!activeShape.id) activeShape.id = 'o-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      activeShape.uid = activeShape.id;
      activeShape.setCoords();
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive){
        pushLiveVectorDelta({
          action: 'add',
          object: activeShape.toObject(['id', 'uid', 'formulaTex', 'selectable', 'evented']),
          boardWidth: canvas.width,
          boardHeight: canvas.height
        });
        debouncedPushLiveSync();
      }
    }
  }
  if(activeShape && typeof activeShape.setCoords === 'function'){
    activeShape.setCoords();
  }
  activeShape=null; saveState();
});

/* ── Background ── */
function changeBg(type, btn){
  const b = document.getElementById('board-body');
  if(b){
    b.className = '';
    if(type) b.classList.add('bg-' + type);
  }
  const icon = document.getElementById('bgDropdownIcon');
  let iconClass = 'fas fa-table-cells text-primary';
  if(type === 'phys') iconClass = 'fas fa-border-all text-primary';
  else if(type === 'grid') iconClass = 'fas fa-table-cells text-primary';
  else if(type === 'lines') iconClass = 'fas fa-align-justify text-primary';
  else if(type === 'dots') iconClass = 'fas fa-braille text-primary';
  else if(!type) iconClass = 'far fa-file text-primary';
  if(icon) icon.className = iconClass;

  document.querySelectorAll('.seg-btn, .bg-pattern-tile').forEach(el => {
    el.classList.remove('active');
    const chk = el.querySelector('.check-indicator');
    if(chk) chk.classList.add('d-none');
  });
  if(btn){
    btn.classList.add('active');
    const chk = btn.querySelector('.check-indicator');
    if(chk) chk.classList.remove('d-none');
  }
}


/* ── Axes Coordinate System ── */
function addAxisSystem(){
  const cx=window.innerWidth/2, cy=window.innerHeight/2, len=250;
  const sc=(cpicker && cpicker.value)?cpicker.value:'#1e293b', sw=(lwidth && lwidth.value)?+lwidth.value:4;
  const arr=[];

  // X axis
  arr.push(new fabric.Line([cx-len,cy,cx+len,cy],{stroke:sc,strokeWidth:sw}));
  arr.push(new fabric.Triangle({left:cx+len,top:cy,originX:'center',originY:'center',angle:90,width:10,height:12,fill:sc}));
  const xLbl=new fabric.IText('x',{left:cx+len+10,top:cy-12,fontFamily:'Inter',fontSize:18,fill:sc,fontStyle:'italic'});

  // Y axis
  arr.push(new fabric.Line([cx,cy+len,cx,cy-len],{stroke:sc,strokeWidth:sw}));
  arr.push(new fabric.Triangle({left:cx,top:cy-len,originX:'center',originY:'center',angle:0,width:10,height:12,fill:sc}));
  const yLbl=new fabric.IText('y',{left:cx+8,top:cy-len-20,fontFamily:'Inter',fontSize:18,fill:sc,fontStyle:'italic'});

  // Origin
  const ori=new fabric.IText('O',{left:cx-18,top:cy+5,fontFamily:'Inter',fontSize:16,fill:sc,fontStyle:'italic'});

  // Tick marks (every 50px)
  for(let i=1;i<=4;i++){
    arr.push(new fabric.Line([cx+i*50,cy-5,cx+i*50,cy+5],{stroke:sc,strokeWidth:1}));
    arr.push(new fabric.Line([cx-i*50,cy-5,cx-i*50,cy+5],{stroke:sc,strokeWidth:1}));
    arr.push(new fabric.Line([cx-5,cy-i*50,cx+5,cy-i*50],{stroke:sc,strokeWidth:1}));
    arr.push(new fabric.Line([cx-5,cy+i*50,cx+5,cy+i*50],{stroke:sc,strokeWidth:1}));
  }

  const group=new fabric.Group([...arr,xLbl,yLbl,ori],{selectable:true});
  canvas.add(group); saveState();
}

/* ── Ruler / Repère gradué ── */
function addGrid(){
  const step=40, cols=10, rows=6;
  const startX=window.innerWidth/2-cols*step/2, startY=window.innerHeight/2-rows*step/2;
  const lines=[];
  const sc=(cpicker && cpicker.value)?cpicker.value:'#1e293b';
  for(let c=0;c<=cols;c++) lines.push(new fabric.Line([startX+c*step,startY,startX+c*step,startY+rows*step],{stroke:sc,strokeWidth:.8,opacity:.5}));
  for(let r=0;r<=rows;r++) lines.push(new fabric.Line([startX,startY+r*step,startX+cols*step,startY+r*step],{stroke:sc,strokeWidth:.8,opacity:.5}));
  // Border
  lines.push(new fabric.Rect({left:startX,top:startY,width:cols*step,height:rows*step,fill:'transparent',stroke:sc,strokeWidth:1.5}));
  canvas.add(new fabric.Group(lines,{selectable:true})); saveState();
}

/* ── Dark Mode ── */
function toggleDark(){
  const body=document.getElementById('board-body');
  if(!body) return;
  const isDark=body.dataset.theme==='dark';
  const newTheme=isDark?'light':'dark';
  if(!['light','dark'].includes(newTheme)) return;
  body.dataset.theme=newTheme;
  body.setAttribute('data-bs-theme', newTheme);
  document.documentElement.setAttribute('data-theme', newTheme);
  const darkBtn = document.getElementById('darkToggle');
  if(darkBtn){
    const icon = darkBtn.querySelector('i');
    if(icon){
      icon.className = isDark ? 'fas fa-moon' : 'fas fa-sun';
    } else {
      darkBtn.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    }
  }
}

/* ── Toggle / Fold Top Toolbar ── */
function toggleToolbarTopFold(){
  const bar = document.getElementById('toolbar-top');
  const expandBtn = document.getElementById('btnExpandToolbarTop');
  if(!bar) return;
  const isFolded = bar.classList.toggle('folded');
  if(expandBtn){
    if(isFolded){
      expandBtn.classList.remove('d-none');
    } else {
      expandBtn.classList.add('d-none');
    }
  }
}

/* ── Undo/Redo ── */
let stateStack=[], stateIdx=-1, processing=false;
let saveStateDebounceTimer = null;

function executeSaveState(){
  if(processing) return;
  stateStack = stateStack.slice(0, stateIdx + 1);
  stateStack.push(JSON.stringify(canvas));
  // ⚡ PERF-FIX: Limiter le stack à 40 états pour éviter la saturation mémoire en production
  if(stateStack.length > 40){
    stateStack.shift();
  } else {
    stateIdx++;
  }
}

function saveState(immediate = true){
  if(processing) return;
  if(immediate){
    if(saveStateDebounceTimer) { clearTimeout(saveStateDebounceTimer); saveStateDebounceTimer = null; }
    executeSaveState();
  } else {
    // Différé pour le stylet : attend que l'enseignant fasse une pause pour sérialiser
    if(saveStateDebounceTimer) clearTimeout(saveStateDebounceTimer);
    saveStateDebounceTimer = setTimeout(() => {
      saveStateDebounceTimer = null;
      executeSaveState();
    }, 350);
  }
}

canvas.on('object:modified', () => saveState(true));
canvas.on('path:created', () => saveState(false));
function undo(){
  if(stateIdx>0){
    processing=true;
    stateIdx--;
    canvas.loadFromJSON(stateStack[stateIdx],()=>{
      if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
      canvas.renderAll();
      processing=false;
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
    });
  } else if(stateIdx===0){
    if(canvas.backgroundImage && stateStack[0] && String(stateStack[0]).includes('"backgroundImage"')){
      showToast('وصلت إلى الحالة الأصلية للشريحة');
      return;
    }
    processing=true;
    stateIdx=-1;
    canvas.clear();
    processing=false;
    if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
  }
}
function redo(){
  if(stateIdx<stateStack.length-1){
    processing=true;
    stateIdx++;
    canvas.loadFromJSON(stateStack[stateIdx],()=>{
      if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
      canvas.renderAll();
      processing=false;
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
    });
  }
}

/* ══════════════════════════════════════════════════════════
   CONFIRMATION MODAL ENGINE (APPLE / LINEAR GRADE)
   ══════════════════════════════════════════════════════════ */
let pendingConfirmCallback = null;

function showConfirmModal(options){
  const overlay = document.getElementById('confirmOverlay');
  if(!overlay) return;

  const titleEl = document.getElementById('confirmTitle');
  const subtitleEl = document.getElementById('confirmSubtitle');
  const descEl = document.getElementById('confirmDesc');
  const iconEl = document.getElementById('confirmIcon');
  const iconBox = document.getElementById('confirmIconBox');
  const actionBtn = document.getElementById('confirmActionBtn');

  if(titleEl) titleEl.textContent = options.title || 'مسح محتوى اللوحة بالكامل ؟';
  if(subtitleEl) subtitleEl.textContent = options.subtitle || 'Tout effacer le tableau ?';
  if(descEl) descEl.textContent = options.desc || '';

  if(iconEl && options.icon) iconEl.className = options.icon;
  if(iconBox && actionBtn){
    if(options.type === 'warn'){
      iconBox.className = 'confirm-icon-box warn';
      actionBtn.className = 'btn-confirm-action warn';
    } else {
      iconBox.className = 'confirm-icon-box danger';
      actionBtn.className = 'btn-confirm-action danger';
    }

    actionBtn.innerHTML = `
      <i class="${options.icon || 'fas fa-trash-can'} me-1"></i>
      <span>${options.btnTextAr || 'مسح اللوحة'}</span>
      <span class="btn-sub">${options.btnTextFr || 'Effacer'}</span>
    `;
  }

  pendingConfirmCallback = options.onConfirm || null;
  overlay.classList.add('show');
}

function closeConfirmModal(){
  const overlay = document.getElementById('confirmOverlay');
  if(overlay) overlay.classList.remove('show');
  pendingConfirmCallback = null;
}

function executeConfirmAction(){
  if(typeof pendingConfirmCallback === 'function'){
    const cb = pendingConfirmCallback;
    pendingConfirmCallback = null;
    closeConfirmModal();
    cb();
  } else {
    closeConfirmModal();
  }
}

function clearBoard(){
  const hasBgSlide = !!canvas.backgroundImage;
  const hasObjects = canvas.getObjects().length > 0;
  showConfirmModal({
    title: hasBgSlide && hasObjects ? 'مسح الكتابات والرسومات على هذه الشريحة ؟' : 'مسح محتوى اللوحة بالكامل ؟',
    subtitle: hasBgSlide && hasObjects ? 'Effacer uniquement vos annotations sur cette diapo ?' : 'Tout effacer le tableau ?',
    desc: hasBgSlide && hasObjects
      ? 'سيتم مسح الرسومات والمعادلات المضافة فقط مع الحفاظ على شريحة العرض الأصلية. (اضغط مسح مرة أخرى إذا أردت إزالة الشريحة نفسها).'
      : 'سيتم مسح جميع الرسومات، المعادلات والنصوص الموجودة على هذه الصفحة بشكل نهائي. يمكنك التراجع بعد المسح عبر (Ctrl+Z).',
    icon: 'fas fa-trash-can',
    type: 'danger',
    btnTextAr: hasBgSlide && hasObjects ? 'مسح الكتابات' : 'مسح اللوحة',
    btnTextFr: 'Effacer',
    onConfirm: () => {
      if(canvas.backgroundImage && canvas.getObjects().length > 0){
        canvas.getObjects().slice().forEach(obj => canvas.remove(obj));
        canvas.renderAll();
      } else {
        canvas.clear();
      }
      saveState();
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
      showToast('✓ تم مسح محتوى اللوحة');
    }
  });
}

function exportBoard(){
  const orig=canvas.backgroundColor; canvas.backgroundColor='#ffffff';
  const link=document.createElement('a'); link.download='Tableau_Minassati.png';
  link.href=canvas.toDataURL({format:'png',quality:1,multiplier:2});
  document.body.appendChild(link); link.click(); document.body.removeChild(link);
  canvas.backgroundColor=orig;
}

/* ══════════════════════════════════════════════════════════
   MATH & EQUATION ENGINE (BAC Expert & Smart Assistant)
   ══════════════════════════════════════════════════════════ */
const latexInput = document.getElementById('latexInput');
const mathPreview = document.getElementById('mathPreview');
const mathOverlay = document.getElementById('mathOverlay');

let mathChosenColor = ''; // '' = couleur courante du stylo / thème
let mathChosenSize = 24;  // 18, 24, 32, 42
let mathPalettesInitialized = false;

// ── BANQUE DE DONNÉES PÉDAGOGIQUES DU BAC MATHÉMATIQUES ALGÉRIEN ───────────
const BAC_TEMPLATES = [
  // Analyse & Fonctions
  { title: '📈 تعريف العدد المشتق', tex: "f'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}" },
  { title: '📈 معادلة مماس المنحنى', tex: "y = f'(x_0)(x - x_0) + f(x_0)" },
  { title: '📈 نهاية شهيرة للأسية في 0', tex: "\\lim_{x \\to 0} \\frac{e^x - 1}{x} = 1" },
  { title: '📈 تزايد مقارن للأسية في +∞', tex: "\\lim_{x \\to +\\infty} \\frac{e^x}{x} = +\\infty" },
  { title: '📈 نهاية شهيرة للوغاريتم في 0', tex: "\\lim_{x \\to 0} \\frac{\\ln(1 + x)}{x} = 1" },
  { title: '📈 تزايد مقارن للوغاريتم في +∞', tex: "\\lim_{x \\to +\\infty} \\frac{\\ln(x)}{x} = 0" },
  { title: '📈 إثبات مركز التناظر', tex: "f(2a - x) + f(x) = 2b" },
  { title: '📈 إثبات محور التناظر', tex: "f(2a - x) = f(x)" },
  { title: '📈 مبرهنة القيم المتوسطة', tex: "f(a) \\cdot f(b) < 0 \\implies \\exists c \\in ]a,b[, f(c) = 0" },

  // Intégrales & Primitives
  { title: '∫ تكامل بالتجزئة', tex: "\\int_a^b u(x)v'(x)dx = [u(x)v(x)]_a^b - \\int_a^b u'(x)v(x)dx" },
  { title: '∫ مساحة الحيز بين منحنيين', tex: "\\mathcal{A} = \\int_a^b |f(x) - g(x)| dx" },
  { title: '∫ الدالة الأصلية لـ u\'/u', tex: "\\int \\frac{u'(x)}{u(x)} dx = \\ln|u(x)| + C" },
  { title: '∫ الدالة الأصلية لـ u\'·e^u', tex: "\\int u'(x) e^{u(x)} dx = e^{u(x)} + C" },

  // Suites numériques
  { title: '🪜 الحد العام لمتتالية حسابية', tex: "u_n = u_p + (n - p)r" },
  { title: '🪜 مجموع حدود متتالية حسابية', tex: "S_n = \\frac{n - p + 1}{2}(u_p + u_n)" },
  { title: '🪜 الحد العام لمتتالية هندسية', tex: "u_n = u_p \\cdot q^{n - p}" },
  { title: '🪜 مجموع حدود متتالية هندسية', tex: "S_n = u_p \\frac{1 - q^{n - p + 1}}{1 - q}" },
  { title: '🪜 البرهان بالتراجع', tex: "P(n_0) \\land [P(k) \\implies P(k+1)] \\implies \\forall n \\ge n_0, P(n)" },

  // Nombres complexes & Géométrie
  { title: '💎 الشكل المثلثي والآسي لمركب', tex: "z = r(\\cos\\theta + i\\sin\\theta) = r e^{i\\theta}" },
  { title: '💎 دستور دو موافر للأعداد المركبة', tex: "(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)" },
  { title: '💎 العبارة المركبة للانسحاب', tex: "z' = z + b" },
  { title: '💎 العبارة المركبة للتحاكي', tex: "z' - \\omega = k(z - \\omega)" },
  { title: '💎 العبارة المركبة للدوران', tex: "z' - \\omega = e^{i\\theta}(z - \\omega)" },
  { title: '💎 زاوية ونسبة لشعاعين', tex: "\\arg\\left(\\frac{z_C - z_A}{z_B - z_A}\\right) = (\\vec{AB}, \\vec{AC})" },

  // Espace & Probabilités
  { title: '📐 معادلة مستو في الفضاء', tex: "ax + by + cz + d = 0 \\quad (\\vec{n}(a,b,c))" },
  { title: '📐 مسافة نقطة عن مستو', tex: "d(A, (P)) = \\frac{|ax_A + by_A + cz_A + d|}{\\sqrt{a^2 + b^2 + c^2}}" },
  { title: '🎲 حساب التوفيقة C_n^k', tex: "C_n^k = \\frac{n!}{k!(n-k)!}" },
  { title: '🎲 الاحتمال الشرطي P_B(A)', tex: "P_B(A) = \\frac{P(A \\cap B)}{P(B)}" },
  { title: '🎲 قانون الاحتمال الكلي', tex: "P(B) = P(A)P_A(B) + P(\\bar{A})P_{\\bar{A}}(B)" },
  { title: '🎲 قانون ثنائي الحد B(n, p)', tex: "P(X = k) = C_n^k p^k (1 - p)^{n - k}" }
];

const STRUCT_SNIPPETS = [
  { tex: '\\frac{a}{b}', snip: '\\frac{a}{b}' },
  { tex: '\\dfrac{a}{b}', snip: '\\dfrac{a}{b}' },
  { tex: '\\frac{dx}{dt}', snip: '\\frac{dx}{dt}' },
  { tex: '\\frac{d^2x}{dt^2}', snip: '\\frac{d^2x}{dt^2}' },
  { tex: '\\sqrt{x}', snip: '\\sqrt{x}' },
  { tex: '\\sqrt[n]{x}', snip: '\\sqrt[n]{x}' },
  { tex: 'x^2', snip: 'x^{2}' },
  { tex: 'x_0', snip: 'x_{0}' },
  { tex: 'x_0^2', snip: 'x_{0}^{2}' },
  { tex: '\\vec{F}', snip: '\\vec{F}' },
  { tex: '\\vec{v}', snip: '\\vec{v}' },
  { tex: '\\vec{a}', snip: '\\vec{a}' },
  { tex: '\\vec{i}', snip: '\\vec{i}' },
  { tex: '\\vec{j}', snip: '\\vec{j}' },
  { tex: '\\|\\vec{F}\\|', snip: '\\|\\vec{F}\\|' },
  { tex: '|x|', snip: '|x|' },
  { tex: '\\left( x \\right)', snip: '\\left( x \\right)' },
  { tex: '\\left[ x \\right]', snip: '\\left[ x \\right]' },
  { tex: '\\left\\{ x \\right\\}', snip: '\\left\\{ x \\right\\}' },
  { tex: '\\sum_{i=1}^n', snip: '\\sum_{i=1}^{n}' },
  { tex: '\\int_a^b', snip: '\\int_{a}^{b} f(x)\\,dx' },
  { tex: '\\int f(x)', snip: '\\int f(x)\\,dx' },
  { tex: '\\lim_{t \\to 0}', snip: '\\lim_{t \\to 0}' },
  { tex: '\\lim_{t \\to \\infty}', snip: '\\lim_{t \\to \\infty}' }
];

const GREEK_SNIPPETS = [
  { tex: '\\Delta', snip: '\\Delta ' },
  { tex: '\\delta', snip: '\\delta ' },
  { tex: '\\tau', snip: '\\tau ' },
  { tex: '\\lambda', snip: '\\lambda ' },
  { tex: '\\omega', snip: '\\omega ' },
  { tex: '\\Omega', snip: '\\Omega ' },
  { tex: '\\theta', snip: '\\theta ' },
  { tex: '\\alpha', snip: '\\alpha ' },
  { tex: '\\beta', snip: '\\beta ' },
  { tex: '\\gamma', snip: '\\gamma ' },
  { tex: '\\pi', snip: '\\pi ' },
  { tex: '\\rho', snip: '\\rho ' },
  { tex: '\\sigma', snip: '\\sigma ' },
  { tex: '\\mu', snip: '\\mu ' },
  { tex: '\\phi', snip: '\\phi ' },
  { tex: '\\eta', snip: '\\eta ' },
  { tex: '\\nu', snip: '\\nu ' },
  { tex: '\\cdot', snip: '\\cdot ' },
  { tex: '\\times 10^n', snip: '\\times 10^{n}' },
  { tex: '\\pm', snip: '\\pm ' },
  { tex: '\\approx', snip: '\\approx ' },
  { tex: '\\neq', snip: '\\neq ' },
  { tex: '\\le', snip: '\\le ' },
  { tex: '\\ge', snip: '\\ge ' },
  { tex: '\\infty', snip: '\\infty ' },
  { tex: '\\perp', snip: '\\perp ' },
  { tex: '\\parallel', snip: '\\parallel ' },
  { tex: '^{\\circ}', snip: '^{\\circ}' }
];

const CHEM_SNIPPETS = [
  { tex: '\\mathbb{R}', snip: '\\mathbb{R}' },
  { tex: '\\mathbb{C}', snip: '\\mathbb{C}' },
  { tex: '\\mathbb{N}', snip: '\\mathbb{N}' },
  { tex: '\\mathbb{Z}', snip: '\\mathbb{Z}' },
  { tex: '\\mathbb{Q}', snip: '\\mathbb{Q}' },
  { tex: '\\in', snip: '\\in ' },
  { tex: '\\notin', snip: '\\notin ' },
  { tex: '\\subset', snip: '\\subset ' },
  { tex: '\\cup', snip: '\\cup ' },
  { tex: '\\cap', snip: '\\cap ' },
  { tex: '\\forall', snip: '\\forall ' },
  { tex: '\\exists', snip: '\\exists ' },
  { tex: '\\overline{z}', snip: '\\overline{z}' },
  { tex: '|z|', snip: '|z|' },
  { tex: '\\arg(z)', snip: '\\arg(z)' },
  { tex: 'e^{i\\theta}', snip: 'e^{i\\theta}' },
  { tex: '\\vec{u} \\cdot \\vec{v}', snip: '\\vec{u} \\cdot \\vec{v}' },
  { tex: '\\|\\vec{u}\\|', snip: '\\|\\vec{u}\\|' },
  { tex: '\\sum_{k=0}^n', snip: '\\sum_{k=0}^n ' },
  { tex: '\\lim_{x \\to x_0}', snip: '\\lim_{x \\to x_0} ' },
  { tex: '\\int_a^b', snip: '\\int_a^b ' },
  { tex: 'C_n^k', snip: 'C_n^k' },
  { tex: 'A_n^k', snip: 'A_n^k' }
];

function initMathPalettes(){
  if(mathPalettesInitialized) return;
  mathPalettesInitialized = true;

  // 1. Templates BAC
  const tmplGrid = document.getElementById('bacTemplatesGrid');
  if(tmplGrid){
    let h = '';
    BAC_TEMPLATES.forEach(t => {
      let rendered = t.tex;
      if(window.katex){
        try { rendered = katex.renderToString(t.tex, { throwOnError: false }); } catch(e){}
      }
      h += `
        <button type="button" class="template-btn" onclick="insertTemplateFormula('${t.tex.replace(/\\/g, '\\\\')}')">
          <div class="tmpl-title">${t.title}</div>
          <div class="tmpl-math">${rendered}</div>
        </button>
      `;
    });
    tmplGrid.innerHTML = h;
  }

  // 2. Structures & Fractions
  const sPalette = document.getElementById('structPalette');
  if(sPalette){
    let h = '';
    STRUCT_SNIPPETS.forEach(s => {
      let rendered = s.tex;
      if(window.katex){
        try { rendered = katex.renderToString(s.tex, { throwOnError: false }); } catch(e){}
      }
      h += `<button type="button" class="sym-btn" onclick="insertSnippet('${s.snip.replace(/\\/g, '\\\\')}')" title="${s.tex}">${rendered}</button>`;
    });
    sPalette.innerHTML = h;
  }

  // 3. Greek & Symboles
  const gPalette = document.getElementById('greekPalette');
  if(gPalette){
    let h = '';
    GREEK_SNIPPETS.forEach(g => {
      let rendered = g.tex;
      if(window.katex){
        try { rendered = katex.renderToString(g.tex, { throwOnError: false }); } catch(e){}
      }
      h += `<button type="button" class="sym-btn" onclick="insertSnippet('${g.snip.replace(/\\/g, '\\\\')}')" title="${g.tex}">${rendered}</button>`;
    });
    gPalette.innerHTML = h;
  }

  // 4. Chimie & Nucléaire
  const cPalette = document.getElementById('chemPalette');
  if(cPalette){
    let h = '';
    CHEM_SNIPPETS.forEach(c => {
      let rendered = c.tex;
      if(window.katex){
        try { rendered = katex.renderToString(c.tex, { throwOnError: false }); } catch(e){}
      }
      h += `<button type="button" class="sym-btn" onclick="insertSnippet('${c.snip.replace(/\\/g, '\\\\')}')" title="${c.tex}">${rendered}</button>`;
    });
    cPalette.innerHTML = h;
  }

  renderSavedFormulas();
}

function switchMathTab(tabId){
  document.querySelectorAll('#mathCategoryChips .math-chip-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('#mathTabPanels .math-tab-panel').forEach(p => {
    p.style.display = (p.id === 'panel-' + tabId) ? 'block' : 'none';
  });
  if(tabId === 'tab-custom'){
    renderSavedFormulas();
  }
}

function insertTemplateFormula(tex){
  latexInput.value = tex;
  latexInput.focus();
  updateMathPreview();
  showToast('✓ تم إدراج القالب النموذجي بنجاح');
}

function openMathModal(defaultLatex=''){
  if(!mathOverlay) return;
  mathOverlay.classList.add('show');
  initMathPalettes();

  if(defaultLatex){
    latexInput.value = defaultLatex;
  }
  updateMathPreview();
  setTimeout(() => latexInput.focus(), 100);
}

function closeMathModal(){
  if(mathOverlay) mathOverlay.classList.remove('show');
}

function insertSnippet(snippet){
  const start = latexInput.selectionStart || 0;
  const end = latexInput.selectionEnd || 0;
  const val = latexInput.value;
  latexInput.value = val.substring(0, start) + snippet + val.substring(end);
  latexInput.focus();
  const newPos = start + snippet.length;
  latexInput.setSelectionRange(newPos, newPos);
  updateMathPreview();
}

function wrapLatexSelection(prefix, suffix){
  const start = latexInput.selectionStart || 0;
  const end = latexInput.selectionEnd || 0;
  const val = latexInput.value;
  const selected = val.substring(start, end) || ' ';
  const replacement = prefix + selected + suffix;
  latexInput.value = val.substring(0, start) + replacement + val.substring(end);
  latexInput.focus();
  const newPos = start + replacement.length;
  latexInput.setSelectionRange(newPos, newPos);
  updateMathPreview();
}

// ── ANALYSEUR ET ASSISTANT SYNTAXIQUE INTELLIGENT ───────────
function analyzeLatexSyntax(tex){
  if(!tex || !tex.trim()) return { valid: true, msg: 'اكتب أو اختر صيغة رياضية أعلاه', type: 'valid' };

  // 1. Détection des accolades non fermées
  const openBraces = (tex.match(/{/g) || []).length;
  const closeBraces = (tex.match(/}/g) || []).length;
  if(openBraces > closeBraces){
    return {
      valid: false,
      type: 'warning',
      msg: `⚠️ يوجد ${openBraces - closeBraces} معقوفة غير مغلقة { } في المعادلة`,
      fixable: true
    };
  }
  if(closeBraces > openBraces){
    return {
      valid: false,
      type: 'warning',
      msg: `⚠️ يوجد ${closeBraces - openBraces} معقوفة إغلاق زائدة } في المعادلة`,
      fixable: true
    };
  }

  // 2. Mots-clés sans backslash (ex: frac, sqrt, vec, Delta, etc.)
  const keywords = [
    'dfrac', 'frac', 'sqrt', 'vec', 'Delta', 'tau', 'lambda', 'alpha', 'beta',
    'gamma', 'omega', 'theta', 'sigma', 'rho', 'pi', 'sum', 'int', 'lim',
    'times', 'cdot', 'infty', 'rightleftharpoons', 'rightarrow'
  ];
  const missing = [];
  keywords.forEach(kw => {
    const re = new RegExp(`(?<!\\\\)\\b${kw}\\b`, 'g');
    if(re.test(tex)) missing.push(kw);
  });
  if(missing.length > 0){
    return {
      valid: false,
      type: 'warning',
      msg: `💡 الأوامر التالية تنقصها شرطة مائلة \\ : (${missing.join(', ')})`,
      fixable: true
    };
  }

  // 3. Test de validation KaTeX
  if(window.katex){
    try {
      katex.renderToString(tex, { throwOnError: true });
    } catch(err){
      const cleanMsg = err.message.replace('KaTeX parse error: ', '');
      return {
        valid: false,
        type: 'error',
        msg: `❌ خطأ في التركيب الرياضي: ${cleanMsg}`,
        fixable: true
      };
    }
  }

  return {
    valid: true,
    type: 'valid',
    msg: '✓ الصيغة الرياضية سليمة وجاهزة للإدراج'
  };
}

function autoFixLatex(){
  let val = latexInput.value;
  if(!val) return;

  // 1. Ajouter les backslashes manquants
  const keywords = [
    'dfrac', 'frac', 'sqrt', 'vec', 'Delta', 'tau', 'lambda', 'alpha', 'beta',
    'gamma', 'omega', 'theta', 'sigma', 'rho', 'pi', 'sum', 'int', 'lim',
    'times', 'cdot', 'infty', 'rightleftharpoons', 'rightarrow',
    'cos', 'sin', 'tan', 'ln', 'log'
  ];
  keywords.forEach(kw => {
    const re = new RegExp(`(?<!\\\\)\\b${kw}\\b`, 'g');
    val = val.replace(re, `\\${kw}`);
  });

  // 2. Indices multiples x_max -> x_{max}
  val = val.replace(/([a-zA-Z0-9])_([a-zA-Z]{2,})/g, '$1_{$2}');
  val = val.replace(/([a-zA-Z0-9])\^([a-zA-Z]{2,})/g, '$1^{$2}');

  // 3. Équilibrer les accolades
  const openCount = (val.match(/{/g) || []).length;
  const closeCount = (val.match(/}/g) || []).length;
  if(openCount > closeCount){
    val += '}'.repeat(openCount - closeCount);
  }

  latexInput.value = val;
  updateMathPreview();
  showToast('🪄 تم تصحيح المعادلة وضبط التركيب آلياً');
}

function updateMathPreview(){
  const val = latexInput.value.trim();
  const alertBox = document.getElementById('mathAssistantBox');
  const alertMsg = document.getElementById('mathAssistantMsg');
  const alertIcon = document.getElementById('mathAssistantIcon');
  const alertBtn = document.getElementById('mathAssistantBtn');

  const check = analyzeLatexSyntax(val);

  if(alertBox && alertMsg){
    alertBox.className = `math-assistant-alert ${check.type}`;
    alertMsg.textContent = check.msg;
    if(alertIcon){
      if(check.type === 'valid') alertIcon.className = 'fas fa-check-circle text-success';
      else if(check.type === 'warning') alertIcon.className = 'fas fa-triangle-exclamation text-warning';
      else alertIcon.className = 'fas fa-circle-xmark text-danger';
    }
    if(alertBtn){
      alertBtn.style.display = (check.fixable && !check.valid) ? 'inline-block' : 'none';
    }
  }

  if(!val){
    mathPreview.innerHTML = '<span class="text-muted small">المعاينة اللحظية تظهر هنا...</span>';
    return;
  }

  try {
    if(window.katex){
      const colorStyle = mathChosenColor ? `color:${mathChosenColor};` : '';
      const sizeStyle = `font-size:${mathChosenSize}px;`;
      mathPreview.innerHTML = `<div style="${colorStyle} ${sizeStyle}">${katex.renderToString(val, { displayMode: true, throwOnError: false })}</div>`;
    } else {
      mathPreview.textContent = val;
    }
  } catch(err){
    mathPreview.innerHTML = `<span class="text-danger small">${err.message}</span>`;
  }
}

latexInput.addEventListener('input', updateMathPreview);

// ── COULEUR ET TAILLE DE FORMULE ─────────────────────────────
function setMathFormulaColor(colorHex, el){
  mathChosenColor = colorHex;
  document.querySelectorAll('#mathColorPickers .math-color-dot').forEach(d => d.classList.remove('active'));
  if(el) el.classList.add('active');
  updateMathPreview();
}

function setMathFormulaSize(sizePx, el){
  mathChosenSize = sizePx;
  document.querySelectorAll('#mathSizeGroup button').forEach(b => b.classList.remove('active'));
  if(el) el.classList.add('active');
  updateMathPreview();
}

// ── FORMULES ENREGISTRÉES DE L'ENSEIGNANT ────────────────────
function getSavedFormulas(){
  try {
    const raw = localStorage.getItem('bac_user_saved_formulas');
    if(!raw) return [
      { name: 'معادلة شحن مكثفة RC', tex: 'u_C(t) = E(1 - e^{-t/\\tau})' },
      { name: 'القانون الثاني لنيوتن', tex: '\\sum \\vec{F}_{ext} = m \\cdot \\vec{a}' },
      { name: 'التناقص الإشعاعي لنواة مشعة', tex: 'N(t) = N_0 \\cdot e^{-\\lambda t}' },
      { name: 'علاقة الـ pH وهندرسون', tex: 'pH = pK_a + \\log\\left(\\frac{[A^-]}{[AH]}\\right)' }
    ];
    return JSON.parse(raw);
  } catch(e){
    return [];
  }
}

function saveCurrentFormulaPrompt(){
  const val = latexInput.value.trim();
  if(!val){
    showToast('⚠️ يرجى كتابة معادلة أولاً لحفظها');
    return;
  }
  const name = prompt('أدخل عنواناً أو اسماً لهذه المعادلة في مكتبتك:', 'معادلتي المفضلة');
  if(!name) return;
  const list = getSavedFormulas();
  list.unshift({ name, tex: val });
  localStorage.setItem('bac_user_saved_formulas', JSON.stringify(list));
  renderSavedFormulas();
  showToast('⭐ تم حفظ المعادلة في مكتبتك الخاصة بنجاح!');
  switchMathTab('tab-custom');
}

function deleteSavedFormula(idx){
  const list = getSavedFormulas();
  list.splice(idx, 1);
  localStorage.setItem('bac_user_saved_formulas', JSON.stringify(list));
  renderSavedFormulas();
  showToast('✓ تم حذف المعادلة من المفضلة');
}

function renderSavedFormulas(){
  const container = document.getElementById('customFormulasContainer');
  if(!container) return;
  const list = getSavedFormulas();
  if(!list.length){
    container.innerHTML = `
      <div class="text-center p-3 text-muted">
        <i class="fas fa-folder-open mb-2" style="font-size:1.8rem;opacity:0.5;"></i>
        <p class="small mb-1">لا توجد معادلات خاصة محفوظة حالياً.</p>
        <p class="small text-muted mb-0">يمكنك كتابة أي معادلة والضغط على <strong>⭐ حفظ في معادلتي</strong> لتظهر هنا في كل وقت.</p>
      </div>
    `;
    return;
  }

  let h = '';
  list.forEach((item, idx) => {
    let rendered = item.tex;
    if(window.katex){
      try { rendered = katex.renderToString(item.tex, { throwOnError: false }); } catch(e){}
    }
    h += `
      <div class="saved-formula-item">
        <div style="flex:1; cursor:pointer;" onclick="insertTemplateFormula('${item.tex.replace(/\\/g, '\\\\')}')">
          <div class="fw-bold small text-primary mb-1">${item.name}</div>
          <div style="font-size:0.95rem;">${rendered}</div>
        </div>
        <div class="d-flex align-items-center gap-1 ms-2">
          <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" onclick="insertTemplateFormula('${item.tex.replace(/\\/g, '\\\\')}')" title="تحميل في المحرر"><i class="fas fa-pen-to-square"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="deleteSavedFormula(${idx})" title="حذف"><i class="fas fa-trash-can"></i></button>
        </div>
      </div>
    `;
  });
  container.innerHTML = h;
}

/**
 * Insère une formule mathématique rendue en haute résolution vectorielle sur le tableau Fabric.js
 */
function renderLatexToBoard(latex, customColor, targetX, targetY, customSize){
  if(!latex || !latex.trim()) return;
  const color = customColor || mathChosenColor || (cpicker ? cpicker.value : '#1f2937');
  const size = customSize || mathChosenSize || 24;
  const sizeScale = size / 24;

  showToast('📐 جاري إدراج المعادلة الرياضية...');

  function placeOnBoard(fabricObj){
    const center = (canvas.getVpCenter && typeof canvas.getVpCenter === 'function') 
      ? canvas.getVpCenter() 
      : { x: canvas.width / 2, y: canvas.height / 2 };

    const posX = (targetX !== undefined) ? targetX : Math.max(80, center.x - (fabricObj.getScaledWidth() / 2));
    const posY = (targetY !== undefined) ? targetY : Math.max(80, center.y - (fabricObj.getScaledHeight() / 2));

    if (!fabricObj.id) fabricObj.id = 'formula-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    fabricObj.uid = fabricObj.id;

    fabricObj.set({
      left: posX,
      top: posY,
      cornerColor: '#4f46e5',
      cornerStyle: 'circle',
      borderColor: '#4f46e5',
      transparentCorners: false,
      hasRotatingPoint: true,
      objectCaching: false
    });
    fabricObj.set('formulaTex', latex);
    canvas.add(fabricObj);
    canvas.setActiveObject(fabricObj);
    canvas.renderAll();
    saveState();
    showToast('✓ تم إدراج المعادلة بنجاح على السبورة');
  }

  // 1. MathJax 3 SVG Rendering
  if(window.MathJax && MathJax.tex2svg){
    try {
      const node = MathJax.tex2svg(latex, { display: true });
      const svg = node.querySelector('svg');
      if(svg){
        svg.style.color = color;
        svg.setAttribute('color', color);
        svg.setAttribute('fill', color);
        svg.querySelectorAll('path, text, rect').forEach(el => {
          el.setAttribute('fill', color);
          el.setAttribute('stroke', color);
          el.setAttribute('stroke-width', '0');
        });

        const viewBox = svg.viewBox.baseVal;
        const vbW = (viewBox && viewBox.width > 0) ? viewBox.width : 5000;
        const vbH = (viewBox && viewBox.height > 0) ? viewBox.height : 1200;

        const scaleFactor = 0.08 * 2.2 * sizeScale;
        const widthPx = Math.max(80, vbW * scaleFactor);
        const heightPx = Math.max(35, vbH * scaleFactor);

        svg.setAttribute('width', widthPx + 'px');
        svg.setAttribute('height', heightPx + 'px');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

        const svgStr = new XMLSerializer().serializeToString(svg);
        let base64Data = '';
        try {
          base64Data = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStr)));
        } catch(b64Err) {
          base64Data = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgStr);
        }

        const imgEl = new Image();
        imgEl.onload = function(){
          const fImg = new fabric.Image(imgEl, {
            scaleX: 0.5,
            scaleY: 0.5,
            objectCaching: false
          });
          fImg.set('src', base64Data);
          placeOnBoard(fImg);
        };
        imgEl.onerror = function(e){
          fabric.loadSVGFromString(svgStr, (objects, options) => {
            if(objects && objects.length){
              const group = fabric.util.groupSVGElements(objects, options);
              group.scale(1.8 * sizeScale);
              placeOnBoard(group);
            }
          });
        };
        imgEl.src = base64Data;
        return;
      }
    } catch(err){
      console.error('Erreur MathJax tex2svg:', err);
    }
  }

  // 2. Fallback KaTeX SVG ForeignObject
  if(window.katex){
    try {
      const mathHtml = katex.renderToString(latex, { display: true, throwOnError: false });
      const foreignSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="900" height="240">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${size}px; color:${color}; font-family:'KaTeX_Main',serif; display:flex; align-items:center; justify-content:center; height:100%;">
              ${mathHtml}
            </div>
          </foreignObject>
        </svg>
      `;
      let base64Data = '';
      try {
        base64Data = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(foreignSvg)));
      } catch(b64Err) {
        base64Data = 'data:image/svg+xml;utf8,' + encodeURIComponent(foreignSvg);
      }
      const imgEl = new Image();
      imgEl.onload = function(){
        const fImg = new fabric.Image(imgEl, {
          scaleX: 0.5,
          scaleY: 0.5,
          objectCaching: false
        });
        fImg.set('src', base64Data);
        placeOnBoard(fImg);
      };
      imgEl.onerror = function(){
        const txt = new fabric.IText(latex, { left: 300, top: 200, fontFamily: 'Fira Code', fill: color, fontSize: size });
        placeOnBoard(txt);
      };
      imgEl.src = base64Data;
      return;
    } catch(err){
      console.error('Erreur KaTeX fallback:', err);
    }
  }

  // 3. Fallback texte
  const txt = new fabric.IText(latex, { left: 300, top: 200, fontFamily: 'Fira Code', fill: color, fontSize: size });
  placeOnBoard(txt);
}

function insertFormulaDirectly(tex, name){
  renderLatexToBoard(tex, cpicker ? cpicker.value : '#1f2937');
  showToast('✓ ' + (name || 'Formule') + ' ajoutée au tableau');
}

function addEqToBoard(){
  let val = latexInput.value.trim();
  if(!val){
    showToast('⚠️ يرجى إدخال معادلة أولاً');
    return;
  }

  // Auto-correction discrète des accolades avant insertion
  const openCount = (val.match(/{/g) || []).length;
  const closeCount = (val.match(/}/g) || []).length;
  if(openCount > closeCount){
    val += '}'.repeat(openCount - closeCount);
    latexInput.value = val;
  }

  renderLatexToBoard(val, mathChosenColor, undefined, undefined, mathChosenSize);
  closeMathModal();
  setTool('select');
  document.querySelectorAll('#toolbar-draw .tb').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-tool="select"]')?.classList.add('active');
}

// Double-clic : réservé exclusivement à l'édition d'une formule LaTeX existante en mode sélection.
// Ne JAMAIS ouvrir la bulle LaTeX sur le vide ou en mode gomme/dessin/déplacement.
canvas.on('mouse:dblclick', opt=>{
  if(currentTool === 'eraser' || currentTool === 'draw' || currentTool === 'pan' || currentTool === 'laser') return;
  if(opt.target && opt.target.formulaTex){
    openMathModal(opt.target.formulaTex);
  }
});

/* ══════════════════════════════════════════════════════════
   SIDE PANEL — Tabs
   ══════════════════════════════════════════════════════════ */
function switchSPTab(tab,btn){
  document.querySelectorAll('.sp-tab').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const sp = document.getElementById('side-panel');
  if(sp) sp.setAttribute('data-active-tab', tab);
  ['formulas','constants','myformulas','schemas','converter'].forEach(id=>{
    const el = document.getElementById('sp-'+id);
    if(el) el.style.display=(id===tab)?'block':'none';
  });
  if(tab==='myformulas') renderMyFormulas();
  if(tab==='schemas') renderSchemasGrid();
}

/* ══════════════════════════════════════════════════════════
   FORMULA PANEL — Render & Filter
   ══════════════════════════════════════════════════════════ */
let currentYearFilter='all';

function sendToEditor(tex){
  openMathModal(tex);
  latexInput.value=tex;
  updateMathPreview();
}

function showToast(msg=''){
  const t=document.getElementById('toast');
  t.textContent=msg||'✓ Envoyé vers l\'éditeur';
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

function filterByYear(y, btn){
  currentYearFilter = y;
  if(btn){
    document.querySelectorAll('.chip-btn').forEach(el=>el.classList.remove('active'));
    btn.classList.add('active');
  }
  renderFormulas();
}

function filterFormulas(){
  const q=document.getElementById('formulaSearch').value.toLowerCase();
  renderFormulas(q);
}

function yearBadge(y){
  const cls=y==='1AS'?'y1':y==='2AS'?'y2':'y3';
  return `<span class="year-badge ${cls}">${y}</span>`;
}

function renderFormulas(q=''){
  const container=document.getElementById('formula-list');
  container.innerHTML='';

  const qTrim=q.trim();
  const qLower=qTrim.toLowerCase();

  let data=FORMULAS.filter(f=>{
    const matchYear = (currentYearFilter==='all' || f.year===currentYearFilter);
    if(!matchYear) return false;
    if(!qTrim) return true;
    return (
      (f.nameAr && f.nameAr.includes(qTrim)) ||
      (f.nameFr && f.nameFr.toLowerCase().includes(qLower)) ||
      (f.chapterAr && f.chapterAr.includes(qTrim)) ||
      (f.chapterFr && f.chapterFr.toLowerCase().includes(qLower)) ||
      (f.tex && f.tex.toLowerCase().includes(qLower))
    );
  });

  if(!data.length){
    container.innerHTML='<div class="text-muted small text-center mt-4 p-3 border rounded" dir="rtl"><i class="fas fa-search me-1"></i>لم يتم العثور على أي قانون يطابق بحثك.</div>';
    return;
  }

  // Group by chapter
  const grouped={};
  data.forEach(f=>{
    const key = f.chapterAr || f.chapterFr;
    if(!grouped[key]) grouped[key]=[];
    grouped[key].push(f);
  });

  Object.keys(grouped).forEach(chapterKey=>{
    const first=grouped[chapterKey][0];
    const yearOfChap=first.year;
    const clbl=document.createElement('div');
    clbl.className='chapter-label';
    clbl.innerHTML=`
      <div class="chap-title-box">
        <span class="chap-ar" dir="rtl">${escapeHtml(first.chapterAr)}</span>
        <span class="chap-fr">(${escapeHtml(first.chapterFr)})</span>
      </div>
      ${yearBadge(yearOfChap)}
    `;
    container.appendChild(clbl);

    grouped[chapterKey].forEach(f=>{
      const card=document.createElement('div');
      card.className='formula-card';

      let mathHtml='';
      try {
        if(window.katex){
          mathHtml=katex.renderToString(f.tex,{displayMode:false,throwOnError:false});
        } else {
          mathHtml=escapeHtml(f.tex);
        }
      } catch(err){
        mathHtml=escapeHtml(f.tex);
      }

      card.innerHTML=`
        <div class="fc-info">
          <div class="fc-name-row">
            <span class="fc-name-ar" dir="rtl">${escapeHtml(f.nameAr)}</span>
            <span class="fc-name-fr">${escapeHtml(f.nameFr)}</span>
          </div>
          <div class="fc-math">${mathHtml}</div>
        </div>
        <div class="fc-actions">
          <button type="button" class="fc-btn-add" title="إدراج على اللوحة"><i class="fas fa-plus"></i></button>
          <button type="button" class="fc-btn-edit" title="تعديل في المحرر"><i class="fas fa-pen-to-square"></i></button>
        </div>
      `;

      card.querySelector('.fc-btn-add').onclick=(e)=>{
        e.stopPropagation();
        insertFormulaDirectly(f.tex, f.nameAr);
      };

      card.querySelector('.fc-btn-edit').onclick=(e)=>{
        e.stopPropagation();
        sendToEditor(f.tex);
      };

      card.onclick=()=>{
        insertFormulaDirectly(f.tex, f.nameAr);
      };

      container.appendChild(card);
    });
  });
}

/* ══════════════════════════════════════════════════════════
   CONSTANTS PANEL
   ══════════════════════════════════════════════════════════ */
function renderConstants(){
  const container=document.getElementById('constants-list');
  container.innerHTML='';
  CONSTANTS.forEach(c=>{
    const row=document.createElement('div');
    row.className='const-row';
    let mathVal='';
    try {
      mathVal=window.katex?katex.renderToString(c.tex,{displayMode:false,throwOnError:false}):c.val;
    } catch(e){
      mathVal=c.val;
    }
    row.innerHTML=`
      <span class="const-sym">${c.sym}</span>
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between align-items-baseline mb-1">
          <span class="fw-bold" dir="rtl" style="font-size:.83rem;color:var(--text);">${c.nameAr}</span>
          <span class="text-muted" style="font-size:.69rem;">${c.nameFr}</span>
        </div>
        <div class="const-val">${mathVal}</div>
      </div>
      <button type="button" class="fc-btn-add" title="إدراج على اللوحة"><i class="fas fa-plus"></i></button>
    `;
    row.title='انقر للإدراج على اللوحة';
    row.onclick=()=>{ insertFormulaDirectly(c.tex, c.nameAr); };
    container.appendChild(row);
  });
}

/* ══════════════════════════════════════════════════════════
   UNIT CONVERTER PANEL
   ══════════════════════════════════════════════════════════ */
function renderConverter(){
  const container=document.getElementById('converter-ui');
  container.innerHTML='';

  CONVERTERS.forEach((conv,idx)=>{
    const section=document.createElement('div');
    section.className='mb-3';
    section.innerHTML=`<div class="chapter-label mb-2">${conv.label}</div>`;

    const fromSel=document.createElement('select'); fromSel.className='form-select form-select-sm mb-1';
    const toSel  =document.createElement('select'); toSel.className='form-select form-select-sm mb-1';
    const fromInp=document.createElement('input');  fromInp.type='number'; fromInp.className='conv-input'; fromInp.placeholder='Valeur'; fromInp.value='1';
    const toInp  =document.createElement('input');  toInp.type='number';   toInp.className='conv-input';   toInp.readOnly=true;
    const eqDiv  =document.createElement('div');    eqDiv.className='conv-eq';

    conv.units.forEach(u=>{ fromSel.add(new Option(u,u)); toSel.add(new Option(u,u)); });
    if(conv.units.length>1) toSel.selectedIndex=1;

    function convert(){
      const v=+fromInp.value, fu=fromSel.value, tu=toSel.value;
      if(conv.special==='temp'){
        let result;
        if(fu==='°C'&&tu==='K')        result=v+273.15;
        else if(fu==='°C'&&tu==='°F')  result=v*9/5+32;
        else if(fu==='K'&&tu==='°C')   result=v-273.15;
        else if(fu==='K'&&tu==='°F')   result=(v-273.15)*9/5+32;
        else if(fu==='°F'&&tu==='°C')  result=(v-32)*5/9;
        else if(fu==='°F'&&tu==='K')   result=(v-32)*5/9+273.15;
        else result=v;
        toInp.value=result.toFixed(4);
        eqDiv.textContent=`${v} ${fu} = ${toInp.value} ${tu}`;
      } else {
        const fi=conv.units.indexOf(fu), ti=conv.units.indexOf(tu);
        const inSI=v*conv.factors[fi], out=inSI/conv.factors[ti];
        toInp.value=out.toPrecision(6);
        eqDiv.textContent=`${v} ${fu} = ${toInp.value} ${tu}`;
      }
    }

    fromInp.addEventListener('input',convert);
    fromSel.addEventListener('change',convert);
    toSel.addEventListener('change',convert);
    convert();

    const row=document.createElement('div'); row.className='converter-row';
    row.appendChild(fromInp); row.appendChild(toInp);
    const selRow=document.createElement('div'); selRow.className='converter-row';
    selRow.appendChild(fromSel); selRow.appendChild(toSel);

    section.appendChild(selRow); section.appendChild(row); section.appendChild(eqDiv);
    container.appendChild(section);
  });
}

/* ══════════════════════════════════════════════════════════
   1. POINTEUR LASER PÉDAGOGIQUE (Laser Pointer Engine)
   ══════════════════════════════════════════════════════════ */
const laserCanvas = document.getElementById('laserCanvas');
const laserCtx = laserCanvas.getContext('2d');
let laserPoints = [];
let isLaserActive = false;
let isLaserDown = false;
let laserAnimId = null;

function resizeLaserCanvas(){
  if(laserCanvas){
    laserCanvas.width = window.innerWidth;
    laserCanvas.height = window.innerHeight;
  }
}
window.addEventListener('resize', resizeLaserCanvas);
resizeLaserCanvas();

function activateLaser(){
  isLaserActive = true;
  laserCanvas.style.pointerEvents = 'all';
  laserCanvas.style.cursor = 'crosshair';
  if(!laserAnimId) laserAnimId = requestAnimationFrame(renderLaserLoop);
}

function deactivateLaser(){
  isLaserActive = false;
  laserCanvas.style.pointerEvents = 'none';
  laserPoints = [];
  laserCtx.clearRect(0, 0, laserCanvas.width, laserCanvas.height);
  if(laserAnimId){
    cancelAnimationFrame(laserAnimId);
    laserAnimId = null;
  }
}

function addLaserPoint(e){
  const now = performance.now();
  laserPoints.push({ x: e.clientX, y: e.clientY, time: now });
  if(!laserAnimId) laserAnimId = requestAnimationFrame(renderLaserLoop);
  if(typeof broadcastLaserPosition === 'function' && typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive){
    broadcastLaserPosition(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
  }
}

laserCanvas.addEventListener('pointerdown', e => {
  if(!isLaserActive) return;
  isLaserDown = true;
  addLaserPoint(e);
});

laserCanvas.addEventListener('pointermove', e => {
  if(!isLaserActive) return;
  addLaserPoint(e);
});

laserCanvas.addEventListener('pointerup', () => { isLaserDown = false; });
laserCanvas.addEventListener('pointerleave', () => { isLaserDown = false; });

function renderLaserLoop(){
  const now = performance.now();
  laserCtx.clearRect(0, 0, laserCanvas.width, laserCanvas.height);

  // Garder les points des 800 dernières ms
  laserPoints = laserPoints.filter(p => now - p.time < 800);

  if(laserPoints.length > 1){
    for(let i = 1; i < laserPoints.length; i++){
      const p0 = laserPoints[i - 1];
      const p1 = laserPoints[i];
      const ageRatio = (now - p1.time) / 800; // 0 (nouveau) -> 1 (vieux)
      const alpha = Math.max(0, 1 - ageRatio);

      laserCtx.beginPath();
      laserCtx.moveTo(p0.x, p0.y);
      laserCtx.lineTo(p1.x, p1.y);
      laserCtx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
      laserCtx.lineWidth = 3 + 4 * alpha;
      laserCtx.lineCap = 'round';
      laserCtx.stroke();
    }
  }

  // Tête lumineuse du laser (halo rouge intense)
  if(laserPoints.length > 0){
    const head = laserPoints[laserPoints.length - 1];
    laserCtx.save();
    laserCtx.shadowBlur = 18;
    laserCtx.shadowColor = '#ef4444';
    laserCtx.fillStyle = '#ff1e1e';
    laserCtx.beginPath();
    laserCtx.arc(head.x, head.y, 6.5, 0, Math.PI * 2);
    laserCtx.fill();

    // Point central blanc chaud
    laserCtx.shadowBlur = 4;
    laserCtx.fillStyle = '#ffffff';
    laserCtx.beginPath();
    laserCtx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
    laserCtx.fill();
    laserCtx.restore();
  }

  if(isLaserActive || laserPoints.length > 0){
    laserAnimId = requestAnimationFrame(renderLaserLoop);
  } else {
    laserAnimId = null;
  }
}

/* ══════════════════════════════════════════════════════════
   2. INLINE FLOATING MATH BUBBLE (Double-clic sur le tableau)
   ══════════════════════════════════════════════════════════ */
const imb = document.getElementById('inlineMathBubble');
const imbInput = document.getElementById('imbInput');
const imbPreview = document.getElementById('imbPreview');
let imbTargetX = null, imbTargetY = null;

function openInlineMathBubble(screenX, screenY, canvasX, canvasY){
  if(!imb) return;
  const w = 340;
  const left = Math.min(window.innerWidth - w - 20, Math.max(20, screenX - w/2));
  const top = Math.min(window.innerHeight - 180, Math.max(70, screenY - 60));
  imb.style.left = left + 'px';
  imb.style.top = top + 'px';
  imb.style.display = 'block';

  imbTargetX = (canvasX !== undefined) ? canvasX : (canvas.width / 2);
  imbTargetY = (canvasY !== undefined) ? canvasY : (canvas.height / 2);

  imbInput.value = '';
  updateImbPreview();
  setTimeout(() => imbInput.focus(), 60);
}

function triggerInlineMath(){
  openInlineMathBubble(window.innerWidth/2, window.innerHeight/2, canvas.width/2 - 80, canvas.height/2 - 40);
}

function closeInlineMathBubble(){
  if(imb) imb.style.display = 'none';
}

function updateImbPreview(){
  const val = imbInput.value.trim();
  if(!val){
    imbPreview.innerHTML = '<span class="text-muted small">معاينة مباشرة (Aperçu en direct)...</span>';
    return;
  }
  try {
    if(window.katex){
      imbPreview.innerHTML = katex.renderToString(val, { displayMode: false, throwOnError: false });
    } else {
      imbPreview.textContent = val;
    }
  } catch(e){
    imbPreview.innerHTML = `<span class="text-danger small">${e.message}</span>`;
  }
}

imbInput.addEventListener('input', updateImbPreview);
imbInput.addEventListener('keydown', e => {
  if(e.key === 'Enter'){
    e.preventDefault();
    submitInlineMath();
  } else if(e.key === 'Escape'){
    e.preventDefault();
    closeInlineMathBubble();
  }
});

function submitInlineMath(){
  const val = imbInput.value.trim();
  if(!val) return;
  renderLatexToBoard(val, cpicker.value, imbTargetX, imbTargetY);
  closeInlineMathBubble();
}

/* ══════════════════════════════════════════════════════════
   3. VECTOR FORCE PICKER POPOVER
   ══════════════════════════════════════════════════════════ */
const vecPopover = document.getElementById('vectorPickerPopover');

function openVectorPicker(x, y){
  if(!vecPopover) return;
  const left = Math.min(window.innerWidth - 240, Math.max(20, x + 15));
  const top = Math.min(window.innerHeight - 200, Math.max(20, y - 20));
  vecPopover.style.left = left + 'px';
  vecPopover.style.top = top + 'px';
  vecPopover.style.display = 'flex';
}

function closeVectorPicker(){
  if(vecPopover) vecPopover.style.display = 'none';
}

function applyVectorLabel(texLabel){
  if(!lastDrawnVectorGroup){ closeVectorPicker(); return; }
  const posX = (lastDrawnVectorGroup.left || 100) + (lastDrawnVectorGroup.width || 40) + 10;
  const posY = (lastDrawnVectorGroup.top || 100) - 20;
  renderLatexToBoard(texLabel, cpicker.value, posX, posY);
  closeVectorPicker();
}

/* ══════════════════════════════════════════════════════════
   4. MULTI-PAGE SLIDE NAVIGATOR & EXPORT MULTI-PAGES PDF
   ══════════════════════════════════════════════════════════ */
let pages = [
  { json: null, bg: 'bg-grid' }
];
let currentPageIdx = 0;

function updateSlideBadge(){
  const b = document.getElementById('slideBadge');
  if(b) b.textContent = `${currentPageIdx + 1} / ${pages.length}`;

  const animBadge = document.getElementById('slideAnimStepBadge');
  if(animBadge){
    const curPage = pages[currentPageIdx];
    if(curPage && Array.isArray(curPage.animFrames) && curPage.animFrames.length > 1){
      const stepIdx = Math.max(0, Math.min(curPage.animFrames.length - 1, curPage.animStepIdx || 0));
      animBadge.textContent = `⚡ ${stepIdx + 1}/${curPage.animFrames.length}`;
      animBadge.classList.remove('d-none');
    } else {
      animBadge.classList.add('d-none');
    }
  }
}

function saveCurrentPageState(){
  const existing = pages[currentPageIdx] || {};
  pages[currentPageIdx] = {
    ...existing,
    json: JSON.stringify(canvas),
    bg: document.getElementById('board-body').className
  };
}

function loadPage(idx, skipSaveCurrent = false, transitionDirection = null){
  if(idx < 0 || idx >= pages.length) return;
  if(!skipSaveCurrent && !processing) saveCurrentPageState();

  const hasSnapshot = (transitionDirection && typeof capturePreTransitionSnapshot === 'function')
    ? capturePreTransitionSnapshot()
    : false;

  currentPageIdx = idx;
  updateSlideBadge();

  const targetBg = pages[idx].bg || 'bg-grid';
  document.getElementById('board-body').className = targetBg;

  if(pages[idx].json){
    processing = true;
    canvas.loadFromJSON(pages[idx].json, ()=>{
      if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
      canvas.renderAll();
      processing = false;
      stateStack = [pages[idx].json];
      stateIdx = 0;
      updateSlideBadge();
      if(hasSnapshot && typeof playSlideTransitionAnimation === 'function'){
        playSlideTransitionAnimation(pages[idx].transition, transitionDirection);
      }
      if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
    });
  } else {
    canvas.clear();
    stateStack = [];
    stateIdx = -1;
    saveState();
    updateSlideBadge();
    if(hasSnapshot && typeof playSlideTransitionAnimation === 'function'){
      playSlideTransitionAnimation(pages[idx].transition, transitionDirection);
    }
    if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
  }
}

function prevPage(){
  const curPage = pages[currentPageIdx];
  if(curPage && Array.isArray(curPage.animFrames) && curPage.animFrames.length > 1 && (curPage.animStepIdx || 0) > 0){
    if(typeof stepSlideAnimation === 'function'){
      stepSlideAnimation(-1);
      return;
    }
  }
  if(currentPageIdx > 0){
    loadPage(currentPageIdx - 1, false, 'prev');
  }
}

function nextPage(){
  const curPage = pages[currentPageIdx];
  if(curPage && Array.isArray(curPage.animFrames) && curPage.animFrames.length > 1 && (curPage.animStepIdx || 0) < curPage.animFrames.length - 1){
    if(typeof stepSlideAnimation === 'function'){
      stepSlideAnimation(1);
      return;
    }
  }
  if(currentPageIdx < pages.length - 1){
    loadPage(currentPageIdx + 1, false, 'next');
  } else {
    addNewPage();
  }
}

function addNewPage(){
  saveCurrentPageState();
  pages.push({ json: null, bg: document.getElementById('board-body').className });
  loadPage(pages.length - 1, false, 'next');
  showToast(`✓ صفحة جديدة رقم ${pages.length} (Diapositive ajoutée)`);
}

function deleteCurrentPage(){
  if(pages.length <= 1){
    showToast('لا يمكن حذف الصفحة الوحيدة المتبقية');
    return;
  }
  showConfirmModal({
    title: `حذف الصفحة رقم ${currentPageIdx + 1} ؟`,
    subtitle: `Supprimer la diapo ${currentPageIdx + 1} ?`,
    desc: `هل تريد بالتأكيد حذف الصفحة رقم ${currentPageIdx + 1} من كراسة الدرس ؟ سيتم الانتقال تلقائياً إلى الصفحة المجاورة.`,
    icon: 'fas fa-file-circle-xmark',
    type: 'warn',
    btnTextAr: 'حذف الصفحة',
    btnTextFr: 'Supprimer',
    onConfirm: () => {
      pages.splice(currentPageIdx, 1);
      if(currentPageIdx >= pages.length){
        currentPageIdx = pages.length - 1;
      }
      const targetBg = pages[currentPageIdx].bg || 'bg-grid';
      document.getElementById('board-body').className = targetBg;

      if(pages[currentPageIdx].json){
        processing = true;
        canvas.loadFromJSON(pages[currentPageIdx].json, ()=>{
          if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
          canvas.renderAll();
          processing = false;
          stateStack = [pages[currentPageIdx].json];
          stateIdx = 0;
          updateSlideBadge();
          if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
        });
      } else {
        canvas.clear();
        stateStack = [];
        stateIdx = -1;
        saveState();
        updateSlideBadge();
        if(typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') debouncedPushLiveSync(true);
      }
      showToast('✓ تم حذف الصفحة');
    }
  });
}

async function exportMultiPagePDF(){
  if(!window.jspdf || !window.jspdf.jsPDF){
    showToast('خطأ: مكتبة jsPDF غير متوفرة');
    return;
  }
  showToast('📄 جاري تحضير ملف PDF لكامل صفحات الدرس...');
  saveCurrentPageState();
  const origIdx = currentPageIdx;
  const origVpt = canvas.viewportTransform ? [...canvas.viewportTransform] : [1, 0, 0, 1, 0, 0];

  try {
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [canvas.width, canvas.height]
    });

    for(let i = 0; i < pages.length; i++){
      if(i > 0) doc.addPage([canvas.width, canvas.height], 'landscape');

      await new Promise(resolve => {
        if(pages[i].json){
          canvas.loadFromJSON(pages[i].json, ()=>{
            if(canvas.backgroundImage && Array.isArray(pages[i].animFrames) && pages[i].animFrames.length > 1){
              const finalFrameUrl = pages[i].animFrames[pages[i].animFrames.length - 1];
              canvas.backgroundImage.setSrc(finalFrameUrl, ()=>{
                canvas.backgroundImage.objectCaching = false;
                canvas.renderAll();
                resolve();
              });
            } else {
              if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
              canvas.renderAll();
              resolve();
            }
          });
        } else {
          canvas.clear();
          resolve();
        }
      });

      const origBg = canvas.backgroundColor;
      canvas.backgroundColor = '#ffffff';
      const imgData = canvas.toDataURL({ format: 'jpeg', quality: 0.95 });
      canvas.backgroundColor = origBg;

      doc.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
    }

    // Restaurer page et zoom initiaux
    canvas.setViewportTransform(origVpt);
    loadPage(origIdx, true);
    doc.save('Cours_Physique_Minassati_BAC.pdf');
    showToast('✓ تم تحميل كراسة الدرس (PDF) بنجاح !');
  } catch(err){
    console.error('Erreur export PDF:', err);
    canvas.setViewportTransform(origVpt);
    loadPage(origIdx, true);
    showToast('حدث خطأ أثناء تصدير PDF');
  }
}

/* ══════════════════════════════════════════════════════════
   5. BIBLIOTHÈQUE PERSONNELLE (محفظتي / Mes formules)
   ══════════════════════════════════════════════════════════ */
const DEFAULT_MY_FORMULAS = [
  { id:'mf1', nameAr:'القانون الثاني لنيوتن (التحريك)', nameFr:'2e loi de Newton', tex:'\\sum \\vec{F}_{\\text{ext}} = m\\,\\vec{a}_G' },
  { id:'mf2', nameAr:'عبارة الطاقة الحركية الانسحابية', nameFr:'Énergie cinétique', tex:'E_c = \\dfrac{1}{2}\\,m\\,v^2' },
  { id:'mf3', nameAr:'قانون جمع التوترات لدارة RC', nameFr:'Loi des mailles (RC)', tex:'u_R(t) + u_C(t) = E' },
  { id:'mf4', nameAr:'العلاقات العامة لكمية المادة', nameFr:'Quantité de matière', tex:'n = \\dfrac{m}{M} = \\dfrac{V_{\\text{gaz}}}{V_M} = C\\cdot V' },
  { id:'mf5', nameAr:'الدور الخاص لدارة LC مهتزة', nameFr:'Période propre LC', tex:'T_0 = 2\\pi\\sqrt{L\\,C}' }
];

function getMyFormulas(){
  try {
    const raw = localStorage.getItem('minassati_teacher_formulas');
    if(raw) return JSON.parse(raw);
  } catch(e){}
  return DEFAULT_MY_FORMULAS;
}

function saveMyFormulas(list){
  try {
    localStorage.setItem('minassati_teacher_formulas', JSON.stringify(list));
  } catch(e){}
}

function updateMyFormulaPreview(){
  const tex = document.getElementById('myFormulaTex').value.trim();
  const prev = document.getElementById('myFormulaPreview');
  if(!tex){
    prev.innerHTML = '<span class="text-muted small">معاينة مباشرة...</span>';
    return;
  }
  try {
    prev.innerHTML = window.katex ? katex.renderToString(tex, { throwOnError: false }) : tex;
  } catch(err){
    prev.innerHTML = `<span class="text-danger small">${err.message}</span>`;
  }
}

function saveNewMyFormula(){
  const name = document.getElementById('myFormulaName').value.trim();
  const tex = document.getElementById('myFormulaTex').value.trim();
  if(!name || !tex){
    alert('يرجى إدخال اسم القانون وصيغة LaTeX');
    return;
  }
  const list = getMyFormulas();
  list.unshift({
    id: 'mf_' + Date.now(),
    nameAr: name,
    nameFr: name,
    tex: tex
  });
  saveMyFormulas(list);
  document.getElementById('myFormulaName').value = '';
  document.getElementById('myFormulaTex').value = '';
  updateMyFormulaPreview();
  renderMyFormulas();
  showToast('✓ تم حفظ القانون في محفظتك بنجاح');
}

function deleteMyFormula(id){
  let list = getMyFormulas();
  list = list.filter(item => item.id !== id);
  saveMyFormulas(list);
  renderMyFormulas();
  showToast('✓ تم الحذف من المحفظة');
}

function renderMyFormulas(){
  const container = document.getElementById('myformulas-list');
  if(!container) return;
  container.innerHTML = '';
  const list = getMyFormulas();

  if(!list.length){
    container.innerHTML = '<div class="text-muted small text-center p-3 border rounded">محفظتك فارغة حالياً. أضف قوانينك المفضلة أعلاه.</div>';
    return;
  }

  list.forEach(f => {
    const card = document.createElement('div');
    card.className = 'myformula-card';

    let mathHtml = escapeHtml(f.tex);
    try {
      if(window.katex) mathHtml = katex.renderToString(f.tex, { throwOnError: false });
    } catch(e){}

    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-1">
        <span class="fw-bold" dir="rtl" style="font-size:.83rem;color:var(--text);">${escapeHtml(f.nameAr)}</span>
        <button type="button" class="btn btn-sm btn-link text-danger p-0 delete-btn" title="حذف من المحفظة"><i class="fas fa-trash-can fa-xs"></i></button>
      </div>
      <div class="p-2 mb-2 text-center rounded bg-light-subtle" style="font-size:1.1rem;overflow-x:auto;">${mathHtml}</div>
      <div class="d-flex gap-1 justify-content-end">
        <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 edit-btn" style="font-size:.75rem;"><i class="fas fa-pen me-1"></i>تعديل</button>
        <button type="button" class="btn btn-sm btn-primary py-0 px-2 add-btn" style="font-size:.75rem;"><i class="fas fa-plus me-1"></i>إدراج على اللوحة</button>
      </div>
    `;

    card.querySelector('.add-btn').onclick = () => insertFormulaDirectly(f.tex, f.nameAr);
    card.querySelector('.edit-btn').onclick = () => sendToEditor(f.tex);
    card.querySelector('.delete-btn').onclick = () => deleteMyFormula(f.id);

    container.appendChild(card);
  });
}

/* ══════════════════════════════════════════════════════════
   6. SCHÉMAS ÉLECTRIQUES & MÉCANIQUES (8 Presets BAC)
   ══════════════════════════════════════════════════════════ */
const SCHEMAS = [
  { id: 'rc_circuit', nameAr: 'دارة شحن وتفريغ مكثفة RC', nameFr: 'Circuit RC (E, K, R, C)', icon: 'fa-bolt' },
  { id: 'rl_circuit', nameAr: 'دارة إقامة تيار في وشيعة RL', nameFr: 'Circuit RL (Bobine & R)', icon: 'fa-microchip' },
  { id: 'rlc_circuit', nameAr: 'دارة RLC تذبذبية مهتزة', nameFr: 'Circuit RLC oscillant', icon: 'fa-wave-square' },
  { id: 'oscilloscope', nameAr: 'ربط راسم الاهتزاز المهبطي', nameFr: 'Oscilloscope (Y1, Y2, Masse)', icon: 'fa-tv' },
  { id: 'inclined_plane', nameAr: 'المستوي المائل وقوى نيوتن', nameFr: 'Plan incliné & Forces (P, R, f)', icon: 'fa-mountain' },
  { id: 'spring_mass', nameAr: 'النواس المرن الأفقي (نابض وكتلة)', nameFr: 'Oscillateur élastique (Ressort)', icon: 'fa-arrows-left-right' },
  { id: 'optics_lens', nameAr: 'العدسة المقربة والشيء البصري AB', nameFr: 'Optique : Lentille convergente', icon: 'fa-glasses' },
  { id: 'pulley_mass', nameAr: 'البكرة وخيط الربط الميكانيكي', nameFr: 'Poulie & Masses en mouvement', icon: 'fa-circle-notch' }
];

function renderSchemasGrid(){
  const grid = document.getElementById('schemas-grid');
  if(!grid) return;
  grid.innerHTML = '';
  SCHEMAS.forEach(s => {
    const card = document.createElement('div');
    card.className = 'schema-card';
    card.innerHTML = `
      <div class="schema-icon"><i class="fas ${s.icon}"></i></div>
      <div class="schema-name-ar">${s.nameAr}</div>
      <div class="schema-name-fr">${s.nameFr}</div>
    `;
    card.onclick = () => insertSchema(s.id);
    grid.appendChild(card);
  });
}

function insertSchema(type){
  const sc = cpicker.value;
  const sw = Math.max(2, +lwidth.value);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const items = [];

  if(type === 'rc_circuit'){
    // Boucle rectangulaire
    items.push(new fabric.Line([0, 0, 320, 0], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([320, 0, 320, 180], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([320, 180, 0, 180], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([0, 180, 0, 0], { stroke: sc, strokeWidth: sw }));

    // Générateur E sur branche gauche
    items.push(new fabric.Circle({ left: -16, top: 74, radius: 16, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('E', { left: -38, top: 78, fontSize: 20, fill: '#dc2626', fontFamily: 'Inter', fontWeight: 'bold' }));
    items.push(new fabric.IText('+', { left: -8, top: 62, fontSize: 16, fill: sc, fontWeight: 'bold' }));
    items.push(new fabric.IText('−', { left: -8, top: 96, fontSize: 18, fill: sc, fontWeight: 'bold' }));

    // Interrupteur K sur branche haute
    items.push(new fabric.Circle({ left: 50, top: -4, radius: 4, fill: sc }));
    items.push(new fabric.Circle({ left: 100, top: -4, radius: 4, fill: sc }));
    items.push(new fabric.Line([54, 0, 94, -18], { stroke: sc, strokeWidth: sw + 1 }));
    items.push(new fabric.IText('K (1)', { left: 60, top: -38, fontSize: 16, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));

    // Résistor R sur branche haute
    items.push(new fabric.Rect({ left: 160, top: -14, width: 70, height: 28, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('R', { left: 188, top: -9, fontSize: 18, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));
    // Flèche tension u_R
    items.push(new fabric.Line([225, -22, 165, -22], { stroke: '#2563eb', strokeWidth: 2 }));
    items.push(new fabric.Triangle({ left: 165, top: -22, originX:'center', originY:'center', angle: -90, width: 8, height: 8, fill: '#2563eb' }));
    items.push(new fabric.IText('u_R', { left: 185, top: -38, fontSize: 14, fill: '#2563eb', fontStyle: 'italic' }));

    // Condensateur C sur branche droite
    items.push(new fabric.Line([300, 75, 340, 75], { stroke: sc, strokeWidth: sw + 1 }));
    items.push(new fabric.Line([300, 95, 340, 95], { stroke: sc, strokeWidth: sw + 1 }));
    items.push(new fabric.IText('C', { left: 350, top: 75, fontSize: 20, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));
    // Flèche tension u_C
    items.push(new fabric.Line([360, 110, 360, 65], { stroke: '#16a34a', strokeWidth: 2 }));
    items.push(new fabric.Triangle({ left: 360, top: 65, originX:'center', originY:'center', angle: 0, width: 8, height: 8, fill: '#16a34a' }));
    items.push(new fabric.IText('u_C', { left: 370, top: 80, fontSize: 14, fill: '#16a34a', fontStyle: 'italic' }));

    // Flèche courant i(t)
    items.push(new fabric.Line([260, 0, 290, 0], { stroke: '#d97706', strokeWidth: 2.5 }));
    items.push(new fabric.Triangle({ left: 290, top: 0, originX:'center', originY:'center', angle: 90, width: 8, height: 8, fill: '#d97706' }));
    items.push(new fabric.IText('i(t)', { left: 268, top: 6, fontSize: 14, fill: '#d97706', fontStyle: 'italic', fontWeight: 'bold' }));

  } else if(type === 'rl_circuit'){
    // Boucle RL
    items.push(new fabric.Line([0, 0, 320, 0], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([320, 0, 320, 180], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([320, 180, 0, 180], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([0, 180, 0, 0], { stroke: sc, strokeWidth: sw }));

    // Générateur E
    items.push(new fabric.Circle({ left: -16, top: 74, radius: 16, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('E', { left: -38, top: 78, fontSize: 20, fill: '#dc2626', fontFamily: 'Inter', fontWeight: 'bold' }));

    // Résistance R
    items.push(new fabric.Rect({ left: 80, top: -14, width: 65, height: 28, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('R', { left: 104, top: -9, fontSize: 18, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));

    // Bobine (L, r) représentée par 4 spires semi-circulaires
    const bStartX = 200;
    for(let i=0; i<4; i++){
      items.push(new fabric.Circle({
        left: bStartX + i*22, top: -12, radius: 11,
        startAngle: Math.PI, endAngle: 0,
        fill: 'transparent', stroke: sc, strokeWidth: sw
      }));
    }
    items.push(new fabric.IText('(L, r)', { left: 220, top: 12, fontSize: 16, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));
    items.push(new fabric.IText('u_L', { left: 230, top: -36, fontSize: 14, fill: '#2563eb', fontStyle: 'italic' }));

  } else if(type === 'rlc_circuit'){
    // Circuit oscillant LC/RLC
    items.push(new fabric.Line([0, 0, 260, 0], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([260, 0, 260, 150], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([260, 150, 0, 150], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([0, 150, 0, 0], { stroke: sc, strokeWidth: sw }));

    // Condensateur
    items.push(new fabric.Line([-15, 65, 15, 65], { stroke: sc, strokeWidth: sw+1 }));
    items.push(new fabric.Line([-15, 85, 15, 85], { stroke: sc, strokeWidth: sw+1 }));
    items.push(new fabric.IText('C', { left: -36, top: 68, fontSize: 18, fill: sc, fontWeight: 'bold' }));

    // Bobine
    for(let i=0; i<3; i++){
      items.push(new fabric.Circle({ left: 250, top: 40 + i*22, radius: 11, startAngle: -Math.PI/2, endAngle: Math.PI/2, fill: 'transparent', stroke: sc, strokeWidth: sw }));
    }
    items.push(new fabric.IText('L, r', { left: 280, top: 60, fontSize: 16, fill: sc, fontWeight: 'bold' }));

    // Résistance R amortissement
    items.push(new fabric.Rect({ left: 100, top: -12, width: 60, height: 24, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('R', { left: 122, top: -8, fontSize: 16, fill: sc, fontWeight: 'bold' }));

  } else if(type === 'oscilloscope'){
    // Circuit avec branchement Oscilloscope
    items.push(new fabric.Line([0, 50, 280, 50], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Rect({ left: 50, top: 38, width: 60, height: 24, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('R', { left: 74, top: 42, fontSize: 16, fill: sc, fontWeight: 'bold' }));

    items.push(new fabric.Line([170, 40, 170, 60], { stroke: sc, strokeWidth: sw+1 }));
    items.push(new fabric.Line([185, 40, 185, 60], { stroke: sc, strokeWidth: sw+1 }));
    items.push(new fabric.IText('C', { left: 172, top: 18, fontSize: 16, fill: sc, fontWeight: 'bold' }));

    // Voie Y1
    items.push(new fabric.Line([30, 50, 30, 0], { stroke: '#dc2626', strokeWidth: 2 }));
    items.push(new fabric.Circle({ left: 26, top: -4, radius: 4, fill: '#dc2626' }));
    items.push(new fabric.IText('Y₁ (Voie 1)', { left: 40, top: -14, fontSize: 15, fill: '#dc2626', fontWeight: 'bold' }));

    // Masse Oscilloscope (au milieu entre R et C)
    items.push(new fabric.Line([140, 50, 140, 90], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.Line([130, 90, 150, 90], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.Line([133, 95, 147, 95], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.Line([136, 100, 144, 100], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.IText('Masse ⏚', { left: 120, top: 105, fontSize: 14, fill: sc, fontWeight: 'bold' }));

    // Voie Y2
    items.push(new fabric.Line([230, 50, 230, 0], { stroke: '#2563eb', strokeWidth: 2 }));
    items.push(new fabric.Circle({ left: 226, top: -4, radius: 4, fill: '#2563eb' }));
    items.push(new fabric.IText('Y₂ (Voie 2)', { left: 240, top: -14, fontSize: 15, fill: '#2563eb', fontWeight: 'bold' }));

  } else if(type === 'inclined_plane'){
    // Plan Incliné
    const baseW = 320, heightH = 160;
    items.push(new fabric.Line([0, heightH, baseW, heightH], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([0, heightH, 0, 0], { stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Line([0, 0, baseW, heightH], { stroke: sc, strokeWidth: sw+1 }));

    // Angle alpha
    items.push(new fabric.IText('α', { left: baseW - 55, top: heightH - 24, fontSize: 18, fill: sc, fontFamily: 'serif', fontStyle: 'italic' }));

    // Solide (S) sur le plan
    const bx = 120, by = 60;
    const bodyBox = new fabric.Rect({
      left: bx, top: by, width: 44, height: 28,
      fill: 'rgba(99,102,241,0.2)', stroke: sc, strokeWidth: 2, angle: 26.5
    });
    items.push(bodyBox);
    items.push(new fabric.IText('(S)', { left: bx + 10, top: by - 14, fontSize: 15, fill: sc, fontWeight: 'bold' }));

    // Centre d'inertie G
    const gx = bx + 22, gy = by + 20;

    // Vecteur Poids P (vertical vers le bas)
    items.push(new fabric.Line([gx, gy, gx, gy + 75], { stroke: '#dc2626', strokeWidth: 2.5 }));
    items.push(new fabric.Triangle({ left: gx, top: gy + 75, originX:'center', originY:'center', angle: 180, width: 10, height: 10, fill: '#dc2626' }));
    items.push(new fabric.IText('P', { left: gx + 8, top: gy + 55, fontSize: 18, fill: '#dc2626', fontStyle: 'italic', fontWeight: 'bold' }));

    // Vecteur Réaction Normale R_N (perpendiculaire au plan vers le haut)
    const rLen = 60;
    const rAngle = -(90 - 26.5) * Math.PI / 180;
    const rx2 = gx + rLen * Math.cos(rAngle);
    const ry2 = gy + rLen * Math.sin(rAngle);
    items.push(new fabric.Line([gx, gy, rx2, ry2], { stroke: '#2563eb', strokeWidth: 2.5 }));
    items.push(new fabric.Triangle({ left: rx2, top: ry2, originX:'center', originY:'center', angle: -26.5, width: 10, height: 10, fill: '#2563eb' }));
    items.push(new fabric.IText('R_N', { left: rx2 - 15, top: ry2 - 20, fontSize: 16, fill: '#2563eb', fontStyle: 'italic', fontWeight: 'bold' }));

    // Vecteur Frottement f (vers le haut du plan)
    const fLen = 45;
    const fAngle = (180 + 26.5) * Math.PI / 180;
    const fx2 = gx + fLen * Math.cos(fAngle);
    const fy2 = gy + fLen * Math.sin(fAngle);
    items.push(new fabric.Line([gx, gy, fx2, fy2], { stroke: '#d97706', strokeWidth: 2 }));
    items.push(new fabric.Triangle({ left: fx2, top: fy2, originX:'center', originY:'center', angle: 26.5 - 90, width: 8, height: 8, fill: '#d97706' }));
    items.push(new fabric.IText('f', { left: fx2 - 12, top: fy2 - 18, fontSize: 16, fill: '#d97706', fontStyle: 'italic', fontWeight: 'bold' }));

  } else if(type === 'spring_mass'){
    // Mur vertical hachuré
    items.push(new fabric.Line([0, -30, 0, 70], { stroke: sc, strokeWidth: sw + 2 }));
    for(let y = -25; y <= 65; y += 10){
      items.push(new fabric.Line([-10, y + 10, 0, y], { stroke: sc, strokeWidth: 1 }));
    }

    // Sol horizontal
    items.push(new fabric.Line([0, 50, 320, 50], { stroke: sc, strokeWidth: sw }));

    // Ressort hélicoïdal (zigzag)
    let rx = 0;
    const segs = 10, segW = 14;
    for(let i=0; i<segs; i++){
      const nextY = (i % 2 === 0) ? 20 : 40;
      items.push(new fabric.Line([rx, 30, rx + segW, nextY], { stroke: sc, strokeWidth: sw }));
      rx += segW;
    }
    items.push(new fabric.Line([rx, 30, rx + 15, 30], { stroke: sc, strokeWidth: sw }));
    rx += 15;

    // Corps solide (S)
    items.push(new fabric.Rect({ left: rx, top: 10, width: 50, height: 40, fill: 'rgba(99,102,241,0.2)', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('m', { left: rx + 16, top: 18, fontSize: 18, fill: sc, fontWeight: 'bold' }));

    // Constante de raideur k
    items.push(new fabric.IText('k', { left: 70, top: 2, fontSize: 18, fill: sc, fontStyle: 'italic', fontWeight: 'bold' }));

    // Axe x'Ox
    items.push(new fabric.Line([50, 75, 290, 75], { stroke: '#6b7280', strokeWidth: 1.5 }));
    items.push(new fabric.Triangle({ left: 290, top: 75, originX:'center', originY:'center', angle: 90, width: 8, height: 8, fill: '#6b7280' }));
    items.push(new fabric.IText('O', { left: rx + 20, top: 80, fontSize: 14, fill: sc, fontWeight: 'bold' }));
    items.push(new fabric.Line([rx + 25, 70, rx + 25, 80], { stroke: sc, strokeWidth: 1.5 }));
    items.push(new fabric.IText('x', { left: 295, top: 68, fontSize: 15, fill: '#6b7280', fontStyle: 'italic' }));

  } else if(type === 'optics_lens'){
    // Axe optique principal
    items.push(new fabric.Line([-50, 75, 350, 75], { stroke: '#4b5563', strokeWidth: 1.5 }));
    items.push(new fabric.Triangle({ left: 350, top: 75, originX:'center', originY:'center', angle: 90, width: 8, height: 8, fill: '#4b5563' }));

    // Lentille convergente double-flèche au centre O (x=150)
    const lx = 150;
    items.push(new fabric.Line([lx, -20, lx, 170], { stroke: '#2563eb', strokeWidth: 2.5 }));
    items.push(new fabric.Triangle({ left: lx, top: -20, originX:'center', originY:'center', angle: 0, width: 12, height: 12, fill: '#2563eb' }));
    items.push(new fabric.Triangle({ left: lx, top: 170, originX:'center', originY:'center', angle: 180, width: 12, height: 12, fill: '#2563eb' }));

    // Centre O, Foyers F et F' (distance focale f'=60)
    items.push(new fabric.IText('O', { left: lx + 4, top: 78, fontSize: 16, fill: sc, fontWeight: 'bold' }));
    // Foyer objet F à gauche (150 - 60 = 90)
    items.push(new fabric.Line([90, 70, 90, 80], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.IText('F', { left: 86, top: 82, fontSize: 15, fill: sc, fontWeight: 'bold' }));
    // Foyer image F' à droite (150 + 60 = 210)
    items.push(new fabric.Line([210, 70, 210, 80], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.IText('F\'', { left: 206, top: 82, fontSize: 15, fill: sc, fontWeight: 'bold' }));

    // Objet AB à x=40, hauteur=45
    const ox = 40, oy = 75, oh = 45;
    items.push(new fabric.Line([ox, oy, ox, oy - oh], { stroke: '#dc2626', strokeWidth: 2.5 }));
    items.push(new fabric.Triangle({ left: ox, top: oy - oh, originX:'center', originY:'center', angle: 0, width: 8, height: 8, fill: '#dc2626' }));
    items.push(new fabric.IText('A', { left: ox - 14, top: oy + 2, fontSize: 14, fill: sc, fontWeight: 'bold' }));
    items.push(new fabric.IText('B', { left: ox - 14, top: oy - oh - 10, fontSize: 14, fill: '#dc2626', fontWeight: 'bold' }));

    // Rayon 1: passe par O sans déviation
    items.push(new fabric.Line([ox, oy - oh, 260, 75 + oh], { stroke: '#16a34a', strokeWidth: 1.5, strokeDashArray:[4,2] }));

    // Rayon 2: parallèle à l'axe puis passe par F'
    items.push(new fabric.Line([ox, oy - oh, lx, oy - oh], { stroke: '#d97706', strokeWidth: 1.5 }));
    items.push(new fabric.Line([lx, oy - oh, 260, 75 + oh], { stroke: '#d97706', strokeWidth: 1.5 }));

  } else if(type === 'pulley_mass'){
    // Table
    items.push(new fabric.Line([0, 80, 200, 80], { stroke: sc, strokeWidth: sw }));
    // Poulie
    items.push(new fabric.Circle({ left: 190, top: 60, radius: 18, fill: '#fff', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.Circle({ left: 204, top: 74, radius: 4, fill: sc }));

    // Masse 1 sur table
    items.push(new fabric.Rect({ left: 60, top: 44, width: 44, height: 36, fill: 'rgba(99,102,241,0.2)', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('m₁', { left: 72, top: 52, fontSize: 16, fill: sc, fontWeight: 'bold' }));

    // Fil
    items.push(new fabric.Line([104, 62, 208, 62], { stroke: sc, strokeWidth: 2 }));
    items.push(new fabric.Line([226, 78, 226, 150], { stroke: sc, strokeWidth: 2 }));

    // Masse 2 suspendue
    items.push(new fabric.Rect({ left: 208, top: 150, width: 36, height: 40, fill: 'rgba(239,68,68,0.2)', stroke: sc, strokeWidth: sw }));
    items.push(new fabric.IText('m₂', { left: 216, top: 160, fontSize: 16, fill: sc, fontWeight: 'bold' }));

    // Flèches tensions T1 et T2
    items.push(new fabric.Line([110, 62, 140, 62], { stroke: '#2563eb', strokeWidth: 2 }));
    items.push(new fabric.Triangle({ left: 140, top: 62, originX:'center', originY:'center', angle: 90, width: 7, height: 7, fill: '#2563eb' }));
    items.push(new fabric.IText('T₁', { left: 120, top: 44, fontSize: 13, fill: '#2563eb', fontWeight: 'bold' }));

    items.push(new fabric.Line([226, 145, 226, 120], { stroke: '#2563eb', strokeWidth: 2 }));
    items.push(new fabric.Triangle({ left: 226, top: 120, originX:'center', originY:'center', angle: 0, width: 7, height: 7, fill: '#2563eb' }));
    items.push(new fabric.IText('T₂', { left: 232, top: 124, fontSize: 13, fill: '#2563eb', fontWeight: 'bold' }));
  }

  if(items.length){
    const group = new fabric.Group(items, {
      left: Math.max(50, cx - 150),
      top: Math.max(50, cy - 90),
      selectable: true
    });
    canvas.add(group);
    canvas.setActiveObject(group);
    canvas.renderAll();
    saveState();
    showToast('✓ تم إدراج الرسم الهندسي بنجاح على اللوحة');
  }
}

/* ══════════════════════════════════════════════════════════
   7. GRAPHEUR BAC EXPERT (Traceur de courbes de Physique & Chimie)
   ══════════════════════════════════════════════════════════ */
const plotterOverlay = document.getElementById('plotterOverlay');
const plotPreviewCanvas = document.getElementById('plotterPreviewCanvas');
let currentPlotData = null;

// Valeurs par défaut pour réinitialisation rapide
const plotterDefaults = {
  exp_standard: { p_a: 1, p_b: 1 },
  exp_decay: { p_a: 2, p_b: 1 },
  ln_standard: { p_a: 1, p_xmax: 8 },
  ln_over_x: { p_xmax: 10 },
  x_exp_x: { p_xmin: -5, p_xmax: 2 },
  logistic: { p_L: 1, p_k: 1 },
  x_carre: { p_a: 1, p_b: 0, p_c: 0 },
  x_cube: { p_a: 1 },
  poly3_extremums: { p_a: 3 },
  hyperbole: { p_k: 1 },
  homographique: { p_a: 2, p_b: 1, p_c: 1, p_d: -1 },
  asymptote_oblique: { p_a: 1, p_b: -1, p_x0: -1 },
  sinus: { p_A: 1, p_omega: 1 },
  cosinus: { p_A: 1, p_omega: 1 },
  tangente: {},
  suite_recurrente: { p_u0: 1, p_a: 0.5, p_b: 2 },
  racine_carree: { p_xmax: 8 },
  valeur_absolue: { p_a: 1 },
  custom: { p_custom: 'exp(x) - 2*x', p_xmin: -3, p_xmax: 3 }
};

function openPlotterModal(){
  if(!plotterOverlay) return;
  plotterOverlay.classList.add('show');
  onPlotPresetChange();
}

function closePlotterModal(){
  if(plotterOverlay) plotterOverlay.classList.remove('show');
}

function filterPlotterPresets(cat){
  document.querySelectorAll('#plotterCategoryChips .chip-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  const select = document.getElementById('plotCurvePreset');
  const optgroups = select.querySelectorAll('optgroup');
  let firstVisibleVal = null;
  optgroups.forEach(og => {
    const match = (cat === 'all' || og.dataset.cat === cat);
    og.style.display = match ? '' : 'none';
    if(match && !firstVisibleVal && og.children.length > 0){
      firstVisibleVal = og.children[0].value;
    }
  });
  if(firstVisibleVal && cat !== 'all'){
    select.value = firstVisibleVal;
    onPlotPresetChange();
  }
}

function resetPlotterCurrentPreset(){
  const preset = document.getElementById('plotCurvePreset').value;
  const def = plotterDefaults[preset];
  if(!def) return;
  Object.keys(def).forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = def[id];
  });
  updatePlotterPreview();
}

function onPlotPresetChange(){
  const preset = document.getElementById('plotCurvePreset').value;
  const pContainer = document.getElementById('plotterParams');
  let html = '';

  const pCard = (id, label, val, step, min, max, unit) => `
    <div class="plot-param-card">
      <div class="plot-param-label"><span>${label}</span><span class="text-primary font-monospace">${unit || ''}</span></div>
      <input type="number" id="${id}" class="form-control form-control-sm font-monospace" value="${val}" step="${step||'1'}" ${min!==undefined?`min="${min}"`:''} ${max!==undefined?`max="${max}"`:''} oninput="updatePlotterPreview()">
    </div>
  `;

  if(preset === 'exp_standard'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'معامل السعة a في f(x) = a·e^(bx)', 1, 0.5, 0.1, 10, '')}
      ${pCard('p_b', 'معامل التكبير b', 1, 0.2, 0.1, 5, '')}
    </div>`;
  } else if(preset === 'exp_decay'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'القيمة الابتدائية a في f(x) = a·e^(-bx)', 2, 0.5, 0.1, 10, '')}
      ${pCard('p_b', 'معامل التناقص b', 1, 0.2, 0.1, 5, '')}
    </div>`;
  } else if(preset === 'ln_standard'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'المعامل a في f(x) = a·ln(x)', 1, 0.5, 0.1, 10, '')}
      ${pCard('p_xmax', 'مجال الرسم x_max', 8, 1, 3, 30, '')}
    </div>`;
  } else if(preset === 'ln_over_x'){
    html = `<div class="plot-param-row">
      ${pCard('p_xmax', 'أقصى قيمة للمجال x_max', 10, 1, 4, 30, '')}
    </div>`;
  } else if(preset === 'x_exp_x'){
    html = `<div class="plot-param-row">
      ${pCard('p_xmin', 'بداية المجال x_min', -5, 1, -10, -2, '')}
      ${pCard('p_xmax', 'نهاية المجال x_max', 2, 0.5, 0.5, 5, '')}
    </div>`;
  } else if(preset === 'logistic'){
    html = `<div class="plot-param-row">
      ${pCard('p_L', 'القيمة المقاربة العليا L', 1, 0.2, 0.2, 10, '')}
      ${pCard('p_k', 'معامل الانحدار k', 1, 0.2, 0.1, 5, '')}
    </div>`;
  } else if(preset === 'x_carre'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'المعامل a في f(x) = ax² + bx + c', 1, 0.5, -10, 10, '')}
      ${pCard('p_b', 'المعامل b', 0, 0.5, -10, 10, '')}
      ${pCard('p_c', 'المعامل c', 0, 0.5, -10, 10, '')}
    </div>`;
  } else if(preset === 'x_cube'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'المعامل a في f(x) = a·x³', 1, 0.5, -5, 5, '')}
    </div>`;
  } else if(preset === 'poly3_extremums'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'المعامل a في f(x) = x³ - a·x', 3, 0.5, 1, 10, '')}
    </div>`;
  } else if(preset === 'hyperbole'){
    html = `<div class="plot-param-row">
      ${pCard('p_k', 'المعامل k في f(x) = k/x', 1, 0.5, 0.1, 10, '')}
    </div>`;
  } else if(preset === 'homographique'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'a في f(x)=(ax+b)/(cx+d)', 2, 0.5, -10, 10, '')}
      ${pCard('p_b', 'b', 1, 0.5, -10, 10, '')}
      ${pCard('p_c', 'c', 1, 0.5, 0.5, 5, '')}
      ${pCard('p_d', 'd', -1, 0.5, -10, 10, '')}
    </div>`;
  } else if(preset === 'asymptote_oblique'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'معامل التوجيه a للمقارب y=ax+b', 1, 0.2, -5, 5, '')}
      ${pCard('p_b', 'الترتيبة b للمقارب', -1, 0.5, -5, 5, '')}
      ${pCard('p_x0', 'المقارب العمودي x₀', -1, 0.5, -5, 5, '')}
    </div>`;
  } else if(preset === 'sinus' || preset === 'cosinus'){
    html = `<div class="plot-param-row">
      ${pCard('p_A', 'السعة A', 1, 0.2, 0.2, 5, '')}
      ${pCard('p_omega', 'النبض / التردد الزاوي ω', 1, 0.2, 0.2, 4, 'rad/s')}
    </div>`;
  } else if(preset === 'tangente'){
    html = `<div class="plot-param-row">
      <span class="text-muted small">دالة الظل f(x) = tan(x) على المجال ]-π/2, π/2[ مع المقاربات</span>
    </div>`;
  } else if(preset === 'suite_recurrente'){
    html = `<div class="plot-param-row">
      ${pCard('p_u0', 'الحد الابتدائي u₀', 1, 0.5, -5, 10, '')}
      ${pCard('p_a', 'المعامل a في u_{n+1} = a·u_n + b', 0.5, 0.1, -2, 2, '')}
      ${pCard('p_b', 'العدد b', 2, 0.5, -5, 10, '')}
    </div>`;
  } else if(preset === 'racine_carree'){
    html = `<div class="plot-param-row">
      ${pCard('p_xmax', 'مجال الرسم x_max', 8, 1, 2, 25, '')}
    </div>`;
  } else if(preset === 'valeur_absolue'){
    html = `<div class="plot-param-row">
      ${pCard('p_a', 'معامل الميل a في f(x) = a·|x|', 1, 0.5, 0.1, 5, '')}
    </div>`;
  } else if(preset === 'custom'){
    html = `
      <div class="mb-2">
        <label class="small fw-bold">عبارة الدالة f(x) بلغة الرياضيات (مثال: x**2 - 3*x أو sin(x) أو exp(x)/x):</label>
        <input type="text" id="p_custom" class="form-control form-control-sm font-monospace text-start" value="exp(x) - 2*x" oninput="updatePlotterPreview()" dir="ltr">
      </div>
      <div class="plot-param-row">
        ${pCard('p_xmin', 'مجال البدء x_min', -3, 1, -50, 50, '')}
        ${pCard('p_xmax', 'مجال الانتهاء x_max', 3, 1, -50, 50, '')}
      </div>
    `;
  }

  pContainer.innerHTML = html;
  updatePlotterPreview();
}

// Helper de nettoyage et typographie scientifique pour le grapheur
function cleanMathDisplay(str){
  if(!str) return '';
  let s = String(str);
  s = s.replace(/\\dfrac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  s = s.replace(/\\left\(/g, '(').replace(/\\right\)/g, ')');
  s = s.replace(/\\left\[/g, '[').replace(/\\right\]/g, ']');
  s = s.replace(/\\left\\{/g, '{').replace(/\\right\\}/g, '}');
  s = s.replace(/\\tau/g, 'τ');
  s = s.replace(/\\lambda/g, 'λ');
  s = s.replace(/\\alpha/g, 'α');
  s = s.replace(/\\beta/g, 'β');
  s = s.replace(/\\omega_0/g, 'ω₀');
  s = s.replace(/\\omega/g, 'ω');
  s = s.replace(/\\pi/g, 'π');
  s = s.replace(/\\Delta/g, 'Δ');
  s = s.replace(/\\sum/g, 'Σ');
  s = s.replace(/\\cdot/g, '·');
  s = s.replace(/\\times/g, '×');
  s = s.replace(/\\ln/g, 'ln');
  s = s.replace(/\\log/g, 'log');
  s = s.replace(/\\cos/g, 'cos');
  s = s.replace(/\\sin/g, 'sin');
  s = s.replace(/\\tan/g, 'tan');
  s = s.replace(/\\tanh/g, 'tanh');
  s = s.replace(/\\vec\{([^}]+)\}/g, '$1⃗');
  s = s.replace(/\\text\{([^}]+)\}/g, '$1');
  s = s.replace(/_\{1\/2\}/g, '₁/₂');
  s = s.replace(/_1\/2/g, '₁/₂');
  s = s.replace(/_\{max\}/g, '_max');
  s = s.replace(/_\{min\}/g, '_min');
  s = s.replace(/_\{lim\}/g, '_lim');
  s = s.replace(/_\{gaz\}/g, '_gaz');
  s = s.replace(/_\{vol\}/g, '_vol');
  s = s.replace(/_\{ext\}/g, '_ext');
  s = s.replace(/_\{0\}/g, '₀');
  s = s.replace(/_0/g, '₀');
  s = s.replace(/_1/g, '₁');
  s = s.replace(/_2/g, '₂');
  s = s.replace(/_\{f\}/g, '_f');
  s = s.replace(/_\{E\}/g, '_E');
  s = s.replace(/_\{R\}/g, '_R');
  s = s.replace(/_\{C\}/g, '_C');
  s = s.replace(/_\{L\}/g, '_L');
  s = s.replace(/_\{b\}/g, '_b');
  s = s.replace(/_\{d\}/g, '_d');
  s = s.replace(/_\{s\}/g, '_S');
  s = s.replace(/_\{S\}/g, '_S');
  s = s.replace(/\^\{2\}/g, '²');
  s = s.replace(/\^2/g, '²');
  s = s.replace(/\^\{3\}/g, '³');
  s = s.replace(/\^3/g, '³');
  s = s.replace(/\^\{-1\}/g, '⁻¹');
  s = s.replace(/\^\{-2\}/g, '⁻²');
  s = s.replace(/\^\{([^}]+)\}/g, '^($1)');
  s = s.replace(/e\^\{([^}]+)\}/g, 'e^($1)');
  s = s.replace(/\\Longrightarrow/g, '⇒');
  s = s.replace(/\\Longleftrightarrow/g, '⇔');
  s = s.replace(/\\to/g, '→');
  s = s.replace(/\\,/g, ' ');
  s = s.replace(/\\;/g, ' ');
  s = s.replace(/\\quad/g, '   ');
  s = s.replace(/\\qquad/g, '     ');
  s = s.replace(/\\Big\|/g, '|');
  s = s.replace(/\\big\|/g, '|');
  s = s.replace(/\\/g, '');
  s = s.replace(/[{}]/g, '');
  s = s.replace(/[ \t]{2,}/g, ' ');
  return s.trim();
}

function updatePlotterPreview(){
  if(!plotPreviewCanvas) return;
  const ctx = plotPreviewCanvas.getContext('2d');
  const w = plotPreviewCanvas.width;
  const h = plotPreviewCanvas.height;
  const isDark = document.getElementById('board-body')?.dataset.theme === 'dark';

  // Fond du canvas
  ctx.fillStyle = isDark ? '#111827' : '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const preset = document.getElementById('plotCurvePreset').value;
  const showTangent = document.getElementById('plotShowTangent')?.checked ?? true;
  const showAsymptote = document.getElementById('plotShowAsymptote')?.checked ?? true;
  const showMarkers = document.getElementById('plotShowMarkers')?.checked ?? true;
  const showGrid = document.getElementById('plotShowGrid')?.checked ?? true;

  const getV = (id, fallback) => {
    const el = document.getElementById(id);
    if(!el) return fallback;
    const v = parseFloat(el.value);
    return isNaN(v) ? fallback : v;
  };

  // Variables graphiques
  let xLabel = 't (s)', yLabel = 'y', texLabel = '', texFormula = '', regimeLabel = 'نظام انتقالي ودائم';
  let xMin = 0, xMax = 10, yMin = 0, yMax = 10;
  const curves = [];
  const asymptotes = [];
  const tangents = [];
  const markers = [];
  const badges = [];

  // ══════════════════════════════════════════════════════════
  // CALCUL DES MODÈLES MATHÉMATIQUES (Programme Algérien BAC)
  // ══════════════════════════════════════════════════════════
  if(preset === 'exp_standard'){
    const a = getV('p_a', 1);
    const b = getV('p_b', 1);
    xLabel = 'x'; yLabel = 'y = e^x';
    texFormula = `f(x) = ${a > 1 ? a : ''}e^{${b > 1 ? b : ''}x} \\quad,\\quad f'(x) = ${a*b}e^{${b}x} \\quad,\\quad \\lim_{x \\to -\\infty} f(x) = 0`;
    texLabel = `f(x) = ${a}·e^(${b}x)   |   f(0) = ${a}   |   f'(0) = ${(a*b).toFixed(2)}`;
    regimeLabel = `الدالة الأسية النيبيرية متزايدة تماماً وموجبة على ℝ`;
    xMin = -4; xMax = 3;
    yMin = 0; yMax = Math.max(8, a * Math.exp(b * 2.2));

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: a * Math.exp(b * x) });
    }
    curves.push({ points: pts, color: '#2563eb', strokeWidth: 2.8, name: 'f(x) = e^x' });
    asymptotes.push({ y1: 0, y2: 0, x1: xMin, x2: xMax, color: '#dc2626', label: 'المقارب الأفقي y = 0' });
    tangents.push({ x1: -1, y1: a - a*b, x2: 1, y2: a + a*b, color: '#16a34a', label: 'المماس عند x=0' });
    markers.push({ x: 0, y: a, labelX: '0', labelY: `${a}`, color: '#2563eb' });

    badges.push({ text: `f(0) = ${a}`, type: 'primary' });
    badges.push({ text: `f'(x) = ${(a*b).toFixed(1)}·e^(${b}x) > 0`, type: 'success' });
    badges.push({ text: `المقارب الأفقي y = 0 عند -∞`, type: 'danger' });

  } else if(preset === 'exp_decay'){
    const a = getV('p_a', 2);
    const b = getV('p_b', 1);
    xLabel = 'x'; yLabel = 'y = e^(-x)';
    texFormula = `f(x) = ${a}e^{-${b}x} \\quad,\\quad f'(x) = -${a*b}e^{-${b}x} < 0`;
    texLabel = `f(x) = ${a}·e^(-${b}x)   |   المقارب y = 0 عند +∞`;
    regimeLabel = `الدالة الأسية السالبة متناقصة تماماً وموجبة على ℝ`;
    xMin = -1; xMax = 5;
    yMin = 0; yMax = a * 1.5;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: a * Math.exp(-b * x) });
    }
    curves.push({ points: pts, color: '#7c3aed', strokeWidth: 2.8 });
    asymptotes.push({ y1: 0, y2: 0, x1: xMin, x2: xMax, color: '#dc2626', label: 'المقارب y = 0' });
    tangents.push({ x1: -0.5, y1: a + 0.5*a*b, x2: 1, y2: a - a*b, color: '#16a34a' });
    markers.push({ x: 0, y: a, labelX: '0', labelY: `${a}`, color: '#7c3aed' });
    badges.push({ text: `f(0) = ${a}`, type: 'primary' });
    badges.push({ text: `متناقصة تماماً نحو 0`, type: 'warn' });

  } else if(preset === 'ln_standard'){
    const a = getV('p_a', 1);
    const maxVal = getV('p_xmax', 8);
    xLabel = 'x'; yLabel = 'y = ln(x)';
    texFormula = `f(x) = ${a > 1 ? a : ''}\\ln(x) \\quad,\\quad f'(x) = \\frac{${a}}{x} \\quad,\\quad \\lim_{x \\to 0^+} f(x) = -\\infty`;
    texLabel = `f(x) = ${a}·ln(x)   |   f(1) = 0   |   f(e) = ${a}`;
    regimeLabel = `دالة اللوغاريتم النيبيري معرفة على ]0, +∞[ ومستمرة ومتزايدة تماماً`;
    xMin = 0; xMax = maxVal;
    yMin = -3.5; yMax = Math.max(2.5, a * Math.log(maxVal) * 1.2);

    const pts = [];
    for(let i=1; i<=140; i++){
      const x = 0.05 + (i/140)*(xMax - 0.05);
      pts.push({ x, y: a * Math.log(x) });
    }
    curves.push({ points: pts, color: '#16a34a', strokeWidth: 2.8 });
    asymptotes.push({ x1: 0, x2: 0, y1: yMin, y2: yMax, color: '#dc2626', label: 'المقارب العمودي x = 0' });
    tangents.push({ x1: 0, y1: -a, x2: 2.5, y2: 1.5 * a, color: '#2563eb', label: 'المماس عند x=1: y=x-1' });
    markers.push({ x: 1, y: 0, labelX: '1', labelY: '0', color: '#16a34a' });
    markers.push({ x: Math.E, y: a, labelX: 'e ≈ 2.72', labelY: `${a}`, color: '#16a34a' });
    badges.push({ text: `f(1) = 0`, type: 'primary' });
    badges.push({ text: `f(e) = 1`, type: 'success' });
    badges.push({ text: `المقارب العمودي x = 0 عند 0+`, type: 'danger' });

  } else if(preset === 'ln_over_x'){
    xLabel = 'x'; yLabel = 'f(x) = ln(x)/x';
    texFormula = `f(x) = \\frac{\\ln x}{x} \\quad,\\quad f'(x) = \\frac{1 - \\ln x}{x^2} \\quad,\\quad f(e) = \\frac{1}{e} \\approx 0.368`;
    texLabel = `f(x) = ln(x) / x   |   الذروة العظمى عند (e, 1/e)   |   المقارب الأفقي y=0`;
    regimeLabel = `التزايد المقارن الشهير في البكالوريا مع قيمة حدية عظمى عند x = e`;
    xMin = 0; xMax = 10;
    yMin = -1; yMax = 0.6;

    const pts = [];
    for(let i=1; i<=140; i++){
      const x = 0.2 + (i/140)*(xMax - 0.2);
      pts.push({ x, y: Math.log(x) / x });
    }
    curves.push({ points: pts, color: '#d97706', strokeWidth: 2.8 });
    asymptotes.push({ y1: 0, y2: 0, x1: 0, x2: xMax, color: '#dc2626', label: 'المقارب y = 0' });
    tangents.push({ x1: 1.5, y1: 1/Math.E, x2: 4, y2: 1/Math.E, color: '#16a34a', label: 'مماس أفقي' });
    markers.push({ x: Math.E, y: 1/Math.E, labelX: 'e ≈ 2.72', labelY: '1/e ≈ 0.37', color: '#d97706' });
    badges.push({ text: `ذروة عظمى عند x = e`, type: 'primary' });
    badges.push({ text: `lim (ln x / x) = 0 عند +∞`, type: 'success' });

  } else if(preset === 'x_exp_x'){
    xLabel = 'x'; yLabel = 'f(x) = x·e^x';
    texFormula = `f(x) = x e^x \\quad,\\quad f'(x) = (x + 1)e^x \\quad,\\quad f(-1) = -\\frac{1}{e} \\approx -0.368`;
    texLabel = `f(x) = x · e^x   |   قيمة حدية صغرى عند (-1, -1/e)   |   المقارب y=0`;
    regimeLabel = `دراسة إشارة وتغيرات f(x) = x·e^x مع نهاية شهيرة عند -∞`;
    xMin = -5; xMax = 2;
    yMin = -0.6; yMax = 2.5;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: x * Math.exp(x) });
    }
    curves.push({ points: pts, color: '#0ea5e9', strokeWidth: 2.8 });
    asymptotes.push({ y1: 0, y2: 0, x1: xMin, x2: xMax, color: '#dc2626', label: 'المقارب y = 0 عند -∞' });
    tangents.push({ x1: -2, y1: -1/Math.E, x2: 0, y2: -1/Math.E, color: '#16a34a' });
    markers.push({ x: -1, y: -1/Math.E, labelX: '-1', labelY: '-1/e ≈ -0.37', color: '#0ea5e9' });
    badges.push({ text: `ذروة دنيا عند x = -1`, type: 'primary' });
    badges.push({ text: `lim x·e^x = 0 عند -∞`, type: 'success' });

  } else if(preset === 'logistic'){
    const L = getV('p_L', 1);
    const k = getV('p_k', 1);
    xLabel = 'x'; yLabel = 'f(x)';
    texFormula = `f(x) = \\frac{${L}}{1 + e^{-${k}x}} \\quad,\\quad \\lim_{x \\to -\\infty} f(x) = 0 \\quad,\\quad \\lim_{x \\to +\\infty} f(x) = ${L}`;
    texLabel = `الدالة اللوجستية (Sigmoïde)   |   نقطة انعطاف عند (0, ${L/2})`;
    regimeLabel = `منحنى بياني على شكل S مع مستقيمين مقاربين أفقيين y=0 و y=L`;
    xMin = -6; xMax = 6;
    yMin = 0; yMax = L * 1.25;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: L / (1 + Math.exp(-k * x)) });
    }
    curves.push({ points: pts, color: '#4f46e5', strokeWidth: 2.8 });
    asymptotes.push({ y1: 0, y2: 0, x1: xMin, x2: xMax, color: '#dc2626', label: 'y = 0' });
    asymptotes.push({ y1: L, y2: L, x1: xMin, x2: xMax, color: '#dc2626', label: `y = ${L}` });
    markers.push({ x: 0, y: L/2, labelX: '0', labelY: `${L/2} (نقطة انعطاف)`, color: '#4f46e5' });
    badges.push({ text: `مقاربان: y=0 و y=${L}`, type: 'danger' });
    badges.push({ text: `نقطة انعطاف عند x = 0`, type: 'primary' });

  } else if(preset === 'x_carre'){
    const a = getV('p_a', 1);
    const b = getV('p_b', 0);
    const c = getV('p_c', 0);
    const xs = -b / (2 * a);
    const ys = c - (b * b) / (4 * a);
    xLabel = 'x'; yLabel = 'f(x) = ax² + bx + c';
    texFormula = `f(x) = ${a}x^2 ${b>=0?'+':''}${b}x ${c>=0?'+':''}${c} \\quad,\\quad S(${xs.toFixed(2)}, ${ys.toFixed(2)})`;
    texLabel = `قطع مكافئ ذروته S(${xs.toFixed(2)}, ${ys.toFixed(2)})`;
    regimeLabel = (a > 0) ? `قطع مكافئ مفتوح نحو الأعلى (a > 0)` : `قطع مكافئ مفتوح نحو الأسفل (a < 0)`;
    xMin = xs - 4; xMax = xs + 4;
    yMin = Math.min(-2, ys - 2);
    yMax = Math.max(10, ys + 10);

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: a * x * x + b * x + c });
    }
    curves.push({ points: pts, color: '#2563eb', strokeWidth: 2.8 });
    markers.push({ x: xs, y: ys, labelX: `${xs.toFixed(1)}`, labelY: `${ys.toFixed(1)}`, color: '#dc2626' });
    badges.push({ text: `الذروة S(${xs.toFixed(2)}, ${ys.toFixed(2)})`, type: 'primary' });
    badges.push({ text: `محور التناظر: x = ${xs.toFixed(2)}`, type: 'success' });

  } else if(preset === 'x_cube'){
    const a = getV('p_a', 1);
    xLabel = 'x'; yLabel = 'f(x) = a·x³';
    texFormula = `f(x) = ${a}x^3 \\quad,\\quad f'(x) = ${3*a}x^2 \\ge 0`;
    texLabel = `دالة المكعب f(x) = ${a}x³   |   نقطة انعطاف عند O(0,0)`;
    regimeLabel = `دالة فردية متناظرة بالنسبة إلى المبدأ O(0,0)`;
    xMin = -2.5; xMax = 2.5;
    yMin = -8 * Math.abs(a); yMax = 8 * Math.abs(a);

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: a * x * x * x });
    }
    curves.push({ points: pts, color: '#9333ea', strokeWidth: 2.8 });
    tangents.push({ x1: -1, y1: 0, x2: 1, y2: 0, color: '#16a34a', label: 'مماس أفقي في المبدأ' });
    markers.push({ x: 0, y: 0, labelX: '0', labelY: '0', color: '#9333ea' });
    badges.push({ text: `مركز التناظر O(0,0)`, type: 'primary' });
    badges.push({ text: `نقطة انعطاف أفقية عند (0,0)`, type: 'success' });

  } else if(preset === 'poly3_extremums'){
    const a = getV('p_a', 3);
    const xExt = Math.sqrt(a / 3);
    const yMaxVal = Math.pow(xExt, 3) - a * xExt; // négatif
    xLabel = 'x'; yLabel = 'f(x) = x³ - ax';
    texFormula = `f(x) = x^3 - ${a}x \\quad,\\quad f'(x) = 3x^2 - ${a} = 3(x - ${xExt.toFixed(2)})(x + ${xExt.toFixed(2)})`;
    texLabel = `كثير حدود درجة 3   |   ذروة عظمى عند (-${xExt.toFixed(2)}, ${(-yMaxVal).toFixed(2)}) وذروة دنيا عند (${xExt.toFixed(2)}, ${(yMaxVal).toFixed(2)})`;
    regimeLabel = `كثير حدود بدرجتين مع قيمتين حديتين ونقطة انعطاف في المبدأ O`;
    xMin = -3; xMax = 3;
    yMin = yMaxVal * 1.5; yMax = -yMaxVal * 1.5;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: x * x * x - a * x });
    }
    curves.push({ points: pts, color: '#2563eb', strokeWidth: 2.8 });
    tangents.push({ x1: -xExt - 0.8, y1: -yMaxVal, x2: -xExt + 0.8, y2: -yMaxVal, color: '#16a34a' });
    tangents.push({ x1: xExt - 0.8, y1: yMaxVal, x2: xExt + 0.8, y2: yMaxVal, color: '#16a34a' });
    markers.push({ x: -xExt, y: -yMaxVal, labelX: `-${xExt.toFixed(1)}`, labelY: `${(-yMaxVal).toFixed(1)}`, color: '#16a34a' });
    markers.push({ x: xExt, y: yMaxVal, labelX: `${xExt.toFixed(1)}`, labelY: `${(yMaxVal).toFixed(1)}`, color: '#dc2626' });
    badges.push({ text: `ذروة عظمى عند x = -${xExt.toFixed(2)}`, type: 'primary' });
    badges.push({ text: `ذروة دنيا عند x = +${xExt.toFixed(2)}`, type: 'warn' });

  } else if(preset === 'hyperbole'){
    const k = getV('p_k', 1);
    xLabel = 'x'; yLabel = 'f(x) = k/x';
    texFormula = `f(x) = \\frac{${k}}{x} \\quad,\\quad f'(x) = -\\frac{${k}}{x^2} < 0`;
    texLabel = `دالة المقلوب (قطع زائد)   |   مقاربان متعامدان x=0 و y=0`;
    regimeLabel = `دالة فردية متناقصة تماماً على كل من ]-∞, 0[ و ]0, +∞[`;
    xMin = -6; xMax = 6;
    yMin = -6; yMax = 6;

    // Branche gauche
    const pts1 = [];
    for(let i=0; i<=70; i++){
      const x = -6 + (i/70)*5.8;
      pts1.push({ x, y: k / x });
    }
    curves.push({ points: pts1, color: '#ea580c', strokeWidth: 2.8 });

    // Branche droite
    const pts2 = [];
    for(let i=0; i<=70; i++){
      const x = 0.2 + (i/70)*5.8;
      pts2.push({ x, y: k / x });
    }
    curves.push({ points: pts2, color: '#ea580c', strokeWidth: 2.8 });

    asymptotes.push({ y1: 0, y2: 0, x1: -6, x2: 6, color: '#dc2626', label: 'y = 0' });
    asymptotes.push({ x1: 0, x2: 0, y1: -6, y2: 6, color: '#dc2626', label: 'x = 0' });
    badges.push({ text: `مقاربان: x=0 و y=0`, type: 'danger' });
    badges.push({ text: `مركز التناظر: O(0,0)`, type: 'primary' });

  } else if(preset === 'homographique'){
    const a = getV('p_a', 2);
    const b = getV('p_b', 1);
    const c = getV('p_c', 1);
    const d = getV('p_d', -1);
    const xAsymp = -d / c;
    const yAsymp = a / c;
    xLabel = 'x'; yLabel = 'f(x)';
    texFormula = `f(x) = \\frac{${a}x ${b>=0?'+':''}${b}}{${c}x ${d>=0?'+':''}${d}} \\quad,\\quad \\Omega(${xAsymp.toFixed(1)}, ${yAsymp.toFixed(1)})`;
    texLabel = `دالة تناظرية   |   مركز التناظر Ω(${xAsymp.toFixed(1)}, ${yAsymp.toFixed(1)})   |   مقاربان x=${xAsymp.toFixed(1)} و y=${yAsymp.toFixed(1)}`;
    regimeLabel = `دالة ناطقة تناظرية ذات قطعين زائدين متناظرين بالنسبة لـ Ω`;
    xMin = xAsymp - 6; xMax = xAsymp + 6;
    yMin = yAsymp - 6; yMax = yAsymp + 6;

    const pts1 = [];
    for(let i=0; i<=70; i++){
      const x = xMin + (i/70)*5.7;
      pts1.push({ x, y: (a * x + b) / (c * x + d) });
    }
    curves.push({ points: pts1, color: '#0891b2', strokeWidth: 2.8 });

    const pts2 = [];
    for(let i=0; i<=70; i++){
      const x = (xAsymp + 0.3) + (i/70)*5.7;
      pts2.push({ x, y: (a * x + b) / (c * x + d) });
    }
    curves.push({ points: pts2, color: '#0891b2', strokeWidth: 2.8 });

    asymptotes.push({ y1: yAsymp, y2: yAsymp, x1: xMin, x2: xMax, color: '#dc2626', label: `y = ${yAsymp.toFixed(1)}` });
    asymptotes.push({ x1: xAsymp, x2: xAsymp, y1: yMin, y2: yMax, color: '#dc2626', label: `x = ${xAsymp.toFixed(1)}` });
    markers.push({ x: xAsymp, y: yAsymp, labelX: `${xAsymp.toFixed(1)}`, labelY: `${yAsymp.toFixed(1)}`, color: '#0891b2' });
    badges.push({ text: `مركز التناظر Ω(${xAsymp.toFixed(1)}, ${yAsymp.toFixed(1)})`, type: 'primary' });
    badges.push({ text: `المقارب العمودي x = ${xAsymp.toFixed(1)}`, type: 'danger' });
    badges.push({ text: `المقارب الأفقي y = ${yAsymp.toFixed(1)}`, type: 'danger' });

  } else if(preset === 'asymptote_oblique'){
    const a = getV('p_a', 1);
    const b = getV('p_b', -1);
    const x0 = getV('p_x0', -1);
    xLabel = 'x'; yLabel = 'f(x)';
    texFormula = `f(x) = ${a}x ${b>=0?'+':''}${b} + \\frac{1}{x ${-x0>=0?'+':''}${-x0}} \\quad,\\quad (\\Delta): y = ${a}x ${b>=0?'+':''}${b}`;
    texLabel = `دالة ناطقة بمقارب مائل (Δ): y = ${a}x ${b>=0?'+':''}${b} ومقارب عمودي x = ${x0}`;
    regimeLabel = `منحنى دالة يقارب المستقيم المائل عند +∞ و -∞`;
    xMin = x0 - 5; xMax = x0 + 5;
    yMin = -8; yMax = 8;

    const pts1 = [], pts2 = [];
    for(let i=0; i<=70; i++){
      const x = xMin + (i/70)*(x0 - 0.2 - xMin);
      pts1.push({ x, y: a * x + b + 1 / (x - x0) });
    }
    for(let i=0; i<=70; i++){
      const x = (x0 + 0.2) + (i/70)*(xMax - x0 - 0.2);
      pts2.push({ x, y: a * x + b + 1 / (x - x0) });
    }
    curves.push({ points: pts1, color: '#2563eb', strokeWidth: 2.8 });
    curves.push({ points: pts2, color: '#2563eb', strokeWidth: 2.8 });

    // Asymptote oblique
    asymptotes.push({ x1: xMin, y1: a * xMin + b, x2: xMax, y2: a * xMax + b, color: '#16a34a', label: `(Δ): y = ${a}x ${b>=0?'+':''}${b}` });
    asymptotes.push({ x1: x0, x2: x0, y1: yMin, y2: yMax, color: '#dc2626', label: `x = ${x0}` });
    badges.push({ text: `مقارب مائل: y = ${a}x ${b>=0?'+':''}${b}`, type: 'success' });
    badges.push({ text: `مقارب عمودي: x = ${x0}`, type: 'danger' });

  } else if(preset === 'sinus' || preset === 'cosinus'){
    const isSin = (preset === 'sinus');
    const A = getV('p_A', 1);
    const omega = getV('p_omega', 1);
    const T = (2 * Math.PI / omega).toFixed(2);
    xLabel = 'x (rad)'; yLabel = isSin ? 'f(x) = sin(x)' : 'f(x) = cos(x)';
    texFormula = isSin ? `f(x) = ${A}\\sin(${omega}x) \\quad,\\quad T = \\frac{2\\pi}{${omega}} = ${T}` : `f(x) = ${A}\\cos(${omega}x) \\quad,\\quad T = ${T}`;
    texLabel = `${isSin ? 'دالة الجيب' : 'دالة جيب التمام'}   |   السعة A = ${A}   |   الدور T = ${T}`;
    regimeLabel = isSin ? `دالة فردية دورية دورها T = ${T}` : `دالة زوجية دورية دورها T = ${T}`;
    xMin = -2 * Math.PI; xMax = 2 * Math.PI;
    yMin = -A * 1.4; yMax = A * 1.4;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: isSin ? A * Math.sin(omega * x) : A * Math.cos(omega * x) });
    }
    curves.push({ points: pts, color: isSin ? '#059669' : '#0284c7', strokeWidth: 2.8 });
    asymptotes.push({ y1: A, y2: A, x1: xMin, x2: xMax, color: '#94a3b8', label: `+A = ${A}` });
    asymptotes.push({ y1: -A, y2: -A, x1: xMin, x2: xMax, color: '#94a3b8', label: `-A = -${A}` });
    badges.push({ text: `السعة A = ${A}`, type: 'primary' });
    badges.push({ text: `الدور T = ${T} rad`, type: 'success' });

  } else if(preset === 'tangente'){
    xLabel = 'x (rad)'; yLabel = 'y = tan(x)';
    texFormula = `f(x) = \\tan(x) = \\frac{\\sin x}{\\cos x} \\quad,\\quad f'(x) = 1 + \\tan^2 x = \\frac{1}{\\cos^2 x}`;
    texLabel = `دالة الظل f(x) = tan(x)   |   دورية دورها π`;
    regimeLabel = `دالة فردية متزايدة تماماً على كل مجال من مجالات تعريفها`;
    xMin = -Math.PI * 0.48; xMax = Math.PI * 0.48;
    yMin = -5; yMax = 5;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = xMin + (i/140)*(xMax - xMin);
      pts.push({ x, y: Math.tan(x) });
    }
    curves.push({ points: pts, color: '#f59e0b', strokeWidth: 2.8 });
    asymptotes.push({ x1: -Math.PI/2, x2: -Math.PI/2, y1: -5, y2: 5, color: '#dc2626', label: 'x = -π/2' });
    asymptotes.push({ x1: Math.PI/2, x2: Math.PI/2, y1: -5, y2: 5, color: '#dc2626', label: 'x = π/2' });
    badges.push({ text: `المقاربان: x = ±π/2`, type: 'danger' });
    badges.push({ text: `دورية دورها π`, type: 'primary' });

  } else if(preset === 'suite_recurrente'){
    const u0 = getV('p_u0', 1);
    const a = getV('p_a', 0.5);
    const b = getV('p_b', 2);
    const L = (a !== 1) ? b / (1 - a) : null;
    xLabel = 'x (u_n)'; yLabel = 'y (u_{n+1})';
    texFormula = `u_{n+1} = ${a}u_n + ${b} \\quad,\\quad u_0 = ${u0} \\quad \\Longrightarrow \\quad \\lim u_n = ${L !== null ? L.toFixed(2) : '\\infty'}`;
    texLabel = `التمثيل البياني لحدود متتالية تراجعية على محور الفواصل باستعمال y = x`;
    regimeLabel = `طريقة السلم / المنصف الأول لتمثيل الحدود u₀, u₁, u₂, u₃`;
    xMin = Math.min(-1, Math.min(u0, L||0) - 2);
    xMax = Math.max(7, Math.max(u0, L||0) + 3);
    yMin = xMin; yMax = xMax;

    // Droite y = x (Première bissectrice)
    const ptsBissectrice = [{ x: xMin, y: xMin }, { x: xMax, y: xMax }];
    curves.push({ points: ptsBissectrice, color: '#dc2626', strokeWidth: 2, name: 'y = x' });

    // Droite y = ax + b
    const ptsF = [{ x: xMin, y: a * xMin + b }, { x: xMax, y: a * xMax + b }];
    curves.push({ points: ptsF, color: '#2563eb', strokeWidth: 2.8, name: `y = ${a}x + ${b}` });

    // Escalier / Toile d'araignée
    let curX = u0;
    const stairPts = [{ x: curX, y: 0 }];
    markers.push({ x: curX, y: 0, labelX: 'u₀', color: '#16a34a' });

    for(let step = 0; step < 4; step++){
      const nextY = a * curX + b;
      stairPts.push({ x: curX, y: nextY }); // vertical vers la courbe
      stairPts.push({ x: nextY, y: nextY }); // horizontal vers y = x
      curX = nextY;
      markers.push({ x: curX, y: 0, labelX: `u${step+1}`, color: '#16a34a' });
    }
    curves.push({ points: stairPts, color: '#16a34a', strokeWidth: 2.2, strokeDashArray: [4, 4] });

    if(L !== null){
      markers.push({ x: L, y: L, labelX: `L=${L.toFixed(1)}`, labelY: `${L.toFixed(1)}`, color: '#7c3aed' });
      badges.push({ text: `نقطة الصمود / النهاية L = ${L.toFixed(2)}`, type: 'primary' });
    }
    badges.push({ text: `u₀ = ${u0}`, type: 'success' });
    badges.push({ text: `المنصف الأول: y = x`, type: 'danger' });

  } else if(preset === 'racine_carree'){
    const maxVal = getV('p_xmax', 8);
    xLabel = 'x'; yLabel = 'y = √x';
    texFormula = `f(x) = \\sqrt{x} \\quad,\\quad f'(x) = \\frac{1}{2\\sqrt{x}} \\quad,\\quad D_f = [0, +\\infty[`;
    texLabel = `دالة الجذر التربيعي   |   نصف مماس شاقولي في المبدأ O(0,0)`;
    regimeLabel = `دالة متزايدة تماماً على [0, +∞[ وقابلة للاشتقاق على ]0, +∞[`;
    xMin = 0; xMax = maxVal;
    yMin = 0; yMax = Math.sqrt(maxVal) * 1.35;

    const pts = [];
    for(let i=0; i<=140; i++){
      const x = (i/140)*xMax;
      pts.push({ x, y: Math.sqrt(x) });
    }
    curves.push({ points: pts, color: '#059669', strokeWidth: 2.8 });
    tangents.push({ x1: 0, y1: 0, x2: 0, y2: 2, color: '#dc2626', label: 'نصف مماس عمودي في (0,0)' });
    markers.push({ x: 1, y: 1, labelX: '1', labelY: '1', color: '#059669' });
    markers.push({ x: 4, y: 2, labelX: '4', labelY: '2', color: '#059669' });
    badges.push({ text: `f(0) = 0`, type: 'primary' });
    badges.push({ text: `نصف مماس شاقولي عند x = 0`, type: 'danger' });

  } else if(preset === 'valeur_absolue'){
    const a = getV('p_a', 1);
    xLabel = 'x'; yLabel = 'f(x) = a·|x|';
    texFormula = `f(x) = ${a}|x| = \\begin{cases} ${a}x & x \\ge 0 \\\\ -${a}x & x < 0 \\end{cases}`;
    texLabel = `دالة القيمة المطلقة f(x) = ${a}|x|   |   نقطة زاوية عند O(0,0)`;
    regimeLabel = `دالة زوجية غير قابلة للاشتقاق عند 0 (تقبل نصفي مماسين)`;
    xMin = -4; xMax = 4;
    yMin = 0; yMax = a * 4.5;

    const pts = [{ x: -4, y: a * 4 }, { x: 0, y: 0 }, { x: 4, y: a * 4 }];
    curves.push({ points: pts, color: '#ec4899', strokeWidth: 2.8 });
    markers.push({ x: 0, y: 0, labelX: '0', labelY: '0 (نقطة زاوية)', color: '#ec4899' });
    badges.push({ text: `نقطة زاوية عند x = 0`, type: 'danger' });
    badges.push({ text: `نصفا مماسين بمعاملي توجيه ±${a}`, type: 'primary' });

  // ══════════════════════════════════════════════════════════
  // دالة رياضية حرة
  // ══════════════════════════════════════════════════════════
  } else if(preset === 'custom'){
    const expr = document.getElementById('p_custom')?.value || 'exp(x) - 2*x';
    xMin = getV('p_xmin', -3);
    xMax = getV('p_xmax', 3);
    xLabel = 'x'; yLabel = 'f(x)';
    texFormula = `f(x) = ${expr}`;
    texLabel = `f(x) = ${expr}`;
    regimeLabel = `دالة رياضية حرة يحددها الأستاذ`;

    let calculatedPts = [];
    let calcMinY = Infinity, calcMaxY = -Infinity;
    const SAFE_MATH_EXPR = /^[0-9x\s\+\-\*/\(\)\.\,\^eEpiIqrtsoacnlgbhktuydf_]+$/;
    if (!SAFE_MATH_EXPR.test(expr)) {
      showToast('⚠️ المعادلة تحتوي على رموز غير مسموح بها — يُسمح فقط بالعمليات الرياضية');
      calculatedPts = [{x:xMin, y:0}, {x:xMax, y:0}];
      calcMinY = 0; calcMaxY = 1;
    } else {
      try {
        const fn = new Function('x', 'Math', `with(Math){ return (${expr}); }`);
        for(let i=0; i<=140; i++){
          const x = xMin + (i/140) * (xMax - xMin);
          let val = fn(x, Math);
          if(!isNaN(val) && isFinite(val)){
            calcMinY = Math.min(calcMinY, val);
            calcMaxY = Math.max(calcMaxY, val);
            calculatedPts.push({ x, y: val });
          }
        }
      } catch(e){
        calculatedPts = [{x:xMin, y:0}, {x:xMax, y:xMax}];
        calcMinY = 0; calcMaxY = xMax;
      }
    }

    if(calcMinY === Infinity) { calcMinY = 0; calcMaxY = 10; }
    yMin = (calcMinY < 0) ? calcMinY * 1.15 : 0;
    yMax = (calcMaxY > 0) ? calcMaxY * 1.15 : 10;
    if(yMin === yMax) { yMin -= 1; yMax += 1; }

    curves.push({ points: calculatedPts, color: '#2563eb', strokeWidth: 2.8 });
    badges.push({ text: `دالة حرة قابلة للإدراج على اللوحة`, type: 'primary' });
  }

  // ══════════════════════════════════════════════════════════
  // GÉOMÉTRIE DU CANVAS & CONVERSION COORDONNÉES
  // ══════════════════════════════════════════════════════════
  const ox = 95; // Marge confortable pour les étiquettes de l'axe Y
  const graphW = w - 145; // Marge pour l'étiquette de l'axe X
  const graphH = h - 65;
  const totalYSpan = (yMax - yMin) || 1;
  const totalXSpan = (xMax - xMin) || 1;

  // Calcul de la position de l'axe y = 0
  let oy;
  if(yMin < 0){
    oy = 30 + ((yMax - 0) / totalYSpan) * graphH;
  } else {
    oy = h - 35;
  }

  const toPxX = (x) => ox + ((x - xMin) / totalXSpan) * (graphW - 15);
  const toPxY = (y) => oy - ((y - 0) / totalYSpan) * graphH;

  // 1. Grille millimétrée
  if(showGrid){
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for(let gx = ox + 30; gx < ox + graphW; gx += 30){
      ctx.beginPath(); ctx.moveTo(gx, 20); ctx.lineTo(gx, h - 20); ctx.stroke();
    }
    for(let gy = 25; gy < h - 20; gy += 25){
      ctx.beginPath(); ctx.moveTo(ox - 10, gy); ctx.lineTo(ox + graphW, gy); ctx.stroke();
    }
  }

  // 2. Axes orthogonaux
  ctx.strokeStyle = isDark ? '#94a3b8' : '#334155';
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 2;

  // Axe X
  ctx.beginPath(); ctx.moveTo(ox - 10, oy); ctx.lineTo(ox + graphW, oy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox + graphW, oy); ctx.lineTo(ox + graphW - 8, oy - 5); ctx.lineTo(ox + graphW - 8, oy + 5); ctx.fill();

  // Axe Y
  const yAxisTop = 22;
  const yAxisBottom = (yMin < 0) ? h - 20 : oy + 10;
  ctx.beginPath(); ctx.moveTo(ox, yAxisBottom); ctx.lineTo(ox, yAxisTop); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox, yAxisTop); ctx.lineTo(ox - 5, yAxisTop + 8); ctx.lineTo(ox + 5, yAxisTop + 8); ctx.fill();

  // 3. Asymptotes
  if(showAsymptote && asymptotes.length){
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    asymptotes.forEach(as => {
      const py = toPxY(as.y1);
      ctx.beginPath(); ctx.moveTo(ox, py); ctx.lineTo(ox + graphW - 10, py); ctx.stroke();
      if(as.label){
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(cleanMathDisplay(as.label), ox + graphW - 15, py - 4);
      }
    });
    ctx.setLineDash([]);
  }

  // 4. Tangente à t=0
  if(showTangent && tangents.length){
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    tangents.forEach(tg => {
      const p1x = toPxX(tg.x1), p1y = toPxY(tg.y1);
      const p2x = toPxX(tg.x2), p2y = toPxY(tg.y2);
      ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // 5. Points caractéristiques et projections
  if(showMarkers && markers.length){
    markers.forEach(mk => {
      const px = toPxX(mk.x);
      const py = toPxY(mk.y);
      // Projections pointillés
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      // vers axe X
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, oy); ctx.stroke();
      // vers axe Y
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ox, py); ctx.stroke();
      ctx.setLineDash([]);

      // Point cercle
      ctx.fillStyle = mk.color || '#2563eb';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 2*Math.PI); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();

      // Textes des marqueurs parfaitement positionnés sans collision
      ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
      ctx.font = 'bold 11px Inter, sans-serif';
      if(mk.labelX){
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(cleanMathDisplay(mk.labelX), px, oy + 8);
      }
      if(mk.labelY){
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(cleanMathDisplay(mk.labelY), ox - 10, py);
      }
    });
  }

  // 6. Courbes physiques
  curves.forEach(c => {
    if(!c.points || c.points.length < 2) return;
    ctx.strokeStyle = c.color || '#2563eb';
    ctx.lineWidth = c.strokeWidth || 2.8;
    if(c.strokeDash) ctx.setLineDash(c.strokeDash);
    else ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(toPxX(c.points[0].x), toPxY(c.points[0].y));
    for(let i=1; i<c.points.length; i++){
      ctx.lineTo(toPxX(c.points[i].x), toPxY(c.points[i].y));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // 7. Labels des axes et origine
  ctx.fillStyle = isDark ? '#f1f5f9' : '#1e293b';
  ctx.font = 'bold 12px Inter, sans-serif';
  // Axe X : à droite de la flèche
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(xLabel, ox + graphW + 8, oy);
  // Axe Y : à gauche du sommet de la flèche
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(yLabel, ox - 10, yAxisTop);
  // Origine O
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('O', ox - 10, oy + 8);

  // Mise à jour de la carte pédagogique en bas avec KaTeX
  const fTex = document.getElementById('plotterTexFormula');
  const fReg = document.getElementById('plotterRegimeBadge');
  const fBadges = document.getElementById('plotterFactBadges');
  if(fTex){
    if(window.katex && typeof katex.renderToString === 'function'){
      try {
        fTex.innerHTML = katex.renderToString(texFormula || texLabel, { throwOnError: false });
      } catch(e){
        fTex.textContent = cleanMathDisplay(texLabel);
      }
    } else {
      fTex.textContent = cleanMathDisplay(texLabel);
    }
  }
  if(fReg) fReg.textContent = regimeLabel;
  if(fBadges){
    fBadges.innerHTML = badges.map(b => `<span class="plot-badge ${b.type || 'primary'}">${b.text}</span>`).join('');
  }

  // Sauvegarder pour injection Fabric vectorielle
  currentPlotData = {
    curves: curves.map(c => ({
      points: c.points.map(pt => ({ x: toPxX(pt.x), y: toPxY(pt.y) })),
      color: c.color, strokeWidth: c.strokeWidth, strokeDash: c.strokeDash
    })),
    asymptotes: asymptotes.map(as => ({
      y1: toPxY(as.y1), y2: toPxY(as.y2), color: as.color, label: as.label
    })),
    tangents: tangents.map(tg => ({
      x1: toPxX(tg.x1), y1: toPxY(tg.y1), x2: toPxX(tg.x2), y2: toPxY(tg.y2), color: tg.color
    })),
    markers: markers.map(mk => ({
      px: toPxX(mk.x), py: toPxY(mk.y), labelX: mk.labelX, labelY: mk.labelY, color: mk.color, projX: true, projY: true
    })),
    xLabel, yLabel, texLabel: cleanMathDisplay(texLabel), ox, oy, graphW, graphH,
    showTangent, showAsymptote, showMarkers, showGrid
  };
}

function insertPlotToWhiteboard(){
  if(!currentPlotData || !currentPlotData.curves || !currentPlotData.curves.length){
    closePlotterModal();
    return;
  }
  const d = currentPlotData;
  const isDark = document.getElementById('board-body')?.dataset.theme === 'dark' || document.getElementById('board-body')?.classList.contains('dark');
  const sc = cpicker ? cpicker.value : (isDark ? '#e2e8f0' : '#334155');
  const items = [];

  // Axes vectoriels X et Y
  items.push(new fabric.Line([0, 0, d.graphW, 0], { stroke: sc, strokeWidth: 2 }));
  items.push(new fabric.Triangle({ left: d.graphW, top: 0, originX:'center', originY:'center', angle: 90, width: 8, height: 10, fill: sc }));
  // Étiquette de l'axe X (à droite de la flèche, jamais de collision)
  items.push(new fabric.IText(d.xLabel, {
    left: d.graphW + 12, top: 0,
    originX: 'left', originY: 'center',
    fontSize: 13, fill: sc, fontStyle: 'italic', fontWeight: 'bold'
  }));

  const yMinRel = -d.graphH;
  const yMaxRel = (d.oy < 200) ? (200 - d.oy) : 0;
  items.push(new fabric.Line([0, yMaxRel, 0, yMinRel], { stroke: sc, strokeWidth: 2 }));
  items.push(new fabric.Triangle({ left: 0, top: yMinRel, originX:'center', originY:'center', angle: 0, width: 8, height: 10, fill: sc }));
  // Étiquette de l'axe Y (à gauche de la flèche, jamais de collision avec la formule ou la flèche)
  items.push(new fabric.IText(d.yLabel, {
    left: -12, top: yMinRel,
    originX: 'right', originY: 'center',
    fontSize: 13, fill: sc, fontStyle: 'italic', fontWeight: 'bold'
  }));
  // Origine O (dans le 3e quadrant, dégagée des axes)
  items.push(new fabric.IText('O', {
    left: -12, top: 10,
    originX: 'right', originY: 'top',
    fontSize: 13, fill: sc, fontWeight: 'bold'
  }));

  // Asymptotes
  if(d.showAsymptote && d.asymptotes){
    d.asymptotes.forEach(as => {
      const relY = as.y1 - d.oy;
      items.push(new fabric.Line([0, relY, d.graphW - 10, relY], { stroke: as.color || '#dc2626', strokeWidth: 1.6, strokeDashArray: [6, 4] }));
      if(as.label){
        const asCln = cleanMathDisplay(as.label);
        items.push(new fabric.IText(asCln, {
          left: d.graphW - 10,
          top: relY - 8,
          originX: 'right',
          originY: 'bottom',
          fontSize: 11,
          fill: as.color || '#dc2626',
          fontWeight: 'bold'
        }));
      }
    });
  }

  // Tangentes
  if(d.showTangent && d.tangents){
    d.tangents.forEach(tg => {
      items.push(new fabric.Line([
        tg.x1 - d.ox, tg.y1 - d.oy,
        tg.x2 - d.ox, tg.y2 - d.oy
      ], { stroke: tg.color || '#16a34a', strokeWidth: 1.8, strokeDashArray: [5, 4] }));
    });
  }

  // Points caractéristiques et projections
  if(d.showMarkers && d.markers){
    d.markers.forEach(mk => {
      const rx = mk.px - d.ox;
      const ry = mk.py - d.oy;
      // Lignes de rappel
      items.push(new fabric.Line([rx, ry, rx, 0], { stroke: '#94a3b8', strokeWidth: 1.2, strokeDashArray: [3, 3] }));
      items.push(new fabric.Line([rx, ry, 0, ry], { stroke: '#94a3b8', strokeWidth: 1.2, strokeDashArray: [3, 3] }));
      // Point
      items.push(new fabric.Circle({ left: rx, top: ry, radius: 4.5, originX: 'center', originY: 'center', fill: mk.color || '#2563eb', stroke: '#ffffff', strokeWidth: 1.5 }));
      // Labels
      if(mk.labelX){
        items.push(new fabric.IText(cleanMathDisplay(mk.labelX), {
          left: rx,
          top: 14,
          originX: 'center',
          originY: 'top',
          fontSize: 11,
          fill: isDark ? '#cbd5e1' : '#475569',
          fontWeight: 'bold'
        }));
      }
      if(mk.labelY){
        items.push(new fabric.IText(cleanMathDisplay(mk.labelY), {
          left: -10,
          top: ry,
          originX: 'right',
          originY: 'center',
          fontSize: 11,
          fill: isDark ? '#cbd5e1' : '#475569',
          fontWeight: 'bold'
        }));
      }
    });
  }

  // Courbes vectorielles
  d.curves.forEach(c => {
    if(!c.points || c.points.length < 2) return;
    let pathD = `M ${c.points[0].x - d.ox} ${c.points[0].y - d.oy}`;
    for(let i=1; i<c.points.length; i++){
      pathD += ` L ${c.points[i].x - d.ox} ${c.points[i].y - d.oy}`;
    }
    const curvePath = new fabric.Path(pathD, {
      stroke: c.color || '#2563eb',
      strokeWidth: c.strokeWidth || 2.8,
      strokeDashArray: c.strokeDash || null,
      fill: '',
      selectable: false
    });
    items.push(curvePath);
  });

  // Titre & Formule (Pill Card moderne au-dessus du graphe, parfaitement centrée)
  const cleanTitle = cleanMathDisplay(d.texLabel);
  if(cleanTitle){
    const approxW = Math.max(260, Math.min(d.graphW + 80, cleanTitle.length * 8.2 + 40));
    const bannerTop = yMinRel - 40;
    const bannerLeft = d.graphW / 2;

    const bannerBg = isDark ? '#1e293b' : '#f8fafc';
    const bannerBorder = isDark ? '#60a5fa' : '#3b82f6';
    const bannerTextColor = isDark ? '#93c5fd' : '#1e40af';

    items.push(new fabric.Rect({
      left: bannerLeft,
      top: bannerTop,
      originX: 'center',
      originY: 'center',
      width: approxW,
      height: 34,
      rx: 17,
      ry: 17,
      fill: bannerBg,
      stroke: bannerBorder,
      strokeWidth: 1.5,
      shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.08)', blur: 4, offsetX: 0, offsetY: 2 })
    }));

    items.push(new fabric.IText(cleanTitle, {
      left: bannerLeft,
      top: bannerTop,
      originX: 'center',
      originY: 'center',
      fontSize: 13,
      fill: bannerTextColor,
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      fontWeight: 'bold'
    }));
  }

  const center = (canvas.getVpCenter && typeof canvas.getVpCenter === 'function') 
    ? canvas.getVpCenter() 
    : { x: canvas.width / 2, y: canvas.height / 2 };

  const group = new fabric.Group(items, {
    left: center.x,
    top: center.y,
    originX: 'center',
    originY: 'center',
    selectable: true
  });

  canvas.add(group);
  canvas.setActiveObject(group);
  canvas.renderAll();
  saveState();
  closePlotterModal();
  showToast('✓ تم إدراج المنحنى والمعالم البيداغوجية بنجاح على اللوحة');
}

/* ══════════════════════════════════════════════════════════
   8. CALCULATRICE SCIENTIFIQUE RAPIDE
   ══════════════════════════════════════════════════════════ */
const calcOverlay = document.getElementById('calcOverlay');
let calcExprStr = '';

function openCalcModal(){
  if(!calcOverlay) return;
  calcOverlay.classList.add('show');
}

function closeCalcModal(){
  if(calcOverlay) calcOverlay.classList.remove('show');
}

function calcAppend(val){
  calcExprStr += val;
  document.getElementById('calcExpr').textContent = calcExprStr;
}

function calcClear(){
  calcExprStr = '';
  document.getElementById('calcExpr').textContent = '';
  document.getElementById('calcRes').textContent = '0';
}

function calcBackspace(){
  calcExprStr = calcExprStr.slice(0, -1);
  document.getElementById('calcExpr').textContent = calcExprStr;
}

function calcEvaluate(){
  if(!calcExprStr) return;
  try {
    let evalStr = calcExprStr
      .replace(/\^/g, '**')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/log10\(/g, 'Math.log10(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/pi/g, 'Math.PI')
      .replace(/e/g, 'Math.E');

    const res = eval(evalStr);
    const formatted = (typeof res === 'number') ? Number(res.toFixed(6)).toString() : res;
    document.getElementById('calcRes').textContent = formatted;
  } catch(err){
    document.getElementById('calcRes').textContent = 'Erreur';
  }
}

function copyCalcResult(){
  const res = document.getElementById('calcRes').textContent;
  navigator.clipboard.writeText(res);
  showToast('✓ تم نسخ النتيجة: ' + res);
}

function insertCalcToBoard(){
  const expr = calcExprStr;
  const res = document.getElementById('calcRes').textContent;
  if(!expr || res === 'Erreur') return;
  const tex = `${expr} = ${res}`;
  renderLatexToBoard(tex, cpicker.value);
  closeCalcModal();
}

/* ══════════════════════════════════════════════════════════
   KEYBOARD SHORTCUTS & OVERLAYS CLICK
   ══════════════════════════════════════════════════════════ */
window.addEventListener('keydown', e=>{
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;
  const k=e.key.toLowerCase();
  if(e.ctrlKey&&k==='z'){ e.preventDefault(); undo(); return; }
  if(e.ctrlKey&&k==='y'){ e.preventDefault(); redo(); return; }
  if(k==='delete'||k==='backspace'){
    const obs=canvas.getActiveObjects();
    if(obs.length){ obs.forEach(o=>canvas.remove(o)); canvas.discardActiveObject(); saveState(); }
    return;
  }
  if(e.key === 'F9'){
    e.preventDefault();
    if(mediaRecorder && mediaRecorder.state === 'recording'){
      togglePauseSeanceRecording();
    } else {
      toggleSeanceRecording();
    }
    return;
  }
  if(e.key === 'F10'){
    e.preventDefault();
    if(mediaRecorder && (mediaRecorder.state === 'recording' || mediaRecorder.state === 'paused')){
      stopSeanceRecording();
    }
    return;
  }
  if(e.key === 'F11'){
    e.preventDefault();
    toggleZenPresentationMode();
    return;
  }
  const map={v:'select',p:'draw',l:'line',a:'arrow',r:'rect',c:'circle',t:'text',e:'eraser',g:'triangle',z:'laser'};
  if(map[k]){ const btn=document.querySelector(`[data-tool="${map[k]}"]`); if(btn) btn.click(); }
  if(k==='s' && !e.ctrlKey && !e.metaKey){ toggleSpotlightMode(); }
  if(k==='m') openMathModal();
  if(e.key==='Escape'){
    if(typeof isSpotlightActive !== 'undefined' && isSpotlightActive){ toggleSpotlightMode(); }
    closeConfirmModal();
    toggleSidePanel(false);
    closeInlineMathBubble();
    closeVectorPicker();
  }
  if(e.key==='Enter'){
    const conf = document.getElementById('confirmOverlay');
    if(conf && conf.classList.contains('show')){
      e.preventDefault();
      executeConfirmAction();
      return;
    }
  }
});

// Fermeture des modales, bulles et tiroir au clic à l'extérieur
document.addEventListener('click', e => {
  const confirmOverlay = document.getElementById('confirmOverlay');
  if(confirmOverlay && e.target === confirmOverlay) closeConfirmModal();
  if(mathOverlay && e.target === mathOverlay) closeMathModal();
  if(plotterOverlay && e.target === plotterOverlay) closePlotterModal();
  if(calcOverlay && e.target === calcOverlay) closeCalcModal();

  // Fermer la bulle mathématique rapide si clic à l'extérieur
  if(imb && imb.style.display === 'block'){
    if(!imb.contains(e.target) && !e.target.closest('#toolbar-draw') && e.target.id !== 'c'){
      closeInlineMathBubble();
    }
  }
  // Fermer popover vecteur si clic extérieur
  if(vecPopover && vecPopover.style.display === 'flex'){
    if(!vecPopover.contains(e.target)){
      closeVectorPicker();
    }
  }
  // Fermer le tiroir latéral si clic sur le canvas de dessin
  if(e.target && e.target.id === 'c'){
    const sp = document.getElementById('side-panel');
    if(sp && sp.classList.contains('open')){
      toggleSidePanel(false);
    }
  }
});

/* ══════════════════════════════════════════════════════════
   STUDIO UI CONTROLS & FLOATING POPOVERS
   ══════════════════════════════════════════════════════════ */
function selectInkColor(color, btn){
  if(cpicker) {
    cpicker.value = color;
    cpicker.dispatchEvent(new Event('input'));
    cpicker.dispatchEvent(new Event('change'));
  }
  document.querySelectorAll('.ink-swatch').forEach(el=>el.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const preview = document.getElementById('customColorPreview');
  if(preview) preview.style.background = color;
  const triggerBtn = document.getElementById('inkDropdownBtn') || document.getElementById('btnColorPalette');
  if(triggerBtn) triggerBtn.style.background = color;
}

function onCustomColorChange(color){
  document.querySelectorAll('.ink-swatch').forEach(el=>el.classList.remove('active'));
  const preview = document.getElementById('customColorPreview');
  if(preview) preview.style.background = color;
  const triggerBtn = document.getElementById('inkDropdownBtn') || document.getElementById('btnColorPalette');
  if(triggerBtn) triggerBtn.style.background = color;
  if(cpicker){
    cpicker.dispatchEvent(new Event('input'));
    cpicker.dispatchEvent(new Event('change'));
  }
}

/* ══════════════════════════════════════════════════════════
   FLOATING POPOVERS (COLOR PALETTE & BACKGROUND PATTERN)
   ══════════════════════════════════════════════════════════ */
function toggleColorPalettePopover(e){
  if(e){
    e.stopPropagation();
    e.preventDefault();
  }
  const popover = document.getElementById('colorPalettePopover');
  const bgPop = document.getElementById('bgPatternPopover');
  if(bgPop) bgPop.style.display = 'none';
  if(!popover) return;
  if(popover.style.display === 'block'){
    popover.style.display = 'none';
    return;
  }
  const btn = document.getElementById('inkDropdownBtn') || document.getElementById('btnColorPalette');
  if(!btn) return;
  const rect = btn.getBoundingClientRect();
  popover.style.display = 'block';
  const popWidth = popover.offsetWidth || 240;
  let left = rect.left;
  if(left + popWidth > window.innerWidth - 8){
    left = window.innerWidth - popWidth - 8;
  }
  if(left < 8) left = 8;
  popover.style.top = (rect.bottom + 8) + 'px';
  popover.style.left = left + 'px';
}

function toggleBgPatternPopover(e){
  if(e){
    e.stopPropagation();
    e.preventDefault();
  }
  const popover = document.getElementById('bgPatternPopover');
  const colorPop = document.getElementById('colorPalettePopover');
  if(colorPop) colorPop.style.display = 'none';
  if(!popover) return;
  if(popover.style.display === 'block'){
    popover.style.display = 'none';
    return;
  }
  const btn = document.getElementById('btnBgPattern');
  if(!btn) return;
  const rect = btn.getBoundingClientRect();
  popover.style.display = 'block';
  const popWidth = popover.offsetWidth || 230;
  let left = rect.right - popWidth;
  if(left + popWidth > window.innerWidth - 8){
    left = window.innerWidth - popWidth - 8;
  }
  if(left < 8) left = 8;
  popover.style.top = (rect.bottom + 8) + 'px';
  popover.style.left = left + 'px';
}

function toggleCustomStrokePopover(e){
  if(e){
    e.stopPropagation();
    e.preventDefault();
  }
  const popover = document.getElementById('strokeCustomPopover');
  const colorPop = document.getElementById('colorPalettePopover');
  const bgPop = document.getElementById('bgPatternPopover');
  if(colorPop) colorPop.style.display = 'none';
  if(bgPop) bgPop.style.display = 'none';
  if(!popover) return;
  if(popover.style.display === 'block'){
    popover.style.display = 'none';
    return;
  }
  const btn = document.getElementById('btnCustomStroke');
  if(!btn) return;
  const rect = btn.getBoundingClientRect();
  popover.style.display = 'block';
  const popWidth = popover.offsetWidth || 230;
  let left = rect.left;
  if(left + popWidth > window.innerWidth - 8){
    left = window.innerWidth - popWidth - 8;
  }
  if(left < 8) left = 8;
  popover.style.top = (rect.bottom + 8) + 'px';
  popover.style.left = left + 'px';
}

function closeAllWbPopovers(){
  const p1 = document.getElementById('colorPalettePopover');
  const p2 = document.getElementById('bgPatternPopover');
  const p3 = document.getElementById('strokeCustomPopover');
  if(p1) p1.style.display = 'none';
  if(p2) p2.style.display = 'none';
  if(p3) p3.style.display = 'none';
}

function handleColorSelect(color, btn){
  selectInkColor(color, btn);
  setTimeout(closeAllWbPopovers, 180);
}

function handleCustomColor(color){
  onCustomColorChange(color);
}

function handleBgSelect(type, iconClass, btn){
  changeBg(type, btn);
  const icon = document.getElementById('bgDropdownIcon');
  if(icon) icon.className = iconClass;
  setTimeout(closeAllWbPopovers, 180);
}

// Global outside-click dismiss listeners
document.addEventListener('pointerdown', function(e){
  const p1 = document.getElementById('colorPalettePopover');
  const p2 = document.getElementById('bgPatternPopover');
  const p3 = document.getElementById('strokeCustomPopover');
  const b1 = document.getElementById('inkDropdownBtn') || document.getElementById('btnColorPalette');
  const b2 = document.getElementById('btnBgPattern');
  const b3 = document.getElementById('btnCustomStroke');
  if(p1 && p1.style.display === 'block'){
    if(!p1.contains(e.target) && (!b1 || !b1.contains(e.target))){
      p1.style.display = 'none';
    }
  }
  if(p2 && p2.style.display === 'block'){
    if(!p2.contains(e.target) && (!b2 || !b2.contains(e.target))){
      p2.style.display = 'none';
    }
  }
  if(p3 && p3.style.display === 'block'){
    if(!p3.contains(e.target) && (!b3 || !b3.contains(e.target))){
      p3.style.display = 'none';
    }
  }
});
window.addEventListener('resize', closeAllWbPopovers);

window.toggleColorPalettePopover = toggleColorPalettePopover;
window.toggleBgPatternPopover = toggleBgPatternPopover;
window.toggleCustomStrokePopover = toggleCustomStrokePopover;
window.closeAllWbPopovers = closeAllWbPopovers;
window.handleColorSelect = handleColorSelect;
window.handleCustomColor = handleCustomColor;
window.handleBgSelect = handleBgSelect;
window.changeBg = changeBg;
window.selectInkColor = selectInkColor;
window.onCustomColorChange = onCustomColorChange;

function updateStrokePillsUI(w){
  let matchedPreset = false;
  document.querySelectorAll('.stroke-pill[data-width]').forEach(el => {
    const isMatch = el.getAttribute('data-width') == w;
    el.classList.toggle('active', isMatch);
    if(isMatch) matchedPreset = true;
  });
  const customBtn = document.getElementById('btnCustomStroke');
  if(customBtn){
    customBtn.classList.toggle('active', !matchedPreset);
  }
  const badge = document.getElementById('strokeLiveValBadge');
  if(badge) badge.textContent = w + 'px';
}

function selectStrokeWidth(w, btn){
  if(lwidth){
    lwidth.value = w;
    lwidth.dispatchEvent(new Event('input'));
  }
  updateStrokePillsUI(w);
}

function onStrokeSliderInput(w){
  updateStrokePillsUI(w);
}

// Dynamic context-aware property toolbar (Lead Designer & Engineering optimization)
function updateContextualToolbar(){
  const propGroupStroke = document.getElementById('propGroupStroke');
  const propGroupText = document.getElementById('propGroupText');
  if(!propGroupStroke || !propGroupText) return;

  const activeObj = (typeof canvas !== 'undefined' && canvas) ? canvas.getActiveObject() : null;
  const isTextContext = (currentTool === 'text') || (activeObj && activeObj.type === 'i-text');

  if(isTextContext){
    propGroupStroke.classList.remove('d-flex');
    propGroupStroke.classList.add('d-none');
    propGroupText.classList.remove('d-none');
    propGroupText.classList.add('d-flex');

    if(activeObj && activeObj.type === 'i-text' && activeObj.fontSize && fsize){
      fsize.value = activeObj.fontSize;
    }
  } else {
    propGroupText.classList.remove('d-flex');
    propGroupText.classList.add('d-none');
    propGroupStroke.classList.remove('d-none');
    propGroupStroke.classList.add('d-flex');

    if(activeObj && activeObj.type !== 'i-text' && activeObj.strokeWidth){
      const sw = activeObj.strokeWidth;
      if(lwidth) lwidth.value = sw;
      updateStrokePillsUI(sw);
    }
  }
}
window.updateContextualToolbar = updateContextualToolbar;
window.selectStrokeWidth = selectStrokeWidth;
window.onStrokeSliderInput = onStrokeSliderInput;

function toggleSidePanel(force){
  const sp = document.getElementById('side-panel');
  const btnLib = document.getElementById('btnToggleLib');
  if(!sp) return;
  const isOpened = (force !== undefined) ? !!force : !sp.classList.contains('open');
  if(isOpened){
    sp.classList.add('open');
    document.body.classList.add('sp-opened');
    if(btnLib) btnLib.classList.add('active');
  } else {
    sp.classList.remove('open');
    document.body.classList.remove('sp-opened');
    if(btnLib) btnLib.classList.remove('active');
  }
}

/* ══════════════════════════════════════════════════════════
   BAC MASTERCLASS INTERACTIVE DEMO (شحن مكثفة RC)
   ══════════════════════════════════════════════════════════ */
function loadBacDemo(){
  // 1. Fond papier millimétré physique officiel
  changeBg('phys', document.querySelector('.seg-btn[onclick*="phys"]'));

  // 2. Nettoyage de la page courante
  canvas.clear();
  stateStack = [];
  stateIdx = -1;

  const W = Math.max(1200, window.innerWidth);
  const H = Math.max(750, window.innerHeight);

  // 3. Bannière En-tête Pédagogique Officielle
  const headerCard = new fabric.Rect({
    left: W / 2 - 380, top: 70,
    width: 760, height: 56, rx: 14, ry: 14,
    fill: 'rgba(255, 255, 255, 0.94)',
    stroke: '#bfdbfe', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(37, 99, 235, 0.12)', blur: 14, offsetY: 4 })
  });
  const headerTitle = new fabric.IText('الوحدة 03: تطور جملة كهربائية — دراسة ثنائي القطب RC (شحن مكثفة)', {
    left: W / 2, top: 78, originX: 'center',
    fontFamily: 'Cairo', fontSize: 17, fontWeight: '800', fill: '#1e3a8a'
  });
  const headerSub = new fabric.IText('3AS بكالوريا — قانون جمع التوترات • المعادلة التفاضلية • رسم المنحنى u_C(t) وتعيين ثابت الزمن τ', {
    left: W / 2, top: 102, originX: 'center',
    fontFamily: 'Cairo', fontSize: 11.5, fontWeight: '600', fill: '#475569'
  });
  canvas.add(new fabric.Group([headerCard, headerTitle, headerSub], { selectable: true }));

  // 4. Schéma du circuit RC (à gauche)
  const sc = '#0f172a';
  const sw = 2.5;
  const rcGroup = [];

  // Boucle
  rcGroup.push(new fabric.Line([0, 0, 320, 0], { stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.Line([320, 0, 320, 180], { stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.Line([320, 180, 0, 180], { stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.Line([0, 180, 0, 0], { stroke: sc, strokeWidth: sw }));

  // Générateur E
  rcGroup.push(new fabric.Circle({ left: -16, top: 74, radius: 16, fill: '#ffffff', stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.IText('E = 6V', { left: -75, top: 78, fontSize: 16, fill: '#dc2626', fontFamily: 'Inter', fontWeight: 'bold' }));
  rcGroup.push(new fabric.IText('+', { left: -8, top: 62, fontSize: 16, fill: sc, fontWeight: 'bold' }));
  rcGroup.push(new fabric.IText('−', { left: -8, top: 96, fontSize: 18, fill: sc, fontWeight: 'bold' }));

  // Interrupteur K
  rcGroup.push(new fabric.Circle({ left: 40, top: -4, radius: 4, fill: sc }));
  rcGroup.push(new fabric.Circle({ left: 80, top: -4, radius: 4, fill: sc }));
  rcGroup.push(new fabric.Line([42, -2, 76, -18], { stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.IText('K (1)', { left: 48, top: -34, fontSize: 15, fill: sc, fontWeight: 'bold' }));

  // Résistance R
  rcGroup.push(new fabric.Rect({ left: 130, top: -14, width: 70, height: 28, fill: '#ffffff', stroke: sc, strokeWidth: sw }));
  rcGroup.push(new fabric.IText('R = 10kΩ', { left: 138, top: -9, fontSize: 13, fill: sc, fontFamily: 'Inter', fontWeight: 'bold' }));
  // Flèche tension u_R
  rcGroup.push(new fabric.Line([195, -24, 135, -24], { stroke: '#2563eb', strokeWidth: 2 }));
  rcGroup.push(new fabric.Triangle({ left: 135, top: -24, originX:'center', originY:'center', angle: -90, width: 8, height: 10, fill: '#2563eb' }));
  rcGroup.push(new fabric.IText('u_R(t)', { left: 148, top: -40, fontSize: 14, fill: '#2563eb', fontStyle: 'italic', fontWeight: 'bold' }));

  // Condensateur C
  rcGroup.push(new fabric.Line([320, 65, 320, 85], { stroke: '#fff', strokeWidth: sw + 2 }));
  rcGroup.push(new fabric.Line([305, 85, 335, 85], { stroke: sc, strokeWidth: sw + 1 }));
  rcGroup.push(new fabric.Line([305, 95, 335, 95], { stroke: sc, strokeWidth: sw + 1 }));
  rcGroup.push(new fabric.IText('C = 100μF', { left: 345, top: 82, fontSize: 14, fill: '#059669', fontFamily: 'Inter', fontWeight: 'bold' }));
  // Flèche tension u_C
  rcGroup.push(new fabric.Line([338, 140, 338, 105], { stroke: '#059669', strokeWidth: 2 }));
  rcGroup.push(new fabric.Triangle({ left: 338, top: 105, originX:'center', originY:'center', angle: 0, width: 8, height: 10, fill: '#059669' }));
  rcGroup.push(new fabric.IText('u_C(t)', { left: 346, top: 115, fontSize: 14, fill: '#059669', fontStyle: 'italic', fontWeight: 'bold' }));

  // Courant i(t)
  rcGroup.push(new fabric.Line([240, -10, 270, -10], { stroke: '#d97706', strokeWidth: 2 }));
  rcGroup.push(new fabric.Triangle({ left: 270, top: -10, originX:'center', originY:'center', angle: 90, width: 7, height: 9, fill: '#d97706' }));
  rcGroup.push(new fabric.IText('i(t)', { left: 248, top: -26, fontSize: 13, fill: '#d97706', fontStyle: 'italic', fontWeight: 'bold' }));

  // Voies oscilloscope
  rcGroup.push(new fabric.Circle({ left: 320, top: 40, radius: 4, fill: '#dc2626' }));
  rcGroup.push(new fabric.Line([320, 40, 360, 40], { stroke: '#dc2626', strokeWidth: 1.5 }));
  rcGroup.push(new fabric.IText('Y₁ (u_C)', { left: 366, top: 32, fontSize: 13, fill: '#dc2626', fontWeight: 'bold' }));

  // Masse
  rcGroup.push(new fabric.Circle({ left: 320, top: 180, radius: 4, fill: '#475569' }));
  rcGroup.push(new fabric.Line([320, 180, 320, 205], { stroke: '#475569', strokeWidth: 1.5 }));
  rcGroup.push(new fabric.Line([312, 205, 328, 205], { stroke: '#475569', strokeWidth: 2 }));
  rcGroup.push(new fabric.Line([315, 209, 325, 209], { stroke: '#475569', strokeWidth: 1.5 }));
  rcGroup.push(new fabric.Line([318, 213, 322, 213], { stroke: '#475569', strokeWidth: 1 }));
  rcGroup.push(new fabric.IText('Masse ⏚', { left: 275, top: 218, fontSize: 12, fill: '#475569' }));

  const schemaObj = new fabric.Group(rcGroup, { left: 80, top: 160, selectable: true });
  canvas.add(schemaObj);

  // 5. Cadre des équations différentielles
  const eqCard = new fabric.Rect({
    left: 80, top: 430, width: 480, height: 180, rx: 16, ry: 16,
    fill: 'rgba(255, 255, 255, 0.94)', stroke: '#cbd5e1', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.06)', blur: 12, offsetY: 3 })
  });
  const eqTitle = new fabric.IText('1. قانون جمع التوترات والمعادلة التفاضلية :', {
    left: 540, top: 442, originX: 'right', fontFamily: 'Cairo', fontSize: 14, fontWeight: '800', fill: '#1e3a8a'
  });
  const eq1 = new fabric.IText('u_R(t) + u_C(t) = E', { left: 100, top: 472, fontFamily: 'Fira Code', fontSize: 16, fontWeight: 'bold', fill: '#0f172a' });
  const eq2 = new fabric.IText('R · i(t) + u_C(t) = E   ⇒   R · C · (du_C/dt) + u_C = E', { left: 100, top: 504, fontFamily: 'Fira Code', fontSize: 13.5, fill: '#334155' });
  const eq3 = new fabric.IText('du_C/dt + (1/τ) · u_C = E/τ    (حيث: τ = R · C = 1.0 s)', { left: 100, top: 538, fontFamily: 'Fira Code', fontSize: 14.5, fontWeight: 'bold', fill: '#2563eb' });
  const eq4 = new fabric.IText('الحل: u_C(t) = E · (1 − e^(−t/τ)) = 6 · (1 − e^(−t))', { left: 100, top: 572, fontFamily: 'Fira Code', fontSize: 14.5, fontWeight: 'bold', fill: '#059669' });

  canvas.add(new fabric.Group([eqCard, eqTitle, eq1, eq2, eq3, eq4], { selectable: true }));

  // 6. Courbe de charge u_C(t)
  const graphX = 640;
  const graphY = 530;
  const gw = 400;
  const gh = 280;
  const curveItems = [];

  // Cadre de graphe
  curveItems.push(new fabric.Rect({
    left: graphX - 45, top: graphY - gh - 35, width: gw + 75, height: gh + 75,
    rx: 16, ry: 16, fill: 'rgba(255,255,255,0.94)', stroke: '#93c5fd', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(37, 99, 235, 0.1)', blur: 16, offsetY: 4 })
  }));

  // Titre du graphe
  curveItems.push(new fabric.IText('2. منحنى تطور التوتر u_C(t) بدلالة الزمن :', {
    left: graphX + gw + 10, top: graphY - gh - 24, originX: 'right', fontFamily: 'Cairo', fontSize: 14, fontWeight: '800', fill: '#1e3a8a'
  }));

  // Axe horizontal t(s)
  curveItems.push(new fabric.Line([graphX, graphY, graphX + gw, graphY], { stroke: '#0f172a', strokeWidth: 2 }));
  curveItems.push(new fabric.Triangle({ left: graphX + gw, top: graphY, originX:'center', originY:'center', angle: 90, width: 8, height: 10, fill: '#0f172a' }));
  curveItems.push(new fabric.IText('t (s)', { left: graphX + gw - 15, top: graphY + 10, fontSize: 14, fontWeight: 'bold', fill: '#0f172a' }));

  // Axe vertical u_C(V)
  curveItems.push(new fabric.Line([graphX, graphY, graphX, graphY - gh], { stroke: '#0f172a', strokeWidth: 2 }));
  curveItems.push(new fabric.Triangle({ left: graphX, top: graphY - gh, originX:'center', originY:'center', angle: 0, width: 8, height: 10, fill: '#0f172a' }));
  curveItems.push(new fabric.IText('u_C (V)', { left: graphX - 40, top: graphY - gh - 10, fontSize: 14, fontWeight: 'bold', fill: '#0f172a' }));
  curveItems.push(new fabric.IText('O', { left: graphX - 16, top: graphY + 4, fontSize: 14, fill: '#0f172a' }));

  // Asymptote horizontale u_C = E = 6V
  const asympHeight = 220;
  const asympY = graphY - asympHeight;
  curveItems.push(new fabric.Line([graphX, asympY, graphX + gw - 20, asympY], {
    stroke: '#dc2626', strokeWidth: 2, strokeDashArray: [6, 4]
  }));
  curveItems.push(new fabric.IText('المقارب: u_C = E = 6 V', {
    left: graphX + gw - 25, top: asympY - 18, originX: 'right', fontFamily: 'Cairo', fontSize: 12, fontWeight: 'bold', fill: '#dc2626'
  }));

  // Courbe exponentielle
  const tauPx = 75;
  const pathD = [];
  for(let px = 0; px <= gw - 40; px += 4){
    const t = px / tauPx;
    const u = 1 - Math.exp(-t);
    const py = graphY - u * asympHeight;
    pathD.push((px === 0 ? 'M' : 'L') + ' ' + (graphX + px) + ' ' + py);
  }
  curveItems.push(new fabric.Path(pathD.join(' '), {
    stroke: '#2563eb', strokeWidth: 3.5, fill: 'transparent', strokeLineCap: 'round'
  }));

  // Tangente à l'origine
  curveItems.push(new fabric.Line([graphX, graphY, graphX + tauPx, asympY], {
    stroke: '#f59e0b', strokeWidth: 2.2, strokeDashArray: [5, 4]
  }));

  // Point d'intersection (tau, E)
  curveItems.push(new fabric.Circle({ left: graphX + tauPx - 4, top: asympY - 4, radius: 4, fill: '#f59e0b' }));
  curveItems.push(new fabric.Line([graphX + tauPx, asympY, graphX + tauPx, graphY], {
    stroke: '#64748b', strokeWidth: 1.2, strokeDashArray: [3, 3]
  }));
  curveItems.push(new fabric.IText('τ = 1.0s', {
    left: graphX + tauPx - 14, top: graphY + 6, fontSize: 13, fontWeight: 'bold', fill: '#f59e0b', fontFamily: 'Fira Code'
  }));

  // Point 0.63*E
  const val63Y = graphY - 0.63 * asympHeight;
  curveItems.push(new fabric.Circle({ left: graphX + tauPx - 4, top: val63Y - 4, radius: 4, fill: '#059669' }));
  curveItems.push(new fabric.Line([graphX, val63Y, graphX + tauPx, val63Y], {
    stroke: '#059669', strokeWidth: 1.2, strokeDashArray: [3, 3]
  }));
  curveItems.push(new fabric.IText('0.63 E = 3.78 V', {
    left: graphX - 42, top: val63Y - 8, fontSize: 10.5, fontWeight: 'bold', fill: '#059669', fontFamily: 'Fira Code'
  }));

  canvas.add(new fabric.Group(curveItems, { selectable: true }));

  // Enregistrer la page 1 dans l'historique et dans pages[0]
  const page1Json = canvas.toJSON();
  pages = [{ json: page1Json, bg: 'bg-phys' }];
  currentPageIdx = 0;

  // Créer automatiquement la Page 2 : Application Numérique & Calculs
  const page2Items = [];
  const p2HeaderCard = new fabric.Rect({
    left: W / 2 - 380, top: 70, width: 760, height: 56, rx: 14, ry: 14,
    fill: 'rgba(255, 255, 255, 0.94)', stroke: '#bfdbfe', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(37, 99, 235, 0.12)', blur: 14, offsetY: 4 })
  });
  const p2HeaderTitle = new fabric.IText('تطبيق نموذجي للبكالوريا: الحسابات الفيزيائية وثابت الزمن', {
    left: W / 2, top: 78, originX: 'center', fontFamily: 'Cairo', fontSize: 17, fontWeight: '800', fill: '#1e3a8a'
  });
  const p2HeaderSub = new fabric.IText('Diapositive 2/2 — التحليل البعدي لثابت الزمن • حساب الطاقة الأعظمية المخزنة', {
    left: W / 2, top: 102, originX: 'center', fontFamily: 'Cairo', fontSize: 11.5, fontWeight: '600', fill: '#475569'
  });
  page2Items.push(new fabric.Group([p2HeaderCard, p2HeaderTitle, p2HeaderSub], { selectable: true }));

  // Boîte 1: Analyse dimensionnelle
  const b1Card = new fabric.Rect({
    left: 100, top: 180, width: 500, height: 200, rx: 16, ry: 16,
    fill: 'rgba(255,255,255,0.94)', stroke: '#cbd5e1', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.06)', blur: 12, offsetY: 3 })
  });
  const b1Title = new fabric.IText('أ) التحليل البعدي لثابت الزمن [τ] :', {
    left: 580, top: 192, originX: 'right', fontFamily: 'Cairo', fontSize: 15, fontWeight: '800', fill: '#1e3a8a'
  });
  const b1t1 = new fabric.IText('[τ] = [R] · [C]', { left: 120, top: 226, fontFamily: 'Fira Code', fontSize: 15, fontWeight: 'bold', fill: '#0f172a' });
  const b1t2 = new fabric.IText('من قانون أوم: [R] = [U] / [I]', { left: 120, top: 256, fontFamily: 'Fira Code', fontSize: 14, fill: '#334155' });
  const b1t3 = new fabric.IText('من شحنة المكثفة: [C] = [I] · [T] / [U]', { left: 120, top: 288, fontFamily: 'Fira Code', fontSize: 14, fill: '#334155' });
  const b1t4 = new fabric.IText('إذن: [τ] = ([U]/[I]) · ([I]·[T]/[U]) = [T]  ⇒  وحدته الثانية (s)', { left: 120, top: 324, fontFamily: 'Fira Code', fontSize: 15, fontWeight: 'bold', fill: '#2563eb' });
  page2Items.push(new fabric.Group([b1Card, b1Title, b1t1, b1t2, b1t3, b1t4], { selectable: true }));

  // Boîte 2: Énergie maximale
  const b2Card = new fabric.Rect({
    left: 650, top: 180, width: 480, height: 200, rx: 16, ry: 16,
    fill: 'rgba(255,255,255,0.94)', stroke: '#cbd5e1', strokeWidth: 1.5,
    shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.06)', blur: 12, offsetY: 3 })
  });
  const b2Title = new fabric.IText('ب) الطاقة الكهروساكنة الأعظمية المخزنة E_e :', {
    left: 1110, top: 192, originX: 'right', fontFamily: 'Cairo', fontSize: 15, fontWeight: '800', fill: '#1e3a8a'
  });
  const b2t1 = new fabric.IText('E_e,max = (1/2) · C · E²', { left: 670, top: 230, fontFamily: 'Fira Code', fontSize: 16, fontWeight: 'bold', fill: '#059669' });
  const b2t2 = new fabric.IText('E_e,max = 0.5 × 100×10⁻⁶ F × (6 V)²', { left: 670, top: 268, fontFamily: 'Fira Code', fontSize: 15, fill: '#334155' });
  const b2t3 = new fabric.IText('E_e,max = 1.8 × 10⁻³ J = 1.8 mJ', { left: 670, top: 310, fontFamily: 'Fira Code', fontSize: 17, fontWeight: 'bold', fill: '#d97706' });
  page2Items.push(new fabric.Group([b2Card, b2Title, b2t1, b2t2, b2t3], { selectable: true }));

  // Sérialiser la page 2
  const offscreen = document.createElement('canvas');
  offscreen.width = canvas.width;
  offscreen.height = canvas.height;
  const tempCanvas = new fabric.StaticCanvas(offscreen);
  page2Items.forEach(item => tempCanvas.add(item));
  const page2Json = tempCanvas.toJSON();
  pages.push({ json: page2Json, bg: 'bg-phys' });

  updateSlideBadge();
  saveState();
  showToast('✨ تم تجهيز الدرس النموذجي للبكالوريا (شحن مكثفة RC — صفحتان)');
}

/* ══════════════════════════════════════════════════════════
   CLOUD SESSIONS, LIVE BRIDGE & PRESENTATION DOCK
   ══════════════════════════════════════════════════════════ */
let currentSessionId = null;
let currentSessionTitle = '';
let currentSessionLevel = '3';
let allSavedSessions = [];

// 1. Détection des paramètres d'URL (Live Classroom Bridge)
function initLiveBridgeParams(){
  const params = new URLSearchParams(window.location.search);
  const liveTitle = params.get('liveTitle');
  const level = params.get('level');
  let liveId = params.get('liveId');

  // Si aucun liveId n'est fourni ou s'il s'agit d'une valeur par défaut, générer un identifiant unique anti-collision
  if (!liveId || liveId === 'default' || liveId === 'room') {
    if (typeof getEffectiveLiveId === 'function') {
      liveId = getEffectiveLiveId();
    }
  }

  if(level){
    currentSessionLevel = level;
    const saveLvl = document.getElementById('saveSessionLevelSelect');
    const pubLvl = document.getElementById('publishDocLevelSelect');
    if(saveLvl) saveLvl.value = level;
    if(pubLvl) pubLvl.value = level;
  }

  if(liveTitle){
    currentSessionTitle = liveTitle;
    const ind = document.getElementById('liveClassIndicator');
    const titleDisp = document.getElementById('liveTitleDisplay');
    if(ind) ind.classList.remove('d-none');
    if(titleDisp) titleDisp.textContent = liveTitle;

    const saveTitle = document.getElementById('saveSessionTitleInput');
    const pubTitle = document.getElementById('publishDocTitleInput');
    if(saveTitle) saveTitle.value = liveTitle;
    if(pubTitle) pubTitle.value = 'ملخص سبورة: ' + liveTitle;
    showToast(`🔴 تم ربط السبورة بالبث المباشر: ${liveTitle}`);
  }

  // Si autoLive=1, déclencher automatiquement la diffusion en direct de la سبورة
  const autoLive = params.get('autoLive') === '1' || params.get('autoLive') === 'true';
  if (autoLive) {
    setTimeout(() => {
      if (!isLiveSyncActive && typeof toggleLiveSync === 'function') {
        toggleLiveSync();
      }
      showToast('🚀 بدأ البث المباشر للسبورة الذكية للطلاب بنجاح');
    }, 1200);
  }
}

// 2. Mode Présentation Zen (F11 / Fullscreen)
function toggleZenPresentationMode(){
  if(!document.fullscreenElement){
    const req = document.documentElement.requestFullscreen();
    if(req && req.catch) req.catch(()=>{});
    document.body.classList.add('zen-mode');
    const icon = document.getElementById('zenBtnIcon');
    if(icon) icon.className = 'fas fa-compress';
    showToast('📺 تم تفعيل وضع ملء الشاشة الكامل (اضغط F11 أو Échap للخروج)');
  } else {
    if(document.exitFullscreen) document.exitFullscreen().catch(()=>{});
    document.body.classList.remove('zen-mode');
    const icon = document.getElementById('zenBtnIcon');
    if(icon) icon.className = 'fas fa-expand';
    showToast('تم الخروج من وضع ملء الشاشة');
  }
  // Forcer la synchronisation de la toile Fabric
  setTimeout(resizeCanvas, 60);
  setTimeout(resizeCanvas, 200);
  setTimeout(resizeCanvas, 500);
}

document.addEventListener('fullscreenchange', ()=>{
  const isFull = !!document.fullscreenElement;
  document.body.classList.toggle('zen-mode', isFull);
  const icon = document.getElementById('zenBtnIcon');
  if(icon) icon.className = isFull ? 'fas fa-compress' : 'fas fa-expand';
  resizeCanvas();
  resizeLaserCanvas();
  if(typeof resizeSpotlight === 'function') resizeSpotlight();
  setTimeout(resizeCanvas, 100);
  setTimeout(resizeCanvas, 350);
});

// 3. Sauvegarde sur la Cloud Lesson Vault
function openSaveSessionModal(){
  saveCurrentPageState();
  const modal = document.getElementById('saveSessionOverlay');
  if(!modal) return;
  const countBadge = document.getElementById('saveSessionSlideCountBadge');
  if(countBadge) countBadge.textContent = `${pages.length} صفحات`;
  
  const titleInput = document.getElementById('saveSessionTitleInput');
  if(titleInput && !titleInput.value.trim()){
    titleInput.value = currentSessionTitle || (pages.length > 1 ? `درس فيزياء (${pages.length} صفحات)` : 'حصة فيزياء تفاعلية');
  }
  modal.classList.add('show');
}

function closeSaveSessionModal(){
  const modal = document.getElementById('saveSessionOverlay');
  if(modal) modal.classList.remove('show');
}

async function submitSaveSession(){
  const titleInput = document.getElementById('saveSessionTitleInput');
  const levelSelect = document.getElementById('saveSessionLevelSelect');
  const btn = document.getElementById('btnSubmitSaveSession');
  const title = (titleInput ? titleInput.value : '').trim() || 'حصة فيزياء بدون عنوان';
  const level = (levelSelect ? levelSelect.value : '3') || '3';

  saveCurrentPageState();

  let previewImage = '';
  try {
    previewImage = canvas.toDataURL({ format: 'jpeg', quality: 0.5 });
  } catch(e){}

  if(btn){
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>جاري الحفظ...';
  }

  try {
    const cleanSlides = pages.map(p => ({
      json: p.json,
      bg: p.bg || 'bg-grid',
      transition: p.transition || 'none'
    }));
    const payload = {
      id: currentSessionId,
      title: title,
      level: level,
      slides: cleanSlides,
      slides_count: cleanSlides.length,
      preview_image: previewImage
    };

    const res = await fetch('/admin/api/whiteboard/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if(data.success){
      currentSessionId = data.id || currentSessionId;
      currentSessionTitle = title;
      currentSessionLevel = level;
      const saveBtnLabel = document.getElementById('saveBtnLabel');
      if(saveBtnLabel) saveBtnLabel.textContent = 'محفوظ ✓';
      closeSaveSessionModal();
      showToast('✓ ' + (data.message || 'تم حفظ الجلسة على السحابة بنجاح !'));
    } else {
      showToast('خطأ أثناء الحفظ: ' + (data.error || 'فشلت العملية'));
    }
  } catch(err){
    console.error('Save session error:', err);
    showToast('حدث خطأ في الاتصال بالخادم أثناء الحفظ');
  } finally {
    if(btn){
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-floppy-disk me-1"></i>تأكيد الحفظ 💾';
    }
  }
}

// 4. Modal des sessions sauvegardées (Vault)
async function openSavedSessionsModal(){
  const modal = document.getElementById('savedSessionsOverlay');
  if(!modal) return;
  modal.classList.add('show');
  await loadSavedSessionsList();
}

function closeSavedSessionsModal(){
  const modal = document.getElementById('savedSessionsOverlay');
  if(modal) modal.classList.remove('show');
}

async function loadSavedSessionsList(){
  const container = document.getElementById('savedSessionsContainer');
  if(!container) return;
  container.innerHTML = `
    <div class="text-center p-4 text-muted small w-100" style="grid-column: 1 / -1;">
      <i class="fas fa-spinner fa-spin fa-2x mb-2 text-primary"></i>
      <div>جاري جلب جلساتك المحفوظة من السحابة...</div>
    </div>`;

  try {
    const res = await fetch('/admin/api/whiteboard/list');
    const data = await res.json();
    allSavedSessions = data.sessions || [];
    renderSavedSessionsCards(allSavedSessions);
  } catch(err){
    container.innerHTML = `
      <div class="text-center p-4 text-danger small w-100" style="grid-column: 1 / -1;">
        <i class="fas fa-triangle-exclamation fa-2x mb-2"></i>
        <div>تعذر تحميل الجلسات المحفوظة. تحقق من الاتصال بالخادم.</div>
      </div>`;
  }
}

function renderSavedSessionsCards(sessions){
  const container = document.getElementById('savedSessionsContainer');
  const countLabel = document.getElementById('savedSessionsCountLabel');
  if(!container) return;

  if(countLabel) countLabel.textContent = `${sessions.length} جلسات محفوظة`;

  if(!sessions || sessions.length === 0){
    container.innerHTML = `
      <div class="text-center p-4 text-muted small w-100" style="grid-column: 1 / -1;">
        <i class="fas fa-folder-open fa-2x mb-2 text-warning opacity-50"></i>
        <div>لا توجد جلسات محفوظة حالياً على السحابة. احفظ درسك الحالي بالنقر على زر <b>حفظ</b> !</div>
      </div>`;
    return;
  }

  const levelNames = { '1': '1AS', '2': '2AS', '3': '3AS BAC', 'BAC': '3AS BAC' };

  container.innerHTML = sessions.map(s => {
    const safeId = parseInt(s.id, 10) || 0;
    const safeTitle = escapeHtml(s.title);
    const lvlName = escapeHtml(levelNames[s.level] || s.level || 'BAC');
    const dateStr = s.updated_at ? new Date(s.updated_at).toLocaleDateString('ar-DZ', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '';
    const previewSrc = safePreviewSrc(s.preview_image);
    const thumbHtml = previewSrc
      ? `<img src="${previewSrc}" class="session-card-thumb" alt="Preview">`
      : `<div class="session-card-thumb d-flex align-items-center justify-content-center text-muted" style="font-size:1.5rem;"><i class="fas fa-chalkboard"></i></div>`;
    return `
      <div class="session-card" onclick="loadSavedSession(${safeId})">
        ${thumbHtml}
        <div class="session-card-title text-truncate" title="${safeTitle}">${safeTitle}</div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2 py-0.5" style="font-size:0.72rem;">${lvlName}</span>
          <span class="badge bg-secondary bg-opacity-10 text-secondary rounded-pill px-2 py-0.5" style="font-size:0.72rem;">${parseInt(s.slides_count, 10) || 1} صفحات</span>
        </div>
        <div class="session-card-meta">
          <span><i class="far fa-clock me-1"></i>${escapeHtml(dateStr)}</span>
          <button type="button" class="btn btn-sm btn-link text-danger p-0" onclick="deleteSavedSession(${safeId}, event)" title="حذف الجلسة" style="text-decoration:none;">
            <i class="fas fa-trash-can fa-sm"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function filterSavedSessionsList(q){
  const term = (q || '').trim().toLowerCase();
  if(!term){
    renderSavedSessionsCards(allSavedSessions);
    return;
  }
  const filtered = allSavedSessions.filter(s => 
    (s.title || '').toLowerCase().includes(term) ||
    (s.level || '').toLowerCase().includes(term)
  );
  renderSavedSessionsCards(filtered);
}

async function loadSavedSession(id){
  try {
    showToast('جاري استرجاع الجلسة من السحابة...');
    const res = await fetch(`/admin/api/whiteboard/load/${id}`);
    const data = await res.json();
    if(!data.success || !data.session){
      showToast('تعذر تحميل الجلسة: ' + (data.error || 'غير موجودة'));
      return;
    }

    const s = data.session;
    currentSessionId = s.id;
    currentSessionTitle = s.title;
    currentSessionLevel = s.level;

    if(Array.isArray(s.slides) && s.slides.length > 0){
      pages = s.slides;
    } else {
      pages = [{ json: s.slides, bg: 'bg-grid' }];
    }

    currentPageIdx = 0;
    loadPage(0, true);
    closeSavedSessionsModal();
    showToast(`✓ تم فتح درس: ${s.title} (${pages.length} صفحات)`);
  } catch(err){
    console.error('Load session error:', err);
    showToast('حدث خطأ أثناء تحميل الجلسة');
  }
}

async function deleteSavedSession(id, e){
  if(e) e.stopPropagation();
  showConfirmModal({
    title: 'حذف الجلسة من السحابة ؟',
    subtitle: 'Supprimer définitivement la séance ?',
    desc: 'سيتم حذف هذا الدرس المحفوظ بشكل نهائي من السحابة ولا يمكن استرجاعه.',
    icon: 'fas fa-trash-can',
    type: 'danger',
    btnTextAr: 'تأكيد الحذف',
    btnTextFr: 'Supprimer',
    onConfirm: async () => {
      try {
        const res = await fetch(`/admin/api/whiteboard/${id}`, {
          method: 'DELETE',
          headers: {
            'x-csrf-token': (window.MINASSATI_CSRF || '')
          }
        });
        const data = await res.json();
        if(data.success){
          showToast('✓ تم حذف الجلسة بنجاح');
          if(currentSessionId === id){
            currentSessionId = null;
          }
          await loadSavedSessionsList();
        } else {
          showToast('تعذر الحذف: ' + (data.error || 'فشلت العملية'));
        }
      } catch(err){
        showToast('حدث خطأ أثناء الاتصال بالخادم لحذف الجلسة');
      }
    }
  });
}

// 5. Publication de la kourassa PDF aux étudiants
function openPublishPdfModal(){
  saveCurrentPageState();
  const modal = document.getElementById('publishPdfOverlay');
  if(!modal) return;
  const pagesBadge = document.getElementById('publishDocPagesBadge');
  if(pagesBadge) pagesBadge.textContent = `${pages.length} صفحات`;

  const titleInput = document.getElementById('publishDocTitleInput');
  if(titleInput && !titleInput.value.trim()){
    titleInput.value = currentSessionTitle ? `ملخص سبورة: ${currentSessionTitle}` : `ملخص درس الفيزياء (${pages.length} صفحات)`;
  }
  const lvlSelect = document.getElementById('publishDocLevelSelect');
  if(lvlSelect && currentSessionLevel) lvlSelect.value = currentSessionLevel;

  const progress = document.getElementById('publishProgressAlert');
  if(progress) progress.classList.add('d-none');

  modal.classList.add('show');
}

function closePublishPdfModal(){
  const modal = document.getElementById('publishPdfOverlay');
  if(modal) modal.classList.remove('show');
}

async function submitPublishPdf(){
  if(!window.jspdf || !window.jspdf.jsPDF){
    showToast('خطأ: مكتبة jsPDF غير متوفرة');
    return;
  }
  const titleInput = document.getElementById('publishDocTitleInput');
  const levelSelect = document.getElementById('publishDocLevelSelect');
  const descInput = document.getElementById('publishDocDescInput');
  const progress = document.getElementById('publishProgressAlert');
  const btn = document.getElementById('btnSubmitPublishPdf');

  const title = (titleInput ? titleInput.value : '').trim() || 'كراسة الدرس التفاعلي';
  const level = (levelSelect ? levelSelect.value : '3') || '3';
  const desc = (descInput ? descInput.value : '').trim();

  if(progress) progress.classList.remove('d-none');
  if(btn){
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>جاري التوليد والنشر...';
  }

  saveCurrentPageState();
  const origIdx = currentPageIdx;
  const origVpt = canvas.viewportTransform ? canvas.viewportTransform.slice() : [1, 0, 0, 1, 0, 0];

  try {
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [canvas.width, canvas.height]
    });

    for(let i = 0; i < pages.length; i++){
      if(i > 0) doc.addPage([canvas.width, canvas.height], 'landscape');

      await new Promise(resolve => {
        if(pages[i].json){
          canvas.loadFromJSON(pages[i].json, ()=>{
            if(canvas.backgroundImage){
              canvas.backgroundImage.objectCaching = false;
            }
            if(Array.isArray(pages[i].animFrames) && pages[i].animFrames.length > 0 && canvas.backgroundImage){
              const finalFrameUrl = pages[i].animFrames[pages[i].animFrames.length - 1];
              canvas.backgroundImage.setSrc(finalFrameUrl, ()=>{
                if(canvas.backgroundImage) canvas.backgroundImage.objectCaching = false;
                canvas.renderAll();
                resolve();
              });
            } else {
              canvas.renderAll();
              resolve();
            }
          });
        } else {
          canvas.clear();
          resolve();
        }
      });

      const origBg = canvas.backgroundColor;
      canvas.backgroundColor = '#ffffff';
      const imgData = canvas.toDataURL({ format: 'jpeg', quality: 0.92 });
      canvas.backgroundColor = origBg;

      doc.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
    }

    canvas.setViewportTransform(origVpt);
    loadPage(origIdx, true);

    const pdfBase64 = doc.output('datauristring');

    const res = await fetch('/admin/api/whiteboard/publish-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        title,
        description: desc,
        level,
        pdfBase64
      })
    });

    const data = await res.json();
    if(data.success){
      closePublishPdfModal();
      showToast('🎓 ' + (data.message || 'تم نشر كراسة الدرس بنجاح في مكتبة الطلاب !'));
    } else {
      showToast('فشل النشر: ' + (data.error || 'حدث خطأ غير متوقع'));
    }
  } catch(err){
    console.error('Publish PDF error:', err);
    canvas.setViewportTransform(origVpt);
    loadPage(origIdx, true);
    showToast('حدث خطأ أثناء معالجة ونشر ملف PDF');
  } finally {
    if(progress) progress.classList.add('d-none');
    if(btn){
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-paper-plane me-1"></i>نشر الآن للطلاب 🎓';
    }
  }
}

// 6. Raccourcis clavier & sauvegarde locale
window.addEventListener('keydown', (e)=>{
  if((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')){
    e.preventDefault();
    openSaveSessionModal();
  }
});

/* ══════════════════════════════════════════════════════════
   STUDIO SUITE: 5 ULTRA-PREMIUM LIVE BROADCAST FEATURES
   1. Pédagogique Spotlight Mode
   2. Watermark & Studio Branding
   3. Floating Studio Live Widget (HD Webcam & Jitsi PiP)
   4. 1-Click HD Video + Mic Audio Recorder
   5. Ultra-Lightweight Live Student Canvas Sync (SSE)
   ══════════════════════════════════════════════════════════ */

// ── 1. SPOTLIGHT MODE (Mode Projecteur) ──
let isSpotlightActive = false;
let spotlightRadius = 150;
let lastSpotlightX = window.innerWidth / 2;
let lastSpotlightY = window.innerHeight / 2;
const spotlightCanvas = document.getElementById('spotlightCanvas');
const spotlightCtx = spotlightCanvas ? spotlightCanvas.getContext('2d') : null;

function initSpotlight() {
  if (!spotlightCanvas) return;
  resizeSpotlight();
  window.addEventListener('resize', resizeSpotlight);
  window.addEventListener('pointermove', onSpotlightPointerMove);
  window.addEventListener('wheel', (e) => {
    if (isSpotlightActive && (e.ctrlKey || e.altKey || e.shiftKey)) {
      e.preventDefault();
      spotlightRadius = Math.max(70, Math.min(350, spotlightRadius + (e.deltaY < 0 ? 15 : -15)));
      renderSpotlight(lastSpotlightX, lastSpotlightY);
    }
  }, { passive: false });
}

function resizeSpotlight() {
  if (!spotlightCanvas) return;
  spotlightCanvas.width = window.innerWidth;
  spotlightCanvas.height = window.innerHeight;
  if (isSpotlightActive) {
    renderSpotlight(lastSpotlightX, lastSpotlightY);
  }
}

function onSpotlightPointerMove(e) {
  lastSpotlightX = e.clientX;
  lastSpotlightY = e.clientY;
  if (isSpotlightActive) {
    renderSpotlight(lastSpotlightX, lastSpotlightY);
  }
}

function renderSpotlight(x, y) {
  if (!spotlightCtx || !isSpotlightActive) return;
  const w = spotlightCanvas.width;
  const h = spotlightCanvas.height;
  spotlightCtx.clearRect(0, 0, w, h);

  // 1. Fond sombre semi-transparent
  spotlightCtx.globalCompositeOperation = 'source-over';
  spotlightCtx.fillStyle = 'rgba(15, 23, 42, 0.76)';
  spotlightCtx.fillRect(0, 0, w, h);

  // 2. Découpe circulaire radiale douce
  spotlightCtx.globalCompositeOperation = 'destination-out';
  const grad = spotlightCtx.createRadialGradient(x, y, spotlightRadius * 0.75, x, y, spotlightRadius);
  grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  spotlightCtx.fillStyle = grad;
  spotlightCtx.beginPath();
  spotlightCtx.arc(x, y, spotlightRadius, 0, Math.PI * 2);
  spotlightCtx.fill();

  // 3. Anneau doré subtil
  spotlightCtx.globalCompositeOperation = 'source-over';
  spotlightCtx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
  spotlightCtx.lineWidth = 2.5;
  spotlightCtx.beginPath();
  spotlightCtx.arc(x, y, spotlightRadius, 0, Math.PI * 2);
  spotlightCtx.stroke();
}

function toggleSpotlightMode() {
  isSpotlightActive = !isSpotlightActive;
  if (spotlightCanvas) {
    spotlightCanvas.classList.toggle('active', isSpotlightActive);
  }
  const btn = document.getElementById('btnSpotlight');
  if (btn) btn.classList.toggle('active', isSpotlightActive);

  if (isSpotlightActive) {
    resizeSpotlight();
    renderSpotlight(lastSpotlightX, lastSpotlightY);
    showToast('🔦 تم تفعيل مسلاط التركيز (اضغط S أو Esc للإلغاء)');
  } else {
    if (spotlightCtx && spotlightCanvas) spotlightCtx.clearRect(0, 0, spotlightCanvas.width, spotlightCanvas.height);
    showToast('تم إيقاف مسلاط التركيز');
  }
}

// ── 2. WATERMARK & STUDIO BRANDING ──
let isWatermarkVisible = true;
function toggleWatermark() {
  isWatermarkVisible = !isWatermarkVisible;
  const wm = document.getElementById('whiteboardWatermark');
  if (wm) wm.classList.toggle('hidden', !isWatermarkVisible);
  showToast(isWatermarkVisible ? '🛡️ تم إظهار العلامة المائية الرسمية' : 'تم إخفاء العلامة المائية');
}

// ── 3. FLOATING STUDIO LIVE WIDGET (WEBCAM & JITSI PIP) ──
let studioStream = null;
let isStudioOpen = false;
let isStudioMinimized = false;
let currentStudioMode = 'jitsi'; // 'cam' | 'jitsi'
let isCamMirrored = true;

function initLiveStudio() {
  const widget = document.getElementById('liveStudioWidget');
  const header = document.getElementById('liveStudioHeader');
  if (!widget || !header) return;

  // Draggable logic
  let isDragging = false;
  let startX = 0, startY = 0, initialLeft = 80, initialTop = 80;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const rect = widget.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const maxL = window.innerWidth - widget.offsetWidth - 10;
    const maxT = window.innerHeight - widget.offsetHeight - 10;
    widget.style.left = Math.max(10, Math.min(maxL, initialLeft + dx)) + 'px';
    widget.style.top = Math.max(10, Math.min(maxT, initialTop + dy)) + 'px';
  });

  window.addEventListener('mouseup', () => { isDragging = false; });
}

async function toggleLiveStudioWidget() {
  if (isStudioOpen) {
    closeLiveStudio();
  } else {
    await openLiveStudio();
  }
}

async function openLiveStudio() {
  const widget = document.getElementById('liveStudioWidget');
  if (!widget) return;
  widget.classList.add('open');
  isStudioOpen = true;

  if (currentStudioMode === 'cam') {
    await startStudioCam();
  } else {
    loadStudioJitsi();
  }
  
  // Activer automatiquement la diffusion de la سبورة pour que tout fonctionne en 1 clic !
  if (!isLiveSyncActive) {
    toggleLiveSync();
  } else {
    updateLiveStudioSyncUI();
    debouncedPushLiveSync(true);
  }
  showToast('🎥 تم فتح استوديو البث وتفعيل بث السبورة للطلاب تلقائياً!');
}

function closeLiveStudio() {
  const widget = document.getElementById('liveStudioWidget');
  if (widget) widget.classList.remove('open');
  stopStudioCam();
  const iframe = document.getElementById('studioJitsiIframe');
  if (iframe) iframe.src = '';
  isStudioOpen = false;
  updateLiveStudioSyncUI();
}

function toggleMinimizeStudio() {
  const widget = document.getElementById('liveStudioWidget');
  if (!widget) return;
  isStudioMinimized = !isStudioMinimized;
  widget.classList.toggle('minimized', isStudioMinimized);
}

async function startStudioCam() {
  const video = document.getElementById('studioWebcamVideo');
  const iframe = document.getElementById('studioJitsiIframe');
  const placeholder = document.getElementById('studioPlaceholder');
  if (iframe) iframe.style.display = 'none';
  if (video) video.style.display = 'block';

  try {
    if (!studioStream) {
      studioStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
    }
    if (video) video.srcObject = studioStream;
    if (placeholder) placeholder.style.display = 'none';
  } catch (err) {
    console.warn('Webcam access error:', err);
    if (placeholder) placeholder.style.display = 'block';
    showToast('⚠️ تعذر تشغيل الكاميرا (يرجى التحقق من صلاحيات المتصفح)');
  }
}

function stopStudioCam() {
  if (studioStream) {
    studioStream.getTracks().forEach(t => t.stop());
    studioStream = null;
  }
  const video = document.getElementById('studioWebcamVideo');
  if (video) video.srcObject = null;
}

function setStudioSize(size) {
  const widget = document.getElementById('liveStudioWidget');
  if (!widget) return;
  widget.classList.remove('size-compact', 'size-standard', 'size-large', 'size-split');
  widget.classList.add('size-' + size);

  // Mettre à jour l'état visuel des boutons de taille
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = document.querySelector(`.size-btn[onclick*="${size}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  const names = { compact: 'مصغر (380px)', standard: 'عادي (620px)', large: 'كبير (880px)', split: 'شاشة منقسمة (50%)' };
  showToast(`📐 تم تغيير حجم نافذة البث: ${names[size] || size}`);
}

function loadStudioJitsi() {
  stopStudioCam();
  const video = document.getElementById('studioWebcamVideo');
  const iframe = document.getElementById('studioJitsiIframe');
  const placeholder = document.getElementById('studioPlaceholder');
  if (video) video.style.display = 'none';
  if (iframe) iframe.style.display = 'none';
  if (placeholder) {
    placeholder.style.display = 'block';
    const liveId = (typeof getEffectiveLiveId === 'function') ? getEffectiveLiveId() : (new URLSearchParams(window.location.search).get('liveId') || 'room');
    const meetInput = document.getElementById('modalMeetingUrlInput');
    const customUrl = (meetInput && meetInput.value && meetInput.value.trim()) ? meetInput.value.trim() : '';
    let roomName = 'minassati-live-' + liveId;
    if (customUrl && customUrl.includes('meet.jit.si/')) {
      roomName = customUrl.split('meet.jit.si/')[1].split(/[?#]/)[0] || roomName;
    }
    const isDirectVoiceOn = (typeof isTeacherDirectMicActive !== 'undefined') && isTeacherDirectMicActive;
    const isJitsiRunning = (typeof jitsiPopupRef !== 'undefined') && jitsiPopupRef && !jitsiPopupRef.closed;
    placeholder.innerHTML = `
      <div class="d-flex flex-column align-items-center justify-content-center h-100 p-3">
        <i class="fas fa-microphone-lines fa-2x mb-2" style="color: ${isDirectVoiceOn ? '#10b981' : '#6366f1'};"></i>
        <h6 class="fw-bold text-white mb-1" style="font-family: var(--font-ar);">استوديو الصوت المباشر والفيديو</h6>
        <div class="mb-2 d-flex flex-wrap gap-1 justify-content-center">
          ${isDirectVoiceOn
            ? '<span class="badge bg-success rounded-pill px-3 py-1"><i class="fas fa-circle-dot me-1"></i> الصوت المباشر المدمج شغال 🎙️</span>'
            : '<span class="badge bg-secondary rounded-pill px-3 py-1">الصوت المباشر المدمج متوقف</span>'}
          ${isJitsiRunning ? '<span class="badge bg-primary rounded-pill px-2 py-1">فيديو خارجي نشط</span>' : ''}
        </div>
        <p class="small text-white-50 mb-3 text-center px-2" style="font-size:0.74rem; font-family: var(--font-ar); max-width: 340px; line-height:1.45;">
          يسمعك الطلاب مباشرة داخل صفحة السبورة بدون الحاجة لأي تطبيق أو حساب خارجي (غرفة: <code class="text-info">${roomName}</code>).
        </p>
        <div class="d-flex flex-wrap gap-2 justify-content-center">
          <button class="btn ${isDirectVoiceOn ? 'btn-danger' : 'btn-success'} btn-sm rounded-pill px-3 py-1.5 fw-bold shadow" style="font-family: var(--font-ar);" onclick="toggleTeacherDirectVoice()">
            <i class="fas ${isDirectVoiceOn ? 'fa-microphone-slash' : 'fa-microphone'} me-1"></i> ${isDirectVoiceOn ? 'كتم الصوت المباشر' : 'تشغيل الصوت المباشر 🎙️'}
          </button>
          <button class="btn btn-outline-light btn-sm rounded-pill px-3 py-1.5 fw-bold" style="font-family: var(--font-ar);" onclick="focusOrOpenJitsi()">
            <i class="fas fa-external-link-alt me-1"></i> ${isJitsiRunning ? 'نافذة الفيديو' : 'فتح فيديو خارجي'}
          </button>
        </div>
      </div>
    `;
  }
}

let mediasoupTeacherClient = null;

async function switchStudioMode(mode) {
  currentStudioMode = mode;
  const tabCam = document.getElementById('tabStudioCam');
  const tabJitsi = document.getElementById('tabStudioJitsi');
  const tabMediasoup = document.getElementById('tabStudioMediasoup');
  if (tabCam) tabCam.classList.toggle('active', mode === 'cam');
  if (tabJitsi) tabJitsi.classList.toggle('active', mode === 'jitsi');
  if (tabMediasoup) tabMediasoup.classList.toggle('active', mode === 'mediasoup');

  if (mode === 'mediasoup') {
    const video = document.getElementById('studioWebcamVideo');
    const iframe = document.getElementById('studioJitsiIframe');
    const placeholder = document.getElementById('studioPlaceholder');
    if (iframe) iframe.style.display = 'none';
    if (video) video.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';

    try {
      showToast('⚡ جارٍ تهيئة البث المباشر بتقنية Mediasoup SFU...');
      if (!mediasoupTeacherClient && window.LiveClient) {
        mediasoupTeacherClient = new window.LiveClient({
          liveId: (typeof currentActiveLiveId !== 'undefined' && currentActiveLiveId) ? currentActiveLiveId : 'default',
          role: 'teacher',
          userName: 'الأستاذ بولقرون',
          videoElement: video,
          onStateChange: (state, label) => {
            showToast(label);
          }
        });
        await mediasoupTeacherClient.init();
      }
      if (mediasoupTeacherClient) {
        await mediasoupTeacherClient.startTeacherBroadcast({ video: true, audio: true });
        showToast('✅ أنت تبث الآن مباشرة بتقنية Mediasoup SFU (حتى 100+ تلميذ)');
      }
    } catch (err) {
      console.error('[Mediasoup Teacher Error]', err);
      showToast('❌ تعذر تشغيل Mediasoup: ' + (err.message || err));
    }
  } else if (mode === 'cam') {
    if (mediasoupTeacherClient) {
      mediasoupTeacherClient.stopTeacherBroadcast();
    }
    await startStudioCam();
  } else {
    if (mediasoupTeacherClient) {
      mediasoupTeacherClient.stopTeacherBroadcast();
    }
    loadStudioJitsi();
  }
}

function toggleCamMirror() {
  const video = document.getElementById('studioWebcamVideo');
  if (!video) return;
  isCamMirrored = !isCamMirrored;
  video.classList.toggle('unmirrored', !isCamMirrored);
  showToast(isCamMirrored ? 'تم تفعيل وضع المرآة للكاميرا' : 'تم إلغاء وضع المرآة');
}

// ── 4. 1-CLICK HD VIDEO & AUDIO RECORDING ──
let mediaRecorder = null;
let recordedVideoChunks = [];
let recordTimerInterval = null;
let recordSecondsCount = 0;
let recorderAudioStream = null;

async function toggleSeanceRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    stopSeanceRecording();
  } else {
    await startSeanceRecording();
  }
}

async function startSeanceRecording() {
  const btn = document.getElementById('btnRecordSeance');
  const timerBadge = document.getElementById('recordTimerBadge');
  const label = document.getElementById('recordBtnLabel');

  try {
    // 1. Audio du microphone haute fidélité (avec annulation d'écho et suppression de bruit)
    try {
      recorderAudioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000
        }
      });
    } catch (eAudio) {
      console.warn('Microphone not available for recording:', eAudio);
      recorderAudioStream = null;
      showToast('⚠️ سيتم التسجيل بدون صوت ميكروفون (تحقق من إذن الميكروفون).');
    }

    // 2. Détection du mode de résolution choisi (1080p ou 4K)
    const qualityEl = document.getElementById('recordQualitySelect');
    const chosenQuality = qualityEl ? qualityEl.value : '1080p';
    const is4K = chosenQuality === '4k';

    const targetWidth = is4K ? 3840 : 1920;
    const targetHeight = is4K ? 2160 : 1080;
    const targetBitrate = is4K ? 5500000 : 2200000;

    // 🎨 Création d'une toile d'enregistrement pure (Studio Pure Board)
    // Cette toile capture UNIQUEMENT le quadrillage blanc + vos tracés/équations/schémas
    // sans aucune barre d'outils, sans menus et sans popups.
    if (!window.recordingOffscreenCanvas) {
      window.recordingOffscreenCanvas = document.createElement('canvas');
    }
    const offCanvas = window.recordingOffscreenCanvas;
    offCanvas.width = targetWidth;
    offCanvas.height = targetHeight;
    const offCtx = offCanvas.getContext('2d');

    // Préparation du motif de quadrillage millimétré haute définition
    const gridSpacing = 24 * (targetWidth / (canvas.width || window.innerWidth));
    const majorGridSpacing = gridSpacing * 5;

    // Boucle de rendu dynamique à 30 images/seconde
    let isPureRecordingActive = true;
    window._isPureRecordingActive = true;

    function renderPureRecordingFrame() {
      if (!window._isPureRecordingActive) return;

      const W = offCanvas.width;
      const H = offCanvas.height;

      // 1. Fond blanc pur
      offCtx.fillStyle = '#ffffff';
      offCtx.fillRect(0, 0, W, H);

      // 2. Tracé du quadrillage (si actif sur la page)
      const currentBg = document.getElementById('board-body')?.className || 'bg-grid';
      if (currentBg.includes('grid') || currentBg.includes('phys')) {
        offCtx.save();
        offCtx.lineWidth = 1;

        // Lignes fines du quadrillage
        offCtx.strokeStyle = 'rgba(203, 213, 225, 0.75)';
        offCtx.beginPath();
        for (let x = 0; x <= W; x += gridSpacing) {
          offCtx.moveTo(x, 0);
          offCtx.lineTo(x, H);
        }
        for (let y = 0; y <= H; y += gridSpacing) {
          offCtx.moveTo(0, y);
          offCtx.lineTo(W, y);
        }
        offCtx.stroke();

        // Lignes principales accentuées pour cours de physique
        if (currentBg.includes('phys') || currentBg.includes('grid')) {
          offCtx.strokeStyle = 'rgba(147, 197, 253, 0.4)';
          offCtx.lineWidth = 1.4;
          offCtx.beginPath();
          for (let x = 0; x <= W; x += majorGridSpacing) {
            offCtx.moveTo(x, 0);
            offCtx.lineTo(x, H);
          }
          for (let y = 0; y <= H; y += majorGridSpacing) {
            offCtx.moveTo(0, y);
            offCtx.lineTo(W, y);
          }
          offCtx.stroke();
        }
        offCtx.restore();
      }

      // 3. Dessin des objets Fabric (tracés, équations, circuits, images)
      const mainCanvasEl = canvas.lowerCanvasEl || canvas.getElement();
      if (mainCanvasEl) {
        offCtx.drawImage(mainCanvasEl, 0, 0, W, H);
      }

      // 4. Filigrane officiel élégant de l'enseignant (en haut à gauche de la vidéo)
      const watermarkEl = document.getElementById('officialWatermarkCard');
      if (watermarkEl && !watermarkEl.classList.contains('d-none')) {
        offCtx.save();
        offCtx.font = `bold ${Math.round(18 * (W / 1920))}px sans-serif`;
        offCtx.fillStyle = '#1e293b';
        offCtx.textAlign = 'left';
        offCtx.textBaseline = 'top';
        const teacherName = document.querySelector('.wm-title')?.textContent?.trim() || 'منصتي التعليمية';
        const subName = document.querySelector('.wm-sub')?.textContent?.trim() || 'الأستاذ بولقرون';
        offCtx.fillText(teacherName, 24 * (W / 1920), 20 * (H / 1080));
        offCtx.font = `${Math.round(14 * (W / 1920))}px sans-serif`;
        offCtx.fillStyle = '#ea580c';
        offCtx.fillText(subName, 24 * (W / 1920), 45 * (H / 1080));
        offCtx.restore();
      }

      requestAnimationFrame(renderPureRecordingFrame);
    }

    renderPureRecordingFrame();

    // Capture directe et fluide du flux 30 FPS depuis le canvas pur
    const videoStream = offCanvas.captureStream(30);
    const isDisplayMedia = false;

    recorderVideoStream = videoStream;
    const tracks = [...videoStream.getVideoTracks()];
    if (recorderAudioStream) {
      tracks.push(...recorderAudioStream.getAudioTracks());
    }
    const combinedStream = new MediaStream(tracks);

    // Arrêter l'enregistrement automatiquement si l'utilisateur clique sur "Arrêter le partage d'écran" du navigateur
    if (isDisplayMedia && tracks[0]) {
      tracks[0].onended = () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          stopSeanceRecording();
        }
      };
    }

    // 3. Détection du format vidéo optimal pour YouTube (VP9 prioritaire pour une netteté maximale et un poids plume)
    const mimeTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm'
    ];
    let selectedMime = '';
    for (const m of mimeTypes) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) {
        selectedMime = m;
        break;
      }
    }

    recordedVideoChunks = [];
    const recorderOptions = {
      videoBitsPerSecond: targetBitrate,
      audioBitsPerSecond: 128000
    };
    if (selectedMime) recorderOptions.mimeType = selectedMime;

    mediaRecorder = new MediaRecorder(combinedStream, recorderOptions);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedVideoChunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      finishSeanceRecording(selectedMime || 'video/webm');
    };

    mediaRecorder.start(1000);

    // 📼 Démarrage synchrone de l'enregistrement vectoriel léger sur le serveur (si live)
    const liveId = getEffectiveLiveId();
    if (liveId) {
      fetch('/api/whiteboard/recording/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': (window.MINASSATI_CSRF || '')
        },
        body: JSON.stringify({
          liveId,
          title: currentSessionTitle || 'حصة فيزياء مسجلة',
          level: (new URLSearchParams(window.location.search).get('level')) || '3AS'
        })
      }).catch(e => console.warn('Vector recording start notice:', e));
    }

    // UI Update
    recordSecondsCount = 0;
    if (timerBadge) {
      timerBadge.textContent = '00:00';
      timerBadge.classList.remove('d-none');
    }
    if (label) label.textContent = 'إيقاف وحفظ';
    if (btn) {
      btn.classList.add('recording-active');
      btn.title = 'انقر هنا لإيقاف التسجيل وتنزيل ملف الفيديو فوراً (أو F10)';
    }

    const pauseBtn = document.getElementById('btnRecordPause');
    if (pauseBtn) {
      pauseBtn.classList.remove('d-none');
      const pauseIcon = document.getElementById('recordPauseIcon');
      if (pauseIcon) pauseIcon.className = 'fas fa-pause';
      pauseBtn.title = 'إيقاف مؤقت للتسجيل (F9)';
    }

    recordTimerInterval = setInterval(() => {
      recordSecondsCount++;
      const m = String(Math.floor(recordSecondsCount / 60)).padStart(2, '0');
      const s = String(recordSecondsCount % 60).padStart(2, '0');
      if (timerBadge) timerBadge.textContent = `${m}:${s}`;
    }, 1000);

    showToast('🔴 بدأ تسجيل درس الفيديو بنجاح! (F9: إيقاف مؤقت / F10: إنهاء وحفظ)');
  } catch (err) {
    console.error('Recording start error:', err);
    showToast('فشل بدء التسجيل: ' + (err.message || 'خطأ غير متوقع'));
  }
}

// ⏸️ الإيقاف المؤقت والاستئناف لتسجيل نقي بدون مونتاج
function togglePauseSeanceRecording() {
  if (!mediaRecorder) return;
  const pauseBtn = document.getElementById('btnRecordPause');
  const pauseIcon = document.getElementById('recordPauseIcon');
  const timerBadge = document.getElementById('recordTimerBadge');

  if (mediaRecorder.state === 'recording') {
    mediaRecorder.pause();
    if (recordTimerInterval) {
      clearInterval(recordTimerInterval);
      recordTimerInterval = null;
    }
    if (pauseIcon) pauseIcon.className = 'fas fa-play text-success';
    if (pauseBtn) {
      pauseBtn.title = 'استئناف التسجيل (F9)';
      pauseBtn.classList.add('pulse-anim');
    }
    if (timerBadge) timerBadge.classList.add('opacity-50');
    showToast('⏸️ تم إيقاف التسجيل مؤقتاً (Pause). انقر F9 أو زر التشغيل للمتابعة.');
  } else if (mediaRecorder.state === 'paused') {
    mediaRecorder.resume();
    if (pauseIcon) pauseIcon.className = 'fas fa-pause text-warning';
    if (pauseBtn) {
      pauseBtn.title = 'إيقاف مؤقت (F9)';
      pauseBtn.classList.remove('pulse-anim');
    }
    if (timerBadge) timerBadge.classList.remove('opacity-50');

    recordTimerInterval = setInterval(() => {
      recordSecondsCount++;
      const m = String(Math.floor(recordSecondsCount / 60)).padStart(2, '0');
      const s = String(recordSecondsCount % 60).padStart(2, '0');
      if (timerBadge) timerBadge.textContent = `${m}:${s}`;
    }, 1000);

    showToast('▶️ تم استئناف التسجيل.');
  }
}

// 🎬 وضع الاستوديو النظيف المخصص للتسجيل (Studio Clean Focus Mode)
let isStudioModeActive = false;
function toggleStudioFocusMode() {
  isStudioModeActive = !isStudioModeActive;
  const btn = document.getElementById('btnStudioMode');
  const icon = document.getElementById('studioModeIcon');
  
  if (isStudioModeActive) {
    document.body.classList.add('studio-clean-mode');
    if (icon) icon.className = 'fas fa-tv text-primary';
    if (btn) btn.title = 'إلغاء وضع الاستوديو النظيف وإظهار كافة الأشرطة';
    showToast('🎬 تم تفعيل وضع الاستوديو النظيف: الأشرطة تختفي تلقائياً لتركيز الكاميرا على الشرح.');
  } else {
    document.body.classList.remove('studio-clean-mode');
    if (icon) icon.className = 'fas fa-clapperboard text-dark';
    if (btn) btn.title = 'وضع الاستوديو النظيف المخصص للتسجيل';
    showToast('تم استرجاع مظهر الأشرطة العادي.');
  }
}

let recorderVideoStream = null;

function stopSeanceRecording() {
  window._isPureRecordingActive = false;
  if (recordTimerInterval) {
    clearInterval(recordTimerInterval);
    recordTimerInterval = null;
  }
  const pauseBtn = document.getElementById('btnRecordPause');
  if (pauseBtn) pauseBtn.classList.add('d-none');

  if (recorderAudioStream) {
    recorderAudioStream.getTracks().forEach(t => t.stop());
    recorderAudioStream = null;
  }
  if (recorderVideoStream) {
    recorderVideoStream.getTracks().forEach(t => t.stop());
    recorderVideoStream = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

function finishSeanceRecording(mimeType) {
  const btn = document.getElementById('btnRecordSeance');
  const timerBadge = document.getElementById('recordTimerBadge');
  const label = document.getElementById('recordBtnLabel');
  const pauseBtn = document.getElementById('btnRecordPause');

  if (timerBadge) timerBadge.classList.add('d-none');
  if (label) label.textContent = 'تسجيل';
  if (pauseBtn) pauseBtn.classList.add('d-none');
  if (btn) {
    btn.classList.remove('recording-active');
    btn.title = 'تسجيل الحصة فيديو HD مع صوت الميكروفون (F9)';
  }

  if (recordedVideoChunks.length === 0) {
    showToast('تنبيه: لم يتم تسجيل أي بيانات فيديو.');
    return;
  }

  // 📝 4. Réglage intelligent du Titre de la leçon pour YouTube
  const defaultLessonTitle = (currentSessionTitle && currentSessionTitle !== 'حصة فيزياء مباشرة')
    ? currentSessionTitle
    : `درس_فيزياء_${new Date().toISOString().slice(0, 10)}`;

  let finalLessonName = prompt('🏷️ اسم الدرس / الفيديو لتحميله وتنظيمه لقناة YouTube:', defaultLessonTitle);
  if (!finalLessonName || !finalLessonName.trim()) {
    finalLessonName = defaultLessonTitle;
  }
  currentSessionTitle = finalLessonName.trim();

  const blob = new Blob(recordedVideoChunks, { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const cleanTitle = finalLessonName.trim().replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '_');
  const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
  const qualityTag = (document.getElementById('recordQualitySelect')?.value || '1080p').toUpperCase();
  a.download = `${cleanTitle}_${qualityTag}.${ext}`;
  a.href = url;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);

  // 📼 Finalisation et sauvegarde du replay vectoriel ultra-léger sur le serveur (si applicable)
  const liveId = getEffectiveLiveId();
  if (liveId) {
    fetch('/api/whiteboard/recording/stop', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({ liveId })
    }).then(r => r.json()).then(res => {
      if (res && res.success) {
        showToast(`⚡ تم حفظ التسجيل التفاعلي الخفيف بنجاح (${res.sizeKb} Ko)!`);
      }
    }).catch(e => console.warn('Vector recording stop notice:', e));
  }

  showToast(`✅ تم حفظ الفيديو: ${cleanTitle}_${qualityTag}.${ext} بنجاح!`);
}

// ── 5. ULTRA-LIGHTWEIGHT LIVE STUDENT CANVAS SYNC (SSE) ──
let isLiveSyncActive = false;
let liveSyncDebounceTimer = null;

// ── BUILT-IN BIDIRECTIONAL LIVE VOICE STATE (TEACHER ⇄ STUDENTS) ──
let isTeacherDirectMicActive = false;
let isStudentMicAllowed = true;
let teacherAudioCtx = null;
let teacherMicStream = null;
let teacherMicSource = null;
let teacherMicProcessor = null;
let teacherIncomingGain = null;
let teacherDownsampleBuffer = [];
let teacherSilenceFramesCount = 0;
let teacherAudioSendInFlight = false;
let teacherVoiceSSE = null;
let teacherVoicePollTimer = null;
let teacherLastSeenAudioSeq = 0;
let teacherNextPlayTimeBySender = {};
let studentSpeakingHideTimer = null;
const TEACHER_SENDER_ID = 'teacher_' + Math.random().toString(36).substring(2, 9);
const VOICE_TARGET_SAMPLE_RATE = 12000;
const VOICE_PACKET_SAMPLES = 3000; // ~250ms par paquet à 12 kHz

function encodeLinearToUlawByte(sample) {
  let s = Math.max(-1, Math.min(1, sample));
  let pcm = Math.round(s * 32767);
  let mask = 0xFF;
  if (pcm < 0) {
    pcm = -pcm;
    mask = 0x7F;
  }
  if (pcm > 32635) pcm = 32635;
  pcm += 0x84;
  let exponent = 7;
  for (let expMask = 0x4000; (pcm & expMask) === 0 && exponent > 0; exponent--, expMask >>= 1) {}
  const mantissa = (pcm >> (exponent + 3)) & 0x0F;
  const ulaw = (exponent << 4) | mantissa;
  return (~ulaw) & mask;
}

function decodeUlawByteToLinear(uVal) {
  uVal = (~uVal) & 0xFF;
  const sign = (uVal & 0x80);
  const exponent = (uVal >> 4) & 0x07;
  const mantissa = uVal & 0x0F;
  let sample = (((mantissa << 3) + 0x84) << exponent) - 0x84;
  return (sign ? -sample : sample) / 32768.0;
}

function float32ToUlawBase64(float32Arr) {
  const len = float32Arr.length;
  const bytes = new Uint8Array(len);
  let binary = '';
  for (let i = 0; i < len; i++) {
    const b = encodeLinearToUlawByte(float32Arr[i]);
    bytes[i] = b;
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

function ulawBase64ToFloat32(b64) {
  const binary = atob(b64);
  const len = binary.length;
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = decodeUlawByteToLinear(binary.charCodeAt(i));
  }
  return out;
}

function ensureTeacherAudioContext() {
  if (!teacherAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    teacherAudioCtx = new AudioCtx();
    teacherIncomingGain = teacherAudioCtx.createGain();
    teacherIncomingGain.gain.value = 1.15;
    teacherIncomingGain.connect(teacherAudioCtx.destination);
  }
  if (teacherAudioCtx.state === 'suspended') {
    teacherAudioCtx.resume().catch(() => {});
  }
  return teacherAudioCtx;
}

function updateTeacherDirectVoiceUI() {
  const btn = document.getElementById('btnTeacherDirectMic');
  const icon = document.getElementById('teacherDirectMicIcon');
  const label = document.getElementById('teacherDirectMicLabel');
  const permBtn = document.getElementById('btnToggleStudentMicPerm');
  const permIcon = document.getElementById('studentMicPermIcon');

  if (btn && icon && label) {
    if (isTeacherDirectMicActive) {
      btn.classList.add('border-success', 'bg-success-subtle', 'text-success');
      icon.className = 'fas fa-microphone text-success fa-beat-fade';
      label.textContent = 'الصوت شغال 🎙️';
    } else {
      btn.classList.remove('border-success', 'bg-success-subtle', 'text-success');
      icon.className = 'fas fa-microphone-slash text-danger';
      label.textContent = 'صوت مباشر';
    }
  }

  if (permBtn && permIcon) {
    if (isStudentMicAllowed) {
      permBtn.title = 'ميكروفون الطلاب مسموح (انقر لكتم ميكروفونات جميع الطلاب)';
      permIcon.className = 'fas fa-hand text-success';
    } else {
      permBtn.title = 'ميكروفون الطلاب مكتوم حالياً (انقر للسماح للطلاب بالتحدث)';
      permIcon.className = 'fas fa-microphone-lines-slash text-danger';
    }
  }

  if (typeof isStudioOpen !== 'undefined' && isStudioOpen && typeof currentStudioMode !== 'undefined' && currentStudioMode === 'jitsi') {
    loadStudioJitsi();
  }
}

async function toggleTeacherDirectVoice() {
  if (isTeacherDirectMicActive) {
    await stopTeacherDirectVoice();
    showToast('🔇 تم كتم الميكروفون المباشر للأستاذ');
  } else {
    const ok = await startTeacherDirectVoice(false);
    if (ok) {
      if (!isLiveSyncActive) {
        isLiveSyncActive = true;
        updateLiveStudioSyncUI();
        debouncedPushLiveSync(true);
        startSeanceTimer();
      }
      showToast('🎙️ الميكروفون المباشر شغال! يسمعك جميع الطلاب الآن داخل صفحة السبورة');
    }
  }
}

async function startTeacherDirectVoice(silentIfBlocked = false) {
  // ⚡ LiveKit WebRTC prioritaire si connecté (Voix HD Opus < 100ms)
  if (livekitRoom && livekitRoom.state === 'connected') {
    try {
      await livekitRoom.localParticipant.setMicrophoneEnabled(true);
      isTeacherDirectMicActive = true;
      updateTeacherDirectVoiceUI();
      const liveId = getEffectiveLiveId();
      fetch('/api/whiteboard/live-stream/voice-control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': (window.MINASSATI_CSRF || '') },
        body: JSON.stringify({ liveId, voiceActive: true, allowStudentMic: isStudentMicAllowed })
      }).catch(() => {});
      return true;
    } catch (lkErr) {
      console.warn('[LiveKit] Mic activation error, fallback to legacy:', lkErr);
    }
  }

  if (isTeacherDirectMicActive && teacherMicStream) {
    updateTeacherDirectVoiceUI();
    return true;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (!silentIfBlocked) showToast('⚠️ متصفحك لا يدعم تشغيل الميكروفون المباشر');
    return false;
  }

  try {
    const ctx = ensureTeacherAudioContext();
    if (!ctx) return false;

    teacherMicStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      },
      video: false
    });

    teacherMicSource = ctx.createMediaStreamSource(teacherMicStream);
    // Filtre passe-haut léger (85 Hz) pour éliminer le souffle grave et clarifier la voix
    const highPass = ctx.createBiquadFilter();
    highPass.type = 'highpass';
    highPass.frequency.value = 85;

    teacherMicProcessor = ctx.createScriptProcessor(4096, 1, 1);
    teacherDownsampleBuffer = [];
    teacherSilenceFramesCount = 0;

    const inputRate = ctx.sampleRate || 48000;
    const ratio = inputRate / VOICE_TARGET_SAMPLE_RATE;

    teacherMicProcessor.onaudioprocess = (e) => {
      if (!isTeacherDirectMicActive) return;
      const input = e.inputBuffer.getChannelData(0);
      if (!input || input.length === 0) return;

      // Downsampling avec moyennage anti-crénelage vers 12000 Hz
      let pos = 0;
      while (pos < input.length) {
        const nextPos = Math.min(input.length, Math.round(pos + ratio));
        let sum = 0;
        let count = 0;
        for (let i = Math.floor(pos); i < nextPos; i++) {
          sum += input[i];
          count++;
        }
        const sample = count > 0 ? (sum / count) : input[Math.floor(pos)];
        teacherDownsampleBuffer.push(sample);
        pos += ratio;
      }

      if (teacherDownsampleBuffer.length >= VOICE_PACKET_SAMPLES) {
        const chunk = teacherDownsampleBuffer.splice(0, VOICE_PACKET_SAMPLES);
        // Calcul RMS pour détecter la parole vs silence pur
        let sumSq = 0;
        for (let i = 0; i < chunk.length; i++) {
          sumSq += chunk[i] * chunk[i];
        }
        const rms = Math.sqrt(sumSq / chunk.length);
        if (rms < 0.0045) {
          teacherSilenceFramesCount++;
          if (teacherSilenceFramesCount > 2) {
            return; // Économie de bande passante pendant les silences
          }
        } else {
          teacherSilenceFramesCount = 0;
        }

        queueTeacherAudioChunk(chunk);
      }
    };

    // Connecter via un GainNode à 0 pour que ScriptProcessor tourne sans retour casque local
    const zeroGain = ctx.createGain();
    zeroGain.gain.value = 0;
    teacherMicSource.connect(highPass);
    highPass.connect(teacherMicProcessor);
    teacherMicProcessor.connect(zeroGain);
    zeroGain.connect(ctx.destination);

    isTeacherDirectMicActive = true;
    updateTeacherDirectVoiceUI();
    startTeacherIncomingVoiceListener();

    // Notifier le serveur que le canal vocal est actif
    const liveId = getEffectiveLiveId();
    fetch('/api/whiteboard/live-stream/voice-control', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        liveId,
        voiceActive: true,
        allowStudentMic: isStudentMicAllowed
      })
    }).catch(() => {});

    return true;
  } catch (err) {
    console.warn('Teacher direct mic error:', err);
    if (!silentIfBlocked) {
      showToast('⚠️ يرجى السماح للمتصفح باستخدام الميكروفون لبث صوتك للطلاب');
    }
    return false;
  }
}

async function stopTeacherDirectVoice() {
  isTeacherDirectMicActive = false;
  if (livekitRoom && livekitRoom.state === 'connected') {
    try {
      await livekitRoom.localParticipant.setMicrophoneEnabled(false);
    } catch (e) {}
  }
  if (teacherMicProcessor) {
    try { teacherMicProcessor.disconnect(); } catch (e) {}
    teacherMicProcessor.onaudioprocess = null;
    teacherMicProcessor = null;
  }
  if (teacherMicSource) {
    try { teacherMicSource.disconnect(); } catch (e) {}
    teacherMicSource = null;
  }
  if (teacherMicStream) {
    try { teacherMicStream.getTracks().forEach(t => t.stop()); } catch (e) {}
    teacherMicStream = null;
  }
  teacherDownsampleBuffer = [];
  updateTeacherDirectVoiceUI();

  const liveId = getEffectiveLiveId();
  fetch('/api/whiteboard/live-stream/voice-control', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-csrf-token': (window.MINASSATI_CSRF || '')
    },
    body: JSON.stringify({
      liveId,
      voiceActive: false,
      allowStudentMic: isStudentMicAllowed
    })
  }).catch(() => {});
}

let teacherAudioQueue = [];
let isProcessingTeacherAudioQueue = false;

function queueTeacherAudioChunk(float32Chunk) {
  if (teacherAudioQueue.length > 10) {
    teacherAudioQueue.shift(); // Tampon de sécurité max 10 paquets (évite l'accumulation si coupure réseau totale)
  }
  teacherAudioQueue.push(float32Chunk);
  processTeacherAudioQueue();
}

async function processTeacherAudioQueue() {
  if (isProcessingTeacherAudioQueue || teacherAudioQueue.length === 0) return;
  isProcessingTeacherAudioQueue = true;
  try {
    while (teacherAudioQueue.length > 0) {
      const chunk = teacherAudioQueue.shift();
      const liveId = getEffectiveLiveId();
      const teacherEl = document.getElementById('watermarkTeacher');
      const teacherName = (teacherEl && teacherEl.textContent) ? teacherEl.textContent.trim() : 'الأستاذ';
      const audioData = float32ToUlawBase64(chunk);

      await fetch('/api/whiteboard/live-stream/audio-push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': (window.MINASSATI_CSRF || '')
        },
        body: JSON.stringify({
          liveId,
          senderId: TEACHER_SENDER_ID,
          senderName: teacherName,
          role: 'teacher',
          sampleRate: VOICE_TARGET_SAMPLE_RATE,
          codec: 'ulaw',
          audioData
        })
      });
    }
  } catch (e) {
    // Ignorer silencieusement et continuer
  } finally {
    isProcessingTeacherAudioQueue = false;
    if (teacherAudioQueue.length > 0) {
      setTimeout(processTeacherAudioQueue, 25);
    }
  }
}

async function sendTeacherAudioChunk(float32Chunk) {
  queueTeacherAudioChunk(float32Chunk);
}

async function toggleAllowStudentMic() {
  isStudentMicAllowed = !isStudentMicAllowed;
  updateTeacherDirectVoiceUI();
  const liveId = getEffectiveLiveId();
  try {
    await fetch('/api/whiteboard/live-stream/voice-control', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        liveId,
        voiceActive: isTeacherDirectMicActive,
        allowStudentMic: isStudentMicAllowed
      })
    });
    showToast(isStudentMicAllowed
      ? '✋ تم السماح للطلاب بطرح الأسئلة الصوتية مباشرة'
      : '🔇 تم كتم ميكروفونات جميع الطلاب');
  } catch (e) {}
}

function startTeacherIncomingVoiceListener() {
  const liveId = getEffectiveLiveId();
  if (!teacherVoiceSSE) {
    try {
      teacherVoiceSSE = new EventSource('/api/whiteboard/live-stream/events/' + encodeURIComponent(liveId) + '?role=teacher');
      teacherVoiceSSE.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data && data.type === 'audio' && data.packet) {
            handleTeacherIncomingAudioPacket(data.packet);
          } else if (data && data.type === 'attendees') {
            updateLiveAttendeesListUI(data.attendees || [], data.count);
          }
        } catch (e) {}
      };
      teacherVoiceSSE.onerror = () => {
        try { teacherVoiceSSE.close(); } catch (e) {}
        teacherVoiceSSE = null;
      };
    } catch (e) {}
  }

  if (!teacherVoicePollTimer) {
    teacherVoicePollTimer = setInterval(async () => {
      try {
        const currentLiveId = getEffectiveLiveId();
        const res = await fetch(`/api/whiteboard/live-stream/audio-poll/${encodeURIComponent(currentLiveId)}?since=${teacherLastSeenAudioSeq}&senderId=${encodeURIComponent(TEACHER_SENDER_ID)}&role=teacher`);
        const data = await res.json();
        if (data && Array.isArray(data.packets)) {
          data.packets.forEach(pkt => handleTeacherIncomingAudioPacket(pkt));
        }
        if (data && Array.isArray(data.attendees)) {
          updateLiveAttendeesListUI(data.attendees, data.attendeesCount);
        }
      } catch (e) {}
    }, 1500);
  }
}

function stopTeacherIncomingVoiceListener() {
  if (teacherVoiceSSE) {
    try { teacherVoiceSSE.close(); } catch (e) {}
    teacherVoiceSSE = null;
  }
  if (teacherVoicePollTimer) {
    clearInterval(teacherVoicePollTimer);
    teacherVoicePollTimer = null;
  }
}

function handleTeacherIncomingAudioPacket(packet) {
  if (!packet || !packet.audioData) return;
  if (packet.senderId === TEACHER_SENDER_ID) return;
  if (packet.seq && packet.seq <= teacherLastSeenAudioSeq) return;
  if (packet.seq) teacherLastSeenAudioSeq = packet.seq;

  // Afficher le badge de l'élève qui parle
  if (packet.role === 'student') {
    const badge = document.getElementById('studentSpeakingBadge');
    const txt = document.getElementById('studentSpeakingText');
    if (badge && txt) {
      txt.textContent = `🗣️ ${packet.senderName || 'تلميذ'} يتحدث...`;
      badge.classList.remove('d-none');
      if (studentSpeakingHideTimer) clearTimeout(studentSpeakingHideTimer);
      studentSpeakingHideTimer = setTimeout(() => {
        badge.classList.add('d-none');
      }, 2200);
    }
  }

  try {
    const ctx = ensureTeacherAudioContext();
    if (!ctx) return;
    const samples = ulawBase64ToFloat32(packet.audioData);
    if (!samples || samples.length === 0) return;

    // Adoucir les extrémités (fade 24 échantillons ~ 2ms) pour éviter tout clic
    const fadeLen = Math.min(24, Math.floor(samples.length / 4));
    for (let i = 0; i < fadeLen; i++) {
      const factor = i / fadeLen;
      samples[i] *= factor;
      samples[samples.length - 1 - i] *= factor;
    }

    const sampleRate = Number(packet.sampleRate) || VOICE_TARGET_SAMPLE_RATE;
    const audioBuffer = ctx.createBuffer(1, samples.length, sampleRate);
    audioBuffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(teacherIncomingGain || ctx.destination);

    const senderKey = packet.senderId || 'student';
    const now = ctx.currentTime;
    let startAt = teacherNextPlayTimeBySender[senderKey] || 0;
    if (startAt < now || startAt > now + 1.8) {
      startAt = now + 0.30;
    }
    source.start(startAt);
    teacherNextPlayTimeBySender[senderKey] = startAt + audioBuffer.duration;
  } catch (e) {
    console.warn('Error playing student audio:', e);
  }
}

/* ══════════════════════════════════════════════════════════
   LIVEKIT WEBRTC REAL-TIME ENGINE (TEACHER)
   Voix HD Opus < 100ms & Synchronisation vectorielle instantanée
   ══════════════════════════════════════════════════════════ */
let livekitRoom = null;
let isLivekitConnected = false;

async function initTeacherLivekit() {
  if (typeof LivekitClient === 'undefined') {
    console.warn('[LiveKit] Client library not loaded, using fallback sync.');
    return;
  }
  const liveId = getEffectiveLiveId();
  try {
    const res = await fetch('/api/whiteboard/livekit/token/' + encodeURIComponent(liveId));
    const data = await res.json();
    if (!data || !data.success || !data.token) {
      console.warn('[LiveKit] Token not available, using fallback sync.');
      return;
    }

    livekitRoom = new LivekitClient.Room({
      adaptiveStream: true,
      dynacast: true,
      audioCaptureDefaults: {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: true
      }
    });

    livekitRoom.on(LivekitClient.RoomEvent.ParticipantConnected, () => {
      syncLivekitAttendeesToUI();
    });
    livekitRoom.on(LivekitClient.RoomEvent.ParticipantDisconnected, () => {
      syncLivekitAttendeesToUI();
    });

    // Écoute des paquets de données envoyés par les élèves (main levée, chat)
    livekitRoom.on(LivekitClient.RoomEvent.DataReceived, (payload, participant) => {
      try {
        const text = new TextDecoder().decode(payload);
        const msg = JSON.parse(text);
        if (msg.type === 'hand_raise') {
          handleStudentHandRaiseLivekit(participant ? participant.identity : '', msg.raised, msg.studentName);
        }
      } catch (e) {}
    });

    // Écoute de l'audio des élèves qui prennent la parole
    livekitRoom.on(LivekitClient.RoomEvent.TrackSubscribed, (track, publication, participant) => {
      if (track.kind === LivekitClient.Track.Kind.Audio) {
        const audioEl = track.attach();
        audioEl.id = 'livekit-audio-' + (participant ? participant.identity : 'anon');
        document.body.appendChild(audioEl);
        if (participant) {
          showStudentSpeakingBadge(participant.name || 'تلميذ');
        }
      }
    });
    livekitRoom.on(LivekitClient.RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
      const el = document.getElementById('livekit-audio-' + (participant ? participant.identity : 'anon'));
      if (el) el.remove();
    });

    await livekitRoom.connect(data.url, data.token);
    isLivekitConnected = true;
    console.log('✅ [LiveKit] Connecté à la salle WebRTC :', data.room);
    showToast('🟢 متصل بالبث فائق السرعة LiveKit (WebRTC)');
    syncLivekitAttendeesToUI();

    // Si le micro enseignant était déjà activé
    if (isTeacherDirectMicActive) {
      await livekitRoom.localParticipant.setMicrophoneEnabled(true);
    }
  } catch (err) {
    console.warn('[LiveKit] Connection warning:', err);
  }
}

function syncLivekitAttendeesToUI() {
  if (!livekitRoom || !livekitRoom.remoteParticipants) return;
  const lkStudents = [];
  livekitRoom.remoteParticipants.forEach((p) => {
    let meta = {};
    try { meta = JSON.parse(p.metadata || '{}'); } catch (e) {}
    if (meta.role !== 'teacher') {
      lkStudents.push({
        senderId: p.identity,
        name: p.name || 'تلميذ',
        role: 'student',
        handRaised: !!p.isHandRaised,
        micAllowed: true,
        joinedAt: p.joinedAt ? p.joinedAt.getTime() : Date.now()
      });
    }
  });

  if (lkStudents.length > 0) {
    lkStudents.forEach(st => {
      const idx = currentLiveAttendees.findIndex(a => a.senderId === st.senderId);
      if (idx >= 0) {
        currentLiveAttendees[idx] = { ...currentLiveAttendees[idx], ...st };
      } else {
        currentLiveAttendees.push(st);
      }
    });
    updateAttendeesDrawerUI();
  }
}

function handleStudentHandRaiseLivekit(identity, raised, name) {
  if (!identity) return;
  const student = currentLiveAttendees.find(a => a.senderId === identity);
  if (student) {
    student.handRaised = !!raised;
    updateAttendeesDrawerUI();
  } else {
    currentLiveAttendees.push({
      senderId: identity,
      name: name || 'تلميذ',
      role: 'student',
      handRaised: !!raised,
      micAllowed: true,
      joinedAt: Date.now()
    });
    updateAttendeesDrawerUI();
  }
  if (raised) {
    showToast(`✋ التلميذ(ة) ${name || 'حاضر'} يرفع يده لطرح سؤال`);
  }
}

let teacherLiveSocket = null;
function getActiveLiveSocket() {
  if (typeof mediasoupTeacherClient !== 'undefined' && mediasoupTeacherClient && mediasoupTeacherClient.socket && mediasoupTeacherClient.socket.connected) {
    return mediasoupTeacherClient.socket;
  }
  if (teacherLiveSocket && teacherLiveSocket.connected) {
    return teacherLiveSocket;
  }
  if (!teacherLiveSocket && typeof io !== 'undefined') {
    try {
      const liveId = getEffectiveLiveId();
      teacherLiveSocket = io({ transports: ['websocket', 'polling'] });
      teacherLiveSocket.emit('join-live', {
        liveId: liveId,
        senderId: 'teacher_' + Date.now().toString(36),
        name: 'الأستاذة بولقرون',
        role: 'teacher'
      });
    } catch (e) {
      console.warn('[Teacher Socket Init Warning]', e);
    }
  }
  return teacherLiveSocket;
}

let lastLaserBroadcastTime = 0;
function broadcastLaserPosition(xRatio, yRatio) {
  const now = performance.now();
  if (now - lastLaserBroadcastTime < 30) return; // Limiter à 33 fps max pour préserver la bande passante
  lastLaserBroadcastTime = now;

  // 1. LiveKit (si actif)
  if (typeof livekitRoom !== 'undefined' && livekitRoom && livekitRoom.state === 'connected') {
    try {
      const payload = JSON.stringify({ type: 'laser', laser: { xRatio, yRatio } });
      livekitRoom.localParticipant.publishData(new TextEncoder().encode(payload), { reliable: false });
    } catch (e) {}
  }

  // 2. Socket.io (Mediasoup / Socket en direct pour tous les élèves)
  const sock = getActiveLiveSocket();
  if (sock && sock.connected) {
    sock.emit('wb-laser-pointer', { xRatio, yRatio });
  }
}

function initLiveSyncEngine() {
  if (typeof loadScheduledLivesForWhiteboard === 'function') {
    loadScheduledLivesForWhiteboard();
  }
  const params = new URLSearchParams(window.location.search);
  const liveIdParam = params.get('liveId');
  if (liveIdParam && liveIdParam !== 'default' && liveIdParam !== 'room') {
    isLiveSyncActive = true;
    if (typeof updateLiveStudioSyncUI === 'function') updateLiveStudioSyncUI();
    startSeanceTimer();
    startTeacherIncomingVoiceListener();
    initTeacherLivekit();
    getActiveLiveSocket();
    setTimeout(() => {
      debouncedPushLiveSync(true);
    }, 800);
  }

  // ⚡ Synchronisation vectorielle instantanée (Delta Sync) + sauvegarde d'état
  canvas.on('path:created', (opt) => {
    if (isLiveSyncActive && opt && opt.path) {
      if (!opt.path.id) opt.path.id = 'p-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      opt.path.uid = opt.path.id;
      pushLiveVectorDelta({
        action: 'add',
        object: opt.path.toObject(['id', 'uid']),
        boardWidth: canvas.width,
        boardHeight: canvas.height
      });
      debouncedPushLiveSync();
    }
  });

  canvas.on('object:added', (opt) => {
    if (opt && opt.target && opt.target.isInteractivelyDrawing) {
      return; // 🛡️ Attendre que la forme géométrique soit finalisée sur mouse:up avant de la diffuser
    }
    if (isLiveSyncActive && opt && opt.target && opt.target.type !== 'path') {
      if (!opt.target.id) opt.target.id = 'o-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      opt.target.uid = opt.target.id;
      const serialized = opt.target.toObject(['id', 'uid', 'formulaTex', 'selectable', 'evented']);
      if (opt.target.type === 'image' && opt.target._element && opt.target._element.src) {
        if (!serialized.src || serialized.src.startsWith('blob:')) {
          serialized.src = opt.target._element.src;
        }
      }
      pushLiveVectorDelta({
        action: 'add',
        object: serialized,
        boardWidth: canvas.width,
        boardHeight: canvas.height
      });
      debouncedPushLiveSync();
    }
  });

  canvas.on('object:modified', (opt) => {
    if (isLiveSyncActive && opt && opt.target) {
      const objId = opt.target.id || opt.target.uid;
      if (objId) {
        pushLiveVectorDelta({
          action: 'modify',
          objectId: objId,
          left: opt.target.left,
          top: opt.target.top,
          scaleX: opt.target.scaleX,
          scaleY: opt.target.scaleY,
          angle: opt.target.angle
        });
      }
      debouncedPushLiveSync();
    }
  });

  canvas.on('object:removed', (opt) => {
    if (isLiveSyncActive && opt && opt.target) {
      const objId = opt.target.id || opt.target.uid;
      if (objId) {
        pushLiveVectorDelta({
          action: 'remove',
          objectId: objId
        });
      }
      debouncedPushLiveSync();
    }
  });
}

// ── SESSION COLLISION PREVENTER & LIVE ID RESOLVER ──
function getEffectiveLiveId() {
  const params = new URLSearchParams(window.location.search);
  let liveId = params.get('liveId');
  if (liveId && liveId !== 'default' && liveId !== 'room') {
    try { sessionStorage.setItem('minassati_active_live_id', liveId); } catch (e) {}
    return liveId;
  }
  let stored = sessionStorage.getItem('minassati_active_live_id');
  if (!stored) {
    stored = 'live-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    sessionStorage.setItem('minassati_active_live_id', stored);
  }
  const url = new URL(window.location.href);
  url.searchParams.set('liveId', stored);
  window.history.replaceState({}, '', url.toString());
  return stored;
}

// ── JITSI / EXTERNAL VIDEO COMPANION POPUP & MONITOR ──
let jitsiPopupRef = null;
let jitsiStatusCheckInterval = null;

function openTeacherJitsiPopup() {
  const liveId = getEffectiveLiveId();
  if (/^\d+$/.test(String(liveId))) {
    fetch('/admin/live/start/' + encodeURIComponent(liveId), { keepalive: true }).catch(() => {});
  }
  const teacherEl = document.getElementById('watermarkTeacher');
  const teacherName = (teacherEl && teacherEl.textContent) ? teacherEl.textContent.trim() : 'الأستاذ';
  const cleanTeacher = teacherName.replace(/["'\\]/g, '').trim() || 'الأستاذ';

  const meetInput = document.getElementById('modalMeetingUrlInput');
  const customUrl = (meetInput && meetInput.value && meetInput.value.trim()) ? meetInput.value.trim() : '';

  let roomName = 'minassati-live-' + liveId;
  if (customUrl && customUrl.includes('meet.jit.si/')) {
    roomName = customUrl.split('meet.jit.si/')[1].split(/[?#]/)[0] || roomName;
  }

  const targetPopupUrl = (customUrl && !customUrl.includes('meet.jit.si'))
    ? customUrl
    : `https://meet.jit.si/${roomName}#userInfo.displayName=%22${encodeURIComponent(cleanTeacher)}%22&config.prejoinConfig.enabled=false&config.prejoinPageEnabled=false&config.requireDisplayName=false&config.disableDeepLinking=true&config.startWithAudioMuted=false&config.startWithVideoMuted=false&config.lobby.enabled=false`;

  if (jitsiPopupRef && !jitsiPopupRef.closed) {
    try {
      jitsiPopupRef.focus();
    } catch (e) {}
  } else {
    const w = 480;
    const h = 700;
    const left = Math.max(20, (window.screen.availWidth || 1280) - w - 30);
    const top = 50;
    try {
      jitsiPopupRef = window.open(
        targetPopupUrl,
        'MinassatiJitsiLivePopup',
        `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes`
      );
    } catch (err) {
      console.warn('Popup launch failed:', err);
    }
  }

  startJitsiStatusMonitor();
  updateJitsiStatusUI(true);
}

function focusOrOpenJitsi() {
  if (jitsiPopupRef && !jitsiPopupRef.closed) {
    try {
      jitsiPopupRef.focus();
      showToast('🔍 تم إظهار نافذة الفيديو في المقدمة');
    } catch (e) {
      openTeacherJitsiPopup();
    }
  } else {
    openTeacherJitsiPopup();
    showToast('🎥 تم فتح نافذة الفيديو الخارجية');
  }
}

function startJitsiStatusMonitor() {
  if (jitsiStatusCheckInterval) clearInterval(jitsiStatusCheckInterval);
  jitsiStatusCheckInterval = setInterval(() => {
    if (!isLiveSyncActive) {
      stopJitsiStatusMonitor();
      return;
    }
    const isJitsiOpen = jitsiPopupRef && !jitsiPopupRef.closed;
    updateJitsiStatusUI(isJitsiOpen);
  }, 2000);
}

function stopJitsiStatusMonitor() {
  if (jitsiStatusCheckInterval) {
    clearInterval(jitsiStatusCheckInterval);
    jitsiStatusCheckInterval = null;
  }
  updateJitsiStatusUI(false);
}

function updateJitsiStatusUI(isOpen) {
  const badge = document.getElementById('jitsiLiveStatusBadge');
  const text = document.getElementById('jitsiStatusText');
  if (!badge) return;

  if (!isLiveSyncActive || !isOpen) {
    badge.classList.add('d-none');
    return;
  }

  badge.classList.remove('d-none', 'warning');
  badge.title = 'نافذة الفيديو الخارجية مفتوحة (انقر للتركيز عليها)';
  if (text) text.textContent = '🎥 فيديو نشط';
}

// ── SEANCE CHRONOMETER (90 MIN TARGET) ──
let seanceTimerInterval = null;
let seanceSecondsElapsed = 0;
let seanceTargetMinutes = 90;

function startSeanceTimer() {
  if (seanceTimerInterval) clearInterval(seanceTimerInterval);
  seanceSecondsElapsed = 0;
  updateSeanceTimerUI();

  const badge = document.getElementById('seanceTimerBadge');
  if (badge) badge.classList.remove('d-none');

  seanceTimerInterval = setInterval(() => {
    seanceSecondsElapsed++;
    updateSeanceTimerUI();
  }, 1000);
}

function stopSeanceTimer() {
  if (seanceTimerInterval) {
    clearInterval(seanceTimerInterval);
    seanceTimerInterval = null;
  }
}

function formatSeanceTime(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateSeanceTimerUI() {
  const clock = document.getElementById('seanceTimerClock');
  const targetLabel = document.getElementById('seanceTimerTarget');
  const badge = document.getElementById('seanceTimerBadge');
  if (!clock || !badge) return;

  clock.textContent = formatSeanceTime(seanceSecondsElapsed);
  if (targetLabel) targetLabel.textContent = ` / ${seanceTargetMinutes}د`;

  const elapsedMins = seanceSecondsElapsed / 60;
  badge.classList.remove('warning', 'danger');

  if (elapsedMins >= seanceTargetMinutes) {
    badge.classList.add('danger');
    badge.title = `تنبيه: تجاوزت مدة الحصة المقررة (${seanceTargetMinutes} دقيقة) بمقدار ${Math.floor(elapsedMins - seanceTargetMinutes)} دقيقة!`;
  } else if (elapsedMins >= (seanceTargetMinutes - 15)) {
    badge.classList.add('warning');
    badge.title = `تنبيه: متبقي أقل من 15 دقيقة على نهاية الحصة المقررة (${seanceTargetMinutes} دقيقة).`;
  } else {
    badge.title = `الوقت المنقضي من الحصة. المستهدف: ${seanceTargetMinutes} دقيقة (انقر لتعديل المستهدف).`;
  }
}

function toggleTimerSettingsModal() {
  const newTarget = prompt(`المدة المستهدفة للحصة بالدقائق (الحالية: ${seanceTargetMinutes} دقيقة):`, seanceTargetMinutes);
  if (newTarget && !isNaN(parseInt(newTarget))) {
    seanceTargetMinutes = Math.max(10, parseInt(newTarget));
    updateSeanceTimerUI();
    showToast(`⏱️ تم ضبط مدة الحصة المستهدفة إلى ${seanceTargetMinutes} دقيقة.`);
  }
}

function getStudentLiveUrl() {
  const liveId = getEffectiveLiveId();
  return `${window.location.origin}/live/whiteboard/${encodeURIComponent(liveId)}`;
}

function copyStudentLiveLink() {
  const url = getStudentLiveUrl();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      showToast(`✓ تم نسخ رابط الطلاب للسبورة: ${url}`);
    }).catch(() => {
      prompt('انسخ رابط الطلاب يدوياً:', url);
    });
  } else {
    prompt('انسخ رابط الطلاب يدوياً:', url);
  }
}

function openStudentLivePreview() {
  const url = getStudentLiveUrl();
  window.open(url, '_blank', 'width=1020,height=720');
}

function openLiveShareModal() {
  const url = getStudentLiveUrl();
  const input = document.getElementById('shareStudentUrlInput');
  const qrImg = document.getElementById('shareQrCodeImg');
  const waBtn = document.getElementById('btnShareWhatsApp');
  const statusTitle = document.getElementById('liveShareStatusTitle');
  const toggleBtn = document.getElementById('liveShareToggleBtn');
  const dot = document.getElementById('modalLiveDot');

  if (input) input.value = url;
  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
  }
  if (waBtn) {
    const text = encodeURIComponent(`رابط البث المباشر للسبورة التفاعلية والصوت المباشر مع الأستاذ بولقرون:\n${url}`);
    waBtn.href = `https://wa.me/?text=${text}`;
  }

  if (statusTitle) {
    statusTitle.textContent = isLiveSyncActive ? 'بث السبورة المباشر: نشط للطلاب 🟢' : 'بث السبورة المباشر: متوقف ⚪';
  }
  if (toggleBtn) {
    toggleBtn.textContent = isLiveSyncActive ? 'إيقاف البث' : 'تفعيل البث الآن';
    toggleBtn.className = isLiveSyncActive ? 'btn btn-sm btn-outline-danger py-0 px-2' : 'btn btn-sm btn-success py-0 px-2';
  }
  if (dot) {
    dot.style.background = isLiveSyncActive ? '#10b981' : '#94a3b8';
  }

  const modal = document.getElementById('liveShareOverlay');
  if (modal) modal.classList.add('show');
  loadScheduledLivesForWhiteboard();
}

function closeLiveShareModal() {
  const modal = document.getElementById('liveShareOverlay');
  if (modal) modal.classList.remove('show');
}

async function loadScheduledLivesForWhiteboard() {
  try {
    const res = await fetch('/admin/api/lives/active');
    const data = await res.json();
    const select = document.getElementById('scheduledLiveSelect');
    if (!select || !data || !data.lives) return;

    const params = new URLSearchParams(window.location.search);
    const currentId = params.get('liveId') || 'default';

    select.innerHTML = '<option value="default">⚡ بث مباشر حر وفوري (بدون جدولة مسبقة)</option>';

    data.lives.forEach(live => {
      const opt = document.createElement('option');
      opt.value = live.id;
      const dateStr = live.scheduled_at ? new Date(live.scheduled_at).toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' }) : '';
      opt.textContent = `📅 [${live.level || 'عام'}] ${live.title} (${dateStr})`;
      if (String(live.id) === String(currentId)) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });

    const badge = document.getElementById('currentLiveBadge');
    const meetInput = document.getElementById('modalMeetingUrlInput');
    if (badge) {
      if (currentId !== 'default') {
        const found = data.lives.find(l => String(l.id) === String(currentId));
        badge.textContent = found ? found.title : `حصة #${currentId}`;
        badge.className = 'badge bg-success rounded-pill small';
        if (meetInput && found && found.live_url) {
          meetInput.value = found.live_url;
        }
      } else {
        badge.textContent = 'بث حر وفوري';
        badge.className = 'badge bg-secondary rounded-pill small';
      }
    }
  } catch (err) {
    console.warn('Failed to load scheduled lives:', err);
  }
}

async function saveMeetingUrlFromModal() {
  const input = document.getElementById('modalMeetingUrlInput');
  if (!input) return;
  const meetingUrl = input.value.trim();
  const liveId = getEffectiveLiveId();
  try {
    const res = await fetch('/api/whiteboard/live-stream/set-meeting-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({ liveId, meetingUrl })
    });
    const data = await res.json();
    if (data.success) {
      showToast('✓ تم تعميم رابط اللقاء الصوتي على جميع الطلاب فوراً!');
    } else {
      showToast('⚠️ تعذر تعميم الرابط');
    }
  } catch (err) {
    showToast('⚠️ تعذر الاتصال بالخادم لحفظ الرابط');
  }
}

function onScheduledLiveSelected(liveId) {
  const url = new URL(window.location.href);
  if (liveId && liveId !== 'default') {
    url.searchParams.set('liveId', liveId);
  } else {
    url.searchParams.delete('liveId');
  }
  window.history.replaceState({}, '', url.toString());

  // Mettre à jour l'affichage
  const studentUrl = getStudentLiveUrl();
  const input = document.getElementById('shareStudentUrlInput');
  const qrImg = document.getElementById('shareQrCodeImg');
  const waBtn = document.getElementById('btnShareWhatsApp');
  if (input) input.value = studentUrl;
  if (qrImg) qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(studentUrl)}`;
  if (waBtn) waBtn.href = `https://wa.me/?text=${encodeURIComponent('رابط البث المباشر للسبورة:\n' + studentUrl)}`;

  if (isStudioOpen && currentStudioMode === 'jitsi') {
    loadStudioJitsi();
  }

  // Redémarrer l'écoute vocale sur ce nouveau canal
  stopTeacherIncomingVoiceListener();
  startTeacherIncomingVoiceListener();

  // Pousser immédiatement l'état sur ce nouveau canal
  if (isLiveSyncActive) {
    debouncedPushLiveSync(true);
  }

  showToast(`✓ تم ربط السبورة بنجاح بالحصة: ${liveId === 'default' ? 'بث حر وفوري' : '#' + liveId}`);
}

function toggleLiveSyncFromModal() {
  toggleLiveSync();
  const statusTitle = document.getElementById('liveShareStatusTitle');
  const toggleBtn = document.getElementById('liveShareToggleBtn');
  const dot = document.getElementById('modalLiveDot');

  if (statusTitle) {
    statusTitle.textContent = isLiveSyncActive ? 'بث السبورة المباشر: نشط للطلاب 🟢' : 'بث السبورة المباشر: متوقف ⚪';
  }
  if (toggleBtn) {
    toggleBtn.textContent = isLiveSyncActive ? 'إيقاف البث' : 'تفعيل البث الآن';
    toggleBtn.className = isLiveSyncActive ? 'btn btn-sm btn-outline-danger py-0 px-2' : 'btn btn-sm btn-success py-0 px-2';
  }
  if (dot) {
    dot.style.background = isLiveSyncActive ? '#10b981' : '#94a3b8';
  }
}

function updateLiveStudioSyncUI() {
  const dot = document.getElementById('widgetLiveSyncDot');
  const text = document.getElementById('widgetLiveSyncText');
  const btn = document.getElementById('btnWidgetToggleLiveSync');
  const label = document.getElementById('widgetToggleLiveSyncLabel');
  const capsule = document.getElementById('liveStudioCapsule');
  const topBtn = document.getElementById('btnLiveSync');
  const topLabel = document.getElementById('liveSyncLabel');

  if (isLiveSyncActive) {
    if (dot) dot.classList.add('active');
    if (text) text.textContent = 'بث السبورة للطلاب: نشط 🟢';
    if (btn) {
      btn.className = 'btn btn-sm btn-danger py-0 px-2';
      if (label) label.textContent = 'إيقاف بث السبورة';
    }
    if (topBtn) topBtn.classList.add('border-success', 'bg-success-subtle', 'text-success');
    if (topLabel) topLabel.textContent = 'البث شغال 📡';
    if (capsule) capsule.classList.add('active-live');
  } else {
    if (dot) dot.classList.remove('active');
    if (text) text.textContent = 'بث السبورة للطلاب: غير مفعّل';
    if (btn) {
      btn.className = 'btn btn-sm btn-success py-0 px-2';
      if (label) label.textContent = 'تفعيل بث السبورة';
    }
    if (topBtn) topBtn.classList.remove('border-success', 'bg-success-subtle', 'text-success');
    if (topLabel) topLabel.textContent = 'بث للطلاب';
    if (capsule && !isStudioOpen) capsule.classList.remove('active-live');
  }
}

function toggleLiveSync() {
  isLiveSyncActive = !isLiveSyncActive;
  const studentUrl = getStudentLiveUrl();

  updateLiveStudioSyncUI();

  if (isLiveSyncActive) {
    debouncedPushLiveSync(true);

    // 1-Click: تشغيل الصوت المباشر المدمج تلقائياً للأستاذ (بدون نوافذ منبثقة مزعجة)
    startTeacherDirectVoice(true);
    startTeacherIncomingVoiceListener();

    // تشغيل عداد وقت الحصة (Chronomètre)
    startSeanceTimer();

    // نسخ الرابط الموحد للطلاب في الحافظة
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(studentUrl).catch(() => {});
    }

    showToast(`📡 بدأ البث المباشر للسبورة والصوت المدمج! تم نسخ رابط الطلاب بنجاح 🎉`);
  } else {
    stopSeanceTimer();
    stopTeacherDirectVoice();
    stopTeacherIncomingVoiceListener();
    stopJitsiStatusMonitor();

    if (jitsiPopupRef && !jitsiPopupRef.closed) {
      try { jitsiPopupRef.close(); } catch (e) {}
      jitsiPopupRef = null;
    }
    showToast('⏹️ تم إيقاف البث المباشر للسبورة والصوت.');
    openEndLiveModal();
  }
}

function openEndLiveModal() {
  const modal = document.getElementById('endLiveSummaryOverlay');
  if (!modal) return;
  const titleEl = document.getElementById('endLiveSessionTitle');
  const countEl = document.getElementById('endLivePagesCount');
  if (titleEl) titleEl.textContent = currentSessionTitle || 'حصة فيزياء مباشرة';
  if (countEl && typeof pages !== 'undefined') countEl.textContent = `${pages.length} صفحات`;
  modal.classList.add('show');
}

function closeEndLiveModal() {
  const modal = document.getElementById('endLiveSummaryOverlay');
  if (modal) modal.classList.remove('show');
}

let isPushLiveStateInFlight = false;

function debouncedPushLiveSync(immediate = false, forceDataUrl = false) {
  if (liveSyncDebounceTimer) clearTimeout(liveSyncDebounceTimer);
  if (immediate) {
    pushLiveStateToServer(false, forceDataUrl);
  } else {
    // ⚡ Synchronisation d'arrière-plan douce (2.5s) pour consolider l'état sans bloquer le stylet du professeur
    liveSyncDebounceTimer = setTimeout(() => pushLiveStateToServer(false, false), 2500);
  }
}

async function pushLiveStateToServer(isInitialLiveStart = false, includeDataUrl = false) {
  if (!isLiveSyncActive) return;
  if (isPushLiveStateInFlight) return;
  const liveId = getEffectiveLiveId();

  isPushLiveStateInFlight = true;
  try {
    // ⚡ Ne générer l'image PNG dataUrl QUE si explicitement demandé (démarrage initial ou diapo), JAMAIS pendant le dessin
    let dataUrl = null;
    if (includeDataUrl || isInitialLiveStart) {
      try {
        dataUrl = canvas.toDataURL({ format: 'png', quality: 0.65, multiplier: 0.75 });
      } catch (eDataUrl) {}
    }

    // ⚡ PERF-FIX: Ne sérialiser le JSON complet du canvas QUE lors du démarrage initial
    // ou lors d'un changement de diapo (includeDataUrl=true).
    // Pendant le dessin libre, les deltas vectoriels (pushLiveVectorDelta) suffisent —
    // évite de bloquer le thread JS avec un JSON de 200-500Ko à chaque trait.
    let canvasJson = null;
    if (isInitialLiveStart || includeDataUrl) {
      try {
        canvasJson = canvas.toJSON(['id', 'uid', 'formulaTex', 'selectable', 'evented']);
      } catch (e) {}
    }

    const slideIdx = (typeof currentPageIdx !== 'undefined' ? currentPageIdx + 1 : 1);
    const total = (typeof pages !== 'undefined' && pages && pages.length) ? pages.length : 1;
    const title = (typeof currentSessionTitle !== 'undefined' && currentSessionTitle) ? currentSessionTitle : 'شرح مباشر';

    await fetch('/api/whiteboard/live-stream/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        liveId,
        dataUrl,
        canvasJson,
        boardWidth: canvas ? canvas.width : 1600,
        boardHeight: canvas ? canvas.height : 900,
        slideIndex: slideIdx,
        totalSlides: total,
        title: title,
        voiceActive: isTeacherDirectMicActive,
        allowStudentMic: isStudentMicAllowed,
        isInitialLiveStart: !!isInitialLiveStart
      })
    });
  } catch (err) {
    console.warn('Live sync push failed:', err);
  } finally {
    isPushLiveStateInFlight = false;
  }
}

// 📉 Algorithme de simplification de trajectoire (Ramer-Douglas-Peucker)
// Réduit de 40% à 60% le nombre de points d'un tracé sans altération visuelle
function simplifyPathPoints(points, tolerance = 1.2) {
  if (!Array.isArray(points) || points.length <= 2) return points;
  let dmax = 0;
  let index = 0;
  const end = points.length - 1;

  function perpendicularDistance(p, p1, p2) {
    let dx = p2[0] - p1[0];
    let dy = p2[1] - p1[1];
    const d = dx * dx + dy * dy;
    if (d === 0) return Math.hypot(p[0] - p1[0], p[1] - p1[1]);
    const t = Math.max(0, Math.min(1, ((p[0] - p1[0]) * dx + (p[1] - p1[1]) * dy) / d));
    return Math.hypot(p[0] - (p1[0] + t * dx), p[1] - (p1[1] + t * dy));
  }

  for (let i = 1; i < end; i++) {
    const d = perpendicularDistance(points[i], points[0], points[end]);
    if (d > dmax) {
      index = i;
      dmax = d;
    }
  }

  if (dmax > tolerance) {
    const recResults1 = simplifyPathPoints(points.slice(0, index + 1), tolerance);
    const recResults2 = simplifyPathPoints(points.slice(index), tolerance);
    return recResults1.slice(0, -1).concat(recResults2);
  } else {
    return [points[0], points[end]];
  }
}

// 📴 Offline Resilience Queue (Buffer en mémoire locale pour pallier aux coupures 4G/ADSL)
const liveOfflineDeltaQueue = [];
let isOfflineFlushing = false;

window.addEventListener('online', () => {
  if (liveOfflineDeltaQueue.length > 0) {
    flushOfflineDeltaQueue();
  }
});

async function flushOfflineDeltaQueue() {
  if (isOfflineFlushing || liveOfflineDeltaQueue.length === 0) return;
  isOfflineFlushing = true;
  const liveId = getEffectiveLiveId();

  while (liveOfflineDeltaQueue.length > 0) {
    const batch = liveOfflineDeltaQueue.splice(0, 15);
    try {
      for (const item of batch) {
        await fetch('/api/whiteboard/live-stream/push', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-csrf-token': (window.MINASSATI_CSRF || '')
          },
          body: JSON.stringify({ liveId, delta: item })
        });
      }
    } catch (err) {
      // En cas de nouvel échec réseau, réinjecter dans la file d'attente
      liveOfflineDeltaQueue.unshift(...batch);
      break;
    }
  }
  isOfflineFlushing = false;
}

// ⚡ Envoi d'un delta vectoriel instantané avec compression & résilience hors-ligne
async function pushLiveVectorDelta(delta) {
  if (!isLiveSyncActive || !delta) return;

  if (!delta.boardWidth && typeof canvas !== 'undefined' && canvas) {
    delta.boardWidth = canvas.width;
    delta.boardHeight = canvas.height;
  }

  // ⚡ 1. DIFFUSION LIVEKIT WEBRTC INSTANTANÉE (< 30ms, SCTP DATACHANNEL SANS LATENCE SERVEUR)
  if (livekitRoom && livekitRoom.state === 'connected') {
    try {
      const payloadStr = JSON.stringify({ type: 'delta', delta });
      const encoded = new TextEncoder().encode(payloadStr);
      livekitRoom.localParticipant.publishData(encoded, { reliable: true });
    } catch (lkErr) {
      console.warn('[LiveKit] Delta publish failed:', lkErr);
    }
  }
  
  // ⚡ 2. DIFFUSION SOCKET.IO INSTANTANÉE (< 15ms pour tous les élèves connectés)
  try {
    const sock = getActiveLiveSocket();
    if (sock && sock.connected) {
      sock.emit('wb-draw-delta', delta);
    }
  } catch (_e) {}

  const liveId = getEffectiveLiveId();

  // Si le delta contient un tracé Fabric (path), optimiser ses points
  if (delta.action === 'add' && delta.object && delta.object.type === 'path' && Array.isArray(delta.object.path)) {
    try {
      const simplifiedPath = [];
      const pts = [];
      delta.object.path.forEach(seg => {
        if (seg[0] === 'M' || seg[0] === 'L') {
          pts.push([seg[1], seg[2]]);
        }
      });
      if (pts.length > 4) {
        const reduced = simplifyPathPoints(pts, 1.2);
        simplifiedPath.push(['M', reduced[0][0], reduced[0][1]]);
        for (let i = 1; i < reduced.length; i++) {
          simplifiedPath.push(['L', reduced[i][0], reduced[i][1]]);
        }
        delta.object.path = simplifiedPath;
      }
    } catch (e) {}
  }

  // Si le navigateur est hors ligne, bufferiser immédiatement
  if (!navigator.onLine) {
    liveOfflineDeltaQueue.push(delta);
    return;
  }

  try {
    fetch('/api/whiteboard/live-stream/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        liveId,
        delta
      })
    }).then(res => {
      if (!res.ok) {
        liveOfflineDeltaQueue.push(delta);
      }
    }).catch(() => {
      liveOfflineDeltaQueue.push(delta);
    });
  } catch (err) {
    liveOfflineDeltaQueue.push(delta);
  }
}

/* ══════════════════════════════════════════════════════════
   LIVE ATTENDEES DRAWER (PRESENCE EN DIRECT DES ÉLÈVES)
   ══════════════════════════════════════════════════════════ */
let currentLiveAttendees = [];
let isAttendeesDrawerOpen = false;

function toggleAttendeesDrawer(forceState) {
  const drawer = document.getElementById('attendees-drawer');
  const btn = document.getElementById('btnLiveAttendees');
  if (!drawer) return;

  if (typeof forceState === 'boolean') {
    isAttendeesDrawerOpen = forceState;
  } else {
    isAttendeesDrawerOpen = !isAttendeesDrawerOpen;
  }

  if (isAttendeesDrawerOpen) {
    drawer.style.display = 'flex';
    setTimeout(() => drawer.classList.add('open'), 10);
    if (btn) btn.classList.add('active', 'border-primary', 'bg-primary-subtle');
    renderAttendeesItems(currentLiveAttendees);
    refreshAttendeesList();
  } else {
    drawer.classList.remove('open');
    setTimeout(() => {
      if (!isAttendeesDrawerOpen) drawer.style.display = 'none';
    }, 350);
    if (btn) btn.classList.remove('active', 'border-primary', 'bg-primary-subtle');
  }
}

function updateLiveAttendeesListUI(attendees = [], count = null) {
  currentLiveAttendees = Array.isArray(attendees) ? attendees : [];
  const studentsOnly = currentLiveAttendees.filter(u => u && u.role !== 'teacher');
  const effectiveCount = studentsOnly.length;

  // 1. Mettre à jour le badge du bouton dans la barre supérieure
  const countBadge = document.getElementById('attendeesCountBadge');
  if (countBadge) {
    countBadge.textContent = effectiveCount;
    if (effectiveCount > 0) {
      countBadge.className = 'badge bg-success text-white rounded-pill ms-1 px-1.5 py-0.5';
    } else {
      countBadge.className = 'badge bg-primary text-white rounded-pill ms-1 px-1.5 py-0.5';
    }
  }

  // 2. Mettre à jour le sous-titre du tiroir
  const liveCountText = document.getElementById('attendeesLiveCountText');
  if (liveCountText) {
    liveCountText.textContent = `${effectiveCount} تلميذ متصل الآن`;
  }

  // 3. Rendu de la liste UNIQUEMENT si le tiroir est ouvert (évite les reflows DOM pendant le tracé au stylet)
  if (isAttendeesDrawerOpen) {
    renderAttendeesItems(currentLiveAttendees);
  }
}

function renderAttendeesItems(list) {
  const container = document.getElementById('attendeesDynamicItems');
  const emptyState = document.getElementById('attendeesEmptyState');
  if (!container) return;

  const rawList = Array.isArray(list) ? list : [];
  const studentsOnly = rawList.filter(u => u && u.role !== 'teacher');

  // Trier : élèves ayant levé la main en premier, puis ordre alphabétique
  studentsOnly.sort((a, b) => {
    if (a.handRaised && !b.handRaised) return -1;
    if (!a.handRaised && b.handRaised) return 1;
    return (a.name || '').localeCompare(b.name || '');
  });

  if (studentsOnly.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    container.innerHTML = '';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  let html = '';
  studentsOnly.forEach((st, idx) => {
    const name = st.name || 'تلميذ حاضر';
    const firstLetter = name.trim().charAt(0) || 'ت';
    const joinTime = st.joinedAt ? new Date(st.joinedAt).toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' }) : '';
    const isHandUp = !!st.handRaised;
    const isMicOn = st.micAllowed !== false;

    html += `
      <div class="attendee-card-item ${isHandUp ? 'border-warning' : ''}" style="${isHandUp ? 'background: rgba(245, 158, 11, 0.08); border-color: #f59e0b !important; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.15);' : ''}">
        <div class="d-flex align-items-center gap-2.5">
          <div class="attendee-avatar" style="${isHandUp ? 'background: linear-gradient(135deg, #d97706, #f59e0b);' : ''}">
            <span>${firstLetter}</span>
            <span class="attendee-online-dot" style="${isHandUp ? 'background: #f59e0b; box-shadow: 0 0 8px #f59e0b;' : ''}"></span>
          </div>
          <div class="d-flex flex-column text-start">
            <div class="d-flex align-items-center gap-1.5">
              <span class="fw-bold text-dark" style="font-size:0.84rem; line-height:1.2;">${name}</span>
              ${isHandUp ? '<span class="badge bg-warning text-dark rounded-pill px-1.5 py-0.5 fw-bold" style="font-size:0.68rem;"><i class="fas fa-hand fa-bounce me-1"></i>رفع اليد</span>' : ''}
            </div>
            <span class="text-muted" style="font-size:0.7rem;">
              <i class="fas fa-clock fa-xs me-1"></i>انضم في ${joinTime || 'الآن'}
            </span>
          </div>
        </div>
        <div class="d-flex align-items-center gap-1.5">
          <!-- Bouton Activer / Couper le micro de cet élève -->
          <button type="button" class="btn btn-sm ${isMicOn ? 'btn-outline-success' : 'btn-outline-secondary'} py-0 px-2" 
                  onclick="toggleIndividualStudentMic('${st.senderId}', ${!isMicOn})" 
                  title="${isMicOn ? 'كتم ميكروفون هذا التلميذ' : 'السماح لهذا التلميذ بالتحدث'}" 
                  style="border-radius: 8px; font-size: 0.72rem; padding-top: 3px; padding-bottom: 3px;">
            <i class="fas ${isMicOn ? 'fa-microphone text-success' : 'fa-microphone-slash text-secondary'}"></i>
          </button>
          <span class="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-0.5" style="font-size:0.7rem; font-weight:700;">
            حاضر 🟢
          </span>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

async function toggleIndividualStudentMic(senderId, allow) {
  const liveId = getEffectiveLiveId();
  try {
    const res = await fetch('/api/whiteboard/live-stream/set-student-mic', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': (window.MINASSATI_CSRF || '')
      },
      body: JSON.stringify({
        liveId,
        senderId,
        micAllowed: !!allow
      })
    });
    const data = await res.json();
    if (data && data.success) {
      showToast(allow ? '🎙️ تم فتح الميكروفون للتلميذ' : '🔇 تم كتم ميكروفون التلميذ');
      refreshAttendeesList();
    }
  } catch (e) {
    showToast('⚠️ تعذر تعديل إذن الميكروفون');
  }
}

function filterAttendeesList() {
  const input = document.getElementById('attendeeSearchInput');
  const query = (input && input.value ? input.value : '').trim().toLowerCase();
  if (!query) {
    renderAttendeesItems(currentLiveAttendees);
    return;
  }
  const filtered = currentLiveAttendees.filter(st => (st.name || '').toLowerCase().includes(query));
  renderAttendeesItems(filtered);
}

async function refreshAttendeesList() {
  const liveId = getEffectiveLiveId();
  try {
    const res = await fetch('/api/whiteboard/live-stream/attendees/' + encodeURIComponent(liveId));
    const data = await res.json();
    if (data && data.success && Array.isArray(data.attendees)) {
      updateLiveAttendeesListUI(data.attendees, data.count);
    }
  } catch (e) {
    console.warn('Failed to refresh attendees:', e);
  }
}

/* ══════════════════════════════════════════════════════════
   6. IMPORTATION DE COURS POWERPOINT (.PPTX), PDF & IMAGES
   ══════════════════════════════════════════════════════════ */
let pendingImportFiles = [];

function initSlideDeckImporter() {
  const dropzone = document.getElementById('importSlidesDropzone');
  if (!dropzone) return;

  ['dragenter', 'dragover'].forEach(evtName => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.style.background = 'rgba(37,99,235,0.12)';
      dropzone.style.borderColor = '#2563eb';
    });
  });

  ['dragleave', 'drop'].forEach(evtName => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.style.background = 'rgba(37,99,235,0.04)';
      dropzone.style.borderColor = 'rgba(37,99,235,0.35)';
    });
  });

  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImportSlidesFileSelected(e.dataTransfer.files);
    }
  });
}

function openImportSlidesModal() {
  const modal = document.getElementById('importSlidesOverlay');
  if (!modal) return;

  pendingImportFiles = [];
  const fileInput = document.getElementById('importSlidesFileInput');
  if (fileInput) fileInput.value = '';

  const label = document.getElementById('importSlidesFileLabel');
  const sub = document.getElementById('importSlidesFileSub');
  const btn = document.getElementById('btnSubmitImportSlides');
  const progressBox = document.getElementById('importSlidesProgressBox');
  const modeSelect = document.getElementById('importSlidesModeSelect');

  if (label) label.textContent = 'انقر لاختيار ملف أو اسحبه إلى هنا';
  if (sub) sub.innerHTML = 'يدعم عروض PowerPoint الحديثة (<b>.pptx</b>)، ملفات (<b>.pdf</b>)، وصور التمارين (<b>PNG / JPG</b>)';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-file-import"></i><span>استيراد الشرائح للسبورة</span>';
  }
  if (progressBox) progressBox.classList.add('d-none');

  // Si le tableau actuel a une seule page vide, proposer "replace" par défaut ; sinon "append"
  if (modeSelect) {
    const isBoardEmpty = (pages.length === 1 && canvas.getObjects().length === 0 && !canvas.backgroundImage);
    modeSelect.value = isBoardEmpty ? 'replace' : 'append';
  }

  modal.classList.add('show');
}

function closeImportSlidesModal() {
  const modal = document.getElementById('importSlidesOverlay');
  if (modal) modal.classList.remove('show');
}

function onImportSlidesFileSelected(fileList) {
  if (!fileList || fileList.length === 0) return;
  const files = Array.from(fileList);
  const label = document.getElementById('importSlidesFileLabel');
  const sub = document.getElementById('importSlidesFileSub');
  const btn = document.getElementById('btnSubmitImportSlides');

  // Vérifier si un fichier .ppt binaire ancien (97-2003) a été sélectionné
  const legacyPpt = files.find(f => /\.ppt$/i.test(f.name));
  if (legacyPpt) {
    pendingImportFiles = [];
    if (label) label.textContent = '⚠️ صيغة .ppt القديمة (97-2003) غير مدعومة مباشرة';
    if (sub) sub.innerHTML = '<span class="text-danger fw-bold">يرجى فتح الملف في PowerPoint وحفظه بصيغة <b>.pptx</b> أو <b>.pdf</b> ثم استيراده هنا.</span>';
    if (btn) btn.disabled = true;
    showToast('⚠️ يرجى حفظ العرض بصيغة .pptx أو .pdf أولاً');
    return;
  }

  const validFiles = files.filter(f => /\.(pptx|pdf|png|jpe?g|webp)$/i.test(f.name));
  if (validFiles.length === 0) {
    pendingImportFiles = [];
    if (label) label.textContent = '⚠️ صيغة الملف غير مدعومة';
    if (sub) sub.innerHTML = '<span class="text-danger">يرجى اختيار ملف بصيغة <b>.pptx</b> أو <b>.pdf</b> أو صورة (PNG/JPG).</span>';
    if (btn) btn.disabled = true;
    return;
  }

  pendingImportFiles = validFiles;
  const totalSizeMB = (validFiles.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2);
  if (validFiles.length === 1) {
    if (label) label.textContent = `📄 ${validFiles[0].name}`;
    if (sub) sub.innerHTML = `<span class="text-success fw-bold">جاهز للاستيراد (${totalSizeMB} MB) — انقر على "استيراد الشرائح للسبورة"</span>`;
  } else {
    if (label) label.textContent = `📚 تم اختيار ${validFiles.length} ملفات`;
    if (sub) sub.innerHTML = `<span class="text-success fw-bold">الحجم الإجمالي (${totalSizeMB} MB) — جاهز للاستيراد</span>`;
  }

  if (btn) btn.disabled = false;
}

function updateImportProgress(text, pct) {
  const box = document.getElementById('importSlidesProgressBox');
  const txtEl = document.getElementById('importSlidesProgressText');
  const pctEl = document.getElementById('importSlidesProgressPct');
  const barEl = document.getElementById('importSlidesProgressBar');

  if (box) box.classList.remove('d-none');
  const clamped = Math.max(0, Math.min(100, Math.round(pct || 0)));
  if (txtEl) txtEl.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i>${escapeHtml(text)}`;
  if (pctEl) pctEl.textContent = `${clamped}%`;
  if (barEl) barEl.style.width = `${clamped}%`;
}

async function executeSlideDeckImport() {
  if (!pendingImportFiles || pendingImportFiles.length === 0) return;

  const btn = document.getElementById('btnSubmitImportSlides');
  const modeSelect = document.getElementById('importSlidesModeSelect');
  const animSelect = document.getElementById('importSlidesAnimSelect');
  const importMode = modeSelect ? modeSelect.value : 'append';
  const animMode = animSelect ? animSelect.value : 'smart_all';

  if (typeof window.boardGlobalTransitionMode !== 'undefined') {
    if (animMode === 'none') {
      window.boardGlobalTransitionMode = 'none';
    } else if (window.boardGlobalTransitionMode === 'none') {
      window.boardGlobalTransitionMode = 'auto';
    }
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i><span>جاري المعالجة...</span>';
  }

  try {
    updateImportProgress('جاري قراءة الملف واستخراج الشرائح والحركات...', 5);
    const extractedSlides = [];

    for (let fIdx = 0; fIdx < pendingImportFiles.length; fIdx++) {
      const file = pendingImportFiles[fIdx];
      const ext = (file.name.split('.').pop() || '').toLowerCase();

      if (ext === 'pptx') {
        const pptxSlides = await extractPptxSlides(file, (slideNum, totalSlides) => {
          const pct = Math.round(((fIdx + (slideNum / Math.max(1, totalSlides))) / pendingImportFiles.length) * 90);
          updateImportProgress(`جاري استيراد شريحة PowerPoint وحركاتها (${slideNum} / ${totalSlides})...`, pct);
        }, animMode);
        extractedSlides.push(...pptxSlides);
      } else if (ext === 'pdf') {
        const pdfSlides = await extractPdfSlides(file, (pageNum, totalPages) => {
          const pct = Math.round(((fIdx + (pageNum / Math.max(1, totalPages))) / pendingImportFiles.length) * 90);
          updateImportProgress(`جاري تحويل صفحة PDF عالية الدقة (${pageNum} / ${totalPages})...`, pct);
        });
        extractedSlides.push(...pdfSlides);
      } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
        updateImportProgress(`جاري تجهيز الصورة (${fIdx + 1} / ${pendingImportFiles.length})...`, Math.round(((fIdx + 0.5) / pendingImportFiles.length) * 90));
        const imgSlide = await extractImageSlide(file);
        if (imgSlide) extractedSlides.push(imgSlide);
      }
    }

    if (extractedSlides.length === 0) {
      showToast('⚠️ لم يتم العثور على شرائح قابلة للاستيراد في هذا الملف');
      return;
    }

    updateImportProgress(`جاري إدراج ${extractedSlides.length} شريحة على السبورة...`, 96);

    // Mettre à jour le titre de séance par défaut avec le nom du fichier importé
    const firstFileName = pendingImportFiles[0].name.replace(/\.[^/.]+$/, '');
    if (firstFileName && (typeof currentSessionTitle === 'undefined' || !currentSessionTitle || currentSessionTitle === 'حصة فيزياء تفاعلية')) {
      currentSessionTitle = firstFileName;
    }

    if (importMode === 'object') {
      // Insérer comme objet(s) déplaçable(s) sur la page actuelle
      for (let i = 0; i < extractedSlides.length; i++) {
        const s = extractedSlides[i];
        await new Promise(resolve => {
          fabric.Image.fromURL(s.dataUrl, (fImg) => {
            if (fImg) {
              const maxW = Math.max(320, canvas.width * 0.65);
              const maxH = Math.max(240, canvas.height * 0.65);
              const scale = Math.min(maxW / (s.width || fImg.width || 800), maxH / (s.height || fImg.height || 600), 1);
              fImg.set({
                left: (canvas.width / 2) + (i * 24),
                top: (canvas.height / 2) + (i * 24),
                originX: 'center',
                originY: 'center',
                scaleX: scale,
                scaleY: scale,
                selectable: true,
                evented: true
              });
              canvas.add(fImg);
              canvas.setActiveObject(fImg);
            }
            resolve();
          });
        });
      }
      setTool('select');
      document.querySelectorAll('#toolbar-draw .tb').forEach(b => b.classList.remove('active'));
      const selBtn = document.querySelector('[data-tool="select"]');
      if (selBtn) selBtn.classList.add('active');
      canvas.renderAll();
      saveState();
      if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
        debouncedPushLiveSync(true);
      }
      closeImportSlidesModal();
      showToast(`✓ تم إدراج ${extractedSlides.length} عنصر على اللوحة الحالية`);
      return;
    }

    // Mode Diapositives ('replace' ou 'append') — Grand Format Ultra-Net + Animations & Transitions
    saveCurrentPageState();
    const currentBgClass = document.getElementById('board-body') ? document.getElementById('board-body').className : 'bg-grid';
    const availW = Math.max(600, canvas.width - 78);
    const availH = Math.max(420, canvas.height - 14);

    const defaultCycleTransitions = ['push', 'fade', 'wipe', 'zoom', 'split', 'cover'];
    let totalAnimatedSlidesCount = 0;

    const newSlidePages = extractedSlides.map((slide, idx) => {
      const imgW = slide.width || 2400;
      const imgH = slide.height || 1350;
      let scale = Math.min(availW / imgW, availH / imgH);
      const minComfortScale = Math.min(availW / imgW, (canvas.width * 0.78) / imgW);
      if (scale < minComfortScale) {
        scale = minComfortScale;
      }
      const renderedH = imgH * scale;
      const centerY = renderedH > canvas.height
        ? Math.round((renderedH / 2) + 12)
        : Math.round(canvas.height / 2);

      const hasAnimSteps = Array.isArray(slide.animFrames) && slide.animFrames.length > 1;
      if (hasAnimSteps) totalAnimatedSlidesCount++;
      const initialSrc = hasAnimSteps ? slide.animFrames[0] : slide.dataUrl;

      const slideJsonObj = {
        version: '5.3.1',
        objects: [],
        backgroundImage: {
          type: 'image',
          version: '5.3.1',
          originX: 'center',
          originY: 'center',
          left: Math.round((canvas.width / 2) + 16),
          top: centerY,
          width: imgW,
          height: imgH,
          fill: 'rgb(0,0,0)',
          stroke: null,
          strokeWidth: 0,
          scaleX: Number(scale.toFixed(5)),
          scaleY: Number(scale.toFixed(5)),
          angle: 0,
          flipX: false,
          flipY: false,
          opacity: 1,
          visible: true,
          backgroundColor: '',
          objectCaching: false,
          noScaleCache: false,
          src: initialSrc,
          crossOrigin: null,
          filters: []
        }
      };

      const fallbackTransition = (animMode === 'none')
        ? null
        : {
            type: defaultCycleTransitions[idx % defaultCycleTransitions.length],
            dir: 'l',
            duration: 500,
            fromPptx: false
          };

      return {
        json: JSON.stringify(slideJsonObj),
        bg: currentBgClass,
        transition: slide.transition || fallbackTransition,
        animFrames: hasAnimSteps ? slide.animFrames : null,
        animEffects: Array.isArray(slide.animEffects) ? slide.animEffects : null,
        animStepIdx: 0
      };
    });

    let targetStartIdx = 0;
    const isSingleEmptyPage = (pages.length === 1 && canvas.getObjects().length === 0 && !canvas.backgroundImage);

    if (importMode === 'replace' || isSingleEmptyPage) {
      pages = newSlidePages;
      targetStartIdx = 0;
    } else {
      targetStartIdx = pages.length;
      pages.push(...newSlidePages);
    }

    if (typeof resetBoardZoom === 'function') resetBoardZoom(false);
    loadPage(targetStartIdx, true, 'next');
    closeImportSlidesModal();
    if (totalAnimatedSlidesCount > 0) {
      showToast(`✨ تم استيراد ${newSlidePages.length} شريحة مع الانتقالات والحركات التدريجية! اضغط (▶) أو السهم الأيمن للتنقل خطوة بخطوة`);
    } else {
      showToast(`✓ تم استيراد ${newSlidePages.length} شريحة مع مؤثرات الانتقال التفاعلية! 🎓`);
    }
  } catch (err) {
    console.error('[Slide Deck Import Error]:', err);
    showToast('⚠️ حدث خطأ أثناء استيراد الملف: ' + (err.message || 'تأكد من سلامة الملف'));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-file-import"></i><span>استيراد الشرائح للسبورة</span>';
    }
  }
}

/* ── A. Extracteur PDF Ultra-HD (Mozilla PDF.js) ── */
async function extractPdfSlides(file, onProgress) {
  if (!window.pdfjsLib) {
    throw new Error('مكتبة PDF.js غير محملة في المتصفح');
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdfDoc.numPages;
  const results = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    if (typeof onProgress === 'function') onProgress(pageNum, numPages);
    const page = await pdfDoc.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1 });
    // Cible ~2400px de largeur (Ultra-HD 2.5K) pour un zoom jusqu'à 400% parfaitement net
    const targetScale = Math.min(3.5, Math.max(1.6, 2400 / Math.max(1, baseViewport.width)));
    const viewport = page.getViewport({ scale: targetScale });

    const offCanvas = document.createElement('canvas');
    offCanvas.width = Math.round(viewport.width);
    offCanvas.height = Math.round(viewport.height);
    const ctx = offCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, offCanvas.width, offCanvas.height);

    await page.render({ canvasContext: ctx, viewport: viewport }).promise;
    results.push({
      dataUrl: offCanvas.toDataURL('image/jpeg', 0.95),
      width: offCanvas.width,
      height: offCanvas.height
    });
  }

  return results;
}

/* ── B. Extracteur d'Images Ultra-HD (PNG / JPG / WEBP) ── */
async function extractImageSlide(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 2560;
        let w = img.naturalWidth || img.width || 1920;
        let h = img.naturalHeight || img.height || 1080;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const offCanvas = document.createElement('canvas');
        offCanvas.width = w;
        offCanvas.height = h;
        const ctx = offCanvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: offCanvas.toDataURL('image/jpeg', 0.95),
          width: w,
          height: h
        });
      };
      img.onerror = () => reject(new Error('تعذر قراءة الصورة'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
    reader.readAsDataURL(file);
  });
}

/* ── C. Moteur de Rendu PowerPoint (.pptx OOXML via JSZip) ── */
async function extractPptxSlides(file, onProgress, animMode = 'smart_all') {
  if (!window.JSZip) {
    throw new Error('مكتبة JSZip غير محملة في المتصفح');
  }
  const arrayBuffer = await file.arrayBuffer();
  const zip = await window.JSZip.loadAsync(arrayBuffer);
  const domParser = new DOMParser();
  const mediaImageCache = new Map();

  async function readXmlDoc(zipPath) {
    if (!zipPath) return null;
    const cleanPath = zipPath.replace(/^\/+/, '');
    const entry = zip.file(cleanPath);
    if (!entry) return null;
    const xmlStr = await entry.async('string');
    return domParser.parseFromString(xmlStr, 'application/xml');
  }

  function resolveRelativeZipPath(baseFilePath, relTarget) {
    if (!relTarget) return '';
    if (relTarget.startsWith('/')) return relTarget.replace(/^\/+/, '');
    const baseParts = baseFilePath.replace(/^\/+/, '').split('/');
    baseParts.pop(); // retirer le nom du fichier courant
    const targetParts = relTarget.split('/');
    for (const part of targetParts) {
      if (part === '.' || part === '') continue;
      if (part === '..') baseParts.pop();
      else baseParts.push(part);
    }
    return baseParts.join('/');
  }

  async function loadRelsFor(xmlFilePath) {
    const clean = xmlFilePath.replace(/^\/+/, '');
    const parts = clean.split('/');
    const fileName = parts.pop();
    const relsPath = [...parts, '_rels', fileName + '.rels'].join('/');
    const relsDoc = await readXmlDoc(relsPath);
    const map = {};
    if (!relsDoc) return map;
    const relNodes = relsDoc.getElementsByTagName('Relationship');
    for (let i = 0; i < relNodes.length; i++) {
      const id = relNodes[i].getAttribute('Id');
      const target = relNodes[i].getAttribute('Target');
      const type = relNodes[i].getAttribute('Type') || '';
      if (id && target) {
        map[id] = {
          target: resolveRelativeZipPath(clean, target),
          type: type
        };
      }
    }
    return map;
  }

  async function loadZipMediaImage(mediaZipPath) {
    if (!mediaZipPath) return null;
    const clean = mediaZipPath.replace(/^\/+/, '');
    if (mediaImageCache.has(clean)) return mediaImageCache.get(clean);
    const entry = zip.file(clean);
    if (!entry) return null;

    const ext = (clean.split('.').pop() || '').toLowerCase();
    const supportedRaster = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'];
    if (!supportedRaster.includes(ext)) return null;

    const mimeMap = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      bmp: 'image/bmp'
    };
    const mime = mimeMap[ext] || 'image/png';
    const b64 = await entry.async('base64');
    const dataUrl = `data:${mime};base64,${b64}`;

    const imgObj = await new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });

    mediaImageCache.set(clean, imgObj);
    return imgObj;
  }

  // 1. Lire les couleurs du thème (ppt/theme/theme1.xml)
  const themeColors = {
    dk1: '#0f172a',
    lt1: '#ffffff',
    dk2: '#1e293b',
    lt2: '#f1f5f9',
    accent1: '#2563eb',
    accent2: '#ea580c',
    accent3: '#10b981',
    accent4: '#eab308',
    accent5: '#7c3aed',
    accent6: '#06b6d4',
    hlink: '#2563eb',
    folHlink: '#7c3aed',
    tx1: '#0f172a',
    tx2: '#334155',
    bg1: '#ffffff',
    bg2: '#f8fafc',
    phClr: '#2563eb'
  };

  const themeDoc = await readXmlDoc('ppt/theme/theme1.xml');
  if (themeDoc) {
    const clrScheme = themeDoc.getElementsByTagName('a:clrScheme')[0];
    if (clrScheme) {
      ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'].forEach(k => {
        const node = clrScheme.getElementsByTagName('a:' + k)[0];
        if (node) {
          const srgb = node.getElementsByTagName('a:srgbClr')[0];
          const sys = node.getElementsByTagName('a:sysClr')[0];
          if (srgb && /^[0-9A-Fa-f]{6}$/.test(srgb.getAttribute('val') || '')) {
            themeColors[k] = '#' + srgb.getAttribute('val');
          } else if (sys && (sys.getAttribute('lastClr') || sys.getAttribute('val'))) {
            const v = sys.getAttribute('lastClr') || '000000';
            if (/^[0-9A-Fa-f]{6}$/.test(v)) themeColors[k] = '#' + v;
          }
        }
      });
      themeColors.tx1 = themeColors.dk1;
      themeColors.tx2 = themeColors.dk2;
      themeColors.bg1 = themeColors.lt1;
      themeColors.bg2 = themeColors.lt2;
      themeColors.phClr = themeColors.accent1;
    }
  }

  function applyColorModifiers(hexColor, clrNode) {
    if (!hexColor || !clrNode || !/^#[0-9A-Fa-f]{6}$/.test(hexColor)) return hexColor;
    let r = parseInt(hexColor.slice(1, 3), 16);
    let g = parseInt(hexColor.slice(3, 5), 16);
    let b = parseInt(hexColor.slice(5, 7), 16);

    const lumModEl = clrNode.getElementsByTagName('a:lumMod')[0];
    const lumOffEl = clrNode.getElementsByTagName('a:lumOff')[0];
    const tintEl = clrNode.getElementsByTagName('a:tint')[0];
    const shadeEl = clrNode.getElementsByTagName('a:shade')[0];
    const alphaEl = clrNode.getElementsByTagName('a:alpha')[0];

    if (lumModEl || lumOffEl) {
      // Convertir RGB -> HSL, appliquer lumMod / lumOff, reconvertir en RGB
      let rf = r / 255, gf = g / 255, bf = b / 255;
      const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case rf: h = (gf - bf) / d + (gf < bf ? 6 : 0); break;
          case gf: h = (bf - rf) / d + 2; break;
          case bf: h = (rf - gf) / d + 4; break;
        }
        h /= 6;
      }
      if (lumModEl) {
        const mod = parseInt(lumModEl.getAttribute('val') || '100000', 10) / 100000;
        l = l * mod;
      }
      if (lumOffEl) {
        const off = parseInt(lumOffEl.getAttribute('val') || '0', 10) / 100000;
        l = l + off;
      }
      l = Math.max(0, Math.min(1, l));
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      if (s === 0) {
        r = g = b = Math.round(l * 255);
      } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = Math.round(hue2rgb(p, q, h + 1/3) * 255);
        g = Math.round(hue2rgb(p, q, h) * 255);
        b = Math.round(hue2rgb(p, q, h - 1/3) * 255);
      }
    } else if (tintEl) {
      const tint = parseInt(tintEl.getAttribute('val') || '100000', 10) / 100000;
      r = Math.round(r + (255 - r) * (1 - tint));
      g = Math.round(g + (255 - g) * (1 - tint));
      b = Math.round(b + (255 - b) * (1 - tint));
    } else if (shadeEl) {
      const shade = parseInt(shadeEl.getAttribute('val') || '100000', 10) / 100000;
      r = Math.round(r * shade);
      g = Math.round(g * shade);
      b = Math.round(b * shade);
    }

    if (alphaEl) {
      const alpha = Math.max(0, Math.min(1, parseInt(alphaEl.getAttribute('val') || '100000', 10) / 100000));
      return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    }
    return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('');
  }

  function resolveColorFromNode(parentNode, fallback = null) {
    if (!parentNode) return fallback;
    const srgb = parentNode.getElementsByTagName('a:srgbClr')[0];
    if (srgb && /^[0-9A-Fa-f]{6}$/.test(srgb.getAttribute('val') || '')) {
      return applyColorModifiers('#' + srgb.getAttribute('val'), srgb);
    }
    const scheme = parentNode.getElementsByTagName('a:schemeClr')[0];
    if (scheme && scheme.getAttribute('val')) {
      const key = scheme.getAttribute('val');
      const baseHex = themeColors[key] || '#0f172a';
      return applyColorModifiers(baseHex, scheme);
    }
    const sys = parentNode.getElementsByTagName('a:sysClr')[0];
    if (sys) {
      const v = sys.getAttribute('lastClr') || '000000';
      if (/^[0-9A-Fa-f]{6}$/.test(v)) return applyColorModifiers('#' + v, sys);
    }
    const prst = parentNode.getElementsByTagName('a:prstClr')[0];
    if (prst && prst.getAttribute('val')) {
      const prstMap = { black: '#000000', white: '#ffffff', red: '#dc2626', blue: '#2563eb', green: '#16a34a', yellow: '#eab308', gray: '#64748b' };
      return prstMap[prst.getAttribute('val')] || fallback || '#0f172a';
    }
    return fallback;
  }

  function findDirectChild(parent, tagName) {
    if (!parent || !parent.children) return null;
    for (let i = 0; i < parent.children.length; i++) {
      if (parent.children[i].tagName === tagName) return parent.children[i];
    }
    return null;
  }

  // 2. Lire ppt/presentation.xml pour l'ordre des diapositives et les dimensions (sldSz)
  const presDoc = await readXmlDoc('ppt/presentation.xml');
  const presRels = await loadRelsFor('ppt/presentation.xml');

  let slideEmuW = 12192000;
  let slideEmuH = 6858000;
  const slidePaths = [];

  if (presDoc) {
    const sldSz = presDoc.getElementsByTagName('p:sldSz')[0];
    if (sldSz) {
      const cx = parseInt(sldSz.getAttribute('cx'), 10);
      const cy = parseInt(sldSz.getAttribute('cy'), 10);
      if (cx > 0 && cy > 0) {
        slideEmuW = cx;
        slideEmuH = cy;
      }
    }
    const sldIds = presDoc.getElementsByTagName('p:sldId');
    for (let i = 0; i < sldIds.length; i++) {
      const rId = sldIds[i].getAttribute('r:id') || sldIds[i].getAttribute('id');
      if (rId && presRels[rId] && presRels[rId].target) {
        slidePaths.push(presRels[rId].target);
      }
    }
  }

  if (slidePaths.length === 0) {
    Object.keys(zip.files).forEach(p => {
      if (/^ppt\/slides\/slide\d+\.xml$/i.test(p)) {
        slidePaths.push(p);
      }
    });
    slidePaths.sort((a, b) => {
      const na = parseInt((a.match(/slide(\d+)\.xml/i) || [0, 0])[1], 10);
      const nb = parseInt((b.match(/slide(\d+)\.xml/i) || [0, 0])[1], 10);
      return na - nb;
    });
  }

  // Plafond de sécurité anti-saturation mémoire navigateur (max 150 diapositives par import)
  if (slidePaths.length > 150) {
    slidePaths.length = 150;
  }

  const canvasW = 2400;
  const canvasH = Math.round(canvasW * (slideEmuH / slideEmuW));
  const scaleX = canvasW / slideEmuW;
  const scaleY = canvasH / slideEmuH;

  // Extraire les placeholders (géométrie xfrm) d'un document slideLayout ou slideMaster
  function extractPlaceholderBoxes(doc) {
    const map = {};
    if (!doc) return map;
    const spNodes = doc.getElementsByTagName('p:sp');
    for (let i = 0; i < spNodes.length; i++) {
      const sp = spNodes[i];
      const ph = sp.getElementsByTagName('p:ph')[0];
      if (!ph) continue;
      const phType = ph.getAttribute('type') || '';
      const phIdx = ph.getAttribute('idx') || '';
      const spPr = findDirectChild(sp, 'p:spPr');
      const xfrm = spPr ? findDirectChild(spPr, 'a:xfrm') : null;
      if (xfrm) {
        const off = findDirectChild(xfrm, 'a:off');
        const ext = findDirectChild(xfrm, 'a:ext');
        if (off && ext) {
          const box = {
            x: parseInt(off.getAttribute('x') || '0', 10),
            y: parseInt(off.getAttribute('y') || '0', 10),
            w: parseInt(ext.getAttribute('cx') || '0', 10),
            h: parseInt(ext.getAttribute('cy') || '0', 10)
          };
          if (phIdx) map['idx:' + phIdx] = box;
          if (phType) map['type:' + phType] = box;
        }
      }
    }
    return map;
  }

  // Dessiner l'arrière-plan (<p:bg>) d'une slide / layout / master
  async function renderSlideBackground(ctx, docsWithRels) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasW, canvasH);

    for (const item of docsWithRels) {
      if (!item || !item.doc) continue;
      const bgNode = item.doc.getElementsByTagName('p:bg')[0];
      if (!bgNode) continue;

      const blipFill = bgNode.getElementsByTagName('a:blipFill')[0];
      if (blipFill) {
        const blip = blipFill.getElementsByTagName('a:blip')[0];
        const rEmbed = blip ? (blip.getAttribute('r:embed') || blip.getAttribute('embed')) : null;
        if (rEmbed && item.rels && item.rels[rEmbed]) {
          const bgImg = await loadZipMediaImage(item.rels[rEmbed].target);
          if (bgImg) {
            ctx.drawImage(bgImg, 0, 0, canvasW, canvasH);
            return;
          }
        }
      }

      const gradFill = bgNode.getElementsByTagName('a:gradFill')[0];
      if (gradFill) {
        const gsNodes = gradFill.getElementsByTagName('a:gs');
        if (gsNodes.length >= 2) {
          const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
          for (let g = 0; g < gsNodes.length; g++) {
            const pos = Math.max(0, Math.min(1, parseInt(gsNodes[g].getAttribute('pos') || '0', 10) / 100000));
            const col = resolveColorFromNode(gsNodes[g], '#ffffff');
            grad.addColorStop(pos, col);
          }
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvasW, canvasH);
          return;
        }
      }

      const solidFill = bgNode.getElementsByTagName('a:solidFill')[0];
      if (solidFill) {
        const col = resolveColorFromNode(solidFill, null);
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(0, 0, canvasW, canvasH);
          return;
        }
      }
    }
  }

  // Récupérer l'identifiant (spid) d'un élément de forme PowerPoint (<p:cNvPr id="..."/>)
  function getNodeSpId(node) {
    if (!node || !node.children) return null;
    for (let i = 0; i < node.children.length; i++) {
      const ch = node.children[i];
      if (ch.tagName && ch.tagName.startsWith('p:nv')) {
        const cNvPr = findDirectChild(ch, 'p:cNvPr');
        if (cNvPr && cNvPr.getAttribute('id')) {
          return String(cNvPr.getAttribute('id'));
        }
      }
    }
    return null;
  }

  // Lire la transition de diapositive (<p:transition>) depuis ppt/slides/slideX.xml
  function parseSlideTransitionXml(slideDoc) {
    if (!slideDoc || animMode === 'none') return null;
    const transNodes = slideDoc.getElementsByTagName('p:transition');
    if (!transNodes || transNodes.length === 0) return null;

    let duration = 520;
    let type = 'fade';
    let dir = 'l';
    let label = 'تلاشي (Fade)';

    for (let i = 0; i < transNodes.length; i++) {
      const tNode = transNodes[i];
      const p14Dur = tNode.getAttribute('p14:dur') || tNode.getAttribute('dur');
      const spd = tNode.getAttribute('spd');
      if (p14Dur && !isNaN(parseInt(p14Dur, 10))) {
        duration = Math.max(260, Math.min(1100, parseInt(p14Dur, 10)));
      } else if (spd === 'slow') {
        duration = 760;
      } else if (spd === 'fast') {
        duration = 340;
      }

      const children = tNode.children || [];
      for (let c = 0; c < children.length; c++) {
        const ch = children[c];
        const localName = (ch.tagName || '').split(':').pop().toLowerCase();
        const chDir = ch.getAttribute('dir') || ch.getAttribute('orient') || '';

        if (localName === 'push' || localName === 'pan' || localName === 'conveyor') {
          type = 'push';
          dir = chDir || 'l';
          label = 'دفع (Push)';
          break;
        } else if (localName === 'wipe' || localName === 'blinds' || localName === 'comb' || localName === 'randombar') {
          type = 'wipe';
          dir = chDir || 'r';
          label = 'مسح (Wipe)';
          break;
        } else if (localName === 'split' || localName === 'doors' || localName === 'ferris') {
          type = 'split';
          dir = chDir || 'horz';
          label = 'انقسام (Split)';
          break;
        } else if (localName === 'cover' || localName === 'pull' || localName === 'strips' || localName === 'uncover') {
          type = 'cover';
          dir = chDir || 'l';
          label = 'إزاحة (Cover)';
          break;
        } else if (localName === 'zoom' || localName === 'warp' || localName === 'flythrough') {
          type = 'zoom';
          dir = chDir || 'in';
          label = 'تقريب (Zoom)';
          break;
        } else if (localName === 'flip' || localName === 'switch' || localName === 'cube' || localName === 'box' || localName === 'gallery' || localName === 'vortex' || localName === 'orbit' || localName === 'rotate') {
          type = 'flip';
          dir = chDir || 'l';
          label = 'دوران ثلاثي الأبعاد (3D)';
          break;
        } else if (localName === 'wheel' || localName === 'circle' || localName === 'diamond' || localName === 'plus' || localName === 'wedge' || localName === 'ripple' || localName === 'honeycomb') {
          type = 'wheel';
          dir = chDir || 'in';
          label = 'توسع دائري (Iris)';
          break;
        } else if (localName === 'fade' || localName === 'dissolve' || localName === 'flash' || localName === 'glitter' || localName === 'shred') {
          type = 'fade';
          label = 'تلاشي ناعم (Fade)';
        } else if (localName === 'cut') {
          type = 'fade';
          duration = 240;
          label = 'انتقال سريع (Cut)';
        }
      }
    }

    return { type, dir, duration, label, fromPptx: true };
  }

  // Construire le plan d'animations clic par clic (<p:timing> ou mode progressif intelligent)
  function buildSlideAnimationPlan(slideDoc, slideTree) {
    const emptyPlan = {
      totalSteps: 0,
      startStep: 0,
      shapeEntranceStep: {},
      shapeExitStep: {},
      shapeBgEntranceStep: {},
      paraEntranceStep: {},
      paraExitStep: {},
      stepEffects: []
    };
    if (!slideDoc || !slideTree || animMode === 'transitions_only' || animMode === 'none') {
      return emptyPlan;
    }

    const shapeEntranceStep = {};
    const shapeExitStep = {};
    const shapeBgEntranceStep = {};
    const paraEntranceStep = {};
    const paraExitStep = {};
    const stepEffects = [];
    let currentStep = 0;

    // 1. Chercher d'abord les animations natives PowerPoint (<p:timing>)
    const timingNode = slideDoc.getElementsByTagName('p:timing')[0];
    const tnLst = timingNode ? timingNode.getElementsByTagName('p:tnLst')[0] : null;
    if (tnLst) {
      let mainSeq = tnLst;
      const allSeqCtn = tnLst.getElementsByTagName('p:cTn');
      for (let i = 0; i < allSeqCtn.length; i++) {
        if (allSeqCtn[i].getAttribute('nodeType') === 'mainSeq') {
          mainSeq = allSeqCtn[i];
          break;
        }
      }

      const effectCtns = mainSeq.getElementsByTagName('p:cTn');
      for (let i = 0; i < effectCtns.length; i++) {
        const cTn = effectCtns[i];
        const nodeType = cTn.getAttribute('nodeType') || '';
        if (!['clickEffect', 'withEffect', 'afterEffect'].includes(nodeType)) continue;

        let presetClass = cTn.getAttribute('presetClass') || '';
        if (!presetClass) {
          const animEff = cTn.getElementsByTagName('p:animEffect')[0];
          if (animEff) {
            presetClass = animEff.getAttribute('transition') === 'out' ? 'exit' : 'entr';
          } else {
            const strVals = cTn.getElementsByTagName('p:strVal');
            for (let s = 0; s < strVals.length; s++) {
              const v = strVals[s].getAttribute('val');
              if (v === 'visible') presetClass = 'entr';
              else if (v === 'hidden') presetClass = 'exit';
            }
          }
        }
        if (presetClass !== 'entr' && presetClass !== 'exit') continue;

        const spTgts = cTn.getElementsByTagName('p:spTgt');
        if (!spTgts || spTgts.length === 0) continue;

        if (nodeType === 'clickEffect' || currentStep === 0) {
          if (currentStep < 12) currentStep++;
        }

        // Déterminer le style visuel de cette étape
        const animEffNode = cTn.getElementsByTagName('p:animEffect')[0];
        const filterStr = animEffNode ? (animEffNode.getAttribute('filter') || '').toLowerCase() : '';
        const presetId = cTn.getAttribute('presetID') || '';
        let effType = 'fade';
        let effDir = 'r';
        if (filterStr.includes('wipe') || presetId === '22') {
          effType = 'wipe';
          effDir = 'r';
        } else if (filterStr.includes('split') || presetId === '16') {
          effType = 'split';
        } else if (presetId === '2') {
          effType = 'push';
          effDir = 'u';
        } else if (presetId === '53') {
          effType = 'zoom';
        }
        stepEffects[currentStep] = { type: effType, dir: effDir, duration: 340 };

        for (let t = 0; t < spTgts.length; t++) {
          const tgt = spTgts[t];
          const spid = String(tgt.getAttribute('spid') || '');
          if (!spid) continue;

          const pRgs = tgt.getElementsByTagName('p:pRg');
          const bgEl = tgt.getElementsByTagName('p:bg')[0];

          if (pRgs && pRgs.length > 0) {
            for (let r = 0; r < pRgs.length; r++) {
              const st = parseInt(pRgs[r].getAttribute('st') || '0', 10);
              const end = parseInt(pRgs[r].getAttribute('end') || String(st), 10);
              for (let p = st; p <= end; p++) {
                const key = `${spid}:${p}`;
                if (presetClass === 'entr' && paraEntranceStep[key] === undefined) {
                  paraEntranceStep[key] = currentStep;
                } else if (presetClass === 'exit') {
                  paraExitStep[key] = currentStep;
                }
              }
            }
          } else if (bgEl) {
            if (presetClass === 'entr' && shapeBgEntranceStep[spid] === undefined) {
              shapeBgEntranceStep[spid] = currentStep;
            }
          } else {
            if (presetClass === 'entr' && shapeEntranceStep[spid] === undefined) {
              shapeEntranceStep[spid] = currentStep;
            } else if (presetClass === 'exit') {
              shapeExitStep[spid] = currentStep;
            }
          }
        }
      }
    }

    // 2. Si la diapositive n'avait pas de <p:timing> programmé et que animMode === 'smart_all',
    //    générer un découpage progressif intelligent des blocs/paragraphes de cours !
    if (currentStep === 0 && animMode === 'smart_all' && slideTree.children) {
      const animUnits = [];
      let keptFirstHeaderVisible = false;

      for (let i = 0; i < slideTree.children.length; i++) {
        const node = slideTree.children[i];
        const tag = node.tagName;
        if (!['p:sp', 'p:pic', 'p:graphicFrame', 'p:grpSp', 'p:cxnSp'].includes(tag)) continue;
        const spid = getNodeSpId(node);
        if (!spid) continue;

        const ph = node.getElementsByTagName('p:ph')[0];
        const phType = ph ? (ph.getAttribute('type') || '') : '';
        if (phType === 'title' || phType === 'ctrTitle' || phType === 'subTitle' || phType === 'sldNum' || phType === 'ftr' || phType === 'dt') {
          keptFirstHeaderVisible = true;
          continue;
        }

        if (tag === 'p:sp') {
          const txBody = findDirectChild(node, 'p:txBody');
          const paras = txBody ? txBody.getElementsByTagName('a:p') : [];
          const nonEmptyParaIndices = [];
          for (let p = 0; p < paras.length; p++) {
            if ((paras[p].textContent || '').trim().length > 0) {
              nonEmptyParaIndices.push(p);
            }
          }

          if (!keptFirstHeaderVisible) {
            keptFirstHeaderVisible = true;
            if (nonEmptyParaIndices.length > 1) {
              for (let k = 1; k < nonEmptyParaIndices.length; k++) {
                animUnits.push({ type: 'para', spid, pIdx: nonEmptyParaIndices[k] });
              }
            }
            continue;
          }

          if (nonEmptyParaIndices.length > 1) {
            for (let k = 0; k < nonEmptyParaIndices.length; k++) {
              animUnits.push({ type: 'para', spid, pIdx: nonEmptyParaIndices[k] });
            }
          } else {
            animUnits.push({ type: 'shape', spid });
          }
        } else {
          if (!keptFirstHeaderVisible) {
            keptFirstHeaderVisible = true;
            continue;
          }
          animUnits.push({ type: 'shape', spid });
        }
      }

      if (animUnits.length > 0) {
        const maxSteps = Math.min(5, animUnits.length);
        const groupSize = Math.ceil(animUnits.length / maxSteps);
        for (let u = 0; u < animUnits.length; u++) {
          const stepNum = Math.min(maxSteps, Math.floor(u / groupSize) + 1);
          if (stepNum > currentStep) currentStep = stepNum;
          const unit = animUnits[u];
          if (unit.type === 'para') {
            paraEntranceStep[`${unit.spid}:${unit.pIdx}`] = stepNum;
          } else {
            shapeEntranceStep[unit.spid] = stepNum;
          }
          stepEffects[stepNum] = { type: 'fade', dir: 'r', duration: 320 };
        }
      }
    }

    if (currentStep === 0) return emptyPlan;

    // Vérifier que l'étape 0 laisse au moins un élément visible sur la diapositive (sinon démarrer à l'étape 1)
    let hasVisibleElementAtStep0 = false;
    if (slideTree.children) {
      for (let i = 0; i < slideTree.children.length; i++) {
        const node = slideTree.children[i];
        const tag = node.tagName;
        if (!['p:sp', 'p:pic', 'p:graphicFrame', 'p:grpSp'].includes(tag)) continue;
        const spid = getNodeSpId(node);
        if (!spid) continue;
        if (shapeEntranceStep[spid] !== undefined && shapeEntranceStep[spid] > 0) continue;
        if (tag === 'p:sp') {
          const txBody = findDirectChild(node, 'p:txBody');
          const paras = txBody ? txBody.getElementsByTagName('a:p') : [];
          let anyParaVisible = false;
          for (let p = 0; p < paras.length; p++) {
            if ((paras[p].textContent || '').trim().length > 0) {
              const pEntr = paraEntranceStep[`${spid}:${p}`];
              if (pEntr === undefined || pEntr === 0) {
                anyParaVisible = true;
                break;
              }
            }
          }
          if (anyParaVisible) {
            hasVisibleElementAtStep0 = true;
            break;
          }
        } else {
          hasVisibleElementAtStep0 = true;
          break;
        }
      }
    }

    return {
      totalSteps: currentStep,
      startStep: hasVisibleElementAtStep0 ? 0 : Math.min(1, currentStep),
      shapeEntranceStep,
      shapeExitStep,
      shapeBgEntranceStep,
      paraEntranceStep,
      paraExitStep,
      stepEffects
    };
  }

  // Dessiner le texte (<p:txBody>) à l'intérieur d'un rectangle (rx, ry, rw, rh)
  function drawTextBody(ctx, txBody, rx, ry, rw, rh, phType, spid = null, stepVis = null) {
    if (!txBody || rw <= 4 || rh <= 4) return;
    const paragraphs = txBody.getElementsByTagName('a:p');
    if (!paragraphs || paragraphs.length === 0) return;

    const padX = Math.min(18, rw * 0.04);
    const padY = Math.min(14, rh * 0.05);
    const availTextW = Math.max(20, rw - padX * 2);

    const bodyPr = findDirectChild(txBody, 'a:bodyPr');
    const anchor = bodyPr ? (bodyPr.getAttribute('anchor') || 't') : (phType === 'ctrTitle' ? 'ctr' : 't');

    // Construire les lignes de rendu
    const renderedBlocks = [];
    let totalTextHeight = 0;

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const pNode = paragraphs[pIdx];
      const pPr = findDirectChild(pNode, 'a:pPr');

      // Réassembler le texte et le style dominant du paragraphe
      let rawText = '';
      let fontSizePt = (phType === 'title' || phType === 'ctrTitle') ? 34 : (phType === 'subTitle' ? 22 : 20);
      let isBold = (phType === 'title' || phType === 'ctrTitle');
      let isItalic = false;
      let textColor = (phType === 'title' || phType === 'ctrTitle') ? themeColors.dk1 : '#1e293b';

      const defRPr = pPr ? pPr.getElementsByTagName('a:defRPr')[0] : null;
      if (defRPr) {
        const sz = parseInt(defRPr.getAttribute('sz') || '0', 10);
        if (sz > 0) fontSizePt = sz / 100;
        if (defRPr.getAttribute('b') === '1') isBold = true;
        const c = resolveColorFromNode(defRPr, null);
        if (c) textColor = c;
      }

      const children = pNode.children || [];
      for (let cIdx = 0; cIdx < children.length; cIdx++) {
        const ch = children[cIdx];
        if (ch.tagName === 'a:r' || ch.tagName === 'a:fld') {
          const rPr = findDirectChild(ch, 'a:rPr');
          if (rPr) {
            const sz = parseInt(rPr.getAttribute('sz') || '0', 10);
            if (sz > 0) fontSizePt = sz / 100;
            if (rPr.getAttribute('b') === '1') isBold = true;
            if (rPr.getAttribute('i') === '1') isItalic = true;
            const sf = findDirectChild(rPr, 'a:solidFill');
            if (sf) {
              const col = resolveColorFromNode(sf, null);
              if (col) textColor = col;
            }
          }
          const tNode = ch.getElementsByTagName('a:t')[0];
          if (tNode && tNode.textContent) {
            rawText += tNode.textContent;
          }
        } else if (ch.tagName === 'a:br') {
          rawText += '\n';
        }
      }

      const trimmed = rawText.replace(/\r/g, '');
      if (!trimmed.trim()) {
        totalTextHeight += Math.round(fontSizePt * 0.6);
        continue;
      }

      // Puce éventuelle
      let bulletPrefix = '';
      if (pPr) {
        const buNone = findDirectChild(pPr, 'a:buNone');
        if (!buNone) {
          const buChar = findDirectChild(pPr, 'a:buChar');
          const buAuto = findDirectChild(pPr, 'a:buAutoNum');
          if (buChar && buChar.getAttribute('char')) {
            bulletPrefix = buChar.getAttribute('char') + ' ';
          } else if (buAuto) {
            bulletPrefix = `${pIdx + 1}. `;
          }
        }
      }

      const isArabic = /[\u0600-\u06FF]/.test(trimmed) || (pPr && pPr.getAttribute('rtl') === '1');
      let align = pPr ? (pPr.getAttribute('algn') || '') : '';
      if (!align) {
        if (phType === 'ctrTitle' || phType === 'subTitle') align = 'ctr';
        else align = isArabic ? 'r' : 'l';
      }

      const pxFontSize = Math.max(12, Math.min(72, Math.round(fontSizePt * (canvasH / 540))));
      const lineHeight = Math.round(pxFontSize * 1.32);
      const fontSpec = `${isItalic ? 'italic ' : ''}${isBold ? '700 ' : '500 '}${pxFontSize}px "Cairo", "Inter", sans-serif`;
      ctx.font = fontSpec;

      const explicitLines = (bulletPrefix + trimmed).split('\n');
      const wrappedLines = [];

      for (const expLine of explicitLines) {
        const words = expLine.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
          wrappedLines.push('');
          continue;
        }
        let currentLine = words[0];
        for (let w = 1; w < words.length; w++) {
          const testLine = currentLine + ' ' + words[w];
          if (ctx.measureText(testLine).width <= availTextW) {
            currentLine = testLine;
          } else {
            wrappedLines.push(currentLine);
            currentLine = words[w];
          }
        }
        wrappedLines.push(currentLine);
      }

      let isHiddenAtStep = false;
      if (stepVis && spid) {
        const pKey = `${spid}:${pIdx}`;
        const pEntr = stepVis.paraEntranceStep ? stepVis.paraEntranceStep[pKey] : undefined;
        const pExit = stepVis.paraExitStep ? stepVis.paraExitStep[pKey] : undefined;
        if ((pEntr !== undefined && stepVis.step < pEntr) || (pExit !== undefined && stepVis.step >= pExit)) {
          isHiddenAtStep = true;
        }
      }

      renderedBlocks.push({
        lines: wrappedLines,
        fontSpec,
        lineHeight,
        textColor,
        align,
        isArabic,
        isHiddenAtStep
      });
      totalTextHeight += wrappedLines.length * lineHeight + Math.round(pxFontSize * 0.28);
    }

    let curY = ry + padY;
    if (anchor === 'ctr') {
      curY = ry + Math.max(padY, (rh - totalTextHeight) / 2);
    } else if (anchor === 'b') {
      curY = ry + Math.max(padY, rh - totalTextHeight - padY);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();

    for (const blk of renderedBlocks) {
      if (blk.isHiddenAtStep) {
        curY += blk.lines.length * blk.lineHeight + Math.round(blk.lineHeight * 0.2);
        continue;
      }
      ctx.font = blk.fontSpec;
      ctx.fillStyle = blk.textColor;
      ctx.textBaseline = 'top';
      ctx.direction = blk.isArabic ? 'rtl' : 'ltr';

      for (const line of blk.lines) {
        if (curY > ry + rh) break;
        let tx = rx + padX;
        if (blk.align === 'ctr') {
          ctx.textAlign = 'center';
          tx = rx + rw / 2;
        } else if (blk.align === 'r') {
          ctx.textAlign = 'right';
          tx = rx + rw - padX;
        } else {
          ctx.textAlign = 'left';
          tx = rx + padX;
        }
        ctx.fillText(line, tx, curY);
        curY += blk.lineHeight;
      }
      curY += Math.round(blk.lineHeight * 0.2);
    }
    ctx.restore();
  }

  // Parcourir et dessiner récursivement un arbre <p:spTree> ou <p:grpSp>
  async function renderSpTree(ctx, containerNode, relsMap, phFallbackMap, transform, isMasterOrLayout = false, stepVis = null) {
    if (!containerNode || !containerNode.children) return;

    const mapX = (emuX) => transform.tx + (emuX - transform.chOffX) * transform.sx;
    const mapY = (emuY) => transform.ty + (emuY - transform.chOffY) * transform.sy;
    const mapW = (emuW) => emuW * transform.sx;
    const mapH = (emuH) => emuH * transform.sy;

    for (let i = 0; i < containerNode.children.length; i++) {
      const node = containerNode.children[i];
      const tag = node.tagName;
      const spid = (!isMasterOrLayout) ? getNodeSpId(node) : null;

      if (!isMasterOrLayout && stepVis && spid) {
        const sEntr = stepVis.shapeEntranceStep ? stepVis.shapeEntranceStep[spid] : undefined;
        const sExit = stepVis.shapeExitStep ? stepVis.shapeExitStep[spid] : undefined;
        if ((sEntr !== undefined && stepVis.step < sEntr) || (sExit !== undefined && stepVis.step >= sExit)) {
          continue;
        }
      }

      // 1. Groupe <p:grpSp>
      if (tag === 'p:grpSp') {
        const grpSpPr = findDirectChild(node, 'p:grpSpPr');
        const xfrm = grpSpPr ? findDirectChild(grpSpPr, 'a:xfrm') : null;
        let nextTransform = { ...transform };
        if (xfrm) {
          const off = findDirectChild(xfrm, 'a:off');
          const ext = findDirectChild(xfrm, 'a:ext');
          const chOff = findDirectChild(xfrm, 'a:chOff');
          const chExt = findDirectChild(xfrm, 'a:chExt');
          if (off && ext && chOff && chExt) {
            const gx = parseInt(off.getAttribute('x') || '0', 10);
            const gy = parseInt(off.getAttribute('y') || '0', 10);
            const gw = parseInt(ext.getAttribute('cx') || '1', 10);
            const gh = parseInt(ext.getAttribute('cy') || '1', 10);
            const cox = parseInt(chOff.getAttribute('x') || '0', 10);
            const coy = parseInt(chOff.getAttribute('y') || '0', 10);
            const cow = parseInt(chExt.getAttribute('cx') || '1', 10);
            const coh = parseInt(chExt.getAttribute('cy') || '1', 10);
            if (cow > 0 && coh > 0) {
              nextTransform = {
                tx: mapX(gx),
                ty: mapY(gy),
                sx: mapW(gw) / cow,
                sy: mapH(gh) / coh,
                chOffX: cox,
                chOffY: coy
              };
            }
          }
        }
        await renderSpTree(ctx, node, relsMap, phFallbackMap, nextTransform, isMasterOrLayout, stepVis);
        continue;
      }

      // 2. Image <p:pic>
      if (tag === 'p:pic') {
        if (isMasterOrLayout && node.getElementsByTagName('p:ph').length > 0) continue;
        const blipFill = findDirectChild(node, 'p:blipFill') || node.getElementsByTagName('p:blipFill')[0];
        const blip = blipFill ? blipFill.getElementsByTagName('a:blip')[0] : null;
        const rEmbed = blip ? (blip.getAttribute('r:embed') || blip.getAttribute('embed')) : null;
        const spPr = findDirectChild(node, 'p:spPr');
        const xfrm = spPr ? findDirectChild(spPr, 'a:xfrm') : null;
        if (rEmbed && relsMap[rEmbed] && xfrm) {
          const off = findDirectChild(xfrm, 'a:off');
          const ext = findDirectChild(xfrm, 'a:ext');
          if (off && ext) {
            const imgObj = await loadZipMediaImage(relsMap[rEmbed].target);
            if (imgObj) {
              const rx = mapX(parseInt(off.getAttribute('x') || '0', 10));
              const ry = mapY(parseInt(off.getAttribute('y') || '0', 10));
              const rw = mapW(parseInt(ext.getAttribute('cx') || '0', 10));
              const rh = mapH(parseInt(ext.getAttribute('cy') || '0', 10));
              if (rw > 0 && rh > 0) {
                const srcRect = blipFill ? findDirectChild(blipFill, 'a:srcRect') : null;
                if (srcRect && (srcRect.getAttribute('l') || srcRect.getAttribute('t') || srcRect.getAttribute('r') || srcRect.getAttribute('b'))) {
                  const cl = Math.max(0, parseInt(srcRect.getAttribute('l') || '0', 10) / 100000);
                  const ct = Math.max(0, parseInt(srcRect.getAttribute('t') || '0', 10) / 100000);
                  const cr = Math.max(0, parseInt(srcRect.getAttribute('r') || '0', 10) / 100000);
                  const cb = Math.max(0, parseInt(srcRect.getAttribute('b') || '0', 10) / 100000);
                  const sx = imgObj.width * cl;
                  const sy = imgObj.height * ct;
                  const sw = Math.max(1, imgObj.width * (1 - cl - cr));
                  const sh = Math.max(1, imgObj.height * (1 - ct - cb));
                  ctx.drawImage(imgObj, sx, sy, sw, sh, rx, ry, rw, rh);
                } else {
                  ctx.drawImage(imgObj, rx, ry, rw, rh);
                }
              }
            }
          }
        }
        continue;
      }

      // 3. Tableau <p:graphicFrame>
      if (tag === 'p:graphicFrame') {
        const tbl = node.getElementsByTagName('a:tbl')[0];
        const xfrm = findDirectChild(node, 'p:xfrm') || node.getElementsByTagName('a:xfrm')[0];
        if (tbl && xfrm) {
          const off = findDirectChild(xfrm, 'a:off');
          const ext = findDirectChild(xfrm, 'a:ext');
          if (off && ext) {
            const rx = mapX(parseInt(off.getAttribute('x') || '0', 10));
            const ry = mapY(parseInt(off.getAttribute('y') || '0', 10));
            const rw = mapW(parseInt(ext.getAttribute('cx') || '0', 10));
            const rh = mapH(parseInt(ext.getAttribute('cy') || '0', 10));

            const gridCols = tbl.getElementsByTagName('a:gridCol');
            const colWidths = [];
            let totalColEmu = 0;
            for (let c = 0; c < gridCols.length; c++) {
              const w = parseInt(gridCols[c].getAttribute('w') || '100000', 10);
              colWidths.push(w);
              totalColEmu += w;
            }
            const rows = tbl.getElementsByTagName('a:tr');
            if (rows.length > 0 && colWidths.length > 0) {
              let curRowY = ry;
              for (let r = 0; r < rows.length; r++) {
                const rowH = mapH(parseInt(rows[r].getAttribute('h') || String(slideEmuH / 15), 10)) || (rh / rows.length);
                const cells = rows[r].getElementsByTagName('a:tc');
                let curColX = rx;
                for (let c = 0; c < Math.min(cells.length, colWidths.length); c++) {
                  const colW = (colWidths[c] / Math.max(1, totalColEmu)) * rw;
                  const tcPr = findDirectChild(cells[c], 'a:tcPr');
                  const sf = tcPr ? findDirectChild(tcPr, 'a:solidFill') : null;
                  const cellBg = sf ? resolveColorFromNode(sf, null) : (r === 0 ? 'rgba(37,99,235,0.1)' : '#ffffff');
                  ctx.fillStyle = cellBg;
                  ctx.fillRect(curColX, curRowY, colW, rowH);
                  ctx.strokeStyle = '#cbd5e1';
                  ctx.lineWidth = 1.2;
                  ctx.strokeRect(curColX, curRowY, colW, rowH);

                  const txBody = findDirectChild(cells[c], 'a:txBody');
                  if (txBody) {
                    drawTextBody(ctx, txBody, curColX, curRowY, colW, rowH, '', null, null);
                  }
                  curColX += colW;
                }
                curRowY += rowH;
              }
            }
          }
        }
        continue;
      }

      // 4. Formes, Connecteurs et Zones de texte (<p:sp> / <p:cxnSp>)
      if (tag === 'p:sp' || tag === 'p:cxnSp') {
        const ph = node.getElementsByTagName('p:ph')[0];
        if (isMasterOrLayout && ph) continue;

        const phType = ph ? (ph.getAttribute('type') || '') : '';
        const phIdx = ph ? (ph.getAttribute('idx') || '') : '';

        const spPr = findDirectChild(node, 'p:spPr');
        const xfrm = spPr ? findDirectChild(spPr, 'a:xfrm') : null;
        let boxEmu = null;

        if (xfrm) {
          const off = findDirectChild(xfrm, 'a:off');
          const ext = findDirectChild(xfrm, 'a:ext');
          if (off && ext) {
            boxEmu = {
              x: parseInt(off.getAttribute('x') || '0', 10),
              y: parseInt(off.getAttribute('y') || '0', 10),
              w: parseInt(ext.getAttribute('cx') || '0', 10),
              h: parseInt(ext.getAttribute('cy') || '0', 10)
            };
          }
        }

        if (!boxEmu && ph) {
          if (phIdx && phFallbackMap['idx:' + phIdx]) boxEmu = phFallbackMap['idx:' + phIdx];
          else if (phType && phFallbackMap['type:' + phType]) boxEmu = phFallbackMap['type:' + phType];
          else if (phType === 'ctrTitle' || phType === 'title') {
            boxEmu = { x: Math.round(slideEmuW * 0.07), y: Math.round(slideEmuH * 0.08), w: Math.round(slideEmuW * 0.86), h: Math.round(slideEmuH * 0.22) };
          } else if (phType === 'subTitle') {
            boxEmu = { x: Math.round(slideEmuW * 0.12), y: Math.round(slideEmuH * 0.35), w: Math.round(slideEmuW * 0.76), h: Math.round(slideEmuH * 0.20) };
          } else {
            boxEmu = { x: Math.round(slideEmuW * 0.07), y: Math.round(slideEmuH * 0.24), w: Math.round(slideEmuW * 0.86), h: Math.round(slideEmuH * 0.66) };
          }
        }

        if (!boxEmu) continue;

        const rx = mapX(boxEmu.x);
        const ry = mapY(boxEmu.y);
        const rw = mapW(boxEmu.w);
        const rh = mapH(boxEmu.h);

        const prstGeom = spPr ? findDirectChild(spPr, 'a:prstGeom') : null;
        const geomType = prstGeom ? (prstGeom.getAttribute('prst') || 'rect') : 'rect';

        // Vérifier si le fond de la forme doit être masqué à cette étape d'animation
        let skipShapeBgAtStep = false;
        if (!isMasterOrLayout && stepVis && spid) {
          const bgEntr = stepVis.shapeBgEntranceStep ? stepVis.shapeBgEntranceStep[spid] : undefined;
          if (bgEntr !== undefined && stepVis.step < bgEntr) {
            skipShapeBgAtStep = true;
          } else {
            const txBodyCheck = findDirectChild(node, 'p:txBody');
            const parasCheck = txBodyCheck ? txBodyCheck.getElementsByTagName('a:p') : [];
            let nonEmptyCount = 0;
            let hiddenParaCount = 0;
            for (let p = 0; p < parasCheck.length; p++) {
              if ((parasCheck[p].textContent || '').trim().length > 0) {
                nonEmptyCount++;
                const pEntr = stepVis.paraEntranceStep ? stepVis.paraEntranceStep[`${spid}:${p}`] : undefined;
                if (pEntr !== undefined && stepVis.step < pEntr) hiddenParaCount++;
              }
            }
            if (nonEmptyCount > 0 && hiddenParaCount === nonEmptyCount) {
              skipShapeBgAtStep = true;
            }
          }
        }

        // Remplissage et contour de la forme
        if (spPr && !skipShapeBgAtStep) {
          const noFill = findDirectChild(spPr, 'a:noFill');
          const solidFill = findDirectChild(spPr, 'a:solidFill');
          const gradFill = findDirectChild(spPr, 'a:gradFill');
          const blipFill = findDirectChild(spPr, 'a:blipFill');
          const lnNode = findDirectChild(spPr, 'a:ln');

          let fillStyle = null;
          if (!noFill) {
            if (solidFill) {
              fillStyle = resolveColorFromNode(solidFill, null);
            } else if (gradFill) {
              const gsNodes = gradFill.getElementsByTagName('a:gs');
              if (gsNodes.length >= 2) {
                const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
                for (let g = 0; g < gsNodes.length; g++) {
                  const pos = Math.max(0, Math.min(1, parseInt(gsNodes[g].getAttribute('pos') || '0', 10) / 100000));
                  grad.addColorStop(pos, resolveColorFromNode(gsNodes[g], '#ffffff'));
                }
                fillStyle = grad;
              }
            }
          }

          let strokeColor = null;
          let strokeWidth = 1.5;
          if (lnNode && !findDirectChild(lnNode, 'a:noFill')) {
            const lnSolid = findDirectChild(lnNode, 'a:solidFill');
            if (lnSolid) strokeColor = resolveColorFromNode(lnSolid, null);
            const wEmu = parseInt(lnNode.getAttribute('w') || '12700', 10);
            strokeWidth = Math.max(1, (wEmu / 12700) * (canvasH / 540));
          }

          if (tag === 'p:cxnSp' || geomType === 'line' || geomType.includes('Connector')) {
            const flipH = xfrm && xfrm.getAttribute('flipH') === '1';
            const flipV = xfrm && xfrm.getAttribute('flipV') === '1';
            const x1 = flipH ? rx + rw : rx;
            const y1 = flipV ? ry + rh : ry;
            const x2 = flipH ? rx : rx + rw;
            const y2 = flipV ? ry : ry + rh;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = strokeColor || themeColors.dk1;
            ctx.lineWidth = strokeWidth;
            ctx.stroke();
            ctx.restore();
          } else if (fillStyle || strokeColor || blipFill) {
            ctx.save();
            ctx.beginPath();
            if (geomType === 'ellipse') {
              ctx.ellipse(rx + rw / 2, ry + rh / 2, Math.max(1, rw / 2), Math.max(1, rh / 2), 0, 0, Math.PI * 2);
            } else if (geomType === 'roundRect') {
              const rad = Math.min(18, rw * 0.08, rh * 0.15);
              if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(rx, ry, rw, rh, rad);
              } else {
                ctx.rect(rx, ry, rw, rh);
              }
            } else {
              ctx.rect(rx, ry, rw, rh);
            }

            if (blipFill) {
              const blip = blipFill.getElementsByTagName('a:blip')[0];
              const rEmbed = blip ? (blip.getAttribute('r:embed') || blip.getAttribute('embed')) : null;
              if (rEmbed && relsMap[rEmbed]) {
                const shapeImg = await loadZipMediaImage(relsMap[rEmbed].target);
                if (shapeImg) {
                  ctx.save();
                  ctx.clip();
                  ctx.drawImage(shapeImg, rx, ry, rw, rh);
                  ctx.restore();
                }
              }
            } else if (fillStyle) {
              ctx.fillStyle = fillStyle;
              ctx.fill();
            }

            if (strokeColor) {
              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = strokeWidth;
              ctx.stroke();
            }
            ctx.restore();
          }
        }

        // Texte de la forme
        const txBody = findDirectChild(node, 'p:txBody');
        if (txBody) {
          drawTextBody(ctx, txBody, rx, ry, rw, rh, phType, spid, stepVis);
        }
      }
    }
  }

  // 3. Rendre chaque diapositive dans l'ordre (avec ses étapes d'animation et sa transition)
  const results = [];
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = canvasW;
  baseCanvas.height = canvasH;
  const baseCtx = baseCanvas.getContext('2d');
  baseCtx.imageSmoothingEnabled = true;
  baseCtx.imageSmoothingQuality = 'high';

  const offCanvas = document.createElement('canvas');
  offCanvas.width = canvasW;
  offCanvas.height = canvasH;
  const ctx = offCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let sIdx = 0; sIdx < slidePaths.length; sIdx++) {
    if (typeof onProgress === 'function') onProgress(sIdx + 1, slidePaths.length);
    const slidePath = slidePaths[sIdx];
    const slideDoc = await readXmlDoc(slidePath);
    if (!slideDoc) continue;
    const slideRels = await loadRelsFor(slidePath);

    // Trouver le slideLayout et le slideMaster associés
    let layoutPath = null;
    Object.values(slideRels).forEach(rel => {
      if (rel.type && rel.type.includes('/slideLayout')) layoutPath = rel.target;
    });
    const layoutDoc = layoutPath ? await readXmlDoc(layoutPath) : null;
    const layoutRels = layoutPath ? await loadRelsFor(layoutPath) : {};

    let masterPath = null;
    Object.values(layoutRels).forEach(rel => {
      if (rel.type && rel.type.includes('/slideMaster')) masterPath = rel.target;
    });
    const masterDoc = masterPath ? await readXmlDoc(masterPath) : null;
    const masterRels = masterPath ? await loadRelsFor(masterPath) : {};

    const phFallbackMap = {
      ...extractPlaceholderBoxes(masterDoc),
      ...extractPlaceholderBoxes(layoutDoc)
    };

    // Dessiner la couche de base (Arrière-plan + Master + Layout) une seule fois par diapositive
    await renderSlideBackground(baseCtx, [
      { doc: slideDoc, rels: slideRels },
      { doc: layoutDoc, rels: layoutRels },
      { doc: masterDoc, rels: masterRels }
    ]);

    const rootTransform = { tx: 0, ty: 0, sx: scaleX, sy: scaleY, chOffX: 0, chOffY: 0 };
    const sldRoot = slideDoc.getElementsByTagName('p:sld')[0];
    const showMasterSp = !sldRoot || sldRoot.getAttribute('showMasterSp') !== '0';

    if (showMasterSp && masterDoc) {
      const masterTree = masterDoc.getElementsByTagName('p:spTree')[0];
      await renderSpTree(baseCtx, masterTree, masterRels, phFallbackMap, rootTransform, true, null);
    }
    if (showMasterSp && layoutDoc) {
      const layoutTree = layoutDoc.getElementsByTagName('p:spTree')[0];
      await renderSpTree(baseCtx, layoutTree, layoutRels, phFallbackMap, rootTransform, true, null);
    }

    const slideTree = slideDoc.getElementsByTagName('p:spTree')[0];
    const slideTransition = parseSlideTransitionXml(slideDoc);
    const animPlan = buildSlideAnimationPlan(slideDoc, slideTree);

    const animFrames = [];
    const animEffects = [];

    if (animPlan.totalSteps > 0) {
      for (let step = animPlan.startStep; step <= animPlan.totalSteps; step++) {
        ctx.clearRect(0, 0, canvasW, canvasH);
        ctx.drawImage(baseCanvas, 0, 0);
        await renderSpTree(ctx, slideTree, slideRels, phFallbackMap, rootTransform, false, {
          step,
          shapeEntranceStep: animPlan.shapeEntranceStep,
          shapeExitStep: animPlan.shapeExitStep,
          shapeBgEntranceStep: animPlan.shapeBgEntranceStep,
          paraEntranceStep: animPlan.paraEntranceStep,
          paraExitStep: animPlan.paraExitStep
        });
        const quality = (step === animPlan.totalSteps) ? 0.95 : 0.91;
        animFrames.push(offCanvas.toDataURL('image/jpeg', quality));
        animEffects.push(animPlan.stepEffects[step] || { type: 'fade', dir: 'r', duration: 330 });
      }
    } else {
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(baseCanvas, 0, 0);
      await renderSpTree(ctx, slideTree, slideRels, phFallbackMap, rootTransform, false, null);
    }

    const finalDataUrl = animFrames.length > 0
      ? animFrames[animFrames.length - 1]
      : offCanvas.toDataURL('image/jpeg', 0.95);

    results.push({
      dataUrl: finalDataUrl,
      width: canvasW,
      height: canvasH,
      transition: slideTransition,
      animFrames: animFrames.length > 1 ? animFrames : null,
      animEffects: animFrames.length > 1 ? animEffects : null
    });
  }

  return results;
}

/* ══════════════════════════════════════════════════════════
   7. MOTEUR DE ZOOM, PLEINE LARGEUR & DÉPLACEMENT (PAN)
   ══════════════════════════════════════════════════════════ */
let previousToolBeforePan = 'select';
window.isSpacePanKeyHeld = false;

function updateBoardZoomBadge() {
  const badge = document.getElementById('boardZoomBadge');
  if (!badge) return;
  const z = canvas.getZoom() || 1;
  badge.textContent = `${Math.round(z * 100)}%`;
}

function applyBoardZoom(targetZoom, point) {
  const clamped = Math.max(0.5, Math.min(5.0, targetZoom));
  const pt = point || new fabric.Point(canvas.width / 2, canvas.height / 2);
  canvas.zoomToPoint(pt, clamped);
  canvas.requestRenderAll();
  updateBoardZoomBadge();
  if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
    debouncedPushLiveSync();
  }
}

function zoomInBoard() {
  const cur = canvas.getZoom() || 1;
  const next = Math.min(5.0, Math.round((cur + 0.25) * 20) / 20);
  applyBoardZoom(next, new fabric.Point(canvas.width / 2, canvas.height / 2));
}

function zoomOutBoard() {
  const cur = canvas.getZoom() || 1;
  const next = Math.max(0.5, Math.round((cur - 0.25) * 20) / 20);
  if (Math.abs(next - 1.0) < 0.06) {
    resetBoardZoom(false);
    return;
  }
  applyBoardZoom(next, new fabric.Point(canvas.width / 2, canvas.height / 2));
}

function resetBoardZoom(showMsg = true) {
  canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
  canvas.requestRenderAll();
  updateBoardZoomBadge();
  if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
    debouncedPushLiveSync();
  }
  if (showMsg) {
    showToast('🔍 تم إعادة ضبط الزوم إلى 100%');
  }
}

function toggleSlideFitWidth() {
  const bgImg = canvas.backgroundImage;
  if (bgImg && bgImg.width && bgImg.height) {
    bgImg.objectCaching = false;
    const fullWidthScale = (canvas.width - 82) / bgImg.width;
    const fitPageScale = Math.min((canvas.width - 82) / bgImg.width, (canvas.height - 16) / bgImg.height);
    const currentScale = bgImg.scaleX || fitPageScale;

    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    updateBoardZoomBadge();

    if (Math.abs(currentScale - fullWidthScale) > 0.04) {
      // Agrandir sur toute la largeur de l'écran et aligner le haut de la diapo pour lecture grand format
      const newH = bgImg.height * fullWidthScale;
      const newTop = newH > canvas.height ? Math.round((newH / 2) + 12) : Math.round(canvas.height / 2);
      bgImg.set({
        scaleX: Number(fullWidthScale.toFixed(5)),
        scaleY: Number(fullWidthScale.toFixed(5)),
        left: Math.round((canvas.width / 2) + 18),
        top: newTop,
        originX: 'center',
        originY: 'center',
        objectCaching: false
      });
      canvas.renderAll();
      saveState();
      if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
        debouncedPushLiveSync(true);
      }
      showToast('↔️ تم تكبير الشريحة على كامل عرض الشاشة! (اسحب باليد ✋ أو زر الفأرة الأيمن للتنقل)');
    } else {
      // Revenir à la hauteur de l'écran
      bgImg.set({
        scaleX: Number(fitPageScale.toFixed(5)),
        scaleY: Number(fitPageScale.toFixed(5)),
        left: Math.round((canvas.width / 2) + 16),
        top: Math.round(canvas.height / 2),
        originX: 'center',
        originY: 'center',
        objectCaching: false
      });
      canvas.renderAll();
      saveState();
      if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
        debouncedPushLiveSync(true);
      }
      showToast('🗔 تم ضبط الشريحة لتناسب ارتفاع الشاشة');
    }
    return;
  }

  // S'il n'y a pas de backgroundImage (ex: objet normal ou dessin), basculer le zoom entre 150% et 100%
  const curZ = canvas.getZoom() || 1;
  if (curZ < 1.35) {
    applyBoardZoom(1.5, new fabric.Point(canvas.width / 2, canvas.height / 2));
    showToast('🔍 تم تكبير العرض إلى 150%');
  } else {
    resetBoardZoom(true);
  }
}

function togglePanTool() {
  if (currentTool === 'pan') {
    const restore = previousToolBeforePan && previousToolBeforePan !== 'pan' ? previousToolBeforePan : 'select';
    setTool(restore);
    document.querySelectorAll('#toolbar-draw .tb').forEach(b => {
      b.classList.toggle('active', b.dataset.tool === restore);
    });
    showToast('✓ تم العودة لأداة الرسم/التحديد');
  } else {
    previousToolBeforePan = currentTool;
    document.querySelectorAll('#toolbar-draw .tb').forEach(b => b.classList.remove('active'));
    setTool('pan');
    showToast('✋ أداة اليد مفعلة: اسحب بالماوس لتحريك الشريحة المكبرة بحرية');
  }
}

function initBoardZoomAndPan() {
  // Zoom fluide avec la molette de la souris vers le pointeur
  canvas.on('mouse:wheel', (opt) => {
    const e = opt.e;
    if (!e) return;
    if (typeof isSpotlightActive !== 'undefined' && isSpotlightActive && (e.ctrlKey || e.altKey || e.shiftKey)) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();

    if (canvas.backgroundImage) {
      canvas.backgroundImage.objectCaching = false;
    }

    const delta = e.deltaY;
    let zoom = canvas.getZoom() || 1;
    zoom *= 0.9988 ** delta;
    zoom = Math.max(0.5, Math.min(5.0, zoom));

    canvas.zoomToPoint(new fabric.Point(e.offsetX, e.offsetY), zoom);
    canvas.requestRenderAll();
    updateBoardZoomBadge();

    if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
      debouncedPushLiveSync();
    }
  });

  // Désactiver le menu contextuel sur le canvas et intercepter le clic droit/molette en phase capture avant le pinceau Fabric
  const wrapper = document.getElementById('canvas-wrapper');
  if (wrapper) {
    wrapper.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });
    wrapper.addEventListener('mousedown', (e) => {
      if (e.button === 1 || e.button === 2 || e.altKey || window.isSpacePanKeyHeld || currentTool === 'pan') {
        canvas.isDrawingMode = false;
      }
    }, true);
  }

  // Maintenir Espace + Glisser pour déplacer la vue sans quitter le stylo + Navigation Clavier Diapositives (◀ / ▶ / PageUp / PageDown)
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const isInput = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
    const activeObj = canvas.getActiveObject();
    const isEditingText = activeObj && activeObj.isEditing;
    if (isInput || isEditingText) return;

    if (e.code === 'Space' && !window.isSpacePanKeyHeld) {
      window.isSpacePanKeyHeld = true;
      canvas.isDrawingMode = false;
      canvas.defaultCursor = 'grab';
      return;
    }

    const anyOverlayOpen = document.querySelector('.overlay.show');
    if (!anyOverlayOpen && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (e.key === 'PageDown' || (e.key === 'ArrowRight' && !activeObj)) {
        e.preventDefault();
        nextPage();
      } else if (e.key === 'PageUp' || (e.key === 'ArrowLeft' && !activeObj)) {
        e.preventDefault();
        prevPage();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && window.isSpacePanKeyHeld) {
      window.isSpacePanKeyHeld = false;
      isBoardPanning = false;
      setTool(currentTool);
    }
  });
}

/* ══════════════════════════════════════════════════════════
   8. MOTEUR DE TRANSITIONS POWERPOINT & ANIMATIONS ÉTAPE PAR ÉTAPE
   ══════════════════════════════════════════════════════════ */
window.boardGlobalTransitionMode = 'auto';
let activeTransitionCleanupTimer = null;

function capturePreTransitionSnapshot() {
  const transCanvas = document.getElementById('slideTransitionCanvas');
  if (!transCanvas || !canvas || !canvas.lowerCanvasEl) return false;
  if (window.boardGlobalTransitionMode === 'none') {
    transCanvas.style.display = 'none';
    return false;
  }
  try {
    const src = canvas.lowerCanvasEl;
    transCanvas.width = src.width;
    transCanvas.height = src.height;
    const tCtx = transCanvas.getContext('2d');
    tCtx.clearRect(0, 0, transCanvas.width, transCanvas.height);
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    tCtx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
    tCtx.fillRect(0, 0, transCanvas.width, transCanvas.height);
    tCtx.drawImage(src, 0, 0);
    if (canvas.upperCanvasEl) {
      tCtx.drawImage(canvas.upperCanvasEl, 0, 0);
    }
    transCanvas.getAnimations().forEach(a => a.cancel());
    transCanvas.style.display = 'block';
    transCanvas.style.opacity = '1';
    transCanvas.style.transform = 'none';
    transCanvas.style.clipPath = 'none';
    return true;
  } catch (err) {
    transCanvas.style.display = 'none';
    return false;
  }
}

function playSlideTransitionAnimation(slideTransitionSpec, direction = 'next', isInSlideStep = false) {
  const transCanvas = document.getElementById('slideTransitionCanvas');
  const canvasContainer = document.querySelector('#canvas-wrapper .canvas-container');
  if (!transCanvas) return;

  if (window.boardGlobalTransitionMode === 'none') {
    transCanvas.style.display = 'none';
    return;
  }

  if (activeTransitionCleanupTimer) {
    clearTimeout(activeTransitionCleanupTimer);
    activeTransitionCleanupTimer = null;
  }

  let type = 'fade';
  let dir = 'l';
  let duration = isInSlideStep ? 330 : 480;

  if (isInSlideStep) {
    if (slideTransitionSpec && slideTransitionSpec.type) {
      type = slideTransitionSpec.type;
      dir = slideTransitionSpec.dir || 'r';
      duration = slideTransitionSpec.duration || 330;
    } else {
      type = 'fade';
      duration = 320;
    }
  } else {
    if (window.boardGlobalTransitionMode && window.boardGlobalTransitionMode !== 'auto') {
      type = window.boardGlobalTransitionMode;
      dir = direction === 'prev' ? 'r' : 'l';
      duration = 480;
    } else if (slideTransitionSpec && slideTransitionSpec.type) {
      type = slideTransitionSpec.type;
      dir = slideTransitionSpec.dir || 'l';
      duration = slideTransitionSpec.duration || 480;
    } else {
      type = 'push';
      dir = direction === 'prev' ? 'r' : 'l';
      duration = 460;
    }
  }

  const isPrev = direction === 'prev';
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  try {
    transCanvas.getAnimations().forEach(a => a.cancel());
    if (canvasContainer) canvasContainer.getAnimations().forEach(a => a.cancel());

    let oldKeyframes = [{ opacity: 1 }, { opacity: 0 }];
    let newKeyframes = null;

    if (type === 'push') {
      let effDir = dir;
      if (isPrev) {
        if (effDir === 'l') effDir = 'r';
        else if (effDir === 'r') effDir = 'l';
        else if (effDir === 'u') effDir = 'd';
        else if (effDir === 'd') effDir = 'u';
      }
      if (effDir === 'r') {
        oldKeyframes = [{ transform: 'translateX(0%)' }, { transform: 'translateX(100%)' }];
        newKeyframes = [{ transform: 'translateX(-100%)' }, { transform: 'translateX(0%)' }];
      } else if (effDir === 'u') {
        oldKeyframes = [{ transform: 'translateY(0%)' }, { transform: 'translateY(-100%)' }];
        newKeyframes = [{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }];
      } else if (effDir === 'd') {
        oldKeyframes = [{ transform: 'translateY(0%)' }, { transform: 'translateY(100%)' }];
        newKeyframes = [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0%)' }];
      } else {
        oldKeyframes = [{ transform: 'translateX(0%)' }, { transform: 'translateX(-100%)' }];
        newKeyframes = [{ transform: 'translateX(100%)' }, { transform: 'translateX(0%)' }];
      }
    } else if (type === 'wipe') {
      if (isPrev) {
        oldKeyframes = [
          { clipPath: 'inset(0 0% 0 0%)' },
          { clipPath: 'inset(0 0% 0 100%)' }
        ];
      } else {
        oldKeyframes = [
          { clipPath: 'inset(0 0% 0 0%)' },
          { clipPath: 'inset(0 100% 0 0%)' }
        ];
      }
    } else if (type === 'split') {
      oldKeyframes = [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.04)' }
      ];
      newKeyframes = [
        { clipPath: 'inset(0 48% 0 48%)', opacity: 0.4 },
        { clipPath: 'inset(0 0% 0 0%)', opacity: 1 }
      ];
    } else if (type === 'cover' || type === 'pull') {
      const slideOutX = isPrev ? '100%' : '-100%';
      oldKeyframes = [
        { transform: 'translateX(0%)', opacity: 1 },
        { transform: `translateX(${slideOutX})`, opacity: 0.35 }
      ];
      newKeyframes = [
        { transform: 'scale(0.94)', opacity: 0.5 },
        { transform: 'scale(1)', opacity: 1 }
      ];
    } else if (type === 'zoom') {
      oldKeyframes = [
        { transform: 'scale(1)', opacity: 1 },
        { transform: isPrev ? 'scale(0.84)' : 'scale(1.18)', opacity: 0 }
      ];
      newKeyframes = [
        { transform: isPrev ? 'scale(1.14)' : 'scale(0.88)', opacity: 0.15 },
        { transform: 'scale(1)', opacity: 1 }
      ];
    } else if (type === 'flip') {
      const rotOut = isPrev ? '78deg' : '-78deg';
      const rotIn = isPrev ? '-78deg' : '78deg';
      oldKeyframes = [
        { transform: 'perspective(1400px) rotateY(0deg)', opacity: 1 },
        { transform: `perspective(1400px) rotateY(${rotOut})`, opacity: 0 }
      ];
      newKeyframes = [
        { transform: `perspective(1400px) rotateY(${rotIn})`, opacity: 0.1 },
        { transform: 'perspective(1400px) rotateY(0deg)', opacity: 1 }
      ];
    } else if (type === 'wheel') {
      oldKeyframes = [
        { clipPath: 'circle(100% at 50% 50%)', opacity: 1 },
        { clipPath: 'circle(0% at 50% 50%)', opacity: 0 }
      ];
    } else {
      // fade (Fondu par défaut)
      oldKeyframes = [{ opacity: 1 }, { opacity: 0 }];
    }

    const oldAnim = transCanvas.animate(oldKeyframes, { duration, easing, fill: 'forwards' });
    if (newKeyframes && canvasContainer && !isInSlideStep) {
      canvasContainer.animate(newKeyframes, { duration, easing });
    }

    const cleanup = () => {
      transCanvas.style.display = 'none';
      transCanvas.style.opacity = '1';
      transCanvas.style.transform = 'none';
      transCanvas.style.clipPath = 'none';
    };

    oldAnim.onfinish = cleanup;
    activeTransitionCleanupTimer = setTimeout(cleanup, duration + 60);
  } catch (err) {
    transCanvas.style.display = 'none';
  }
}

function stepSlideAnimation(delta) {
  const curPage = pages[currentPageIdx];
  if (!curPage || !Array.isArray(curPage.animFrames) || curPage.animFrames.length <= 1) return false;

  const curStep = curPage.animStepIdx || 0;
  const nextStep = Math.max(0, Math.min(curPage.animFrames.length - 1, curStep + delta));
  if (nextStep === curStep) return false;

  const hasSnapshot = capturePreTransitionSnapshot();
  curPage.animStepIdx = nextStep;
  const targetSrc = curPage.animFrames[nextStep];
  const stepEffect = (Array.isArray(curPage.animEffects) && curPage.animEffects[nextStep])
    ? curPage.animEffects[nextStep]
    : { type: 'fade', duration: 320 };

  if (canvas.backgroundImage) {
    const bgImg = canvas.backgroundImage;
    const prevProps = {
      scaleX: bgImg.scaleX,
      scaleY: bgImg.scaleY,
      left: bgImg.left,
      top: bgImg.top,
      originX: bgImg.originX || 'center',
      originY: bgImg.originY || 'center'
    };
    processing = true;
    bgImg.setSrc(targetSrc, () => {
      bgImg.set({
        ...prevProps,
        objectCaching: false
      });
      canvas.renderAll();
      processing = false;
      updateSlideBadge();
      saveState();
      saveCurrentPageState();
      if (hasSnapshot) {
        playSlideTransitionAnimation(stepEffect, delta > 0 ? 'next' : 'prev', true);
      }
      if (typeof isLiveSyncActive !== 'undefined' && isLiveSyncActive && typeof debouncedPushLiveSync === 'function') {
        debouncedPushLiveSync(true);
      }
    });
    return true;
  }
  return false;
}

function toggleCurrentSlideFullReveal() {
  const curPage = pages[currentPageIdx];
  if (!curPage || !Array.isArray(curPage.animFrames) || curPage.animFrames.length <= 1) return;

  const lastIdx = curPage.animFrames.length - 1;
  const curStep = curPage.animStepIdx || 0;
  const targetStep = (curStep < lastIdx) ? lastIdx : 0;
  const delta = targetStep - curStep;
  stepSlideAnimation(delta);

  if (targetStep === lastIdx) {
    showToast(`⚡ تم إظهار كامل عناصر الشريحة (${lastIdx + 1}/${lastIdx + 1})`);
  } else {
    showToast(`⚡ تم إعادة الشريحة للخطوة الأولى (1/${lastIdx + 1}) — اضغط ▶ للعرض التدريجي`);
  }
}

function cycleSlideTransitionMode() {
  const modes = [
    { id: 'auto',  label: '✨ تلقائي: انتقالات ملف PowerPoint الأصلية' },
    { id: 'push',  label: '➡️ دفع متتالي (Push)' },
    { id: 'fade',  label: '🌫️ تلاشي ناعم (Fade)' },
    { id: 'wipe',  label: '🖌️ مسح تدريجي (Wipe)' },
    { id: 'zoom',  label: '🔍 تقريب سينمائي (Zoom)' },
    { id: 'flip',  label: '🧊 دوران ثلاثي الأبعاد (3D Flip)' },
    { id: 'split', label: '↔️ انقسام مركزي (Split)' },
    { id: 'wheel', label: '⭕ توسع دائري (Iris)' },
    { id: 'none',  label: '⏹️ بدون مؤثر انتقال (فوري)' }
  ];

  const curIdx = modes.findIndex(m => m.id === window.boardGlobalTransitionMode);
  const nextMode = modes[(curIdx + 1) % modes.length];
  window.boardGlobalTransitionMode = nextMode.id;

  const btn = document.getElementById('btnSlideTransitionMode');
  if (btn) {
    btn.classList.toggle('text-warning', nextMode.id !== 'none');
    btn.classList.toggle('text-muted', nextMode.id === 'none');
  }

  // Aperçu immédiat de la transition choisie
  if (nextMode.id !== 'none') {
    if (capturePreTransitionSnapshot()) {
      playSlideTransitionAnimation({ type: nextMode.id === 'auto' ? 'push' : nextMode.id, dir: 'l', duration: 480 }, 'next', false);
    }
  }

  showToast(`🎬 مؤثر الانتقال: ${nextMode.label}`);
}

/* ══════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', ()=>{
  renderFormulas();
  renderConstants();
  renderConverter();
  renderMyFormulas();
  renderSchemasGrid();
  updateSlideBadge();
  initLiveBridgeParams();
  initSpotlight();
  initLiveStudio();
  initLiveSyncEngine();
  initSlideDeckImporter();
  initBoardZoomAndPan();
  updateContextualToolbar();
  setTimeout(saveState, 600);
  if(typeof window !== 'undefined' && window.location && window.location.search && (window.location.search.includes('demo=1') || window.location.search.includes('demo=true'))){
    setTimeout(loadBacDemo, 450);
  }
});

