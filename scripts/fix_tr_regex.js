const fs = require('fs');

let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

content = content.replace(/<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels\.join\(\',\'\) \|\| \'none\' %>">/g, 
                          `<tr class="student-row align-middle border-bottom" data-levels="<%= subLevels.join(',') || 'none' %>" data-group="<%= student.group_id || '' %>">`);

fs.writeFileSync('views/admin/students.ejs', content);
console.log('Done with regex');
