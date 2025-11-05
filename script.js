// Data storage
let books = [];
let members = [];
let transactions = [];
let categories = [];
let currentUser = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    const savedUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    if (savedUser) {
        currentUser = savedUser;
        showMainApp();
    }
});

// Login handling
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    const users = {
        'admin': { password: 'admin123', role: 'System Administrator', name: 'Admin User' },
        'librarian': { password: 'lib123', role: 'Chief Librarian', name: 'Librarian' }
    };

    if (users[username] && users[username].password === password) {
        currentUser = {
            username: username,
            name: users[username].name,
            role: users[username].role
        };
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        showMainApp();
        showNotification('Welcome back, ' + currentUser.name + '!', 'success');
    } else {
        showNotification('Invalid username or password!', 'error');
    }
});

function showMainApp() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainApp').classList.add('active');
    const cu = document.getElementById('currentUser');
    const cr = document.getElementById('currentRole');
    if (cu) cu.textContent = currentUser.name;
    if (cr) cr.textContent = currentUser.role;
    
    loadData();
    setupForms();
    updateDashboard();
    renderAllTables();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        currentUser = null;
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('mainApp').classList.remove('active');
        showNotification('You have been logged out successfully!', 'success');
    }
}

// Load data from sessionStorage
function loadData() {
    books = JSON.parse(sessionStorage.getItem('books')) || [];
    members = JSON.parse(sessionStorage.getItem('members')) || [];
    transactions = JSON.parse(sessionStorage.getItem('transactions')) || [];
    categories = JSON.parse(sessionStorage.getItem('categories')) || [];
}

// Save data to sessionStorage
function saveData() {
    sessionStorage.setItem('books', JSON.stringify(books));
    sessionStorage.setItem('members', JSON.stringify(members));
    sessionStorage.setItem('transactions', JSON.stringify(transactions));
    sessionStorage.setItem('categories', JSON.stringify(categories));
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) {
        console.log(`${type.toUpperCase()}: ${message}`);
        return;
    }
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Navigation
// Accept optional event to safely access event.target when available
function showSection(sectionId, evt) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    const sec = document.getElementById(sectionId);
    if (sec) sec.classList.add('active');

    // Guarded use of evt (was previously using global event which may be undefined)
    try {
        if (evt && evt.target) {
            const tab = evt.target.closest('.nav-tab');
            if (tab) tab.classList.add('active');
        }
    } catch (e) {
        // ignore
    }
    
    if (sectionId === 'dashboard') {
        updateDashboard();
    }
}

// Modal functions
function showModal(title, content) {
    const mt = document.getElementById('modalTitle');
    const mb = document.getElementById('modalBody');
    const modal = document.getElementById('detailsModal');
    if (mt) mt.textContent = title;
    if (mb) mb.innerHTML = content;
    if (modal) modal.classList.add('show');
}

function closeModal() {
    const modal = document.getElementById('detailsModal');
    if (modal) modal.classList.remove('show');
}

