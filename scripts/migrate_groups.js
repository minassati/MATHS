require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const path = require('path');

const isSqlite = process.env.DB_DRIVER === 'sqlite' || !process.env.DB_HOST;

async function runMigration() {
    console.log("🚀 Démarrage de la migration pour les groupes d'étudiants...");

    if (isSqlite) {
        const sqlite3 = require('sqlite3').verbose();
        const dbPath = path.resolve(__dirname, process.env.SQLITE_PATH || '../database.sqlite');
        const db = new sqlite3.Database(dbPath);

        const runAsync = (sql, params = []) => {
            return new Promise((resolve, reject) => {
                db.run(sql, params, function (err) {
                    if (err) reject(err);
                    else resolve(this);
                });
            });
        };

        try {
            console.log("📦 Création de la table 'student_groups'...");
            await runAsync(`CREATE TABLE IF NOT EXISTS student_groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                level TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            )`);
            console.log("✅ Table 'student_groups' vérifiée/créée.");

            console.log("📦 Ajout de la colonne 'group_id' à la table 'users'...");
            try {
                await runAsync(`ALTER TABLE users ADD COLUMN group_id INTEGER`);
                console.log("✅ Colonne 'group_id' ajoutée avec succès.");
            } catch (err) {
                if (err.message.includes("duplicate column name")) {
                    console.log("⚠️ La colonne 'group_id' existe déjà.");
                } else {
                    throw err;
                }
            }

            console.log("🎉 Migration SQLite terminée avec succès !");
        } catch (error) {
            console.error("❌ Erreur de migration SQLite :", error);
        } finally {
            db.close();
        }

    } else {
        const mysql = require('mysql2/promise');
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST || 'localhost',
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
                database: process.env.DB_NAME || 'maths_boulakroune_local',
                port: parseInt(process.env.DB_PORT) || 3306
            });

            console.log("📦 Création de la table 'student_groups'...");
            await connection.execute(`
                CREATE TABLE IF NOT EXISTS student_groups (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    level VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            `);
            console.log("✅ Table 'student_groups' vérifiée/créée.");

            console.log("📦 Ajout de la colonne 'group_id' à la table 'users'...");
            try {
                await connection.execute(`ALTER TABLE users ADD COLUMN group_id INT DEFAULT NULL`);
                console.log("✅ Colonne 'group_id' ajoutée avec succès.");
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log("⚠️ La colonne 'group_id' existe déjà.");
                } else {
                    throw err;
                }
            }

            console.log("🎉 Migration MySQL terminée avec succès !");
            await connection.end();
        } catch (error) {
            console.error("❌ Erreur de migration MySQL :", error);
        }
    }
}

runMigration();
