const knex = require('../models/database');
const bcrypt = require('bcryptjs');

/**
 * Récupère tous les étudiants, leurs abonnements actifs, groupes et le compte de paiements en attente.
 */
async function getStudentsWithSubscriptions() {
    const now = new Date();
    const [students, subs, groups, pendingCountResult] = await Promise.all([
        knex('users').where({ role: 'student' }).orderBy('id', 'desc'),
        knex('subscriptions')
            .where(builder => {
                builder.whereNull('status')
                       .orWhere('status', '!=', 'cancelled');
            })
            .orderBy('created_at', 'desc'),
        knex('student_groups').orderBy([
            { column: 'level', order: 'asc' },
            { column: 'name', order: 'asc' }
        ]),
        knex('payment_proofs').where({ status: 'pending' }).count('* as count').first()
    ]);

    const pendingPaymentsCount = pendingCountResult ? (pendingCountResult.count || 0) : 0;

    const studentsWithSubs = students.map(student => {
        student.subs = subs.filter(s => String(s.user_id) === String(student.id));
        return student;
    });

    return { 
        students: studentsWithSubs, 
        pendingPaymentsCount, 
        studentGroups: groups 
    };
}

/**
 * Active ou désactive un abonnement pour un étudiant
 */
async function toggleSubscription(userId, level, action) {
    const cleanLevel = String(level).replace(/[^0-9]/g, '');
    const targetLevel = cleanLevel || String(level);
    const now = new Date();

    if (action === 'add') {
        const plan = await knex('plans').where({ level: targetLevel }).first();
        const days = plan && plan.duration_days ? plan.duration_days : 365;
        
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);

        // Si on active un niveau scolaire académique ('1', '2', '3'),
        // un lycéen ne peut appartenir qu'à un seul niveau scolaire à la fois.
        // On remplace / désactive donc les autres niveaux scolaires pour cet élève.
        const academicLevels = ['1', '2', '3', '1AS', '2AS', '3AS'];
        if (['1', '2', '3'].includes(targetLevel)) {
            const otherAcademicLevels = academicLevels.filter(l => !l.startsWith(targetLevel));
            await knex('subscriptions')
                .where({ user_id: userId })
                .whereIn('level', otherAcademicLevels)
                .delete();
        }

        // Upsert sécurisé basé sur l'étudiant et le niveau ciblé (gestion rétrocompatible '1' et '1AS')
        const existing = await knex('subscriptions')
            .where({ user_id: userId })
            .where(builder => {
                builder.where('level', targetLevel).orWhere('level', `${targetLevel}AS`);
            })
            .first();
        
        if (existing) {
            await knex('subscriptions')
                .where({ user_id: userId, level: existing.level })
                .update({
                    level: targetLevel,
                    created_at: now,
                    expires_at: expiresAt,
                    status: 'active',
                    frozen_at: null
                });
        } else {
            await knex('subscriptions').insert({
                user_id: userId,
                level: targetLevel,
                created_at: now,
                expires_at: expiresAt,
                tier: 'gold',
                status: 'active'
            });
        }

        // Synchroniser users.level
        await knex('users').where({ id: userId }).update({ level: targetLevel });

        const activeSubs = await knex('subscriptions')
            .where({ user_id: userId })
            .where(builder => {
                builder.where('status', 'active').orWhereNull('status');
            })
            .where(builder => {
                builder.whereNull('expires_at').orWhere('expires_at', '>', now);
            });

        const activeLevels = Array.from(new Set(activeSubs.map(s => String(s.level).replace(/[^0-9]/g, '')))).filter(Boolean);
        
        return { 
            success: true, 
            userId: userId,
            level: targetLevel,
            action: 'add',
            activeLevels: activeLevels,
            expires_at: expiresAt.toISOString(),
            message: `تم تفعيل ${targetLevel === '3' ? 'البكالوريا (3AS)' : (targetLevel === '2' ? 'الثانية ثانوي (2AS)' : 'الأولى ثانوي (1AS)')} بنجاح`
        };

    } else if (action === 'remove') {
        // Supprimer toutes les déclinaisons du niveau ciblé ('1' et '1AS')
        await knex('subscriptions')
            .where({ user_id: userId })
            .where(builder => {
                builder.where('level', targetLevel).orWhere('level', `${targetLevel}AS`);
            })
            .delete();

        // Synchroniser users.level selon les niveaux ACTIFS restants
        const remaining = await knex('subscriptions')
            .where({ user_id: userId })
            .where(builder => {
                builder.where('status', 'active').orWhereNull('status');
            })
            .where(builder => {
                builder.whereNull('expires_at').orWhere('expires_at', '>', now);
            });

        const remainingLevels = Array.from(new Set(remaining.map(s => String(s.level).replace(/[^0-9]/g, '')))).filter(Boolean);
        const updatedLevel = remainingLevels.length > 1 ? 'all' : (remainingLevels.length === 1 ? remainingLevels[0] : null);
        await knex('users').where({ id: userId }).update({ level: updatedLevel });

        return { 
            success: true, 
            userId: userId,
            level: targetLevel,
            action: 'remove',
            activeLevels: remainingLevels,
            message: `تم إلغاء تفعيل الاشتراك بنجاح`
        };
    }
    
    throw new Error("Action invalide");
}

/**
 * Ajoute un étudiant manuellement
 */
async function addStudent({ first_name, last_name, email, password, group_id }) {
    const name = `${first_name ? first_name.trim() : ''} ${last_name ? last_name.trim() : ''}`.trim();
    const gId = group_id && group_id.trim() !== '' ? group_id : null;
    
    const hashedPassword = await bcrypt.hash(password, 10);

    await knex('users').insert({
        name: name,
        email: email,
        password: hashedPassword,
        role: 'student',
        group_id: gId
    });
    
    return true;
}

module.exports = {
    getStudentsWithSubscriptions,
    toggleSubscription,
    addStudent
};
