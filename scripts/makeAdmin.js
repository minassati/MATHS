const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.run("UPDATE users SET role = 'admin' WHERE email = 'admin@minassati.com'", function(err) {
    if (err) {
        console.error(err);
    } else {
        console.log(`Row(s) updated: ${this.changes}`);
    }
});
