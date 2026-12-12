function paintNow(t) {
  document.documentElement.style.setProperty("--hue", hueFrom(t.title + t.artist));
  $("cover").src = t.art;
  $("mcov").src = t.art;
  $("title").textContent = t.title;
  $("mtitle").textContent = t.title;
  $("martist").textContent = t.artist;
  $("nowartist").textContent = t.artist;
  $("nowalbum").textContent = t.album + (t.year ? " · " + t.year : "");
  $("nowkicker").textContent = `Playing ${qpos + 1} of ${queue.length}`;
  paintLike();
  paintModes();
}

function openNowPlaying() {
  $("now").hidden = false;
  $("now").classList.toggle("playing", !player().paused);
}

function closeNowPlaying() {
  $("now").hidden = true;
}

$("nowartist").onclick = () => {
  const t = current();
  if (t) { closeNowPlaying(); go("artist", t.artist); }
};
$("nowalbum").onclick = () => {
  const t = current();
  if (t) { closeNowPlaying(); go("album", t.album); }
};
$("artwrap").onclick = () => player().paused ? play() : player().pause();
