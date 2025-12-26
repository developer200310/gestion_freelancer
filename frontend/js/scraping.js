const TABLE = document.getElementById("scrapingTable");
const BTN = document.getElementById("triggerBtn");

// Toast notification function
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.className = 'toast', 3000);
}

BTN.addEventListener("click", async () => {
    BTN.disabled = true;
    BTN.innerText = "Running...";
    try {
        const res = await fetch("/api/scraping/trigger", {
            method: "POST",
            headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        const json = await res.json();
        showToast(json.message || "Scraping triggered!", 'success');

        // Wait a bit or poll? For now just reload list
        setTimeout(loadData, 2000);
    } catch (err) {
        showToast("Failed to trigger scraping", 'error');
    } finally {
        BTN.disabled = false;
        BTN.innerText = "Trigger n8n Workflow";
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
        TABLE.innerHTML = "<tr><td colspan='4' style='padding:1rem; text-align:center'>No data found</td></tr>";
        return;
    }
    data.forEach(item => {
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid #eee";
        tr.innerHTML = `
            <td style="padding:1rem">${item.name}</td>
            <td style="padding:1rem">${item.address}</td>
            <td style="padding:1rem">${item.rating} (${item.reviews})</td>
            <td style="padding:1rem">${item.city}</td>
        `;
        TABLE.appendChild(tr);
    });
}

loadData();
