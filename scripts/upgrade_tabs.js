const fs = require('fs');

let content = fs.readFileSync('views/admin/students.ejs', 'utf8');

// 1. Replace the #filter-tabs buttons with dropdowns
const origTabsHtml = `
                    <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 fw-bold filter-tab-btn active" data-filter="all">
                        الكل (<%= students ? students.length : 0 %>)
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-warning rounded-pill px-3 fw-bold filter-tab-btn" data-filter="1">
                        <i class="bi bi-1-circle-fill me-1"></i> الأولى ثانوي (1AS)
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-success rounded-pill px-3 fw-bold filter-tab-btn" data-filter="2">
                        <i class="bi bi-2-circle-fill me-1"></i> الثانية ثانوي (2AS)
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold filter-tab-btn" data-filter="3">
                        <i class="bi bi-3-circle-fill me-1"></i> الثالثة ثانوي (3AS)
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-bold filter-tab-btn" data-filter="none">
                        <i class="bi bi-dash-circle-fill me-1"></i> بدون اشتراك
                    </button>
`;

const newTabsHtml = `
                    <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 fw-bold filter-tab-btn active" data-filter="all">
                        الكل (<%= students ? students.length : 0 %>)
                    </button>
                    
                    <div class="btn-group shadow-sm">
                        <button type="button" class="btn btn-sm btn-outline-warning px-3 fw-bold filter-tab-btn" style="border-top-right-radius: 50rem; border-bottom-right-radius: 50rem;" data-filter="1">
                            <i class="bi bi-1-circle-fill me-1"></i> الأولى ثانوي (1AS)
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-warning dropdown-toggle dropdown-toggle-split" style="border-top-left-radius: 50rem; border-bottom-left-radius: 50rem;" data-bs-toggle="dropdown" aria-expanded="false"></button>
                        <ul class="dropdown-menu border-0 shadow rounded-4 text-end">
                            <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="1" data-group="all">كل المجموعات (1AS)</a></li>
                            <% if (typeof studentGroups !== 'undefined') { %>
                                <% studentGroups.filter(g => g.level == 1).forEach(g => { %>
                                    <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="1" data-group="<%= g.id %>"><%= g.name %> <span class="badge bg-light text-dark ms-1"><%= students.filter(s => s.group_id === g.id).length %></span></a></li>
                                <% }) %>
                            <% } %>
                        </ul>
                    </div>

                    <div class="btn-group shadow-sm">
                        <button type="button" class="btn btn-sm btn-outline-success px-3 fw-bold filter-tab-btn" style="border-top-right-radius: 50rem; border-bottom-right-radius: 50rem;" data-filter="2">
                            <i class="bi bi-2-circle-fill me-1"></i> الثانية ثانوي (2AS)
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-success dropdown-toggle dropdown-toggle-split" style="border-top-left-radius: 50rem; border-bottom-left-radius: 50rem;" data-bs-toggle="dropdown" aria-expanded="false"></button>
                        <ul class="dropdown-menu border-0 shadow rounded-4 text-end">
                            <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="2" data-group="all">كل المجموعات (2AS)</a></li>
                            <% if (typeof studentGroups !== 'undefined') { %>
                                <% studentGroups.filter(g => g.level == 2).forEach(g => { %>
                                    <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="2" data-group="<%= g.id %>"><%= g.name %> <span class="badge bg-light text-dark ms-1"><%= students.filter(s => s.group_id === g.id).length %></span></a></li>
                                <% }) %>
                            <% } %>
                        </ul>
                    </div>

                    <div class="btn-group shadow-sm">
                        <button type="button" class="btn btn-sm btn-outline-primary px-3 fw-bold filter-tab-btn" style="border-top-right-radius: 50rem; border-bottom-right-radius: 50rem;" data-filter="3">
                            <i class="bi bi-3-circle-fill me-1"></i> الثالثة ثانوي (3AS)
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-primary dropdown-toggle dropdown-toggle-split" style="border-top-left-radius: 50rem; border-bottom-left-radius: 50rem;" data-bs-toggle="dropdown" aria-expanded="false"></button>
                        <ul class="dropdown-menu border-0 shadow rounded-4 text-end">
                            <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="3" data-group="all">كل المجموعات (3AS)</a></li>
                            <% if (typeof studentGroups !== 'undefined') { %>
                                <% studentGroups.filter(g => g.level == 3).forEach(g => { %>
                                    <li><a class="dropdown-item fw-bold group-filter-item" href="#" data-level="3" data-group="<%= g.id %>"><%= g.name %> <span class="badge bg-light text-dark ms-1"><%= students.filter(s => s.group_id === g.id).length %></span></a></li>
                                <% }) %>
                            <% } %>
                        </ul>
                    </div>

                    <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-bold filter-tab-btn" data-filter="none">
                        <i class="bi bi-dash-circle-fill me-1"></i> بدون اشتراك
                    </button>
`;

if(content.includes('btn-outline-warning rounded-pill')) {
    // We only replace if the original shape is still there
    content = content.replace(origTabsHtml.trim(), newTabsHtml.trim());
} else {
    // Let's use a regex to replace everything inside #filter-tabs
    const regex = /(<div class="d-flex align-items-center gap-2 flex-wrap" id="filter-tabs">[\s\S]*?<span class="text-muted small fw-bold me-1">.*?<\/span>)[\s\S]*?(<\/div>)/;
    content = content.replace(regex, "$1\n" + newTabsHtml + "\n$2");
}

// 2. Fix JS querySelector for buttons inside #filter-tabs
content = content.replace(/document\.querySelectorAll\('#filter-tabs button'\)/g, "document.querySelectorAll('#filter-tabs .filter-tab-btn')");

// 3. Add JS for the group-filter-item click
const groupFilterJs = `
// Group Filter Item click
document.addEventListener('DOMContentLoaded', () => {
    let currentActiveGroup = 'all';
    
    document.querySelectorAll('.group-filter-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const level = item.getAttribute('data-level');
            const group = item.getAttribute('data-group');
            currentActiveGroup = group;
            
            // Trigger level tab click to reset pagination and base filters
            const mainBtn = document.querySelector(\`.filter-tab-btn[data-filter="\${level}"]\`);
            if (mainBtn) mainBtn.click();
            
            // Apply group filtering on top
            const rows = document.querySelectorAll('.student-row');
            rows.forEach(row => {
                if (row.style.display !== 'none') {
                    const rowGroup = row.getAttribute('data-group') || 'null';
                    if (group !== 'all' && rowGroup !== group) {
                        row.style.display = 'none';
                    }
                }
            });
            
            // Highlight the selected item in the dropdown
            document.querySelectorAll(\`.group-filter-item[data-level="\${level}"]\`).forEach(i => i.classList.remove('bg-light', 'text-primary'));
            item.classList.add('bg-light', 'text-primary');
        });
    });

    // Reset currentActiveGroup when a main tab is clicked
    document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentActiveGroup = 'all';
            document.querySelectorAll('.group-filter-item').forEach(i => i.classList.remove('bg-light', 'text-primary'));
        });
    });
});
`;

if(!content.includes('currentActiveGroup = \'all\'')) {
    content = content.replace('</script>', groupFilterJs + '\n</script>');
}

fs.writeFileSync('views/admin/students.ejs', content);
console.log('Tabs upgraded to Dropdowns successfully!');
