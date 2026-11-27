const nodemailer = require('nodemailer');

/**
 * Service d'envoi d'email pour la vérification de compte 2FA / Double validation.
 */

// Configuration du transporteur Nodemailer (SMTP facultatif via variables d'environnement)
let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true pour le port 465, false pour les autres
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        connectionTimeout: 6000, // Timeout de connexion rapide 6s max
        greetingTimeout: 5000,   // Timeout de salutation 5s max
        socketTimeout: 10000,    // Timeout de socket 10s max
        tls: {
            rejectUnauthorized: false // Évite les blocages sur les serveurs de messagerie avec certificats auto-signés (cPanel)
        }
    });
}

/**
 * Dispatcher d'email asynchrone non-bloquant avec mécanisme de retry automatique (3 tentatives).
 * Exécute l'envoi en arrière-plan afin de ne jamais ralentir ou bloquer la réponse HTTP de l'utilisateur.
 */
function dispatchMailAsync(mailOptions, maxRetries = 3) {
    if (!transporter) return;
    setImmediate(async () => {
        let attempts = 0;
        let sent = false;
        while (attempts < maxRetries && !sent) {
            attempts++;
            try {
                await transporter.sendMail(mailOptions);
                console.log(`✅ [Async SMTP] Email envoyé avec succès à ${mailOptions.to} (Tentative ${attempts})`);
                sent = true;
            } catch (error) {
                console.error(`❌ [Async SMTP] Tentative ${attempts}/${maxRetries} échouée pour ${mailOptions.to}:`, error.message);
                if (attempts < maxRetries) {
                    // Délai exponentiel : 2s puis 4s
                    await new Promise(resolve => setTimeout(resolve, attempts * 2000));
                }
            }
        }
    });
}

/**
 * Envoie un email de vérification d'adresse avec un lien unique.
 * @param {string} toEmail - Adresse email du souscripteur
 * @param {string} token - Jeton de vérification unique
 * @param {string} reqHost - Domaines/Hôte HTTP de la requête (ex: localhost:3000)
 * @param {string} protocol - Protocole (http ou https)
 */
