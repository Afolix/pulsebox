function saveSets() {
  localStorage.setItem(SETS, JSON.stringify({
    vol: +$("vol").value,
    bass: +$("bass").value,
    treble: +$("treble").value,
    boost: +$("boost").value,
    eq: EQ_BANDS.map((_, i) => +$("eq" + i).value),
    shuffle: shuffleOn,
    repeat: repeatMode,
    rate: rateIndex,
    theme: document.documentElement.dataset.theme || "dark",
    preset: [...$("presets").children].find(b => b.classList.contains("on"))?.textContent || null,
    xfadeOn, xfadeSec, bgScene,
    bgCustom: $("bgcustom")?.value || null
  }));
}

function loadSets() {
  try {
    const s = JSON.parse(localStorage.getItem(SETS) || "null");
    if (!s) { setVol(80); setPreset("Normal"); return; }
    if (s.eq) s.eq.forEach((v, i) => { if ($("eq" + i)) $("eq" + i).value = v; });
    if (s.bass != null) $("bass").value = s.bass;
    if (s.treble != null) $("treble").value = s.treble;
    if (s.boost != null) $("boost").value = s.boost;
    setVol(s.vol != null ? s.vol : 80);
    shuffleOn = !!s.shuffle;
    repeatMode = s.repeat || 0;
    paintModes();
    if (s.rate != null) {
      rateIndex = s.rate % RATES.length;
      $("rate").textContent = String(RATES[rateIndex]).replace(/\.0$/, "") + "x";
    }
    if (s.xfadeSec != null) {
      xfadeSec = +s.xfadeSec;
      xfadeOn = s.xfadeOn !== false && xfadeSec > 0;
      $("xfade").value = xfadeSec;
      $("xfadev").textContent = xfadeSec + " s";
      $("fadebtn").classList.toggle("on", xfadeOn);
    }
    applySound();
    if (s.preset && PRESETS[s.preset]) markPreset(s.preset);
    bgScene = s.bgScene || "pulse";
    if (s.bgCustom) $("bgcustom").value = s.bgCustom;
    setTheme(s.theme === "light" ? "light" : "dark");
  } catch (_) {
    setVol(80);
    setPreset("Normal");
  }
}

function toggleDrawer(id) {
  const el = $(id);
  const open = el.hidden;
  $("queuedrawer").hidden = true;
  $("eqdrawer").hidden = true;
  $("bgdrawer").hidden = true;
  el.hidden = !open;
  if (id === "queuedrawer" && open) renderQueue();
}

document.addEventListener("click", e => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act) return;
  if (act === "play") player().paused ? play() : player().pause();
  if (act === "prev") player().currentTime > 3 ? player().currentTime = 0 : nextTrack(-1, false);
  if (act === "next") nextTrack(1, false);
  if (act === "stop") stop();
  if (act === "replay") replay();
  if (act === "shuffle") toggleShuffle();
  if (act === "repeat") cycleRepeat();
  if (act === "like") toggleLike();
  if (act === "mute") toggleMute();
  if (act === "expand") openNowPlaying();
  if (act === "collapse") closeNowPlaying();
  if (act === "lyrics") showLyrics();
  if (act === "queue") toggleDrawer("queuedrawer");
  if (act === "eq") { closeSidebar(); toggleDrawer("eqdrawer"); }
  if (act === "bg") { closeSidebar(); toggleDrawer("bgdrawer"); }
  if (act === "theme") toggleTheme();
  if (act === "sleep") { closeSidebar(); $("sleepdlg").showModal(); }
  if (act === "share") shareTrack();
  if (act === "fade") toggleCrossfade();
  if (act === "help") { closeSidebar(); $("help").showModal(); }
});

function closeSidebar() {
  $("sidebar").classList.remove("open");
  $("scrim").classList.remove("show");
}

$("menubtn").onclick = () => {
  $("sidebar").classList.add("open");
  $("scrim").classList.add("show");
};
$("scrim").onclick = closeSidebar;
$("helpbtn").onclick = () => $("help").showModal();

document.addEventListener("keydown", e => {
  const tag = document.activeElement?.tagName;
  if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
    e.preventDefault();
    go("search");
    return;
  }
  if (tag === "INPUT" || tag === "TEXTAREA" || $("help").open || $("plnew").open) return;
  if (e.code === "Space") { e.preventDefault(); player().paused ? play() : player().pause(); }
  if (e.key === "ArrowRight") { e.preventDefault(); player().currentTime = Math.min(player().duration || 0, player().currentTime + 5); }
  if (e.key === "ArrowLeft") { e.preventDefault(); player().currentTime = Math.max(0, player().currentTime - 5); }
  if (e.key === "ArrowUp") { e.preventDefault(); setVol(+$("vol").value + 5); }
  if (e.key === "ArrowDown") { e.preventDefault(); setVol(+$("vol").value - 5); }
  if (e.key === "n" || e.key === "N") nextTrack(1, false);
  if (e.key === "p" || e.key === "P") nextTrack(-1, false);
  if (e.key === "m" || e.key === "M") toggleMute();
  if (e.key === "l" || e.key === "L") toggleLike();
  if ((e.key === "s" || e.key === "S") && e.shiftKey) { e.preventDefault(); shareTrack(); }
  else if (e.key === "s" || e.key === "S") toggleShuffle();
  if (e.key === "r" || e.key === "R") cycleRepeat();
  if (e.key === "c" || e.key === "C") toggleCrossfade();
  if (e.key === "q" || e.key === "Q") toggleDrawer("queuedrawer");
  if (e.key === "f" || e.key === "F") $("now").hidden = !$("now").hidden;
});

async function restore() {
  fillIcons();
  loadSets();
  await restoreLibrary();
  $("cover").src = $("mcov").src = LOGO;
  $("fadebtn").classList.toggle("on", xfadeOn);
  renderAll();
}

restore();
