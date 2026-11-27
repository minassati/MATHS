const knex = require('../models/database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const emailService = require('./emailService');
const { z } = require('zod');

// Schémas de validation Zod
const registerSchema = z.object({
    first_name: z.string().min(2, "الاسم قصير جداً").regex(/^[\u0600-\u06FF\s]+$/, "يرجى كتابة الاسم واللقب باللغة العربية فقط"),
    last_name: z.string().min(2, "اللقب قصير جداً").regex(/^[\u0600-\u06FF\s]+$/, "يرجى كتابة الاسم واللقب باللغة العربية فقط"),
    email: z.string().email("البريد الإلكتروني غير صالح").max(255),
    password: z.string().min(6, "كلمة المرور قصيرة جداً").max(128),
    phone: z.string().optional().nullable(),
    wilaya: z.string().optional().nullable(),
    level: z.string().optional().nullable()
});

async function authenticateUser(email, password) {
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    
    if (!cleanEmail || !password || cleanEmail.length > 255 || password.length > 128) {
        throw new Error('بيانات غير صحيحة');
    }
    
    const user = await knex('users').whereRaw('LOWER(TRIM(email)) = ?', [cleanEmail]).first();
    
    if (!user) {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }
    
    return user;
}

async function generateAndUpdateSessionToken(userId) {
    const token = crypto.randomBytes(16).toString('hex');
    await knex('users').where({ id: userId }).update({ session_token: token });
    return token;
}

async function registerUser(data, host, protocol) {
    // 1. Validation stricte des données avec Zod
    const validData = registerSchema.parse(data);

    const cleanEmail = validData.email.trim().toLowerCase();
    const name = `${validData.first_name.trim()} ${validData.last_name.trim()}`.trim();

    // 2. Vérification d'existence
    const existing = await knex('users').whereRaw('LOWER(TRIM(email)) = ?', [cleanEmail]).first();
    if (existing) {
        throw new Error('البريد الإلكتروني مستخدم بالفعل');
    }

    const hashedPassword = await bcrypt.hash(validData.password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const mysqlCompatibleExpires = expiresAt.toISOString().slice(0, 19).replace('T', ' ');
    const initialParentPin = crypto.randomInt(1000, 10000).toString();

    const requireVerification = process.env.REQUIRE_EMAIL_VERIFICATION !== 'false';
    const isVerifiedVal = requireVerification ? 0 : 1;

    // 3. Transaction atomique Knex
    await knex.transaction(async (trx) => {
        await trx('users').insert({
            name: name,
            email: cleanEmail,
            password: hashedPassword,
            phone: validData.phone || null,
            parent_phone: validData.phone || null,
            wilaya: validData.wilaya || null,
            level: validData.level || null,
            parent_pin: initialParentPin,
            is_verified: isVerifiedVal,
            verification_token: verificationToken,
            verification_expires: mysqlCompatibleExpires
        });

        await trx('invitations')
            .where({ recipient_email: cleanEmail, status: 'pending' })
            .update({ status: 'joined' });
    });

    let devUrl = null;
    if (requireVerification) {
        devUrl = await emailService.sendVerificationEmail(cleanEmail, verificationToken, host, protocol);
    }

    return {
        requireVerification,
        email: cleanEmail,
        devUrl
    };
}

module.exports = {
    authenticateUser,
    generateAndUpdateSessionToken,
    registerUser
};
