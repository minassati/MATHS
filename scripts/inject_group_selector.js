const fs = require('fs');
const filePath = 'E:/maths-boulakroune/views/admin/students.ejs';
let content = fs.readFileSync(filePath, 'utf8');

const targetStr = `              <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">كلمة المرور الابتدائية <span class="text-danger">*</span></label>
                  <div class="input-group">
                      <span class="input-group-text bg-light border-0"><i class="bi bi-key-fill text-primary"></i></span>
                      <input type="text" name="password" class="form-control bg-light border-0" required placeholder="مثال: 123456" value="123456">
                  </div>
              </div>`;

const injectStr = `
              <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">المجموعة (اختياري)</label>
                  <div class="input-group">
                      <span class="input-group-text bg-light border-0"><i class="bi bi-collection-fill text-primary"></i></span>
                      <select name="group_id" class="form-select bg-light border-0">
                          <option value="">-- بدون مجموعة --</option>
                          <% if (typeof studentGroups !== 'undefined') { %>
                              <% studentGroups.forEach(g => { %>
                                  <option value="<%= g.id %>"><%= g.name %> (<%= g.level %>AS)</option>
                              <% }) %>
                          <% } %>
                      </select>
                  </div>
              </div>
`;

if (!content.includes('name="group_id"')) {
    content = content.replace(targetStr, targetStr + injectStr);
    fs.writeFileSync(filePath, content);
    console.log('Group selector injected into addStudentModal!');
} else {
    console.log('Group selector already exists!');
}
