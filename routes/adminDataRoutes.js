const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const db = require('../models/db');
const { dataUpload } = require('../middlewares/uploadMiddleware');

// ==================== BACKUP & EXPORT CENTER ====================

// 1. Export Students & Subscriptions (by Level - UTF-8 BOM CSV)
router.get('/export/students', (req, res) => {
    const filterLevel = req.query.level || 'all'; // 'all', '1', '2', '3', 'none'

    db.all("SELECT * FROM users WHERE role = 'student' ORDER BY id DESC", [], (err, students) => {
        if (err) return res.status(500).send("Erreur d'exportation des étudiants");
        
        db.all("SELECT * FROM subscriptions", [], (err, subs) => {
            if (err) return res.status(500).send("Erreur d'exportation des abonnements");

            let studentsWithSubs = (students || []).map(student => {
                student.subs = subs ? subs.filter(s => s.user_id === student.id) : [];
                return student;
            });

            if (filterLevel === '1' || filterLevel === '2' || filterLevel === '3') {
                studentsWithSubs = studentsWithSubs.filter(s => s.subs.some(sub => sub.level.toString() === filterLevel));
            } else if (filterLevel === 'none') {
                studentsWithSubs = studentsWithSubs.filter(s => !s.subs || s.subs.length === 0);
            }

            const header = 'رقم المعرف (#ID),الاسم واللقب,البريد الإلكتروني,رقم الهاتف,هاتف الولي,الولاية,عدد الاشتراكات,الاشتراكات المفعلة,تاريخ الانتهاء 1AS,تاريخ الانتهاء 2AS,تاريخ الانتهاء 3AS,تاريخ التسجيل\n';

            const csvRows = studentsWithSubs.map(st => {
                const sub1 = st.subs.find(s => s.level.toString() === '1');
                const sub2 = st.subs.find(s => s.level.toString() === '2');
                const sub3 = st.subs.find(s => s.level.toString() === '3');

                const levelsList = st.subs.map(s => `${s.level}AS`).join(' | ') || 'بدون اشتراك';
                const sub1Exp = sub1 ? (sub1.expires_at ? new Date(sub1.expires_at).toLocaleDateString('ar-DZ') : 'مفتوح') : '-';
                const sub2Exp = sub2 ? (sub2.expires_at ? new Date(sub2.expires_at).toLocaleDateString('ar-DZ') : 'مفتوح') : '-';
                const sub3Exp = sub3 ? (sub3.expires_at ? new Date(sub3.expires_at).toLocaleDateString('ar-DZ') : 'مفتوح') : '-';
                const createdAt = st.created_at ? new Date(st.created_at).toLocaleDateString('ar-DZ') : '-';

                const cleanName = (st.name || '').replace(/"/g, '""');
                const cleanEmail = (st.email || '').replace(/"/g, '""');
                const cleanPhone = (st.phone || '').replace(/"/g, '""');
                const cleanParentPhone = (st.parent_phone || '').replace(/"/g, '""');
                const cleanWilaya = (st.wilaya || '').replace(/"/g, '""');

                return `"${st.id}","${cleanName}","${cleanEmail}","${cleanPhone}","${cleanParentPhone}","${cleanWilaya}","${st.subs.length}","${levelsList}","${sub1Exp}","${sub2Exp}","${sub3Exp}","${createdAt}"`;
            }).join('\n');

            const levelSuffix = filterLevel === 'all' ? 'جميع_الطلاب' : (filterLevel === 'none' ? 'بدون_اشتراك' : `المستوى_${filterLevel}AS`);
            const filename = `نسخة_احتياطية_الطلاب_${levelSuffix}.csv`;

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
            res.send('\uFEFF' + header + csvRows);
        });
    });
});

// 2. Export Payments Log (CCP/BaridiMob Proofs CSV)
router.get('/export/payments', (req, res) => {
    db.all(`
        SELECT p.*, u.name as user_name, u.email as user_email
        FROM payment_proofs p JOIN users u ON p.user_id = u.id
        ORDER BY p.id DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).send("Erreur d'exportation des paiements");

        const header = 'رقم المعرف (#ID),اسم الطالب,البريد الإلكتروني,المستوى المطلوب,رقم الحوالة/الوصل,المبلغ (دج),طريقة الدفع,حالة الطلب,تاريخ الإرسال\n';

        const csvRows = (rows || []).map(r => {
            const statusText = r.status === 'approved' ? 'مقبول ومفعل' : (r.status === 'rejected' ? 'مرفوض' : 'قيد الانتظار');
            const cleanName = (r.user_name || '').replace(/"/g, '""');
            const cleanEmail = (r.user_email || '').replace(/"/g, '""');
            const cleanReceipt = (r.receipt_number || '').replace(/"/g, '""');
            const dateStr = r.created_at ? new Date(r.created_at).toLocaleDateString('ar-DZ') : '-';

            return `"${r.id}","${cleanName}","${cleanEmail}","${r.level || ''}AS","${cleanReceipt}","${r.amount || 0}","${r.payment_method || 'CCP'}","${statusText}","${dateStr}"`;
        }).join('\n');

        const filename = `سجل_إثباتات_الدفع_${new Date().toISOString().slice(0,10)}.csv`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
        res.send('\uFEFF' + header + csvRows);
    });
});

// 3. Export Subscriptions Log CSV
router.get('/export/subscriptions', (req, res) => {
    db.all(`
        SELECT s.*, u.name as user_name, u.email as user_email, u.phone as user_phone
        FROM subscriptions s JOIN users u ON s.user_id = u.id
        ORDER BY s.id DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).send("Erreur d'exportation des abonnements");

        const header = 'رقم المعرف (#ID),اسم الطالب,البريد الإلكتروني,الهاتف,المستوى الدراسي,تاريخ التفعيل,تاريخ الانتهاء,الحالة\n';

        const csvRows = (rows || []).map(r => {
            const isExpired = r.expires_at && new Date(r.expires_at) <= new Date();
            const statusText = r.frozen_at ? 'مجمد' : (isExpired ? 'منتهي' : 'نشط ومفعل');
            const cleanName = (r.user_name || '').replace(/"/g, '""');
            const cleanEmail = (r.user_email || '').replace(/"/g, '""');
            const startDate = r.created_at ? new Date(r.created_at).toLocaleDateString('ar-DZ') : '-';
            const expDate = r.expires_at ? new Date(r.expires_at).toLocaleDateString('ar-DZ') : 'مفتوح';

            return `"${r.id}","${cleanName}","${cleanEmail}","${r.user_phone || ''}","${r.level}AS","${startDate}","${expDate}","${statusText}"`;
        }).join('\n');

        const filename = `سجل_الاشتراكات_${new Date().toISOString().slice(0,10)}.csv`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
        res.send('\uFEFF' + header + csvRows);
    });
});

// 4. Download Full Database Backup (MySQL & SQLite compatible)
const handleDatabaseBackup = (req, res) => {
    const fs = require('fs');
    const dbPath = path.resolve(__dirname, '../database.sqlite');

    // If SQLite file exists and has size:
    if (fs.existsSync(dbPath)) {
        try {
            const stats = fs.statSync(dbPath);
            if (stats.size > 1024) {
                const tempBackupPath = path.resolve(__dirname, `../temp_backup_${Date.now()}.sqlite`);
                fs.copyFileSync(dbPath, tempBackupPath);
                const downloadFileName = `backup-database-${new Date().toISOString().slice(0,10)}.sqlite`;
                return res.download(tempBackupPath, downloadFileName, (err) => {
                    if (fs.existsSync(tempBackupPath)) {
                        fs.unlink(tempBackupPath, () => {});
                    }
                });
            }
        } catch (err) {
            console.error('Error copying sqlite backup:', err);
        }
    }

    // Complete Dump for MySQL database (maths_boulakroune_local)
    const tables = [
        'users', 'courses', 'chapters', 'lessons', 'subscriptions',
        'plans', 'payment_proofs', 'settings', 'live_classes',
        'announcements', 'downloads', 'pages', 'coupons'
    ];
    
    const dumpData = {
        database_engine: 'MySQL',
        database_name: process.env.DB_NAME || 'maths_boulakroune_local',
        exported_at: new Date().toISOString(),
        tables: {}
    };

    let completed = 0;
    let hasError = false;

    tables.forEach(tableName => {
        db.all(`SELECT * FROM \`${tableName}\``, [], (err, rows) => {
            if (!hasError) {
                dumpData.tables[tableName] = rows || [];
                completed++;
                if (completed === tables.length) {
                    const filename = `backup-mysql-boulakroune_${new Date().toISOString().slice(0,10)}.json`;
                    res.setHeader('Content-Type', 'application/json; charset=utf-8');
                    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
                    res.send(JSON.stringify(dumpData, null, 2));
                }
            }
        });
    });
};

router.get('/settings/backup', handleDatabaseBackup);
router.post('/settings/backup', handleDatabaseBackup);
router.get('/backup/download', handleDatabaseBackup);

// Redirection automatique pour l'ancienne page staging
router.get('/staging', (req, res) => res.redirect('/admin'));

// Helper CSV Parser
function parseCSVContent(text) {
    if (text.charCodeAt(0) === 0xFEFF) {
        text = text.slice(1);
    }
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) return { header: [], rows: [] };

    const parseLine = (line) => {
        const result = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(cur);
                cur = '';
            } else {
                cur += char;
            }
        }
        result.push(cur);
        return result;
    };

    const header = parseLine(lines[0]).map(h => h.trim());
    const rows = lines.slice(1).map(l => parseLine(l));
    return { header, rows };
}

// 5. Restore Full Database Backup from JSON
router.post('/restore/database', dataUpload.single('backup_file'), async (req, res) => {
    const fs = require('fs');
    if (!req.file) {
        return res.redirect('/admin/settings?error=no_file');
    }

    try {
        const content = fs.readFileSync(req.file.path, 'utf8');
        const dump = JSON.parse(content);

        if (!dump || !dump.tables) {
            fs.unlink(req.file.path, () => {});
            return res.redirect('/admin/settings?error=invalid_backup_format');
        }

        // Process tables
        const tables = Object.keys(dump.tables);
        for (const tableName of tables) {
            const rows = dump.tables[tableName];
            if (Array.isArray(rows) && rows.length > 0) {
                for (const row of rows) {
                    const columns = Object.keys(row);
                    const values = Object.values(row);
                    const placeholders = columns.map(() => '?').join(', ');
                    const colNames = columns.map(c => `\`${c}\``).join(', ');
                    
                    const query = `REPLACE INTO \`${tableName}\` (${colNames}) VALUES (${placeholders})`;
                    await new Promise((resolve) => {
                        db.run(query, values, () => resolve());
                    });
                }
            }
        }

        fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?success=restore_db');
    } catch (err) {
        console.error('Error during database restore:', err);
        if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?error=restore_failed');
    }
});

// 6. Import Students & Subscriptions from CSV
router.post('/import/students', dataUpload.single('import_file'), async (req, res) => {
    const fs = require('fs');
    if (!req.file) {
        return res.redirect('/admin/settings?error=no_file');
    }

    try {
        const content = fs.readFileSync(req.file.path, 'utf8');
        const { rows } = parseCSVContent(content);

        const bcrypt = require('bcryptjs');
        const defaultHash = await bcrypt.hash('123456', 10);

        for (const r of rows) {
            if (r.length < 3) continue;
            const name = r[1] ? r[1].trim() : '';
            const email = r[2] ? r[2].trim() : '';
            const phone = r[3] ? r[3].trim() : '';
            const parentPhone = r[4] ? r[4].trim() : '';
            const wilaya = r[5] ? r[5].trim() : '';
            const exp1 = r[8] ? r[8].trim() : '';
            const exp2 = r[9] ? r[9].trim() : '';
            const exp3 = r[10] ? r[10].trim() : '';

            if (!email) continue;

            let user = await new Promise((resolve) => {
                db.get("SELECT id FROM users WHERE email = ?", [email], (err, row) => resolve(row));
            });

            let userId;
            if (!user) {
                const insertRes = await new Promise((resolve) => {
                    db.run(
                        "INSERT INTO users (name, email, password, role, phone, parent_phone, wilaya, is_verified) VALUES (?, ?, ?, 'student', ?, ?, ?, 1)",
                        [name || email.split('@')[0], email, defaultHash, phone, parentPhone, wilaya],
                        function() { resolve(this ? this.lastID : null); }
                    );
                });
                userId = insertRes;
            } else {
                userId = user.id;
                await new Promise((resolve) => {
                    db.run(
                        "UPDATE users SET name = COALESCE(NULLIF(?, ''), name), phone = COALESCE(NULLIF(?, ''), phone), parent_phone = COALESCE(NULLIF(?, ''), parent_phone), wilaya = COALESCE(NULLIF(?, ''), wilaya) WHERE id = ?",
                        [name, phone, parentPhone, wilaya, userId],
                        () => resolve()
                    );
                });
            }

            if (userId) {
                const now = new Date();
                const restoreSubLevel = async (levelStr, expDateStr) => {
                    if (!expDateStr || expDateStr === '-' || expDateStr.trim() === '') return;
                    let expDate = new Date();
                    expDate.setDate(expDate.getDate() + 365);

                    if (expDateStr !== 'مفتوح') {
                        let parsedDate = new Date(expDateStr);
                        if (isNaN(parsedDate.getTime()) && expDateStr.includes('/')) {
                            const parts = expDateStr.split('/');
                            if (parts.length === 3) {
                                if (parts[2].length === 4) {
                                    parsedDate = new Date(`${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`);
                                }
                            }
                        }
                        if (!isNaN(parsedDate.getTime())) {
                            expDate = parsedDate;
                        }
                    }

                    await new Promise((resolve) => {
                        db.run(
                            "REPLACE INTO subscriptions (user_id, level, created_at, expires_at, status) VALUES (?, ?, ?, ?, 'active')",
                            [userId, levelStr, now.toISOString(), expDate.toISOString()],
                            () => resolve()
                        );
                    });
                };

                await restoreSubLevel('1', exp1);
                await restoreSubLevel('2', exp2);
                await restoreSubLevel('3', exp3);
            }
        }

        fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?success=import_students');
    } catch (err) {
        console.error('Error during students import:', err);
        if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?error=import_failed');
    }
});

// 7. Import Payments Log from CSV
router.post('/import/payments', dataUpload.single('import_file'), async (req, res) => {
    const fs = require('fs');
    if (!req.file) {
        return res.redirect('/admin/settings?error=no_file');
    }

    try {
        const content = fs.readFileSync(req.file.path, 'utf8');
        const { rows } = parseCSVContent(content);

        for (const r of rows) {
            if (r.length < 5) continue;
            const email = r[2] ? r[2].trim() : '';
            const level = r[3] ? r[3].replace(/[^\d]/g, '').trim() : '';
            const receipt = r[4] ? r[4].trim() : '';
            const amount = parseFloat(r[5]) || 0;
            const method = r[6] ? r[6].trim() : 'CCP';
            const statusText = r[7] ? r[7].trim() : '';
            const status = statusText.includes('مقبول') ? 'approved' : (statusText.includes('مرفوض') ? 'rejected' : 'pending');

            if (!email || !receipt) continue;

            const user = await new Promise((resolve) => {
                db.get("SELECT id FROM users WHERE email = ?", [email], (err, row) => resolve(row));
            });

            if (user) {
                await new Promise((resolve) => {
                    db.run(
                        "REPLACE INTO payment_proofs (user_id, course_level, amount, payment_method, receipt_number, status) VALUES (?, ?, ?, ?, ?, ?)",
                        [user.id, level || '1', amount, method, receipt, status],
                        () => resolve()
                    );
                });
            }
        }

        fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?success=import_payments');
    } catch (err) {
        console.error('Error importing payments:', err);
        if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
        res.redirect('/admin/settings?error=import_failed');
    }
});

module.exports = router;
