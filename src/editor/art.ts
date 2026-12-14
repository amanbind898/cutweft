// Seeded landscapes are generated locally and cached as reusable background plates.
const cache = new Map<string, string>();
const palettes = [
  ["#120f36", "#543d97", "#cc79a0", "#ffab70", "#ffe396", "#423466", "#08091b"],
  ["#06112b", "#114272", "#4095b8", "#96dfdd", "#e7fff1", "#1b5475", "#040d21"],
  ["#270e38", "#912c56", "#ff6251", "#ffb84c", "#ffec97", "#823344", "#1c091e"],
  ["#06091e", "#252165", "#744cb7", "#ab91f2", "#ffcee7", "#27245d", "#070820"],
];
function random(seed: number) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function landscape(index: number) {
  const key = "sky" + index;
  if (cache.has(key)) return cache.get(key)!;
  const rnd = random(index + 331),
    c = document.createElement("canvas"),
    w = (c.width = 1920),
    h = (c.height = 1080),
    g = c.getContext("2d")!;
  const p = palettes[index],
    sunX = [1480, 490, 1050, 920][index],
    sunY = [464, 348, 490, 365][index];
  const sky = g.createLinearGradient(0, 0, 0, 750);
  p.slice(0, 5).forEach((col, i) => sky.addColorStop([0, 0.32, 0.59, 0.82, 1][i], col));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(sunX, sunY, 20, sunX, sunY, 630);
  glow.addColorStop(0, p[4] + "cc");
  glow.addColorStop(0.43, p[3] + "44");
  glow.addColorStop(1, p[3] + "00");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = "rgba(255,255,255," + rnd() * 0.75 + ")";
    g.beginPath();
    g.arc(rnd() * w, rnd() ** 1.8 * 465, 0.3 + rnd() ** 5 * 1.7, 0, 7);
    g.fill();
  }
  const disc = (x: number, y: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const radius = [113, 76, 245, 207][index];
  g.shadowBlur = 48;
  g.shadowColor = p[4];
  disc(sunX, sunY, radius, "#fff5cc");
  g.shadowBlur = 0;
  if (index === 3) disc(sunX + 4, sunY - 6, radius - 2, p[0]);
  // Broken streaks of high cloud.
  for (let j = 0; j < 65; j++) {
    const x = rnd() * w,
      y = 170 + rnd() * 470;
    for (let k = 0; k < 18; k++) {
      g.fillStyle = p[4] + "09";
      g.beginPath();
      g.ellipse(x + rnd() * 210, y + rnd() * 13, rnd() * 132, 1 + rnd() * 4, -0.04, 0, 7);
      g.fill();
    }
  }
  const blend = (a: string, b: string, t: number) =>
    "rgb(" +
    [1, 3, 5]
      .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t))
      .join(",") +
    ")";
  for (let layer = 0; layer < 9; layer++) {
    const center = 900 + Math.sin(layer * 7 + index) * 330,
      off = layer * 3 + index;
    const heights = new Float32Array(w + 1);
    for (let x = 0; x <= w; x++)
      heights[x] =
        642 +
        layer * 59 -
        (145 + layer * 23) * Math.pow(Math.abs(x - center) / 1080, 1.3) +
        65 * Math.sin(x * 0.005 + off) +
        34 * Math.cos(x * 0.008 + off * 3);
    for (let step = 280; step >= 1; step = Math.floor(step / 2)) {
      let a = 0,
        b = 0;
      for (let x = 0; x <= w; x++) {
        if (x % step === 0) {
          a = b;
          b = (rnd() - 0.5) * Math.pow(step, 0.82) * 1.45;
        }
        heights[x] += a + (b - a) * ((x % step) / step);
      }
    }
    const tint = layer < 4 ? blend(p[3], p[5], 0.28 + layer * 0.21) : blend(p[5], p[6], (layer - 3) / 5);
    const ridge = g.createLinearGradient(0, 450 + layer * 48, 0, 870 + layer * 48);
    ridge.addColorStop(0, tint);
    ridge.addColorStop(1, layer > 5 ? p[6] : blend(p[5], p[3], 0.67 - layer * 0.085));
    g.fillStyle = ridge;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x++) g.lineTo(x, heights[x]);
    g.lineTo(w, h);
    g.fill();
    if (layer >= 4) {
      g.fillStyle = tint;
      for (let x = 0; x < w; x += 1 + rnd() * 5) {
        const y = heights[Math.floor(x)] + 4,
          s = (0.25 + rnd() ** 2) * (layer - 3) ** 2 * 4.8;
        for (let k = 1; k <= 5; k++) {
          const spread = k * s * 0.036,
            base = y - s + k * s * 0.22;
          g.beginPath();
          g.moveTo(x - spread, base);
          g.lineTo(x, base - s * 0.46);
          g.lineTo(x + spread, base);
          g.fill();
        }
      }
    }
  }
  const shade = g.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "#00001824");
  shade.addColorStop(0.6, "#00000000");
  shade.addColorStop(1, "#040414ac");
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  const src = c.toDataURL("image/jpeg", 0.95);
  cache.set(key, src);
  return src;
}

export const sampleRate = 24000;
export function soundtrack() {
  if (cache.has("score")) return cache.get("score")!;
  const count = sampleRate * 24,
    buf = new ArrayBuffer(44 + count * 2),
    view = new DataView(buf);
  const label = (offset: number, value: string) =>
    [...value].forEach((v, i) => view.setUint8(offset + i, v.charCodeAt(0)));
  label(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  label(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  [1, 1].forEach((n, i) => view.setUint16(20 + 2 * i, n, true));
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  label(36, "data");
  view.setUint32(40, count * 2, true);
  const pcm = new Int16Array(buf, 44),
    notes = [146.83, 220, 293.66, 329.63, 369.99, 440, 554.37];
  for (let beat = 0; beat < 32; beat++) {
    const start = beat * 18000;
    const f = notes[[0, 3, 2, 5, 1, 4, 2, 6, 0, 2, 3, 5, 1, 2, 4, 3][beat % 16]];
    for (let i = start; i < Math.min(count, start + sampleRate * 5); i++) {
      const t = (i - start) / sampleRate,
        phase = t * Math.PI * 2 * f;
      const a = Math.min(1, t * 20) * Math.exp(-t * 1.25) * Math.min(1, (count - i) / 18000);
      pcm[i] += a * (Math.sin(phase) + 0.4 * Math.sin(phase * 2.003) + 0.38 * Math.sin(phase * 0.5)) * 5300;
    }
  }
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const src = "data:audio/wav;base64," + btoa(s);
  cache.set("score", src);
  return src;
}
