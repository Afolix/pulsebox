const LOGO = "assets/logo.png";
const $ = id => document.getElementById(id);
const audio = new Audio();
const audio2 = new Audio();
[audio, audio2].forEach(a => {
  a.preload = "metadata";
  a.setAttribute("playsinline", "");
});
let live = audio;
let xfading = false;
let xfadeOn = true;
let xfadeSec = 4;
let fadeGen = 0;
let fadeFromId = "";
function player() { return live; }

const EQ_BANDS = [60, 230, 910, 3600, 14000];
const PRESETS = {
  Normal: { bass: 0, treble: 0, boost: 100, eq: [0, 0, 0, 0, 0] },
  Bass: { bass: 10, treble: -1, boost: 110, eq: [6, 4, 0, 0, 0] },
  Rock: { bass: 5, treble: 4, boost: 110, eq: [5, 3, -3, 3, 5] },
  Pop: { bass: 2, treble: 3, boost: 105, eq: [-2, 2, 4, 2, -1] },
  Vocal: { bass: -2, treble: 4, boost: 105, eq: [-3, 1, 5, 4, 1] },
  Electronic: { bass: 8, treble: 3, boost: 115, eq: [5, 2, -2, 3, 6] },
  Classical: { bass: 0, treble: 2, boost: 100, eq: [0, 0, 0, -3, -4] },
  Soft: { bass: 1, treble: -2, boost: 100, eq: [2, 1, 0, -1, -2] }
};
const RATES = [0.75, 1, 1.25, 1.5, 2];
const META = "pulsebox-lib-v3";
const SETS = "pulsebox-set-v3";
const SLEEP_OPTS = [5, 15, 30, 45, 60];

let tracks = [];
let playlists = [];
let recent = [];
let queue = [];
let qpos = -1;
let order = [];
let ctx, nodes = {};
let seeking = false;
let remain = false;
let shuffleOn = false;
let repeatMode = 0;
let lastVol = 80;
let rateIndex = 1;
let toastTimer;
let view = { page: "home", key: "" };
let lastView = { page: "home", key: "" };
let viewIds = [];
let lyrics = [];
let lyricTrack = "";
let sleepId = 0;
let sleepEnd = 0;
let fadeVol = null;
let artistCache = {};
let ctxTrack = null;
let plEdit = null;

const byId = id => tracks.find(t => t.id === id);
const fmt = s => (!isFinite(s) || s < 0) ? "0:00" : Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
const fileId = f => `${f.name}|${f.size}|${f.lastModified}`;
const hueFrom = t => { let h = 0; for (const c of t || "") h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

function makeCover(title) {
  const h = hueFrom(title);
  const c = document.createElement("canvas");
  c.width = c.height = 400;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 400, 400);
  grad.addColorStop(0, `hsl(${h},80%,45%)`);
  grad.addColorStop(1, `hsl(${(h + 70) % 360},85%,25%)`);
  g.fillStyle = grad; g.fillRect(0, 0, 400, 400);
  g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 3;
  for (let r = 60; r < 300; r += 40) { g.beginPath(); g.arc(200, 200, r, 0, 7); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.92)"; g.font = "bold 150px Sora,sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  const letter = (title && /[a-z]/i.test(title[0]) ? title[0] : "").toUpperCase();
  if (letter) g.fillText(letter, 200, 210);
  else {
    g.beginPath(); g.arc(200, 200, 48, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(200, 200, 14, 0, Math.PI * 2); g.fill();
  }
  return c.toDataURL();
}

function parseName(filename) {
  const base = filename.replace(/\.[^.]+$/, "");
  const m = base.match(/^(.*?)\s+[-–—]\s+(.*)$/);
  if (m) return { artist: m[1].trim(), title: m[2].trim() };
  return { artist: "", title: base };
}

function fillRange(el, pct) {
  if (el) el.style.setProperty("--p", Math.max(0, Math.min(100, pct)) + "%");
}

function groupBy(key) {
  const map = new Map();
  tracks.forEach(t => {
    const k = t[key] || "Unknown";
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(t);
  });
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

function durSum(list) {
  return list.reduce((s, t) => s + (t.dur || 0), 0);
}

function current() {
  return byId(queue[qpos]);
}

function saveSets() {}

function h(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else if (k === "on") Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
      else if (k === "data") Object.entries(v).forEach(([dk, dv]) => { n.dataset[dk] = dv; });
      else n.setAttribute(k, v === true ? "" : String(v));
    }
  }
  kids.flat().forEach(c => {
    if (c == null) return;
    n.append(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  });
  return n;
}
