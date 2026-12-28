
FACE.sly = { eye: ["slit", "lid"], brow: [2, -5], mouth: "smirk" };
FACE.wow = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "grin" };
FACE.talk = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "grin" };
FACE.think = { eye: ["lid", "lid"], brow: [-4, 2], mouth: "dash" };
FACE.tired = { eye: ["slit", "slit"], brow: [-3, 3], mouth: "frown" };

FACE.shout = { eye: ["dot", "dot"], brow: [5, -8], mouth: "laugh" };
// ---------------- Bi Bak cast: 1784, river Scheldt (own designs) ----------------
const TURQ = "#1f9a9c", MUST = "#e3a92f", CREAM = "#f7ecd0", RED = "#c9322c";
export const PEOPLE = {
  asci: { jacket: "#f3ead6", pants: "#5d4632", shirt: "#ffffff", hat: "chef", hatCol: "#fffaf0", skin: "#f5c9a0", moustache: "#5a3b22", stout: true, apron: "#ffffff", scarf: "#c9322c" },
  kaptan: { jacket: "#8f2f3a", pants: "#efe2c4", shirt: CREAM, hat: "tricorn", hatCol: "#2f2a3c", trim: MUST, wig: "#f4efe4", skin: "#ffdcb8", buttons: "#f1cf5e", scarf: "#ffffff" },
  tayfa1: { jacket: "#2f6f8f", pants: "#5d5348", shirt: "#ffffff", hat: "knit", hatCol: "#c9322c", skin: "#f3c096", moustache: "#a5562a", stripes: "#fffaf0" },
  tayfa2: { jacket: "#d9a441", pants: "#40506a", shirt: "#ffffff", hat: "knit", hatCol: "#2f7d6d", skin: "#d9a273", stripes: "#7a4b2a" },
  imparator: { jacket: "#b8892b", pants: "#f3ead6", shirt: "#ffffff", hat: "crown", hatCol: "#f2c13c", wig: "#f4efe4", skin: "#ffdcb8", sash: "#c9322c", buttons: "#fff0b8", scarf: "#ffffff" },
  topcu: { jacket: "#e07b2a", pants: "#2b4a7c", shirt: "#ffffff", hat: "knit", hatCol: "#2b4a7c", skin: "#ffdcb8", moustache: "#d9a441", stout: true, belt: "#4a2d1c" },
  nobetci: { jacket: "#2b4a7c", pants: "#efe2c4", shirt: CREAM, hat: "tricorn", hatCol: "#22304d", trim: "#e07b2a", skin: "#f5c9a0", moustache: "#a5562a", buttons: "#f1cf5e", stout: true, sashw: "#e07b2a" },
};


const fedora = (p, O, H, cx, hc, u, light) => {
  const by = hc - 0.46 * H.b, top = hc - 1.62 * H.b, col = O.hatCol;
  const crown = [[cx - 0.86 * H.a, by], [cx - 0.72 * H.a, top + 12 * u], [cx - 0.42 * H.a, top], [cx, top + 8 * u], [cx + 0.42 * H.a, top], [cx + 0.72 * H.a, top + 12 * u], [cx + 0.86 * H.a, by]];
  p.shadedFill(crown, col, mul(col, [0.68, 0.62, 0.66]), light, H.a, 0.35);
  p.clip(crown, () => p.band([[cx - H.a, by - 9 * u], [cx + H.a, by - 9 * u]], O.bandCol, 12 * u, 1 * u));
  p.poly(crown, null, 4.4 * u);
  p.ell(cx, by, 1.36 * H.a, 0.2 * H.b, col, 4.4 * u);
  p.stroke(ellPts(cx, by - 1 * u, 1.15 * H.a, 0.1 * H.b, 200, 250, 0, 10), 2.4 * u, "#ffffff66");
};
const polisCap = (p, O, H, cx, hc, u, light) => {
  const by = hc - 0.5 * H.b, col = O.hatCol;
  const top = blobPts(cx, by - 0.52 * H.b, { a: 1.3 * H.a, b: 0.4 * H.b, nTop: 2.2, nBot: 2.4, egg: -0.1, asym: 0, rot: 0, noise: 0, seed: 1 });
  p.shadedFill(top, col, mul(col, [0.6, 0.6, 0.7]), light, H.a, 0.4); p.poly(top, null, 4.4 * u);
  p.poly([[cx - 0.95 * H.a, by], [cx - 0.98 * H.a, by - 0.32 * H.b], [cx + 0.98 * H.a, by - 0.32 * H.b], [cx + 0.95 * H.a, by]], RED, 3.4 * u);
  p.ell(cx, by, 0.98 * H.a, 0.24 * H.b, "#191a22", 3.4 * u, 0, 180);
  const st = []; for (let k = 0; k < 10; k++) { const r = (k % 2 ? 5 : 12) * u, b = rad(k * 36 - 90); st.push([cx + r * Math.cos(b), by - 0.52 * H.b + r * Math.sin(b)]); }
  p.poly(st, "#f1cf5e", 1.8 * u);
};

