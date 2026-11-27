require('dotenv').config();
const path = require('path');
const knex = require('knex');

const isSqlite = process.env.DB_DRIVER === 'sqlite' || !process.env.DB_HOST;

let db;

if (isSqlite) {
    const dbPath = path.resolve(__dirname, process.env.SQLITE_PATH || '../database.sqlite');
    console.log(`Knex: Initialisation de SQLite (${dbPath})`);
    
    db = knex({
        client: 'sqlite3',
        connection: {
            filename: dbPath
        },
        useNullAsDefault: true,
        pool: {
            afterCreate: (conn, cb) => {
                // Activer le mode WAL et les délais d'attente pour de meilleures performances sur SQLite
                conn.run('PRAGMA journal_mode = WAL;', () => {
                    conn.run('PRAGMA synchronous = NORMAL;', () => {
                        conn.run('PRAGMA busy_timeout = 5000;', cb);
                    });
                });
            }
        }
    });
} else {
    console.log(`Knex: Initialisation de MySQL (${process.env.DB_HOST})`);
    
    db = knex({
        client: 'mysql2',
        connection: {
            host: process.env.DB_HOST || '127.0.0.1',
            port: parseInt(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'maths_boulakroune_local',
            charset: 'utf8mb4'
        },
        pool: { min: 1, max: 5 }
    });
}

module.exports = db;
