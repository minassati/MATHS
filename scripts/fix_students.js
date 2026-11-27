const fs = require('fs');
const filePath = 'E:/maths-boulakroune/views/admin/students.ejs';
let content = fs.readFileSync(filePath, 'utf8');

const newRowStart = `<tr class="student-row align-middle bg-white hover-shadow transition-all" data-level="<%= student.level %>" data-wilaya="<%= student.wilaya || '' %>" data-group="<%= student.group_id || '' %>">`;

const rowStart = `<tr class="student-row align-middle bg-white hover-shadow transition-all" data-level="<%= student.level %>" data-wilaya="<%= student.wilaya || '' %>">`;

// Remove all injected newRowStart
let restored = content.split(newRowStart).join('');

// Now properly replace rowStart with newRowStart globally
restored = restored.split(rowStart).join(newRowStart);

fs.writeFileSync(filePath + '.fixed', restored);
console.log("Restored length:", restored.length);
console.log(restored.substring(0, 200));
