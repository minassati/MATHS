const knex = require('../models/database');

/**
 * Récupère toutes les données nécessaires pour le Dashboard Administrateur.
 * Utilise Knex (Query Builder) et Promise.all pour exécuter les requêtes en parallèle.
 */
async function getDashboardData() {
    const [
        studentCount, subCount, courseCount, lessonCount, subDist, revenueData,
        pendingPayments, pendingTeacherPayments, recentComments,
        recentUsers, recentSubs
    ] = await Promise.all([
        // 1. Nombre total d'élèves
        knex('users').where('role', 'student').count('* as count').first(),
        
        // 2. Nombre total d'abonnements
        knex('subscriptions').count('* as count').first(),
        
        // 3. Nombre total de cours
        knex('courses').count('* as count').first(),

        // 4. Nombre total de leçons et vidéos
        knex('lessons').count('* as count').first(),
        
        // 5. Répartition des élèves par niveau
        knex('users').select('level').count('* as count').where('role', 'student').groupBy('level'),
        
        // 6. Revenu total estimé
        knex('subscriptions')
            .join('plans', 'subscriptions.level', 'plans.level')
            .sum('plans.price as total')
            .first(),
            
        // 6. Preuves de paiement en attente
        knex('payment_proofs')
            .join('users', 'payment_proofs.user_id', 'users.id')
            .select('payment_proofs.*', 'users.name as user_name')
            .where('payment_proofs.status', 'pending')
            .orderBy('payment_proofs.id', 'desc')
            .limit(5),
            
        // 7. Paiements enseignants en attente
        knex('teacher_payments')
            .join('teacher_users', 'teacher_payments.teacher_id', 'teacher_users.id')
            .leftJoin('teacher_plans', 'teacher_payments.plan_id', 'teacher_plans.id')
            .select(
                'teacher_payments.*', 
                'teacher_users.name as teacher_name', 
                'teacher_users.email as teacher_email', 
                'teacher_users.phone as teacher_phone', 
                'teacher_plans.title as plan_title'
            )
            .where('teacher_payments.status', 'pending')
            .orderBy('teacher_payments.id', 'desc')
            .limit(5),
            
        // 8. Commentaires récents
        knex('comments')
            .join('users', 'comments.user_id', 'users.id')
            .join('lessons', 'comments.lesson_id', 'lessons.id')
            .select(
                'comments.*', 
                'users.name as user_name', 
                'lessons.title as lesson_title', 
                'lessons.course_id'
            )
            .orderBy('comments.created_at', 'desc')
            .limit(5),
            
        // 9. Nouveaux élèves
        knex('users')
            .select('id', 'name', 'email', 'level', 'wilaya', 'phone')
            .where('role', 'student')
            .orderBy('id', 'desc')
            .limit(5),
            
        // 10. Abonnements récents
        knex('subscriptions')
            .join('users', 'subscriptions.user_id', 'users.id')
            .select('subscriptions.*', 'users.name as user_name', 'users.email as user_email')
            .orderBy('subscriptions.created_at', 'desc')
            .limit(5)
    ]);

    return {
        stats: {
            students: studentCount ? (studentCount.count || 0) : 0,
            subscriptions: subCount ? (subCount.count || 0) : 0,
            courses: courseCount ? (courseCount.count || 0) : 0,
            lessons: lessonCount ? (lessonCount.count || 0) : 0,
            revenue: revenueData ? (revenueData.total || 0) : 0
        },
        subDist: subDist || [],
        pendingPayments: pendingPayments || [],
        pendingTeacherPayments: pendingTeacherPayments || [],
        recentComments: recentComments || [],
        recentUsers: recentUsers || [],
        recentSubs: recentSubs || []
    };
}

/**
 * Récupère les données d'administration des enseignants en parallèle via Knex
 */
