const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, './database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error(err);
        return;
    }
    db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
        if (err) {
            console.error(err);
            return;
        }
        let completed = 0;
        tables.forEach(t => {
            db.get(`SELECT COUNT(*) as count FROM ${t.name}`, [], (err, row) => {
                console.log(`Table ${t.name}: ${row ? row.count : 0} rows`);
                completed++;
                if (completed === tables.length) {
                    db.close();
                }
            });
        });
    });
});
