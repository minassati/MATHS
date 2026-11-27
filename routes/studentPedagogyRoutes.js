/**
 * routes/studentPedagogyRoutes.js
 * 
 * Routes dédiées à l'excellence pédagogique, la méthodologie du Bac,
 * les exercices guidés par étapes, le laboratoire GeoGebra et l'arbre des compétences.
 */

const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isStudent } = require('../middlewares/auth');
const {
    methodologyRules,
    guidedExercises,
    competenciesTree
} = require('../services/pedagogyDataService');
const { pedagogyAjaxLimiter } = require('../middlewares/apiRateLimit');

router.use(isStudent);

// Middleware pour charger l'utilisateur élève dans res.locals si nécessaire
router.use((req, res, next) => {
    if (res.locals.studentUser) return next();
    db.get('SELECT * FROM users WHERE id = ?', [req.session.userId], (err, user) => {
        if (user) res.locals.studentUser = user;
        next();
    });
});

const { attachSubscriptionStatus, requireActiveSubscription } = require('../middlewares/membership');
const { attachFeatureFlags, requireFeature } = require('../services/featureToggleService');
router.use(attachSubscriptionStatus);
router.use(requireActiveSubscription);
router.use(attachFeatureFlags);

// 1. Page Méthodologie et Pièges du Bac (منهجية صياغة البرهان وفخاخ البكالوريا)
router.get('/methodology', requireFeature('feature_methodology', 'منهجية صياغة البرهان'), (req, res) => {
    res.render('student/methodology', {
        title: 'منهجية صياغة البرهان وفخاخ البكالوريا',
        rules: methodologyRules,
        studentUser: res.locals.studentUser || req.session.user || {}
    });
});

// 2. Page Exercices Guidés par Étapes (التمارين الموجهة مع التلميحات التدريجية)
router.get('/guided-exercises', requireFeature('feature_guided_exercises', 'التمارين الموجهة ذات التلميحات التدريجية'), (req, res) => {
    const user = res.locals.studentUser || req.session.user || {};
    let rawLevel = user.level ? String(user.level) : null;
    if (!rawLevel && res.locals.activeSubscriptions && res.locals.activeSubscriptions.length > 0) {
        const foundSub = res.locals.activeSubscriptions.find(s => ['1', '2', '3'].includes(String(s.level)));
        if (foundSub) rawLevel = String(foundSub.level);
    }
    if (!rawLevel) rawLevel = '3';

    const userRole = user.role || '';
    const isPrivileged = userRole === 'admin' || userRole === 'teacher' || rawLevel === 'all';

    // Un élève régulier ne voit strictement que les exercices de son niveau officiel
    let filterLevel;
    if (isPrivileged) {
        filterLevel = req.query.level || (['1', '2', '3'].includes(rawLevel) ? rawLevel : '3');
    } else {
        filterLevel = ['1', '2', '3'].includes(rawLevel) ? rawLevel : '3';
    }

    const filterTheme = req.query.theme || 'all';
    const userId = req.session.userId;

    db.all('SELECT exercise_id, status, hints_used FROM guided_exercise_progress WHERE user_id = ?', [userId], (err, progressRows) => {
        const progressMap = {};
        if (progressRows) {
            progressRows.forEach(r => { progressMap[r.exercise_id] = r; });
        }

        const filtered = guidedExercises.filter(ex => {
            const matchLevel = (ex.level === filterLevel);
            const matchTheme = (filterTheme === 'all' || ex.theme.includes(filterTheme));
            return matchLevel && matchTheme;
        });

        res.render('student/guided_exercises', {
            title: 'التمارين الموجهة والتلميحات التدريجية',
            exercises: filtered,
            allExercises: guidedExercises,
            progressMap: progressMap,
            currentLevel: filterLevel,
            currentTheme: filterTheme,
            isPrivileged: isPrivileged,
            studentUser: user
        });
    });
});

// Action AJAX : Enregistrer la validation d'un exercice guidé
router.post('/guided-exercises/toggle', pedagogyAjaxLimiter, (req, res) => {
    const userId = req.session.userId;
    const { exercise_id, status, hints_used } = req.body;

    // [SEC] Sanitize exercise_id : alphanumériques, tirets et underscores uniquement
    const cleanExerciseId = exercise_id ? String(exercise_id).replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 50) : '';
    if (!cleanExerciseId) return res.status(400).json({ success: false, error: 'معرّف التمرين غير صالح' });

    // [SEC] Whitelist des statuts autorisés
    const VALID_STATUSES = ['completed', 'in_progress', 'skipped'];
    const cleanStatus = VALID_STATUSES.includes(status) ? status : 'completed';

    // [SEC] Limiter hints_used à une plage raisonnable
    const cleanHints = Math.max(0, Math.min(20, parseInt(hints_used, 10) || 0));

    db.run(
        `REPLACE INTO guided_exercise_progress (user_id, exercise_id, status, hints_used) VALUES (?, ?, ?, ?)`,
        [userId, cleanExerciseId, cleanStatus, cleanHints],
        (err) => {
            if (err) {
                console.error('Error saving guided exercise progress:', err);
                return res.status(500).json({ success: false, error: 'حدث خطأ أثناء حفظ التقدم' });
            }
            res.json({ success: true });
        }
    );
});

