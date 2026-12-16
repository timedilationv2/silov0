// Follow OS changes unless the writer explicitly chooses a local override.
const system = matchMedia("(prefers-reduced-motion: reduce)");
const control = document.querySelector("#motion-setting");
const key = "silov0-motion";
let choice = "system";
try {
  const saved = localStorage.getItem(key);
  if (saved === "on" || saved === "off") choice = saved;
} catch { /* Preferences are optional. */ }

function applyMotion() {
  const enabled = choice === "system" ? !system.matches : choice === "on";
  document.documentElement.dataset.motion = enabled ? "on" : "off";
  if (control) {
    control.value = choice;
    control.options[0].textContent = system.matches ? "System (off)" : "System (on)";
  }
}

if (control) control.onchange = () => {
  choice = control.value;
  applyMotion();
  try { localStorage.setItem(key, choice); } catch { /* Use the current page only. */ }
};
system.addEventListener("change", applyMotion);
applyMotion();
