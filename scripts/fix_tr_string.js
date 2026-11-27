const fs = require('fs');
let c = fs.readFileSync('views/admin/students.ejs', 'utf8');

c = c.replace(`<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels.join(',') || 'none' %>">`,
  `<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels.join(',') || 'none' %>" data-group="<%= student.group_id || '' %>">`);

fs.writeFileSync('views/admin/students.ejs', c);
console.log('Replaced');
