// Drawing library + Bi Bak cast (from tencere/web/toonbase.js + cast.js), extended for the flat 2D series.
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
                                   
const SH_SKIN     = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH     = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT     = [0.62, 0.62, 0.7];

                                              
                      
                                                                                                                             
                                                                                                                                
                
  
                           

const rad = (d        ) => (d * Math.PI) / 180;
const clamp = (x        , a        , b        ) => Math.max(a, Math.min(b, x));
export const mul = (c        , m    ) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v        , k        ) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c        , k        ) => mul(c, [k, k, k]);
export const mix = (a        , b        , t        ) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s        ) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
export const rnd = (seed        , k        ) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts      , a        , cx        , cy        )       =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q    , a        , c    )     => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a    , b    , t        )     => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a    , k    , b    , n = 10)       => {
  const c     = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out       = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN         = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER         = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID         = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT         = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra                  = {})         => {
  const o         = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0)         => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o         = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g                          ;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot                  = null;
  constructor(g                          ) { this.g = g; }
  P(x        , y        )     {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts      , close         ) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts      , fill               , ol         ) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx        , cy        , rx        , ry        , fill               , ol         , a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts      , fill        , w        , ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts      , w        , fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx        , cy        , rx        , ry        , a0        , a1        , w        , fill = INK) {
    const pts       = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx        , cy        , r        , fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts      , fn            ) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts      , base        , shadow        , light        , R        , shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts      , base        , shadow        , light        , flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts      , w0        , thick        , k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out       = [], inn       = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r      ) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts      , fill        , w        , rim        , cap                = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx        , cy        , rx        , ry        , a0 = 0, a1 = 360, rot = 0, n = 48)       => {
  const r = rad(rot), pts       = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0        , y0        , x1        , y1        , r        , n = 8)       => {
  const pts       = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p     , a    , b    , wa        , wb        , col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
                                                                                                                                             

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx        , cy        , B      , n = 72)       => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts       = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed        , a = 118, facing = 0)       => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light        ) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
                                                                                                                                
                                                 
                                                                                                               
                                                                                                                            
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
export const FACE                                                                             = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
const halfLid = (k      )       => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k      , lid        )       =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b                              ) => (b === true ? 1 : Number(b) || 0);

const eye = (p     , kind      , x        , ey        , u        , side        , look        , skin        ) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s       = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p     , mx        , y        , rx        , ry        , u        , tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p     , kind        , mx        , my        , u        , k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "yawn": p.ell(mx, my + 5 * u, 15 * u, 19 * u, MOUTH, 3.2 * u); p.ell(mx, my + 15 * u, 9 * u, 7 * u, TONGUE, 0); p.ell(mx, my - 9 * u, 9 * u, 3.4 * u, WHITE, 0); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s       = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p     , cx        , cy        , W        , expr      , facing        , look        , lid        , brim         ,
  skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p     , hx        , hy        , W        , expr      , lid        , brim         , skin        , moustache         , stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p     , o        , H      , cx        , hc        , light        , thick        , ow        , side         ) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p     , o        , hp      , H      , cx        , hc        , light        , seed        , facing        , side         ) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts      ) => rotPts(pts, a, cx, hc);
  const sag = (yb        , wb        )       => {
    const base       = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x        , y        ) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]      );
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap  : o.hair ;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
                                
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
                                                                    

const BUILD                                                                        = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

                         
                                                                                                                                            
                                                               
                                                                                      
                                                     
  

const footStroke = (p     , a    , b    , w        , col        ) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p     , o        , opts           ) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h     = [300 + side * 15 * u, hipY], k     = [300 + side * 36 * u, hipY + 0.2 * HH], f     = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs                 = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]]         ) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k     = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T       = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side        )     => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side        , fwd        )               => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0     = [300 + 47 * u, torsoBot + 0.12 * HH], R1     = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
                                                   
  const arms        = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a     ) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0     = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D       = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress , mul(o.dress , SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw       = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts      ) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

                        
                                                                                                                                    
                                                                                                                         
                                                 
                                                                                                     
                          
  

/** two-bone leg, knee bending forward (+x) */
const ik = (hip    , ank    , l1        , l2        )     => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p     , o        , opts          ) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H       = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
                                                        
  const legs         = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph        ) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]]         )
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]]         ) {
      const knee     = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip     = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u]      ) : ik(hip, L.ank, l1, l2);
    const hp0     = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T       = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S     = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang        )               => {
    const e     = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0     = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1     = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near              , far                     ;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN     = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg     = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt , 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p     , o        , kick        , expr      , light = DEF_LIGHT, blink         = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p     , kind        , col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p     , t        , col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p     , t        ) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts       = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p     , t        ) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p     , t        ) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts       = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p     , t        ) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p     , t        ) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p     ) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]]                                          ) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p     , seed        ) => {
  const blobs                             = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p     ) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p     ) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p     , col        ) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]]         ) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};


FACE.sly = { eye: ["slit", "lid"], brow: [2, -5], mouth: "smirk" };
FACE.wow = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "grin" };
FACE.talk = { eye: ["dot", "dot"], brow: [-3, -3], mouth: "grin" };
FACE.think = { eye: ["lid", "lid"], brow: [-4, 2], mouth: "dash" };
FACE.tired = { eye: ["slit", "slit"], brow: [-3, 3], mouth: "frown" };

