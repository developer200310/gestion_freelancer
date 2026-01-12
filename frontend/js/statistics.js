// Store chart instances globally to destroy them before re-rendering
let cityChart = null;
let skillChart = null;
let lastData = null;

async function loadStats() {
    try {
        const res = await fetch("/api/scraping/stats");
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
                backgroundColor: [
                    '#ff5a5f', // Main primary
                    'rgba(255, 90, 95, 0.8)',
                    'rgba(255, 90, 95, 0.6)',
                    'rgba(255, 90, 95, 0.4)',
                    'rgba(255, 90, 95, 0.2)'
                ],
                borderColor: isDark ? '#0b1222' : '#ffffff',
                borderWidth: 4,
                borderRadius: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: textColor, padding: 30, font: { family: "'Outfit', sans-serif", size: 14 } }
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
                backgroundColor: '#ff5a5f',
                borderRadius: 8,
                barThickness: 24
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: textColor, stepSize: 1, font: { family: "'Outfit', sans-serif" } },
                    grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }
                },
                y: {
                    ticks: { color: textColor, font: { family: "'Outfit', sans-serif", size: 13 } },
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
