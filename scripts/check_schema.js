const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.resolve(__dirname, 'database.sqlite'));

db.all("PRAGMA table_info(subscriptions)", (err, columns) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Subscriptions columns:", columns);
    }
});

db.all("PRAGMA table_info(payment_proofs)", (err, columns) => {
    if (err) {
        console.error(err);
    } else {
        console.log("payment_proofs columns:", columns);
    }
});

db.close();
