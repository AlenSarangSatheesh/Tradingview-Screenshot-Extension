const buttons = {
  clipboard: document.getElementById("clipboard"),
  download: document.getElementById("download"),
  both: document.getElementById("both")
};

// Highlight the active button
function setActive(action) {
  for (const key in buttons) {
    buttons[key].classList.toggle("active", key === action);
  }
}

// Send selected action to background and highlight it
function selectAction(action) {
  chrome.runtime.sendMessage({ action });
  setActive(action);
}

// Add click listeners
buttons.clipboard.addEventListener("click", () => selectAction("clipboard"));
buttons.download.addEventListener("click", () => selectAction("download"));
buttons.both.addEventListener("click", () => selectAction("both"));

// On popup open, fetch current default action from background
chrome.runtime.sendMessage({ getAction: true }, (response) => {
  const currentAction = response?.action || "clipboard";
  setActive(currentAction);
});
