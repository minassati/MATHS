const fs = require('fs');
let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

const oldLine = `const subLevels = student.subs.map(s => s.level.toString());`;
const newLine = `const subLevels = student.subs.map(s => s.level.toString());
                                    if (student.group_id && typeof studentGroups !== 'undefined') {
                                        const sg = studentGroups.find(g => g.id == student.group_id);
                                        if (sg && !subLevels.includes(sg.level.toString())) {
                                            subLevels.push(sg.level.toString());
                                        }
                                    }`;

if(!content.includes('sg.level.toString()')) {
    content = content.replace(oldLine, newLine);
    fs.writeFileSync('views/admin/students.ejs', content);
    console.log('Successfully fixed subLevels!');
} else {
    console.log('Already fixed!');
}
