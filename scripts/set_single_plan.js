const db = require('../models/db');

async function setSinglePlan() {
    db.run("UPDATE teacher_plans SET is_active = 0 WHERE code != 'vip_editable'", (err) => {
        if (err) {
            console.error('Error disabling other plans:', err);
            process.exit(1);
        }
        db.run("UPDATE teacher_plans SET is_active = 1 WHERE code = 'vip_editable'", (err2) => {
            if (err2) {
                console.error('Error activating VIP plan:', err2);
                process.exit(1);
            }
            console.log('✅ Only VIP plan (vip_editable) is now active!');
            
            db.all("SELECT id, code, title, price, is_active FROM teacher_plans", (err3, rows) => {
                console.log('Current plans in DB:', rows);
                process.exit(0);
            });
        });
    });
}

setSinglePlan();
