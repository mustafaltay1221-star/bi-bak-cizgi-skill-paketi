
FACE.sly = { eye: ["slit", "lid"], brow: [2, -5], mouth: "smirk" };
FACE.wow = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "grin" };
FACE.talk = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "grin" };
FACE.think = { eye: ["lid", "lid"], brow: [-4, 2], mouth: "dash" };
FACE.tired = { eye: ["slit", "slit"], brow: [-3, 3], mouth: "frown" };

// ---------------- Bi Bak cast: 1950s Istanbul (own designs) ----------------
const TURQ = "#1f9a9c", MUST = "#e3a92f", CREAM = "#f7ecd0", RED = "#c9322c";
export const PEOPLE = {
  osman: { jacket: "#178486", pants: "#24505a", shirt: CREAM, tie: MUST, hat: "fedora", hatCol: "#d79c2b", bandCol: "#5a2f22", skin: "#f5c9a0", moustache: "#2b1d18", hair: "#2b1d18", flower: RED },
  buyer: { jacket: "#a5673a", pants: "#5d4632", shirt: "#f3e6c4", hat: "cap", hatCol: "#7a4b2a", skin: "#f3c096", moustache: "#5a3b22", stout: true, vest: "#d8b36a" },
  buyer2: { jacket: "#7c5a9b", pants: "#413a55", shirt: CREAM, tie: RED, hat: "fedora", hatCol: "#574770", bandCol: "#2b2236", skin: "#ffe2c2" },
  buyer3: { jacket: "#5f8a45", pants: "#38482f", shirt: CREAM, hat: "cap", hatCol: "#40602f", skin: "#d9a273", moustache: "#241a16" },
  shillA: { jacket: "#6d7f92", pants: "#3e4856", shirt: "#ffffff", tie: "#8c3b4a", hat: "fedora", hatCol: "#4c5866", bandCol: "#222a33", skin: "#ecd0b6" },
  shillB: { jacket: "#b8513c", pants: "#46382f", shirt: CREAM, vest: "#efc46a", hat: "cap", hatCol: "#5b6b4a", skin: "#f5c9a0", moustache: "#3a2a20" },
  polis: { jacket: "#27406e", pants: "#1f2f50", shirt: "#dfe6ef", tie: "#16213a", hat: "polis", hatCol: "#27406e", skin: "#f5c9a0", moustache: "#2b211c", stout: true, buttons: "#e9c65a", belt: "#4a2d1c" },
  aktor: { jacket: "#8f2747", pants: "#2c2430", shirt: "#ffffff", hat: "hair", hair: "#241a1c", skin: "#ffdcb8", shades: true, scarf: "#ffffff" },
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

export const bbText = (p, txt, x, y, size, fill, { font = "Arial Black", rot = 0, stroke = 0, strokeCol = INK, align = "center", maxW } = {}) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rad(rot)); g.font = `900 ${size}px "${font}", "Archivo Black", "DejaVu Sans", Arial, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
  if (maxW) { const w = g.measureText(txt).width; if (w > maxW) g.scale(maxW / w, 1); }
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = strokeCol; g.strokeText(txt, 0, 0); }
  g.fillStyle = fill; g.fillText(txt, 0, 0); g.restore();
};

/** front view person. opts: expr blink look up facing L R tilt headTilt bob step hatLift board wv */
export const person = (p, key, opts = {}) => {
  const O = PEOPLE[key];
  const { expr = "neutral", blink = 0, look = 0, up = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, step = 0, hatLift = 0, board = null } = opts;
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
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    const c = curve(a.pts[0], a.pts[1], a.pts[2]);
    p.band(c, mul(O.jacket, [0.9, 0.9, 0.92]), 12.5 * u, 2.4 * u, "round");
    const [hx, hy] = a.pts[2], q0 = c[c.length - 2], l = Math.hypot(hx - q0[0], hy - q0[1]) || 1, d = Array.isArray(a.finger) ? a.finger : [(hx - q0[0]) / l, (hy - q0[1]) / l];
    p.band([[hx - d[0] * 3 * u, hy - d[1] * 3 * u], [hx, hy]], O.shirt, 11 * u, 2 * u);
    if (a.finger) p.band([[hx, hy], [hx + d[0] * 19 * u, hy + d[1] * 19 * u]], skin, 4.6 * u, 1.8 * u, "round");
    if (a.palm) { p.ell(hx + d[0] * 8 * u, hy - 1 * u, 12 * u, 5.5 * u, skin, 2.2 * u); return; }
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
  p.inkRing(hp, ow, thick);
  if (O.hair && O.hat !== "hair" && hatLift > 4) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
  const fy = hc + 5 * u - up * 13 * u;
  faceFront(p, cx, fy, W, expr, facing, look, lid, false, skin, O.moustache, !!O.stout);
  p.ell(cx + 8 * u * facing + look * 2 * u, fy + 8 * u, 6.5 * u, 5 * u, mul(skin, [0.95, 0.84, 0.8]), 2.4 * u); // round nose (Bi Bak look)
  if (hatLift) p.rot = [(p.rot ? p.rot[0] : 0) + rad(hatLift * 0.22), cx, chin, (p.rot ? p.rot[3] : 0) + hatLift * 0.4, (p.rot ? p.rot[4] : 0) - hatLift];
  if (O.hat === "fedora") fedora(p, O, H, cx, hc, u, light);
  else if (O.hat === "polis") polisCap(p, O, H, cx, hc, u, light);
  else if (O.hat === "cap") hatOn(p, { hat: "cap", cap: O.hatCol, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hat === "hair") hatOn(p, { hat: "hair", hair: O.hair, jacket: O.jacket }, hp, H, cx, hc, light, seed, facing, false);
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
export const gull = (p, { expr = "normal", look = 0, blink = 0, tilt = 0, glass = 0, flap = null, bob = 0 } = {}) => {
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