document.getElementById('detailsModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Setup forms
function setupForms() {
    // Book form
    document.getElementById('bookForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const editId = formData.get('editId');
        
        const book = {
            id: editId || 'BK' + Date.now(),
            title: formData.get('title'),
            author: formData.get('author'),
            isbn: formData.get('isbn'),
            category: formData.get('category'),
            publisher: formData.get('publisher'),
            year: formData.get('year'),
            totalCopies: parseInt(formData.get('totalCopies')) || 0,
            availableCopies: parseInt(formData.get('availableCopies')) || 0,
            shelfLocation: formData.get('shelfLocation'),
            language: formData.get('language'),
            description: formData.get('description'),
            status: 'Active',
            addedDate: editId ? (books.find(b => b.id === editId) || {}).addedDate : new Date().toISOString().split('T')[0]
        };

        if (editId) {
            const index = books.findIndex(b => b.id === editId);
            if (index !== -1) {
                books[index] = book;
                showNotification('✅ Book updated successfully!');
            } else {
                // If not found, push as new (defensive)
                books.push(book);
                showNotification('✅ Book added successfully!');
            }
        } else {
            books.push(book);
            showNotification('✅ Book added successfully!');
        }

        saveData();
        e.target.reset();
        renderBooksTable();
        updateDashboard();
        updateDropdowns();
    });

    // Member form
    document.getElementById('memberForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const editId = formData.get('editId');
        
        const member = {
            id: editId || 'MEM' + Date.now(),
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            dob: formData.get('dob'),
            membershipType: formData.get('membershipType'),
            idNumber: formData.get('idNumber'),
            validUntil: formData.get('validUntil'),
            address: formData.get('address'),
            status: 'Active',
            joinedDate: editId ? (members.find(m => m.id === editId) || {}).joinedDate : new Date().toISOString().split('T')[0]
        };

        if (editId) {
            const index = members.findIndex(m => m.id === editId);
            if (index !== -1) {
                members[index] = member;
                showNotification('✅ Member updated successfully!');
            } else {
                members.push(member);
                showNotification('✅ Member added successfully!');
            }
        } else {
            members.push(member);
            showNotification('✅ Member added successfully!');
        }

        saveData();
        e.target.reset();
        renderMembersTable();
        updateDashboard();
        updateDropdowns();
    });

    // Transaction form
    document.getElementById('transactionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const editId = formData.get('editId');
        const transactionType = formData.get('type');
        
        const transaction = {
            id: editId || 'TXN' + Date.now(),
            type: transactionType,
            memberId: formData.get('memberId'),
            bookId: formData.get('bookId'),
            issueDate: formData.get('issueDate'),
            dueDate: formData.get('dueDate'),
            returnDate: formData.get('returnDate'),
            notes: formData.get('notes'),
            status: formData.get('returnDate') ? 'Returned' : 'Issued'
        };

        // Update book availability (basic logic)
        const book = books.find(b => b.id === transaction.bookId);
        if (book) {
            if (transactionType === 'Issue' && !editId) {
                if (book.availableCopies > 0) {
                    book.availableCopies--;
                } else {
                    showNotification('⚠️ No copies available!', 'error');
                    return;
                }
            } else if (transactionType === 'Return' || transaction.returnDate) {
                // Avoid increasing beyond totalCopies; simple safety check
                if (book.availableCopies < (book.totalCopies || Infinity)) {
                    book.availableCopies++;
                }
            }
        }

        if (editId) {
            const index = transactions.findIndex(t => t.id === editId);
            if (index !== -1) {
                // NOTE: For full correctness you should adjust book.availableCopies when bookId or type changed.
                transactions[index] = transaction;
                showNotification('✅ Transaction updated successfully!');
            } else {
                transactions.push(transaction);
                showNotification('✅ Transaction created successfully!');
            }
        } else {
            transactions.push(transaction);
            showNotification('✅ Transaction created successfully!');
        }

        saveData();
        e.target.reset();
        renderTransactionsTable();
        renderBooksTable();
        updateDashboard();
    });

    // Category form
    document.getElementById('categoryForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const editId = formData.get('editId');
        
        const category = {
            id: editId || 'CAT' + Date.now(),
            name: formData.get('name'),
            code: formData.get('code'),
            description: formData.get('description'),
            status: 'Active'
        };

        if (editId) {
            const index = categories.findIndex(c => c.id === editId);
            if (index !== -1) {
                categories[index] = category;
                showNotification('✅ Category updated successfully!');
            } else {
                categories.push(category);
                showNotification('✅ Category added successfully!');
            }
        } else {
            categories.push(category);
            showNotification('✅ Category added successfully!');
        }

        saveData();
        e.target.reset();
        renderCategoriesTable();
        updateDashboard();
        updateDropdowns();
    });

    updateDropdowns();
}

// Update dropdowns (try multiple IDs to be robust vs markup)
function updateDropdowns() {
    // Member select: try to update both potential element IDs
    const memberSelectCandidates = ['transactionMember', 'transactionMemberId', 'memberId', 'transactionMemberSelect'];
    let memberSelect = null;
    for (const id of memberSelectCandidates) {
        const el = document.getElementById(id);
        if (el) { memberSelect = el; break; }
    }
    if (memberSelect) {
        memberSelect.innerHTML = '<option value="">Select member</option>';
        members.forEach(member => {
            const name = `${member.firstName || ''} ${member.lastName || ''}`.trim();
            memberSelect.innerHTML += `<option value="${member.id}">${name} - ${member.id}</option>`;
        });
    }

    // Book select
    const bookSelectCandidates = ['transactionBook', 'bookId', 'transactionBookId'];
    let bookSelect = null;
    for (const id of bookSelectCandidates) {
        const el = document.getElementById(id);
        if (el) { bookSelect = el; break; }
    }
    if (bookSelect) {
        bookSelect.innerHTML = '<option value="">Select book</option>';
        books.forEach(book => {
            bookSelect.innerHTML += `<option value="${book.id}">${book.title} - ${book.author || ''}</option>`;
        });
    }

    // Category select for book form
    const categorySelectCandidates = ['bookCategory', 'category', 'categorySelect'];
    let categorySelect = null;
    for (const id of categorySelectCandidates) {
        const el = document.getElementById(id);
        if (el) { categorySelect = el; break; }
    }
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Select category</option>';
        categories.forEach(cat => {
            categorySelect.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
        });
    }
}

