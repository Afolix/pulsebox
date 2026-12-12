function go(page, key = "") {
  view = { page, key };
  $("sidebar").classList.remove("open");
  $("scrim").classList.remove("show");
  document.querySelectorAll("#nav [data-go], #libnav [data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === page));
  if (page === "search") $("q").focus();
  renderView();
  renderPlaylists();
}

function setList(ids) {
  viewIds = (ids || []).filter(Boolean);
  return viewIds;
}

function playBtns(ids) {
  setList(ids);
  if (!viewIds.length) return "";
  return `<div class="actions"><button type="button" class="btn green" data-playall>Play all</button>
      <button type="button" class="btn" data-shuffleall>Shuffle</button></div>`;
}

function header(title, sub, ids) {
  return `<div class="view-h"><div><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>${playBtns(ids)}</div>`;
}

function tile(img, title, sub, goPage, key) {
  return `<button class="tile" data-open="${goPage}" data-key="${esc(key)}"><span class="art-card"><img src="${img}" alt=""><span class="shine"></span></span><b>${esc(title)}</b><span class="sub">${esc(sub)}</span></button>`;
}

function rows(list) {
  if (!list.length) return `<div class="empty"><img class="logo-empty" src="${LOGO}" alt="PulseBox"><p>Nothing here yet. Add songs from your device.</p></div>`;
  const curId = current()?.id;
  return `<div class="rows">${list.map((t, i) => `
    <div class="row-track ${t.id === curId ? "on" : ""}" data-id="${esc(t.id)}">
      <span class="n">${i + 1}</span>
      <img src="${t.art}" alt="">
      <div class="t"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></div>
      <span class="al">${esc(t.album)}</span>
      <span class="ge">${esc(t.genre)}</span>
      <span class="d">${t.dur ? fmt(t.dur) : t.ext}</span>
      <button class="icon-btn heart ${t.liked ? "on" : ""}" data-like="${esc(t.id)}">${t.liked ? icon("heartOn") : icon("heart")}</button>
      <button class="icon-btn" data-more="${esc(t.id)}" title="More">${icon("more")}</button>
    </div>`).join("")}</div>`;
}

function renderHome() {
  const feat = tracks.slice().sort((a, b) => (b.playCount || 0) - (a.playCount || 0))[0] || tracks[0];
  const trending = tracks.slice().sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 8);
  const added = recentlyAdded().slice(0, 8);
  const recs = recommend(8);
  const recents = recentTracks().slice(0, 8);
  const albs = groupBy("album").slice(0, 8);
  let html = header("Home", `${tracks.length} songs on this device`);
  if (feat) {
    html += `<div class="featured">
      <span class="art-card"><img src="${feat.art}" alt=""><span class="shine"></span></span>
      <div>
        <p class="muted">Featured</p>
        <h2>${esc(feat.title)}</h2>
        <p>${esc(feat.artist)} · ${esc(feat.album)}</p>
        <div class="actions">
          <button class="btn green" data-open="play" data-key="${esc(feat.id)}">Play</button>
          <button class="btn" data-act="share">Share</button>
        </div>
      </div>
    </div>`;
  }
  html += `<div class="section"><h3>Genres</h3>${genreCards()}</div>`;
  if (trending.length) html += `<div class="section"><h3>Trending</h3><div class="tiles">${trending.map(t => tile(t.art, t.title, t.artist, "play", t.id)).join("")}</div></div>`;
  if (added.length) html += `<div class="section"><h3>Recently added</h3><div class="tiles">${added.map(t => tile(t.art, t.title, t.artist, "play", t.id)).join("")}</div></div>`;
  if (recents.length) html += `<div class="section"><h3>Recently played</h3><div class="tiles">${recents.map(t => tile(t.art, t.title, t.artist, "play", t.id)).join("")}</div></div>`;
  if (recs.length) html += `<div class="section"><h3>For you</h3><div class="tiles">${recs.map(t => tile(t.art, t.title, t.artist, "play", t.id)).join("")}</div></div>`;
  if (albs.length) html += `<div class="section"><h3>Albums</h3><div class="tiles">${albs.map(([n, list]) => tile(albumArt(n), n, list[0].artist, "album", n)).join("")}</div></div>`;
  if (!tracks.length) html += `<div class="empty"><img class="logo-empty" src="${LOGO}" alt="PulseBox"><p>Add songs to build your library. Files stay offline in this browser.</p></div>`;
  $("view").innerHTML = html;
}

