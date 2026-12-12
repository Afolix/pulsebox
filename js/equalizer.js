function initAudio() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const src = ctx.createMediaElementSource(audio);
  const src2 = ctx.createMediaElementSource(audio2);
  nodes.bass = ctx.createBiquadFilter();
  nodes.bass.type = "lowshelf";
  nodes.bass.frequency.value = 120;
  nodes.eq = EQ_BANDS.map(f => {
    const n = ctx.createBiquadFilter();
    n.type = "peaking";
    n.frequency.value = f;
    n.Q.value = 1;
    return n;
  });
  nodes.treble = ctx.createBiquadFilter();
  nodes.treble.type = "highshelf";
  nodes.treble.frequency.value = 6000;
  nodes.gain = ctx.createGain();
  nodes.lim = ctx.createDynamicsCompressor();
  nodes.lim.threshold.value = -1.5;
  nodes.lim.knee.value = 0;
  nodes.lim.ratio.value = 20;
  nodes.lim.attack.value = 0.003;
  nodes.lim.release.value = 0.12;
  nodes.an = ctx.createAnalyser();
  nodes.an.fftSize = 256;
  nodes.an.smoothingTimeConstant = 0.72;
  nodes.f1 = ctx.createGain();
  nodes.f2 = ctx.createGain();
  nodes.f1.gain.value = 1;
  nodes.f2.gain.value = 0;
  src.connect(nodes.f1);
  src2.connect(nodes.f2);
  nodes.f1.connect(nodes.bass);
  nodes.f2.connect(nodes.bass);
  let prev = nodes.bass;
  [...nodes.eq, nodes.treble, nodes.gain, nodes.lim, nodes.an].forEach(n => {
    prev.connect(n);
    prev = n;
  });
  prev.connect(ctx.destination);
  applySound();
}

function applySound() {
  const bass = +$("bass").value, treble = +$("treble").value, boost = +$("boost").value;
  $("bassv").textContent = bass + " dB";
  $("treblev").textContent = treble + " dB";
  $("boostv").textContent = boost + "%";
  fillRange($("bass"), bass / 15 * 100);
  fillRange($("treble"), (treble + 12) / 24 * 100);
  fillRange($("boost"), (boost - 100) / 200 * 100);
  EQ_BANDS.forEach((_, i) => {
    const v = +$("eq" + i).value;
    $("eqv" + i).textContent = v;
    fillRange($("eq" + i), (v + 12) / 24 * 100);
    if (ctx) nodes.eq[i].gain.value = v;
  });
  if (ctx) {
    nodes.bass.gain.value = bass;
    nodes.treble.gain.value = treble;
    nodes.gain.gain.value = boost / 100;
  }
}

function markPreset(name) {
  [...$("presets").children].forEach(b => b.classList.toggle("on", b.textContent === name));
}

function setPreset(name) {
  const p = PRESETS[name];
  $("bass").value = p.bass;
  $("treble").value = p.treble;
  $("boost").value = p.boost;
  p.eq.forEach((v, i) => $("eq" + i).value = v);
  applySound();
  markPreset(name);
  saveSets();
}

EQ_BANDS.forEach((f, i) => {
  const d = document.createElement("div");
  d.innerHTML = `<b id="eqv${i}">0</b><input type="range" id="eq${i}" min="-12" max="12" step="0.5" value="0" aria-label="${f} Hz"><span>${f >= 1000 ? f / 1000 + "k" : f}</span>`;
  $("eq").appendChild(d);
  d.querySelector("input").oninput = () => { applySound(); markPreset(null); saveSets(); };
});
Object.keys(PRESETS).forEach(name => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.onclick = () => setPreset(name);
  $("presets").appendChild(b);
});
["bass", "treble", "boost"].forEach(id => $(id).addEventListener("input", () => {
  applySound();
  markPreset(null);
  saveSets();
}));
$("reset").onclick = () => setPreset("Normal");
$("xfade").oninput = () => {
  xfadeSec = +$("xfade").value;
  xfadeOn = xfadeSec > 0;
  $("xfadev").textContent = xfadeSec + " s";
  $("fadebtn")?.classList.toggle("on", xfadeOn);
  saveSets();
};
