const fs = require('fs');
let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

const targetStr = `    if (student.subs && student.subs.length > 0) {
        student.subs.forEach(sub => {
            if (!subLevels.includes(sub.level)) {
                subLevels.push(sub.level);
            }
        });
    }`;

const insertStr = `
    // Add group level if it exists
    if (student.group_id && typeof studentGroups !== 'undefined') {
        const sg = studentGroups.find(g => g.id == student.group_id);
        if (sg) {
            const sgLevel = sg.level.toString();
            if (!subLevels.includes(sgLevel) && !subLevels.includes(sg.level)) {
                subLevels.push(sgLevel);
            }
        }
    }`;

if(!content.includes('Add group level if it exists')) {
    content = content.replace(targetStr, targetStr + '\n' + insertStr);
    fs.writeFileSync('views/admin/students.ejs', content);
    console.log('Fixed subLevels');
} else {
    console.log('Already fixed');
}
