import { GIFEncoder, quantize, applyPalette } from "./vendor/gifenc.esm.js";

const DEG = Math.PI / 180;

const PRESETS = [
  {
    id: "plum",
    label: "Plum Pudding",
    url: "https://iiif.wellcomecollection.org/image/V0040154/info.json",
    shape: "rosette",
    cx: 0.52,
    cy: 0.50,
    radius: 34,
    rot0: -165,
    trim: [0.03, 0.06, 0.96, 0.94],
  },
  {
    id: "undertaker",
    label: "Undertaker (1830)",
    url: "https://iiif.wellcomecollection.org/image/V0010945/info.json",
    shape: "sectored",
    cx: 0.52,
    cy: 0.52,
    radius: 38,
    rot0: 14,
  },
  {
    id: "mistletoe",
    label: "Mistletoe (1863)",
    url: "https://iiif.wellcomecollection.org/image/V0044052EL/info.json",
    shape: "dendrite",
    cx: 0.44,
    cy: 0.58,
    radius: 36,
    rot0: -52,
  },
  {
    id: "santa",
    label: "Father Christmas",
    url: "https://iiif.wellcomecollection.org/image/L0040416/info.json",
    shape: "star",
    cx: 0.52,
    cy: 0.48,
    radius: 28,
    rot0: 155,
  },
  {
    id: "middlesex",
    label: "Hospital Party (1874)",
    url: "https://iiif.wellcomecollection.org/image/V0013608/info.json",
    shape: "filigree",
    cx: 0.52,
    cy: 0.48,
    radius: 40,
    rot0: 68,
  },
  {
    id: "dogs",
    label: "Four Dogs at Dinner",
    url: "https://iiif.wellcomecollection.org/image/V0020952/info.json",
    shape: "double",
    cx: 0.48,
    cy: 0.50,
    radius: 32,
    rot0: -16,
  },
];

const BACKGROUNDS = {
  midnight: { dark: "#0c151f", mid: "#152536", glow: "rgba(240, 210, 168, 0.36)", rim: "rgba(252, 240, 212, 0.72)" },
  pine: { dark: "#0a1914", mid: "#142f25", glow: "rgba(220, 232, 198, 0.34)", rim: "rgba(246, 242, 224, 0.72)" },
  obsidian: { dark: "#070709", mid: "#15151a", glow: "rgba(232, 226, 214, 0.30)", rim: "rgba(250, 246, 236, 0.68)" },
  ivory: { dark: "#e9e1cf", mid: "#f7f2e7", glow: "rgba(60, 48, 32, 0.22)", rim: "rgba(70, 56, 38, 0.48)" },
};

// --- Snowflake wedge morphologies in polar coords (r in [0,1], deg in [0,30]) ---
function polar(cx, cy, R, r, deg) {
  const rad = deg * DEG;
  return [cx + r * R * Math.cos(rad), cy - r * R * Math.sin(rad)];
}

