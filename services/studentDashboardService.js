const knex = require('../models/database');

/**
 * Récupère toutes les données nécessaires pour le Dashboard de l'Étudiant.
 * Utilise Knex et Promise.all pour exécuter les requêtes en parallèle de manière sécurisée.
 */
async function getStudentDashboardData(userId, userRole = null) {
    let subLevels;
    let subs = [];

    // Admin et Enseignants ont accès complet à tous les niveaux pour supervision et tests
    if (userRole === 'admin' || userRole === 'teacher') {
        subs = [{ level: '1' }, { level: '2' }, { level: '3' }];
        subLevels = ['1', '2', '3'];
    } else {
        // 1. Récupérer les abonnements actifs de l'étudiant
        subs = await knex('subscriptions')
            .where('user_id', userId)
            .andWhere(function() {
                this.where('expires_at', '>', knex.fn.now()).orWhereNull('expires_at');
            });

        const expandedSubLevels = new Set();
        subs.forEach(s => {
            const lvl = String(s.level || '').trim();
            expandedSubLevels.add(lvl);
            if (lvl === '1' || lvl.toUpperCase() === '1AS') {
                ['1', '1AS', '1as', '1-AS', '1AS-S'].forEach(v => expandedSubLevels.add(v));
            } else if (lvl === '2' || lvl.toUpperCase() === '2AS') {
                ['2', '2AS', '2as', '2-AS', '2AS-S', '2AS-M'].forEach(v => expandedSubLevels.add(v));
            } else if (lvl === '3' || lvl.toUpperCase() === '3AS' || lvl.toUpperCase() === 'BAC') {
                ['3', '3AS', '3as', 'BAC', 'bac', '3-AS', '3AS-S', '3AS-M'].forEach(v => expandedSubLevels.add(v));
            } else if (lvl.toLowerCase() === 'live') {
                ['live', 'LIVE', 'zoom', 'ZOOM'].forEach(v => expandedSubLevels.add(v));
            }
        });
        subLevels = Array.from(expandedSubLevels);
    }
    
    // Si l'étudiant n'a aucun abonnement actif, on retourne des valeurs vides
    if (subLevels.length === 0) {
        return {
            totalCourses: 0,
            activeSubsCount: 0,
            totalLessons: 0,
            completedLessons: 0,
            announcements: [],
            lives: [],
            activeSubs: [],
            studyPlans: []
        };
    }

    // 2. Lancer les autres requêtes en parallèle basées sur les niveaux de ses abonnements
    const [courses, totalLessons, completedLessons, announcements, lives, studyPlans] = await Promise.all([
        knex('courses').orderBy('id', 'desc').catch(() => []),
        
        knex('lessons')
            .join('courses', 'lessons.course_id', 'courses.id')
            .whereIn('courses.level', subLevels)
            .count('* as count')
            .first()
            .catch(() => ({ count: 0 })),
            
        knex('lesson_progress')
            .join('lessons', 'lesson_progress.lesson_id', 'lessons.id')
            .join('courses', 'lessons.course_id', 'courses.id')
            .where('lesson_progress.user_id', userId)
            .whereIn('courses.level', subLevels)
            .countDistinct('lesson_progress.lesson_id as count')
            .first()
            .catch(() => ({ count: 0 })),
            
        knex('announcements')
            .where(function() {
                this.whereNull('level').orWhereIn('level', subLevels);
            })
            .orderBy('created_at', 'desc')
            .limit(5)
            .catch(() => []),
            
        knex('live_classes')
            .whereIn('level', subLevels)
            .andWhere('is_active', 1)
            .orderBy('scheduled_at', 'asc')
            .catch(() => []),

        knex('student_study_plans')
            .where('user_id', userId)
            .orderBy('day_of_week', 'asc')
            .orderBy('id', 'asc')
            .catch(() => [])
    ]);

    return {
        totalCourses: courses.length,
        activeSubsCount: subs.length,
        totalLessons: totalLessons ? (totalLessons.count || 0) : 0,
        completedLessons: completedLessons ? (completedLessons.count || 0) : 0,
        announcements: announcements || [],
        lives: lives || [],
        activeSubs: subs || [],
        studyPlans: studyPlans || []
    };
}

module.exports = {
    getStudentDashboardData
};
