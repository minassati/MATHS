/**
 * services/attendanceService.js
 * Service de gestion des présences hybrides (Présentiel & En ligne),
 * formatage des alertes WhatsApp / SMS pour les parents et calculs d'assiduité.
 */

const db = require('../models/db');

/**
 * Normalise un numéro de téléphone algérien pour WhatsApp (format international sans + ni espaces)
 * Ex: 0662773103 -> 213662773103, +213770123456 -> 213770123456
 */
function formatPhoneForWhatsApp(phone) {
    if (!phone) return '';
    let cleaned = phone.toString().replace(/[\s\-.()+]/g, '').trim();
    if (cleaned.startsWith('0') && cleaned.length === 10) {
        cleaned = '213' + cleaned.substring(1);
    } else if (cleaned.startsWith('00213')) {
        cleaned = cleaned.substring(2);
    }
    return cleaned;
}

/**
 * Génère le message WhatsApp pré-rédigé en arabe pour informer le parent
 */
function buildWhatsAppMessage({ studentName, sessionTitle, sessionDate, sessionType, status, portalUrl }) {
    const isOnline = sessionType === 'online';
    const typeLabel = isOnline ? 'حصة البث المباشر (عن بُعد 💻)' : 'الحصة الحضورية (في القاعة 🏫)';
    
    let statusLabel = 'غياب ❌';
    let statusDetail = 'تسجيل غياب ابنكم/ابنتكم';
    if (status === 'late') {
        statusLabel = 'تأخر ⏱️';
        statusDetail = 'تسجيل تأخر ابنكم/ابنتكم عن بداية الحصة';
    } else if (status === 'excused') {
        statusLabel = 'غياب مبرر 📝';
        statusDetail = 'تم تسجيل تبرير الغياب';
    } else if (status === 'attended' || status === 'present') {
        statusLabel = 'حضور مميز ✅';
        statusDetail = 'نثمن حضور ومواظبة ابنكم/ابنتكم';
    }

    const formattedDate = sessionDate ? new Date(sessionDate).toLocaleDateString('ar-DZ') : 'اليوم';
    const link = portalUrl || `${process.env.BASE_URL || 'https://boulakroune-maths.dz'}/parent/login`;

    return `السلام عليكم ورحمة الله وبركاته 🌸

ولي أمر التلميذ(ة) المحترم: *${studentName || 'التلميذ'}*
نحيطكم علماً بأنه تم *${statusDetail}* الخاصة بـ:

📌 *الحصة:* ${sessionTitle || 'حصة الرياضيات'}
🏛️ *النوع:* ${typeLabel}
📅 *التاريخ:* ${formattedDate}
📊 *الحالة:* ${statusLabel}

يمكنكم الاطلاع على السجل الكامل وتقديم تبرير الغياب عبر فضاء ولي الأمر:
🔗 ${link}

مع أطيب تحيات أكاديمية الأستاذة بولقرون للرياضيات 📐🎓✨`;
}

/**
 * Génère l'URL WhatsApp directe (wa.me)
 */
function getWhatsAppUrl(phone, messageData) {
    const cleanPhone = formatPhoneForWhatsApp(phone);
    if (!cleanPhone) return null;
    const message = buildWhatsAppMessage(messageData);
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Génère l'URL SMS universelle (sms:...)
 */
function getSmsUrl(phone, messageData) {
    const cleanPhone = formatPhoneForWhatsApp(phone);
    if (!cleanPhone) return null;
    const message = buildWhatsAppMessage(messageData);
    return `sms:${cleanPhone}?body=${encodeURIComponent(message)}`;
}

/**
 * Envoie une notification interne in-app au compte de l'élève (visible aussi par le parent)
 */
function sendInAppNotification({ userId, sessionTitle, sessionType, status, callback }) {
    if (!userId) return callback && callback(null);

    const isOnline = sessionType === 'online';
    const typeLabel = isOnline ? 'البث المباشر 💻' : 'الحضوري 🏫';
    
    let notifTitle = 'تنبيه تسجيل غياب';
    let notifType = 'warning';
    let notifMsg = `تم تسجيل غياب في ${typeLabel} - ${sessionTitle}. يرجى إعلام ولي الأمر لتقديم التبرير.`;

    if (status === 'late') {
        notifTitle = 'تنبيه تسجيل تأخر';
        notifType = 'info';
        notifMsg = `تم تسجيل وصول متأخر في ${typeLabel} - ${sessionTitle}.`;
    } else if (status === 'attended' || status === 'present') {
        notifTitle = 'تسجيل حضور الحصة ✅';
        notifType = 'success';
        notifMsg = `تم تسجيل حضورك بنجاح في ${typeLabel} - ${sessionTitle}.`;
    } else if (status === 'excused') {
        notifTitle = 'قبول تبرير الغياب 📝';
        notifType = 'info';
        notifMsg = `تم اعتماد تبرير الغياب لحصة ${sessionTitle}.`;
    }

    db.run(
        'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
        [userId, notifTitle, notifMsg, notifType, '/parent/dashboard'],
        (err) => {
            if (callback) callback(err);
        }
    );
}

/**
 * Calcule les statistiques de présence pour un élève donné
 */
function getStudentAttendanceStats(studentId, callback) {
    db.all(
        `SELECT * FROM live_attendance WHERE user_id = ? ORDER BY created_at DESC`,
        [studentId],
        (err, records) => {
            if (err) return callback(err, null);
            const list = records || [];

            let total = list.length;
            let attended = 0;
            let replay = 0;
            let late = 0;
            let absent = 0;
            let excused = 0;
            let inPersonCount = 0;
            let onlineCount = 0;

            list.forEach(r => {
                const st = (r.status || '').toLowerCase();
                if (st === 'attended' || st === 'present') attended++;
                else if (st === 'replay') replay++;
                else if (st === 'late') late++;
                else if (st === 'excused') excused++;
                else if (st === 'absent') absent++;

                if (r.session_type === 'in_person') inPersonCount++;
                else onlineCount++;
            });

            // Taux de présence effectif: (Présents + Replays + Excusés + Retards*0.8) / Total
            const effectiveAttended = attended + replay + excused + (late * 0.8);
            const attendanceRate = total > 0 ? Math.min(100, Math.round((effectiveAttended / total) * 100)) : 100;

            callback(null, {
                total,
                attended,
                replay,
                late,
                absent,
                excused,
                inPersonCount,
                onlineCount,
                attendanceRate,
                records: list
            });
        }
    );
}

module.exports = {
    formatPhoneForWhatsApp,
    buildWhatsAppMessage,
    getWhatsAppUrl,
    getSmsUrl,
    sendInAppNotification,
    getStudentAttendanceStats
};
