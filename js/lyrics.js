function parseLRC(text) {
  const lines = [];
  for (const line of (text || "").split("\n")) {
    const all = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const txt = line.replace(/\[[^\]]+\]/g, "").trim();
    all.forEach(m => lines.push({ t: +m[1] * 60 + +m[2], text: txt }));
  }
  return lines.sort((a, b) => a.t - b.t);
}

async function loadLyrics(t) {
  const key = t.artist + "|" + t.title;
  if (lyricTrack === key) return;
  lyricTrack = key;
  lyrics = [];
  $("lyrics").innerHTML = `<p class="muted">Looking up lyrics for ${esc(t.title)}…</p>`;
  try {
    const u = new URL("https://lrclib.net/api/get");
    u.searchParams.set("artist_name", t.artist === "Unknown artist" ? "" : t.artist);
    u.searchParams.set("track_name", t.title);
    if (t.album && t.album !== "Unknown album") u.searchParams.set("album_name", t.album);
    let r = await fetch(u);
    let data = r.ok ? await r.json() : null;
    if (!data || (!data.syncedLyrics && !data.plainLyrics)) {
      const s = await fetch("https://lrclib.net/api/search?q=" + encodeURIComponent(`${t.artist} ${t.title}`));
      const arr = s.ok ? await s.json() : [];
      data = arr[0];
    }
    if (!data) throw new Error("none");
    if (lyricTrack !== key) return;
    if (data.syncedLyrics) {
      lyrics = parseLRC(data.syncedLyrics);
      $("lyrics").innerHTML = lyrics.map((l, i) => `<div class="lyric-line" data-i="${i}">${esc(l.text) || "-"}</div>`).join("");
    } else if (data.plainLyrics) {
      $("lyrics").innerHTML = data.plainLyrics.split("\n").map(l => `<div class="lyric-line">${esc(l) || "&nbsp;"}</div>`).join("");
    } else throw new Error("none");
  } catch (_) {
    if (lyricTrack !== key) return;
    $("lyrics").innerHTML = `<p class="muted">No lyrics found. You can still play the track offline.</p>`;
  }
}

function paintLyrics(time) {
  if (!lyrics.length) return;
  let i = lyrics.findIndex((l, n) => time < l.t ? false : (!lyrics[n + 1] || time < lyrics[n + 1].t));
  if (i < 0) i = 0;
  const box = $("lyrics");
  const els = box.querySelectorAll(".lyric-line");
  els.forEach((el, n) => {
    const on = n === i;
    if (el.classList.contains("on") === on) return;
    el.classList.toggle("on", on);
    if (!on) return;
    const top = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
    box.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  });
}

function showLyrics() {
  $("now").hidden = false;
  $("lyrics").scrollTo({ top: $("lyrics").querySelector(".lyric-line.on")?.offsetTop || 0, behavior: "smooth" });
}
