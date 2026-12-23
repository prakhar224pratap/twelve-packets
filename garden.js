// The garden: photographed blooms on drawn stems. Everything is a function of the date.
import { FLOWERS, life, nextSow, today, addDays, daysBetween } from "./data.js";
// x: place across the bed, row 0 back 1 front, h: height in cm shown, n stems, lean, bloom size in cm (drawn larger than life), kind of flowering, leaf shape
const P = {
  amaranthus: { x: 0.0417, row: 0, h: 150, n: 3, lean: .10, size: 62, kind: "hang", leaf: "broad" },
  "cosmos-sensation": { x: 0.2083, row: 0, h: 128, n: 6, lean: .26, size: 27, kind: "tip", leaf: "feather" },
  lupin: { x: 0.3750, row: 0, h: 112, n: 4, lean: .13, size: 52, kind: "spike", leaf: "palm" },
  "cosmos-bright": { x: 0.5417, row: 0, h: 104, n: 6, lean: .28, size: 24, kind: "tip", leaf: "feather" },
  clarkia: { x: 0.7083, row: 0, h: 88, n: 5, lean: .20, size: 22, kind: "side", leaf: "narrow" },
  oregano: { x: 0.8750, row: 0, h: 66, n: 7, lean: .34, size: 20, kind: "tip", leaf: "small" },
  alyssum: { x: 0.1250, row: 1, h: 17, n: 13, lean: .95, size: 13, kind: "tip", leaf: "small" },
  antirrhinum: { x: 0.2917, row: 1, h: 46, n: 5, lean: .17, size: 25, kind: "spike", leaf: "narrow" },
  phlox: { x: 0.4583, row: 1, h: 27, n: 9, lean: .55, size: 15, kind: "tip", leaf: "narrow" },
  poppy: { x: 0.6250, row: 1, h: 36, n: 6, lean: .36, size: 15, kind: "tip", leaf: "feather" },
  gypsophila: { x: 0.7917, row: 1, h: 45, n: 9, lean: .42, size: 6, kind: "spray", leaf: "narrow" },
  mesembryanthemum: { x: 0.9583, row: 1, h: 16, n: 11, lean: .98, size: 14, kind: "tip", leaf: "small" },
};
const rnd = (a, b = 0) => { let x = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - clamp(x), 3), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export function makeGarden(canvas, plots) {
  const c = canvas.getContext("2d"), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), img = {}; let W = 0, H = 0, day = 0, raf = 0, sown = {};
  FLOWERS.forEach(f => { const i = new Image(); i.src = `blooms/${f.id}.webp`; img[f.id] = i; });
  const G = [1, 2, 3, 4].map(i => css(`--leaf-${i}`)), stem = css("--stem"), soil = css("--soil"), soil2 = css("--soil-2"), dry = css("--dry");
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), sky = ["winter", "winter", "spring", "spring", "summer", "summer", "rain", "rain", "rain", "autumn", "autumn", "winter"].map(n => hex(css(`--sky-${n}`)));
  const start = today(); let L = {};
  const plan = () => { L = {}; FLOWERS.forEach(f => { const s = sown[f.id] ? new Date(sown[f.id] + "T12:00") : nextSow(f, start); L[f.id] = { s, ...life(f, s) }; }); };
  const geo = id => { const p = P[id], narrow = W < 700, base = H - (p.row ? 176 : 244), unit = (H - 244 - (narrow ? 200 : 190)) / 174 * (p.row ? (narrow ? 1.55 : 1.8) : 1); return { p, x: W * (.015 + p.x * .97), y: base, u: Math.min(unit, W * .0042 * (narrow ? 1.5 : 1)) }; };
  function leaf(x, y, a, l, w, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -w, l, 0); c.quadraticCurveTo(l * .5, w, 0, 0); c.fill(); c.restore(); }
  function plant(f, now, t) {
    const { p, x, y, u } = geo(f.id), l = L[f.id], g = smooth(daysBetween(l.sprout, now) / Math.max(1, daysBetween(l.sprout, l.first)) * .97 + .03), after = daysBetween(l.end, now), fade = clamp(after / 26);
    if (now < l.sprout) { if (now >= l.s) { c.fillStyle = soil2; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + (i - 2) * u * 5, y + 3, 6, 3, 0, 0, 7); c.fill(); } } return; }
    if (fade >= 1) return; c.globalAlpha = 1 - smooth(fade); const im = img[f.id], k0 = FLOWERS.indexOf(f) * 31, tips = [];
    for (let i = 0; i < p.n; i++) {
      const q = p.n > 1 ? i / (p.n - 1) * 2 - 1 : 0, lean = (q + (rnd(k0, i) - .5) * .3) * p.lean, h = p.h * u * (.78 + .22 * rnd(k0 + 1, i)) * (1 - Math.abs(q) * (p.lean > .5 ? .35 : .12)) * g, wind = Math.sin(t * 1.1 + x * .006 + i * .5) * .022 + Math.sin(t * 2.3 + i) * .008, a = lean + wind * (1 + g), bx = x + q * u * (p.lean > .5 ? 7 : 4), ex = bx + Math.sin(a) * h * 1.05, ey = y - Math.cos(a) * h, mx = bx + Math.sin(a * .35) * h * .55, my = y - h * .55;
      const at = v => [(1 - v) * (1 - v) * bx + 2 * v * (1 - v) * mx + v * v * ex, (1 - v) * (1 - v) * y + 2 * v * (1 - v) * my + v * v * ey];
      c.strokeStyle = fade > 0 ? dry : stem; c.lineCap = "round"; c.lineWidth = Math.max(1.3, u * (f.id === "amaranthus" ? 2.6 : p.leaf === "feather" ? .9 : 1.15) * (.5 + .5 * g)); c.beginPath(); c.moveTo(bx, y + 3); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      const m = { broad: 6, feather: 7, palm: 5, narrow: 8, small: 6 }[p.leaf];
      for (let j = 0; j < m; j++) { const v = .10 + j / m * (p.kind === "spike" ? .55 : .78), [lx, ly] = at(v), side = (j + i) % 2 ? 1 : -1, s = u * g * (1 - v * .45), col = fade > 0 ? dry : G[(i + j) % 4], an = -Math.PI / 2 + side * (.95 + rnd(i, j) * .4) + wind * 3;
        if (p.leaf === "broad") leaf(lx, ly, an + side * .25, 25 * s, 9 * s, col);
        else if (p.leaf === "narrow") leaf(lx, ly, an, 11 * s, 2.6 * s, col);
        else if (p.leaf === "small") leaf(lx, ly, an, 6.5 * s, 2.8 * s, col);
        else if (p.leaf === "palm") for (let e = -3; e <= 3; e++) leaf(lx + Math.cos(an) * 9 * s, ly + Math.sin(an) * 9 * s, an + e * .5, 13 * s, 2.6 * s, G[(j + e + 4) % 4]);
        else { c.strokeStyle = col; c.lineWidth = Math.max(1, .55 * u); for (let e = 0; e < 5; e++) { const r = 4.2 * s * (e + 1), sx = lx + Math.cos(an) * r, sy = ly + Math.sin(an) * r; c.beginPath(); c.moveTo(lx, ly); c.lineTo(sx, sy); for (const z of [-1, 1]) { c.moveTo(sx, sy); c.lineTo(sx + Math.cos(an + z * .7) * 5 * s, sy + Math.sin(an + z * .7) * 5 * s); } c.stroke(); } } }
      const dir = Math.atan2(ex - mx, my - ey); if (p.kind === "side") for (let j = 0; j < 4; j++) { const [sx, sy] = at(.52 + j * .16); tips.push([sx + (j % 2 ? 1 : -1) * u * 5, sy, dir + (j % 2 ? .5 : -.5), .72 + .1 * (3 - j), i * 4 + j]); }
      else if (p.kind === "spray") for (let j = 0; j < 5; j++) { const [sx, sy] = at(.72), r = u * (7 + rnd(i, j) * 9), aa = dir - Math.PI / 2 + (j - 2) * .42, tx = sx + Math.cos(aa) * r * 1.3, ty = sy + Math.sin(aa) * r * 1.3; c.strokeStyle = stem; c.lineWidth = Math.max(.8, .35 * u); c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke(); tips.push([tx, ty, rnd(i, j) * 6, .8 + rnd(j, i) * .5, i * 5 + j]); }
      else tips.push([ex, ey, dir, .85 + .25 * rnd(k0 + 5, i), i]);
    }
    if (im.complete && im.width) tips.forEach(([bx, by, a, z, i]) => { const open = ease((daysBetween(l.first, now) + 9 - rnd(k0 + 9, i) * 16) / 15) * (1 - ease(after / 22)); if (open <= .02) return; const r = p.size * u * z * open / Math.max(im.width, im.height), w = im.width * r, h = im.height * r; c.save(); c.translate(bx, by); c.rotate(p.kind === "hang" ? Math.sin(t * 1.3 + i) * .05 : p.kind === "spike" ? a : a * .6 + (rnd(k0 + 3, i) - .5) * .9); c.drawImage(im, -w / 2, p.kind === "hang" ? -h * .06 : p.kind === "spike" ? -h * .92 : -h / 2, w, h); c.restore(); if (p.kind === "hang") for (let e = -2; e <= 2; e++) leaf(bx, by + u * 3, -Math.PI / 2 + e * .62, 20 * u * open * z, 7 * u * open * z, fade > 0 ? dry : G[(e + 3) % 4]); });
    c.globalAlpha = 1;
  }
  function draw(t = 0) {
    const now = addDays(start, day), m = now.getMonth(), f = (now.getDate() - 1) / 31, a = sky[m], b = sky[(m + 1) % 12]; c.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join()})`; c.fillRect(0, 0, W, H);
    c.fillStyle = soil2; c.fillRect(0, H - 252, W, 252); FLOWERS.filter(q => !P[q.id].row).forEach(q => plant(q, now, t)); c.fillStyle = soil; c.beginPath(); c.moveTo(0, H - 182); for (let x = 0; x <= W; x += 20) c.lineTo(x, H - 184 + Math.sin(x * .013) * 4 + Math.sin(x * .041) * 2); c.lineTo(W, H - 184); c.lineTo(W, H); c.lineTo(0, H); c.fill(); FLOWERS.filter(q => P[q.id].row).forEach(q => plant(q, now, t));
  }
  const place = () => { FLOWERS.forEach(f => { const { p, x, y, u } = geo(f.id), w = Math.max(44, W * .97 / 12), top = Math.max(60, p.h * u), foot = H - 176 + 30 - y, a = plots.querySelector(`[data-id="${f.id}"]`); a.style.width = w + "px"; a.style.height = top + foot + "px"; a.style.transform = `translate(${x - w / 2}px,${y - top}px)`; }); };
  const size = () => { const r = canvas.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; canvas.width = W * q; canvas.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); place(); draw(performance.now() / 1000); };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches; const loop = n => { raf = requestAnimationFrame(loop); draw(n / 1000); };
  const inFlower = d => { const n = addDays(start, d); return FLOWERS.filter(f => n >= L[f.id].first && n < L[f.id].end); };
  return { start(s) { sown = s; plan(); size(); cancelAnimationFrame(raf); if (still) { Object.values(img).forEach(i => i.decode().then(() => draw(0)).catch(() => {})); } else raf = requestAnimationFrame(loop); }, stop() { cancelAnimationFrame(raf); }, size, still, inFlower,
    set(d) { day = d; if (still) draw(0); }, date: d => addDays(start, d), growing: d => { const n = addDays(start, d); return FLOWERS.filter(f => n >= L[f.id].sprout && n < L[f.id].first).length; },
    peak() { let b = 0, bn = -1; for (let d = 0; d < 365; d += 3) { const n = inFlower(d).length; if (n > bn) { bn = n; b = d; } } let e = b; while (e < 365 && inFlower(e).length === bn) e += 3; return Math.round((b + e) / 2); } };
}
