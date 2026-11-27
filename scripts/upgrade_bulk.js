const fs = require('fs');

let adminRoutes = fs.readFileSync('routes/adminRoutes.js', 'utf8');
const bulkRoute = `
// ==== AFFECTATION EN MASSE DES GROUPES ====
router.post('/students/bulk-group', (req, res) => {
    const { studentIds, group_id } = req.body;
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
        return res.json({ success: false, message: 'Aucun étudiant sélectionné' });
    }
    const gId = (group_id && group_id !== 'null') ? group_id : null;
    const placeholders = studentIds.map(() => '?').join(',');
    const query = \`UPDATE users SET group_id = ? WHERE id IN (\${placeholders})\`;
    
    db.run(query, [gId, ...studentIds], (err) => {
        if (err) {
            console.error('Bulk update error:', err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});
`;
if(!adminRoutes.includes('/students/bulk-group')) {
    adminRoutes = adminRoutes.replace('module.exports = router;', bulkRoute + '\nmodule.exports = router;');
    fs.writeFileSync('routes/adminRoutes.js', adminRoutes);
    console.log('Routes upgraded');
}

let studentsEjs = fs.readFileSync('views/admin/students.ejs', 'utf8');

// Bulk bar
const tableStartRegex = /<div class="table-responsive[^>]*>/;
const bulkBar = `
        <!-- Bulk Action Bar -->
        <div id="bulkActionBar" class="bg-dark text-white p-3 rounded-4 shadow-lg mb-4 align-items-center justify-content-between transition-all" style="display: none; border-right: 5px solid #10b981;">
            <div class="fw-bold d-flex align-items-center">
                <i class="bi bi-check2-square fs-4 me-2 text-success"></i>
                <div>
                    <span id="selectedCount" class="badge bg-success fs-6 mx-1">0</span> 
                    <span class="text-light">طلاب محددين (Étudiants sélectionnés)</span>
                </div>
            </div>
            <div class="d-flex align-items-center gap-2">
                <select id="bulkGroupSelect" class="form-select border-0 shadow-sm fw-bold" style="min-width: 220px; color: #475569;">
                    <option value="">-- اختر المجموعة (Choisir un groupe) --</option>
                    <% if (typeof studentGroups !== 'undefined') { %>
                        <% studentGroups.forEach(g => { %>
                            <option value="<%= g.id %>"><%= g.name %> (<%= g.level %>AS)</option>
                        <% }) %>
                    <% } %>
                    <option value="null" class="text-danger">-- إزالة من المجموعة (Retirer) --</option>
                </select>
                <button class="btn text-dark fw-bold px-4 shadow-sm transition-all" style="background: #10b981;" onclick="applyBulkGroup()">
                    توزيع (Dispatcher) <i class="bi bi-arrow-left-circle-fill ms-1"></i>
                </button>
            </div>
        </div>
`;
if(!studentsEjs.includes('bulkActionBar')) {
    studentsEjs = studentsEjs.replace(tableStartRegex, (match) => bulkBar + '\n' + match);
}

// Headers
const headerRegex = /<th scope="col" [^>]*>#<\/th>/;
const newHeader = `
<th scope="col" class="px-3 py-3 rounded-start-4" style="width: 50px;">
    <div class="form-check m-0">
        <input class="form-check-input border-secondary" type="checkbox" id="selectAllStudents">
    </div>
</th>
$&`;
if(!studentsEjs.includes('selectAllStudents')) {
    studentsEjs = studentsEjs.replace(headerRegex, newHeader);
}

// Cells
const tdStartRegex = /<td class="[^"]*fw-bold text-secondary">/g;
let replacedTd = false;
studentsEjs = studentsEjs.replace(tdStartRegex, (match) => {
    if(match.includes('student.id') || match.includes('<td class="px-3 py-2.5 fw-bold text-secondary">')) {
        replacedTd = true;
        return `
<td class="px-3 py-2.5 align-middle">
    <div class="form-check m-0">
        <input class="form-check-input border-secondary student-checkbox" type="checkbox" value="<%= student.id %>">
    </div>
</td>\n` + match;
    }
    return match;
});

// Manage groups modal counts
const groupNameOrig = `<strong><%= g.name %></strong>`;
const groupNameNew = `<strong><%= g.name %></strong> <span class="badge bg-light text-dark border ms-2"><i class="bi bi-people-fill text-secondary"></i> <%= students.filter(s => s.group_id === g.id).length %> طلاب</span>`;
if(!studentsEjs.includes('bi-people-fill text-secondary')) {
    studentsEjs = studentsEjs.replace(new RegExp(groupNameOrig.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'g'), groupNameNew);
}

// JS
const bulkJs = `
// Bulk Actions Logic
document.addEventListener('DOMContentLoaded', () => {
    const selectAll = document.getElementById('selectAllStudents');
    const checkboxes = document.querySelectorAll('.student-checkbox');
    const bulkActionBar = document.getElementById('bulkActionBar');
    const selectedCount = document.getElementById('selectedCount');

    function updateBulkUI() {
        if(!bulkActionBar) return;
        const checked = document.querySelectorAll('.student-checkbox:checked').length;
        selectedCount.textContent = checked;
        if(checked > 0) {
            bulkActionBar.style.display = 'flex';
        } else {
            bulkActionBar.style.display = 'none';
        }
    }

    if(selectAll) {
        selectAll.addEventListener('change', (e) => {
            document.querySelectorAll('.student-row').forEach(row => {
                if(row.style.display !== 'none') {
                    const cb = row.querySelector('.student-checkbox');
                    if(cb) cb.checked = e.target.checked;
                }
            });
            updateBulkUI();
        });
    }

    document.querySelectorAll('.student-checkbox').forEach(cb => {
        cb.addEventListener('change', updateBulkUI);
    });
});

function applyBulkGroup() {
    const selected = Array.from(document.querySelectorAll('.student-checkbox:checked')).map(cb => cb.value);
    const groupId = document.getElementById('bulkGroupSelect').value;
    
    if (selected.length === 0) return alert('يرجى تحديد طلاب أولاً (Sélectionnez des étudiants)');
    if (groupId === '') return alert('يرجى اختيار مجموعة (Choisissez un groupe)');
    
    const csrfInput = document.querySelector('input[name="_csrf"]');
    const csrf = csrfInput ? csrfInput.value : '';

    if(!confirm(\`هل أنت متأكد من توزيع \${selected.length} طالب إلى هذه المجموعة؟\`)) return;

    fetch('/admin/students/bulk-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentIds: selected, group_id: groupId, _csrf: csrf })
    })
    .then(r => r.json())
    .then(data => {
        if(data.success) {
            window.location.reload();
        } else {
            alert('حدث خطأ أثناء التوزيع');
        }
    })
    .catch(err => {
        console.error(err);
        alert('خطأ في الاتصال');
    });
}
`;
if(!studentsEjs.includes('applyBulkGroup')) {
    studentsEjs = studentsEjs.replace('</script>', bulkJs + '\n</script>');
}

fs.writeFileSync('views/admin/students.ejs', studentsEjs);
console.log('UI Upgraded successfully. replacedTd:', replacedTd);