function poly(ctx, cx, cy, R, pts) {
  ctx.beginPath();
  pts.forEach(([r, d], i) => {
    const [x, y] = polar(cx, cy, R, r, d);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

function branch(ctx, cx, cy, R, x0, length, width, angleDeg = 60) {
  const rad = angleDeg * DEG;
  const dx = Math.cos(rad);
  const dy = -Math.sin(rad);
  const px = -dy;
  const py = dx;
  const bx = cx + x0 * R;
  const by = cy;
  const mx = bx + dx * length * 0.78 * R;
  const my = by + dy * length * 0.78 * R;
  const tx = bx + dx * length * R;
  const ty = by + dy * length * R;
  const w = width * R;
  ctx.beginPath();
  ctx.moveTo(bx - px * w, by - py * w);
  ctx.lineTo(mx - px * w * 0.92, my - py * w * 0.92);
  ctx.lineTo(tx, ty);
  ctx.lineTo(mx + px * w * 0.92, my + py * w * 0.92);
  ctx.lineTo(bx + px * w, by + py * w);
  ctx.closePath();
  ctx.fill();
}

const SHAPES = {
  rosette(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [
      [0, 0], [0.98, 0], [0.86, 8.5], [0.74, 7.0],
      [0.80, 15.0], [0.68, 18.0], [0.82, 27.0], [0.76, 30], [0, 30],
    ]);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.07, 0], [0.17, 0], [0.12, 15]]);
    poly(ctx, cx, cy, R, [[0.22, 6], [0.34, 6], [0.30, 17], [0.20, 15]]);
    poly(ctx, cx, cy, R, [[0.38, 0], [0.52, 0], [0.45, 7]]);
    poly(ctx, cx, cy, R, [[0.40, 14], [0.56, 17], [0.50, 26], [0.34, 22]]);
    poly(ctx, cx, cy, R, [[0.58, 8], [0.69, 11], [0.63, 15], [0.54, 12]]);
    poly(ctx, cx, cy, R, [[0.60, 22], [0.72, 25], [0.66, 29], [0.56, 26]]);
    poly(ctx, cx, cy, R, [[0.66, 0], [0.78, 0], [0.72, 4]]);
  },
  sectored(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [
      [0, 0], [0.97, 0], [0.82, 11.0], [0.72, 11.0],
      [0.84, 22.0], [0.66, 25.0], [0.72, 30], [0, 30],
    ]);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.14, 0], [0.28, 0], [0.21, 11]]);
    poly(ctx, cx, cy, R, [[0.42, 0], [0.58, 0], [0.50, 6.2]]);
    poly(ctx, cx, cy, R, [[0.68, 0], [0.79, 0], [0.74, 3.8]]);
    poly(ctx, cx, cy, R, [[0.22, 15], [0.44, 18], [0.38, 26], [0.18, 22]]);
    poly(ctx, cx, cy, R, [[0.48, 17], [0.68, 21], [0.62, 26], [0.44, 22]]);
    poly(ctx, cx, cy, R, [[0.56, 9], [0.68, 12], [0.62, 15], [0.52, 12]]);
  },
  dendrite(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [[0, 0], [0.34, 0], [0.30, 30]]);
    poly(ctx, cx, cy, R, [[0, 0], [0.98, 0], [0.86, 4.2], [0.20, 7.5], [0, 30]]);
    branch(ctx, cx, cy, R, 0.36, 0.44, 0.048);
    branch(ctx, cx, cy, R, 0.56, 0.36, 0.042);
    branch(ctx, cx, cy, R, 0.74, 0.22, 0.032);
    poly(ctx, cx, cy, R, [[0.82, 0], [0.99, 0], [0.90, 5.5]]);
    poly(ctx, cx, cy, R, [[0.26, 28], [0.58, 30], [0.52, 23], [0.26, 20]]);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.08, 0], [0.19, 0], [0.14, 16]]);
    poly(ctx, cx, cy, R, [[0.18, 22], [0.29, 30], [0.24, 30], [0.15, 25]]);
    poly(ctx, cx, cy, R, [[0.36, 11], [0.48, 16], [0.40, 21], [0.31, 16]]);
  },
  star(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [
      [0, 0], [0.98, 0], [0.84, 7.5], [0.66, 9.0],
      [0.76, 16.5], [0.58, 21.0], [0.68, 30], [0, 30],
    ]);
    branch(ctx, cx, cy, R, 0.44, 0.34, 0.045);
    branch(ctx, cx, cy, R, 0.68, 0.20, 0.030);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.12, 0], [0.24, 0], [0.18, 12]]);
    poly(ctx, cx, cy, R, [[0.34, 0], [0.50, 0], [0.42, 6.5]]);
    poly(ctx, cx, cy, R, [[0.26, 17], [0.42, 23], [0.35, 30], [0.22, 24]]);
    poly(ctx, cx, cy, R, [[0.48, 24], [0.60, 29], [0.54, 30], [0.44, 27]]);
    poly(ctx, cx, cy, R, [[0.52, 11], [0.62, 15], [0.55, 18], [0.47, 14]]);
  },
  filigree(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [[0, 0], [0.40, 0], [0.34, 30]]);
    poly(ctx, cx, cy, R, [[0, 0], [0.99, 0], [0.90, 3.8], [0.25, 6.8], [0, 30]]);
    for (const [x0, ln, w] of [[0.30, 0.48, 0.038], [0.46, 0.46, 0.040], [0.60, 0.36, 0.036], [0.74, 0.25, 0.030], [0.85, 0.14, 0.022]]) {
      branch(ctx, cx, cy, R, x0, ln, w);
    }
    poly(ctx, cx, cy, R, [[0.28, 30], [0.74, 30], [0.64, 24.5], [0.28, 23]]);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.09, 0], [0.21, 0], [0.15, 18]]);
    poly(ctx, cx, cy, R, [[0.21, 14], [0.31, 20], [0.24, 26], [0.16, 19]]);
    poly(ctx, cx, cy, R, [[0.32, 0], [0.44, 0], [0.38, 4.5]]);
  },
  double(ctx, cx, cy, R) {
    ctx.fillStyle = "#fff";
    poly(ctx, cx, cy, R, [[0, 0], [0.48, 0], [0.42, 30]]);
    poly(ctx, cx, cy, R, [[0, 0], [0.98, 0], [0.85, 6.2], [0.40, 9.5], [0, 30]]);
    poly(ctx, cx, cy, R, [[0.34, 24], [0.82, 30], [0.70, 22], [0.34, 19]]);
    branch(ctx, cx, cy, R, 0.56, 0.34, 0.042);
    branch(ctx, cx, cy, R, 0.75, 0.20, 0.030);
    ctx.fillStyle = "#000";
    poly(ctx, cx, cy, R, [[0.11, 0], [0.23, 0], [0.17, 15]]);
    poly(ctx, cx, cy, R, [[0.26, 11], [0.39, 15], [0.32, 23], [0.21, 18]]);
    poly(ctx, cx, cy, R, [[0.34, 0], [0.47, 0], [0.40, 6.0]]);
    poly(ctx, cx, cy, R, [[0.50, 24], [0.64, 28], [0.56, 29.5], [0.45, 26]]);
  },
};

