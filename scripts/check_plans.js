const db = require('../models/db');

// Check plans
db.all('SELECT id, code, title, price, is_active FROM teacher_plans', (err, rows) => {
    console.log('Teacher Plans status:', rows);
    process.exit(0);
});
