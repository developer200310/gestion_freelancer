const API_URL = "/api/auth";

// Check auth on load
async function checkAuth() {
    const user = localStorage.getItem("user");
    const isAuthPage = window.location.pathname.includes("login") || window.location.pathname.includes("register");

    if (!user && !isAuthPage && !window.location.pathname.includes("about") && window.location.pathname !== "/") {
        window.location.href = "/login.html";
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
            <a href="/login.html" class="btn btn-primary" data-i18n="nav_login">Login</a>
            <a href="/register.html" class="btn btn-outline" data-i18n="nav_register">Register</a>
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
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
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
                alert(result.message || "Registration failed");
            }
        } catch (err) {
            alert("Error registering");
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
                alert(result.message || "Login failed");
            }
        } catch (err) {
            alert("Error logging in");
        }
    });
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