function createMaskCanvas(shapeKey, size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.46;

  // Build single [0, 30] clipped wedge on helper canvas
  const w = document.createElement("canvas");
  w.width = w.height = size;
  const wctx = w.getContext("2d");
  wctx.save();
  wctx.beginPath();
  wctx.moveTo(cx, cy);
  const [x1, y1] = polar(cx, cy, size, 1, -0.35);
  const [x2, y2] = polar(cx, cy, size, 1, 15);
  const [x3, y3] = polar(cx, cy, size, 1, 30.35);
  wctx.lineTo(x1, y1);
  wctx.lineTo(x2, y2);
  wctx.lineTo(x3, y3);
  wctx.closePath();
  wctx.clip();
  (SHAPES[shapeKey] || SHAPES.rosette)(wctx, cx, cy, R);
  wctx.restore();

  // Convert black cutouts inside the wedge to alpha=0, white to alpha=255
  const img = wctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i + 3] = d[i] > 127 ? 255 : 0;
  }
  wctx.putImageData(img, 0, 0);

  // Stamp 12 times (D6), rotated 30 deg so primary points face 12/6 o'clock
  ctx.translate(cx, cy);
  ctx.rotate(-30 * DEG);
  for (let k = 0; k < 6; k++) {
    ctx.save();
    ctx.rotate(k * 60 * DEG);
    ctx.drawImage(w, -cx, -cy);
    ctx.scale(1, -1);
    ctx.drawImage(w, -cx, -cy);
    ctx.restore();
  }
  return c;
}

// --- App state ---
const state = {
  sourceCanvas: null,
  cx: 0.52,
  cy: 0.50,
  radius: 0.34,
  rot0: -165,
  angle: 0,
  shape: "rosette",
  bg: "midnight",
  frames: 36,
  loopSec: 3.6,
  exportSize: 520,
  spin: false,
  paused: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  exporting: false,
  activePreset: "plum",
  maskCache: new Map(),
};

// DOM refs
const previewCanvas = document.getElementById("previewCanvas");
const previewCtx = previewCanvas.getContext("2d");
const cropCanvas = document.getElementById("cropCanvas");
const cropCtx = cropCanvas.getContext("2d");
const iiifInput = document.getElementById("iiifInput");
const sourceForm = document.getElementById("sourceForm");
const fileInput = document.getElementById("fileInput");
const presetList = document.getElementById("presetList");
const shapeSelect = document.getElementById("shapeSelect");
const bgSelect = document.getElementById("bgSelect");
const radiusRange = document.getElementById("radiusRange");
const radiusOut = document.getElementById("radiusOut");
const framesRange = document.getElementById("framesRange");
const framesOut = document.getElementById("framesOut");
const speedRange = document.getElementById("speedRange");
const speedOut = document.getElementById("speedOut");
const sizeSelect = document.getElementById("sizeSelect");
const spinCheck = document.getElementById("spinCheck");
const pauseBtn = document.getElementById("pauseBtn");
const exportGifBtn = document.getElementById("exportGifBtn");
const exportPngBtn = document.getElementById("exportPngBtn");
const exportProgressWrap = document.getElementById("exportProgressWrap");
const exportProgress = document.getElementById("exportProgress");
const exportProgressLabel = document.getElementById("exportProgressLabel");
const statusMsg = document.getElementById("statusMsg");

