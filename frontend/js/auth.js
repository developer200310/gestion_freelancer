const API_URL = "/api/auth";

// Check auth on load
async function checkAuth() {
    const user = localStorage.getItem("user");
    const isHomePage = window.location.pathname.includes("home.html");
    const isRoot = window.location.pathname === "/" || window.location.pathname.endsWith("index.html");
    const isAuthPage = window.location.pathname.includes("login.html") || window.location.pathname.includes("register.html");

    // If logged in and on home/login/register, go to dashboard (index.html)
    if (user && (isHomePage || isAuthPage)) {
        window.location.href = "/index.html";
        return user;
    }

    // If NOT logged in and NOT on home or about, go to home
    if (!user && !isHomePage && !window.location.pathname.includes("about.html")) {
        window.location.href = "/home.html";
    }
    return user;
}

// Render dynamic navbar links
function renderNavbar() {
    const authNav = document.getElementById('authNav');
    if (!authNav) return;

    const user = localStorage.getItem('user');
    const path = window.location.pathname;

    if (user) {
        authNav.innerHTML = `
            <a href="/favorites.html" class="nav-link ${path.includes('favorites') ? 'active' : ''}" data-i18n="nav_favorites">Favorites</a>
            <a href="/scraping.html" class="nav-link ${path.includes('scraping') ? 'active' : ''}" data-i18n="nav_scraping">Scraping</a>
            <a href="/statistics.html" class="nav-link ${path.includes('statistics') ? 'active' : ''}" data-i18n="nav_stats">Statistics</a>
            <button onclick="logout()" class="btn btn-outline" data-i18n="nav_logout">Logout</button>
        `;
    } else {
        authNav.innerHTML = `
            <a href="/home.html" class="btn btn-primary" data-i18n="nav_login">Login</a>
        `;
    }

    // Re-run i18n if available to translate new links
    if (window.i18n && typeof i18n.updateTexts === 'function') {
        i18n.updateTexts();
    }
}

// Mobile menu toggle
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();
});

// Register
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {
            username: document.getElementById("username").value,
            email: document.getElementById("email_reg") ? document.getElementById("email_reg").value : document.getElementById("email").value,
            password: document.getElementById("password_reg") ? document.getElementById("password_reg").value : document.getElementById("password").value
        };

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                localStorage.setItem("user", JSON.stringify(result.user));
                window.location.href = "/index.html";
            } else {
                showToast(result.message || "Registration failed", "error");
            }
        } catch (err) {
            showToast("Error registering", "error");
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            const res = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                localStorage.setItem("user", JSON.stringify(result.user));
                window.location.href = "/index.html";
            } else {
                showToast(result.message || "Login failed", "error");
            }
        } catch (err) {
            showToast("Error logging in", "error");
        }
    });
}

// Global Toast Notification
function showToast(message, type = 'success') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

// Global Confirmation Modal
function showConfirm({
    title = "Are you sure?",
    message = "This action cannot be undone.",
    icon = "fa-question-circle",
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm = () => { },
    onCancel = () => { }
}) {
    let modal = document.getElementById('confirmModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'confirmModal';
        modal.className = 'confirm-modal';
        modal.innerHTML = `
            <div class="confirm-content">
                <i class="fas ${icon} confirm-icon" id="confirmIcon"></i>
                <h3 class="confirm-title" id="confirmTitle">${title}</h3>
                <p class="confirm-message" id="confirmMessage">${message}</p>
                <div class="confirm-actions">
                    <button class="btn btn-outline" id="confirmCancelBtn">${cancelText}</button>
                    <button class="btn btn-primary" id="confirmConfirmBtn">${confirmText}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        // Update content for existing modal
        document.getElementById('confirmTitle').innerText = title;
        document.getElementById('confirmMessage').innerText = message;
        document.getElementById('confirmIcon').className = `fas ${icon} confirm-icon`;
        document.getElementById('confirmConfirmBtn').innerText = confirmText;
        document.getElementById('confirmCancelBtn').innerText = cancelText;
    }

    const confirmBtn = document.getElementById('confirmConfirmBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');

    const close = () => {
        modal.classList.remove('open');
        // Clean up listeners to prevent memory leaks and double-triggers
        confirmBtn.replaceWith(confirmBtn.cloneNode(true));
        cancelBtn.replaceWith(cancelBtn.cloneNode(true));
    };

    modal.classList.add('open');

    document.getElementById('confirmConfirmBtn').addEventListener('click', () => {
        close();
        onConfirm();
    });

    document.getElementById('confirmCancelBtn').addEventListener('click', () => {
        close();
        onCancel();
    });

    // Close on backdrop click
    modal.onclick = (e) => {
        if (e.target === modal) {
            close();
            onCancel();
        }
    };
}

// Logout
async function logout() {
    try {
        await fetch(`${API_URL}/logout`, { method: "POST" });
    } catch (err) {
        console.error("Logout failed", err);
    }
    localStorage.removeItem("user");
    window.location.href = "/login.html";
}
