function albumArt(name) {
  const t = tracks.find(x => x.album === name && x.hasArt) || tracks.find(x => x.album === name);
  return t?.art || makeCover(name);
}

function renderAlbums() {
  if (view.page === "albums") {
    const albs = groupBy("album");
    $("view").innerHTML = header("Albums", `${albs.length} albums`) +
      `<div class="tiles">${albs.map(([n, list]) => tile(albumArt(n), n, `${list[0].artist} · ${list.length} songs`, "album", n)).join("")}</div>`;
    return true;
  }
  if (view.page === "album") {
    const list = tracks.filter(t => t.album === view.key);
    $("view").innerHTML = `<div class="hero"><span class="art-card"><img src="${albumArt(view.key)}" alt=""><span class="shine"></span></span><div>
      <p class="muted">Album</p><h2>${esc(view.key)}</h2>
      <p>${esc(list[0]?.artist || "")} · ${list.length} songs · ${fmt(durSum(list))}</p>
      ${playBtns(list.map(t => t.id))}</div></div>` + rows(list);
    return true;
  }
  return false;
}
