const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run("ALTER TABLE users ADD COLUMN session_token TEXT", (err) => {
        if (err) {
            console.log("Column may already exist:", err.message);
        } else {
            console.log("Added session_token to users table.");
        }
    });
});
db.close();
