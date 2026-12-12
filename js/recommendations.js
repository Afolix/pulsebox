function recommend(n = 12, seed) {
  seed = seed || current() || tracks.filter(t => t.liked)[0] || tracks.slice().sort((a, b) => (b.playCount || 0) - (a.playCount || 0))[0];
  if (!seed) return [];
  return tracks.filter(t => t.id !== seed.id).map(t => {
    let s = Math.random() * 0.4;
    if (t.artist === seed.artist) s += 5;
    if (t.album === seed.album) s += 3;
    if (t.genre && t.genre === seed.genre) s += 2;
    if (t.liked) s += 2;
    s += Math.min(4, t.playCount || 0) * 0.4;
    if (recent.includes(t.id)) s += 0.8;
    return { t, s };
  }).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.t);
}

function renderForYou() {
  if (view.page !== "for-you") return false;
  const list = recommend(24);
  $("view").innerHTML = header("For you", "Based on plays, likes, artists, and genres", list.map(t => t.id)) + rows(list);
  return true;
}