async function getTeachersAdminData() {
    const [
        tCount,
        subCount,
        docStats,
        revStats,
        payments,
        teachers,
        documents,
        plans,
        verifications
    ] = await Promise.all([
        knex('teacher_users').count('* as total_teachers').first(),
        knex('teacher_subscriptions').where('status', 'active').count('* as active_subscriptions').first(),
        knex('teacher_documents').select(
            knex.raw('COUNT(*) as total_documents'),
            knex.raw('COALESCE(SUM(download_count), 0) as total_downloads')
        ).first(),
        knex('teacher_payments').where('status', 'approved').sum('amount as total_revenue').first(),
        knex('teacher_payments')
            .join('teacher_users', 'teacher_payments.teacher_id', 'teacher_users.id')
            .leftJoin('teacher_plans', 'teacher_payments.plan_id', 'teacher_plans.id')
            .select(
                'teacher_payments.*',
                'teacher_users.name as teacher_name',
                'teacher_users.email as teacher_email',
                'teacher_users.phone as teacher_phone',
                'teacher_plans.title as plan_title'
            )
            .orderBy('teacher_payments.id', 'desc'),
        knex('teacher_users').select('*').orderBy('id', 'desc'),
        knex('teacher_documents').select('*').orderBy('id', 'desc'),
        knex('teacher_plans').select('*').orderBy('price', 'asc'),
        knex('teacher_users').where('is_verified', 0).select('*').orderBy('id', 'desc')
    ]);

    return {
        stats: {
            total_teachers: tCount ? tCount.total_teachers : 0,
            active_subscriptions: subCount ? subCount.active_subscriptions : 0,
            total_documents: docStats ? (docStats.total_documents || 0) : 0,
            total_downloads: docStats ? (docStats.total_downloads || 0) : 0,
            total_revenue: revStats ? (revStats.total_revenue || 0) : 0
        },
        payments: payments || [],
        teachers: teachers || [],
        documents: documents || [],
        plans: plans || [],
        verifications: verifications || []
    };
}

/**
 * Récupère les statistiques de notification en temps réel pour l'en-tête admin
 */
async function getAdminNotificationData() {
    const [
        pendingPaymentsCount,
        pendingTeacherPaymentsCount,
        totalStudents,
        totalTeachers,
        recentUsers,
        pendingProofs,
        pendingTeacherPayments,
        recentSubs,
        recentComments
    ] = await Promise.all([
        knex('payment_proofs').where('status', 'pending').count('* as count').first(),
        knex('teacher_payments').where('status', 'pending').count('* as count').first(),
        knex('users').where('role', 'student').count('* as count').first(),
        knex('teacher_users').count('* as count').first(),
        knex('users').select('id', 'name', 'email', 'level', 'wilaya', 'phone').where('role', 'student').orderBy('id', 'desc').limit(5),
        knex('payment_proofs').join('users', 'payment_proofs.user_id', 'users.id').select('payment_proofs.*', 'users.name as user_name', 'users.email as user_email').where('payment_proofs.status', 'pending').orderBy('payment_proofs.id', 'desc').limit(5),
        knex('teacher_payments').join('teacher_users', 'teacher_payments.teacher_id', 'teacher_users.id').leftJoin('teacher_plans', 'teacher_payments.plan_id', 'teacher_plans.id').select('teacher_payments.*', 'teacher_users.name as teacher_name', 'teacher_users.email as teacher_email', 'teacher_users.phone as teacher_phone', 'teacher_plans.title as plan_title').where('teacher_payments.status', 'pending').orderBy('teacher_payments.id', 'desc').limit(5),
        knex('subscriptions').join('users', 'subscriptions.user_id', 'users.id').select('subscriptions.*', 'users.name as user_name').orderBy('subscriptions.created_at', 'desc').limit(5),
        knex('comments').join('users', 'comments.user_id', 'users.id').join('lessons', 'comments.lesson_id', 'lessons.id').select('comments.*', 'users.name as user_name', 'lessons.title as lesson_title', 'lessons.course_id').whereNot('users.role', 'admin').orderBy('comments.created_at', 'desc').limit(5)
    ]);

    return {
        pendingPaymentsCount: pendingPaymentsCount ? pendingPaymentsCount.count : 0,
        pendingTeacherPaymentsCount: pendingTeacherPaymentsCount ? pendingTeacherPaymentsCount.count : 0,
        totalStudents: totalStudents ? totalStudents.count : 0,
        totalTeachers: totalTeachers ? totalTeachers.count : 0,
        pendingProofs: pendingProofs || [],
        pendingTeacherPayments: pendingTeacherPayments || [],
        recentUsers: recentUsers || [],
        recentSubs: recentSubs || [],
        recentComments: recentComments || []
    };
}

module.exports = {
    getDashboardData,
    getTeachersAdminData,
    getAdminNotificationData
};