// Scratch buffers for fast rendering
const scratchArt = document.createElement("canvas");
const scratchArtCtx = scratchArt.getContext("2d");
const scratchSf = document.createElement("canvas");
const scratchSfCtx = scratchSf.getContext("2d");

function setStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.classList.toggle("error", isError);
}

function getMask(shapeKey, size) {
  const key = `${shapeKey}:${size}`;
  if (!state.maskCache.has(key)) {
    state.maskCache.set(key, createMaskCanvas(shapeKey, size));
  }
  return state.maskCache.get(key);
}

function renderSnowflakeFrame(ctx, size, rotDeg, outerSpinDeg = 0) {
  const theme = BACKGROUNDS[state.bg] || BACKGROUNDS.midnight;
  const cx = size / 2;
  const cy = size / 2;

  // Radial vignette background
  const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.62);
  grad.addColorStop(0, theme.mid);
  grad.addColorStop(1, theme.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (!state.sourceCanvas) return;

  const src = state.sourceCanvas;
  const sw = src.width;
  const sh = src.height;
  const scx = sw * state.cx;
  const scy = sh * state.cy;
  const sampleR = Math.min(sw, sh) * state.radius;
  const sfSize = Math.round(size * 0.94);
  const sfCx = sfSize / 2;
  const sfCy = sfSize / 2;
  const targetR = sfSize * 0.46;
  const scale = targetR / Math.max(1, sampleR);

  if (scratchArt.width !== sfSize) {
    scratchArt.width = scratchArt.height = sfSize;
    scratchSf.width = scratchSf.height = sfSize;
  }

  // Draw D6 kaleidoscope by stamping the clipped [0, 30] wedge 12 times
  scratchArtCtx.clearRect(0, 0, sfSize, sfSize);
  scratchArtCtx.save();
  scratchArtCtx.translate(sfCx, sfCy);
  scratchArtCtx.rotate(-30 * DEG);

  const drawWedge = () => {
    scratchArtCtx.save();
    scratchArtCtx.beginPath();
    scratchArtCtx.moveTo(0, 0);
    scratchArtCtx.lineTo(sfSize * Math.cos(-0.4 * DEG), -sfSize * Math.sin(-0.4 * DEG));
    scratchArtCtx.lineTo(sfSize * Math.cos(15 * DEG), -sfSize * Math.sin(15 * DEG));
    scratchArtCtx.lineTo(sfSize * Math.cos(30.4 * DEG), -sfSize * Math.sin(30.4 * DEG));
    scratchArtCtx.closePath();
    scratchArtCtx.clip();

    scratchArtCtx.scale(scale, scale);
    scratchArtCtx.rotate(-rotDeg * DEG);
    scratchArtCtx.drawImage(src, -scx, -scy);
    scratchArtCtx.restore();
  };

  for (let k = 0; k < 6; k++) {
    scratchArtCtx.save();
    scratchArtCtx.rotate(k * 60 * DEG);
    drawWedge();
    scratchArtCtx.scale(1, -1);
    drawWedge();
    scratchArtCtx.restore();
  }
  scratchArtCtx.restore();

  // Apply snowflake mask
  const mask = getMask(state.shape, sfSize);
  scratchSfCtx.clearRect(0, 0, sfSize, sfSize);
  scratchSfCtx.globalCompositeOperation = "source-over";
  scratchSfCtx.drawImage(scratchArt, 0, 0);
  scratchSfCtx.globalCompositeOperation = "destination-in";
  scratchSfCtx.drawImage(mask, 0, 0);
  scratchSfCtx.globalCompositeOperation = "source-over";

  // Composite onto main canvas with soft glow + subtle hairline rim
  ctx.save();
  ctx.translate(cx, cy);
  if (outerSpinDeg !== 0) ctx.rotate(-outerSpinDeg * DEG);
  ctx.shadowColor = theme.glow;
  ctx.shadowBlur = size * 0.045;
  ctx.drawImage(scratchSf, -sfCx, -sfCy);
  // Crisp thin rim pass
  ctx.shadowColor = theme.rim;
  ctx.shadowBlur = 1.6;
  ctx.drawImage(scratchSf, -sfCx, -sfCy);
  ctx.restore();
}

