/**
 * models/db.js — Dual Engine Database Driver (MySQL & SQLite)
 * 
 * Mode Portable Démo : DB_DRIVER=sqlite (Aucune installation / serveur MySQL requis)
 * Mode Production / WAMP : DB_DRIVER=mysql (par défaut si DB_HOST configuré)
 */

require('dotenv').config();
const path = require('path');
const bcrypt = require('bcryptjs');

const isSqlite = process.env.DB_DRIVER === 'sqlite' || !process.env.DB_HOST;

let db;

if (isSqlite) {
    // =========================================================================
    // 1. MOTEUR SQLITE (PORTABLE SANS INSTALLATION)
    // =========================================================================
    const sqlite3 = require('sqlite3').verbose();
    const dbPath = path.resolve(__dirname, process.env.SQLITE_PATH || '../database.sqlite');
    
    console.log(`📂 [DB] Utilisation du moteur SQLite Portable : ${dbPath}`);
    const sqliteDb = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error("❌ Erreur de connexion à la base SQLite:", err.message);
        } else {
            console.log("✅ Connecté avec succès à la base SQLite.");
            sqliteDb.run("PRAGMA journal_mode = WAL;");
            sqliteDb.run("PRAGMA synchronous = NORMAL;");
            sqliteDb.run("PRAGMA busy_timeout = 5000;");
            initializeSqliteDatabase();
        }
    });

    // Transformateur SQL pour convertir les requêtes MySQL vers SQLite
    function transformToSqlite(sql) {
        if (!sql) return '';
        return sql
            .replace(/DATE_ADD\s*\(\s*NOW\(\)\s*,\s*INTERVAL\s+([0-9]+)\s+DAY\s*\)/gi, "datetime('now', '+$1 days')")
            .replace(/DATE_ADD\s*\(\s*NOW\(\)\s*,\s*INTERVAL\s+\?\s+DAY\s*\)/gi, "datetime('now', '+' || ? || ' days')")
            .replace(/NOW\(\)\s*\+\s*INTERVAL\s+([0-9]+)\s+DAY/gi, "datetime('now', '+$1 days')")
            .replace(/NOW\(\)\s*\+\s*INTERVAL\s+\?\s+DAY/gi, "datetime('now', '+' || ? || ' days')")
            .replace(/NOW\(\)\s*\+\s*INTERVAL\s+([0-9]+)\s+HOUR/gi, "datetime('now', '+$1 hours')")
            .replace(/DATE_SUB\s*\(\s*NOW\(\)\s*,\s*INTERVAL\s+([0-9]+)\s+DAY\s*\)/gi, "datetime('now', '-$1 days')")
            .replace(/NOW\(\)\s*-\s*INTERVAL\s+([0-9]+)\s+DAY/gi, "datetime('now', '-$1 days')")
            .replace(/NOW\(\)\s*-\s*INTERVAL\s+([0-9]+)\s+HOUR/gi, "datetime('now', '-$1 hours')")
            .replace(/\bNOW\(\)/gi, "datetime('now')")
            .replace(/\bRAND\(\)/gi, "RANDOM()")
            .replace(/\bINSERT\s+IGNORE\s+INTO\b/gi, "INSERT OR IGNORE INTO")
            .replace(/\bINSERT\s+INTO\s+settings\s*\(\s*`?key`?\s*,\s*value\s*\)\s*VALUES\s*\(\s*\?\s*,\s*\?\s*\)\s*ON\s+DUPLICATE\s+KEY\s+UPDATE\s+value\s*=\s*VALUES\s*\(\s*value\s*\)/gi, "INSERT OR REPLACE INTO settings (`key`, value) VALUES (?, ?)")
            .replace(/ON\s+DUPLICATE\s+KEY\s+UPDATE\s+expires_at\s*=\s*VALUES\(expires_at\)[^;]*/gi, "")
            .replace(/ON\s+DUPLICATE\s+KEY\s+UPDATE[^;]*/gi, "");
    }

    db = {
        driver: 'sqlite',
        run(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            const cleanSql = transformToSqlite(sql);
            sqliteDb.run(cleanSql, params, function(err) {
                if (err) return callback.call(this || {}, err);
                callback.call(
                    { lastID: this.lastID, changes: this.changes },
                    null
                );
            });
        },

        get(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            const cleanSql = transformToSqlite(sql);
            sqliteDb.get(cleanSql, params, function(err, row) {
                if (err) return callback(err);
                callback(null, row || null);
            });
        },

        all(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            const cleanSql = transformToSqlite(sql);
            sqliteDb.all(cleanSql, params, function(err, rows) {
                if (err) return callback(err);
                callback(null, rows || []);
            });
        },

        runAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.run(sql, params, function(err) {
                    if (err) reject(err);
                    else resolve(this);
                });
            });
        },

        getAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.get(sql, params, (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            });
        },

        allAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.all(sql, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            });
        },

        pool: {
            promise: () => ({
                query: async (sql, params) => {
                    return new Promise((resolve, reject) => {
                        db.all(sql, params, (err, rows) => {
                            if (err) reject(err);
                            else resolve([rows, []]);
                        });
                    });
                }
            })
        }
    };

    function runAsync(sql, params = []) {
        return new Promise((resolve, reject) => {
            sqliteDb.run(transformToSqlite(sql), params, function(err) {
                if (err) reject(err);
                else resolve(this);
            });
        });
    }

    function getAsync(sql, params = []) {
        return new Promise((resolve, reject) => {
            sqliteDb.get(transformToSqlite(sql), params, function(err, row) {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    async function initializeSqliteDatabase() {
        console.log("📦 Initialisation des tables SQLite...");
        try {
            await runAsync("PRAGMA foreign_keys = OFF;");

            // 1. Users
            await runAsync(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'student',
                phone TEXT,
                wilaya TEXT,
                level TEXT,
                is_verified INTEGER DEFAULT 1,
                verification_token TEXT,
                verification_expires TEXT,
                reset_token TEXT,
                reset_expires TEXT,
                xp_points INTEGER DEFAULT 0,
                parent_phone TEXT,
                parent_pin TEXT,
                session_token TEXT,
                max_devices INTEGER DEFAULT 2,
                device_fingerprint TEXT,
                qr_token TEXT,
                group_id INTEGER
            )`);

            // 1.5. Student Groups
            await runAsync(`CREATE TABLE IF NOT EXISTS student_groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                level TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 2. Courses
            await runAsync(`CREATE TABLE IF NOT EXISTS courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                level TEXT NOT NULL,
                image TEXT
            )`);

            // 3. Chapters
            await runAsync(`CREATE TABLE IF NOT EXISTS chapters (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                course_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                order_index INTEGER DEFAULT 0
            )`);

            // 4. Lessons
            await runAsync(`CREATE TABLE IF NOT EXISTS lessons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                course_id INTEGER,
                title TEXT NOT NULL,
                video_url TEXT,
                pdf_url TEXT,
                simulation_url TEXT,
                chapter_id INTEGER,
                order_index INTEGER DEFAULT 0,
                drip_days INTEGER DEFAULT 0
            )`);

            // 5. Subscriptions
            await runAsync(`CREATE TABLE IF NOT EXISTS subscriptions (
                user_id INTEGER,
                level TEXT,
                expires_at TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                tier TEXT DEFAULT 'gold',
                status TEXT DEFAULT 'active',
                start_date TEXT,
                price_paid REAL DEFAULT 0,
                auto_renew INTEGER DEFAULT 0,
                frozen_at TEXT,
                PRIMARY KEY (user_id, level)
            )`);

            // 6. Plans
            await runAsync(`CREATE TABLE IF NOT EXISTS plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                level TEXT UNIQUE NOT NULL,
                price REAL NOT NULL,
                description TEXT,
                max_subscribers INTEGER DEFAULT 50,
                tier TEXT DEFAULT 'gold',
                duration_days INTEGER DEFAULT 365,
                badge TEXT,
                features_json TEXT
            )`);

            // 7. Pages
            await runAsync(`CREATE TABLE IF NOT EXISTS pages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                slug TEXT UNIQUE NOT NULL,
                html TEXT,
                css TEXT,
                lang TEXT DEFAULT 'ar',
                lang_parent_id INTEGER,
                seo_title TEXT,
                seo_description TEXT,
                seo_keywords TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 8. Page versions
            await runAsync(`CREATE TABLE IF NOT EXISTS page_versions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                page_id INTEGER NOT NULL,
                html TEXT,
                css TEXT,
                label TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 9. Builder images
            await runAsync(`CREATE TABLE IF NOT EXISTS builder_images (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT,
                url TEXT,
                size INTEGER,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 10. Downloads
            await runAsync(`CREATE TABLE IF NOT EXISTS downloads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                level TEXT NOT NULL,
                file_url TEXT NOT NULL,
                is_free INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 11. Payment proofs
            await runAsync(`CREATE TABLE IF NOT EXISTS payment_proofs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                course_level TEXT,
                amount REAL,
                payment_method TEXT,
                receipt_image TEXT,
                receipt_number TEXT UNIQUE,
                status TEXT DEFAULT 'pending',
                ocr_data TEXT,
                coupon_code TEXT,
                original_amount REAL,
                discount_amount REAL DEFAULT 0,
                tier TEXT DEFAULT 'gold',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 12. Lesson progress
            await runAsync(`CREATE TABLE IF NOT EXISTS lesson_progress (
                user_id INTEGER,
                lesson_id INTEGER,
                completed_at TEXT DEFAULT (datetime('now')),
                PRIMARY KEY (user_id, lesson_id)
            )`);

            // 13. Quizzes
            await runAsync(`CREATE TABLE IF NOT EXISTS quizzes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lesson_id INTEGER,
                question TEXT NOT NULL,
                option_a TEXT NOT NULL,
                option_b TEXT NOT NULL,
                option_c TEXT NOT NULL,
                option_d TEXT NOT NULL,
                correct_option TEXT NOT NULL
            )`);

            // 14. Quiz attempts
            await runAsync(`CREATE TABLE IF NOT EXISTS quiz_attempts (
                user_id INTEGER,
                lesson_id INTEGER,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                completed_at TEXT DEFAULT (datetime('now')),
                PRIMARY KEY (user_id, lesson_id)
            )`);

            // 15. Comments
            await runAsync(`CREATE TABLE IF NOT EXISTS comments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lesson_id INTEGER,
                user_id INTEGER,
                content TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 16. Announcements
            await runAsync(`CREATE TABLE IF NOT EXISTS announcements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                level TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 17. Live classes
            await runAsync(`CREATE TABLE IF NOT EXISTS live_classes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                level TEXT NOT NULL,
                live_url TEXT NOT NULL,
                meeting_id TEXT,
                meeting_passcode TEXT,
                scheduled_at TEXT NOT NULL,
                is_active INTEGER DEFAULT 1,
                subject TEXT,
                teacher_name TEXT,
                replay_url TEXT,
                materials_url TEXT
            )`);

            // 18. Invitations
            await runAsync(`CREATE TABLE IF NOT EXISTS invitations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_id INTEGER,
                recipient_email TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 19. Lesson notes
            await runAsync(`CREATE TABLE IF NOT EXISTS lesson_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                lesson_id INTEGER NOT NULL,
                timestamp_seconds INTEGER DEFAULT 0,
                content TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 20. User streaks
            await runAsync(`CREATE TABLE IF NOT EXISTS user_streaks (
                user_id INTEGER PRIMARY KEY,
                current_streak INTEGER DEFAULT 1,
                last_activity_date TEXT NOT NULL
            )`);

            // 21. User badges
            await runAsync(`CREATE TABLE IF NOT EXISTS user_badges (
                user_id INTEGER,
                badge_key TEXT NOT NULL,
                earned_at TEXT DEFAULT (datetime('now')),
                PRIMARY KEY(user_id, badge_key)
            )`);

            // 22. Notifications
            await runAsync(`CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                type TEXT DEFAULT 'info',
                link TEXT,
                is_read INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 23. Parent reports
            await runAsync(`CREATE TABLE IF NOT EXISTS parent_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                summary TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 24. Settings
            await runAsync(`CREATE TABLE IF NOT EXISTS settings (
                \`key\` TEXT PRIMARY KEY,
                value TEXT,
                updated_at TEXT DEFAULT (datetime('now'))
            )`);

            // 25. Live attendance
            await runAsync(`CREATE TABLE IF NOT EXISTS live_attendance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                session_id INTEGER,
                session_title TEXT NOT NULL,
                session_type TEXT DEFAULT 'online',
                session_date TEXT DEFAULT (datetime('now')),
                status TEXT DEFAULT 'attended',
                duration_minutes INTEGER DEFAULT 60,
                remark TEXT,
                whatsapp_sent_at TEXT,
                check_in_time TEXT,
                scanned_via TEXT DEFAULT 'manual',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 26. Attendance sessions
            await runAsync(`CREATE TABLE IF NOT EXISTS attendance_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                session_type TEXT DEFAULT 'in_person',
                level TEXT NOT NULL,
                session_date TEXT NOT NULL,
                duration_minutes INTEGER DEFAULT 60,
                location_or_link TEXT,
                teacher_notes TEXT,
                qr_secret_token TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 27. Attendance excuses
            await runAsync(`CREATE TABLE IF NOT EXISTS attendance_excuses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attendance_id INTEGER,
                user_id INTEGER NOT NULL,
                session_id INTEGER,
                reason TEXT NOT NULL,
                attachment_url TEXT,
                status TEXT DEFAULT 'pending',
                admin_reply TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 28. Coupons
            await runAsync(`CREATE TABLE IF NOT EXISTS coupons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                discount_type TEXT NOT NULL DEFAULT 'percent',
                discount_value REAL NOT NULL,
                max_uses INTEGER DEFAULT 0,
                used_count INTEGER DEFAULT 0,
                expires_at TEXT,
                status TEXT DEFAULT 'active',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 29. Coupon logs
            await runAsync(`CREATE TABLE IF NOT EXISTS coupon_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                coupon_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                used_at TEXT DEFAULT (datetime('now'))
            )`);

            // 30. Subscription history
            await runAsync(`CREATE TABLE IF NOT EXISTS subscription_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                level TEXT NOT NULL,
                action TEXT NOT NULL,
                amount REAL DEFAULT 0,
                coupon_code TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 31. Assignments
            await runAsync(`CREATE TABLE IF NOT EXISTS assignments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                statement TEXT NOT NULL,
                model_solution TEXT,
                level TEXT NOT NULL,
                lesson_id INTEGER,
                max_score REAL DEFAULT 20.00,
                due_date TEXT,
                attachment_url TEXT,
                model_solution_pdf TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 32. Assignment submissions
            await runAsync(`CREATE TABLE IF NOT EXISTS assignment_submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                assignment_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                student_answer TEXT,
                attachment_url TEXT,
                score REAL,
                ai_feedback_json TEXT,
                status TEXT DEFAULT 'pending_ai',
                submitted_at TEXT DEFAULT (datetime('now')),
                graded_at TEXT
            )`);

            // 33. Mock exams
            await runAsync(`CREATE TABLE IF NOT EXISTS mock_exams (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                level TEXT NOT NULL,
                pdf_url TEXT,
                model_solution_pdf TEXT,
                model_solution_text TEXT,
                duration_minutes INTEGER DEFAULT 120,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 34. Mock exam submissions
            await runAsync(`CREATE TABLE IF NOT EXISTS mock_exam_submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                mock_exam_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                attachment_url TEXT,
                score REAL,
                ai_feedback_json TEXT,
                status TEXT DEFAULT 'pending_ai',
                submitted_at TEXT DEFAULT (datetime('now')),
                graded_at TEXT
            )`);

            // 35. Flashcards
            await runAsync(`CREATE TABLE IF NOT EXISTS flashcards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                lesson_id INTEGER,
                level TEXT DEFAULT 'all',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 36. Teacher users
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                phone TEXT,
                wilaya TEXT,
                school_name TEXT,
                teaching_levels TEXT DEFAULT 'all',
                is_verified INTEGER DEFAULT 1,
                verification_token TEXT,
                reset_token TEXT,
                reset_expires TEXT,
                session_token TEXT,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 37. Teacher plans
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                price REAL NOT NULL,
                duration_days INTEGER DEFAULT 365,
                badge TEXT,
                features_json TEXT,
                is_active INTEGER DEFAULT 1
            )`);

            // 38. Teacher subscriptions
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_subscriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                teacher_id INTEGER NOT NULL,
                plan_id INTEGER NOT NULL,
                plan_code TEXT,
                starts_at TEXT DEFAULT (datetime('now')),
                expires_at TEXT,
                status TEXT DEFAULT 'active',
                price_paid REAL DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 39. Teacher documents
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                level TEXT NOT NULL DEFAULT '3AS',
                unit TEXT NOT NULL DEFAULT 'عام',
                doc_type TEXT NOT NULL DEFAULT 'exam',
                pdf_file TEXT,
                source_file TEXT,
                is_vip INTEGER DEFAULT 0,
                download_count INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 40. Teacher payments
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                teacher_id INTEGER NOT NULL,
                plan_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                payment_method TEXT DEFAULT 'baridimob',
                receipt_image TEXT,
                receipt_number TEXT,
                notes TEXT,
                status TEXT DEFAULT 'pending',
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // 41. Teacher downloads log
            await runAsync(`CREATE TABLE IF NOT EXISTS teacher_downloads_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                teacher_id INTEGER NOT NULL,
                document_id INTEGER NOT NULL,
                file_type TEXT DEFAULT 'pdf',
                downloaded_at TEXT DEFAULT (datetime('now'))
            )`);

            // 42. Student Competencies Tree
            await runAsync(`CREATE TABLE IF NOT EXISTS student_competencies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                competency_key TEXT NOT NULL,
                level TEXT NOT NULL,
                status TEXT DEFAULT 'in_progress',
                updated_at TEXT DEFAULT (datetime('now')),
                UNIQUE(user_id, competency_key)
            )`);

            // 43. Guided Exercise Progress
            await runAsync(`CREATE TABLE IF NOT EXISTS guided_exercise_progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                exercise_id TEXT NOT NULL,
                status TEXT DEFAULT 'completed',
                hints_used INTEGER DEFAULT 0,
                updated_at TEXT DEFAULT (datetime('now')),
                UNIQUE(user_id, exercise_id)
            )`);

            // 44. Student Study Plans
            await runAsync(`CREATE TABLE IF NOT EXISTS student_study_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                day_of_week INTEGER NOT NULL,
                time_slot TEXT DEFAULT '18:00 - 19:30',
                subject_topic TEXT NOT NULL,
                task_type TEXT DEFAULT 'lesson',
                is_completed INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )`);

            // --- SEEDING DES DONNEES PAR DEFAUT (COMPTES & CONTENU) ---
            const defaultAdminPass = process.env.ADMIN_PASSWORD || 'Boulakroune#Maths2026!Secured';
            const adminPassHash = await bcrypt.hash(defaultAdminPass, 10);
            const adminEmail = process.env.ADMIN_EMAIL || 'admin@boulakroune-maths.dz';

            // Comptes Administrateur (Principal & Comptes de secours/co-animation)
            const adminAccounts = [
                ['الأستاذة بولقرون (Admin)', adminEmail],
                ['الأستاذة بولقرون (Admin 2)', 'admin2@boulakroune-maths.dz'],
                ['الأستاذة بولقرون (Admin Secours)', 'contact@maths-boulakroune.com'],
                ['الأستاذة بولقرون (Admin)', 'admin@minassati.com']
            ];
            for (const [admName, admEmail] of adminAccounts) {
                await runAsync(
                    "INSERT OR IGNORE INTO users (name, email, password, role, is_verified) VALUES (?, ?, ?, 'admin', 1)",
                    [admName, admEmail, adminPassHash]
                );
            }

            // Comptes de démonstration uniquement hors production
            if (process.env.NODE_ENV !== 'production') {
                const studentPassHash = await bcrypt.hash('123456', 10);
                const teacherPassHash = await bcrypt.hash('prof123', 10);

                await runAsync(
                    "INSERT OR IGNORE INTO users (name, email, password, role, phone, parent_phone, parent_pin, level, is_verified, xp_points) VALUES (?, ?, ?, 'student', ?, ?, ?, '3', 1, 350)",
                    ['طالب تجريبي (بكالوريا)', 'etudiant@demo.com', studentPassHash, '0661000000', '0770000000', '4829']
                );

                await runAsync(
                    "INSERT OR IGNORE INTO teacher_users (name, email, password, phone, wilaya, school_name, teaching_levels, is_verified) VALUES (?, ?, ?, ?, ?, ?, 'all', 1)",
                    ['الأستاذ محمد (أستاذ رياضيات)', 'prof@demo.com', teacherPassHash, '0555123456', 'الجزائر العاصمة', 'ثانوية الرياضيات بالقبة']
                );
            }

            // Plans d'abonnement étudiants
            await runAsync(
                "INSERT OR IGNORE INTO plans (level, price, description, max_subscribers, tier, duration_days) VALUES (?, ?, ?, ?, ?, ?)",
                ['3', 3000.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الثالثة ثانوي (بكالوريا)', 999999, 'gold', 365]
            );
            await runAsync(
                "INSERT OR IGNORE INTO plans (level, price, description, max_subscribers, tier, duration_days) VALUES (?, ?, ?, ?, ?, ?)",
                ['2', 2500.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الثانية ثانوي', 999999, 'gold', 365]
            );
            await runAsync(
                "INSERT OR IGNORE INTO plans (level, price, description, max_subscribers, tier, duration_days) VALUES (?, ?, ?, ?, ?, ?)",
                ['1', 1500.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الأولى ثانوي', 999999, 'silver', 365]
            );
            await runAsync(
                "INSERT OR IGNORE INTO plans (level, price, description, max_subscribers, tier, duration_days) VALUES (?, ?, ?, ?, ?, ?)",
                ['live', 1000.00, 'أطلب حصتك الفردية المباشرة في الرياضيات', 999999, 'gold', 30]
            );

            // Plans enseignants
            const defaultTeacherPlans = [
                {
                    code: 'bac_pack',
                    title: 'باك الاحترافي للرياضيات (3AS)',
                    description: 'وصول شامل لجميع مواضيع البكالوريا التجريبية، الفروض الفصلية، المذكرات وسلاسل التمارين بالحلول النموذجية للطور النهائي.',
                    price: 3500.00,
                    duration_days: 365,
                    badge: 'الأكثر طلباً',
                    features: JSON.stringify([
                        'مواضيع فروض واختبارات فصليّة جاهزة للطباعة (PDF)',
                        'مذكرات بيداغوجية كاملة لجميع محاور الرياضيات 3AS',
                        'سلاسل تمارين ومسائل مصنفة حسب الأفكار مع حلول مفصلة',
                        'أعمال موجهة وتمارين تفاعلية بالـ LaTeX',
                        'تحديثات وإضافات مستمرة طيلة الموسم الدراسي'
                    ])
                },
                {
                    code: 'full_secondary',
                    title: 'الشامل للطور الثانوي (1AS + 2AS + 3AS)',
                    description: 'باقة شاملة لكل سنوات التعليم الثانوي (الأولى، الثانية، والثالثة ثانوي). جميع المذكرات، الفروض، والاختبارات الفصلية.',
                    price: 5500.00,
                    duration_days: 365,
                    badge: 'توفير استثنائي',
                    features: JSON.stringify([
                        'كل محتويات باقة البكالوريا 3AS',
                        'فروض واختبارات ومذكرات السنة الأولى والثانية ثانوي',
                        'أعمال موجهة وتمارين إدماجية مع بطاقات التلميذ والأستاذ',
                        'سلالم تنقيط رسمية وشبكات تقويم معياري',
                        'دعم فني مباشر وسرعة تحميل فائقة'
                    ])
                },
                {
                    code: 'vip_editable',
                    title: 'الباقة البلاتينية VIP',
                    description: 'الحل الأمثل للأستاذ: تحميل جميع المواضيع والمذكرات بصيغة Word (.docx) و LaTeX مفتوحة المصدر لتعديل الأسماء وشعار الثانوية بحرية.',
                    price: 8500.00,
                    duration_days: 365,
                    badge: 'VIP ملفات Word مفتوحة',
                    features: JSON.stringify([
                        'تحميل مباشر بصيغة Word (.docx) قابلة للتعديل 100%',
                        'إمكانية تغيير العناوين، سلم التنقيط، وشعار المؤسسة',
                        'مذكرات ودفاتر نصوص رقمية جاهزة للتعديل والطباعة',
                        'أولوية في تحميل مواضيع البكالوريا التجريبية الحصرية',
                        'أولوية الدعم الفني والحصول على الملحقات الجديدة فوراً'
                    ])
                }
            ];

            for (const tp of defaultTeacherPlans) {
                await runAsync(
                    `INSERT OR REPLACE INTO teacher_plans (code, title, description, price, duration_days, badge, features_json) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [tp.code, tp.title, tp.description, tp.price, tp.duration_days, tp.badge, tp.features]
                );
            }

            if (process.env.NODE_ENV !== 'production') {
                // Activer abonnement élève démo pour 3AS
                const demoStudent = await getAsync("SELECT id FROM users WHERE email = 'etudiant@demo.com'");
                if (demoStudent) {
                    await runAsync(
                        "INSERT OR REPLACE INTO subscriptions (user_id, level, expires_at, tier, status) VALUES (?, '3', datetime('now', '+365 days'), 'gold', 'active')",
                        [demoStudent.id]
                    );
                }

                // Activer abonnement enseignant démo
                const demoTeacher = await getAsync("SELECT id FROM teacher_users WHERE email = 'prof@demo.com'");
                const vipPlan = await getAsync("SELECT id FROM teacher_plans WHERE code = 'vip_editable'");
                if (demoTeacher && vipPlan) {
                    await runAsync(
                        "INSERT OR REPLACE INTO teacher_subscriptions (teacher_id, plan_id, plan_code, expires_at, status) VALUES (?, ?, 'vip_editable', datetime('now', '+365 days'), 'active')",
                        [demoTeacher.id, vipPlan.id]
                    );
                }
            }

            // Flashcards par défaut (Mathématiques)
            const flashRow = await getAsync("SELECT COUNT(*) as cnt FROM flashcards");
            if (!flashRow || flashRow.cnt === 0) {
                const defaultFlashcards = [
                    { q: "ما هي مبرهنة القيم المتوسطة (TVI) للدالة المستمرة؟", a: "إذا كانت f دالة مستمرة ورتيبة تماماً على [a, b] وكان k محصوراً بين f(a) و f(b)، فإن المعادلة f(x) = k تقبل حلاً وحيداً α في المجال [a, b].", level: "3" },
                    { q: "ما هي النهايات الشهيرة للتزايد المقارن للدالة الأسية؟", a: "عند +∞: lim (e^x / x^n) = +∞\nوعند -∞: lim (x^n · e^x) = 0 من أجل كل عدد طبيعي n.", level: "3" },
                    { q: "ما هي عبارة الحد العام ومجموع متتالية حسابية أساسها r؟", a: "عبارة الحد العام: u_n = u_p + (n - p)r\nالمجموع: S = (عدد الحدود) × (الحد الأول + الحد الأخير) / 2.", level: "all" },
                    { q: "ما هي عبارة الحد العام ومجموع متتالية هندسية أساسها q ≠ 1؟", a: "عبارة الحد العام: u_n = u_p × q^(n - p)\nالمجموع: S = الحد الأول × (1 - q^(عدد الحدود)) / (1 - q).", level: "all" },
                    { q: "ما هي معادلة المماس (T) لمنحنى الدالة f عند الفاصلة x0؟", a: "معادلة المماس هي:\ny = f'(x0)(x - x0) + f(x0)", level: "2" },
                    { q: "متى نقول عن حدثين A و B أنهما مستقلان في الاحتمالات؟", a: "يكون الحدثان A و B مستقلين إذا وفقط إذا كان:\nP(A ∩ B) = P(A) × P(B)", level: "3" },
                    { q: "ما هو الشكل المثلثي والشكل الأسي للعدد المركب غير المعدوم z؟", a: "الشكل المثلثي: z = r(cos θ + i sin θ)\nالشكل الأسي: z = r · e^(iθ) حيث r = |z| و θ = arg(z).", level: "3" },
                    { q: "ما هي مشتقة الدالة المركبة ln(u(x)) و e^(u(x))؟", a: "مشتقة ln(u(x)) هي: u'(x) / u(x)\nومشتقة e^(u(x)) هي: u'(x) · e^(u(x)).", level: "3" }
                ];
                for (const fc of defaultFlashcards) {
                    await runAsync("INSERT INTO flashcards (question, answer, level) VALUES (?, ?, ?)", [fc.q, fc.a, fc.level]);
                }
            }

            // Documents Enseignants par défaut (Mathématiques)
            const docRows = await getAsync("SELECT COUNT(*) as cnt FROM teacher_documents");
            if (!docRows || docRows.cnt === 0) {
                const sampleDocs = [
                    {
                        title: "فرض الفصل الأول في الرياضيات - الدوال العددية والأسية (نموذج 2026)",
                        description: "موضوع مقترح عالي الجودة مع سلم التنقيط المفصل، موجه لأساتذة 3AS علوم تجريبية، رياضيات وتقني رياضي.",
                        level: "3AS",
                        unit: "الدوال العددية والأسية",
                        doc_type: "exam",
                        pdf_file: "/uploads/teachers_docs/sample_devoir_3as_ch1.pdf",
                        source_file: "/uploads/teachers_docs/sample_devoir_3as_ch1.docx",
                        is_vip: 0
                    },
                    {
                        title: "المذكرة البيداغوجية الشاملة: المحور 01 - النهايات، الاستمرارية والاشتقاقية",
                        description: "مذكرة وزارية مفصلة تشمل مؤشرات الكفاءة، الوضعيات الانطلاقية، والأعمال الموجهة مع وثيقة الأستاذ والتلميذ.",
                        level: "3AS",
                        unit: "الدوال العددية",
                        doc_type: "fiche_pedagogique",
                        pdf_file: "/uploads/teachers_docs/fiche_pedagogique_u1_3as.pdf",
                        source_file: "/uploads/teachers_docs/fiche_pedagogique_u1_3as.docx",
                        is_vip: 1
                    },
                    {
                        title: "امتحان تجريبي كامل بكالوريا 2026 في الرياضيات - الموضوع الأول والثاني مع التصحيح وسلم التنقيط",
                        description: "موضوع متكامل يشمل الدوال، المتتاليات، الاحتمالات، والأعداد المركبة مع ملف Word قابل للتعديل كاملاً.",
                        level: "3AS",
                        unit: "عام - مواضيع شاملة",
                        doc_type: "exam",
                        pdf_file: "/uploads/teachers_docs/bac_blanc_complet_2026.pdf",
                        source_file: "/uploads/teachers_docs/bac_blanc_complet_2026.docx",
                        is_vip: 1
                    }
                ];
                for (const doc of sampleDocs) {
                    await runAsync(
                        `INSERT INTO teacher_documents (title, description, level, unit, doc_type, pdf_file, source_file, is_vip)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [doc.title, doc.description, doc.level, doc.unit, doc.doc_type, doc.pdf_file, doc.source_file, doc.is_vip]
                    );
                }
            }

            // Cours & leçons de démonstration si vide (Mathématiques)
            const courseRow = await getAsync("SELECT COUNT(*) as cnt FROM courses");
            if (!courseRow || courseRow.cnt === 0) {
                await runAsync("INSERT OR IGNORE INTO courses (id, title, description, level, image) VALUES (1, 'الرياضيات - السنة 3 ثانوي (بكالوريا)', 'برنامج الرياضيات الكامل (الدوال، المتتاليات، الاحتمالات، الأعداد المركبة) مع الشروحات وحلول البكالوريات بالتفصيل', '3', '/images/maths_hero_study.webp')");
                await runAsync("INSERT OR IGNORE INTO courses (id, title, description, level, image) VALUES (2, 'الرياضيات - السنة 2 ثانوي', 'دروس وتمارين الاشتقاقية، المتتاليات، الاحتمالات والمرجح للمرحلة الثانوية', '2', '/images/bac_hero_banner.jpg')");
                await runAsync("INSERT OR IGNORE INTO courses (id, title, description, level, image) VALUES (3, 'الرياضيات - السنة 1 ثانوي (جذع مشترك)', 'مدخل شامل للحساب، الدوال المرجعية، والهندسة المستوية للطور الثانوي', '1', '/images/algerian_students_hero.webp')");

                // Chapitres
                await runAsync("INSERT OR IGNORE INTO chapters (id, course_id, title, order_index) VALUES (1, 1, 'المحور الأول: الدوال العددية، الأسية واللوغاريتمية', 1)");
                await runAsync("INSERT OR IGNORE INTO chapters (id, course_id, title, order_index) VALUES (2, 1, 'المحور الثاني: المتتاليات العددية والبرهان بالتراجع', 2)");
                await runAsync("INSERT OR IGNORE INTO chapters (id, course_id, title, order_index) VALUES (3, 1, 'المحور الثالث: الاحتمالات والأعداد المركبة', 3)");

                // Leçons
                await runAsync("INSERT OR IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (1, 1, 1, 'الدرس 01: النهايات، الاستمرارية ومبرهنة القيم المتوسطة', '', '', 1)");
                await runAsync("INSERT OR IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (2, 1, 1, 'الدرس 02: الدالة الأسية النيبيرية والخواص الجبرية والنهايات الشهيرة', '', '', 2)");
                await runAsync("INSERT OR IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (3, 1, 2, 'الدرس 03: المتتاليات الحسابية والهندسية ودراسة اتجاه التغير', '', '', 3)");

                // Quiz démo
                await runAsync("INSERT OR IGNORE INTO quizzes (lesson_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES (1, 'ما هي نهاية الدالة f(x) = x · e^(-x) عند +∞؟', '0', '+∞', '1', '-∞', 'a')");
                await runAsync("INSERT OR IGNORE INTO quizzes (lesson_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES (1, 'ما هي مشتقة الدالة f(x) = ln(x² + 1) على R؟', '2x / (x² + 1)', '1 / (x² + 1)', '2x', '2 / x', 'a')");
            }

            // Migrations colonnes additionnelles (SQLite)
            for (const alterSql of [
                "ALTER TABLE users ADD COLUMN qr_token TEXT",
                "ALTER TABLE live_attendance ADD COLUMN check_in_time TEXT",
                "ALTER TABLE live_attendance ADD COLUMN scanned_via TEXT DEFAULT 'manual'",
                "ALTER TABLE attendance_sessions ADD COLUMN qr_secret_token TEXT",
                "ALTER TABLE pages ADD COLUMN seo_title TEXT",
                "ALTER TABLE pages ADD COLUMN seo_description TEXT",
                "ALTER TABLE pages ADD COLUMN seo_keywords TEXT"
            ]) {
                try { await runAsync(alterSql); } catch (_err) { /* column may already exist */ }
            }

            // Génération de qr_token pour les élèves qui n'en ont pas
            try {
                const unassignedStudents = await new Promise((resolve) => {
                    sqliteDb.all("SELECT id, email FROM users WHERE qr_token IS NULL OR qr_token = ''", [], (err, rows) => resolve(rows || []));
                });
                for (const stu of unassignedStudents) {
                    const token = `MB-${stu.id}-${require('crypto').randomBytes(6).toString('hex').toUpperCase()}`;
                    await runAsync("UPDATE users SET qr_token = ? WHERE id = ?", [token, stu.id]);
                }
            } catch (_err) { /* ignore token generation error */ }

            console.log("✅ Base SQLite Portable initialisée et prête avec succès !");
        } catch (e) {
            console.error("❌ Erreur lors de l'initialisation SQLite :", e.message);
        }
    }

} else {
    // =========================================================================
    // 2. MOTEUR MYSQL (PRODUCTION / WAMP / CPANEL)
    // =========================================================================
    const mysql = require('mysql2');
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbUser = process.env.DB_USER || 'root';
    const dbPassword = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
    const dbName = process.env.DB_NAME || 'maths_boulakroune_local';
    const dbPort = parseInt(process.env.DB_PORT) || 3306;

    const pool = mysql.createPool({
        host: dbHost,
        user: dbUser,
        password: dbPassword,
        database: dbName,
        port: dbPort,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: 'utf8mb4',
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000
    });

    // Gestionnaire de résilience sur le pool pour absorber les déconnexions inactives
    pool.on('error', (err) => {
        console.warn('⚠ [MySQL Pool Notice]:', err.code || err.message);
    });

    if (process.env.NODE_ENV !== 'test') {
        pool.query('SELECT 1', (err) => {
            if (!err) {
                console.log(`✅ Base de données MySQL '${dbName}' prête et accessible.`);
                initializeMysqlDatabase();
            } else {
                console.log(`BDD '${dbName}' inaccessible ou inexistante. Tentative de création...`);
                const rootConnection = mysql.createConnection({
                    host: dbHost,
                    user: dbUser,
                    password: dbPassword,
                    port: dbPort
                });

                rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`, (err2) => {
                    if (err2) {
                        console.error("⚠ Impossible de connecter ou créer la BDD MySQL:", err2.message);
                        console.log("Tentative d'initialisation des tables sur la connexion existante...");
                        initializeMysqlDatabase();
                    } else {
                        console.log(`✅ Base de données MySQL '${dbName}' créée.`);
                        initializeMysqlDatabase();
                    }
                    try { rootConnection.destroy(); } catch (_err) { /* connection already closed */ }
                });
            }
        });
    }

    function transformToMysql(sql) {
        if (!sql) return '';
        return sql
            .replace(/datetime\s*\(\s*["']now["']\s*,\s*['"]\+['"]\s*\|\|\s*([0-9?]+|\([^)]+\))\s*\|\|\s*['"]\s*days?['"]\s*\)/gi, 'DATE_ADD(NOW(), INTERVAL $1 DAY)')
            .replace(/datetime\s*\(\s*["']now["']\s*,\s*['"]\+([0-9]+)\s+days?['"]\s*\)/gi, 'DATE_ADD(NOW(), INTERVAL $1 DAY)')
            .replace(/datetime\s*\(\s*["']now["']\s*,\s*['"]\+([0-9]+)\s+months?['"]\s*\)/gi, 'DATE_ADD(NOW(), INTERVAL $1 MONTH)')
            .replace(/datetime\s*\(\s*["']now["']\s*,\s*['"]\+([0-9]+)\s+years?['"]\s*\)/gi, 'DATE_ADD(NOW(), INTERVAL $1 YEAR)')
            .replace(/datetime\s*\(\s*["']now["']\s*,\s*['"]-([0-9]+)\s+days?['"]\s*\)/gi, 'DATE_SUB(NOW(), INTERVAL $1 DAY)')
            .replace(/datetime\s*\(\s*["']now["']\s*\)/gi, 'NOW()')
            .replace(/\bINSERT\s+OR\s+REPLACE\b/gi, 'REPLACE')
            .replace(/\bINSERT\s+OR\s+IGNORE\b/gi, 'INSERT IGNORE')
            .replace(/\bRANDOM\s*\(\s*\)/gi, 'RAND()')
            .replace(/\bINSERT\s+INTO\s+settings\s*\(\s*`?key`?\s*,\s*value\s*\)\s*VALUES\s*\(\s*\?\s*,\s*\?\s*\)\s*ON\s+CONFLICT\s*\([^)]*\)\s*DO\s+UPDATE\s+SET\s+value\s*=\s*excluded\.value/gi, 'REPLACE INTO settings (`key`, value) VALUES (?, ?)')
            .replace(/ON\s+CONFLICT\s*\([^)]*\)\s*DO\s+UPDATE\s+SET\s+value\s*=\s*excluded\.value/gi, 'ON DUPLICATE KEY UPDATE value = VALUES(value)')
            .replace(/\bsettings\s*\(\s*key\s*,\s*value\s*\)/gi, 'settings (`key`, value)')
            .replace(/\bFROM\s+settings\s+WHERE\s+key\b/gi, 'FROM settings WHERE `key`')
            .replace(/\bSELECT\s+key\s*,\s*value\s+FROM\s+settings/gi, 'SELECT `key`, value FROM settings');
    }

    db = {
        driver: 'mysql',
        run(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            pool.query(transformToMysql(sql), params, function(err, results) {
                if (err) return callback.call({}, err);
                callback.call(
                    { lastID: results.insertId, changes: results.affectedRows },
                    null
                );
            });
        },

        get(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            pool.query(transformToMysql(sql), params, function(err, rows) {
                if (err) return callback(err);
                callback(null, rows && rows[0] ? rows[0] : null);
            });
        },

        all(sql, params, callback) {
            if (typeof params === 'function') {
                callback = params;
                params = [];
            }
            callback = callback || function() {};
            params = (params || []).map(p => (p === undefined ? null : p));

            pool.query(transformToMysql(sql), params, function(err, rows) {
                if (err) return callback(err);
                callback(null, rows || []);
            });
        },

        runAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.run(sql, params, function(err) {
                    if (err) reject(err);
                    else resolve(this);
                });
            });
        },

        getAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.get(sql, params, (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            });
        },

        allAsync(sql, params = []) {
            return new Promise((resolve, reject) => {
                this.all(sql, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            });
        },

        pool: pool
    };

    async function initializeMysqlDatabase() {
        console.log("📦 Initialisation des tables MySQL (Séquentielle)...");
        const ENGINE = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
        const promisePool = pool.promise();

        try {
            await promisePool.query("SET FOREIGN_KEY_CHECKS=0");

            await promisePool.query(`CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) DEFAULT 'student',
                phone VARCHAR(50),
                wilaya VARCHAR(100),
                level VARCHAR(20),
                is_verified TINYINT(1) DEFAULT 0,
                verification_token VARCHAR(255),
                verification_expires DATETIME,
                reset_token VARCHAR(255),
                reset_expires DATETIME,
                xp_points INT DEFAULT 0,
                parent_phone VARCHAR(50),
                parent_pin VARCHAR(20),
                session_token VARCHAR(255),
                max_devices INT DEFAULT 2,
                device_fingerprint TEXT,
                qr_token VARCHAR(64) NULL,
                group_id INT NULL
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS student_groups (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                level VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS courses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                level VARCHAR(20) NOT NULL,
                image VARCHAR(500)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS chapters (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                order_index INT DEFAULT 0,
                FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS lessons (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT,
                title VARCHAR(255) NOT NULL,
                video_url TEXT,
                pdf_url TEXT,
                simulation_url TEXT,
                chapter_id INT,
                order_index INT DEFAULT 0,
                drip_days INT DEFAULT 0,
                FOREIGN KEY(course_id) REFERENCES courses(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS subscriptions (
                user_id INT,
                level VARCHAR(20),
                expires_at DATETIME,
                created_at DATETIME,
                tier VARCHAR(20) DEFAULT 'gold',
                status VARCHAR(20) DEFAULT 'active',
                start_date DATETIME,
                price_paid DECIMAL(10,2) DEFAULT 0,
                auto_renew TINYINT(1) DEFAULT 0,
                frozen_at DATETIME,
                PRIMARY KEY (user_id, level),
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS plans (
                id INT AUTO_INCREMENT PRIMARY KEY,
                level VARCHAR(20) UNIQUE NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                description TEXT,
                max_subscribers INT DEFAULT 50,
                tier VARCHAR(20) DEFAULT 'gold',
                duration_days INT DEFAULT 365,
                badge VARCHAR(100),
                features_json TEXT
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS pages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                slug VARCHAR(255) UNIQUE NOT NULL,
                html LONGTEXT,
                css LONGTEXT,
                lang VARCHAR(10) DEFAULT 'ar',
                lang_parent_id INT,
                seo_title VARCHAR(255),
                seo_description TEXT,
                seo_keywords TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS page_versions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                page_id INT NOT NULL,
                html LONGTEXT,
                css LONGTEXT,
                label VARCHAR(255),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(page_id) REFERENCES pages(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS builder_images (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255),
                url TEXT,
                size INT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS downloads (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                level VARCHAR(20) NOT NULL,
                file_url TEXT NOT NULL,
                is_free TINYINT(1) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS payment_proofs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                course_level VARCHAR(20),
                amount DECIMAL(10,2),
                payment_method VARCHAR(50),
                receipt_image TEXT,
                receipt_number VARCHAR(100),
                status VARCHAR(20) DEFAULT 'pending',
                ocr_data TEXT,
                coupon_code VARCHAR(100),
                original_amount DECIMAL(10,2),
                discount_amount DECIMAL(10,2) DEFAULT 0,
                tier VARCHAR(20) DEFAULT 'gold',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                UNIQUE KEY idx_receipt_number (receipt_number)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS lesson_progress (
                user_id INT,
                lesson_id INT,
                completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, lesson_id),
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(lesson_id) REFERENCES lessons(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS quizzes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                lesson_id INT,
                question TEXT NOT NULL,
                option_a TEXT NOT NULL,
                option_b TEXT NOT NULL,
                option_c TEXT NOT NULL,
                option_d TEXT NOT NULL,
                correct_option VARCHAR(5) NOT NULL,
                FOREIGN KEY(lesson_id) REFERENCES lessons(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS quiz_attempts (
                user_id INT,
                lesson_id INT,
                score INT NOT NULL,
                total INT NOT NULL,
                completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, lesson_id),
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(lesson_id) REFERENCES lessons(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS comments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                lesson_id INT,
                user_id INT,
                content TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(lesson_id) REFERENCES lessons(id),
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS announcements (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                level VARCHAR(20),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS live_classes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                level VARCHAR(20) NOT NULL,
                live_url TEXT NOT NULL,
                meeting_id VARCHAR(100),
                meeting_passcode VARCHAR(100),
                scheduled_at DATETIME NOT NULL,
                is_active TINYINT(1) DEFAULT 1,
                subject VARCHAR(255),
                teacher_name VARCHAR(255),
                replay_url TEXT,
                materials_url TEXT
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS invitations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                sender_id INT,
                recipient_email VARCHAR(255) NOT NULL,
                status VARCHAR(20) DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(sender_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS lesson_notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                lesson_id INT NOT NULL,
                timestamp_seconds INT DEFAULT 0,
                content TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(lesson_id) REFERENCES lessons(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS user_streaks (
                user_id INT PRIMARY KEY,
                current_streak INT DEFAULT 1,
                last_activity_date VARCHAR(20) NOT NULL,
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS user_badges (
                user_id INT,
                badge_key VARCHAR(100) NOT NULL,
                earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY(user_id, badge_key),
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                type VARCHAR(20) DEFAULT 'info',
                link TEXT,
                is_read TINYINT(1) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS parent_reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                summary TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(student_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS settings (
                \`key\` VARCHAR(100) PRIMARY KEY,
                value TEXT,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS live_attendance (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                session_id INT NULL,
                session_title VARCHAR(255) NOT NULL,
                session_type VARCHAR(50) DEFAULT 'online',
                session_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'attended',
                duration_minutes INT DEFAULT 60,
                remark TEXT,
                whatsapp_sent_at DATETIME NULL,
                check_in_time VARCHAR(30) NULL,
                scanned_via VARCHAR(20) DEFAULT 'manual',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS attendance_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                session_type VARCHAR(50) DEFAULT 'in_person',
                level VARCHAR(20) NOT NULL,
                session_date DATETIME NOT NULL,
                duration_minutes INT DEFAULT 60,
                location_or_link VARCHAR(500),
                teacher_notes TEXT,
                qr_secret_token VARCHAR(64) NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS attendance_excuses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                attendance_id INT NULL,
                user_id INT NOT NULL,
                session_id INT NULL,
                reason TEXT NOT NULL,
                attachment_url TEXT,
                status VARCHAR(20) DEFAULT 'pending',
                admin_reply TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS coupons (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(100) UNIQUE NOT NULL,
                discount_type VARCHAR(20) NOT NULL DEFAULT 'percent',
                discount_value DECIMAL(10,2) NOT NULL,
                max_uses INT DEFAULT 0,
                used_count INT DEFAULT 0,
                expires_at DATETIME,
                status VARCHAR(20) DEFAULT 'active',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS coupon_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                coupon_id INT NOT NULL,
                user_id INT NOT NULL,
                used_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(coupon_id) REFERENCES coupons(id),
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS subscription_history (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                level VARCHAR(20) NOT NULL,
                action VARCHAR(20) NOT NULL,
                amount DECIMAL(10,2) DEFAULT 0,
                coupon_code VARCHAR(100),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS assignments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                statement TEXT NOT NULL,
                model_solution TEXT,
                level VARCHAR(20) NOT NULL,
                lesson_id INT,
                max_score DECIMAL(5,2) DEFAULT 20.00,
                due_date DATETIME,
                attachment_url TEXT,
                model_solution_pdf TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE SET NULL
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS assignment_submissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                assignment_id INT NOT NULL,
                user_id INT NOT NULL,
                student_answer TEXT,
                attachment_url TEXT,
                score DECIMAL(5,2),
                ai_feedback_json TEXT,
                status VARCHAR(30) DEFAULT 'pending_ai',
                submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                graded_at DATETIME,
                FOREIGN KEY(assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS mock_exams (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                level VARCHAR(20) NOT NULL,
                pdf_url TEXT,
                model_solution_pdf TEXT,
                model_solution_text TEXT,
                duration_minutes INT DEFAULT 120,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS mock_exam_submissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                mock_exam_id INT NOT NULL,
                user_id INT NOT NULL,
                attachment_url TEXT,
                score DECIMAL(5,2),
                ai_feedback_json TEXT,
                status VARCHAR(30) DEFAULT 'pending_ai',
                submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                graded_at DATETIME,
                FOREIGN KEY(mock_exam_id) REFERENCES mock_exams(id) ON DELETE CASCADE,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS flashcards (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                lesson_id INT,
                level VARCHAR(20) DEFAULT 'all',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                phone VARCHAR(50),
                wilaya VARCHAR(100),
                school_name VARCHAR(255),
                teaching_levels VARCHAR(100) DEFAULT 'all',
                is_verified TINYINT(1) DEFAULT 1,
                verification_token VARCHAR(255),
                reset_token VARCHAR(255),
                reset_expires DATETIME,
                session_token VARCHAR(255),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_plans (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(50) UNIQUE NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                duration_days INT DEFAULT 365,
                badge VARCHAR(100),
                features_json TEXT,
                is_active TINYINT(1) DEFAULT 1
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_subscriptions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                teacher_id INT NOT NULL,
                plan_id INT NOT NULL,
                plan_code VARCHAR(50),
                starts_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME,
                status VARCHAR(20) DEFAULT 'active',
                price_paid DECIMAL(10,2) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(teacher_id) REFERENCES teacher_users(id) ON DELETE CASCADE,
                FOREIGN KEY(plan_id) REFERENCES teacher_plans(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_documents (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                level VARCHAR(20) NOT NULL DEFAULT '3AS',
                unit VARCHAR(100) NOT NULL DEFAULT 'عام',
                doc_type VARCHAR(50) NOT NULL DEFAULT 'exam',
                pdf_file VARCHAR(500),
                source_file VARCHAR(500),
                is_vip TINYINT(1) DEFAULT 0,
                download_count INT DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_payments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                teacher_id INT NOT NULL,
                plan_id INT NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                payment_method VARCHAR(50) DEFAULT 'baridimob',
                receipt_image TEXT,
                receipt_number VARCHAR(100),
                notes TEXT,
                status VARCHAR(20) DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(teacher_id) REFERENCES teacher_users(id) ON DELETE CASCADE,
                FOREIGN KEY(plan_id) REFERENCES teacher_plans(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS teacher_downloads_log (
                id INT AUTO_INCREMENT PRIMARY KEY,
                teacher_id INT NOT NULL,
                document_id INT NOT NULL,
                file_type VARCHAR(20) DEFAULT 'pdf',
                downloaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(teacher_id) REFERENCES teacher_users(id) ON DELETE CASCADE,
                FOREIGN KEY(document_id) REFERENCES teacher_documents(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS student_competencies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                competency_key VARCHAR(100) NOT NULL,
                level VARCHAR(10) NOT NULL,
                status VARCHAR(20) DEFAULT 'in_progress',
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY user_comp (user_id, competency_key)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS guided_exercise_progress (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                exercise_id VARCHAR(100) NOT NULL,
                status VARCHAR(20) DEFAULT 'completed',
                hints_used INT DEFAULT 0,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY user_ex (user_id, exercise_id)
            ) ${ENGINE}`);

            await promisePool.query(`CREATE TABLE IF NOT EXISTS student_study_plans (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                day_of_week TINYINT NOT NULL COMMENT '0=Dimanche, 1=Lundi, ..., 6=Samedi',
                time_slot VARCHAR(50) DEFAULT '18:00 - 19:30',
                subject_topic VARCHAR(255) NOT NULL,
                task_type VARCHAR(50) DEFAULT 'lesson',
                is_completed TINYINT(1) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ${ENGINE}`);

            await promisePool.query("SET FOREIGN_KEY_CHECKS=1");

            // Seed comptes par défaut (Boulakroune Academy)
            const defaultAdminPass = process.env.ADMIN_PASSWORD || 'Boulakroune#Maths2026!Secured';
            const adminPassHash = await bcrypt.hash(defaultAdminPass, 10);
            const adminEmail = process.env.ADMIN_EMAIL || 'admin@boulakroune-maths.dz';

            // Comptes Administrateur (Principal & Comptes de secours/co-animation)
            const adminAccountsMysql = [
                ['الأستاذة بولقرون (Admin)', adminEmail],
                ['الأستاذة بولقرون (Admin 2)', 'admin2@boulakroune-maths.dz'],
                ['الأستاذة بولقرون (Admin Secours)', 'contact@maths-boulakroune.com'],
                ['الأستاذة بولقرون (Admin)', 'admin@minassati.com']
            ];
            for (const [admName, admEmail] of adminAccountsMysql) {
                await promisePool.query(
                    "INSERT IGNORE INTO users (name, email, password, role, is_verified) VALUES (?, ?, ?, 'admin', 1)",
                    [admName, admEmail, adminPassHash]
                );
            }

            if (process.env.NODE_ENV !== 'production') {
                const studentPassHash = await bcrypt.hash('123456', 10);
                await promisePool.query(
                    "INSERT IGNORE INTO users (name, email, password, role, phone, parent_phone, parent_pin, level, is_verified) VALUES (?, ?, ?, 'student', '0661000000', '0770000000', '4829', '3', 1)",
                    ['طالب تجريبي', 'etudiant@minassati.com', studentPassHash]
                );
            }

            // Seed plans étudiants par défaut dans MySQL
            const defaultPlans = [
                ['3', 3000.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الثالثة ثانوي (بكالوريا)', 999999, 'gold', 365],
                ['2', 2500.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الثانية ثانوي', 999999, 'gold', 365],
                ['1', 1500.00, 'الوصول الكامل إلى جميع دروس وتمارين الرياضيات للسنة الأولى ثانوي', 999999, 'silver', 365],
                ['live', 1000.00, 'أطلب حصتك الفردية المباشرة في الرياضيات', 999999, 'gold', 30]
            ];
            for (const p of defaultPlans) {
                await promisePool.query(
                    "INSERT IGNORE INTO plans (level, price, description, max_subscribers, tier, duration_days) VALUES (?, ?, ?, ?, ?, ?)",
                    p
                );
            }

            // Seed plans enseignants par défaut dans MySQL
            const defaultTeacherPlansMysql = [
                [
                    'bac_pack',
                    'باك الاحترافي للرياضيات (3AS)',
                    'وصول شامل لجميع مواضيع البكالوريا التجريبية، الفروض الفصلية، المذكرات وسلاسل التمارين بالحلول النموذجية للطور النهائي.',
                    3500.00,
                    365,
                    'الأكثر طلباً',
                    JSON.stringify([
                        'مواضيع فروض واختبارات فصليّة جاهزة للطباعة (PDF)',
                        'مذكرات بيداغوجية كاملة لجميع محاور الرياضيات 3AS',
                        'سلاسل تمارين ومسائل مصنفة حسب الأفكار مع حلول مفصلة',
                        'أعمال موجهة وتمارين تفاعلية بالـ LaTeX',
                        'تحديثات وإضافات مستمرة طيلة الموسم الدراسي'
                    ])
                ],
                [
                    'full_secondary',
                    'الشامل للطور الثانوي (1AS + 2AS + 3AS)',
                    'باقة شاملة لكل سنوات التعليم الثانوي (الأولى، الثانية، والثالثة ثانوي). جميع المذكرات، الفروض، والاختبارات الفصلية.',
                    5500.00,
                    365,
                    'توفير استثنائي',
                    JSON.stringify([
                        'كل محتويات باقة البكالوريا 3AS',
                        'فروض واختبارات ومذكرات السنة الأولى والثانية ثانوي',
                        'أعمال موجهة وتمارين إدماجية مع بطاقات التلميذ والأستاذ',
                        'سلالم تنقيط رسمية وشبكات تقويم معياري',
                        'دعم فني مباشر وسرعة تحميل فائقة'
                    ])
                ],
                [
                    'vip_editable',
                    'الباقة البلاتينية VIP',
                    'الحل الأمثل للأستاذ: تحميل جميع المواضيع والمذكرات بصيغة Word (.docx) و LaTeX مفتوحة المصدر لتعديل الأسماء وشعار الثانوية بحرية.',
                    8500.00,
                    365,
                    'VIP ملفات Word مفتوحة',
                    JSON.stringify([
                        'تحميل مباشر بصيغة Word (.docx) قابلة للتعديل 100%',
                        'إمكانية تغيير العناوين، سلم التنقيط، وشعار المؤسسة',
                        'مذكرات ودفاتر نصوص رقمية جاهزة للتعديل والطباعة',
                        'أولوية في تحميل مواضيع البكالوريا التجريبية الحصرية',
                        'أولوية الدعم الفني والحصول على الملحقات الجديدة فوراً'
                    ])
                ]
            ];
            for (const tp of defaultTeacherPlansMysql) {
                await promisePool.query(
                    `INSERT IGNORE INTO teacher_plans (code, title, description, price, duration_days, badge, features_json) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    tp
                );
            }

            // Seed cours et flashcards de Mathématiques si vide dans MySQL
            const [courseRowsMysql] = await promisePool.query("SELECT COUNT(*) as cnt FROM courses");
            if (!courseRowsMysql || courseRowsMysql[0].cnt === 0) {
                await promisePool.query("INSERT IGNORE INTO courses (id, title, description, level, image) VALUES (1, 'الرياضيات - السنة 3 ثانوي (بكالوريا)', 'برنامج الرياضيات الكامل (الدوال، المتتاليات، الاحتمالات، الأعداد المركبة) مع الشروحات وحلول البكالوريات بالتفصيل', '3', '/images/maths_hero_study.webp')");
                await promisePool.query("INSERT IGNORE INTO courses (id, title, description, level, image) VALUES (2, 'الرياضيات - السنة 2 ثانوي', 'دروس وتمارين الاشتقاقية، المتتاليات، الاحتمالات والمرجح للمرحلة الثانوية', '2', '/images/bac_hero_banner.jpg')");
                await promisePool.query("INSERT IGNORE INTO courses (id, title, description, level, image) VALUES (3, 'الرياضيات - السنة 1 ثانوي (جذع مشترك)', 'مدخل شامل للحساب، الدوال المرجعية، والهندسة المستوية للطور الثانوي', '1', '/images/algerian_students_hero.webp')");

                await promisePool.query("INSERT IGNORE INTO chapters (id, course_id, title, order_index) VALUES (1, 1, 'المحور الأول: الدوال العددية، الأسية واللوغاريتمية', 1)");
                await promisePool.query("INSERT IGNORE INTO chapters (id, course_id, title, order_index) VALUES (2, 1, 'المحور الثاني: المتتاليات العددية والبرهان بالتراجع', 2)");
                await promisePool.query("INSERT IGNORE INTO chapters (id, course_id, title, order_index) VALUES (3, 1, 'المحور الثالث: الاحتمالات والأعداد المركبة', 3)");

                await promisePool.query("INSERT IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (1, 1, 1, 'الدرس 01: النهايات، الاستمرارية ومبرهنة القيم المتوسطة', '', '', 1)");
                await promisePool.query("INSERT IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (2, 1, 1, 'الدرس 02: الدالة الأسية النيبيرية والخواص الجبرية والنهايات الشهيرة', '', '', 2)");
                await promisePool.query("INSERT IGNORE INTO lessons (id, course_id, chapter_id, title, video_url, pdf_url, order_index) VALUES (3, 1, 2, 'الدرس 03: المتتاليات الحسابية والهندسية ودراسة اتجاه التغير', '', '', 3)");
            }

            const [flashRowsMysql] = await promisePool.query("SELECT COUNT(*) as cnt FROM flashcards");
            if (!flashRowsMysql || flashRowsMysql[0].cnt === 0) {
                const defaultFlashcardsMysql = [
                    ["ما هي مبرهنة القيم المتوسطة (TVI) للدالة المستمرة؟", "إذا كانت f دالة مستمرة ورتيبة تماماً على [a, b] وكان k محصوراً بين f(a) و f(b)، فإن المعادلة f(x) = k تقبل حلاً وحيداً α في المجال [a, b].", "3"],
                    ["ما هي النهايات الشهيرة للتزايد المقارن للدالة الأسية؟", "عند +∞: lim (e^x / x^n) = +∞\nوعند -∞: lim (x^n · e^x) = 0 من أجل كل عدد طبيعي n.", "3"],
                    ["ما هي عبارة الحد العام ومجموع متتالية حسابية أساسها r؟", "عبارة الحد العام: u_n = u_p + (n - p)r\nالمجموع: S = (عدد الحدود) × (الحد الأول + الحد الأخير) / 2.", "all"],
                    ["ما هي عبارة الحد العام ومجموع متتالية هندسية أساسها q ≠ 1؟", "عبارة الحد العام: u_n = u_p × q^(n - p)\nالمجموع: S = الحد الأول × (1 - q^(عدد الحدود)) / (1 - q).", "all"],
                    ["ما هي معادلة المماس (T) لمنحنى الدالة f عند الفاصلة x0؟", "معادلة المماس هي:\ny = f'(x0)(x - x0) + f(x0)", "2"],
                    ["متى نقول عن حدثين A و B أنهما مستقلان في الاحتمالات؟", "يكون الحدثان A و B مستقلين إذا وفقط إذا كان:\nP(A ∩ B) = P(A) × P(B)", "3"]
                ];
                for (const fc of defaultFlashcardsMysql) {
                    await promisePool.query("INSERT INTO flashcards (question, answer, level) VALUES (?, ?, ?)", fc);
                }
            }

            // Migration QR Attendance & SEO Columns (MySQL)
            try {
                const [userCols] = await promisePool.query("SHOW COLUMNS FROM users LIKE 'qr_token'");
                if (userCols.length === 0) {
                    await promisePool.query("ALTER TABLE users ADD COLUMN qr_token VARCHAR(64) NULL");
                }
                const [attCols1] = await promisePool.query("SHOW COLUMNS FROM live_attendance LIKE 'check_in_time'");
                if (attCols1.length === 0) {
                    await promisePool.query("ALTER TABLE live_attendance ADD COLUMN check_in_time VARCHAR(30) NULL");
                }
                const [attCols2] = await promisePool.query("SHOW COLUMNS FROM live_attendance LIKE 'scanned_via'");
                if (attCols2.length === 0) {
                    await promisePool.query("ALTER TABLE live_attendance ADD COLUMN scanned_via VARCHAR(20) DEFAULT 'manual'");
                }
                const [sessCols] = await promisePool.query("SHOW COLUMNS FROM attendance_sessions LIKE 'qr_secret_token'");
                if (sessCols.length === 0) {
                    await promisePool.query("ALTER TABLE attendance_sessions ADD COLUMN qr_secret_token VARCHAR(64) NULL");
                }
                const [pageSeo1] = await promisePool.query("SHOW COLUMNS FROM pages LIKE 'seo_title'");
                if (pageSeo1.length === 0) {
                    await promisePool.query("ALTER TABLE pages ADD COLUMN seo_title VARCHAR(255) NULL, ADD COLUMN seo_description TEXT NULL, ADD COLUMN seo_keywords TEXT NULL");
                }

                // Génération de qr_token pour les élèves MySQL sans token
                const [unassigned] = await promisePool.query("SELECT id, email FROM users WHERE qr_token IS NULL OR qr_token = ''");
                for (const stu of (unassigned || [])) {
                    const token = `MB-${stu.id}-${require('crypto').randomBytes(6).toString('hex').toUpperCase()}`;
                    await promisePool.query("UPDATE users SET qr_token = ? WHERE id = ?", [token, stu.id]);
                }
                console.log("  ✅ Migration QR Attendance & SEO MySQL appliquée avec succès.");
            } catch (errMigrate) {
                console.error("⚠ Erreur migration QR/SEO MySQL :", errMigrate.message);
            }

            console.log("  ✅ Espace Enseignants & Plateforme MySQL initialisés.");
            console.log("📦 Tables MySQL initialisées.");
        } catch (err) {
            console.error("❌ Erreur critique lors de l'initialisation des tables MySQL :", err.message);
            try { await promisePool.query("SET FOREIGN_KEY_CHECKS=1"); } catch (_err) { /* ignore */ }
        }
    }
}

module.exports = db;
