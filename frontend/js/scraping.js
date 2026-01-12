const TABLE = document.getElementById("scrapingTable");
const BTN = document.getElementById("triggerBtn");

BTN.addEventListener("click", async () => {
    BTN.disabled = true;
    BTN.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scraping...';

    const city = document.getElementById('citySelect').value;
    const keyword = document.getElementById('keywordInput').value;

    console.log(`Triggering scrape for ${keyword} in ${city}...`);

    try {
        const res = await fetch("/api/scraping/trigger", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ city, keyword })
        });

        console.log("Response status:", res.status);
        const json = await res.json();
        console.log("Response data:", json);

        if (res.ok && json.success) {
            let message = json.message || "Scraping triggered!";
            if (json.sheetUrl) {
                message += ` <br><a href="${json.sheetUrl}" target="_blank" style="color: #10b981; text-decoration: underline; font-weight:600">Open Google Sheet</a>`;
            }
            showToast(message, 'success');

            // Start polling for data
            pollForData(5, 3000); // Poll 5 times, every 3 seconds
        } else {
            if (res.status === 401 || res.status === 403) {
                showToast("Please login to trigger scraping", 'error');
                setTimeout(() => window.location.href = 'login.html', 2000);
                return;
            }
            showToast(json.message || "Failed to trigger scraping", 'error');
        }
    } catch (err) {
        console.error("Fetch error:", err);
        showToast("Error connecting to server. Check console.", 'error');
    } finally {
        BTN.disabled = false;
        BTN.innerHTML = '<i class="fas fa-search"></i> Scrape Businesses';
    }
});

async function loadData() {
    try {
        const res = await fetch("/api/scraping");
        const json = await res.json();
        if (json.success) {
            renderTable(json.data);
        }
    } catch (err) {
        console.error("Could not load data:", err);
    }
}

function pollForData(retries, interval) {
    let count = 0;
    const poller = setInterval(async () => {
        count++;
        console.log(`Polling for data... (${count}/${retries})`);
        await loadData();
        if (count >= retries) clearInterval(poller);
    }, interval);
}

function renderTable(data) {
    TABLE.innerHTML = "";
    if (!data || !data.length) {
        TABLE.innerHTML = `<tr><td colspan='7' style='padding:2rem; text-align:center; color: var(--text-muted)'>${i18n.t('no_data') || "No data found. Wait 10-20 seconds after scraping."}</td></tr>`;
        return;
    }
    data.forEach(item => {
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid var(--border-color)";

        // Extract city from search_location if available
        let displayCity = item.city;
        if (item.search_location) {
            // Try to extract city from "keyword in City, Country" format
            const match = item.search_location.match(/in\s+([^,]+)/i);
            if (match) {
                displayCity = match[1].trim();
            } else {
                displayCity = item.search_location; // Show full search_location if can't extract
            }
        }
        if (!displayCity || displayCity === 'Unknown') {
            displayCity = item.search_location || 'Unknown';
        }

        tr.innerHTML = `
            <td style="padding:1.5rem; text-align:center">
                <input type="checkbox" class="item-checkbox" data-id="${item.id}" style="cursor: pointer; width: 20px; height: 20px; accent-color: var(--primary);">
            </td>
            <td data-label="Name" style="padding:1.5rem; font-weight:600; color: var(--text-main)">${item.business_name || item.name || 'undefined'}</td>
            <td data-label="Address" style="padding:1.5rem; color: var(--text-muted); font-size: 0.9rem">${item.address || '-'}</td>
            <td data-label="Phone" style="padding:1.5rem; color: var(--text-muted); font-size: 0.9rem">${item.phone || '-'}</td>
            <td data-label="Rating" style="padding:1.5rem">
                <div class="flex items-center justify-center gap-1">
                    <i class="fas fa-star" style="color: #fbbf24; font-size: 0.8rem"></i>
                    <span style="font-weight: 700">${item.rating || 'N/A'}</span>
                    <span style="color: var(--text-muted); font-size: 0.75rem">(${item.reviews || 0})</span>
                </div>
            </td>
            <td data-label="City" style="padding:1.5rem; font-weight: 500">${displayCity}</td>
            <td data-label="Actions" style="padding:1.5rem; text-align:center">
                <button onclick="deleteItem(${item.id})" class="btn-delete" style="background: rgba(255, 90, 95, 0.1); color: #ff5a5f; border: 1px solid rgba(255, 90, 95, 0.2); width: 36px; height: 36px; border-radius: 10px; cursor: pointer; transition: all 0.3s ease; display: inline-flex; items-center; justify-content: center;">
                    <i class="fas fa-trash-alt" style="font-size: 0.9rem"></i>
                </button>
            </td>
        `;
        TABLE.appendChild(tr);
    });

    // Update checkbox listeners
    updateCheckboxListeners();
}

