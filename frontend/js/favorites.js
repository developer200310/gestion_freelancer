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
        FAV_GRID.innerHTML = "<p>No favorites yet.</p>";
        return;
    }

    items.forEach(f => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <img src="${f.photo}" class="card-img" alt="${f.name}">
          <div class="card-body">
            <h3 class="card-title">${f.name}</h3>
            <span class="card-subtitle">${f.skill}</span>
            <div class="card-info"><i class="fas fa-map-marker-alt"></i> ${f.city}</div>
          </div>
          <div class="card-footer">
            <button class="btn btn-danger" onclick="removeFavorite(${f.id})">Remove</button>
          </div>
        `;
        FAV_GRID.appendChild(card);
    });
}

async function removeFavorite(id) {
    await fetch(`/api/favorites/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
    });
    loadFavorites();
}

loadFavorites();
