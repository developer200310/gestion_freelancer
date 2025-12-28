const FAV_GRID = document.getElementById("favoritesGrid");

async function loadFavorites() {
    const res = await fetch("/api/favorites/my-favorites", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
    });
    const json = await res.json();

    if (json.success) {
        renderFavs(json.data);
    }
}

function renderFavs(items) {
    FAV_GRID.innerHTML = "";
    if (!items.length) {
        FAV_GRID.innerHTML = `<p style="text-align:center; padding:3rem; color:var(--text-muted)">${i18n.t('no_favorites') || 'No favorites yet.'}</p>`;
        return;
    }

    items.forEach(f => {
        const card = document.createElement("div");
        card.className = "card glass-effect";
        card.innerHTML = `
          <img src="${f.photo}" class="card-img" alt="${f.name}" onerror="this.src='https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=300&fit=crop&q=80'">
          <div class="card-body">
            <h3 class="card-title">${f.name}</h3>
            <span class="card-subtitle">${f.skill}</span>
            <div class="card-info"><i class="fas fa-map-marker-alt"></i> ${f.city}</div>
          </div>
          <div class="card-footer" style="justify-content: flex-end">
            <button class="btn btn-danger" onclick="removeFavorite(${f.id})">
                <i class="fas fa-trash"></i> ${i18n.t('remove') || 'Remove'}
            </button>
          </div>
        `;
        FAV_GRID.appendChild(card);
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}

async function removeFavorite(id) {
    try {
        const res = await fetch(`/api/favorites/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        const json = await res.json();
        if (json.success) {
            showToast(i18n.t('removed_fav') || "Removed from favorites");
            loadFavorites();
        }
    } catch (err) {
        console.error(err);
    }
}

loadFavorites();
window.addEventListener('languageChanged', loadFavorites);