// Update dashboard
function updateDashboard() {
    const tb = document.getElementById('totalBooks');
    const tm = document.getElementById('totalMembers');
    const tt = document.getElementById('totalTransactions');
    const tc = document.getElementById('totalCategories');
    if (tb) tb.textContent = books.length;
    if (tm) tm.textContent = members.length;
    if (tt) tt.textContent = transactions.length;
    if (tc) tc.textContent = categories.length;
    
    renderRecentTransactions();
}

// Render recent transactions on dashboard
function renderRecentTransactions() {
    const container = document.getElementById('recentTransactionsTable');
    
    if (!container) return;

    if (transactions.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔄</div><h3>No transactions yet</h3><p>Create your first transaction to get started</p></div>';
        return;
    }

    const recentTransactions = transactions.slice(-5).reverse();
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Transaction ID</th>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Type</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    recentTransactions.forEach(transaction => {
        const member = members.find(m => m.id === transaction.memberId);
        const book = books.find(b => b.id === transaction.bookId);
        
        // Check if overdue
        const today = new Date();
        const dueDate = transaction.dueDate ? new Date(transaction.dueDate) : null;
        const isOverdue = !transaction.returnDate && dueDate && today > dueDate;
        const status = transaction.returnDate ? 'Returned' : (isOverdue ? 'Overdue' : 'Issued');
        
        html += `
            <tr>
                <td><strong>${transaction.id}</strong></td>
                <td>${member ? member.firstName + ' ' + member.lastName : 'Unknown'}</td>
                <td>${book ? book.title : 'Unknown'}</td>
                <td>${transaction.type}</td>
                <td>${formatDate(transaction.issueDate)}</td>
                <td>${formatDate(transaction.dueDate)}</td>
                <td><span class="status-badge ${status.toLowerCase()}">${status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon view" onclick="viewTransaction('${transaction.id}')">View</button>
                        <button class="btn-icon edit" onclick="editTransaction('${transaction.id}')">Edit</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render books table
function renderBooksTable() {
    const container = document.getElementById('booksTable');
    if (!container) return;
    
    if (books.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><h3>No books in collection</h3><p>Add your first book using the form above</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Book ID</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>ISBN</th>
                    <th>Category</th>
                    <th>Total Copies</th>
                    <th>Available</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    books.forEach(book => {
        html += `
            <tr>
                <td><strong>${book.id}</strong></td>
                <td>${book.title}</td>
                <td>${book.author || '-'}</td>
                <td>${book.isbn || '-'}</td>
                <td>${book.category || '-'}</td>
                <td>${book.totalCopies || 0}</td>
                <td>${book.availableCopies || 0}</td>
                <td><span class="status-badge active">${book.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon view" onclick="viewBook('${book.id}')">View</button>
                        <button class="btn-icon edit" onclick="editBook('${book.id}')">Edit</button>
                        <button class="btn-icon delete" onclick="deleteBook('${book.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render members table
function renderMembersTable() {
    const container = document.getElementById('membersTable');
    if (!container) return;
    
    if (members.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👥</div><h3>No members registered</h3><p>Add your first member using the form above</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Member ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Type</th>
                    <th>Valid Until</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    members.forEach(member => {
        html += `
            <tr>
                <td><strong>${member.id}</strong></td>
                <td>${(member.firstName || '') + ' ' + (member.lastName || '')}</td>
                <td>${member.email || '-'}</td>
                <td>${member.phone || '-'}</td>
                <td>${member.membershipType || '-'}</td>
                <td>${member.validUntil || 'N/A'}</td>
                <td><span class="status-badge active">${member.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon view" onclick="viewMember('${member.id}')">View</button>
                        <button class="btn-icon edit" onclick="editMember('${member.id}')">Edit</button>
                        <button class="btn-icon delete" onclick="deleteMember('${member.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render transactions table
function renderTransactionsTable() {
    const container = document.getElementById('transactionsTable');
    if (!container) return;
    
    if (transactions.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔄</div><h3>No transactions recorded</h3><p>Create your first transaction using the form above</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Transaction ID</th>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Type</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    transactions.forEach(transaction => {
        const member = members.find(m => m.id === transaction.memberId);
        const book = books.find(b => b.id === transaction.bookId);
        
        const today = new Date();
        const dueDate = transaction.dueDate ? new Date(transaction.dueDate) : null;
        const isOverdue = !transaction.returnDate && dueDate && today > dueDate;
        const status = transaction.returnDate ? 'Returned' : (isOverdue ? 'Overdue' : 'Issued');
        
        html += `
            <tr>
                <td><strong>${transaction.id}</strong></td>
                <td>${member ? member.firstName + ' ' + member.lastName : 'Unknown'}</td>
                <td>${book ? book.title : 'Unknown'}</td>
                <td>${transaction.type}</td>
                <td>${formatDate(transaction.issueDate)}</td>
                <td>${formatDate(transaction.dueDate)}</td>
                <td>${transaction.returnDate ? formatDate(transaction.returnDate) : '-'}</td>
                <td><span class="status-badge ${status.toLowerCase()}">${status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon view" onclick="viewTransaction('${transaction.id}')">View</button>
                        <button class="btn-icon edit" onclick="editTransaction('${transaction.id}')">Edit</button>
                        <button class="btn-icon delete" onclick="deleteTransaction('${transaction.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render categories table
function renderCategoriesTable() {
    const container = document.getElementById('categoriesTable');
    if (!container) return;
    
    if (categories.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🏷️</div><h3>No categories added</h3><p>Add your first category using the form above</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Code</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Books Count</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    categories.forEach(category => {
        const bookCount = books.filter(b => b.category === category.name).length;
        
        html += `
            <tr>
                <td><strong>${category.code}</strong></td>
                <td>${category.name}</td>
                <td>${category.description || 'N/A'}</td>
                <td>${bookCount}</td>
                <td><span class="status-badge active">${category.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon view" onclick="viewCategory('${category.id}')">View</button>
                        <button class="btn-icon edit" onclick="editCategory('${category.id}')">Edit</button>
                        <button class="btn-icon delete" onclick="deleteCategory('${category.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Render all tables
function renderAllTables() {
    renderBooksTable();
    renderMembersTable();
    renderTransactionsTable();
    renderCategoriesTable();
}

// Edit functions
function editBook(id) {
    const book = books.find(b => b.id === id);
    if (!book) return;
    
    const form = document.getElementById('bookForm');
    if (!form) return;
    form.title.value = book.title || '';
    form.author.value = book.author || '';
    form.isbn.value = book.isbn || '';
    form.category.value = book.category || '';
    form.publisher.value = book.publisher || '';
    form.year.value = book.year || '';
    form.totalCopies.value = book.totalCopies || 0;
    form.availableCopies.value = book.availableCopies || 0;
    form.shelfLocation.value = book.shelfLocation || '';
    form.language.value = book.language || '';
    form.description.value = book.description || '';
    form.editId.value = book.id;
    
    const btn = form.querySelector('.btn-primary');
    if (btn) btn.textContent = 'Update Book';
    showSection('books');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification('📝 Edit book details and click Update', 'success');
}

function editMember(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    const form = document.getElementById('memberForm');
    if (!form) return;
    form.firstName.value = member.firstName || '';
    form.lastName.value = member.lastName || '';
    form.email.value = member.email || '';
    form.phone.value = member.phone || '';
    form.dob.value = member.dob || '';
    form.membershipType.value = member.membershipType || '';
    form.idNumber.value = member.idNumber || '';
    form.validUntil.value = member.validUntil || '';
    form.address.value = member.address || '';
    form.editId.value = member.id;
    
    const btn = form.querySelector('.btn-success');
    if (btn) btn.textContent = 'Update Member';
    showSection('members');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification('📝 Edit member details and click Update', 'success');
}

function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    const form = document.getElementById('transactionForm');
    if (!form) return;
    form.type.value = transaction.type || '';
    form.memberId.value = transaction.memberId || '';
    form.bookId.value = transaction.bookId || '';
    form.issueDate.value = transaction.issueDate || '';
    form.dueDate.value = transaction.dueDate || '';
    form.returnDate.value = transaction.returnDate || '';
    form.notes.value = transaction.notes || '';
    form.editId.value = transaction.id;
    
    const btn = form.querySelector('.btn-primary');
    if (btn) btn.textContent = 'Update Transaction';
    showSection('transactions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification('📝 Edit transaction details and click Update', 'success');
}

function editCategory(id) {
    const category = categories.find(c => c.id === id);
    if (!category) return;
    
    const form = document.getElementById('categoryForm');
    if (!form) return;
    form.name.value = category.name || '';
    form.code.value = category.code || '';
    form.description.value = category.description || '';
    form.editId.value = category.id;
    
    const btn = form.querySelector('.btn-success');
    if (btn) btn.textContent = 'Update Category';
    showSection('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification('📝 Edit category details and click Update', 'success');
}

// Delete functions
function deleteBook(id) {
    if (confirm('⚠️ Are you sure you want to delete this book? This action cannot be undone.')) {
        // Optional: check transactions referencing this book and warn
        const dependent = transactions.find(t => t.bookId === id);
        if (dependent) {
            if (!confirm('There are transactions referencing this book. Deleting will not remove those transactions. Proceed?')) return;
        }

        books = books.filter(b => b.id !== id);
        saveData();
        renderBooksTable();
        updateDashboard();
        updateDropdowns();
        showNotification('🗑️ Book deleted successfully!');
    }
}

function deleteMember(id) {
    if (confirm('⚠️ Are you sure you want to delete this member? This action cannot be undone.')) {
        // Optional: check for dependent transactions
        const dependent = transactions.find(t => t.memberId === id);
        if (dependent) {
            if (!confirm('There are transactions referencing this member. Deleting will not remove those transactions. Proceed?')) return;
        }

        members = members.filter(m => m.id !== id);
        saveData();
        renderMembersTable();
        updateDashboard();
        updateDropdowns();
        showNotification('🗑️ Member deleted successfully!');
    }
}

function deleteTransaction(id) {
    if (confirm('⚠️ Are you sure you want to delete this transaction? This action cannot be undone.')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        renderTransactionsTable();
        updateDashboard();
        showNotification('🗑️ Transaction deleted successfully!');
    }
}

function deleteCategory(id) {
    if (confirm('⚠️ Are you sure you want to delete this category? This action cannot be undone.')) {
        // Optionally reassign or remove category from books
        const category = categories.find(c => c.id === id);
        if (category) {
            const bookCount = books.filter(b => b.category === category.name).length;
            if (bookCount > 0) {
                if (!confirm(`${bookCount} books belong to this category. Deleting will leave those books without this category. Proceed?`)) return;
            }
        }

        categories = categories.filter(c => c.id !== id);
        saveData();
        renderCategoriesTable();
        updateDashboard();
        updateDropdowns();
        showNotification('🗑️ Category deleted successfully!');
    }
}

// View functions
function viewBook(id) {
    const book = books.find(b => b.id === id);
    if (!book) {
        showNotification('Book not found', 'error');
        return;
    }
    
    const content = `
        <div class="detail-row">
            <div class="detail-label">Book ID:</div>
            <div class="detail-value"><strong>${book.id}</strong></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Title:</div>
            <div class="detail-value">${book.title || '-'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Author:</div>
            <div class="detail-value">${book.author || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">ISBN:</div>
            <div class="detail-value">${book.isbn || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Category:</div>
            <div class="detail-value">${book.category || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Publisher:</div>
            <div class="detail-value">${book.publisher || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Publication Year:</div>
            <div class="detail-value">${book.year || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Total Copies:</div>
            <div class="detail-value">${book.totalCopies || 0}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Available Copies:</div>
            <div class="detail-value">${book.availableCopies || 0}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Shelf Location:</div>
            <div class="detail-value">${book.shelfLocation || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Language:</div>
            <div class="detail-value">${book.language || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Description:</div>
            <div class="detail-value">${book.description || 'No description provided'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value"><span class="status-badge active">${book.status}</span></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Added Date:</div>
            <div class="detail-value">${book.addedDate || 'N/A'}</div>
        </div>
    `;
    
    showModal('📚 Book Details', content);
}

function viewMember(id) {
    const member = members.find(m => m.id === id);
    if (!member) {
        showNotification('Member not found', 'error');
        return;
    }
    
    const content = `
        <div class="detail-row">
            <div class="detail-label">Member ID:</div>
            <div class="detail-value"><strong>${member.id}</strong></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Full Name:</div>
            <div class="detail-value">${(member.firstName || '') + ' ' + (member.lastName || '')}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Email:</div>
            <div class="detail-value">${member.email || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Phone:</div>
            <div class="detail-value">${member.phone || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Date of Birth:</div>
            <div class="detail-value">${member.dob || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Membership Type:</div>
            <div class="detail-value">${member.membershipType || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">ID Number:</div>
            <div class="detail-value">${member.idNumber || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Valid Until:</div>
            <div class="detail-value">${member.validUntil || 'N/A'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Address:</div>
            <div class="detail-value">${member.address || 'Not specified'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value"><span class="status-badge active">${member.status}</span></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Joined Date:</div>
            <div class="detail-value">${member.joinedDate || 'N/A'}</div>
        </div>
    `;
    
    showModal('👤 Member Details', content);
}

function viewTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
        showNotification('Transaction not found', 'error');
        return;
    }

    const member = members.find(m => m.id === transaction.memberId);
    const book = books.find(b => b.id === transaction.bookId);

    const content = `
        <div class="detail-row">
            <div class="detail-label">Transaction ID:</div>
            <div class="detail-value"><strong>${transaction.id}</strong></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Member:</div>
            <div class="detail-value">${member ? (member.firstName + ' ' + member.lastName) : 'Unknown'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Book:</div>
            <div class="detail-value">${book ? book.title : 'Unknown'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Type:</div>
            <div class="detail-value">${transaction.type}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Issue Date:</div>
            <div class="detail-value">${formatDate(transaction.issueDate)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Due Date:</div>
            <div class="detail-value">${formatDate(transaction.dueDate)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Return Date:</div>
            <div class="detail-value">${transaction.returnDate ? formatDate(transaction.returnDate) : '-'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Notes:</div>
            <div class="detail-value">${transaction.notes || 'N/A'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value"><span class="status-badge ${transaction.returnDate ? 'returned' : 'issued'}">${transaction.returnDate ? 'Returned' : 'Issued'}</span></div>
        </div>
    `;
    showModal('🔄 Transaction Details', content);
}

function viewCategory(id) {
    const category = categories.find(c => c.id === id);
    if (!category) {
        showNotification('Category not found', 'error');
        return;
    }

    const bookCount = books.filter(b => b.category === category.name).length;

    const content = `
        <div class="detail-row">
            <div class="detail-label">Code:</div>
            <div class="detail-value"><strong>${category.code}</strong></div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Name:</div>
            <div class="detail-value">${category.name}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Description:</div>
            <div class="detail-value">${category.description || 'N/A'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Books Count:</div>
            <div class="detail-value">${bookCount}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value"><span class="status-badge active">${category.status}</span></div>
        </div>
    `;
    showModal('🏷️ Category Details', content);
}

// Helper: safely format dates or return '-'
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr; // return raw if not ISO but present
    return d.toISOString().split('T')[0];
}
// --- Chatbot Functionality ---
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotWindow = document.getElementById('chatbot-window');
const closeChat = document.getElementById('closeChat');
const sendMessage = document.getElementById('sendMessage');
const userInput = document.getElementById('userInput');
const messages = document.getElementById('chatbot-messages');

chatbotToggle.addEventListener('click', () => chatbotWindow.classList.toggle('hidden'));
closeChat.addEventListener('click', () => chatbotWindow.classList.add('hidden'));

sendMessage.addEventListener('click', () => {
  const text = userInput.value.trim();
  if (!text) return;
  const userMsg = document.createElement('div');
  userMsg.className = 'user-message';
  userMsg.textContent = text;
  messages.appendChild(userMsg);

  // Bot auto-reply
  const botReply = document.createElement('div');
  botReply.className = 'bot-message';
  botReply.textContent = getBotReply(text);
  messages.appendChild(botReply);

  userInput.value = '';
  messages.scrollTop = messages.scrollHeight;
});

function getBotReply(text) {
  text = text.toLowerCase();
  if (text.includes('book')) return "You can add, edit, or search books in the 'Books' section 📖.";
  if (text.includes('member')) return "Go to 'Members' to manage or add new library users 👥.";
  if (text.includes('transaction')) return "Use the 'Transactions' tab to issue or return books 🔄.";
  if (text.includes('payment')) return "In the Transactions tab, use the payment gateway section 💳.";
  return "I'm still learning 🤖 — try asking about books, members, or payments!";
}

// --- Payment Simulation ---
document.getElementById('paymentForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const amount = e.target.amount.value;
  alert(`✅ Payment of ₹${amount} was successful!`);
  e.target.reset();
});
