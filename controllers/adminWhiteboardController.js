/**
 * controllers/adminWhiteboardController.js
 * Gestion de la السبورة التفاعلية الذكية للرياضيات (Interactive Mathematics Whiteboard)
 * Spécialement adaptée pour l'Académie de Mathématiques de l'Enseignant Boulakroune
 */

const path = require('path');
const fs = require('fs');
const db = require('../models/db');

let whiteboardTableEnsured = false;
async function ensureWhiteboardTable() {
    if (whiteboardTableEnsured) return;
    try {
        await db.runAsync(`
            CREATE TABLE IF NOT EXISTS whiteboard_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                title VARCHAR(255) NOT NULL,
                level VARCHAR(50) DEFAULT 'BAC',
                data_json LONGTEXT NOT NULL,
                slides_count INT DEFAULT 1,
                preview_image MEDIUMTEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        whiteboardTableEnsured = true;
    } catch (e) {
        try {
            await db.runAsync(`
                CREATE TABLE IF NOT EXISTS whiteboard_sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER,
                    title TEXT NOT NULL,
                    level TEXT DEFAULT 'BAC',
                    data_json TEXT NOT NULL,
                    slides_count INTEGER DEFAULT 1,
                    preview_image TEXT,
                    created_at TEXT DEFAULT (datetime('now')),
                    updated_at TEXT DEFAULT (datetime('now'))
                )
            `);
            whiteboardTableEnsured = true;
        } catch (err) {
            console.error('[Whiteboard Table Init Warning]', err.message);
        }
    }
}

/**
 * GET /admin/whiteboard
 * Page de la السبورة التفاعلية الذكية للرياضيات
 */
exports.showWhiteboard = async (req, res) => {
    try {
        await ensureWhiteboardTable();

        // 🔗 Détection automatique de la séance en direct active si aucun liveId n'est fourni
        if (!req.query.liveId) {
            try {
                const activeLive = await db.getAsync(
                    "SELECT id, title, level FROM live_classes WHERE is_active = 1 ORDER BY id DESC LIMIT 1"
                );
                if (activeLive && activeLive.id) {
                    await db.runAsync('UPDATE live_classes SET is_active = 1 WHERE id = ?', [activeLive.id]).catch(() => {});
                    return res.redirect(`/admin/whiteboard?liveId=${activeLive.id}&liveTitle=${encodeURIComponent(activeLive.title || '')}&level=${encodeURIComponent(activeLive.level || 'BAC')}&autoLive=1`);
                }
            } catch (activeErr) {
                console.warn('[Whiteboard Auto-Link] Could not check active live:', activeErr.message);
            }
        } else if (req.query.liveId) {
            try {
                await db.runAsync('UPDATE live_classes SET is_active = 1 WHERE id = ? OR meeting_id = ?', [req.query.liveId, req.query.liveId]).catch(() => {});
            } catch (_e) {
                // Ignore error if status update fails
            }
        }

        res.render('whiteboard-prototype', {
            title: 'السبورة التفاعلية الذكية لمادة الرياضيات | أكاديمية الأستاذة بولقرون',
            user: req.session && req.session.user ? req.session.user : { name: 'الأستاذة بولقرون', role: 'admin' },
            currentPath: '/admin/whiteboard',
            csrfToken: req.csrfToken ? req.csrfToken() : (res.locals.csrfToken || '')
        });
    } catch (err) {
        console.error('Error rendering whiteboard:', err);
        res.render('whiteboard-prototype', {
            title: 'السبورة التفاعلية الذكية لمادة الرياضيات | أكاديمية الأستاذة بولقرون',
            user: { name: 'الأستاذة بولقرون', role: 'admin' },
            currentPath: '/admin/whiteboard',
            csrfToken: ''
        });
    }
};

/**
 * POST /admin/api/whiteboard/save
 * API: Enregistrer / Mettre à jour une séance
 */
exports.saveSession = async (req, res) => {
    try {
        await ensureWhiteboardTable();
        const { id, title, level, slides, slides_count, preview_image } = req.body;
        const userId = req.session && (req.session.userId || (req.session.user && req.session.user.id)) ? (req.session.userId || req.session.user.id) : 1;
        const sessionTitle = (title || 'حصة رياضيات بدون عنوان').trim();
        const sessionLevel = (level || 'BAC').trim();
        const dataJson = typeof slides === 'string' ? slides : JSON.stringify(slides || []);
        const count = parseInt(slides_count, 10) || 1;
        const preview = preview_image || '';

        if (id && !isNaN(parseInt(id, 10))) {
            const numId = parseInt(id, 10);
            const updSql = db.driver === 'sqlite'
                ? "UPDATE whiteboard_sessions SET title = ?, level = ?, data_json = ?, slides_count = ?, preview_image = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
                : "UPDATE whiteboard_sessions SET title = ?, level = ?, data_json = ?, slides_count = ?, preview_image = ?, updated_at = NOW() WHERE id = ? AND user_id = ?";
            await db.runAsync(updSql, [sessionTitle, sessionLevel, dataJson, count, preview, numId, userId]);
            return res.json({ success: true, id: numId, message: 'تم تحديث الجلسة بنجاح 💾' });
        } else {
            const result = await db.runAsync(
                "INSERT INTO whiteboard_sessions (user_id, title, level, data_json, slides_count, preview_image) VALUES (?, ?, ?, ?, ?, ?)",
                [userId, sessionTitle, sessionLevel, dataJson, count, preview]
            );
            const newId = result && (result.insertId || result.lastID) ? (result.insertId || result.lastID) : null;
            return res.json({ success: true, id: newId, message: 'تم حفظ الجلسة الجديدة بنجاح 💾' });
        }
    } catch (err) {
        console.error('API whiteboard save error:', err);
        return res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * GET /admin/api/whiteboard/list
 * API: Liste des séances sauvegardées
 */
exports.listSessions = async (req, res) => {
    try {
        await ensureWhiteboardTable();
        const sessions = await db.allAsync(
            "SELECT id, user_id, title, level, slides_count, preview_image, created_at, updated_at FROM whiteboard_sessions ORDER BY updated_at DESC LIMIT 50"
        );
        return res.json({ success: true, sessions: sessions || [] });
    } catch (err) {
        console.error('API whiteboard list error:', err);
        return res.status(500).json({ success: false, error: err.message, sessions: [] });
    }
};

/**
 * GET /admin/api/whiteboard/load/:id
 * API: Charger une séance spécifique
 */
exports.loadSession = async (req, res) => {
    try {
        await ensureWhiteboardTable();
        const id = parseInt(req.params.id, 10);
        const session = await db.getAsync("SELECT * FROM whiteboard_sessions WHERE id = ?", [id]);
        if (!session) {
            return res.status(404).json({ success: false, error: 'الجلسة غير موجودة' });
        }
        let parsedSlides = [];
        try {
            parsedSlides = JSON.parse(session.data_json);
        } catch (e) {
            parsedSlides = session.data_json;
        }
        return res.json({
            success: true,
            session: {
                id: session.id,
                title: session.title,
                level: session.level,
                slides_count: session.slides_count,
                slides: parsedSlides,
                updated_at: session.updated_at
            }
        });
    } catch (err) {
        console.error('API whiteboard load error:', err);
        return res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * DELETE /admin/api/whiteboard/:id
 * API: Supprimer une séance
 */
exports.deleteSession = async (req, res) => {
    try {
        await ensureWhiteboardTable();
        const id = parseInt(req.params.id, 10);
        const userId = req.session && (req.session.userId || (req.session.user && req.session.user.id)) ? (req.session.userId || req.session.user.id) : 1;
        await db.runAsync("DELETE FROM whiteboard_sessions WHERE id = ? AND user_id = ?", [id, userId]);
        return res.json({ success: true, message: 'تم حذف الجلسة بنجاح' });
    } catch (err) {
        console.error('API whiteboard delete error:', err);
        return res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * POST /admin/api/whiteboard/publish-pdf
 * API: Publier le résumé PDF pour les élèves dans la bibliothèque de téléchargements
 */
exports.publishPdf = async (req, res) => {
    try {
        const { title, description, level, pdfBase64 } = req.body;
        if (!pdfBase64) {
            return res.status(400).json({ success: false, error: 'ملف PDF مفقود' });
        }
        const MAX_PDF_BYTES = 25 * 1024 * 1024;
        const rawBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
        const estimatedBytes = Math.ceil(rawBase64.length * 0.75);
        if (estimatedBytes > MAX_PDF_BYTES) {
            return res.status(413).json({ success: false, error: 'حجم ملف PDF كبير جداً (الحد الأقصى 25 ميغابايت)' });
        }
        const pdfBuffer = Buffer.from(rawBase64, 'base64');
        if (pdfBuffer.length > MAX_PDF_BYTES) {
            return res.status(413).json({ success: false, error: 'حجم ملف PDF كبير جداً (الحد الأقصى 25 ميغابايت)' });
        }
        const uploadDir = path.join(__dirname, '../public/uploads/pdfs');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        const fileName = `whiteboard-${Date.now()}-${Math.round(Math.random() * 1e5)}.pdf`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, pdfBuffer);

        const fileUrl = `/uploads/pdfs/${fileName}`;
        const docTitle = (title || 'ملخص سبورة حصة الرياضيات التفاعلية').trim();
        const docDesc = (description || 'ملخص كراسة درس الرياضيات من السبورة الذكية تم تصديره بصيغة PDF عالية الدقة').trim();
        const docLevel = (level || '3').toString();

        await db.runAsync(
            "INSERT INTO downloads (title, description, level, file_url, is_free) VALUES (?, ?, ?, ?, 1)",
            [docTitle, docDesc, docLevel, fileUrl]
        );

        return res.json({
            success: true,
            fileUrl,
            message: 'تم نشر كراسة الدرس بنجاح في مكتبة تحميلات الطلاب 🎓'
        });
    } catch (err) {
        console.error('API whiteboard publish-pdf error:', err);
        return res.status(500).json({ success: false, error: err.message });
    }
};
