// Function to convert pixels to meters (same as content.js)
function pixelsToMeters(px) {
  return (px * 0.000264); 
}

// Global variable for chart instance
let scrollChartInstance = null;

function loadDashboard() {
  if (!chrome.storage || !chrome.storage.local) return;

  chrome.storage.local.get(null, (data) => {
    let totalPixels = 0;
    const siteData = [];

    // Filter and process all stored keys
    for (const key in data) {
      if (key.startsWith("scrollDistance_")) {
        const siteName = key.replace("scrollDistance_", "");
        const distancePx = data[key];
        totalPixels += distancePx;
        siteData.push({ 
          name: siteName, 
          pixels: distancePx, 
          meters: pixelsToMeters(distancePx)
        });
      }
    }

    // Sort by distance (descending)
    siteData.sort((a, b) => b.pixels - a.pixels);

    // Update Total Distance
    document.getElementById("total-distance").textContent = pixelsToMeters(totalPixels).toFixed(2) + " m";
    
    // Update All Sites List
    const siteListEl = document.getElementById("site-list");
    siteListEl.innerHTML = '';
    siteData.forEach(site => {
        const item = document.createElement('div');
        item.className = 'site-item';
        item.innerHTML = `<span class="site-name">${site.name}</span><span>${site.meters.toFixed(2)} m</span>`;
        siteListEl.appendChild(item);
    });

    // Create/Update Chart (Top 5 Sites)
    const topSites = siteData.slice(0, 5);
    const labels = topSites.map(s => s.name);
    const distances = topSites.map(s => s.meters);

    const ctx = document.getElementById('scrollChart').getContext('2d');
    
    // Destroy previous chart instance if it exists
    if (scrollChartInstance) {
        scrollChartInstance.destroy();
    }

    scrollChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Scroll Distance (m)',
          data: distances,
          backgroundColor: '#007bff',
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  });
}

function handleGlobalReset() {
    if (confirm("WARNING: This will delete ALL scroll distance data for ALL sites. Are you sure?")) {
        if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(null, (data) => {
                const keysToRemove = [];
                for (const key in data) {
                    // Only remove keys starting with 'scrollDistance_'
                    if (key.startsWith("scrollDistance_")) {
                        keysToRemove.push(key);
                    }
                }
                
                chrome.storage.local.remove(keysToRemove, () => {
                    console.log("All scroll data reset.");
                    loadDashboard(); // Reload dashboard to show zero data
                });
            });
        }
    }
}

// Initialize listeners and load data
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('global-reset-btn').addEventListener('click', handleGlobalReset);
    loadDashboard();
});