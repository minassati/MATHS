const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, './database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
        return;
    }
    console.log("Connected to SQLite Database for verification.");

    // Check table structure
    db.all("PRAGMA table_info(invitations)", [], (err, columns) => {
        if (err) {
            console.error("Error reading invitations structure:", err.message);
            db.close();
            return;
        }
        console.log("\n--- Invitations Table Columns ---");
        console.table(columns);
        
        // Try inserting a test invitation
        db.run("INSERT INTO invitations (sender_id, recipient_email, status) VALUES (999, 'test_friend@example.com', 'pending')", [], function(err) {
            if (err) {
                console.error("Error inserting test invitation:", err.message);
            } else {
                console.log("\n[SUCCESS] Test invitation inserted with ID:", this.lastID);
                
                // Read back
                db.all("SELECT * FROM invitations WHERE id = ?", [this.lastID], (err, rows) => {
                    console.table(rows);
                    
                    // Clean up test
                    db.run("DELETE FROM invitations WHERE id = ?", [this.lastID], () => {
                        console.log("Test invitation cleaned up.");
                        db.close();
                    });
                });
            }
        });
    });
});
