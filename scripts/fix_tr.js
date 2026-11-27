const fs = require('fs');

let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

const oldTr = `<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels.join(',') || 'none' %>">`;
const newTr = `<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels.join(',') || 'none' %>" data-group="<%= student.group_id || '' %>">`;

content = content.replace(new RegExp(oldTr.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'g'), newTr);

fs.writeFileSync('views/admin/students.ejs', content);
console.log('Fixed TR attributes');
