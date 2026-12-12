function searchTracks(q) {
  const needle = (q || "").trim().toLowerCase();
  if (!needle) return tracks.slice();
  return tracks.filter(t => [t.title, t.artist, t.album, t.genre].join(" ").toLowerCase().includes(needle));
}

function renderSearch() {
  if (view.page !== "search" && !($("q").value || "").trim()) return false;
  const q = ($("q").value || "").trim();
  if (view.page !== "search" && !q) return false;
  if (!q) {
    $("view").innerHTML = header("Search", "Find songs, artists, albums, and genres") + `<div class="empty"><img class="logo-empty" src="${LOGO}" alt="PulseBox"><p>Start typing in the search bar.</p></div>`;
    return true;
  }
  const hits = searchTracks(q);
  $("view").innerHTML = header("Search", `${hits.length} result${hits.length === 1 ? "" : "s"} for “${q}”`, hits.map(t => t.id)) + rows(hits);
  return true;
}

$("q").oninput = () => {
  const v = $("q").value.trim();
  if (v) {
    if (view.page !== "search") lastView = { ...view };
    view = { page: "search", key: v };
    document.querySelectorAll("#nav [data-go], #libnav [data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === "search"));
    renderView();
  } else if (view.page === "search") renderView();
  else go(lastView.page, lastView.key);
};
