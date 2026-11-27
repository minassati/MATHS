
    // Pagination variables
    let currentPage = 1;
    const itemsPerPage = 30;

    // Real-time Student Search & Level Filter Engine (Paginated)
    function filterStudents() {
        const searchQuery = document.getElementById('student-search-input').value.toLowerCase().trim();
        const activeTab = document.querySelector('#filter-tabs .filter-tab-btn.active').getAttribute('data-filter');
        const rows = Array.from(document.querySelectorAll('.student-row'));
        
        // 1. Filter rows based on search and level active tab
        const matchedRows = [];
        rows.forEach(row => {
            const name = row.querySelector('.student-name') ? row.querySelector('.student-name').textContent.toLowerCase() : '';
            const email = row.querySelector('.student-email') ? row.querySelector('.student-email').textContent.toLowerCase() : '';
            const rowLevels = row.getAttribute('data-levels').split(',');

            const matchesSearch = name.includes(searchQuery) || email.includes(searchQuery);
            let matchesLevel = false;

            if (activeTab === 'all') {
                matchesLevel = true;
            } else if (activeTab === 'none') {
                matchesLevel = (row.getAttribute('data-levels') === 'none');
            } else {
                matchesLevel = rowLevels.includes(activeTab);
            }

            const rowGroup = row.getAttribute('data-group') || 'null';
            const activeGroup = window.currentActiveGroup || 'all';
            let matchesGroup = (activeGroup === 'all' || rowGroup === activeGroup);

            if (matchesSearch && matchesLevel && matchesGroup) {
                matchedRows.push(row);
            } else {
                row.style.display = 'none';
            }
        });

        const totalMatched = matchedRows.length;
        const totalPages = Math.ceil(totalMatched / itemsPerPage) || 1;

        // 2. Adjust currentPage if it goes out of bounds
        if (currentPage > totalPages) {
            currentPage = totalPages;
        }
        if (currentPage < 1) {
            currentPage = 1;
        }

        // 3. Paginate matched rows (only show elements for current page)
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;

        matchedRows.forEach((row, index) => {
            if (index >= startIndex && index < endIndex) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });

        // 4. Update no-results alert
        const noResultsRow = document.getElementById('no-results-row');
        if (noResultsRow) {
            if (totalMatched === 0 && rows.length > 0) {
                noResultsRow.classList.remove('d-none');
            } else {
                noResultsRow.classList.add('d-none');
            }
        }

        // 5. Update pagination summary text
        const showingCountEl = document.getElementById('pagination-showing-count');
        const totalCountEl = document.getElementById('pagination-total-count');
        if (showingCountEl && totalCountEl) {
            const endShow = Math.min(endIndex, totalMatched);
            const startShow = totalMatched === 0 ? 0 : startIndex + 1;
            showingCountEl.textContent = `${startShow} - ${endShow}`;
            totalCountEl.textContent = totalMatched;
        }

        // 6. Render pagination controls
        renderPaginationControls(totalPages);
    }

    // Render page buttons dynamically
    function renderPaginationControls(totalPages) {
        const paginationList = document.getElementById('students-pagination-list');
        const paginationContainer = document.getElementById('students-pagination-container');
        if (!paginationList || !paginationContainer) return;

        paginationList.innerHTML = '';

        if (totalPages <= 1) {
            paginationContainer.classList.add('d-none');
            return;
        } else {
            paginationContainer.classList.remove('d-none');
        }

        // Button: Previous page
        const prevLi = document.createElement('li');
        prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
        prevLi.innerHTML = `
            <a class="page-link" href="#" aria-label="Previous" onclick="changePage(${currentPage - 1}); return false;">
                <span aria-hidden="true">&laquo; السابق</span>
            </a>
        `;
        paginationList.appendChild(prevLi);

        // Calculate visible page range (show max 5 buttons)
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, currentPage + 2);

        if (startPage > 1) {
            const firstLi = document.createElement('li');
            firstLi.className = `page-item`;
            firstLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(1); return false;">1</a>`;
            paginationList.appendChild(firstLi);

            if (startPage > 2) {
                const dotsLi = document.createElement('li');
                dotsLi.className = `page-item disabled`;
                dotsLi.innerHTML = `<span class="page-link">...</span>`;
                paginationList.appendChild(dotsLi);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageLi = document.createElement('li');
            pageLi.className = `page-item ${currentPage === i ? 'active' : ''}`;
            pageLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>`;
            paginationList.appendChild(pageLi);
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                const dotsLi = document.createElement('li');
                dotsLi.className = `page-item disabled`;
                dotsLi.innerHTML = `<span class="page-link">...</span>`;
                paginationList.appendChild(dotsLi);
            }

            const lastLi = document.createElement('li');
            lastLi.className = `page-item`;
            lastLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${totalPages}); return false;">${totalPages}</a>`;
            paginationList.appendChild(lastLi);
        }

        // Button: Next page
        const nextLi = document.createElement('li');
        nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
        nextLi.innerHTML = `
            <a class="page-link" href="#" aria-label="Next" onclick="changePage(${currentPage + 1}); return false;">
                <span aria-hidden="true">التالي &raquo;</span>
            </a>
        `;
        paginationList.appendChild(nextLi);
    }

    // Switch between pages
    function changePage(page) {
        currentPage = page;
        
        // Reset select all and row checkboxes on page change
        const selectAllCheckbox = document.getElementById('selectAllStudents');
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }
        document.querySelectorAll('.student-checkbox').forEach(cb => cb.checked = false);
        if (typeof updateBatchBar === 'function') {
            updateBatchBar();
        }

        filterStudents();
        
        // Smooth scroll to top of card container
        const tableCard = document.getElementById('students-table-body').closest('.card');
        if (tableCard) {
            tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }


    // Helper to reset selections when filter changes
    function resetSelections() {
        const selectAllCheckbox = document.getElementById('selectAllStudents');
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }
        document.querySelectorAll('.student-checkbox').forEach(cb => cb.checked = false);
        if (typeof updateBatchBar === 'function') {
            updateBatchBar();
        }
    }

    // Attach Search Input Event Listener
    document.getElementById('student-search-input').addEventListener('input', function() {
        currentPage = 1;
        resetSelections();
        filterStudents();
    });

    // Attach Filter Tab Pill Click Listeners
    document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(button => {
        button.addEventListener('click', function () {
            currentPage = 1;
            resetSelections();

            document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(btn => {
                const flt = btn.dataset.filter;
                btn.classList.remove('active', 'btn-primary', 'btn-warning', 'btn-success', 'btn-secondary');
                const outlineClass = flt === '1' ? 'btn-outline-warning' : (flt === '2' ? 'btn-outline-success' : (flt === '3' ? 'btn-outline-primary' : (flt === 'none' ? 'btn-outline-secondary' : 'btn-outline-primary')));
                if (flt === 'all') btn.classList.add('btn-outline-primary');
                else btn.classList.add(outlineClass);
            });

            const currentFlt = this.dataset.filter;
            this.classList.remove('btn-outline-primary', 'btn-outline-warning', 'btn-outline-success', 'btn-outline-secondary');
            const activeClass = currentFlt === '1' ? 'btn-warning' : (currentFlt === '2' ? 'btn-success' : (currentFlt === '3' ? 'btn-primary' : (currentFlt === 'none' ? 'btn-secondary' : 'btn-primary')));
            this.classList.add('active', activeClass);
            filterStudents();
        });
    });

    // Toggle activation/deactivation
    document.querySelectorAll('.sub-toggle').forEach(toggle => {
        toggle.addEventListener('change', function() {
            const userId = this.getAttribute('data-user');
            const level = this.getAttribute('data-level');
            const action = this.checked ? 'add' : 'remove';

            this.disabled = true;

            fetch(`/admin/student/${userId}/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ level: level, action: action })
            })
            .then(response => response.json())
            .then(data => {
                this.disabled = false;
                if (!data.success) {
                    alert('حدث خطأ أثناء تحديث الاشتراك.');
                    this.checked = !this.checked;
                } else {
                    window.location.reload();
                }
            })
            .catch(error => {
                this.disabled = false;
                console.error('Error:', error);
                this.checked = !this.checked;
            });
        });
    });

    // ============ Quick Activate Panel Toggle ============
    function toggleQuickPanel(btn) {
        event.stopPropagation();
        const panel = btn.nextElementSibling;
        const wrapper = btn.closest('.quick-activate-wrapper');
        const tr = btn.closest('tr');
        const isOpen = panel.classList.contains('open');

        // Close all other open panels first
        document.querySelectorAll('.quick-activate-panel.open').forEach(p => p.classList.remove('open'));
        document.querySelectorAll('.quick-activate-wrapper.active').forEach(w => w.classList.remove('active'));
        document.querySelectorAll('tr.qa-row-active').forEach(r => r.classList.remove('qa-row-active'));

        // Toggle current
        if (!isOpen) {
            if (tr) tr.classList.add('qa-row-active');
            if (wrapper) wrapper.classList.add('active');
            panel.classList.add('open');
        }
    }

    // Close quick-activate panels when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.quick-activate-wrapper')) {
            document.querySelectorAll('.quick-activate-panel.open').forEach(p => p.classList.remove('open'));
            document.querySelectorAll('.quick-activate-wrapper.active').forEach(w => w.classList.remove('active'));
            document.querySelectorAll('tr.qa-row-active').forEach(r => r.classList.remove('qa-row-active'));
        }
    });

    function confirmDeleteStudent(studentId, button, studentEmail) {
        const studentName = button.getAttribute('data-student-name');
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'هل أنت متأكد من حذف هذا الطالب نهائياً؟',
                html: `
                    <div class="text-start dir-rtl">
                        <div class="alert alert-danger border-0 small py-2 mb-3 rounded-3">
                            <i class="bi bi-exclamation-triangle-fill me-1"></i> <strong>تحذير هام:</strong> سيتم إلغاء جميع اشتراكاته وسجلاته بالمنصة فوراً.
                        </div>
                        <div class="p-3 bg-light rounded-3 small">
                            <div class="mb-1"><strong>اسم الطالب:</strong> ${studentName}</div>
                            <div><strong>البريد الإلكتروني:</strong> <span dir="ltr">${studentEmail}</span></div>
                        </div>
                    </div>
                `,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#64748b',
                confirmButtonText: '<i class="bi bi-trash-fill me-1"></i> نعم، تأكيد الحذف النهائي',
                cancelButtonText: '<i class="bi bi-x-circle me-1"></i> إلغاء والتراجع',
                customClass: {
                    popup: 'rounded-4 border-0 shadow-lg p-4',
                    title: 'fw-bold text-dark fs-5',
                    confirmButton: 'btn btn-danger rounded-pill px-4 py-2.5 fw-bold me-2 shadow-sm',
                    cancelButton: 'btn btn-secondary rounded-pill px-4 py-2.5 fw-bold shadow-sm'
                },
                buttonsStyling: false,
                reverseButtons: true,
                background: '#ffffff'
            }).then((result) => {
                if (result.isConfirmed) {
                    const form = document.getElementById(`delete-form-${studentId}`);
                    if (form) form.submit();
                }
            });
        } else {
            if (confirm(`هل أنت متأكد من حذف الطالب ${studentName} (${studentEmail})؟`)) {
                const form = document.getElementById(`delete-form-${studentId}`);
                if (form) form.submit();
            }
        }
    }

    // Select all checkboxes handler
    const selectAllCheckbox = document.getElementById('selectAllStudents');
    const studentCheckboxes = document.querySelectorAll('.student-checkbox');
    const batchActionsBar = document.getElementById('batchActionsBar');
    const selectedCountBadge = document.getElementById('selectedCountBadge');
    const applyBatchActionButton = document.getElementById('applyBatchActionButton');
    const batchActionSelect = document.getElementById('batchActionSelect');

    function updateBatchBar() {
        const checkedBoxes = document.querySelectorAll('.student-checkbox:checked');
        const count = checkedBoxes.length;
        
        if (count > 0) {
            selectedCountBadge.textContent = count;
            batchActionsBar.classList.remove('d-none');
            batchActionsBar.classList.add('d-flex');
        } else {
            batchActionsBar.classList.remove('d-flex');
            batchActionsBar.classList.add('d-none');
        }
    }

    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            // Uniquement pour les lignes visibles (pour respecter le filtre de recherche/niveau)
            const visibleRows = Array.from(document.querySelectorAll('.student-row')).filter(r => r.style.display !== 'none');
            visibleRows.forEach(row => {
                const cb = row.querySelector('.student-checkbox');
                if (cb) cb.checked = selectAllCheckbox.checked;
            });
            updateBatchBar();
        });
    }

    studentCheckboxes.forEach(cb => {
        cb.addEventListener('change', function() {
            // Mettre à jour l'état de la case maître
            const checkedCount = document.querySelectorAll('.student-checkbox:checked').length;
            if (selectAllCheckbox) {
                selectAllCheckbox.checked = (checkedCount === studentCheckboxes.length);
            }
            updateBatchBar();
        });
    });

    if (applyBatchActionButton) {
        applyBatchActionButton.addEventListener('click', function() {
            const action = batchActionSelect.value;
            if (!action) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'warning',
                        title: 'تنبيه',
                        text: 'يرجى تحديد الإجراء المطلوب.',
                        confirmButtonText: 'حسناً',
                        customClass: {
                            popup: 'rounded-4 border-0 shadow-lg p-4',
                            confirmButton: 'btn btn-warning text-dark rounded-pill px-4 fw-bold'
                        },
                        buttonsStyling: false
                    });
                } else {
                    alert('يرجى تحديد الإجراء المطلوب.');
                }
                return;
            }

            const checkedBoxes = document.querySelectorAll('.student-checkbox:checked');
            const studentIds = Array.from(checkedBoxes).map(cb => cb.getAttribute('data-id'));

            if (studentIds.length === 0) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'warning',
                        title: 'تنبيه',
                        text: 'لم يتم تحديد أي طالب.',
                        confirmButtonText: 'حسناً',
                        customClass: {
                            popup: 'rounded-4 border-0 shadow-lg p-4',
                            confirmButton: 'btn btn-warning text-dark rounded-pill px-4 fw-bold'
                        },
                        buttonsStyling: false
                    });
                } else {
                    alert('لم يتم تحديد أي طالب.');
                }
                return;
            }

            if (action === 'email_selected') {
                window.location.href = '/admin/send-email?ids=' + encodeURIComponent(studentIds.join(','));
                return;
            }

            const isDelete = (action === 'delete');
            const title = isDelete 
                ? 'هل أنت متأكد من حذف الطلاب المحددين نهائياً؟'
                : 'هل أنت متأكد من تطبيق هذا الإجراء الجماعي؟';

            let actionText = '';
            if (action === 'delete') actionText = 'حذف الحسابات المحددة نهائياً مع كافة بياناتهم';
            else if (action === 'subscribe_1') actionText = 'تفعيل المستوى الأول (1AS) للطلاب المحددين';
            else if (action === 'subscribe_2') actionText = 'تفعيل المستوى الثاني (2AS) للطلاب المحددين';
            else if (action === 'subscribe_3') actionText = 'تفعيل المستوى الثالث (3AS) للطلاب المحددين';
            else if (action === 'unsubscribe_all') actionText = 'إلغاء تفعيل كافة الاشتراكات والمستويات للطلاب المحددين';

            const htmlContent = `
                <div class="text-start dir-rtl">
                    ${isDelete ? `
                    <div class="alert alert-danger border-0 small py-2 mb-3 rounded-3">
                        <i class="bi bi-exclamation-triangle-fill me-1"></i> <strong>تحذير هام:</strong> سيتم حذف حسابات الطلاب وكل سجلاتهم واشتراكاتهم بالمنصة فوراً.
                    </div>
                    ` : `
                    <div class="alert alert-primary border-0 small py-2 mb-3 rounded-3">
                        <i class="bi bi-info-circle-fill me-1"></i> <strong>ملاحظة:</strong> سيتم تطبيق الإجراء المختار على جميع الطلاب المحددين دفعة واحدة.
                    </div>
                    `}
                    <div class="p-3 bg-light rounded-3 small">
                        <div class="mb-1.5"><strong>عدد الطلاب المحددين:</strong> ${studentIds.length} طالب</div>
                        <div><strong>الإجراء المطلوب:</strong> <span class="badge bg-secondary rounded-pill">${actionText}</span></div>
                    </div>
                </div>
            `;

            const executeBatchAction = () => {
                applyBatchActionButton.disabled = true;
                
                const csrfInput = document.querySelector('input[name="_csrf"]');
                const csrfToken = csrfInput ? csrfInput.value : '';

                fetch('/admin/students/batch', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': csrfToken
                    },
                    body: JSON.stringify({ 
                        studentIds: studentIds, 
                        action: action,
                        _csrf: csrfToken 
                    })
                })
                .then(response => response.json())
                .then(data => {
                    applyBatchActionButton.disabled = false;
                    if (data.success) {
                        if (typeof Swal !== 'undefined') {
                            Swal.fire({
                                icon: 'success',
                                title: 'تم بنجاح',
                                text: data.message || 'تم تنفيذ الإجراء بنجاح.',
                                confirmButtonText: 'حسناً',
                                customClass: {
                                    popup: 'rounded-4 border-0 shadow-lg p-4',
                                    confirmButton: 'btn btn-primary rounded-pill px-4 fw-bold'
                                },
                                buttonsStyling: false
                            }).then(() => {
                                window.location.reload();
                            });
                        } else {
                            alert(data.message || 'تم تنفيذ الإجراء بنجاح.');
                            window.location.reload();
                        }
                    } else {
                        if (typeof Swal !== 'undefined') {
                            Swal.fire({
                                icon: 'error',
                                title: 'خطأ',
                                text: data.error || 'حدث خطأ أثناء تطبيق الإجراء.',
                                confirmButtonText: 'إغلاق',
                                customClass: {
                                    popup: 'rounded-4 border-0 shadow-lg p-4',
                                    confirmButton: 'btn btn-danger rounded-pill px-4 fw-bold'
                                },
                                buttonsStyling: false
                            });
                        } else {
                            alert(data.error || 'حدث خطأ أثناء تطبيق الإجراء.');
                        }
                    }
                })
                .catch(error => {
                    applyBatchActionButton.disabled = false;
                    console.error('Error:', error);
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            icon: 'error',
                            title: 'خطأ في الشبكة',
                            text: 'حدث خطأ أثناء الاتصال بالخادم.',
                            confirmButtonText: 'إغلاق',
                            customClass: {
                                popup: 'rounded-4 border-0 shadow-lg p-4',
                                confirmButton: 'btn btn-danger rounded-pill px-4 fw-bold'
                            },
                            buttonsStyling: false
                        });
                    } else {
                        alert('حدث خطأ في الشبكة.');
                    }
                });
            };

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: title,
                    html: htmlContent,
                    icon: isDelete ? 'warning' : 'question',
                    showCancelButton: true,
                    confirmButtonColor: isDelete ? '#ef4444' : '#4f46e5',
                    cancelButtonColor: '#64748b',
                    confirmButtonText: isDelete ? '<i class="bi bi-trash-fill me-1"></i> نعم، تأكيد الحذف' : '<i class="bi bi-check-circle-fill me-1"></i> نعم، تأكيد التطبيق',
                    cancelButtonText: '<i class="bi bi-x-circle me-1"></i> إلغاء والتراجع',
                    customClass: {
                        popup: 'rounded-4 border-0 shadow-lg p-4',
                        title: 'fw-bold text-dark fs-5',
                        confirmButton: `btn ${isDelete ? 'btn-danger' : 'btn-primary'} rounded-pill px-4 py-2.5 fw-bold me-2 shadow-sm`,
                        cancelButton: 'btn btn-secondary rounded-pill px-4 py-2.5 fw-bold shadow-sm'
                    },
                    buttonsStyling: false,
                    reverseButtons: true,
                    background: '#ffffff'
                }).then((result) => {
                    if (result.isConfirmed) {
                        executeBatchAction();
                    }
                });
            } else {
                if (confirm(isDelete ? `هل أنت متأكد من حذف الطلاب المحددين (${studentIds.length} طالب) نهائياً؟` : `هل أنت متأكد من تطبيق هذا الإجراء الجماعي على ${studentIds.length} طالب؟`)) {
                    executeBatchAction();
                }
            }
        });
    }

    // ============ Quick Student Email Modal Handlers ============
    function openQuickEmailModal(studentId, studentName, studentEmail) {
        document.getElementById('quickEmailStudentId').value = studentId;
        document.getElementById('quickEmailStudentName').textContent = studentName;
        document.getElementById('quickEmailStudentEmail').textContent = studentEmail;
        document.getElementById('quickStudentEmailSubtitle').textContent = `مراسلة مباشرة إلى ${studentName}`;
        document.getElementById('openFullEmailEditorBtn').href = `/admin/send-email?student_id=${studentId}`;

        // Reset fields
        document.getElementById('quickEmailSubject').value = '';
        document.getElementById('quickEmailTitle').value = '';
        document.getElementById('quickEmailBody').value = '';

        const modal = new bootstrap.Modal(document.getElementById('quickStudentEmailModal'));
        modal.show();
    }

    function applyQuickModalTemplate(type) {
        const tmpls = {
            live_reminder: {
                subject: 'تذكير بحصة البث المباشر �� - أكاديمية الرياضيات',
                title: 'تذكير هام بموعد حصة المباشر (Zoom Live)',
                body: `نحيطك علماً بأن حصة البث المباشر التفاعلية ستنطلق اليوم.\nيرجى الدخول إلى المنصة وتجهيز أسئلتك للمشاركة الفعالة!`
            },
            excellence: {
                subject: 'تهنئة بالتميز والنتائج المشرفة ⭐ - أكاديمية الرياضيات',
                title: 'هنيئاً لك هذا المستوى والتألق الدراسي!',
                body: `يسر الأستاذة بولقرون أن يتقدم إليك بخالص التهاني والتقدير على مجهوداتك ونتائجك الممتازة في المنصة.\nاستمر في هذا العطاء نحو العلامة الكاملة 20/20!`
            },
            attendance_alert: {
                subject: 'تنبيه بخصوص المتابعة والنشاط بالمنصة ⚠️',
                title: 'ملاحظة هامة حول استمرارية المراجعة والنشاط',
                body: `لاحظنا تراجع وتيرة نشاطك في المنصة خلال الأيام الأخيرة.\nندعوك لتسجيل الدخول واستكمال التمارين والكويزات لضمان التفوق.`
            },
            homework_feedback: {
                subject: 'ملاحظات وتوجيهات حول حلول الواجبات ��',
                title: 'توجيهات لتحسين المنهجية وصياغة البراهين',
                body: `تم الاطلاع على إجاباتك في الواجبات الأخيرة.\nيرجى مراجعة الحل النموذجي بالمنصة للتركيز على تنظيم الخطوات الحسابية.`
            }
        };
        const t = tmpls[type];
        if (t) {
            document.getElementById('quickEmailSubject').value = t.subject;
            document.getElementById('quickEmailTitle').value = t.title;
            document.getElementById('quickEmailBody').value = t.body;
        }
    }

    function submitQuickStudentEmail(event) {
        event.preventDefault();
        const form = document.getElementById('quickStudentEmailForm');
        const submitBtn = document.getElementById('quickEmailSubmitBtn');
        const studentId = document.getElementById('quickEmailStudentId').value;
        const subject = document.getElementById('quickEmailSubject').value.trim();
        const messageTitle = document.getElementById('quickEmailTitle').value.trim();
        const messageBody = document.getElementById('quickEmailBody').value.trim();
        const csrfInput = form.querySelector('input[name="_csrf"]');
        const csrfToken = csrfInput ? csrfInput.value : '';

        if (!subject || !messageTitle || !messageBody) {
            alert('جميع الحقول مطلوبة.');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1.5" role="status" aria-hidden="true"></span> جاري الإرسال...';

        fetch('/admin/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                sendMode: 'single',
                student_id: studentId,
                subject: subject,
                messageTitle: messageTitle,
                messageBody: messageBody,
                is_ajax: 'true',
                _csrf: csrfToken
            })
        })
        .then(r => r.json())
        .then(data => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-send-fill me-1.5"></i> إرسال البريد الآن';

            const modalEl = document.getElementById('quickStudentEmailModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();

            if (data.success) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'success',
                        title: 'تم إرسال البريد بنجاح! ��',
                        text: data.message || 'وصل البريد إلى صندوق الطالب بنجاح.',
                        confirmButtonText: 'ممتاز',
                        customClass: {
                            popup: 'rounded-4 border-0 shadow-lg p-4',
                            confirmButton: 'btn btn-primary rounded-pill px-4 fw-bold'
                        },
                        buttonsStyling: false
                    });
                } else {
                    alert('تم إرسال البريد بنجاح!');
                }
            } else {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'error',
                        title: 'فشل الإرسال',
                        text: data.error || 'حدث خطأ أثناء إرسال البريد.',
                        confirmButtonText: 'إغلاق',
                        customClass: {
                            popup: 'rounded-4 border-0 shadow-lg p-4',
                            confirmButton: 'btn btn-danger rounded-pill px-4 fw-bold'
                        },
                        buttonsStyling: false
                    });
                } else {
                    alert(data.error || 'حدث خطأ أثناء إرسال البريد.');
                }
            }
        })
        .catch(err => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-send-fill me-1.5"></i> إرسال البريد الآن';
            console.error('Email send error:', err);
            alert('حدث خطأ في الاتصال بالخادم.');
        });
    }

    // Initial pagination call on page load
    document.addEventListener('DOMContentLoaded', function() {
        filterStudents();
    });

// Group Filter Item click
document.addEventListener('DOMContentLoaded', () => {
    window.currentActiveGroup = 'all';
    
    document.querySelectorAll('.group-filter-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const level = item.getAttribute('data-level');
            const group = item.getAttribute('data-group');
            window.currentActiveGroup = group;
            
            // Trigger level tab click to reset pagination and base filters
            const mainBtn = document.querySelector(`.filter-tab-btn[data-filter="${level}"]`);
            if (mainBtn) mainBtn.click();
            
            // Apply group filtering via main filter function
            if (typeof filterStudents === 'function') filterStudents();
            
            // Highlight the selected item in the dropdown
            document.querySelectorAll(`.group-filter-item[data-level="${level}"]`).forEach(i => i.classList.remove('bg-light', 'text-primary'));
            item.classList.add('bg-light', 'text-primary');
        });
    });

    // Reset currentActiveGroup when a main tab is explicitly clicked by user
    document.querySelectorAll('#filter-tabs .filter-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (e.isTrusted) { // Only if clicked by human, not by script
                window.currentActiveGroup = 'all';
                document.querySelectorAll('.group-filter-item').forEach(i => i.classList.remove('bg-light', 'text-primary'));
                if (typeof filterStudents === 'function') filterStudents();
            }
        });
    });
});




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
