const fs = require('fs');
const filePath = 'E:/maths-boulakroune/views/admin/students.ejs';
let content = fs.readFileSync(filePath, 'utf8');

const modalsHtml = `
<!-- Modal Manage Groups -->
<div class="modal fade" id="manageGroupsModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg rounded-4">
      <div class="modal-header bg-dark text-white">
        <h5 class="modal-title fw-bold"><i class="bi bi-collection-fill me-2"></i> إدارة المجموعات</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-4 text-start">
        <form action="/admin/groups" method="POST" class="mb-4">
            <input type="hidden" name="_csrf" value="<%= typeof csrfToken !== 'undefined' ? csrfToken : '' %>">
            <div class="row g-2">
                <div class="col-6">
                    <input type="text" name="name" class="form-control" placeholder="اسم المجموعة (مثال: الفوج 1)" required>
                </div>
                <div class="col-4">
                    <select name="level" class="form-select" required>
                        <option value="1">1AS</option>
                        <option value="2">2AS</option>
                        <option value="3">3AS</option>
                    </select>
                </div>
                <div class="col-2">
                    <button type="submit" class="btn btn-primary w-100"><i class="bi bi-plus"></i></button>
                </div>
            </div>
        </form>
        <hr>
        <ul class="list-group">
            <% if (typeof studentGroups !== 'undefined' && studentGroups.length > 0) { %>
                <% studentGroups.forEach(g => { %>
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong><%= g.name %></strong>
                            <span class="badge bg-info ms-2"><%= g.level %>AS</span>
                        </div>
                        <form action="/admin/groups/delete/<%= g.id %>" method="POST" class="m-0" onsubmit="return confirm('تأكيد الحذف؟');">
                            <input type="hidden" name="_csrf" value="<%= typeof csrfToken !== 'undefined' ? csrfToken : '' %>">
                            <button type="submit" class="btn btn-sm btn-danger"><i class="bi bi-trash"></i></button>
                        </form>
                    </li>
                <% }) %>
            <% } else { %>
                <li class="list-group-item text-center text-muted">لا توجد مجموعات</li>
            <% } %>
        </ul>
      </div>
    </div>
  </div>
</div>

<!-- Modal Edit Student Group -->
<div class="modal fade" id="editStudentGroupModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-sm modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg rounded-4">
      <div class="modal-header bg-light">
        <h5 class="modal-title fw-bold text-dark"><i class="bi bi-people-fill me-2"></i> تغيير المجموعة</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-3 text-start">
        <input type="hidden" id="editStudentGroupIdUser">
        <select class="form-select mb-3" id="editStudentGroupSelect">
            <option value="">-- بدون مجموعة --</option>
            <% if (typeof studentGroups !== 'undefined') { %>
                <% studentGroups.forEach(g => { %>
                    <option value="<%= g.id %>"><%= g.name %> (<%= g.level %>AS)</option>
                <% }) %>
            <% } %>
        </select>
        <button type="button" class="btn btn-success w-100 fw-bold" onclick="saveStudentGroup()">حفظ</button>
      </div>
    </div>
  </div>
</div>

<script>
function editStudentGroup(userId, currentGroupId) {
    document.getElementById('editStudentGroupIdUser').value = userId;
    document.getElementById('editStudentGroupSelect').value = currentGroupId || '';
    new bootstrap.Modal(document.getElementById('editStudentGroupModal')).show();
}

function saveStudentGroup() {
    const userId = document.getElementById('editStudentGroupIdUser').value;
    const groupId = document.getElementById('editStudentGroupSelect').value;
    
    // Instead of directly querying csrf that might not exist in the DOM, we can send without it if it's disabled, or fetch it.
    // Let's use fetch safely.
    const csrfInput = document.querySelector('input[name="_csrf"]');
    const csrf = csrfInput ? csrfInput.value : '';
    
    fetch('/admin/student/' + userId + '/group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group_id: groupId || null, _csrf: csrf })
    })
    .then(r => r.json())
    .then(data => {
        if(data.success) {
            window.location.reload();
        } else {
            alert('حدث خطأ');
        }
    })
    .catch(err => {
        console.error(err);
        alert('حدث خطأ');
    });
}
</script>
`;

if (!content.includes('manageGroupsModal" tabindex')) {
    content = content.replace('<%- include(\'../partials/admin_footer\') %>', modalsHtml + '\n<%- include(\'../partials/admin_footer\') %>');
    fs.writeFileSync(filePath, content);
    console.log('Modals injected!');
} else {
    console.log('Modals already exist!');
}
