const API_BASE = "/api/freelancers";
const FAV_API = "/api/favorites";
const userData = localStorage.getItem("user");
const currentUser = userData ? JSON.parse(userData) : { id: null };

let state = {
    page: 1,
    limit: 3,
    search: "",
    status: "",
    favorites: [] // store ids
};

// Elements
const grid = document.getElementById("freelancerGrid");
const pagination = document.getElementById("pagination");
const modal = document.getElementById("freelancerModal");
const form = document.getElementById("freelancerForm");
const modalTitle = document.getElementById("modalTitle");

// Listeners
document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    state.page = 1;
    loadFreelancers();
});

document.getElementById("statusFilter").addEventListener("change", (e) => {
    state.status = e.target.value;
    state.page = 1;
    loadFreelancers();
});

// Check if user is authenticated
function isAuthenticated() {
    return !!localStorage.getItem('user');
}

// Require authentication or redirect
function requireAuth(action) {
    if (!isAuthenticated()) {
        showConfirm({
            title: i18n.t('login_required') || "Login Required",
            message: `You must login to ${action}. Go to login page?`,
            icon: "fa-user-lock",
            confirmText: i18n.t('nav_login') || "Login",
            cancelText: i18n.t('cancel') || "Cancel",
            onConfirm: () => window.location.href = '/login.html'
        });
        return false;
    }
    return true;
}

document.getElementById("addBtn").addEventListener("click", () => {
    if (!requireAuth('add freelancers')) return;
    openModal();
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("freelancerId").value;
    const payload = {
        name: document.getElementById("fName").value,
        skill: document.getElementById("fSkill").value,
        rate: document.getElementById("fRate").value,
        experience: document.getElementById("fExp").value,
        city: document.getElementById("fCity").value,
        photo: document.getElementById("fPhoto").value || "https://via.placeholder.com/300",
        status: document.getElementById("fStatus").value
    };

    const method = id ? "PUT" : "POST";
    const url = id ? `${API_BASE}/${id}` : API_BASE;

    try {
        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            closeModal();
            loadFreelancers();
            showToast(id ? "Freelancer updated!" : "Freelancer added!", "success");
        } else {
            showToast("Operation failed", "error");
        }
    } catch (err) {
        console.error(err);
    }
});

// Load Data
async function loadFreelancers() {
    const query = new URLSearchParams({
        page: state.page,
        limit: state.limit,
        search: state.search,
        status: state.status
    });

    try {
        // parallel fetch for favorites to mark them
        const [resItems, resFavs] = await Promise.all([
            fetch(`${API_BASE}?${query}`),
            fetch(`${FAV_API}/my-favorites`)
        ]);

        const data = await resItems.json();
        const favData = await resFavs.json();

        if (resFavs.ok) {
            state.favorites = favData.data.map(f => f.id);
        }

        if (data.success) {
            renderGrid(data.data);
            renderPagination(data.pagination);
        }
    } catch (err) {
        console.error(err);
    }
}

