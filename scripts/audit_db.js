const db = require('./models/db');

db.all("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name", [], (err, tables) => {
    if (err) { console.error('DB ERROR:', err); return; }
    console.log('TABLES:', tables.map(t => t.name).join(', '));

    db.all('PRAGMA table_info(plans)', [], (err, cols) => {
        console.log('PLANS COLUMNS:', cols.map(c => c.name).join(', '));
    });

    db.all('PRAGMA table_info(users)', [], (err, cols) => {
        console.log('USERS COLUMNS:', cols.map(c => c.name).join(', '));
    });

    db.all('PRAGMA table_info(quiz_attempts)', [], (err, cols) => {
        console.log('QUIZ_ATTEMPTS COLUMNS:', cols.map(c => c.name).join(', '));
    });

    db.all("SELECT status, COUNT(*) as cnt FROM payment_proofs GROUP BY status", [], (err, rows) => {
        console.log('PAYMENT_PROOFS STATUS:', JSON.stringify(rows));
    });

    db.all("SELECT * FROM plans", [], (err, rows) => {
        console.log('PLANS DATA:', JSON.stringify(rows));
    });
});
