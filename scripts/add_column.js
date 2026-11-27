const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, './database.sqlite');
console.log("Database path:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Connection error:", err);
        return;
    }
    console.log("Connected to database.");
    db.run("ALTER TABLE plans ADD COLUMN max_subscribers INTEGER DEFAULT 50", (err) => {
        if (err) {
            console.error("Migration error:", err);
        } else {
            console.log("Migration successful!");
        }
        db.close();
    });
});
