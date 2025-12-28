const API_BASE = "/api/freelancers";
const FAV_API = "/api/favorites";

let state = {
    page: 1,
    limit: 6,
    search: "",
    status: "",
    favorites: [] // store ids
};

// Elements
const grid = document.getElementById("freelancersGrid");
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
    return !!localStorage.getItem('token');
}

// Require authentication or redirect
function requireAuth(action) {
    if (!isAuthenticated()) {
        if (confirm(`You must login to ${action}. Go to login page?`)) {
            window.location.href = '/login.html';
        }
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
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            closeModal();
            loadFreelancers();
        } else {
            alert("Operation failed");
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
            fetch(`${FAV_API}/my-favorites`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            })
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
        grid.innerHTML = "<p>No freelancers found.</p>";
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    freelancers.forEach(f => {
        const isFav = state.favorites.includes(f.id);
        const isOwner = f.user_id === currentUser.id;

        const card = document.createElement("div");
        card.className = "card glass-effect";
        card.innerHTML = `
      <img src="${f.photo}" class="card-img" alt="${f.name}">
      <div class="card-body">
        <div style="display:flex; justify-content:space-between; align-items:start">
            <h3 class="card-title">${f.name}</h3>
            <span class="badge badge-${f.status}">${f.status}</span>
        </div>
        <span class="card-subtitle">${f.skill}</span>
        <div class="card-info"><i class="fas fa-map-marker-alt"></i> ${f.city}</div>
        <div class="card-info"><i class="fas fa-euro-sign"></i> ${f.rate}/h • ${f.experience} yrs exp</div>
      </div>
      <div class="card-footer">
        <button class="btn btn-outline" onclick="toggleFavorite(${f.id})">
            <i class="${isFav ? 'fas' : 'far'} fa-heart" style="${isFav ? 'color:red' : ''}"></i>
        </button>
        ${isOwner ? `
        <div>
            <button class="btn btn-outline" onclick="editFreelancer(${f.id})"><i class="fas fa-edit"></i></button>
            <button class="btn btn-danger" onclick="deleteFreelancer(${f.id})"><i class="fas fa-trash"></i></button>
        </div>` : ''}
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
    if (!confirm("Delete this freelancer?")) return;
    await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
    });
    loadFreelancers();
}

// Toggle favorite
async function toggleFavorite(id) {
    if (!requireAuth('favorite freelancers')) return;
    const isFav = state.favorites.includes(id);
    const method = isFav ? "DELETE" : "POST";
    await fetch(`${FAV_API}/${id}`, {
        method,
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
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
        openModal('Edit Freelancer'); // Assuming openModal can take a title argument
    }
}

// Modal
function openModal(title = "Add Freelancer") { // Modified to accept title
    modalTitle.innerText = title; // Set title here
    modal.classList.add("open");
}
function closeModal() {
    modal.classList.remove("open");
    form.reset();
    document.getElementById("freelancerId").value = "";
    modalTitle.innerText = "Add Freelancer";
}
window.onclick = function (event) {
    if (event.target == modal) closeModal();
}
