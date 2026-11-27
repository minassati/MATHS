/**
 * services/featureToggleService.js
 * 
 * Gestion centralisée des fonctionnalités activables/désactivables (Feature Toggles)
 * Permet à l'administration d'activer ou de désactiver des modules (GeoGebra, IA, Flashcards...)
 * avec répercussion instantanée sur l'espace élève.
 */

const db = require('../models/db');

const FEATURE_DEFINITIONS = [
    {
        key: 'feature_geogebra',
        name: 'مختبر جيوجبرا التفاعلي (GeoGebra Lab)',
        shortName: 'مختبر جيوجبرا',
        description: 'المختبر الهندسي والبياني التفاعلي لدراسة الدوال والمنحنيات والمماسات',
        icon: 'bi-compass',
        badgeColor: '#0ea5e9',
        badgeBg: 'rgba(14, 165, 233, 0.12)',
        category: 'pedagogy',
        defaultEnabled: true
    },
    {
        key: 'feature_ai_companion',
        name: 'المساعد الذكي للرياضيات (AI Companion)',
        shortName: 'المساعد الذكي',
        description: 'روبوت الذكاء الاصطناعي للتدريب والإجابة على استفسارات الطلاب المعمقة',
        icon: 'bi-robot',
        badgeColor: '#6366f1',
        badgeBg: 'rgba(99, 102, 241, 0.12)',
        category: 'ai',
        defaultEnabled: true
    },
    {
        key: 'feature_guided_exercises',
        name: 'تمارين بتلميحات تدريجية (Guided Exercises)',
        shortName: 'التمارين الموجهة',
        description: 'نظام التمارين الموجهة بأدلة تفكير خطوة بخطوة وفق مستويات الصعوبة',
        icon: 'bi-lightbulb-fill',
        badgeColor: '#f59e0b',
        badgeBg: 'rgba(245, 158, 11, 0.12)',
        category: 'pedagogy',
        defaultEnabled: true
    },
    {
        key: 'feature_methodology',
        name: 'منهجية صياغة البرهان وفخاخ البكالوريا',
        shortName: 'منهجية البكالوريا',
        description: 'الدليل المنهجي للمقارنة بين الصياغات المقبولة والمرفوضة رسمياً',
        icon: 'bi-patch-check-fill',
        badgeColor: '#10b981',
        badgeBg: 'rgba(16, 185, 129, 0.12)',
        category: 'pedagogy',
        defaultEnabled: true
    },
    {
        key: 'feature_competencies',
        name: 'شجرة الكفاءات والتشخيص الذاتي',
        shortName: 'شجرة الكفاءات',
        description: 'رادار تقييم مستوى الجاهزية والتمكن من مفاهيم المنهاج الوزاري',
        icon: 'bi-diagram-3-fill',
        badgeColor: '#a855f7',
        badgeBg: 'rgba(168, 85, 247, 0.12)',
        category: 'pedagogy',
        defaultEnabled: true
    },
    {
        key: 'feature_flashcards',
        name: 'البطاقات التعليمية التفاعلية (Flashcards)',
        shortName: 'البطاقات التعليمية',
        description: 'تقنية التكرار المتباعد لترسيخ القوانين والتعاريف الرياضية في الذاكرة',
        icon: 'bi-stack',
        badgeColor: '#3b82f6',
        badgeBg: 'rgba(59, 130, 246, 0.12)',
        category: 'study',
        defaultEnabled: true
    },
    {
        key: 'feature_leaderboard',
        name: 'لوحة المتصدرين والتنافس (Leaderboard)',
        shortName: 'لوحة المتصدرين',
        description: 'نظام التنافس وتحفيز الطلاب عبر نقاط XP والشارات التقديرية',
        icon: 'bi-trophy-fill',
        badgeColor: '#eab308',
        badgeBg: 'rgba(234, 179, 8, 0.12)',
        category: 'gamification',
        defaultEnabled: true
    }
];

let cachedFeatures = null;
let lastCacheTimestamp = 0;
const CACHE_TTL_MS = 5000; // 5 secondes pour une réactivité instantanée

function getFeaturesState(callback) {
    const now = Date.now();
    if (cachedFeatures && (now - lastCacheTimestamp < CACHE_TTL_MS)) {
        return callback(null, cachedFeatures);
    }

    db.all("SELECT `key`, value FROM settings WHERE `key` LIKE 'feature_%'", [], (err, rows) => {
        const state = {};
        
        // Initialiser avec les valeurs par défaut
        FEATURE_DEFINITIONS.forEach(f => {
            state[f.key] = f.defaultEnabled;
        });

        if (!err && rows) {
            rows.forEach(r => {
                if (r.key in state) {
                    state[r.key] = (r.value !== '0' && r.value !== 'false');
                }
            });
        }

        cachedFeatures = state;
        lastCacheTimestamp = now;
        callback(null, state);
    });
}

function setFeatureState(key, enabled, callback) {
    cachedFeatures = null; // Invalider le cache immédiatement
    const strVal = enabled ? '1' : '0';
    db.run("REPLACE INTO settings (`key`, value) VALUES (?, ?)", [key, strVal], (err) => {
        if (callback) callback(err);
    });
}

function getFeatureDefinitions() {
    return FEATURE_DEFINITIONS;
}

// Middleware pour attacher l'état des fonctionnalités à res.locals
function attachFeatureFlags(req, res, next) {
    getFeaturesState((err, features) => {
        res.locals.features = features || {};
        next();
    });
}

// Middleware de garde pour protéger l'accès à une fonctionnalité désactivée
function requireFeature(featureKey, fallbackName) {
    return (req, res, next) => {
        // Les admins et enseignants peuvent toujours accéder et tester
        if (req.session && (req.session.role === 'admin' || req.session.role === 'teacher')) {
            return next();
        }

        getFeaturesState((err, features) => {
            const isEnabled = features && features[featureKey] !== false;
            if (!isEnabled) {
                const def = FEATURE_DEFINITIONS.find(f => f.key === featureKey);
                const name = def ? def.shortName : (fallbackName || 'هذه الميزة');
                return res.redirect(`/student?disabled_feature=${encodeURIComponent(name)}`);
            }
            next();
        });
    };
}

module.exports = {
    FEATURE_DEFINITIONS,
    getFeaturesState,
    setFeatureState,
    getFeatureDefinitions,
    attachFeatureFlags,
    requireFeature
};
