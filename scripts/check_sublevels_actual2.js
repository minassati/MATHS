const fs = require('fs');
const content = fs.readFileSync('views/admin/students.ejs', 'utf8');
const start = content.indexOf('subLevels =');
console.log(content.substring(start, start + 700));
