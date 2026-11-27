const db = require('./models/db');

setTimeout(() => {
    db.get("SELECT id, name FROM users WHERE role = 'student' LIMIT 1", [], (err, student) => {
        if (err || !student) {
            console.error("No student found or database error:", err);
            process.exit(1);
        }
        console.log("Found student:", student);
        
        db.run(`
            INSERT INTO payment_proofs (user_id, course_level, receipt_number, receipt_image, status, amount, created_at)
            VALUES (?, '3', 'CCP-99999', 'uploads/receipts/dummy.jpg', 'pending', 2500, NOW())
        `, [student.id], function(err) {
            if (err) {
                console.error("Error inserting payment proof:", err);
                process.exit(1);
            }
            console.log("Successfully inserted pending payment proof with ID:", this.lastID);
            process.exit(0);
        });
    });
}, 2000);
