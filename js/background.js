const BG_SCENES = [
  { id: "pulse", name: "Pulse", bg: "#0b0618", accent: "#8b5cf6" },
  { id: "forest", name: "Forest", bg: "#06140f", accent: "#2cf5a0" },
  { id: "ocean", name: "Ocean", bg: "#061018", accent: "#38bdf8" },
  { id: "ember", name: "Ember", bg: "#140808", accent: "#fb7185" },
  { id: "noir", name: "Noir", bg: "#09090b", accent: "#a1a1aa" },
  { id: "violet", name: "Violet", bg: "#14061c", accent: "#c084fc" }
];
let bgScene = "pulse";

function sceneById(id) {
  return BG_SCENES.find(s => s.id === id) || BG_SCENES[0];
}

function customBgIfAny() {
  const val = $("bgcustom")?.value;
  const sceneBg = sceneById(bgScene).bg;
  if (!val || val.toLowerCase() === sceneBg.toLowerCase()) return null;
  return val;
}

function applyBackground(sceneId, custom, fromTheme) {
  const scene = sceneById(sceneId);
  bgScene = scene.id;
  const color = custom || scene.bg;
  const root = document.documentElement;
  root.style.setProperty("--violet", scene.accent);
  root.style.setProperty("--accent", scene.accent);
  if (isLightTheme()) {
    root.style.removeProperty("--bg");
  } else {
    root.style.setProperty("--bg", color);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.content = isLightTheme()
      ? getComputedStyle(root).getPropertyValue("--bg").trim() || "#f4eefc"
      : color;
  }
  document.querySelectorAll(".bg-swatch").forEach(b => b.classList.toggle("on", b.dataset.scene === scene.id && !custom));
  if ($("bgcustom") && !custom) $("bgcustom").value = scene.bg;
  if ($("bgcustom") && custom) $("bgcustom").value = custom;
  if (!fromTheme) saveSets();
}

function renderBgGrid() {
  $("bggrid").innerHTML = BG_SCENES.map(s =>
    `<button type="button" class="bg-swatch${s.id === bgScene ? " on" : ""}" data-scene="${s.id}" style="background:${s.bg}">${esc(s.name)}</button>`
  ).join("");
}

function mountBackground() {
  $("bgcustomrow").replaceChildren(
    h("label", { class: "row" },
      h("span", { text: "Custom" }),
      h("input", { type: "color", id: "bgcustom", value: sceneById(bgScene).bg })
    )
  );
  renderBgGrid();
  $("bggrid").addEventListener("click", e => {
    const b = e.target.closest("[data-scene]");
    if (b) applyBackground(b.dataset.scene);
  });
  $("bgcustom").addEventListener("input", e => {
    if (!isLightTheme()) {
      document.documentElement.style.setProperty("--bg", e.target.value);
      document.querySelector('meta[name="theme-color"]').content = e.target.value;
    }
    saveSets();
  });
}

mountBackground();