// ---- 18th-century headgear ----
const wigSides = (p, O, H, cx, hc, u) => { for (const s of [-1, 1]) for (const k of [2, 1, 0]) p.ell(cx + s * (1.0 + 0.03 * k) * H.a, hc - 12 * u + k * 16 * u, 13 * u, 9.5 * u, O.wig, 2.8 * u); };
const wigTop = (p, O, H, cx, hc, u) => { const b = blobPts(cx, hc - 0.72 * H.b, { a: 1.02 * H.a, b: 0.42 * H.b, nTop: 2, nBot: 2.6, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 3 }); p.poly(b, O.wig, 4 * u); for (const k of [-0.5, 0, 0.5]) p.arc(cx + k * H.a, hc - 0.7 * H.b, 14 * u, 12 * u, 200, 330, 2 * u, "#b9b0a2"); };
const tricorn = (p, O, H, cx, hc, u) => {
  wigTopLow(p, O, H, cx, hc, u);
  const by = hc - 0.5 * H.b, X = (k) => cx + k * H.a, Y = (k) => by - k * H.b;
  const crown = blobPts(cx, Y(0.45), { a: 0.8 * H.a, b: 0.62 * H.b, nTop: 2.2, nBot: 3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 });
  p.poly(crown, mul(O.hatCol, [1.25, 1.25, 1.25]), 4 * u);
  const br = [...curve([X(-1.62), Y(0.52)], [X(-1.0), Y(-0.28)], [X(0), Y(-0.16)], 12), ...curve([X(0), Y(-0.16)], [X(1.0), Y(-0.28)], [X(1.62), Y(0.52)], 12), ...curve([X(1.62), Y(0.52)], [X(0.8), Y(0.42)], [X(0), Y(0.86)], 12), ...curve([X(0), Y(0.86)], [X(-0.8), Y(0.42)], [X(-1.62), Y(0.52)], 12)];
  p.poly(br, O.hatCol, 4.4 * u);
  const tr = [...curve([X(-1.5), Y(0.5)], [X(-0.78), Y(0.38)], [X(0), Y(0.76)], 12), ...curve([X(0), Y(0.76)], [X(0.78), Y(0.38)], [X(1.5), Y(0.5)], 12)]; p.stroke(tr, 5 * u, O.trim || MUST);
  p.ell(X(0.55), Y(0.22), 8 * u, 8 * u, O.trim || MUST, 2.4 * u); p.dot(X(0.55), Y(0.22), 3 * u, "#ffffff");
};
const wigTopLow = (p, O, H, cx, hc, u) => { if (O.wig) p.poly(blobPts(cx, hc - 0.5 * H.b, { a: 0.98 * H.a, b: 0.3 * H.b, nTop: 2, nBot: 2.6, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 3 }), O.wig, 3.4 * u); };
const crownHat = (p, O, H, cx, hc, u) => { const by = hc - 0.92 * H.b, X = (k) => cx + k * H.a, Y = (k) => by - k * H.b;
  p.poly(blobPts(cx, Y(0.36), { a: 0.6 * H.a, b: 0.42 * H.b, nTop: 2, nBot: 3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 }), RED, 3.6 * u);
  const z = [[X(-0.72), Y(-0.05)], [X(-0.84), Y(0.62)], [X(-0.44), Y(0.34)], [X(0), Y(0.86)], [X(0.44), Y(0.34)], [X(0.84), Y(0.62)], [X(0.72), Y(-0.05)]]; p.poly(z, O.hatCol, 4.4 * u);
  p.band([[X(-0.74), Y(0)], [X(0.74), Y(0)]], "#ffd968", 10 * u, 2.6 * u); for (const [x, y, c] of [[-0.84, 0.68, RED], [0, 0.92, TURQ], [0.84, 0.68, RED]]) p.ell(X(x), Y(y), 6 * u, 6 * u, c, 2.4 * u); for (const k of [-0.42, 0, 0.42]) p.ell(X(k), Y(0), 4 * u, 4 * u, k ? TURQ : RED, 1.6 * u); };
const chefHat = (p, O, H, cx, hc, u, light) => { const by = hc - 0.62 * H.b;
  const top = [[-0.62, 0.72, 0.5], [0.62, 0.72, 0.5], [0, 0.98, 0.62]]; for (const [x, y, r] of top) p.ell(cx + x * H.a, by - y * H.b, r * H.a, r * H.b * 0.95, O.hatCol, 4.4 * u); for (const [x, y, r] of top) p.ell(cx + x * H.a * 0.92, by - y * H.b + 6 * u, r * H.a * 0.86, r * H.b * 0.78, O.hatCol, 0);
  p.poly([[cx - 0.86 * H.a, by + 0.08 * H.b], [cx - 0.8 * H.a, by - 0.5 * H.b], [cx + 0.8 * H.a, by - 0.5 * H.b], [cx + 0.86 * H.a, by + 0.08 * H.b]], O.hatCol, 4.4 * u); for (const k of [-0.4, 0, 0.4]) p.stroke([[cx + k * H.a, by - 0.08 * H.b], [cx + k * H.a, by - 0.42 * H.b]], 2.2 * u, "#b9c4c4"); };
const knit = (p, O, H, cx, hc, u, light) => { const by = hc - 0.42 * H.b; const c = [...curve([cx - 0.98 * H.a, by], [cx - 0.95 * H.a, by - 1.05 * H.b], [cx + 0.1 * H.a, by - 1.05 * H.b], 12), ...curve([cx + 0.1 * H.a, by - 1.05 * H.b], [cx + 1.0 * H.a, by - 0.95 * H.b], [cx + 0.98 * H.a, by], 12)];
  p.shadedFill(c, O.hatCol, mul(O.hatCol, [0.68, 0.64, 0.7]), light, H.a, 0.4); p.poly(c, null, 4.4 * u); p.band([[cx - 1.0 * H.a, by], [cx, by + 5 * u], [cx + 1.0 * H.a, by]], mul(O.hatCol, [1.2, 1.2, 1.2]), 15 * u, 3 * u, "round"); p.ell(cx + 0.05 * H.a, by - 1.08 * H.b, 9 * u, 9 * u, CREAM, 3 * u); };