async function sendVerificationEmail(toEmail, token, reqHost = 'localhost:3001', protocol = 'http') {
    const baseUrl = process.env.BASE_URL || `${protocol}://${reqHost}`;
    const verificationUrl = `${baseUrl}/verify-email?token=${token}`;
    
    const subject = 'تأكيد تفعيل حسابك - أكاديمية الأستاذة بولقرون للرياضيات';
    const htmlContent = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 30px; color: #1e293b;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0; font-size: 28px;">أكاديمية الأستاذة بولقرون للرياضيات 📐</h1>
                    <p style="color: #64748b; font-size: 15px; margin-top: 8px;">تأكيد العنوان الإلكتروني والتفعيل</p>
                </div>
                
                <h2 style="color: #0f172a; font-size: 20px;">مرحباً بك! 👋</h2>
                <p style="font-size: 16px; line-height: 1.6; color: #334155;">
                    شكراً لتسجيلك معنا. لإكمال عملية التسجيل وتفعيل حسابك بنجاح، يرجى الضغط على الزر أدناه لتأكيد بريدك الإلكتروني:
                </p>

                <div style="text-align: center; margin: 35px 0;">
                    <a href="${verificationUrl}" style="background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);">
                        تأكيد البريد الإلكتروني الآن
                    </a>
                </div>

                <p style="font-size: 14px; color: #64748b; line-height: 1.5;">
                    إذا لم يعمل الزر أعلاه، يمكنك نسخ الرابط التالي ولصقه في متصفحك:
                    <br>
                    <a href="${verificationUrl}" style="color: #2563eb; word-break: break-all;">${verificationUrl}</a>
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
                    هذا الرابط صالح لمدة 24 ساعة فقط. إذا لم تكن قد قمت بإنشاء هذا الحساب، يرجى تجاهل هذه الرسالة.
                </p>
            </div>
        </div>
    `;

    console.log('\n==================================================');
    console.log('📧 [EMAIL VERIFICATION LINK / MODE DEV]');
    console.log(`À : ${toEmail}`);
    console.log(`Lien de vérification : ${verificationUrl}`);
    console.log('==================================================\n');

    dispatchMailAsync({
        from: process.env.SMTP_FROM || '"أكاديمية الأستاذة بولقرون للرياضيات" <no-reply@boulakroune-maths.dz>',
        to: toEmail,
        subject: subject,
        html: htmlContent
    });

    return verificationUrl;
}

/**
 * Envoie un email de réinitialisation de mot de passe avec un lien unique.
 * @param {string} toEmail - Adresse email de l'utilisateur
 * @param {string} token - Jeton de réinitialisation
 * @param {string} reqHost - Hôte HTTP de la requête (ex: localhost:3000)
 * @param {string} protocol - Protocole (http ou https)
 */
async function sendPasswordResetEmail(toEmail, token, reqHost = 'localhost:3001', protocol = 'http') {
    const baseUrl = process.env.BASE_URL || `${protocol}://${reqHost}`;
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;
    
    const subject = 'إعادة تعيين كلمة المرور - أكاديمية الأستاذة بولقرون للرياضيات';
    const htmlContent = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 30px; color: #1e293b;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0; font-size: 28px;">أكاديمية الأستاذة بولقرون للرياضيات 📐</h1>
                    <p style="color: #64748b; font-size: 15px; margin-top: 8px;">إعادة تعيين كلمة المرور</p>
                </div>
                
                <h2 style="color: #0f172a; font-size: 20px;">مرحباً بك! 👋</h2>
                <p style="font-size: 16px; line-height: 1.6; color: #334155;">
                    لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك على أكاديمية الأستاذة بولقرون للرياضيات. يرجى الضغط على الزر أدناه لإعادة تعيينها:
                </p>

                <div style="text-align: center; margin: 35px 0;">
                    <a href="${resetUrl}" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);">
                        إعادة تعيين كلمة المرور
                    </a>
                </div>

                <p style="font-size: 14px; color: #64748b; line-height: 1.5;">
                    إذا لم يعمل الزر أعلاه، يمكنك نسخ الرابط التالي ولصقه في متصفحك:
                    <br>
                    <a href="${resetUrl}" style="color: #2563eb; word-break: break-all;">${resetUrl}</a>
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
                    هذا الرابط صالح لمدة ساعة واحدة فقط. إذا لم تكن قد طلبت إعادة تعيين كلمة المرور، يمكنك تجاهل هذا البريد بأمان وسيبقى حسابك محميًا.
                </p>
            </div>
        </div>
    `;

    console.log('\n==================================================');
    console.log('📧 [PASSWORD RESET LINK / MODE DEV]');
    console.log(`À : ${toEmail}`);
    console.log(`Lien de réinitialisation : ${resetUrl}`);
    console.log('==================================================\n');

    dispatchMailAsync({
        from: process.env.SMTP_FROM || '"أكاديمية الأستاذة بولقرون للرياضيات" <no-reply@boulakroune-maths.dz>',
        to: toEmail,
        subject: subject,
        html: htmlContent
    });

    return resetUrl;
}

/**
 * Envoie un email personnalisé avec la charte graphique de la plateforme.
 * @param {string} toEmail - Adresse email du destinataire
 * @param {string} subject - Objet du message
 * @param {string} messageTitle - Titre/En-tête dans l'email HTML
 * @param {string} messageBody - Corps textuel du message
 * @param {string} [recipientName] - Nom de l'étudiant (facultatif)
 */
async function sendCustomEmail(toEmail, subject, messageTitle, messageBody, recipientName = '') {
    const greeting = recipientName ? `مرحباً بك ${recipientName} 👋` : 'مرحباً بك عزيزي الطالب 👋';
    const parsedTitle = recipientName ? messageTitle.replace(/%NAME%|%STUDENT_NAME%/g, recipientName) : messageTitle;
    const parsedBody = recipientName ? messageBody.replace(/%NAME%|%STUDENT_NAME%/g, recipientName) : messageBody;

    const htmlContent = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 30px; color: #1e293b;">
            <div style="max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 18px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
                <!-- Header Branding -->
                <div style="text-align: center; margin-bottom: 28px; border-bottom: 2px solid #f1f5f9; padding-bottom: 22px;">
                    <div style="display: inline-block; width: 48px; height: 48px; line-height: 48px; background: linear-gradient(135deg, #2563eb, #7c3aed); border-radius: 12px; color: #ffffff; font-size: 24px; margin-bottom: 10px; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);">
                        📐
                    </div>
                    <h1 style="color: #1e293b; margin: 0; font-size: 24px; font-weight: 800;">أكاديمية الرياضيات</h1>
                    <p style="color: #64748b; font-size: 14px; margin: 5px 0 0; font-weight: 600;">رسالة مباشرة من الأستاذة بولقرون</p>
                </div>
                
                <!-- Salutation & Title -->
                <div style="margin-bottom: 20px;">
                    <span style="display: inline-block; background: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 13px; padding: 4px 12px; border-radius: 50px; margin-bottom: 12px; border: 1px solid #bfdbfe;">
                        ${greeting}
                    </span>
                    <h2 style="color: #0f172a; font-size: 20px; font-weight: 800; margin: 0; line-height: 1.4;">${parsedTitle}</h2>
                </div>

                <!-- Message Body -->
                <div style="font-size: 15px; line-height: 1.8; color: #334155; white-space: pre-wrap; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 25px;">
${parsedBody}
                </div>

                <!-- Footer & Safety -->
                <div style="text-align: center; margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px;">
                    <p style="font-size: 12px; color: #94a3b8; margin: 0; line-height: 1.6;">
                        وصلتك هذه الرسالة بصفتك طالباً مسجلاً في <strong>أكاديمية الرياضيات</strong>.<br>
                        نتمنى لك كل التوفيق والتميز الدراسي 🚀
                    </p>
                </div>
            </div>
        </div>
    `;

    console.log('\n==================================================');
    console.log('📧 [CUSTOM EMAIL / SEND]');
    console.log(`À : ${toEmail} (${recipientName || 'Non spécifié'})`);
    console.log(`Sujet : ${subject}`);
    console.log(`Titre : ${parsedTitle}`);
    console.log('==================================================\n');

    dispatchMailAsync({
        from: process.env.SMTP_FROM || '"أكاديمية الرياضيات" <no-reply@minassati.com>',
        to: toEmail,
        subject: subject,
        html: htmlContent
    });

    return true;
}

