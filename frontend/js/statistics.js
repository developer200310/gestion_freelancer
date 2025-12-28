// Store chart instances globally to destroy them before re-rendering
let cityChart = null;
let skillChart = null;
let lastData = null;

async function loadStats() {
    try {
        const res = await fetch("/api/scraping/stats", {
            headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        const json = await res.json();

        if (json.success) {
            lastData = json.data;
            updateUI(lastData);
        }
    } catch (err) {
        console.error("Failed to load statistics:", err);
    }
}

function updateUI(data) {
    // Update simple counters
    document.getElementById('totalFreelancers').textContent = data.totalFreelancers;
    document.getElementById('avgRate').textContent = `${data.avgRate}€/h`;
    document.getElementById('totalPlaces').textContent = data.totalPlaces;

    // Render Charts
    renderCityChart(data.cityDistribution);
    renderSkillChart(data.skillDistribution);
}

function renderCityChart(distribution) {
    const ctx = document.getElementById('cityChart');
    if (!ctx) return;

    if (cityChart) cityChart.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#f8fafc' : '#111827';

    cityChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: distribution.map(d => d.city),
            datasets: [{
                data: distribution.map(d => d.count),
                backgroundColor: ['#8b5cf6', '#10b981', '#ef4444', '#f59e0b', '#3b82f6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: textColor, padding: 20 }
                }
            }
        }
    });
}

function renderSkillChart(distribution) {
    const ctx = document.getElementById('skillChart');
    if (!ctx) return;

    if (skillChart) skillChart.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#f8fafc' : '#111827';

    skillChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: distribution.map(d => d.skill),
            datasets: [{
                label: 'Freelancers',
                data: distribution.map(d => d.count),
                backgroundColor: '#8b5cf6',
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: textColor, stepSize: 1 },
                    grid: { color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }
                },
                y: {
                    ticks: { color: textColor },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// Initial load
document.addEventListener('DOMContentLoaded', loadStats);

// Re-render on theme change
window.addEventListener('themeChanged', () => {
    if (lastData) updateUI(lastData);
});

// Re-render charts on language change
window.addEventListener('languageChanged', () => {
    if (lastData) updateUI(lastData);
});
