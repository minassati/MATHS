const fs = require('fs');
let c = fs.readFileSync('views/admin/students.ejs', 'utf8');

c = c.replace(/<tr class="student-row align-middle border-bottom" data-levels="[^"]+">/g, 
  (match) => {
      if(match.includes('data-group')) return match;
      return match.replace('">', '" data-group="<%= student.group_id || \'\' %>">');
  }
);
fs.writeFileSync('views/admin/students.ejs', c);
console.log('Done replacement');
