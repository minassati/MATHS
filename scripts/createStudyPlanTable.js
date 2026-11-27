const db = require('../models/db');

const sql = `
CREATE TABLE IF NOT EXISTS student_study_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    day_of_week TINYINT NOT NULL COMMENT '0=Dimanche, 1=Lundi, ..., 6=Samedi',
    time_slot VARCHAR(50) DEFAULT '18:00 - 19:30',
    subject_topic VARCHAR(255) NOT NULL,
    task_type VARCHAR(50) DEFAULT 'lesson' COMMENT 'lesson, exercises, bac_blanc, live, flashcards',
    is_completed TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

db.run(sql, (err) => {
    if (err) {
        console.error('Error creating student_study_plans table:', err);
    } else {
        console.log('✅ Table student_study_plans créée ou déjà existante avec succès.');
    }
    process.exit();
});