function renderCropPicker(rotDeg) {
  const cw = cropCanvas.width;
  const ch = cropCanvas.height;
  cropCtx.fillStyle = "#0d1722";
  cropCtx.fillRect(0, 0, cw, ch);
  if (!state.sourceCanvas) return;

  const src = state.sourceCanvas;
  const fit = Math.min(cw / src.width, ch / src.height);
  const dw = src.width * fit;
  const dh = src.height * fit;
  const ox = (cw - dw) / 2;
  const oy = (ch - dh) / 2;
  cropCtx.drawImage(src, ox, oy, dw, dh);

  // Subtle golden 30-deg wedge overlay showing the active sample
  const px = ox + dw * state.cx;
  const py = oy + dh * state.cy;
  const pr = Math.min(dw, dh) * state.radius;
  const a0 = rotDeg * DEG;
  const a1 = (rotDeg - 30) * DEG;
  cropCtx.save();
  cropCtx.beginPath();
  cropCtx.moveTo(px, py);
  cropCtx.arc(px, py, pr, a0, a1, true);
  cropCtx.closePath();
  cropCtx.fillStyle = "rgba(255, 224, 130, 0.30)";
  cropCtx.fill();
  cropCtx.strokeStyle = "rgba(255, 232, 160, 0.95)";
  cropCtx.lineWidth = 1.5;
  cropCtx.stroke();
  cropCtx.beginPath();
  cropCtx.arc(px, py, 3, 0, Math.PI * 2);
  cropCtx.fillStyle = "#fff";
  cropCtx.fill();
  cropCtx.restore();
}

// --- IIIF URL resolution & loading ---
async function resolveImageCandidates(rawUrl) {
  const url = rawUrl.trim();
  if (!url) throw new Error("Please enter a IIIF image URL.");

  // Wellcome Collection work page URL
  const workMatch = url.match(/wellcomecollection\.org\/works\/([a-z0-9]+)/i);
  if (workMatch) {
    const workId = workMatch[1];
    const apiUrl = `https://api.wellcomecollection.org/catalogue/v2/works/${workId}?include=items`;
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`Could not load Wellcome work ${workId}.`);
    const data = await res.json();
    const thumb = data.thumbnail?.url;
    if (thumb) {
      const base = thumb.replace(/\/info\.json$/i, "");
      return [`${base}/full/1200,/0/default.jpg`, `${base}/full/full/0/default.jpg`];
    }
    throw new Error("No IIIF image thumbnail found on that Wellcome work.");
  }

  // IIIF info.json
  if (/\/info\.json(\?.*)?$/i.test(url)) {
    const base = url.replace(/\/info\.json(\?.*)?$/i, "");
    return [
      `${base}/full/1200,/0/default.jpg`,
      `${base}/full/max/0/default.jpg`,
      `${base}/full/full/0/default.jpg`,
    ];
  }

  // Already a full IIIF image request or direct image URL
  if (/\/(default|color|gray|bitonal)\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(url) || /\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(url)) {
    return [url];
  }

  // Assume bare IIIF image service base URI
  const clean = url.replace(/\/+$/, "");
  return [
    `${clean}/full/1200,/0/default.jpg`,
    `${clean}/full/max/0/default.jpg`,
    `${clean}/full/full/0/default.jpg`,
    url,
  ];
}

function loadImageCORS(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image failed to load or blocked by CORS."));
    img.src = url;
  });
}

function setSourceFromImage(img, trim = null) {
  const c = document.createElement("canvas");
  const sx = trim ? Math.round(img.naturalWidth * trim[0]) : 0;
  const sy = trim ? Math.round(img.naturalHeight * trim[1]) : 0;
  const sw = trim ? Math.round(img.naturalWidth * (trim[2] - trim[0])) : img.naturalWidth;
  const sh = trim ? Math.round(img.naturalHeight * (trim[3] - trim[1])) : img.naturalHeight;
  // Cap working buffer at 1200px for crisp & snappy rendering
  const cap = 1200;
  const ratio = Math.min(1, cap / Math.max(sw, sh));
  c.width = Math.max(1, Math.round(sw * ratio));
  c.height = Math.max(1, Math.round(sh * ratio));
  const ctx = c.getContext("2d");
  // Subtle archival richness boost (matching the Python version)
  ctx.filter = "saturate(1.25) contrast(1.14) brightness(1.04)";
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  ctx.filter = "none";

  // Verify canvas isn't tainted by CORS
  ctx.getImageData(0, 0, 1, 1);
  state.sourceCanvas = c;
}

