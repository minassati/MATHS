const db = require('./models/db');
const fs = require('fs');
const path = require('path');

setTimeout(() => {
    // 1. Update the database record to prepend leading slash
    db.run("UPDATE payment_proofs SET receipt_image = '/uploads/receipts/dummy.jpg' WHERE receipt_image = 'uploads/receipts/dummy.jpg'", [], (err) => {
        if (err) {
            console.error("Error updating database record:", err);
            process.exit(1);
        }
        console.log("Successfully updated database image path to start with '/'");

        // 2. Create a dummy file in the public/uploads/receipts folder
        const dummyPath = path.resolve(__dirname, './public/uploads/receipts/dummy.jpg');
        fs.mkdirSync(path.dirname(dummyPath), { recursive: true });
        
        // Write a simple tiny 1x1 transparent GIF (or just some placeholder text) as dummy.jpg
        fs.writeFileSync(dummyPath, "Placeholder content for payment proof receipt.");
        console.log("Successfully wrote dummy receipt file at:", dummyPath);
        process.exit(0);
    });
}, 2000);
