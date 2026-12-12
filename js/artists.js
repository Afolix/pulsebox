function artistArt(name) {
  const t = tracks.find(x => x.artist === name && x.hasArt) || tracks.find(x => x.artist === name);
  return t?.art || makeCover(name);
}

async function fetchArtist(name) {
  if (!name || name === "Unknown artist") return null;
  if (artistCache[name]) return artistCache[name];
  try {
    const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(name));
    if (!r.ok) return artistCache[name] = null;
    const j = await r.json();
    artistCache[name] = { bio: j.extract, img: j.thumbnail?.source, url: j.content_urls?.desktop?.page };
    return artistCache[name];
  } catch (_) {
    return artistCache[name] = null;
  }
}

function renderArtists() {
  if (view.page === "artists") {
    const arts = groupBy("artist");
    $("view").innerHTML = header("Artists", `${arts.length} artists`) +
      `<div class="tiles">${arts.map(([n, list]) => tile(artistArt(n), n, `${list.length} songs`, "artist", n)).join("")}</div>`;
    return true;
  }
  if (view.page === "artist") {
    const list = tracks.filter(t => t.artist === view.key);
    const albs = [...new Set(list.map(t => t.album))];
    $("view").innerHTML = `<div class="hero" id="ahero"><img src="${artistArt(view.key)}" alt="" id="aimg"><div>
      <p class="muted">Artist</p><h2>${esc(view.key)}</h2>
      <p id="abio">${list.length} songs · ${albs.length} albums · ${fmt(durSum(list))}</p>
      ${playBtns(list.map(t => t.id))}</div></div>
      <div class="section"><h3>Albums</h3><div class="tiles">${albs.map(n => tile(albumArt(n), n, view.key, "album", n)).join("")}</div></div>
      <div class="section"><h3>Songs</h3>${rows(list)}</div>`;
    fetchArtist(view.key).then(info => {
      if (!info || view.page !== "artist") return;
      if (info.img) $("aimg").src = info.img;
      if (info.bio) {
        const p = document.createElement("p");
        p.className = "bio";
        p.textContent = info.bio;
        $("abio").after(p);
      }
    });
    return true;
  }
  return false;
}
