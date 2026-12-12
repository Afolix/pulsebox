function isLightTheme() {
  return document.documentElement.dataset.theme === "light";
}

function syncThemeChrome() {
  const light = isLightTheme();
  document.documentElement.style.colorScheme = light ? "light" : "dark";
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  document.querySelector('meta[name="theme-color"]').content = bg || (light ? "#f4eefc" : "#0b0618");
}

function setTheme(mode) {
  document.documentElement.dataset.theme = mode === "light" ? "light" : "dark";
  setIcon($("themebtn"), mode === "light" ? "sun" : "moon");
  applyBackground(bgScene, customBgIfAny(), true);
  syncThemeChrome();
  saveSets();
}

function toggleTheme() {
  setTheme(isLightTheme() ? "dark" : "light");
}
