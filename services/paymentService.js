const knex = require('../models/database');
const fs = require('fs');
const path = require('path');

/**
 * Récupère tous les paiements étudiants
 */
async function getAllPayments() {
    return await knex('payment_proofs')
        .join('users', 'payment_proofs.user_id', 'users.id')
        .select('payment_proofs.*', 'users.name as user_name', 'users.email as user_email')
        .orderBy('payment_proofs.created_at', 'desc');
}

/**
 * Rejeter un paiement
 */
async function rejectPayment(paymentId) {
    const payment = await knex('payment_proofs').where({ id: paymentId }).first();
    if (!payment) return false;

    await knex.transaction(async (trx) => {
        await trx('payment_proofs').where({ id: paymentId }).update({ status: 'rejected' });
        
        await trx('notifications').insert({
            user_id: payment.user_id,
            title: '❌ يتعذر قبول وصل الدفع',
            message: 'يرجى التأكد من وضوح صورة وصل الدفع وإعادة رفعه عبر البوابة، أو التواصل مع الإدارة لمساعدتك.',
            type: 'warning',
            link: '/student/payment'
        });
    });
    return true;
}

/**
 * Approuver un paiement
 */
async function approvePayment(paymentId) {
    const payment = await knex('payment_proofs').where({ id: paymentId }).first();
    if (!payment) throw new Error('payment_not_found');

    const cleanReceiptNum = payment.receipt_number ? payment.receipt_number.trim().toLowerCase() : '';

    // Vérification anti-doublon
    const existing = await knex('payment_proofs')
        .whereRaw('LOWER(TRIM(receipt_number)) = ?', [cleanReceiptNum])
        .where({ status: 'approved' })
        .whereNot({ id: paymentId })
        .first();

    if (existing) {
        throw new Error('duplicate_receipt_already_approved');
    }

    const plan = await knex('plans').where({ level: payment.course_level }).first();
    const duration = plan && plan.duration_days ? plan.duration_days : 30;
    const chosenTier = (payment.tier && ['silver', 'gold', 'vip'].includes(payment.tier)) ? payment.tier : 'gold';

    await knex.transaction(async (trx) => {
        // Date d'expiration = aujourd'hui + duration jours
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + duration);

        // Upsert sûr et compatible SQLite / MySQL
        const existingSub = await trx('subscriptions')
            .where({ user_id: payment.user_id, level: payment.course_level })
            .first();

        if (existingSub) {
            await trx('subscriptions')
                .where({ user_id: payment.user_id, level: payment.course_level })
                .update({ expires_at: expiresAt, tier: chosenTier });
        } else {
            await trx('subscriptions')
                .insert({ user_id: payment.user_id, level: payment.course_level, expires_at: expiresAt, tier: chosenTier });
        }

        // Marquer approuvé
        await trx('payment_proofs').where({ id: paymentId }).update({ status: 'approved' });

        // Synchroniser users.level pour cohérence immédiate avec les vues de l'élève
        if (['1', '2', '3'].includes(payment.course_level)) {
            const allSubs = await trx('subscriptions')
                .where({ user_id: payment.user_id })
                .whereIn('level', ['1', '2', '3']);
            const updatedLevel = allSubs.length > 1 ? 'all' : payment.course_level;
            await trx('users').where({ id: payment.user_id }).update({ level: updatedLevel });
        }

        // Notification
        const lvlName = payment.course_level === '1' ? 'الأولى ثانوي' : payment.course_level === '2' ? 'الثانية ثانوي' : payment.course_level === 'live' ? 'البث المباشر (Direct Lives)' : 'البكالوريا';
        const notifMessage = payment.course_level === 'live'
            ? `تهانينا! تمت الموافقة على وصل الدفع وتفعيل اشتراكك في حصة البث المباشر (Direct Lives) بنجاح.`
            : `تهانينا! تمت الموافقة على وصل الدفع وتفعيل اشتراكك في مستوى (${lvlName}) بنجاح طيلة مدة ${duration} يوماً.`;
            
        await trx('notifications').insert({
            user_id: payment.user_id,
            title: '🎉 تم تفعيل اشتراكك بنجاح!',
            message: notifMessage,
            type: 'success',
            link: payment.course_level === 'live' ? '/student/lives' : '/student/my-courses'
        });
    });

    return true;
}

/**
 * Supprimer un paiement et son image associée
 */
async function deletePayment(paymentId) {
    const payment = await knex('payment_proofs').where({ id: paymentId }).first();
    if (!payment) return false;

    if (payment.receipt_image) {
        const imagePath = path.join(__dirname, '../public', payment.receipt_image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }
    }

    await knex('payment_proofs').where({ id: paymentId }).delete();
    return true;
}

module.exports = {
    getAllPayments,
    rejectPayment,
    approvePayment,
    deletePayment
};
