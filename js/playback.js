function wireLive(el) {
  el.onplay = () => {
    if (el !== live) return;
    setIcon($("playicon"), "pause");
    setIcon($("mplay"), "pause");
    $("now").classList.add("playing");
    $("mini").classList.add("playing");
  };
  el.onpause = () => {
    if (el !== live || xfading) return;
    setIcon($("playicon"), "play");
    setIcon($("mplay"), "play");
    $("now").classList.remove("playing");
    $("mini").classList.remove("playing");
  };
  el.onended = () => { if (el === live && !xfading) nextTrack(1, true); };
  el.onerror = () => { if (el === live) { toast("Skipping unreadable file"); nextTrack(1, true); } };
  el.onloadedmetadata = () => {
    if (el !== live) return;
    const t = current();
    if (t) t.dur = el.duration;
    updateTimes();
  };
  el.ontimeupdate = () => {
    if (el !== live) return;
    updateTimes();
    maybeAutoFade();
  };
}

function mixGain(el) {
  return el === audio ? nodes.f1 : nodes.f2;
}

function setMix(el, value) {
  const g = mixGain(el);
  if (g && ctx) g.gain.setValueAtTime(Math.max(0, Math.min(1, value)), ctx.currentTime);
}

function trackLeft() {
  const d = live.duration;
  if (!isFinite(d) || d <= 0) return Infinity;
  return d - live.currentTime;
}

function maybeAutoFade() {
  if (!xfadeOn || xfadeSec <= 0 || xfading || live.paused || repeatMode === 2) return;
  if (!isFinite(live.duration) || live.duration < xfadeSec + 1) return;
  if (live.currentTime < 1.5) return;
  const left = trackLeft();
  if (left > xfadeSec || left <= 0.05) return;
  const id = current()?.id;
  if (!id || fadeFromId === id) return;
  fadeFromId = id;
  nextTrack(1, true);
}

function playList(ids, startId, auto = true) {
  queue = ids.filter(id => byId(id));
  qpos = Math.max(0, queue.indexOf(startId));
  rebuildOrder(true);
  loadCurrent(auto);
}

function playOne(id) {
  const inQ = queue.indexOf(id);
  if (inQ >= 0) {
    qpos = inQ;
    rebuildOrder(true);
    loadCurrent(true);
    return;
  }
  playList(tracks.map(t => t.id), id, true);
}

function bumpTrack(t) {
  t.playCount = (t.playCount || 0) + 1;
  t.lastPlayed = Date.now();
  bumpRecent(t.id);
  saveSoonLib();
  paintNow(t);
  loadLyrics(t);
  renderQueue();
  if (["recent", "added", "for-you", "home"].includes(view.page)) renderView();
}

function loadCurrent(auto) {
  const t = current();
  if (!t) return;
  const playing = !live.paused && live.currentTime > 0.4 && isFinite(live.duration) && live.duration > 0;
  const fade = xfadeOn && xfadeSec > 0 && auto && playing && !xfading;
  if (fade) crossfadeTo(t);
  else hardLoad(t, auto);
}

function resetEl(el) {
  el.pause();
  el.removeAttribute("src");
  try { el.load(); } catch (_) { /* ignore */ }
}

function hardLoad(t, auto) {
  fadeGen++;
  xfading = false;
  fadeFromId = "";
  const other = live === audio ? audio2 : audio;
  resetEl(other);
  if (ctx) {
    setMix(live, 1);
    setMix(other, 0);
  }
  live.src = t.url;
  live.playbackRate = RATES[rateIndex];
  live.volume = (lastVol || 80) / 100;
  bumpTrack(t);
  if (auto) play();
}

