// Function to convert pixels to meters
function pixelsToMeters(px) {
  return (px * 0.000264).toFixed(2) + " m";
}

const SITE_KEY = "scrollDistance_" + window.location.hostname.replace(/www\./, '');
const TRACKING_STATE_KEY = "trackingState";

let totalScrolled = 0;
let lastScrollY = window.scrollY;
let distanceEl = null;
let startStopBtn = null;
let isTracking = true;

// 1. Create and inject the floating UI
function createFloatingTracker() {
  if (document.getElementById("scroll-tracker-float")) {
    return;
  }

  const trackerDiv = document.createElement('div');
  trackerDiv.id = "scroll-tracker-float";
  trackerDiv.innerHTML = `
    <h4>${window.location.hostname.replace(/www\./, '')}</h4>
    <p id="scroll-tracker-distance">0 m</p>
    <div id="tracker-controls">
      <button id="start-stop-btn">Pause</button>
      <button id="reset-btn">Reset Site</button>
    </div>
    <div id="status">Tracking: ON</div>
  `;

  document.body.appendChild(trackerDiv);
  distanceEl = document.getElementById("scroll-tracker-distance");
  startStopBtn = document.getElementById("start-stop-btn");

  // 2. Load initial distance and tracking state
  if (chrome.storage && chrome.storage.local) {
    chrome.storage.local.get([SITE_KEY, TRACKING_STATE_KEY], (data) => {
      // Load site-specific distance
      if (data[SITE_KEY]) {
        totalScrolled = data[SITE_KEY];
        if (distanceEl) {
           distanceEl.textContent = pixelsToMeters(totalScrolled);
        }
      }
      
      // Load global tracking state
      if (typeof data[TRACKING_STATE_KEY] === 'boolean') {
          isTracking = data[TRACKING_STATE_KEY];
          updateTrackingStateUI();
      }

      // Attach event listeners after elements are loaded
      document.getElementById("reset-btn").addEventListener('click', resetSiteDistance);
      startStopBtn.addEventListener('click', toggleTracking);
    });
  }
}

// 3. UI Update Logic
function updateTrackingStateUI() {
    const statusEl = document.getElementById("status");
    if (isTracking) {
        startStopBtn.textContent = 'Pause';
        startStopBtn.classList.remove('stopped');
        statusEl.textContent = 'Tracking: ON';
    } else {
        startStopBtn.textContent = 'Start';
        startStopBtn.classList.add('stopped');
        statusEl.textContent = 'Tracking: PAUSED';
    }
}

// 4. Action Handlers
function resetSiteDistance() {
    if (confirm(`Are you sure you want to reset scroll distance for ${window.location.hostname}?`)) {
        totalScrolled = 0;
        distanceEl.textContent = pixelsToMeters(0);
        if (chrome.storage && chrome.storage.local) {
             chrome.storage.local.set({ [SITE_KEY]: 0 });
        }
    }
}

function toggleTracking() {
    isTracking = !isTracking;
    updateTrackingStateUI();
    if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [TRACKING_STATE_KEY]: isTracking });
    }
}

// 5. Scroll Tracking Logic
window.addEventListener("scroll", function() {
  if (!isTracking) return; // Stop tracking if paused

  let newScrollY = window.scrollY;
  let delta = Math.abs(newScrollY - lastScrollY);
  
  // Only count scrolling if the page actually moved
  if (delta > 0) { 
      totalScrolled += delta;
      lastScrollY = newScrollY;

      // Update the floating UI directly
      if (distanceEl) {
        distanceEl.textContent = pixelsToMeters(totalScrolled);
      }

      // Save in Chrome storage (using try...catch for resilience)
      try {
        if (chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ [SITE_KEY]: totalScrolled });
        }
      } catch (e) {
        console.warn("Potato Scroll: Could not save distance. Context may be invalidated.");
      }
  } else {
      lastScrollY = newScrollY; // Keep lastScrollY updated even if not counting
  }
});

// Initialize the UI
createFloatingTracker();