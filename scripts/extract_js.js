const fs = require('fs');
const content = fs.readFileSync('views/admin/students.ejs', 'utf8');
const scripts = [];
const regex = /<script>([\s\S]*?)<\/script>/g;
let match;
while ((match = regex.exec(content)) !== null) {
    scripts.push(match[1]);
}
fs.writeFileSync('scripts/check_js.js', scripts.join('\n\n'));
console.log('Extracted JS to check_js.js');