function updateCheckboxListeners() {
    const checkboxes = document.querySelectorAll('.item-checkbox');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', updateSelectedCount);
    });
    updateSelectedCount();
}

function updateSelectedCount() {
    const checkboxes = document.querySelectorAll('.item-checkbox:checked');
    const count = checkboxes.length;
    document.getElementById('selectedCount').textContent = `${count} selected`;
}

async function deleteItem(id) {
    const confirmed = await showConfirm({
        title: 'Delete Item',
        message: 'Are you sure you want to delete this item? This action cannot be undone.',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        danger: true
    });

    if (!confirmed) return;

    try {
        const res = await fetch(`/api/scraping/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        const json = await res.json();

        if (res.ok && json.success) {
            showToast('Item deleted successfully!', 'success');
            await loadData(); // Reload the table
        } else {
            showToast(json.message || 'Failed to delete item', 'error');
        }
    } catch (err) {
        console.error('Delete error:', err);
        showToast('Error deleting item', 'error');
    }
}

async function deleteSelected() {
    const checkboxes = document.querySelectorAll('.item-checkbox:checked');
    const ids = Array.from(checkboxes).map(cb => cb.dataset.id);

    if (ids.length === 0) {
        showToast('Please select items to delete', 'warning');
        return;
    }

    const confirmed = await showConfirm({
        title: 'Delete Selected Items',
        message: `Are you sure you want to delete ${ids.length} item(s)? This action cannot be undone.`,
        confirmText: 'Delete All',
        cancelText: 'Cancel',
        danger: true
    });

    if (!confirmed) return;

    try {
        const res = await fetch('/api/scraping/bulk', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids }),
            credentials: 'include'
        });

        const json = await res.json();

        if (res.ok && json.success) {
            showToast(`${ids.length} item(s) deleted successfully!`, 'success');
            await loadData();
        } else {
            showToast(json.message || 'Failed to delete items', 'error');
        }
    } catch (err) {
        console.error('Bulk delete error:', err);
        showToast('Error deleting items', 'error');
    }
}

async function clearAll() {
    const confirmed1 = await showConfirm({
        title: '⚠️ Clear All Data',
        message: 'Are you sure you want to delete ALL your scraped data? This action cannot be undone!',
        confirmText: 'Continue',
        cancelText: 'Cancel',
        danger: true
    });

    if (!confirmed1) return;

    // Double confirmation for safety
    const confirmed2 = await showConfirm({
        title: '⚠️ Final Confirmation',
        message: 'This will permanently delete all your scraped places. Are you absolutely sure?',
        confirmText: 'Yes, Delete Everything',
        cancelText: 'No, Keep My Data',
        danger: true
    });

    if (!confirmed2) return;

    try {
        const res = await fetch('/api/scraping/clear-all', {
            method: 'DELETE',
            credentials: 'include'
        });

        const json = await res.json();

        if (res.ok && json.success) {
            showToast('All data cleared successfully!', 'success');
            await loadData();
        } else {
            showToast(json.message || 'Failed to clear data', 'error');
        }
    } catch (err) {
        console.error('Clear all error:', err);
        showToast('Error clearing data', 'error');
    }
}

// Select All functionality
document.addEventListener('DOMContentLoaded', () => {
    const selectAllCheckbox = document.getElementById('selectAll');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.item-checkbox');
            checkboxes.forEach(cb => {
                cb.checked = e.target.checked;
            });
            updateSelectedCount();
        });
    }

    document.getElementById('deleteSelectedBtn').addEventListener('click', deleteSelected);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);
});

// Initial load
loadData();
