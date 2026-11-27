const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, './database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
        return;
    }
    console.log("Connected to SQLite Database for verification.");

    db.all("SELECT * FROM plans", [], (err, plans) => {
        if (err) {
            console.error("Error reading plans:", err.message);
            db.close();
            return;
        }
        console.log("\n--- Plans Limits & Configurations ---");
        console.table(plans);

        db.all(
            "SELECT level, COUNT(*) as count FROM subscriptions WHERE (expires_at > datetime('now') OR expires_at IS NULL) GROUP BY level",
            [],
            (err, counts) => {
                if (err) {
                    console.error("Error reading active subs:", err.message);
                } else {
                    console.log("\n--- Active Subscriptions Count Per Level ---");
                    console.table(counts);
                }
                db.close();
            }
        );
    });
});
