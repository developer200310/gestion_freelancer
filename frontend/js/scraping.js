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
        TABLE.innerHTML = `<tr><td colspan='5' style='padding:2rem; text-align:center; color: var(--text-muted)'>${i18n.t('no_data') || "No data found. Wait 10-20 seconds after scraping."}</td></tr>`;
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
            <td data-label="Name" style="padding:1rem; font-weight:500">${item.business_name || item.name || 'undefined'}</td>
            <td data-label="Address" style="padding:1rem">${item.address || '-'}</td>
            <td data-label="Phone" style="padding:1rem">${item.phone || '-'}</td>
            <td data-label="Rating" style="padding:1rem">⭐ ${item.rating || 'N/A'} <span style="color:var(--text-muted)">(${item.reviews || 0} reviews)</span></td>
            <td data-label="City" style="padding:1rem">${displayCity}</td>
        `;
        TABLE.appendChild(tr);
    });
}

// Initial load
loadData();
