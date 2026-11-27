const fs = require('fs');
let c = fs.readFileSync('views/admin/students.ejs', 'utf8');
c = c.replace('map(cb => cb.value)', "map(cb => cb.value || cb.getAttribute('data-id'))");
fs.writeFileSync('views/admin/students.ejs', c);
console.log('Fixed');