const SOUP = "#ec8a2c", SOUPL = "#ffb64f", IRON = "#565264";
const potHat = (p, H, cx, hc, u) => { const by = hc - 0.34 * H.b, X = (k) => cx + k * H.a, Y = (k) => by - k * H.b;
  p.stroke([...curve([X(-1.12), Y(0.1)], [X(-1.6), Y(-0.75)], [X(-0.9), Y(-1.1)], 10)], 5 * u); // handle hanging down
  const c = [[X(-1.12), Y(0)], ...curve([X(-1.18), Y(0.4)], [X(-1.1), Y(1.38)], [X(0), Y(1.42)], 12), ...curve([X(0), Y(1.42)], [X(1.1), Y(1.38)], [X(1.18), Y(0.4)], 12), [X(1.12), Y(0)]];
  p.shadedFill(c, IRON, "#36323f", rad(-120), H.a, 0.4); p.poly(c, null, 5 * u); for (const k of [-0.6, 0.6]) p.band([[X(k), Y(1.3)], [X(k * 1.15), Y(1.6)]], IRON, 11 * u, 3 * u, "round");
  p.band([[X(-1.22), Y(0.02)], [X(1.22), Y(0.02)]], "#77738a", 14 * u, 3.6 * u, "round"); p.stroke(curve([X(-0.85), Y(0.45)], [X(-0.85), Y(1.0)], [X(-0.45), Y(1.18)], 8), 5 * u, "#a7a3ba"); 
  for (const [k, l] of [[-0.75, 22], [-0.3, 13], [0.35, 26], [0.8, 15]]) p.band([[X(k), Y(0)], [X(k), Y(0) + l * u]], SOUP, 8 * u, 2.4 * u, "round"); };
const drip = (p, x0, x1, y, u, seed) => { const n = 6, pts = [[x0, y - 12 * u]]; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, d = (i % 2 ? 22 : 5) * u * (0.6 + 0.7 * rnd(seed, i)); pts.push([x, y + d]); } pts.push([x1, y - 12 * u]); const c = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let k = 0; k < 6; k++) { const t = k / 6, e = (1 - Math.cos(Math.PI * t)) / 2; c.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * e]); } } c.push(pts[pts.length - 1]); p.poly(c, SOUP, 3 * u); };