FACE.shout = { eye: ["dot", "dot"], brow: [5, -8], mouth: "laugh" };
FACE.yawn = { eye: ["squeeze", "squeeze"], brow: [-6, -3], mouth: "yawn" };
FACE.cry = { eye: ["squeeze", "squeeze"], brow: [-5, 4], mouth: "wave" };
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
    if (O.shorts) { const mx = (hx + fx) / 2 + side * 2 * u, my = (hipY + fy) / 2 - lift * 0.3; p.band([[mx, my], [fx, fy - 4 * u]], skin, 11 * u, 2.4 * u); p.band([[mx + (fx - mx) * 0.45, my + (fy - my) * 0.45], [fx, fy - 4 * u]], O.socks || "#ffffff", 12.5 * u, 2.4 * u); }
  }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  if (O.dress) { const sw = (opts.sway || 0) * u; const d = [[cx - 26 * u, hipY - 10 * u], [cx + 26 * u, hipY - 10 * u], [cx + 50 * u + sw, sole - 26 * u], [cx + 18 * u + sw, sole - 20 * u], [cx - 18 * u + sw, sole - 20 * u], [cx - 50 * u + sw, sole - 26 * u]]; p.gradFill(d, O.dress, mul(O.dress, SH_CLOTH), light); p.poly(d, null, 4 * u); }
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
    if (O.tee) { p.ell(tcx, chin - 0.02 * HH, 0.52 * T.a, 0.2 * HH, O.collar || mul(O.jacket, [0.7, 0.7, 0.75]), 2 * u); if (O.number) bbText(p, O.number, tcx, chin + 0.58 * HH, 100, O.numCol || "#ffffff", {}); if (O.stripeV) for (const k of [-0.6, 0, 0.6]) p.band([[tcx + k * T.a, chin + 0.16 * HH], [tcx + k * T.a, torsoBot + 0.4 * HH]], O.stripeV, 9 * u, 0); }
    else {
    p.poly([[tcx - vw, chin - 0.2 * HH], [tcx + vw, chin - 0.2 * HH], [tcx + vw * 0.75, chin + 0.15 * HH], [tcx, vy], [tcx - vw * 0.75, chin + 0.15 * HH]], O.vest || O.shirt, 2.2 * u);
    if (O.vest) p.poly([[tcx - vw * 0.7, chin - 0.2 * HH], [tcx + vw * 0.7, chin - 0.2 * HH], [tcx, chin + 0.26 * HH]], O.shirt, 1.6 * u);
    if (O.tie) p.poly([[tcx - 4 * u, chin + 0.02 * HH], [tcx + 4 * u, chin + 0.02 * HH], [tcx + 6.5 * u, chin + 0.42 * HH], [tcx, chin + 0.54 * HH], [tcx - 6.5 * u, chin + 0.42 * HH]], O.tie, 1.6 * u);
    for (const s of [-1, 1]) p.poly([[tcx + s * vw * 0.8, chin - 0.2 * HH], [tcx + s * vw * 1.45, chin + 0.12 * HH], [tcx + s * vw * 1.2, chin + 0.24 * HH], [tcx + s * vw * 1.35, chin + 0.28 * HH], [tcx, vy + 0.02 * HH], [tcx + s * vw * 0.7, chin + 0.12 * HH]], mul(O.jacket, [1.12, 1.12, 1.12]), 1.8 * u);
    p.stroke([[tcx, vy], [tcx + 1 * u, torsoBot + 0.3 * HH]], 2 * u);
    for (const k of [0.1, 0.3]) p.ell(tcx + 5 * u, vy + k * HH, 2.6 * u, 2.6 * u, O.buttons || "#2a1a18", 0.8 * u);
    }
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
  if (O.long) p.poly(blobPts(cx, hc + 16 * u, { a: 1.22 * H.a, b: 1.2 * H.b, nTop: 2.1, nBot: 3, egg: 0.08, asym: 0, rot: 0, noise: 0.01, seed: 4 }), O.long, 4 * u);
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
  if (O.glasses) { for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, fy, 12 * u, 11 * u, "rgba(255,255,255,.22)", 3 * u); p.stroke([[cx + 7 * u * facing - 3 * u, fy], [cx + 7 * u * facing + 3 * u, fy]], 3 * u); }
  if (hatLift) p.rot = [(p.rot ? p.rot[0] : 0) + rad(hatLift * 0.22), cx, chin, (p.rot ? p.rot[3] : 0) + hatLift * 0.4, (p.rot ? p.rot[4] : 0) - hatLift];
  if (hat === "pot") potHat(p, H, cx, hc, u);
  else if (hat === "tricorn") tricorn(p, O, H, cx, hc, u);
  else if (hat === "crown") { wigTop(p, O, H, cx, hc, u); crownHat(p, O, H, cx, hc, u); }
  else if (hat === "chef") chefHat(p, O, H, cx, hc, u, light);
  else if (hat === "knit") knit(p, O, H, cx, hc, u, light);
  else if (O.hat === "fedora") fedora(p, O, H, cx, hc, u, light);
  else if (O.hat === "polis") polisCap(p, O, H, cx, hc, u, light);
  else if (hat === "tophat" || hat === "bonnet") hatOn(p, { hat, jacket: O.jacket, dress: O.dress }, hp, H, cx, hc, light, seed, facing, false);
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
