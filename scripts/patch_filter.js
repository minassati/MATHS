const fs = require('fs');

let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

// 1. Move currentActiveGroup to global window
content = content.replace("let currentActiveGroup = 'all';", "window.currentActiveGroup = 'all';");
content = content.replace(/currentActiveGroup = /g, "window.currentActiveGroup = ");

// 2. Modify filterStudents to use window.currentActiveGroup
const origMatchesSearchLevel = `            if (matchesSearch && matchesLevel) {
                matchedRows.push(row);
            } else {
                row.style.display = 'none';
            }`;

const newMatchesSearchLevelGroup = `            const rowGroup = row.getAttribute('data-group') || 'null';
            const activeGroup = window.currentActiveGroup || 'all';
            let matchesGroup = (activeGroup === 'all' || rowGroup === activeGroup);

            if (matchesSearch && matchesLevel && matchesGroup) {
                matchedRows.push(row);
            } else {
                row.style.display = 'none';
            }`;

if (!content.includes('rowGroup === activeGroup')) {
    content = content.replace(origMatchesSearchLevel, newMatchesSearchLevelGroup);
}

// 3. We also need to remove the inline row.style.display logic from the group click listener because filterStudents will handle it.
// Actually, calling mainBtn.click() triggers filterStudents, but filterStudents needs a delay?
// No, mainBtn.click() calls the click handler, which sets currentPage=1, then removes/adds classes, then calls filterStudents()!
// Wait! `mainBtn.click()` only exists inside `document.querySelectorAll('#filter-tabs button').forEach...` NO!
// `document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach...`
// Let's check if the click listener on mainBtn calls filterStudents. It should, but we can also just call `filterStudents()` directly in our group item click listener!
const origItemClick = `            // Apply group filtering on top
            const rows = document.querySelectorAll('.student-row');
            rows.forEach(row => {
                if (row.style.display !== 'none') {
                    const rowGroup = row.getAttribute('data-group') || 'null';
                    if (group !== 'all' && rowGroup !== group) {
                        row.style.display = 'none';
                    }
                }
            });`;

content = content.replace(origItemClick, `            // Apply group filtering via main filter function
            if (typeof filterStudents === 'function') filterStudents();`);

// Wait, the level button click handler sets activeTab. If it's already active, we don't need to click it.
// If we just do mainBtn.click(), it will reset pagination and call filterStudents() automatically! But let's call filterStudents() explicitly just in case it doesn't.
// Wait, `filterStudents()` checks `#filter-tabs button.active`, which is the toggle button!
// Ah! The `dropdown-toggle` is ALSO a `button` inside `#filter-tabs`. So `#filter-tabs button.active` might match the wrong thing if I made the level button active?
// Let's change the querySelector in filterStudents:
content = content.replace(
    "const activeTab = document.querySelector('#filter-tabs button.active').getAttribute('data-filter');",
    "const activeTab = document.querySelector('#filter-tabs .filter-tab-btn.active').getAttribute('data-filter');"
);

fs.writeFileSync('views/admin/students.ejs', content);
console.log('Filter updated');
