const FEATURED_GENRES = [
  { name: "Afrobeats", aliases: ["afrobeats", "afrobeat", "afro beats", "afro"], hue: 145, color: "#0f9d58" },
  { name: "Gospel", aliases: ["gospel", "christian", "worship"], hue: 38, color: "#d4a017" },
  { name: "Hip-hop", aliases: ["hip-hop", "hip hop", "hiphop", "rap"], hue: 262, color: "#7c3aed" },
  { name: "R&B", aliases: ["r&b", "rnb", "rhythm", "soul"], hue: 330, color: "#db2777" },
  { name: "Amapiano", aliases: ["amapiano", "piano"], hue: 168, color: "#0d9488" }
];

function normalizeGenre(raw) {
  const s = (raw || "").toLowerCase();
  const hit = FEATURED_GENRES.find(g => g.aliases.some(a => s.includes(a)));
  return hit ? hit.name : (raw || "Unknown");
}

function tracksInGenre(name) {
  const g = FEATURED_GENRES.find(x => x.name === name);
  if (!g) return tracks.filter(t => (t.genre || "") === name);
  return tracks.filter(t => g.aliases.some(a => (t.genre || "").toLowerCase().includes(a)) || t.genre === name);
}

function setTrackGenre(id, name) {
  const t = byId(id);
  if (!t) return;
  t.genre = name;
  saveLib();
  toast("Genre set to " + name);
  renderView();
}

function genreCards() {
  return `<div class="genre-row">${FEATURED_GENRES.map(g => {
    const n = tracksInGenre(g.name).length;
    return `<button class="genre-card" data-open="genre" data-key="${esc(g.name)}" style="background:linear-gradient(135deg,${g.color},${g.color}99)"><span>${esc(g.name)}</span><small class="sub" style="display:block;margin-top:6px;font-weight:600;opacity:.9">${n} songs</small></button>`;
  }).join("")}</div>`;
}

function renderGenresPage() {
  if (view.page === "genres") {
    const extra = groupBy("genre").filter(([n]) => !FEATURED_GENRES.some(g => g.name === n));
    $("view").innerHTML = header("Genres", "Afrobeats, Gospel, Hip-hop, R&B, Amapiano") +
      genreCards() +
      (extra.length ? `<div class="section"><h3>More from your files</h3><div class="tiles">${extra.map(([n, list]) => tile(makeCover(n), n, `${list.length} songs`, "genre", n)).join("")}</div></div>` : "");
    return true;
  }
  if (view.page === "genre") {
    const list = tracksInGenre(view.key);
    $("view").innerHTML = header(view.key, `${list.length} songs`, list.map(t => t.id)) + rows(list);
    return true;
  }
  return false;
}