async function loadFromUrl(rawUrl, opts = {}) {
  setStatus("Loading IIIF image\u2026");
  try {
    const candidates = await resolveImageCandidates(rawUrl);
    let lastErr = null;
    for (const candidate of candidates) {
      try {
        const img = await loadImageCORS(candidate);
        setSourceFromImage(img, opts.trim || null);
        setStatus("");
        drawNow();
        return;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("Could not load image.");
  } catch (err) {
    setStatus(
      "Could not load that image (the server may block cross-origin canvas access). Download it and use \u201cOr upload a local image\u201d instead.",
      true
    );
    console.warn(err);
  }
}

// --- Presets ---
function renderPresets() {
  presetList.innerHTML = "";
  for (const p of PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.textContent = p.label;
    btn.setAttribute("aria-pressed", String(state.activePreset === p.id));
    btn.addEventListener("click", () => applyPreset(p));
    presetList.appendChild(btn);
  }
}

function applyPreset(p) {
  state.activePreset = p.id;
  state.cx = p.cx;
  state.cy = p.cy;
  state.radius = p.radius / 100;
  state.rot0 = p.rot0;
  state.shape = p.shape;
  state.angle = 0;

  iiifInput.value = p.url;
  shapeSelect.value = p.shape;
  radiusRange.value = String(p.radius);
  radiusOut.textContent = `${p.radius}%`;
  renderPresets();
  loadFromUrl(p.url, { trim: p.trim });
}

// --- Crop picker drag ---
function updateCropFromPointer(ev) {
  if (!state.sourceCanvas) return;
  const rect = cropCanvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (cropCanvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (cropCanvas.height / rect.height);
  const src = state.sourceCanvas;
  const fit = Math.min(cropCanvas.width / src.width, cropCanvas.height / src.height);
  const dw = src.width * fit;
  const dh = src.height * fit;
  const ox = (cropCanvas.width - dw) / 2;
  const oy = (cropCanvas.height - dh) / 2;
  state.cx = Math.min(0.95, Math.max(0.05, (x - ox) / dw));
  state.cy = Math.min(0.95, Math.max(0.05, (y - oy) / dh));
  drawNow();
}

let draggingCrop = false;
cropCanvas.addEventListener("pointerdown", (ev) => {
  draggingCrop = true;
  cropCanvas.setPointerCapture(ev.pointerId);
  updateCropFromPointer(ev);
});
cropCanvas.addEventListener("pointermove", (ev) => {
  if (draggingCrop) updateCropFromPointer(ev);
});
cropCanvas.addEventListener("pointerup", () => {
  draggingCrop = false;
});
cropCanvas.addEventListener("pointercancel", () => {
  draggingCrop = false;
});

// --- Controls ---
sourceForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  if (!iiifInput.checkValidity()) {
    setStatus("Please enter a valid URL.", true);
    iiifInput.focus();
    return;
  }
  state.activePreset = null;
  state.cx = 0.5;
  state.cy = 0.5;
  renderPresets();
  loadFromUrl(iiifInput.value);
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      state.activePreset = null;
      state.cx = 0.5;
      state.cy = 0.5;
      renderPresets();
      setSourceFromImage(img);
      setStatus(`Loaded ${file.name}`);
      drawNow();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

shapeSelect.addEventListener("change", () => {
  state.shape = shapeSelect.value;
  drawNow();
});

bgSelect.addEventListener("change", () => {
  state.bg = bgSelect.value;
  drawNow();
});

radiusRange.addEventListener("input", () => {
  state.radius = Number(radiusRange.value) / 100;
  radiusOut.textContent = `${radiusRange.value}%`;
  drawNow();
});

framesRange.addEventListener("input", () => {
  state.frames = Number(framesRange.value);
  framesOut.textContent = framesRange.value;
});

speedRange.addEventListener("input", () => {
  state.loopSec = Number(speedRange.value);
  speedOut.textContent = `${state.loopSec.toFixed(1)} s`;
});

sizeSelect.addEventListener("change", () => {
  state.exportSize = Number(sizeSelect.value);
});

spinCheck.addEventListener("change", () => {
  state.spin = spinCheck.checked;
  drawNow();
});

function syncPauseButton() {
  pauseBtn.textContent = state.paused ? "Play" : "Pause";
  pauseBtn.setAttribute("aria-pressed", String(state.paused));
}

pauseBtn.addEventListener("click", () => {
  state.paused = !state.paused;
  syncPauseButton();
});

// --- Export GIF & PNG ---
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const nextTick = () => new Promise((r) => setTimeout(r, 0));

exportGifBtn.addEventListener("click", async () => {
  if (!state.sourceCanvas || state.exporting) return;
  state.exporting = true;
  exportGifBtn.disabled = true;
  exportPngBtn.disabled = true;
  exportProgressWrap.hidden = false;
  setStatus("");

  const size = state.exportSize;
  const n = state.frames;
  const delayMs = Math.max(20, Math.round((state.loopSec * 1000) / n));

  const off = document.createElement("canvas");
  off.width = off.height = size;
  const offCtx = off.getContext("2d", { willReadFrequently: true });

  const gif = GIFEncoder();

  try {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const rotDeg = state.rot0 + 360 * t;
      const spinDeg = state.spin ? 60 * t : 0;
      renderSnowflakeFrame(offCtx, size, rotDeg, spinDeg);
      const { data } = offCtx.getImageData(0, 0, size, size);
      const palette = quantize(data, 192, { format: "rgb565" });
      const index = applyPalette(data, palette, "rgb565");
      gif.writeFrame(index, size, size, { palette, delay: delayMs, repeat: 0 });

      const pct = Math.round(((i + 1) / n) * 100);
      exportProgress.value = pct;
      exportProgressLabel.textContent = `Encoding frame ${i + 1} of ${n}\u2026`;
      await nextTick();
    }
    gif.finish();
    const bytes = gif.bytes();
    const blob = new Blob([bytes], { type: "image/gif" });
    const mb = (blob.size / (1024 * 1024)).toFixed(2);
    triggerDownload(blob, `iiif-snowflake-${state.activePreset || "custom"}.gif`);
    if (blob.size > 5 * 1024 * 1024) {
      setStatus(`Downloaded (${mb} MB). For LinkedIn\u2019s 5 MB GIF limit, lower Export Size or Frames.`);
    } else {
      setStatus(`Downloaded GIF (${mb} MB, ${n} frames, ${size}\u00d7${size} px).`);
    }
  } catch (err) {
    setStatus("Failed to encode GIF. Try uploading the image locally.", true);
    console.error(err);
  } finally {
    exportProgressWrap.hidden = true;
    exportGifBtn.disabled = false;
    exportPngBtn.disabled = false;
    state.exporting = false;
  }
});

exportPngBtn.addEventListener("click", () => {
  if (!state.sourceCanvas) return;
  const rotDeg = state.rot0 + state.angle;
  const spinDeg = state.spin ? (state.angle / 360) * 60 : 0;
  const size = Math.max(520, state.exportSize);
  const off = document.createElement("canvas");
  off.width = off.height = size;
  renderSnowflakeFrame(off.getContext("2d"), size, rotDeg, spinDeg);
  off.toBlob((blob) => {
    if (blob) triggerDownload(blob, `iiif-snowflake-${state.activePreset || "custom"}.png`);
  }, "image/png");
});

// --- Animation loop ---
function drawNow() {
  const rotDeg = state.rot0 + state.angle;
  const spinDeg = state.spin ? (state.angle / 360) * 60 : 0;
  renderSnowflakeFrame(previewCtx, previewCanvas.width, rotDeg, spinDeg);
  renderCropPicker(rotDeg);
}

let lastTs = 0;
function tick(ts) {
  if (lastTs && !state.paused && !state.exporting && state.sourceCanvas) {
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    state.angle = (state.angle + (360 * dt) / state.loopSec) % 360;
    drawNow();
  }
  lastTs = ts;
  requestAnimationFrame(tick);
}

// --- Boot ---
syncPauseButton();
const params = new URLSearchParams(window.location.search);
const queryIiif = params.get("iiif");
const queryShape = params.get("shape");
if (queryShape && SHAPES[queryShape]) {
  state.shape = queryShape;
  shapeSelect.value = queryShape;
}
renderPresets();

if (queryIiif) {
  state.activePreset = null;
  renderPresets();
  iiifInput.value = queryIiif;
  loadFromUrl(queryIiif);
} else {
  applyPreset(PRESETS[0]);
}

requestAnimationFrame(tick);
