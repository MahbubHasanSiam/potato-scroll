chrome.runtime.onInstalled.addListener(() => {
  console.log("Scroll Distance Tracker installed.");
  
  // Initialize the global tracking state (true/ON by default)
  chrome.storage.local.get({ trackingState: true }, (data) => {
    if (typeof data.trackingState === "undefined") {
      chrome.storage.local.set({ trackingState: true });
    }
  });

  // No need to initialize totalScrolled here, as it's now site-specific and handled by content.js
});