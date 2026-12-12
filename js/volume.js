function mountVolume() {
  const mini = $("minivol");
  mini.replaceChildren(
    h("button", { type: "button", class: "icon-btn", id: "mute", title: "Mute", data: { act: "mute", icon: "volume" } }),
    h("input", { type: "range", id: "vol", min: "0", max: "100", value: String(lastVol), "aria-label": "Volume" })
  );
  fillIcons(mini);
  $("vol").addEventListener("input", () => setVol(+$("vol").value));

  const extra = $("nowextra");
  extra.replaceChildren(
    h("output", { id: "volv", text: lastVol + "%" }),
    h("button", { type: "button", class: "chip", id: "rate", title: "Playback speed", text: "1x" }),
    h("button", { type: "button", class: "chip", data: { act: "replay" }, title: "Replay", text: "Replay" })
  );
  $("rate").addEventListener("click", cycleRate);
}

function setVol(v) {
  v = Math.max(0, Math.min(100, v));
  $("vol").value = v;
  if (fadeVol == null) {
    audio.volume = v / 100;
    audio2.volume = v / 100;
  }
  $("volv").textContent = v + "%";
  fillRange($("vol"), v);
  setIcon($("mute"), v === 0 ? "mute" : "volume");
  if (v > 0) lastVol = v;
  saveSets();
}

function toggleMute() {
  setVol(+$("vol").value > 0 ? 0 : lastVol || 80);
}

function cycleRate() {
  rateIndex = (rateIndex + 1) % RATES.length;
  player().playbackRate = RATES[rateIndex];
  $("rate").textContent = String(RATES[rateIndex]).replace(/\.0$/, "") + "x";
  saveSets();
}

function paintRate() {
  $("rate").textContent = String(RATES[rateIndex]).replace(/\.0$/, "") + "x";
}

mountVolume();
