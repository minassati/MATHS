const db = require('./models/db');

setTimeout(() => {
    db.all("SELECT * FROM payment_proofs", [], (err, rows) => {
        if (err) {
            console.error("Error querying payment_proofs:", err);
            process.exit(1);
        }
        console.log("=== ALL PAYMENT PROOFS ===");
        console.log(rows);
        db.get("SELECT COUNT(*) as count FROM payment_proofs WHERE status = 'pending'", [], (err, countRow) => {
            console.log("\n=== PENDING COUNT ===");
            console.log(countRow);
            process.exit(0);
        });
    });
}, 2000);
