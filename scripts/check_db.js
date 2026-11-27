const db = require('../models/db');
db.all("SELECT id, name, group_id FROM users WHERE role = 'student' LIMIT 10", (err, rows) => {
    console.log(rows);
});