export const bbText = (p, txt, x, y, size, fill, { font = "Archivo Black", rot = 0, stroke = 0, strokeCol = INK, align = "center", maxW } = {}) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rad(rot)); g.font = `900 ${size}px "${font}", "Arial Black", "DejaVu Sans", Arial, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (maxW) { const w = g.measureText(txt).width; if (w > maxW) g.scale(maxW / w, 1); }
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = strokeCol; g.strokeText(txt, 0, 0); }
  g.fillStyle = fill; g.fillText(txt, 0, 0); g.restore();
};

/** front view person. opts: expr blink look up facing L R tilt headTilt bob step hatLift board wv */
export const person = (p, key, opts = {}) => {
  const O = PEOPLE[key];
  const { expr = "neutral", blink = 0, look = 0, up = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, step = 0, hatLift = 0, board = null, soup = 0, itemL = null, itemR = null, scope = 0, slam = 0 } = opts; const hat = opts.hat || O.hat;
  const light = rad(-120), thick = thickAngle(light), skin = O.skin, lid = lidOf(blink);
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 5 * u, cx = 300, sole = 975;
  const torsoBot = sole - 1.3 * HH - bob * HH, chin = torsoBot - 1.12 * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  p.rot = null;
  for (const side of [-1, 1]) { // legs: real trousers
    const ph = Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0))), lift = step ? Math.max(0, ph) * 34 : 0;
    const hx = cx + side * 15 * u, fx = cx + side * 19 * u, fy = sole - 7 * u - lift;
    p.poly(blobPts(fx + side * 5 * u, fy + 2 * u, { a: 13 * u, b: 6 * u, nTop: 2, nBot: 3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 }), "#3a2420", 2.4 * u);
    p.band([[hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2 - lift * 0.3], [fx, fy - 4 * u]], O.pants, 17 * u, 2.4 * u);
  }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: 0.38 * W * (O.stout ? 1.18 : 1), b: 0.5 * (torsoBot + 0.2 * HH - (chin - 0.22 * HH)), nTop: 2.2, nBot: 3.2, egg: O.stout ? 0.16 : 0.1, asym: 0.03 * facing, rot: 0, noise: 0.004, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot + 0.2 * HH - T.b, tp = blobPts(tcx, tcy, T);
  const arm = (side, pose) => {
    const s = [tcx + side * 0.84 * T.a, chin + 0.17 * HH], X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "point": return { pts: [s, [X(20), s[1] + 0.06 * HH], [X(46), s[1] - 0.12 * HH]], finger: true };
      case "up": return { pts: [s, [X(18), s[1] - 0.18 * HH], [X(20), s[1] - 0.62 * HH]] };
      case "fingerup": return { pts: [s, [X(20), s[1] + 0.02 * HH], [X(20), s[1] - 0.46 * HH]], finger: [0, -1] };
      case "wave": return { pts: [s, [X(18), s[1] - 0.12 * HH], [X(24 + 9 * Math.sin(opts.wv || 0)), s[1] - 0.55 * HH]] };
      case "slam": return { pts: [s, [X(20), s[1] + (0.05 + 0.2 * slam) * HH], [X(16 - 6 * slam), s[1] + (-0.6 + 1.1 * slam) * HH]], front: true };
      case "scope": return { pts: [s, [X(24), s[1] + 0.2 * HH], [cx + side * 46 * u, hc + 0.12 * H.b]], late: true };
      case "ladle": return { pts: [s, [X(16), s[1] + 0.3 * HH], [X(12), s[1] + (0.05 - 0.05 * (opts.lift || 0)) * HH]], front: true };
      case "pole": return { pts: [s, [X(20), s[1] + 0.2 * HH], [X(26), s[1] - 0.08 * HH]], front: true };
      case "hip": return { pts: [s, [X(20), s[1] + 0.3 * HH], [tcx + side * T.a * 0.92, torsoBot - 0.1 * HH]] };
      case "brim": return { pts: [s, [X(28), s[1] - 0.02 * HH], [cx + side * 1.22 * H.a, hc - 0.44 * H.b - hatLift]], late: true };
      case "watch": return { pts: [s, [X(6), s[1] + 0.42 * HH], [tcx + side * 0.1 * T.a, s[1] + 0.3 * HH]], front: true, watch: true };
      case "tap": return { pts: [s, [X(6), s[1] + 0.45 * HH], [tcx - side * 0.02 * T.a, s[1] + 0.2 * HH]], front: true };
      case "board": return { pts: [s, [X(9), s[1] + 0.32 * HH], [tcx + side * 0.72 * W, s[1] + 0.42 * HH]], late: true };
      case "bars": return { pts: [s, [X(16), s[1] + 0.22 * HH], [X(2), s[1] - 0.02 * HH]], front: true };
      case "give": return { pts: [s, [X(10), s[1] + 0.32 * HH], [X(40), s[1] + 0.22 * HH]], palm: true };
      case "palm": return { pts: [s, [X(14), s[1] + 0.34 * HH], [X(34), s[1] + 0.12 * HH]], palm: true, front: true };
      case "grab": return { pts: [s, [X(20), s[1] + 0.1 * HH], [X(52), s[1] + 0.1 * HH]], front: true };
      case "cheek": return { pts: [s, [X(18), s[1] + 0.08 * HH], [cx + side * (H.a + 3 * u), hc + 0.3 * H.b]], late: true };
      case "chin": return { pts: [s, [X(14), s[1] + 0.3 * HH], [cx + side * 9 * u, chin + 0.02 * HH]], late: true };
      case "write": return { pts: [s, [X(8), s[1] + 0.42 * HH], [tcx + side * (12 + 4 * Math.sin(opts.wv || 0)) * u, s[1] + 0.42 * HH]], front: true, pen: true };
      case "whistle": return { pts: [s, [X(16), s[1] + 0.2 * HH], [cx + side * 9 * u, hc + 0.5 * H.b]], late: true };
      default: return { pts: [s, [X(6), s[1] + 0.46 * HH], [X(4), chin + 1.0 * HH]] };
    }
  };
  const arms = [arm(-1, L), arm(1, R)]; arms[0].item = itemL; arms[1].item = itemR; arms[0].side = -1; arms[1].side = 1;
  const drawArm = (a) => {
    const c = curve(a.pts[0], a.pts[1], a.pts[2]);
    p.band(c, mul(O.jacket, [0.9, 0.9, 0.92]), 12.5 * u, 2.4 * u, "round");
    const [hx, hy] = a.pts[2], q0 = c[c.length - 2], l = Math.hypot(hx - q0[0], hy - q0[1]) || 1, d = Array.isArray(a.finger) ? a.finger : [(hx - q0[0]) / l, (hy - q0[1]) / l];
    p.band([[hx - d[0] * 3 * u, hy - d[1] * 3 * u], [hx, hy]], O.shirt, 11 * u, 2 * u);
    if (a.finger) p.band([[hx, hy], [hx + d[0] * 19 * u, hy + d[1] * 19 * u]], skin, 4.6 * u, 1.8 * u, "round");
    if (a.palm) { p.ell(hx + d[0] * 8 * u, hy - 1 * u, 12 * u, 5.5 * u, skin, 2.2 * u); return; }
    if (a.item === "ladle") { p.band([[hx + a.side * 2 * u, hy + 22 * u], [hx + a.side * 10 * u, hy - 52 * u]], "#9a6238", 5 * u, 2 * u, "round"); p.ell(hx + a.side * 11 * u, hy - 58 * u, 13 * u, 9 * u, "#9a6238", 2.6 * u); p.ell(hx + a.side * 11 * u, hy - 60 * u, 9 * u, 5 * u, SOUP, 1.4 * u); }
    if (a.item === "fuse") { p.band([[hx - a.side * 14 * u, hy + 4 * u], [hx + a.side * 38 * u, hy + 12 * u]], "#7a4a2a", 4.4 * u, 2 * u, "round"); p.ell(hx + a.side * 38 * u, hy + 10 * u, 7 * u, 9 * u, "#ffb13a", 2 * u); p.ell(hx + a.side * 38 * u, hy + 12 * u, 3.5 * u, 5 * u, "#fff2a8", 0); }
    p.ell(hx + d[0] * 4 * u, hy + d[1] * 4 * u, 7.6 * u, 7.6 * u, skin, 2.2 * u);
    if (a.watch) { const wx = hx - d[0] * 9 * u, wy = hy - d[1] * 9 * u; p.ell(wx, wy, 8.5 * u, 8.5 * u, "#f3cf5a", 2 * u); p.ell(wx, wy, 5.6 * u, 5.6 * u, "#ffffff", 1 * u); p.stroke([[wx, wy - 4 * u], [wx, wy], [wx + 3 * u, wy + 1 * u]], 1.4 * u); }
    if (a.pen) p.band([[hx - 4 * u, hy + 10 * u], [hx + 8 * u, hy - 12 * u]], MUST, 3 * u, 1.2 * u);
  };
  for (const a of arms) if (!a.front && !a.late) drawArm(a);
  // jacket
  p.gradFill(tp, O.jacket, mul(O.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    const vy = chin + 0.62 * HH, vw = 0.44 * T.a;
    p.poly([[tcx - vw, chin - 0.2 * HH], [tcx + vw, chin - 0.2 * HH], [tcx + vw * 0.75, chin + 0.15 * HH], [tcx, vy], [tcx - vw * 0.75, chin + 0.15 * HH]], O.vest || O.shirt, 2.2 * u);
    if (O.vest) p.poly([[tcx - vw * 0.7, chin - 0.2 * HH], [tcx + vw * 0.7, chin - 0.2 * HH], [tcx, chin + 0.26 * HH]], O.shirt, 1.6 * u);
    if (O.tie) p.poly([[tcx - 4 * u, chin + 0.02 * HH], [tcx + 4 * u, chin + 0.02 * HH], [tcx + 6.5 * u, chin + 0.42 * HH], [tcx, chin + 0.54 * HH], [tcx - 6.5 * u, chin + 0.42 * HH]], O.tie, 1.6 * u);
    for (const s of [-1, 1]) p.poly([[tcx + s * vw * 0.8, chin - 0.2 * HH], [tcx + s * vw * 1.45, chin + 0.12 * HH], [tcx + s * vw * 1.2, chin + 0.24 * HH], [tcx + s * vw * 1.35, chin + 0.28 * HH], [tcx, vy + 0.02 * HH], [tcx + s * vw * 0.7, chin + 0.12 * HH]], mul(O.jacket, [1.12, 1.12, 1.12]), 1.8 * u);
    p.stroke([[tcx, vy], [tcx + 1 * u, torsoBot + 0.3 * HH]], 2 * u);
    for (const k of [0.1, 0.3]) p.ell(tcx + 5 * u, vy + k * HH, 2.6 * u, 2.6 * u, O.buttons || "#2a1a18", 0.8 * u);
    if (O.belt) p.band([[tcx - 1.4 * T.a, torsoBot - 0.05 * HH], [tcx + 1.4 * T.a, torsoBot - 0.05 * HH]], O.belt, 9 * u, 1.8 * u);
    if (O.stripes) { for (let k = 0; k < 7; k++) p.band([[tcx - 1.4 * T.a, chin + (0.02 + k * 0.17) * HH], [tcx + 1.4 * T.a, chin + (0.02 + k * 0.17) * HH]], O.stripes, 7 * u, 0); }
    if (O.apron) { p.poly(rrect(tcx - 0.62 * T.a, chin + 0.24 * HH, tcx + 0.62 * T.a, torsoBot + 0.4 * HH, 8 * u), O.apron, 2.4 * u); p.ell(tcx + 0.25 * T.a, chin + 0.72 * HH, 8 * u, 6 * u, SOUP, 0); }
    if (O.sash) p.band([[tcx - 1.1 * T.a, chin - 0.05 * HH], [tcx + 1.1 * T.a, torsoBot]], O.sash, 13 * u, 2.4 * u);
    if (O.sashw) p.band([[tcx - 1.4 * T.a, torsoBot - 0.08 * HH], [tcx + 1.4 * T.a, torsoBot - 0.08 * HH]], O.sashw, 14 * u, 2.4 * u);
    if (soup) { drip(p, tcx - 1.1 * T.a, tcx + 0.3 * T.a, chin + 0.2 * HH, u, seed); p.ell(tcx + 0.5 * T.a, chin + 0.62 * HH, 12 * u, 9 * u, SOUP, 2 * u); p.ell(tcx - 0.3 * T.a, chin + 0.85 * HH, 7 * u, 6 * u, SOUP, 2 * u); }
    if (O.flower) { p.ell(tcx + 0.55 * T.a, chin + 0.3 * HH, 5 * u, 5 * u, O.flower, 1.6 * u); p.dot(tcx + 0.55 * T.a, chin + 0.3 * HH, 1.6 * u, "#ffd84a"); }
  });
  p.inkRing(tp, ow, thick);
  for (const a of arms) if (a.front) drawArm(a);
  // head
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]), Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (O.scarf) p.poly(blobPts(cx, chin + 1 * u, { a: 0.62 * H.a, b: 11 * u, nTop: 2.4, nBot: 2.4, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 4 }), O.scarf, 3 * u);
  const hp = blobPts(cx, hc, H);
  for (const s of [-1, 1]) p.ell(cx + s * 0.99 * H.a, hc + 4 * u, 8 * u, 11 * u, skin, 3.4 * u); // ears
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.clip(hp, () => { for (const s of [-1, 1]) p.ell(cx + s * 33 * u + 6 * u * facing, hc + 15 * u, 9 * u, 6 * u, "rgba(235,110,90,.28)", 0); }); // rosy cheeks
  if (O.wig) wigSides(p, O, H, cx, hc, u);
  p.inkRing(hp, ow, thick);
  if (O.hair && O.hat !== "hair" && hatLift > 4) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
  const fy = hc + 5 * u - up * 13 * u;
  faceFront(p, cx, fy, W, expr, facing, look, lid, false, skin, O.moustache, !!O.stout);
  p.ell(cx + 8 * u * facing + look * 2 * u, fy + 8 * u, 6.5 * u, 5 * u, mul(skin, [0.95, 0.84, 0.8]), 2.4 * u); // round nose (Bi Bak look)
  if (hatLift) p.rot = [(p.rot ? p.rot[0] : 0) + rad(hatLift * 0.22), cx, chin, (p.rot ? p.rot[3] : 0) + hatLift * 0.4, (p.rot ? p.rot[4] : 0) - hatLift];
  if (hat === "pot") potHat(p, H, cx, hc, u);
  else if (hat === "tricorn") tricorn(p, O, H, cx, hc, u);
  else if (hat === "crown") { wigTop(p, O, H, cx, hc, u); crownHat(p, O, H, cx, hc, u); }
  else if (hat === "chef") chefHat(p, O, H, cx, hc, u, light);
  else if (hat === "knit") knit(p, O, H, cx, hc, u, light);
  else if (O.hat === "fedora") fedora(p, O, H, cx, hc, u, light);
  else if (O.hat === "polis") polisCap(p, O, H, cx, hc, u, light);
  else if (O.hat === "cap") hatOn(p, { hat: "cap", cap: O.hatCol, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hat === "hair") hatOn(p, { hat: "hair", hair: O.hair, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
  if (soup && hat !== "pot") { const y = hc - (hat === "tricorn" ? 1.0 : hat === "chef" ? 1.75 : 1.15) * H.b; drip(p, cx - 0.72 * H.a, cx + 0.72 * H.a, y, u, seed + 2); p.ell(cx + 0.3 * H.a, y - 12 * u, 9 * u, 6 * u, "#f07a2a", 2.4 * u); p.ell(cx - 0.3 * H.a, y - 12 * u, 7 * u, 7 * u, "#8fbf4a", 2.4 * u); p.band([[cx + H.a * 0.8, hc - 4 * u], [cx + H.a * 0.8, hc + 16 * u]], SOUP, 8 * u, 2.4 * u, "round"); }
  if (scope) { const s = facing || 1, x = cx + 7 * u * s + s * 13 * u, y = fy; p.band([[x, y], [x + s * 34 * u, y - 5 * u]], MUST, 15 * u, 3 * u); p.band([[x + s * 34 * u, y - 5 * u], [x + s * 72 * u, y - 11 * u]], "#9a6238", 20 * u, 3 * u); p.band([[x + s * 68 * u, y - 10.4 * u], [x + s * 78 * u, y - 12 * u]], MUST, 24 * u, 3 * u); }
  if (O.shades) { for (const s of [-1, 1]) { const x = cx + 7 * u * facing + s * 15 * u, y = hc + 4 * u - (opts.shadesUp || 0) * 22 * u; p.ell(x, y, 15 * u, 12 * u, MUST, 2.2 * u); p.ell(x, y, 11.5 * u, 8.8 * u, "#1b1a24", 1.2 * u); p.stroke([[x - 6 * u, y - 4 * u], [x - 1 * u, y - 7 * u]], 2.2 * u, "#ffffffaa"); } }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  if (board) { for (const a of arms) if (a.late) drawArm(a);
    const y0 = chin + 0.26 * HH, y1 = chin + 0.98 * HH, b = rrect(tcx - 0.76 * W, y0, tcx + 0.76 * W, y1, 7 * u);
    p.poly(b, CREAM, 5 * u); p.poly(rrect(tcx - 0.71 * W, y0 + 5 * u, tcx + 0.71 * W, y1 - 5 * u, 4 * u), null, 1.8 * u);
    bbText(p, board, tcx, (y0 + y1) / 2 + 3, 84, RED, { maxW: 1.16 * W });
    for (const s of [-1, 1]) p.ell(tcx + s * 0.75 * W, chin + 0.62 * HH, 8 * u, 8.5 * u, skin, 2.2 * u);
  }
  if (!board) for (const a of arms) if (a.late) drawArm(a);
  p.rot = null;
};

/** Bi Bak: the curious seagull with the magnifier. opts: expr(normal|wow|flat|happy) look blink tilt flap glass */
export const gull = (p, { expr = "normal", look = 0, blink = 0, tilt = 0, glass = 0, flap = null, bob = 0, carrot = 0, soup = 0 } = {}) => {
  const W_ = "#fffdf6", G = "#9fb4bd", OR = "#f0922b", y = 640 - bob * 30, thick = thickAngle(rad(-120));
  p.rot = null;
  if (flap === null) for (const s of [-1, 1]) { p.band([[300 + s * 45, y + 190], [300 + s * 48, 950]], OR, 13, 6); p.band([[300 + s * 20, 962], [300 + s * 48, 950], [300 + s * 82, 962]], OR, 12, 6, "round"); }
  else for (const s of [-1, 1]) { const a = flap * 170; p.poly([[300 + s * 90, y + 20], [300 + s * 200, y - 40 - a], [300 + s * 292, y + 10 - a * 0.8], [300 + s * 210, y + 60 - a * 0.3], [300 + s * 110, y + 120]], G, 12); p.poly([[300 + s * 252, y - 14 - a * 0.88], [300 + s * 292, y + 10 - a * 0.8], [300 + s * 240, y + 40 - a * 0.5]], INK, 6); }
  p.rot = tilt ? [rad(tilt), 300, 900] : null;
  const body = blobPts(300, y + 70, { a: 150, b: 160, nTop: 2, nBot: 2.3, egg: 0.16, asym: 0, rot: 0, noise: 0.005, seed: 5 });
  p.poly([[180, y + 150], [90, y + 225], [215, y + 215]], INK, 8); // tail
  p.shadedFill(body, W_, "#d9e2e2", rad(-120), 160); p.inkRing(body, 13, thick);
  if (flap === null) for (const s of [-1, 1]) { if (s > 0 && glass > 0.05) continue; p.poly([[300 + s * 118, y + 20], [300 + s * 168, y + 90], [300 + s * 138, y + 190], [300 + s * 92, y + 120]], G, 11); }
  // turquoise scarf
  p.band([[180, y - 22], [300, y + 8], [420, y - 22]], TURQ, 40, 9, "round"); p.poly([[218, y + 4], [268, y + 14], [250, y + 108], [196, y + 92]], TURQ, 9); p.stroke([[212, y + 62], [256, y + 72]], 11, MUST);
  const hd = blobPts(300, y - 130, { a: 142, b: 128, nTop: 2, nBot: 2.2, egg: 0.02, asym: 0, rot: 0, noise: 0.005, seed: 8 });
  p.shadedFill(hd, W_, "#d9e2e2", rad(-120), 142); p.inkRing(hd, 13, thick);
  p.stroke([[285, y - 256], [276, y - 292]], 9); p.stroke([[304, y - 257], [312, y - 298]], 9);
  if (soup) drip(p, 190, 410, y - 215, 2.3, 4);
  if (carrot) { p.ell(300, y - 262, 62, 26, "#f07a2a", 9); p.ell(300, y - 268, 34, 12, "#ffb066", 4); }
  const big = expr === "wow" ? 1.22 : 1;
  for (const s of [-1, 1]) {
    const ex = 300 + s * 56, ey = y - 150;
    if (expr === "happy") { p.arc(ex, ey + 12, 34, 26, 200, 340, 12); continue; }
    if (blink >= 1) { p.stroke([[ex - 34, ey], [ex + 34, ey]], 11); continue; }
    p.ell(ex, ey, 44 * big, 48 * big, "#ffffff", 9); p.dot(ex + look * 17, ey + 4, expr === "wow" ? 13 : 20); p.dot(ex + look * 17 - 6, ey - 4, 5, "#ffffff");
    if (expr === "flat" || blink > 0) { p.clip(ellPts(ex, ey, 44, 48), () => p.poly([[ex - 60, ey - 60], [ex + 60, ey - 60], [ex + 60, ey - 6], [ex - 60, ey - 6]], "#e3ebea", 8)); }
  }
  if (expr === "wow") { p.poly([[262, y - 100], [338, y - 100], [300, y - 74]], OR, 9); p.poly([[272, y - 66], [328, y - 66], [300, y - 30]], OR, 9); p.ell(300, y - 70, 24, 10, "#6a1f2a", 0); }
  else { p.poly([[256, y - 100], [344, y - 100], [304, y - 40]], OR, 9); p.stroke([[270, y - 82], [330, y - 82]], 5); }
  if (glass > 0.05) { // magnifier held in the right wing
    const gx = 455 - 95 * glass, gy = y + 60 - 205 * glass;
    p.band([[gx + 40, gy + 62], [gx + 78, gy + 150]], "#7a4a2a", 20, 7, "round");
    p.ell(gx, gy, 78, 78, "rgba(190,240,240,.35)", 0);
    if (glass > 0.8 && expr !== "happy") { p.ell(gx, gy, 64, 68, "#ffffff", 9); p.dot(gx + look * 20, gy + 6, 32); p.dot(gx + look * 20 - 10, gy - 8, 9, "#ffffff"); }
    p.poly(ellPts(gx, gy, 78, 78), null, 34); p.g.lineWidth = 18; p.path(ellPts(gx, gy, 78, 78), true); p.g.strokeStyle = MUST; p.g.stroke();
    p.poly([[405, y + 30], [gx + 96, gy + 128], [gx + 62, gy + 170], [398, y + 130]], G, 11);
  }
  p.rot = null;
};

/** red rubber stamp */
export const fxStamp = (p, txt = "SATILDI") => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(rad(-14));
  for (const [w, c] of [[34, CREAM], [16, RED]]) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = "round"; g.strokeRect(-262, -88, 524, 176); }
  g.fillStyle = "rgba(247,236,208,.94)"; g.fillRect(-256, -82, 512, 164);
  g.lineWidth = 5; g.strokeStyle = RED; g.strokeRect(-240, -68, 480, 136);
  g.restore(); bbText(p, txt, 300, 506, 120, RED, { rot: -14, maxW: 450 });
};
export const fxCoin = (p, sq = 1) => { p.ell(300, 500, 150 * Math.max(0.12, Math.abs(sq)), 150, "#f2c13c", 24); if (Math.abs(sq) > 0.35) { p.ell(300, 500, 108 * Math.abs(sq), 108, "#ffd968", 8); bbText(p, "₺", 300, 508, 130 * Math.abs(sq), "#a8761a", { font: "Arial" }); } };
export const fxBill = (p, w = 0) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push([60 + i * 48, 400 + 26 * Math.sin(i * 0.7 + w)]); const b = [...pts, ...pts.map(([x, y]) => [x, y + 210]).reverse()]; p.poly(b, "#8ec9a0", 16); p.ell(300, 505 + 26 * Math.sin(3.5 + w), 62, 66, "#d8f0d8", 8); };
export const fxKey = (p) => {
  p.band([[300, 420], [300, 850]], "#f0b732", 46, 14); p.band([[300, 720], [400, 720]], "#f0b732", 40, 14); p.band([[300, 825], [430, 825]], "#f0b732", 44, 14); p.band([[300, 700], [300, 840]], "#f0b732", 46, 0);
  p.poly(ellPts(300, 270, 130, 130), "#f0b732", 16); p.poly(ellPts(300, 270, 62, 62), null, 16); p.g.globalCompositeOperation = "destination-out"; p.ell(300, 270, 54, 54, "#000", 0); p.g.globalCompositeOperation = "source-over";
  p.stroke(ellPts(300, 270, 96, 96, 200, 262, 0, 12), 14, "#fff2b8");
};
export const fxSpark = (p, t) => { for (const [x, y, s, d] of [[150, 330, 1, 0], [450, 270, 1.3, 0.3], [480, 560, 0.8, 0.6], [110, 600, 0.9, 0.8]]) { const k = Math.abs(Math.sin((t + d) * Math.PI)), r = 74 * s * k, pts = []; for (let i = 0; i < 8; i++) { const a = rad(i * 45 - 90), q = i % 2 ? r * 0.26 : r; pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } if (r > 6) p.poly(pts, "#ffe27a", 9); } };
export const fxLines = (p, col = "#fff6dc") => { for (let i = 0; i < 9; i++) { const a = rad(-160 + i * 17.5); p.band([[300 + 190 * Math.cos(a), 560 + 190 * Math.sin(a)], [300 + 280 * Math.cos(a), 560 + 280 * Math.sin(a)]], col, 16, 6, "round"); } };
export const fxBulb = (p) => { p.poly(blobPts(300, 420, { a: 120, b: 135, nTop: 2, nBot: 1.8, egg: -0.15, asym: 0, rot: 0, noise: 0, seed: 2 }), "#ffe05a", 18); p.poly(rrect(250, 545, 350, 625, 12), "#b9c2c9", 14); p.stroke([[262, 440], [285, 400], [315, 440], [338, 400]], 9); for (let i = 0; i < 7; i++) { const a = rad(-180 + i * 30); p.stroke([[300 + 170 * Math.cos(a), 410 + 170 * Math.sin(a)], [300 + 225 * Math.cos(a), 410 + 225 * Math.sin(a)]], 16, "#ffcf3a"); } };
export const fxPuffBB = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t * t); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 80 + 150 * t; p.ell(300 + Math.cos(a) * r, 760 + Math.sin(a) * r * 0.45, 70 + 40 * t, 58 + 30 * t, CREAM, 10); } g.restore(); };

// ---- soup, smoke and comic effects ----
export const fxSoup = (p, t) => { // crown splash, t 0..1
  const n = 11, pts = []; for (let i = 0; i <= n * 6; i++) { const a = Math.PI * (1 + i / (n * 6)), k = i / 6, sp = Math.pow(Math.abs(Math.cos(Math.PI * k)), 1.6), r = (70 + 60 * t) + sp * (60 + 190 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5)) * (0.7 + 0.5 * rnd(3, Math.round(k))); pts.push([300 + Math.cos(a) * r * 0.95, 640 + Math.sin(a) * r * 1.35]); }
  pts.push([400, 690], [300, 712], [200, 690]); p.poly(pts, SOUP, 12);
  p.clip(pts, () => p.ell(270, 560, 90, 130, SOUPL, 0));
  for (let i = 0; i < 12; i++) { const a = rad(-165 + i * 13.6), r = 180 + 200 * t + 50 * rnd(5, i), s = 12 + 14 * rnd(6, i); p.ell(300 + Math.cos(a) * r * 0.72, 600 + Math.sin(a) * r * 1.25, s, s * 1.2, i % 4 === 0 ? SOUPL : SOUP, 7); }
};
export const fxGlob = (p, v = 0) => { const b = blobPts(300, 500, { a: 190 + 20 * Math.sin(v), b: 120 - 16 * Math.sin(v), nTop: 2, nBot: 2.2, egg: 0.05, asym: 0.1, rot: 0.15 * Math.sin(v * 0.7), noise: 0.05, seed: 6 }); p.poly(b, SOUP, 14); p.clip(b, () => p.ell(250, 440, 90, 34, SOUPL, 0)); };
export const fxVeg = (p, k) => {
  if (k === 0) { p.poly([[255, 390], [345, 390], [318, 640], [300, 690], [282, 640]], "#f07a2a", 16); for (const s of [-1, 0, 1]) p.band([[300, 392], [300 + s * 48, 300 - (s ? 0 : 26)]], "#5f9a3a", 24, 9, "round"); for (const y of [450, 510, 570]) p.stroke([[272, y], [306, y + 6]], 8); }
  else if (k === 1) { p.poly(blobPts(300, 500, { a: 130, b: 100, nTop: 2, nBot: 2.2, egg: 0.1, asym: 0.1, rot: 0.3, noise: 0.03, seed: 3 }), "#dcb56a", 16); for (const [x, y] of [[250, 470], [330, 520], [300, 450]]) p.dot(x, y, 9, "#8a6430"); }
  else if (k === 2) { p.poly(blobPts(300, 510, { a: 115, b: 115, nTop: 1.6, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0, seed: 2 }), "#b4568a", 16); for (const s of [-1, 0, 1]) p.arc(300, 520, 40 + 46 * Math.abs(s), 100, s < 0 ? 100 : 280, s < 0 ? 260 : 440, 6, "#7b2f5c"); p.band([[300, 400], [306, 345]], "#e6d3a0", 22, 9, "round"); }
  else { for (const [x, y] of [[230, 480], [330, 440], [310, 560]]) p.ell(x, y, 50, 50, "#8fbf4a", 14); }
};
export const fxTrail = (p, v = 0) => { for (let i = 0; i < 6; i++) { const y = 400 + i * 40, a = 60 + 70 * rnd(v, i); p.poly([[a * 0.4 + 20, y - 7], [330 + 200 * rnd(v, i + 9), y - 2], [330 + 200 * rnd(v, i + 9), y + 2], [a * 0.4 + 20, y + 7]], "#fffaf0", 5); } };
export const fxBoom = (p, t) => { const mk = (r, k, c, o) => { const pts = []; for (let i = 0; i < 24; i++) { const a = rad(i * 15), q = r * (i % 2 ? k : 1) * (0.82 + 0.3 * rnd(9, i)); pts.push([300 + Math.cos(a) * q, 500 + Math.sin(a) * q]); } p.poly(pts, c, o); }; const s = 0.55 + 0.45 * t; mk(285 * s, 0.6, "#f08a2c", 14); mk(210 * s, 0.6, "#ffd34a", 0); mk(120 * s, 0.6, "#fffbe0", 0); };
export const fxWord = (p, txt, col = "#ffd34a", size = 190) => bbText(p, txt, 300, 500, size, col, { rot: -9, stroke: 34, maxW: 500 });
export const fxFog = (p, v = 0) => { const g = p.g; for (const [x, y, r] of [[150, 540, 120], [300, 480, 170], [450, 540, 125], [230, 590, 130], [390, 600, 120]]) { const gr = g.createRadialGradient(x, y + 6 * Math.sin(v), 0, x, y, r); gr.addColorStop(0, "rgba(244,246,238,.95)"); gr.addColorStop(0.6, "rgba(240,244,238,.7)"); gr.addColorStop(1, "rgba(240,244,238,0)"); g.fillStyle = gr; g.fillRect(0, 200, 600, 700); } };
export const fxFlag = (p, v = 0) => { p.band([[300, 960], [300, 90]], "#9a6238", 20, 8, "round"); const t = [], b = []; for (let i = 0; i <= 12; i++) { const x = 304 + i * 23, y = 26 * Math.sin(v - i * 0.55) * (i / 12); t.push([x, 110 + y]); b.push([x, 380 + y * 1.1]); } p.poly([...t, ...b.reverse()], "#fffdf6", 13); p.stroke([[330, 170], [420, 178]], 5, "#c9d2d4"); };
export const fxSteam = (p, t) => { const g = p.g; g.save(); g.globalAlpha = 0.8 * Math.sin(Math.PI * t); const pts = []; for (let i = 0; i <= 14; i++) pts.push([300 + 34 * Math.sin(i * 0.6 + t * 6), 700 - i * 30]); p.band(pts, "#fffaf0", 34, 0, "round"); g.restore(); };
