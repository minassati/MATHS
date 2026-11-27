const fs = require('fs');

let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

// Fix window.window
content = content.replace('window.window.currentActiveGroup', 'window.currentActiveGroup');

// Fix the click listener to check for e.isTrusted
const badListener = `    // Reset currentActiveGroup when a main tab is clicked
    document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window.currentActiveGroup = 'all';
            document.querySelectorAll('.group-filter-item').forEach(i => i.classList.remove('bg-light', 'text-primary'));
        });
    });`;

const goodListener = `    // Reset currentActiveGroup when a main tab is explicitly clicked by user
    document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (e.isTrusted) { // Only if clicked by human, not by script
                window.currentActiveGroup = 'all';
                document.querySelectorAll('.group-filter-item').forEach(i => i.classList.remove('bg-light', 'text-primary'));
                if (typeof filterStudents === 'function') filterStudents();
            }
        });
    });`;

content = content.replace(badListener, goodListener);

fs.writeFileSync('views/admin/students.ejs', content);
console.log('Fixed event listener');
