let currentCategory = '';
let currentSearch = '';

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);

    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const searchForm = document.getElementById('searchForm');
    if (searchForm) searchForm.addEventListener('submit', handleSearch);

    if (document.getElementById('booksList')) {
        loadBooks();
        loadRecommendations();
        loadTrending();
        loadLibraryStats();
    }
});

// Registration handler
function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    fetch('/api/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username, email, password})
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('Registration successful!');
            window.location.href = 'login.html';
        } else {
            alert('Registration failed: ' + data.message);
        }
    });
}

// Login handler
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    fetch('/api/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password})
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'home.html';
        } else {
            alert('Login failed: ' + data.message);
        }
    });
}

// Search
function handleSearch(e) {
    e.preventDefault();
    const searchQuery = document.getElementById('searchInput').value;
    currentSearch = searchQuery.toLowerCase();
    loadBooks();
}

// Filter by category
function filterBooks(category) {
    currentCategory = currentCategory === category ? '' : category;

    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(category) && currentCategory === category) btn.classList.add('active');
    });

    const selectedCategoryDiv = document.getElementById('selectedCategory');
    if (selectedCategoryDiv) {
        selectedCategoryDiv.innerHTML = currentCategory ? 
            `<p style="margin-top: 10px; color: #2563eb;">Showing: ${currentCategory} books</p>` : '';
    }

    loadBooks();
}

// Load books from API
function loadBooks() {
    fetch('/api/books')
        .then(res => res.json())
        .then(data => {
            const booksList = document.getElementById('booksList');
            const bookCount = document.getElementById('bookCount');

            let filtered = data.books.filter(book => {
                const matchesCategory = !currentCategory || book.category === currentCategory;
                const matchesSearch = !currentSearch || book.title.toLowerCase().includes(currentSearch);
                return matchesCategory && matchesSearch;
            });

            if (bookCount) bookCount.textContent = `(${filtered.length})`;

            if (filtered.length === 0) {
                booksList.innerHTML = '<p style="text-align:center; color:#666; padding:40px;">No books found.</p>';
                return;
            }

            booksList.innerHTML = filtered.map(book => `
                <div class="book-item">
                    <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:10px;">
                        <div>
                            <div class="book-title">${book.title}</div>
                            <div class="book-author">by ${book.author || 'Unknown'}</div>
                        </div>
                        <div style="display:flex; gap:5px; align-items:center;">
                            <span style="padding:2px 8px; border-radius:12px; font-size:12px; background:#e5e7eb; color:#374151;">${book.category}</span>
                        </div>
                    </div>
                    <div class="book-summary">📄 <a href="${book.url}" target="_blank">Open Book</a></div>
                </div>
            `).join('');
        });
}

// Load recommendations
function loadRecommendations() {
    fetch('/api/recommendations')
        .then(res => res.json())
        .then(data => {
            const recList = document.getElementById('recommendationsList');
            recList.innerHTML = data.recommendations.map(rec => `
                <div style="border:1px solid #ddd; border-radius:8px; padding:10px; margin-bottom:10px;">
                    <div style="font-weight:bold; font-size:14px; color:#2563eb; margin-bottom:5px;">${rec.title}</div>
                    <div style="font-size:12px; color:#666; margin-bottom:5px;">by ${rec.author}</div>
                    <div style="font-size:12px; color:#059669; margin-bottom:8px;">${rec.reason}</div>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:11px; padding:2px 6px; background:#e5e7eb; border-radius:8px;">${rec.category}</span>
                        <a href="${rec.url}" target="_blank" style="padding:4px 8px; font-size:11px; background:#2563eb; color:white; border-radius:5px; text-decoration:none;">View</a>
                    </div>
                </div>
            `).join('');
        });
}

// Load trending
function loadTrending() {
    fetch('/api/trending')
        .then(res => res.json())
        .then(data => {
            const trendingList = document.getElementById('trendingList');
            trendingList.innerHTML = data.trending.map(book => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #eee;">
                    <span style="font-size:14px;">${book.title}</span>
                    <span style="background:#e5e7eb; padding:2px 8px; border-radius:12px; font-size:12px;">${book.views} views</span>
                </div>
            `).join('');
        });
}

// Load library stats
function loadLibraryStats() {
    fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
            const stats = document.getElementById('libraryStats');
            stats.innerHTML = `
                <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px;">
                    <span>Total Books:</span>
                    <span style="font-weight:bold;">${data.total}</span>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px;">
                    <span>Available:</span>
                    <span style="font-weight:bold; color:#10b981;">${data.available}</span>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:14px;">
                    <span>Borrowed:</span>
                    <span style="font-weight:bold; color:#f59e0b;">${data.borrowed}</span>
                </div>
            `;
        });
}
