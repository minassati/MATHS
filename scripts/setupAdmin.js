const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

async function setup() {
    const email = 'admin@minassati.com';
    const password = 'admin'; // Mot de passe par défaut
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // On supprime d'abord si le compte existe
    db.run("DELETE FROM users WHERE email = ?", [email], (err) => {
        if(err) {
            console.error("Erreur lors de la suppression:", err);
        }
        
        // On insère le compte avec le rôle admin
        db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')", 
            ['الأستاذ (Administrateur)', email, hashedPassword], 
            function(err) {
                if (err) {
                    console.error("Erreur lors de l'insertion:", err);
                } else {
                    console.log("Compte administrateur créé avec succès !");
                }
            }
        );
    });
}

setup();