/**
 * Envoie un email d'invitation/parrainage à un ami avec le رابط الإحالة المباشر.
 * @param {string} toEmail - Adresse email du destinataire
 * @param {string} senderName - Nom de l'étudiant parrain
 * @param {string} refLink - Lien d'invitation complet
 */
async function sendInvitationEmail(toEmail, senderName, refLink) {
    const subject = 'انضم إلي في أكاديمية الأستاذة بولقرون! ✉️';
    const htmlContent = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 30px; color: #1e293b;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #8b5cf6; margin: 0; font-size: 28px;">أكاديمية الأستاذة بولقرون 🎓</h1>
                    <p style="color: #64748b; font-size: 15px; margin-top: 8px;">دعوة خاصة للانضمام إلى المنصة</p>
                </div>
                
                <h2 style="color: #0f172a; font-size: 20px;">مرحباً بك! 👋</h2>
                <p style="font-size: 16px; line-height: 1.6; color: #334155;">
                    يدعوك صديقك <strong>${senderName}</strong> للانضمام إلى أكاديمية الأستاذة بولقرون للرياضيات والاستفادة من أفضل الدروس والتمارين التفاعلية.
                </p>

                <div style="text-align: center; margin: 35px 0;">
                    <a href="${refLink}" style="background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);">
                        الانضمام والتسجيل الآن 🎉
                    </a>
                </div>

                <p style="font-size: 14px; color: #64748b; line-height: 1.5;">
                    رابط الإحالة المباشر:
                    <br>
                    <a href="${refLink}" style="color: #8b5cf6; word-break: break-all;">${refLink}</a>
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
                    وصلتك هذه الدعوة بناءً على طلب صديقك. إذا لم تكن مهتماً، يمكنك تجاهل هذه الرسالة.
                </p>
            </div>
        </div>
    `;

    console.log('\n==================================================');
    console.log('📧 [INVITATION EMAIL / LINK SENT]');
    console.log(`À : ${toEmail}`);
    console.log(`De : ${senderName}`);
    console.log(`Lien d'invitation : ${refLink}`);
    console.log('==================================================\n');

    dispatchMailAsync({
        from: process.env.SMTP_FROM || '"أكاديمية الأستاذة بولقرون" <no-reply@boulakroune-maths.dz>',
        to: toEmail,
        subject: subject,
        html: htmlContent
    });

    return refLink;
}

/**
 * Envoie un email de vérification spécifique pour l'espace Enseignants / Professeurs.
 * @param {string} toEmail - Adresse email du professeur
 * @param {string} teacherName - Nom de l'enseignant
 * @param {string} token - Jeton de vérification unique
 * @param {string} reqHost - Hôte HTTP (ex: localhost:3000)
 * @param {string} protocol - Protocole (http ou https)
 */