function renderGrid(freelancers) {
    grid.innerHTML = "";
    if (!freelancers.length) {
        grid.innerHTML = `<p>${i18n.t('no_freelancers') || 'No freelancers found.'}</p>`;
        return;
    }

    freelancers.forEach(f => {
        const isFav = state.favorites.includes(f.id);
        const isOwner = f.user_id === currentUser.id;
        const experience = parseInt(f.experience) || 0;
        const isSuper = experience >= 5;

        // Clean photo URL
        let photoUrl = (f.photo && f.photo !== "null" && f.photo !== "undefined") ? f.photo : `https://ui-avatars.com/api/?name=${encodeURIComponent(f.name)}&background=f3f3f6&color=7d808e&size=512`;

        // If it's a local filename, look in images folder
        if (photoUrl && !photoUrl.startsWith('http') && !photoUrl.startsWith('/') && !photoUrl.startsWith('data:')) {
            photoUrl = `images/${photoUrl}`;
        }

        const card = document.createElement("div");
        card.className = "card glass-effect w-90";
        card.innerHTML = `
            <div style="position: relative;">
                <img src="${photoUrl}" class="card-img" alt="${f.name}" onerror="this.src='/images/default-avatar.png'">
                <button class="favorite-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavorite(${f.id})">
                    <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                </button>
            </div>
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
                    <h3 class="card-title">${f.name}</h3>
                    <div class="rating">
                        <i class="fas fa-star"></i>
                        <span class="rating-value">5.0</span>
                    </div>
                </div>
                <p class="card-subtitle">${f.skill}</p>
                <div class="card-info">
                    <i class="fas fa-map-marker-alt"></i> ${f.city}
                </div>
                <div class="card-info">
                    <i class="fas fa-briefcase"></i> ${f.experience} ${i18n.t('years') || 'years'}
                </div>
                <div style="margin-top: 0.75rem; display: flex; gap: 0.5rem;">
                    ${isSuper ? `<span class="badge badge-available">Super Malter</span>` : ''}
                    <span class="badge badge-${f.status || 'available'}">${f.status || 'available'}</span>
                </div>
            </div>
            <div class="card-footer">
                <div class="price">
                    <span class="amount">${f.rate}€</span>
                    <span class="period">/h</span>
                </div>
                <div class="card-actions">
                    ${isOwner ? `
                        <button onclick="editFreelancer(${f.id})" class="action-btn edit-btn" title="${i18n.t('edit')}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="deleteFreelancer(${f.id})" class="action-btn delete-btn" title="${i18n.t('delete')}">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function renderPagination(pageInfo) {
    pagination.innerHTML = "";
    for (let i = 1; i <= pageInfo.totalPages; i++) {
        const btn = document.createElement("div");
        btn.className = `page-item ${i === state.page ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => {
            state.page = i;
            loadFreelancers();
        };
        pagination.appendChild(btn);
    }
}

// Actions
// Delete
async function deleteFreelancer(id) {
    if (!requireAuth('delete freelancers')) return;

    showConfirm({
        title: "Delete Freelancer",
        message: "Are you sure you want to remove this freelancer from the platform?",
        icon: "fa-trash-alt",
        confirmText: "Delete",
        onConfirm: async () => {
            const res = await fetch(`${API_BASE}/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                showToast("Freelancer deleted", "success");
                loadFreelancers();
            } else {
                showToast("Failed to delete", "error");
            }
        }
    });
}

// Toggle favorite
async function toggleFavorite(id) {
    if (!requireAuth('favorite freelancers')) return;
    const isFav = state.favorites.includes(id);
    const method = isFav ? "DELETE" : "POST";
    await fetch(`${FAV_API}/${id}`, {
        method
    });
    // Assuming loadFavorites() is a function that updates the state.favorites
    // If not, it should be loadFreelancers() to refresh the grid.
    // For now, keeping it as per instruction.
    // await loadFavorites(); // This function is not defined in the provided context.
    loadFreelancers(); // Refresh the grid to show updated favorite status
}

// Edit freelancer
async function editFreelancer(id) {
    if (!requireAuth('edit freelancers')) return;
    const res = await fetch(`${API_BASE}/${id}`);
    const json = await res.json();
    if (json.success) {
        const f = json.data;
        document.getElementById("freelancerId").value = f.id;
        document.getElementById("fName").value = f.name;
        document.getElementById("fSkill").value = f.skill;
        document.getElementById("fRate").value = f.rate;
        document.getElementById("fExp").value = f.experience;
        document.getElementById("fCity").value = f.city;
        document.getElementById("fPhoto").value = f.photo;
        document.getElementById("fStatus").value = f.status;
        openModal(true); // Edit mode
    }
}

// Modal
function openModal(isEdit = false) {
    modalTitle.setAttribute('data-i18n', isEdit ? 'modal_edit_title' : 'modal_add_title');
    i18n.applyTranslations(); // Refresh titles
    modal.classList.add("open");
}
function closeModal() {
    modal.classList.remove("open");
    form.reset();
    document.getElementById("freelancerId").value = "";
    modalTitle.setAttribute('data-i18n', 'modal_add_title');
    i18n.applyTranslations();
}
window.onclick = function (event) {
    if (event.target == modal) closeModal();
}
