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

$("vol").oninput = () => setVol(+$("vol").value);
$("rate").onclick = () => {
  rateIndex = (rateIndex + 1) % RATES.length;
  player().playbackRate = RATES[rateIndex];
  $("rate").textContent = String(RATES[rateIndex]).replace(/\.0$/, "") + "x";
  saveSets();
};
