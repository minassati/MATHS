const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');
db.get("SELECT value FROM settings WHERE key = 'gemini_api_key'", async (err, row) => {
    if(err || !row) {
        console.error('No key found');
        return;
    }
    try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + row.value);
        const data = await res.json();
        if(data.models) {
            console.log('Available models:');
            data.models.filter(m => m.name.includes('gemini') && m.supportedGenerationMethods.includes('generateContent')).forEach(m => {
                console.log(' - ' + m.name.replace('models/', ''));
            });
        } else {
            console.log('Response:', data);
        }
    } catch(e) { console.error(e); }
});
