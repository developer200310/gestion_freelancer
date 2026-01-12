const FAV_GRID = document.getElementById("favoritesGrid");

async function loadFavorites() {
    const res = await fetch("/api/favorites/my-favorites");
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
          <img src="${f.photo}" class="card-img" alt="${f.name}" onerror="this.src='/images/default-avatar.png'">
          <div class="card-body">
            <h3 class="card-title">${f.name}</h3>
            <p class="card-subtitle">${f.skill}</p>
            <div class="card-info"><i class="fas fa-map-marker-alt"></i> ${f.city}</div>
            <div class="card-info"><i class="fas fa-briefcase"></i> ${f.experience} ${i18n.t('years') || 'years'}</div>
          </div>
          <div class="card-footer" style="justify-content: flex-end">
            <button class="btn btn-outline" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.2)" onclick="removeFavorite(${f.id})">
                <i class="fas fa-trash"></i> ${i18n.t('remove') || 'Remove'}
            </button>
          </div>
        `;
        FAV_GRID.appendChild(card);
    });
}


async function removeFavorite(id) {
    try {
        const res = await fetch(`/api/favorites/${id}`, {
            method: "DELETE"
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
