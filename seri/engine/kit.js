// Flat 2D stage for Bi Bak Shorts. Every picture is a pure function of the frame number.
// A story is  videolar/<slug>/story.js : export const make = (K) => ({ shots, sfx, music, cover }).
import * as C from './cizim.js';
import { timing } from './zaman.js';
const { Pen, INK, mul, mix, blobPts, ellPts, rrect, curve, rnd, bbText } = C;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), S = Math.sin, PI = Math.PI;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const COL = { TURQ: '#1f9a9c', MUST: '#e3a92f', CREAM: '#f7ecd0', RED: '#c9322c', YEL: '#ffd34a', INK, WHITE: '#fffaf0', GREEN: '#4f9a4a', BLUE: '#3f7fc4', PINK: '#ee7fae', ORANGE: '#ec8a2c' };
Object.assign(C.PEOPLE, {
  ali: { jacket: '#e07b2a', pants: '#34507e', shirt: '#fff', hat: 'hair', hair: '#4a2f22', skin: '#ffdcb8', tee: 1, collar: '#fff3dd' },
  ayse: { jacket: '#1f9a9c', pants: '#54447a', shirt: '#fff', hat: 'hair', hair: '#5b3320', long: '#5b3320', skin: '#f8cfa6', tee: 1, collar: '#d8f3ef' },
  mert: { jacket: '#c9322c', pants: '#3b3f52', shirt: '#fff', hat: 'cap', hatCol: '#e3a92f', skin: '#eebd90', tee: 1 },
  bilim: { jacket: '#f4f4ee', pants: '#4b5568', shirt: '#bfe0ea', hat: 'hair', hair: '#8b8f98', skin: '#ffdcb8', glasses: 1, tie: '#c9322c' },
  bilim2: { jacket: '#f4f4ee', pants: '#6b4a5c', shirt: '#f3d1dd', hat: 'hair', hair: '#7a2f22', long: '#7a2f22', skin: '#d9a273', glasses: 1 },
});
export async function boot(slug) {
  const words = await (await fetch(`/videolar/${slug}/words.json`)).json(), T = timing(words);
  const main = document.getElementById('c'), layers = {};
  const K = { ...C, ...T, C: COL, cl, slug, f: 0 };
  const use = (g) => { K.g = g; K.p = new Pen(g); K.p.ol = 9; }; use(main.getContext('2d'));
  // ---------- time helpers ----------
  K.e = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
  K.r = (a, b) => cl((K.f - a) / (b - a));                       // 0..1 between two frames
  K.er = (a, b) => K.e(K.r(a, b));
  K.back = (t, s = 1.9) => { t = cl(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
  K.pop = (a, n = 9) => K.f < a ? 0 : K.back((K.f - a) / n);      // pop-in scale
  K.pulse = (a, n = 12) => { const d = K.f - a; return d < 0 || d > n ? 0 : 1 - d / n; };
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.osc = (sp, ph = 0) => S(K.f * sp + ph);
  // ---------- stage ----------
  K.at = (x, y, s, fn, rot = 0, sx = 1) => { if (Math.abs(s) < 0.002) return; const g = K.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot * PI / 180); g.scale(s * sx, s); fn(); g.restore(); };
  K.cam = (cx, cy, z, fn, rot = 0) => { const g = K.g; g.save(); g.translate(540, 960); if (rot) g.rotate(rot * PI / 180); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore(); };
  K.shake = (a, amp = 22, n = 14) => { const k = K.pulse(a, n); if (k) K.g.translate(amp * k * S(K.f * 2.9), amp * k * S(K.f * 3.7 + 1)); };
  K.alpha = (a, fn) => { if (a <= 0.004) return; const g = K.g; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
  /** painted once, then reused; blur gives the soft far background */
  K.layer = (key, w, h, fn, blur = 0) => {
    if (!layers[key]) { const og = K.g, c = mk(w, h); use(c.getContext('2d')); fn(w, h); if (blur) { const b = mk(w, h), bg = b.getContext('2d'); bg.filter = `blur(${blur}px)`; bg.drawImage(c, 0, 0); bg.filter = 'none'; bg.globalCompositeOperation = 'destination-over'; bg.drawImage(c, 0, 0); layers[key] = b; } else layers[key] = c; use(og); }
    return layers[key];
  };
  K.put = (l, x = 0, y = 0, s = 1) => K.g.drawImage(l, x, y, l.width * s, l.height * s);
  // ---------- shapes: soft side shadow + ink line ----------
  const fillS = (pts, col, ol, flat) => { if (col && col[0] === '#' && !flat) { K.p.gradFill(pts, col, mul(col, [0.74, 0.7, 0.78]), -2.1, 0.35); K.p.poly(pts, null, ol); if (!ol) return; } else K.p.poly(pts, col, ol); };
  K.poly = (pts, col, ol = 9, flat = 0) => fillS(pts, col, ol, flat);
  K.box = (x, y, w, h, col, r = 14, ol = 9, flat = 0) => fillS(rrect(x, y, x + w, y + h, Math.min(r, w / 2, h / 2)), col, ol, flat);
  K.ell = (x, y, rx, ry, col, ol = 9, flat = 0, rot = 0) => fillS(ellPts(x, y, rx, ry, 0, 360, rot), col, ol, flat);
  K.blob = (x, y, a, b, col, o = {}) => fillS(blobPts(x, y, { a, b, nTop: 2, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.03, seed: 3, ...o }), col, o.ol ?? 9, o.flat);
  K.line = (pts, col, w = 12, ol = 5) => { K.p.rot = null; K.p.band(pts, col, w, ol, 'round'); };
  K.ink = (pts, w = 7, col = INK) => K.p.stroke(pts, w, col);
  K.curve = curve; K.ellPts = ellPts;
  K.grad = (stops, x0 = 0, y0 = 0, x1 = 0, y1 = 1920, rect = [-600, -600, 2280, 3120]) => { const g = K.g, gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); g.fillStyle = gr; g.fillRect(...rect); };
  K.glow = (x, y, r, col = '255,240,190', a = 0.8) => { const g = K.g, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  K.clip = (pts, fn) => K.p.clip(pts, fn);
  K.rays = (x, y, c1, c2, sp = 0.004, n = 14) => { const g = K.g; g.fillStyle = c1; g.fillRect(-300, -300, 1700, 2600); g.fillStyle = c2; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + K.f * sp; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2600 * Math.cos(a), y + 2600 * S(a)); g.lineTo(x + 2600 * Math.cos(a + PI / n), y + 2600 * S(a + PI / n)); g.fill(); } };
  // ---------- words on the picture ----------
  K.text = (txt, x, y, size = 130, fill = COL.WHITE, o = {}) => { const s = o.pop === undefined ? 1 : K.pop(o.pop); if (s <= 0) return; if (o.until && K.f >= o.until) return; K.at(x, y, s, () => bbText(K.p, txt, 0, 0, size, fill, { stroke: size * 0.26, maxW: 890, ...o }), 0); };
  K.tag = (txt, x, y, o = {}) => { const s = o.pop === undefined ? 1 : K.pop(o.pop); if (s <= 0) return; const size = o.size || 62; K.at(x, y, s, () => { const g = K.g; g.font = `900 ${size}px "Archivo Black"`; const w = Math.min(o.maxW || 900, g.measureText(txt).width) + size * 1.1; K.box(-w / 2, -size * 0.85, w, size * 1.7, o.bg || COL.RED, 18, 9, 1); bbText(K.p, txt, 0, 4, size, o.col || COL.WHITE, { maxW: o.maxW || 900 }); }, o.rot ?? -3); };
  K.arrow = (x0, y0, x1, y1, col = COL.YEL, w = 26, k = 1) => { const x = K.lerp(x0, x1, k), y = K.lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0), h = w * 2; if (k < 0.05) return; K.line([[x0, y0], [x - Math.cos(a) * h, y - S(a) * h]], col, w, 8); K.poly([[x, y], [x - h * 1.5 * Math.cos(a - 0.55), y - h * 1.5 * S(a - 0.55)], [x - h * 1.5 * Math.cos(a + 0.55), y - h * 1.5 * S(a + 0.55)]], col, 9, 1); };
  // ---------- actors (feet at x,y ; h = height in pixels) ----------
  const seedOf = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 9 + 1;
  K.shadow = (x, y, w, a = 0.28) => { const g = K.g; g.save(); g.fillStyle = `rgba(36,23,38,${a})`; g.beginPath(); g.ellipse(x, y, w, w * 0.2, 0, 0, 7); g.fill(); g.restore(); };
  K.person = (key, x, y, h, o = {}) => {
    const sd = o.sd ?? seedOf(key), s = h / 760 * (o.s ?? 1), g = K.g, f = K.f + sd * 17, per = 70 + sd * 9, bl = f % per; if (s <= 0) return;
    if (!o.noShadow) K.shadow(x, y, h * 0.19);
    g.save(); g.translate(x, y - (o.up_ || 0)); if (o.spin) { g.translate(0, -h / 2); g.rotate(o.spin * PI / 180); g.translate(0, h / 2); } g.scale(o.flip ? -s : s, s * (o.sq || 1)); g.translate(-300, -975);
    C.person(K.p, key, { seed: sd, blink: bl < 2 ? 0.5 : bl < 4 ? 1 : 0, bob: 0.006 * S(f * 0.11), ...o, tilt: (o.tilt || 0) + 1.2 * S(f * 0.05), headTilt: (o.headTilt || 0) + 1.6 * S(f * 0.037 + 1) });
    if (o.after) o.after(); g.restore();
  };
  /** run cycle: hop + leg swing + lean */
  K.runner = (key, x, y, h, o = {}) => { const c = K.f * (o.sp || 0.11) + (o.ph || 0); K.person(key, x, y, h, { step: 0.001 + c % 1, up_: Math.abs(S(c * 2 * PI)) * h * 0.05, L: 'tap', R: 'hip', ...o, tilt: (o.lean ?? 7) + 4 * S(c * 2 * PI) }); };
  K.gull = (x, y, h, o = {}) => { const s = h / 700, g = K.g, f = K.f, bl = (f + 20) % 83; if (!o.flap && !o.noShadow) K.shadow(x, y, h * 0.2); g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); g.translate(-300, -968); C.gull(K.p, { blink: bl < 2 ? 0.5 : bl < 4 ? 1 : 0, bob: 0.05 * S(f * 0.13), ...o, tilt: (o.tilt || 0) + 1.5 * S(f * 0.06) }); g.restore(); };
  K.fx = (name, x, y, s, ...a) => K.at(x, y, s, () => { K.g.translate(-300, -500); C[name](K.p, ...a); });
  K.lines = (x, y, r0, r1, n = 12, col = COL.WHITE, w = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + 0.2; K.line([[x + r0 * Math.cos(a), y + r0 * S(a)], [x + r1 * Math.cos(a), y + r1 * S(a)]], col, w, 6); } };
  K.puff = (x, y, s, t, col = COL.CREAM) => { if (t <= 0 || t >= 1) return; K.alpha(1 - t * t, () => { for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; K.ell(x + Math.cos(a) * s * (0.4 + 0.8 * t), y + S(a) * s * 0.55 * (0.4 + 0.8 * t), s * (0.42 + 0.2 * t), s * (0.36 + 0.16 * t), col, 8, 1); } }); };
  K.drop = (x, y, s, col = '#5cb8ea', rot = 0) => K.at(x, y, s, () => { K.poly([...curve([0, -60], [-20, -12], [-34, 14], 8), ...ellPts(0, 18, 34, 34, 170, 10, 0, 14).map((q) => q), ...curve([34, 14], [20, -12], [0, -60], 8)], col, 8, 1); K.ell(-11, 18, 7, 11, '#ffffff', 0, 1); }, rot);
  K.cloud = (x, y, s, col = '#ffffff', a = 1) => K.alpha(a, () => K.at(x, y, s, () => { const g = K.g; g.fillStyle = col; for (const [u, v, r] of [[-110, 10, 62], [-40, -30, 86], [50, -20, 74], [120, 16, 54], [0, 24, 80]]) { g.beginPath(); g.arc(u, v, r, 0, 7); g.fill(); } }));
  K.tree = (x, y, s, col = '#4f8a45', tr = '#7a4a2a') => K.at(x, y, s, () => { K.box(-16, -150, 32, 150, tr, 6, 8); K.blob(0, -260, 120, 145, col, { seed: 5 }); });
  K.house = (x, y, w, h, col, roof = '#a8452f', o = {}) => { K.box(x, y - h, w, h, col, 4, 8); if (roof) K.poly([[x - 26, y - h], [x + w / 2, y - h - w * (o.peak ?? 0.45)], [x + w + 26, y - h]], roof, 8); const nx = o.nx || 2, ny = o.ny || 2; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) K.box(x + w * (i + 0.5) / nx - w * 0.11, y - h + h * (j + 0.35) / (ny + 0.5) - 20, w * 0.22, h * 0.42 / ny, o.win || '#ffe9a8', 5, 6); if (o.door) K.box(x + w / 2 - w * 0.1, y - h * 0.24, w * 0.2, h * 0.24, o.door, 8, 6); };
  K.ground = (y, c1, c2) => K.grad([c1, c2], 0, y, 0, 1920, [-600, y, 2280, 2600 - y]);
  K.ball = (x, y, r, rot = 0) => K.at(x, y, r / 100, () => { const c = ellPts(0, 0, 100, 100); K.ell(0, 0, 100, 100, '#ffffff', 0); K.clip(c, () => { const pent = (cx, cy, q, a0) => K.p.poly([0, 1, 2, 3, 4].map((i) => [cx + q * Math.cos(a0 + i * 2 * PI / 5), cy + q * S(a0 + i * 2 * PI / 5)]), INK, 0); pent(0, 0, 36, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 2 * PI / 5; pent(88 * Math.cos(a), 88 * S(a), 34, a + PI); K.ink([[36 * Math.cos(a), 36 * S(a)], [60 * Math.cos(a), 60 * S(a)]], 6); } }); K.p.poly(c, null, 11); }, rot);
  /** face for objects and creatures, about 200 px wide at s = 1 */
  K.face = (x, y, s, ex = 'normal', o = {}) => K.at(x, y, s, () => { const L = o.look || 0, bl = !['sleep', 'happy', 'dizzy', 'cry'].includes(ex) && (K.f + (o.ph || 0)) % 77 < 4;
    for (const q of [-1, 1]) { const X = q * 46; if (ex === 'sleep' || bl) K.p.arc(X, -14, 26, 14, 10, 170, 9); else if (ex === 'happy') K.p.arc(X, 6, 28, 26, 200, 340, 10); else if (ex === 'cry') { K.ink([[X - q * 24, -22], [X + q * 14, -4], [X - q * 24, 12]], 10); } else if (ex === 'dizzy') { K.ink([[X - 20, -20], [X + 20, 20]], 9); K.ink([[X + 20, -20], [X - 20, 20]], 9); }
      else { const r = ex === 'wow' ? 40 : 34; K.ell(X, 0, r, r * 1.08, '#ffffff', 7, 1); K.p.dot(X + L * 14, 4 + (o.up || 0) * -12, ex === 'wow' ? 11 : 16); K.p.dot(X + L * 14 - 5, -2 + (o.up || 0) * -12, 4.5, '#fff'); if (ex === 'mad') K.ink([[X + q * 34, -48], [X - q * 24, -24]], 13); if (ex === 'sad') K.ink([[X + q * 34, -36], [X - q * 20, -54]], 11); if (ex === 'sly') K.ink([[X - 36, -14], [X + 36, -14]], 12); } }
    const m = o.my || 60; if (ex === 'wow') K.ell(0, m + 6, 18, 24, '#6a1f2a', 7, 1); else if (ex === 'happy' || ex === 'laugh') { K.poly([[-38, m - 12], [38, m - 12], [24, m + 20], [0, m + 28], [-24, m + 20]], '#6a1f2a', 7, 1); } else if (ex === 'mad') { K.box(-32, m - 10, 64, 26, '#fff', 8, 7, 1); K.ink([[-10, m - 10], [-10, m + 16]], 4); K.ink([[12, m - 10], [12, m + 16]], 4); } else if (ex === 'sad' || ex === 'cry') K.p.arc(0, m + 18, 26, 18, 200, 340, 9); else if (ex === 'sleep') K.ell(6, m, 9, 11, '#6a1f2a', 6, 1); else if (ex === 'dizzy') K.ink([[-30, m], [-10, m - 10], [10, m + 8], [30, m - 4]], 8); else K.p.arc(0, m - 12, 26, 18, 20, 160, 9); });
  /** creature: coloured blob with face, feet at x,y */
  K.imp = (x, y, s, col, ex = 'normal', o = {}) => K.at(x, y, s, () => { const j = 6 * S(K.f * 0.15 + (o.ph || 0)); if (!o.noFeet) for (const q of [-1, 1]) K.ell(q * 44, -8, 30, 15, mul(col, [0.6, 0.6, 0.66]), 7); if (o.arms) for (const q of [-1, 1]) K.line(curve([q * 92, -110], [q * 150, -110 - 40 * o.arms], [q * (150 + 8 * K.osc(0.4, q)), -110 - 90 * o.arms], 8), col, 22, 6); K.blob(0, -118 + j * 0.4, 108, 112 - j * 0.5, col, { seed: o.seed || 4, egg: 0.14 }); if (o.horn) for (const q of [-1, 1]) K.poly([[q * 74, -190], [q * 92, -258], [q * 36, -218]], o.horn, 7, 1); K.face(0, -138 + j * 0.4, 0.92, ex, o); }, o.rot || 0, o.sx || 1);
  K.flame = (x, y, s, ph = 0) => K.at(x, y, s, () => { const w = 10 * K.osc(0.5, ph), h = 1 + 0.12 * K.osc(0.8, ph); const fl = (k, c, o2) => K.poly([[0, 0], ...curve([-60 * k, 0], [-80 * k, -70 * k * h], [w, -190 * k * h], 10), ...curve([w, -190 * k * h], [80 * k, -70 * k * h], [60 * k, 0], 10)], c, o2, 1); fl(1, '#f0702a', 8); fl(0.6, '#ffd34a', 0); });
  K.zzz = (x, y, s = 1) => { for (let i = 0; i < 3; i++) { const t = ((K.f / 50 + i / 3) % 1); K.alpha(S(PI * t), () => K.text('Z', x + 60 * t + 12 * S(t * 8), y - 140 * t, (50 + 40 * t) * s, COL.WHITE)); } };
  /** old car, front to the right; wheels turn with roll */
  K.car = (x, y, s, col = '#3f6fb5', o = {}) => K.at(x, y, s, () => { if (o.old) { K.box(-250, -300, 250, 22, '#4a3426', 8, 8); for (const q of [-240, -18]) K.line([[q, -290], [q, -150]], '#4a3426', 10, 5); if (o.riders) { K.g.save(); K.g.beginPath(); K.g.rect(-500, -1200, 1000, 1115); K.g.clip(); o.riders(); K.g.restore(); } K.box(-270, -170, 300, 110, col, 26, 9); K.box(20, -140, 190, 80, col, 20, 9); K.ell(222, -112, 24, 28, '#ffe28a', 8); K.line([[-20, -170], [40, -236]], '#d9b04a', 10, 5); }
    else { K.poly([[-160, -150], [-105, -262], [80, -262], [150, -150]], mul(col, [1.12, 1.12, 1.12]), 9); K.poly([[-126, -156], [-86, -240], [-18, -240], [-18, -156]], '#cfeaf2', 7, 1); K.poly([[6, -156], [6, -240], [66, -240], [112, -156]], '#cfeaf2', 7, 1); if (o.riders) o.riders(); K.box(-270, -160, 540, 110, col, 40, 9); K.ell(252, -112, 18, 24, '#ffe28a', 7); K.box(-274, -130, 18, 40, '#d8382f', 6, 6); }
    for (const q of [-165, o.old ? 130 : 165]) { K.ell(q, -44, 54, 54, '#2d2836', 8); K.ell(q, -44, 26, 26, '#d8d3c4', 6); const a = (o.roll || 0) + 0.4; for (const b of [0, PI / 2]) K.ink([[q - 24 * Math.cos(a + b), -44 - 24 * S(a + b)], [q + 24 * Math.cos(a + b), -44 + 24 * S(a + b)]], 5); } });
  /** crowd rows for stands, one picture */
  K.crowd = (key, w, h, rows, bg = '#2f3550', cols = ['#c9322c', '#e3a92f', '#1f9a9c', '#f7ecd0', '#5b72b8', '#ee7fae']) => K.layer(key, w, h, () => { K.g.fillStyle = bg; K.g.fillRect(0, 0, w, h); const n = Math.round(w / (h / rows) * 1.15); for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) { const r = h / rows * 0.34, x = (i + (j % 2) / 2) * w / n, y = (j + 0.45) * h / rows, q = i * 7 + j * 31; K.box(x - r * 1.05, y + r * 0.7, r * 2.1, r * 2.4, cols[Math.floor(rnd(q, 1) * cols.length)], r * 0.6, r * 0.18, 1); K.ell(x, y, r * 0.86, r * 0.9, C.SKINS[Math.floor(rnd(q, 2) * 4)], r * 0.18, 1); K.g.fillStyle = ['#3a2418', '#6b4326', '#1f1a22', '#a5562a'][Math.floor(rnd(q, 3) * 4)]; K.g.beginPath(); K.g.arc(x, y - r * 0.2, r * 0.82, PI, 0); K.g.fill(); } });
  // ---------- finish ----------
  const vig = mk(1080, 1920); { const g = vig.getContext('2d'), gr = g.createRadialGradient(540, 880, 700, 540, 960, 1260); gr.addColorStop(0, 'rgba(36,18,40,0)'); gr.addColorStop(1, 'rgba(36,18,40,.36)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }
  const story = await import(`/videolar/${slug}/story.js`), st = story.make(K); K.story = st;
  const sh = st.shots; sh.forEach((s, i) => { s.b = sh[i + 1] ? sh[i + 1].a : T.TOTAL; });
  const drawShot = (s, f) => { const g = K.g, t = cl((f - s.a) / (s.b - s.a)); g.save(); const z = s.still ? 1 : 1 + (s.push ?? 0.05) * t + 0.035 * (1 - cl((f - s.a) / 8)) * (s.in ? 0 : 1); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); K.a = s.a; K.b = s.b; s.draw(t, f - s.a); g.restore(); };
  window.renderFrame = (f, noPost) => {
    use(main.getContext('2d')); const g = K.g; K.f = f; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    let i = sh.length - 1; while (i > 0 && f < sh[i].a) i--; const s = sh[i], n = 9, d = f - s.a, k = K.back(cl((d + 1) / n), 0.6);
    if (s.in && i && d < n) {
      if (s.in === 'iris') { drawShot(sh[i - 1], f); g.save(); g.beginPath(); g.arc(540, 900, 40 + 1250 * K.e((d + 1) / n), 0, 7); g.clip(); drawShot(s, f); g.restore(); }
      else { const v = s.in === 'up' ? [0, 1920] : s.in === 'down' ? [0, -1920] : s.in === 'right' ? [-1080, 0] : [1080, 0]; g.save(); g.translate(-v[0] * k, -v[1] * k); drawShot(sh[i - 1], f); g.restore(); g.save(); g.translate(v[0] * (1 - k), v[1] * (1 - k)); g.beginPath(); g.rect(0, 0, 1080, 1920); g.clip(); drawShot(s, f); g.restore(); }
    } else drawShot(s, f);
    if (s.flash && d < 5) { g.fillStyle = `rgba(255,250,230,${0.75 * (1 - d / 5)})`; g.fillRect(0, 0, 1080, 1920); }
    g.drawImage(vig, 0, 0);
  };
  window.renderCover = () => { use(main.getContext('2d')); K.g.setTransform(1, 0, 0, 1, 0, 0); const c = st.cover; K.f = c.f ?? 30; K.a = 0; K.b = 100; c.draw(); K.g.drawImage(vig, 0, 0); let y = c.y || 250; c.lines.forEach((l, i) => { K.text(l, 540, y, c.size || 210, i % 2 ? COL.YEL : COL.WHITE, { rot: -4, stroke: 62, maxW: 940 }); y += (c.size || 210) * 1.02; }); };
}