async function sendTeacherVerificationEmail(toEmail, teacherName = 'أستاذنا الفاضل', token, reqHost = 'localhost:3001', protocol = 'http') {
    const baseUrl = process.env.BASE_URL || `${protocol}://${reqHost}`;
    const verificationUrl = `${baseUrl}/profs/verify-email?token=${token}`;
    
    const subject = 'تفعيل حسابك في فضاء الأساتذة - بنك الموارد البيداغوجية لمادة الرياضيات 📐';
    const htmlContent = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9; padding: 35px 15px; color: #1e293b;">
            <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 18px; padding: 40px; box-shadow: 0 15px 35px rgba(15, 23, 42, 0.08); border: 1.5px solid #e2e8f0;">
                
                <!-- En-tête de marque -->
                <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px dashed #e2e8f0; padding-bottom: 25px;">
                    <div style="width: 54px; height: 54px; background: linear-gradient(135deg, #1e40af, #2563eb); border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; color: #ffffff; font-size: 24px; font-weight: bold; margin-bottom: 12px; box-shadow: 0 6px 16px rgba(37, 99, 235, 0.35);">
                        📐
                    </div>
                    <h1 style="color: #0f172a; margin: 0; font-size: 24px; font-weight: 800;">فضاء الأساتذة</h1>
                    <p style="color: #2563eb; font-size: 14px; font-weight: 700; margin: 6px 0 0;">بنك الموارد البيداغوجية لمادة الرياضيات</p>
                </div>
                
                <h2 style="color: #0f172a; font-size: 19px; font-weight: 800; margin-bottom: 14px;">مرحباً بك أستاذ ${teacherName}! 👋</h2>
                <p style="font-size: 15px; line-height: 1.7; color: #334155; margin-bottom: 22px;">
                    شكراً لانضمامك إلى مجتمع أساتذة الرياضيات. لإكمال عملية التسجيل وتأمين حسابك، يرجى تأكيد بريدك الإلكتروني بالضغط على الزر أدناه:
                </p>

                <div style="text-align: center; margin: 35px 0;">
                    <a href="${verificationUrl}" style="background: linear-gradient(135deg, #1e40af, #2563eb); color: #ffffff; text-decoration: none; padding: 15px 36px; border-radius: 50px; font-weight: 800; font-size: 16px; display: inline-block; box-shadow: 0 6px 20px rgba(37, 99, 235, 0.35); letter-spacing: 0.3px;">
                        تأكيد البريد الإلكتروني وتفعيل الحساب 🚀
                    </a>
                </div>

                <div style="background: #eff6ff; border-radius: 12px; padding: 16px; margin-bottom: 25px; border: 1px solid #bfdbfe;">
                    <p style="font-size: 13px; color: #1e40af; line-height: 1.6; margin: 0;">
                        💡 <strong>ماذا ينتظرك بعد التفعيل؟</strong><br>
                        وصول فوري لتحميل مذكرات الدروس النموذجية، مواضيع الفروض والاختبارات الفصلية مع سلالم التنقيط، وسلاسل التمارين بصيغة Word (.docx) و LaTeX مفتوحة المصدر.
                    </p>
                </div>

                <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin-bottom: 20px;">
                    إذا لم يعمل الزر معك، يمكنك نسخ الرابط التالي ولصقه في متصفحك مباشرة:
                    <br>
                    <a href="${verificationUrl}" style="color: #2563eb; word-break: break-all; font-weight: 600;">${verificationUrl}</a>
                </p>

                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                
                <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
                    هذا الرابط مخصص لتأكيد حساب الأستاذ وصالح لمدة 48 ساعة. إذا لم تطلب هذا التسجيل، يمكنك تجاهل هذه الرسالة بأمان.
                </p>
            </div>
        </div>
    `;

    console.log('\n==================================================');
    console.log('📧 [TEACHER EMAIL VERIFICATION / MODE DEV]');
    console.log(`À : ${toEmail} (${teacherName})`);
    console.log(`Lien de vérification : ${verificationUrl}`);
    console.log('==================================================\n');

    dispatchMailAsync({
        from: process.env.SMTP_FROM || '"فضاء الأساتذة - مادة الرياضيات" <no-reply@boulakroune-maths.dz>',
        to: toEmail,
        subject: subject,
        html: htmlContent
    });

    return verificationUrl;
}

module.exports = {
    sendVerificationEmail,
    sendTeacherVerificationEmail,
    sendPasswordResetEmail,
    sendCustomEmail,
    sendInvitationEmail
};
