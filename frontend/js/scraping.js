const TABLE = document.getElementById("scrapingTable");
const BTN = document.getElementById("triggerBtn");

// Toast notification function
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.innerHTML = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.className = 'toast', 3000);
}

BTN.addEventListener("click", async () => {
    BTN.disabled = true;
    BTN.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scraping...';

    const city = document.getElementById('citySelect').value;
    const keyword = document.getElementById('keywordInput').value;

    try {
        const res = await fetch("/api/scraping/trigger", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ city, keyword })
        });
        const json = await res.json();

        // Show message with optional sheet link
        let message = json.message || "Scraping triggered!";
        if (json.sheetUrl) {
            message += ` <a href="${json.sheetUrl}" target="_blank" style="color: #10b981; text-decoration: underline;">Open Google Sheet</a>`;
        }
        showToast(message, 'success');

        // Reload data after 1 second
        setTimeout(loadData, 1000);
    } catch (err) {
        showToast("Failed to trigger scraping", 'error');
    } finally {
        BTN.disabled = false;
        BTN.innerHTML = '<i class="fas fa-search"></i> Scrape Businesses';
    }
});

async function loadData() {
    const res = await fetch("/api/scraping", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
    });
    const json = await res.json();
    if (json.success) {
        renderTable(json.data);
    }
}

function renderTable(data) {
    TABLE.innerHTML = "";
    if (!data.length) {
        TABLE.innerHTML = "<tr><td colspan='5' style='padding:1rem; text-align:center'>No data found. Click 'Scrape Businesses' to fetch data from Google Maps.</td></tr>";
        return;
    }
    data.forEach(item => {
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid var(--border-color)";
        tr.innerHTML = `
            <td style="padding:1rem; font-weight:500">${item.name}</td>
            <td style="padding:1rem">${item.address || '-'}</td>
            <td style="padding:1rem">${item.phone || '-'}</td>
            <td style="padding:1rem">⭐ ${item.rating} <span style="color:var(--text-muted)">(${item.reviews} reviews)</span></td>
            <td style="padding:1rem">${item.city}</td>
        `;
        TABLE.appendChild(tr);
    });
}

loadData();
