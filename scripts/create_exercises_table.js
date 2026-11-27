// scripts/create_exercises_table.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('../database.sqlite');

const createStmt = `
CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id INTEGER NOT NULL,
    statement TEXT NOT NULL,
    solution TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);`;

db.run(createStmt, err => {
  if (err) {
    console.error('Error creating exercises table:', err.message);
    process.exit(1);
  } else {
    console.log('Exercises table ensured.');
  }
  db.close();
});
