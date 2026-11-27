const db = require('../models/db');
db.all("SELECT id, name, group_id, level FROM users WHERE group_id IS NOT NULL", (err, rows) => {
    console.log(rows);
});
