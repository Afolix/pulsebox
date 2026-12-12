function renderPlaylists() {
  $("plnav").innerHTML = playlists.map(p =>
    `<button type="button" data-open="playlist" data-key="${esc(p.id)}" class="${view.page === "playlist" && view.key === p.id ? "on" : ""}">${esc(p.name)}</button>`
  ).join("") || `<p class="muted" style="padding:8px 12px;font-size:.8rem">No playlists yet</p>`;
}

function renderPlaylistPage() {
  if (view.page !== "playlist") return false;
  const pl = playlists.find(p => p.id === view.key);
  if (!pl) {
    go("home");
    return true;
  }
  const list = pl.trackIds.map(byId).filter(Boolean);
  $("view").innerHTML = `<div class="hero"><img src="${list[0]?.art || makeCover(pl.name)}" alt=""><div>
      <p class="muted">Playlist</p><h2>${esc(pl.name)}</h2>
      <p>${list.length} songs · ${fmt(durSum(list))}</p>
      ${playBtns(list.map(t => t.id))}
      <div class="actions" style="margin-top:8px">
        <button class="btn" id="plren">Rename</button>
        <button class="btn" id="pldel">Delete</button>
      </div></div></div>` + rows(list);
  $("plren").onclick = () => openPlDialog(pl);
  $("pldel").onclick = () => {
    playlists = playlists.filter(p => p.id !== pl.id);
    saveLib();
    go("home");
    toast("Playlist deleted");
  };
  return true;
}

function openPlDialog(pl, seedId) {
  plEdit = pl ? { ...pl, seedId } : { id: uid(), name: "", trackIds: seedId ? [seedId] : [], seedId };
  $("plnewtitle").textContent = pl ? "Rename playlist" : "New playlist";
  $("plname").value = pl?.name || "";
  $("plnew").showModal();
  $("plname").focus();
}

function addToPlaylist(pid, trackId) {
  const p = playlists.find(x => x.id === pid);
  if (p && !p.trackIds.includes(trackId)) {
    p.trackIds.push(trackId);
    saveLib();
    toast("Added to " + p.name);
  }
}

$("newpl").onclick = () => openPlDialog(null);
$("plcancel").onclick = () => $("plnew").close();
$("plok").onclick = () => {
  const name = $("plname").value.trim();
  if (!name) return $("plname").focus();
  const existing = playlists.find(p => p.id === plEdit.id);
  if (existing) existing.name = name;
  else playlists.push({ id: plEdit.id, name, trackIds: plEdit.trackIds || [] });
  saveLib();
  renderPlaylists();
  $("plnew").close();
  toast("Playlist saved");
};

$("plnav").addEventListener("click", e => {
  const b = e.target.closest("[data-open]");
  if (b) go(b.dataset.open, b.dataset.key);
});
