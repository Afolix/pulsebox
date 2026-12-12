const cv = $("viz"), vizCtx = cv.getContext("2d");
const smooth = [];

function sizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const r = cv.getBoundingClientRect();
  cv.width = Math.max(1, Math.floor(r.width * dpr));
  cv.height = Math.max(1, Math.floor(r.height * dpr));
}

function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  const w = cv.width, h = cv.height;
  vizCtx.clearRect(0, 0, w, h);
  const n = 52;
  while (smooth.length < n) smooth.push(0);
  const data = new Uint8Array(n);
  if (nodes.an) {
    const raw = new Uint8Array(nodes.an.frequencyBinCount);
    nodes.an.getByteFrequencyData(raw);
    for (let i = 0; i < n; i++) data[i] = raw[i] || 0;
  }
  let energy = 0;
  const barW = w / n;
  const grad = vizCtx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0, "#8b5cf6");
  grad.addColorStop(1, "#2cf5a0");
  vizCtx.fillStyle = grad;
  vizCtx.shadowColor = "rgba(44,245,160,.3)";
  vizCtx.shadowBlur = 8;
  for (let i = 0; i < n; i++) {
    smooth[i] = smooth[i] * 0.62 + data[i] * 0.38;
    energy += smooth[i];
    const bh = Math.max(3, smooth[i] / 255 * h * 0.92);
    vizCtx.beginPath();
    if (vizCtx.roundRect) vizCtx.roundRect(i * barW + 1.5, h - bh, Math.max(1, barW - 3), bh, 3);
    else vizCtx.rect(i * barW + 1.5, h - bh, Math.max(1, barW - 3), bh);
    vizCtx.fill();
  }
  vizCtx.shadowBlur = 0;
  document.documentElement.style.setProperty("--pulse", String((energy / n / 255) || 0));
}

sizeCanvas();
addEventListener("resize", sizeCanvas);
drawVisualizer();