// 3. Laboratoire Graphique et Géométrique Interactif GeoGebra (مختبر جيوجبرا)
router.get('/geogebra-lab', requireFeature('feature_geogebra', 'مختبر جيوجبرا التفاعلي'), (req, res) => {
    const mode = req.query.mode || 'tangent';
    res.render('student/geogebra_lab', {
        title: 'مختبر الرياضيات التفاعلي (GeoGebra Lab)',
        currentMode: mode,
        studentUser: res.locals.studentUser || req.session.user || {}
    });
});

// 3.1 Manuel d'utilisation de GeoGebra en arabe (دليل استخدام جيوجبرا الشامل)
router.get('/geogebra-manual', requireFeature('feature_geogebra', 'دليل ومختبر جيوجبرا التفاعلي'), (req, res) => {
    res.render('student/geogebra_manual', {
        title: 'دليل استخدام جيوجبرا الشامل 📐',
        studentUser: res.locals.studentUser || req.session.user || {}
    });
});

// 4. Arbre des Compétences Mathématiques et Auto-Diagnostic (شجرة الكفاءات الرياضية)
router.get('/competencies', requireFeature('feature_competencies', 'شجرة الكفاءات الرياضية والتشخيص'), (req, res) => {
    const user = res.locals.studentUser || req.session.user || {};
    let rawLevel = user.level ? String(user.level) : null;
    if (!rawLevel && res.locals.activeSubscriptions && res.locals.activeSubscriptions.length > 0) {
        const foundSub = res.locals.activeSubscriptions.find(s => ['1', '2', '3'].includes(String(s.level)));
        if (foundSub) rawLevel = String(foundSub.level);
    }
    if (!rawLevel) rawLevel = '3';

    const userRole = user.role || '';
    const isPrivileged = userRole === 'admin' || userRole === 'teacher' || rawLevel === 'all';

    let filterLevel;
    if (isPrivileged) {
        filterLevel = req.query.level || (['1', '2', '3'].includes(rawLevel) ? rawLevel : '3');
    } else {
        filterLevel = ['1', '2', '3'].includes(rawLevel) ? rawLevel : '3';
    }

    const userId = req.session.userId;
    db.all('SELECT competency_key, status FROM student_competencies WHERE user_id = ? AND level = ?', [userId, filterLevel], (err, compRows) => {
        const userStatusMap = {};
        if (compRows) {
            compRows.forEach(r => { userStatusMap[r.competency_key] = r.status; });
        }

        const competencies = competenciesTree[filterLevel] || competenciesTree['3'];

        // Calcul des métriques de maîtrise
        let masteredCount = 0;
        let inProgressCount = 0;
        let notMasteredCount = 0;

        competencies.forEach(c => {
            const st = userStatusMap[c.key] || 'in_progress';
            if (st === 'mastered') masteredCount++;
            else if (st === 'not_mastered') notMasteredCount++;
            else inProgressCount++;
        });

        const total = competencies.length || 1;
        const masteryPercentage = Math.round((masteredCount / total) * 100);

        res.render('student/competencies', {
            title: 'شجرة الكفاءات الرياضية والتشخيص الذاتي',
            competencies: competencies,
            userStatusMap: userStatusMap,
            currentLevel: filterLevel,
            masteredCount: masteredCount,
            inProgressCount: inProgressCount,
            notMasteredCount: notMasteredCount,
            masteryPercentage: masteryPercentage,
            isPrivileged: isPrivileged,
            studentUser: user
        });
    });
});

// Action AJAX : Mettre à jour l'auto-évaluation d'une compétence
router.post('/competencies/update', pedagogyAjaxLimiter, (req, res) => {
    const userId = req.session.userId;
    const { competency_key, level, status } = req.body;

    // [SEC] Validation des champs requis
    if (!competency_key || !level || !status) {
        return res.status(400).json({ success: false, error: 'Champs requis manquants' });
    }

    // [SEC] Whitelist stricte sur level et status — aucune valeur arbitraire acceptée
    const VALID_LEVELS = ['1', '2', '3'];
    const VALID_STATUSES = ['mastered', 'in_progress', 'not_mastered'];
    if (!VALID_LEVELS.includes(String(level))) {
        return res.status(400).json({ success: false, error: 'مستوى غير صالح' });
    }
    if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, error: 'حالة الكفاءة غير صالحة' });
    }

    // [SEC] Sanitize competency_key : alphanumériques, tirets et underscores uniquement
    const cleanKey = String(competency_key).replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 100);
    if (!cleanKey) {
        return res.status(400).json({ success: false, error: 'مفتاح الكفاءة غير صالح' });
    }

    db.run(
        `REPLACE INTO student_competencies (user_id, competency_key, level, status) VALUES (?, ?, ?, ?)`,
        [userId, cleanKey, String(level), status],
        (err) => {
            if (err) {
                console.error('Error updating competency:', err);
                return res.status(500).json({ success: false, error: 'حدث خطأ أثناء حفظ التقييم' });
            }
            res.json({ success: true, competency_key: cleanKey, status });
        }
    );
});

module.exports = router;
