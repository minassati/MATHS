const fs = require('fs');
const content = fs.readFileSync('views/admin/students.ejs', 'utf8');
const match = content.match(/<tr class="student-row[\s\S]*?>/);
console.log(JSON.stringify(match[0]));
