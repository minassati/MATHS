const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

async function setupStudent() {
    const email = 'etudiant@minassati.com';
    const password = 'student';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run("DELETE FROM users WHERE email = ?", [email], (err) => {
        db.run("INSERT INTO users (name, email, password, role, is_verified) VALUES (?, ?, ?, 'student', 1)", 
            ['طالب تجريبي', email, hashedPassword], 
            function(err) {
                if (err) {
                    console.error("Erreur:", err);
                } else {
                    console.log("Compte étudiant créé !");
                }
            }
        );
    });
}
setupStudent();