function renderView() {
  if (renderSearch()) return;
  if (view.page === "home") return renderHome();
  if (view.page === "songs") {
    $("view").innerHTML = header("Songs", `${tracks.length} tracks`, tracks.map(t => t.id)) + rows(tracks);
    return;
  }
  if (renderAlbums()) return;
  if (renderArtists()) return;
  if (renderGenresPage()) return;
  if (renderLiked()) return;
  if (renderRecent()) return;
  if (renderAdded()) return;
  if (renderForYou()) return;
  if (renderPlaylistPage()) return;
}

function renderAll() {
  renderView();
  renderPlaylists();
  renderQueue();
  paintLike();
}

function openCtx(id, anchor) {
  const t = byId(id);
  if (!t) return;
  ctxTrack = t;
  const r = anchor.getBoundingClientRect();
  const plBtns = playlists.map(p => `<button data-c="pl" data-pid="${p.id}">Add to ${esc(p.name)}</button>`).join("");
  const gBtns = FEATURED_GENRES.map(g => `<button data-c="genre" data-g="${esc(g.name)}">Set genre: ${esc(g.name)}</button>`).join("");
  $("ctx").innerHTML = `
    <button data-c="play">Play</button>
    <button data-c="next">Play next</button>
    <button data-c="q">Add to queue</button>
    <button data-c="like">${t.liked ? "Remove favourite" : "Favourite"}</button>
    <button data-c="share">Share</button>
    <button data-c="album">Go to album</button>
    <button data-c="artist">Go to artist</button>
    ${gBtns}
    ${plBtns}
    <button data-c="newpl">New playlist with this song</button>`;
  $("ctx").hidden = false;
  const x = Math.min(r.left, innerWidth - 240), y = Math.min(r.bottom, innerHeight - 320);
  $("ctx").style.left = x + "px";
  $("ctx").style.top = y + "px";
}

$("view").addEventListener("click", e => {
  const shareBtn = e.target.closest('[data-act="share"]');
  if (shareBtn && $("view").contains(shareBtn)) { e.stopPropagation(); shareTrack(); return; }
  const like = e.target.closest("[data-like]");
  if (like) {
    e.stopPropagation();
    toggleLike(like.dataset.like);
    like.classList.toggle("on", byId(like.dataset.like)?.liked);
    like.innerHTML = byId(like.dataset.like)?.liked ? icon("heartOn") : icon("heart");
    return;
  }
  const more = e.target.closest("[data-more]");
  if (more) {
    e.preventDefault();
    e.stopPropagation();
    openCtx(more.dataset.more, more);
    return;
  }
  const open = e.target.closest("[data-open]");
  if (open) {
    if (open.dataset.open === "play") playOne(open.dataset.key);
    else go(open.dataset.open, open.dataset.key);
    return;
  }
  const sh = e.target.closest("[data-shuffleall]");
  if (sh) {
    const ids = viewIds.slice();
    if (!ids.length) return;
    shuffleOn = true;
    paintModes();
    playList(ids, ids[Math.floor(Math.random() * ids.length)], true);
    return;
  }
  const all = e.target.closest("[data-playall]");
  if (all) {
    if (!viewIds.length) return;
    playList(viewIds.slice(), viewIds[0], true);
    return;
  }
  const row = e.target.closest("[data-id]");
  if (row) {
    const ids = [...$("view").querySelectorAll("[data-id]")].map(el => el.dataset.id);
    playList(ids, row.dataset.id, true);
  }
});

document.querySelectorAll("#nav, #libnav").forEach(nav => {
  nav.addEventListener("click", e => {
    const b = e.target.closest("[data-go]");
    if (b) go(b.dataset.go);
  });
});

$("ctx").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || !ctxTrack) return;
  const t = ctxTrack;
  if (b.dataset.c === "play") playOne(t.id);
  if (b.dataset.c === "next") queueAdd(t.id, true);
  if (b.dataset.c === "q") queueAdd(t.id, false);
  if (b.dataset.c === "like") toggleLike(t.id);
  if (b.dataset.c === "share") shareTrack(t.id);
  if (b.dataset.c === "album") go("album", t.album);
  if (b.dataset.c === "artist") go("artist", t.artist);
  if (b.dataset.c === "genre") setTrackGenre(t.id, b.dataset.g);
  if (b.dataset.c === "pl") addToPlaylist(b.dataset.pid, t.id);
  if (b.dataset.c === "newpl") openPlDialog(null, t.id);
  $("ctx").hidden = true;
});

document.addEventListener("click", e => {
  if (!e.target.closest("#ctx, [data-more]")) $("ctx").hidden = true;
});
