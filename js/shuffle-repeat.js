function rebuildOrder(keep = true) {
  const n = queue.length;
  if (!shuffleOn) {
    order = [...Array(n).keys()];
    return;
  }
  const rest = [...Array(n).keys()].filter(i => !keep || i !== qpos);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  order = keep && qpos >= 0 ? [qpos, ...rest] : rest;
}

function paintModes() {
  ["shuffle", "mshuffle"].forEach(id => $(id)?.classList.toggle("on", shuffleOn));
  ["repeat", "mrepeat"].forEach(id => {
    $(id)?.classList.toggle("on", repeatMode > 0);
    setIcon($(id), repeatMode === 2 ? "repeatOne" : "repeat");
  });
  const title = ["Repeat off", "Repeat all", "Repeat one"][repeatMode];
  $("repeat").title = $("mrepeat").title = title;
}

function toggleShuffle() {
  shuffleOn = !shuffleOn;
  rebuildOrder(true);
  paintModes();
  saveSets();
}

function cycleRepeat() {
  repeatMode = (repeatMode + 1) % 3;
  paintModes();
  saveSets();
}