async function crossfadeTo(t) {
  const gen = ++fadeGen;
  xfading = true;
  initAudio();
  await ctx.resume();
  if (gen !== fadeGen) return;

  const outgoing = live;
  const incoming = live === audio ? audio2 : audio;
  const vol = (lastVol || 80) / 100;
  incoming.volume = vol;
  outgoing.volume = vol;
  incoming.playbackRate = RATES[rateIndex];

  resetEl(incoming);
  incoming.src = t.url;

  const ready = new Promise(res => {
    const done = () => res(true);
    incoming.addEventListener("canplay", done, { once: true });
    incoming.addEventListener("error", () => res(false), { once: true });
    setTimeout(() => res(incoming.readyState >= 2), 1500);
  });

  let started = false;
  try {
    await incoming.play();
    started = true;
  } catch (_) { started = false; }
  const ok = await ready;
  if (gen !== fadeGen) return;
  if (!started || !ok) {
    xfading = false;
    hardLoad(t, true);
    return;
  }

  bumpTrack(t);
  setMix(outgoing, 1);
  setMix(incoming, 0);
  const start = performance.now();
  const ms = Math.max(400, xfadeSec * 1000);

  function tick(now) {
    if (gen !== fadeGen) return;
    const p = Math.min(1, (now - start) / ms);
    setMix(outgoing, 1 - p);
    setMix(incoming, p);
    if (p < 1) requestAnimationFrame(tick);
    else {
      resetEl(outgoing);
      setMix(outgoing, 0);
      setMix(incoming, 1);
      live = incoming;
      xfading = false;
      fadeFromId = "";
      if (live.onplay) live.onplay();
    }
  }
  requestAnimationFrame(tick);
}

function play() {
  if (!current()) return $("file").click();
  initAudio();
  ctx.resume();
  player().play().catch(() => toast("Could not play this file"));
}

function stop() {
  xfading = false;
  player().pause();
  player().currentTime = 0;
  updateTimes();
}

function replay() {
  player().currentTime = 0;
  play();
}

function nextTrack(dir, auto) {
  if (!queue.length) return;
  if (auto && repeatMode === 2) { replay(); return; }
  const seq = shuffleOn ? order : queue.map((_, i) => i);
  const pos = Math.max(0, seq.indexOf(qpos));
  let n = pos + dir;
  if (n < 0 || n >= seq.length) {
    if (auto && repeatMode !== 1) { stop(); return; }
    n = (n + seq.length) % seq.length;
  }
  qpos = seq[n];
  loadCurrent(auto || !player().paused);
}

function updateTimes() {
  const el = player();
  const p = el.duration ? el.currentTime / el.duration : 0;
  $("cur").textContent = $("mcur").textContent = fmt(el.currentTime);
  const d = remain && el.duration ? "-" + fmt(el.duration - el.currentTime) : fmt(el.duration);
  $("dur").textContent = $("mdur").textContent = d;
  if (!seeking) {
    $("seek").value = $("mseek").value = p * 1000;
    fillRange($("seek"), p * 100);
    fillRange($("mseek"), p * 100);
  }
  paintLyrics(el.currentTime);
}

function bindSeek(el) {
  el.oninput = () => {
    seeking = true;
    const t = el.value / 1000 * (player().duration || 0);
    $("cur").textContent = $("mcur").textContent = fmt(t);
    fillRange($("seek"), el.value / 10);
    fillRange($("mseek"), el.value / 10);
  };
  el.onchange = () => {
    if (player().duration) player().currentTime = el.value / 1000 * player().duration;
    seeking = false;
  };
}

function mountSeek() {
  $("seekrow").replaceChildren(
    h("span", { id: "cur", text: "0:00" }),
    h("input", { type: "range", id: "seek", min: "0", max: "1000", value: "0", "aria-label": "Seek" }),
    h("button", { type: "button", id: "durbtn", class: "time-btn" }, h("span", { id: "dur", text: "0:00" }))
  );
  $("miniseek").replaceChildren(
    h("span", { id: "mcur", text: "0:00" }),
    h("input", { type: "range", id: "mseek", min: "0", max: "1000", value: "0", "aria-label": "Seek" }),
    h("span", { id: "mdur", text: "0:00" })
  );
  bindSeek($("seek"));
  bindSeek($("mseek"));
  $("durbtn").addEventListener("click", () => { remain = !remain; updateTimes(); });
}

wireLive(audio);
wireLive(audio2);
mountSeek();

function toggleCrossfade() {
  xfadeOn = !xfadeOn;
  if (!xfadeOn) xfadeSec = 0;
  else if (xfadeSec < 1) xfadeSec = 4;
  $("xfade").value = xfadeSec;
  $("xfadev").textContent = xfadeSec + " s";
  $("fadebtn").classList.toggle("on", xfadeOn);
  toast(xfadeOn ? "Crossfade on" : "Crossfade off");
  saveSets();
}
