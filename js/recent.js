function bumpRecent(id) {
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 50);
}

function recentTracks() {
  return recent.map(byId).filter(Boolean);
}

function renderRecent() {
  if (view.page !== "recent") return false;
  const list = recentTracks();
  $("view").innerHTML = header("Recently played", "Your listening history", list.map(t => t.id)) + rows(list);
  return true;
}

function recentlyAdded() {
  return tracks.slice().sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
}

function renderAdded() {
  if (view.page !== "added") return false;
  const list = recentlyAdded();
  $("view").innerHTML = header("Recently added", "Newest files in your library", list.map(t => t.id)) + rows(list);
  return true;
}
