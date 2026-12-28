// "Tencere Savaşı": 32.68 s, 980 frames, timed to voice.mp3 word starts (words.json).
import { M, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 980, DECK = 0;
export const SHOTS = [
  { id: 'hook', set: 'D', a: 0, b: 148, light: 'deck' },
  { id: 'year', set: 'R', a: 149, b: 218, light: 'day' },
  { id: 'closed', set: 'R', a: 219, b: 316, light: 'west' },
  { id: 'emperor', set: 'P', a: 317, b: 367, light: 'room' },
  { id: 'fleet', set: 'R', a: 368, b: 412, light: 'day' },
  { id: 'lone', set: 'R', a: 413, b: 496, light: 'mist' },
  { id: 'cannon', set: 'D', a: 497, b: 544, light: 'deck' },
  { id: 'flight', set: 'R', a: 545, b: 657, light: 'day' },
  { id: 'hit', set: 'D', a: 658, b: 735, light: 'deck' },
  { id: 'chaos', set: 'D', a: 736, b: 815, light: 'deck' },
  { id: 'surrender', set: 'D', a: 816, b: 876, light: 'deck' },
  { id: 'museum', set: 'M', a: 877, b: 979, light: 'museum' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const W0 = { waterDeep: '#167f8a', waterShal: '#35b0b0', glint: '#fff6dc' };
const day = { az: 62, el: 46, sky: '#d8f0ee', ground: '#a89468', hemi: 1.25, sun: '#fff0d2', sunI: 2.4, fog: '#e2efdf', fogNear: 90, fogFar: 620, skyTop: '#1c9aa6', skyHor: '#f3efd2', sat: 1.08, vig: 0.2, shadowExt: 60, ...W0 };
export const LIGHTS = {
  day, deck: { ...day, shadowExt: 9 }, west: { ...day, az: 150, el: 40, shadowExt: 26 },
  mist: { ...day, az: 150, el: 34, fog: '#dfe9e2', skyTop: '#9cc9c8', skyHor: '#eaeede', sun: '#fff0d8', shadowExt: 40, vig: 0.28, sat: 1.02 },
  room: { ...day, az: 60, el: 48, sky: '#fff2d8', ground: '#b08f62', hemi: 1.3, sun: '#fff0d0', sunI: 2.0, vig: 0.26, shadowExt: 7 },
  museum: { ...day, az: 58, el: 52, sky: '#fff2d8', ground: '#a08a6a', hemi: 1.2, sun: '#fff0d0', sunI: 2.3, vig: 0.34, shadowExt: 6 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'lone') { const t = M.smooth(ramp(f, 425, 488)); L.fogNear = lerp(4, 40, t); L.fogFar = lerp(42, 230, t); }
  return L;
};

const ballX = (f) => 44 - (f - 545) * 0.24;
const CAMS = {
  hook: [
    { f: 0, pos: [0.25, 1.6, 5.1], look: [0.04, 1.2, 0], fov: 40 },
    { f: 84, pos: [0.12, 1.5, 4.9], look: [0.02, 1.2, 0], fov: 40 },
    { f: 127, pos: [0.05, 1.45, 4.7], look: [0.0, 1.22, 0], fov: 40 },
    { f: 148, pos: [0, 1.5, 4.9], look: [0, 1.4, 0], fov: 42, ease: 'easeOut' },
  ],
  year: [{ f: 149, pos: [-74, 40, 62], look: [6, 4, -44], fov: 45 }, { f: 218, pos: [-52, 23, 42], look: [16, 5, -52], fov: 44, ease: 'easeOut' }],
  closed: [{ f: 219, pos: [54, 3.6, 7], look: [80, 0.4, -1], fov: 44 }, { f: 280, pos: [60, 1.4, 3.2], look: [80, 1.2, 0.1], fov: 42 }, { f: 316, pos: [61.8, 0.7, 2.6], look: [80, 0.7, 0.2], fov: 41 }],
  emperor: [{ f: 317, pos: [0.5, 1.85, 5.0], look: [0.02, 1.5, 0], fov: 39 }, { f: 342, pos: [0.25, 1.75, 4.6], look: [0, 1.52, 0], fov: 38 }, { f: 367, pos: [-0.1, 1.6, 4.2], look: [0, 1.58, 0], fov: 38, roll: -2, ease: 'easeOut' }],
  fleet: [{ f: 368, pos: [36, 2.4, 29], look: [-4, 5.6, -6], fov: 50 }, { f: 412, pos: [35, 5, 27], look: [-1, 6.4, -6], fov: 48 }],
  lone: [{ f: 413, pos: [6.95, 1.75, 0.3], look: [16, 2.3, 0.7], fov: 45 }, { f: 460, pos: [7.05, 1.7, 0.35], look: [16, 2.7, 0.9], fov: 43 }, { f: 496, pos: [7.0, 1.7, 0.35], look: [16, 2.95, 0.85], fov: 41, ease: 'easeOut' }],
  cannon: [{ f: 497, pos: [0.5, 1.6, 6.2], look: [0, 1.3, 0], fov: 41 }, { f: 515, pos: [0.4, 1.5, 5.8], look: [0, 1.26, 0], fov: 41 }, { f: 544, pos: [0.0, 1.5, 6.4], look: [-0.05, 1.4, 0], fov: 43, ease: 'easeOut' }],
  hit: [{ f: 658, pos: [-0.7, 1.75, 4.7], look: [0.05, 1.35, 0], fov: 41 }, { f: 706, pos: [-0.3, 1.6, 4.0], look: [0.1, 1.3, 0], fov: 40 }, { f: 735, pos: [0, 1.5, 5.0], look: [0, 1.85, 0], fov: 46, ease: 'easeOut' }],
  chaos: [{ f: 736, pos: [0, 1.25, 5.9], look: [0, 2.15, 0], fov: 46 }, { f: 768, pos: [0, 1.45, 5.7], look: [0, 1.8, 0], fov: 44 }, { f: 815, pos: [0, 1.6, 5.5], look: [0, 1.5, 0], fov: 41 }],
  surrender: [{ f: 816, pos: [0.4, 1.5, 4.6], look: [0.03, 1.55, 0], fov: 42 }, { f: 876, pos: [0.0, 1.65, 5.6], look: [0.0, 1.75, 0], fov: 43, ease: 'easeOut' }],
  museum: [{ f: 877, pos: [0.7, 1.75, 7.4], look: [0.02, 1.5, 0], fov: 41 }, { f: 938, pos: [0.2, 1.6, 6.8], look: [0, 1.38, 0], fov: 40 }, { f: 958, pos: [0.0, 1.5, 6.5], look: [0, 1.25, 0], fov: 39, ease: 'easeOut' }, { f: 979, pos: [0.0, 1.5, 6.3], look: [0, 1.25, 0], fov: 39 }],
};
const KICKS = [[127, 0.03], [197, 0.004], [290, 0.02], [344, 0.02], [356, 0.026], [516, 0.035], [708, 0.035], [790, 0.026], [946, 0.012]];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'flight') { // travels with the ball, then swings round to the gull
    const x = ballX(f), a = M.smooth(ramp(f, 586, 632)), b = M.smooth(ramp(f, 545, 575));
    c = { pos: [x + lerp(-2.4, 0.9, a), 3.6 + 0.6 * a, lerp(4.6, 3.5, b) + 0.2 * a], look: [x + lerp(0.25, 0.38, a), lerp(3.9, 3.95, a), 0], fov: 42, roll: lerp(-5, 2, a) };
  } else c = camFromKeys(CAMS[S.id], f, { kicks: KICKS.filter((k) => k[0] >= S.a).map(([kf, a]) => ({ f: kf, a: a * (S.id === 'closed' ? 2 : 0.6) })) });
  const fl = { 127: 4, 149: 6, 317: 4, 516: 4, 708: 4, 877: 6 }; c.flash = 0; for (const k in fl) if (f >= +k && f < +k + fl[k]) c.flash = 0.75 * (1 - (f - k) / fl[k]);
  if (S.light === 'deck') c.shadowAt = [0, 0.5, 0];
  if (S.id === 'closed') c.shadowAt = [80, 0, 0]; if (S.id === 'year') c.shadowAt = [0, 0, -50]; if (S.id === 'lone') c.shadowAt = [20, 0, 0];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f).pos, D = (p, cinf, near = 1) => ({ focus: dist(C, p), cinf, near });
  switch (S.id) {
    case 'hook': return D([0.1, 1.2, 0], 9); case 'emperor': return D([0, 1.4, 0], 8); case 'cannon': return D([0, 1.2, 0], 8);
    case 'flight': return D([ballX(f), 4, 0], 9); case 'hit': case 'chaos': case 'surrender': return D([0, 1.4, 0], 7); case 'museum': return D([0, 1.3, 0.2], 6);
    case 'lone': return f < 455 ? D([9.7, 1.4, 0], 5) : D([9.7, 1.4, 0], lerp(5, 0, M.smooth(ramp(f, 455, 470))));
  }
  return { focus: 20, cinf: 0 };
};

const HOOK_BALL = (f) => [f < 104 ? lerp(0.88, 0.7, f / 104) : lerp(0.7, 0.42, M.easeIn(ramp(f, 104, 127))), 1.27 + 0.02 * Math.sin(f * 0.12) - 0.1 * ramp(f, 104, 127), 0.12];
export const worldAt = (f) => {
  const S = shotAt(f), id = S.id, hero = { x: 0, z: 0, still: true, hero: true };
  const W = { set: S.set, louis: null, dolf: null, ship3: null, ship4: null };
  const ember = { p: [0, 0, 0] }, potOn = [0, 0.8, 0];
  if (S.set === 'D') W.louis = hero;
  if (id === 'hook') {
    W.fire = ember; W.barrel = { p: [-0.68, 0, 0.35] };
    const k = f - 127, w = f < 100 ? 0.012 * Math.sin(f * 1.3) : 0;
    W.pot = { p: [0 - (k > 0 ? 0.05 * Math.min(1, k / 4) : 0), 0.8 + (k > 0 ? 0.1 * Math.abs(Math.sin(k * 0.5)) * Math.exp(-k * 0.12) : 0), 0], r: [0, 0, w + (k > 0 ? 0.35 * Math.exp(-k * 0.1) * Math.sin(k * 0.6 + 0.6) : 0)] };
    if (f < 127) W.ball = { p: HOOK_BALL(f), r: [0, 0, f * 0.02] };
  }
  if (id === 'closed') { W.barrier = { p: [80, 0, 0] }; const y = f < 290 ? lerp(13, 2.6, M.easeIn(ramp(f, 274, 290))) : 2.6; W.board = f >= 272 ? { p: [79.7, y, 0], r: [f >= 290 ? 0.1 * Math.exp(-(f - 290) * 0.12) * Math.cos((f - 290) * 0.6) : 0, 0, 0] } : null; }
  if (id === 'year') W.dolf = { x: 20, z: -20, r: Math.PI };
  if (id === 'emperor') W.jump = f >= 344 && f < 354 ? Math.sin(Math.PI * ramp(f, 344, 354)) : f >= 356 ? 1.4 * Math.sin(Math.PI * ramp(f, 356, 367)) : 0;
  if (id === 'fleet') { const d = (f - 368) * 0.09; W.louis = { x: -4 + d, z: 0 }; W.ship3 = { x: -17 + d, z: -15 }; W.ship4 = { x: -33 + d, z: 3 }; }
  if (id === 'lone') { W.louis = { x: 0, z: 0, still: true, nosail: true }; W.dolf = { x: 74 - 16 * M.easeOut(ramp(f, 420, 496)), z: 7.6, r: Math.PI - 0.3 }; }
  if (id === 'cannon') { const k = f - 516, rec = k < 0 ? 0 : 0.5 * M.easeOut(ramp(k, 0, 5)) - 0.25 * M.smooth(ramp(k, 8, 26)); W.louis = null; W.dolf = { ...hero, r: 0 }; W.gun = { s: 0.88, p: [0.12 + 0.6 * rec, k > 0 ? 0.12 * Math.exp(-k * 0.2) * Math.abs(Math.sin(k * 0.6)) : 0, 0.25], r: [0, 0, k > 0 ? -0.12 * Math.exp(-k * 0.15) : 0] }; W.barrel = { p: [1.25, 0, -1.0] }; }
  if (id === 'flight') { const x = ballX(f); W.ball = { p: [x, 4 + 0.05 * Math.sin(f * 0.2), 0], r: [0, 0, f * 0.05], s: 1.55 }; W.louis = { x: -26, z: 4 }; W.dolf = { x: 72, z: 0, r: Math.PI }; }
  if (id === 'hit') {
    W.fire = ember; W.barrel = { p: [-1.05, 0, -0.5] }; const k = f - 708;
    W.pot = k < 0 ? { p: potOn, r: [0, 0, 0.01 * Math.sin(f)] } : { p: [-0.05, 0.8 + 0.115 * k - 0.0014 * k * k, 0], r: [0, 0, k * 0.16] }; W.potEmpty = k >= 0;
    if (f >= 694 && f < 708) { const t = ramp(f, 694, 708); W.ball = { p: [lerp(2.6, 0.45, t), lerp(2.5, 1.0, t * t), 0.1] }; }
  }
  if (id === 'chaos') { W.fire = ember; W.potEmpty = true; W.barrel = { p: [-1.05, 0, -0.5] }; const t = ramp(f, 770, 790); if (f < 790) W.pot = { p: [lerp(0.05, 0.62, ramp(f, 740, 790)), f < 770 ? 3.55 + 0.1 * Math.sin((f - 736) * 0.08) : lerp(3.6, 1.95, t * t), 0], r: [0, 0, lerp(1.0, Math.PI, ramp(f, 736, 790))] }; }
  if (id === 'surrender') W.barrel = { p: [-0.78, 0, 0.3] };
  if (id === 'museum') { const t = ramp(f, 944, 956); W.pot = { p: [-0.12, 1.55, 0], r: [0, 0.3, -0.05], s: 0.92 }; W.potEmpty = true; W.ball = { p: [0.48, 1.32, 0.3] }; if (f < 957) W.cloth = { p: [0.2 * t, 4.2 * M.easeIn(t) + (t > 0 ? 0.02 : 0), 0], r: [0, 0.01 * Math.sin(f * 0.2), -0.25 * t], s: 1.02 }; }
  return W;
};

const R = (T, who, o, pos, extra = {}) => { o = { ...o }; for (const k in o) if (typeof o[k] === 'number') o[k] = q(o[k], k === 'bob' ? 3 : 1); return { key: who + JSON.stringify(o), draw: (p) => T.person(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra }; };
const live = (f, s) => ({ ...idle(f, s), blink: blinkAt(f, s) });
const talk = (f) => 2.4 * Math.sin(f * 0.42);
const pop = (f, a, d = 9) => Math.max(0.001, M.back(ramp(f, a, a + d)));
const hop = (f, k = 0.38, h = 0.05) => h * Math.abs(Math.sin(f * k));
const G = (T, f, o, pos, s, extra = {}) => { const oo = { tilt: q(3 * Math.sin(f * 0.09), 1), bob: q(0.25 * Math.sin(f * 0.2), 2), blink: blinkAt(f, 9), ...o }; for (const k of ['glass', 'look', 'flap', 'tilt']) if (typeof oo[k] === 'number') oo[k] = q(oo[k], k === 'tilt' ? 1 : 2); return { key: 'gull' + JSON.stringify(oo), draw: (p) => T.gull(p, oo), x: pos[0], y: pos[1], z: pos[2], s, blob: false, order: 4, ...extra }; };
/** world position of a screen point: u,v in -1..1 (right, up), d metres from the camera */
const scr = (f, u, v, d) => { const c = camAt(f), F = c.look.map((x, i) => x - c.pos[i]), l = Math.hypot(...F), n = F.map((x) => x / l), r0 = [-n[2], 0, n[0]], rl = Math.hypot(...r0), r = r0.map((x) => x / rl), U = [r[1] * n[2] - r[2] * n[1], r[2] * n[0] - r[0] * n[2], r[0] * n[1] - r[1] * n[0]], h = Math.tan(c.fov * Math.PI / 360) * d; return c.pos.map((x, i) => x + n[i] * d + r[i] * u * h * 0.5625 + U[i] * v * h); };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const add = (who, o, pos, e = {}) => out.push(R(T, who, o, pos, e));
  const bird = (o, pos, s, e) => out.push(G(T, f, o, pos, s, e));
  switch (S.id) {
    case 'hook': {
      const h = f >= 127;
      add('asci', { ...live(f, 3), expr: h ? 'shock' : f > 104 ? 'relief_open' : 'talk', look: h ? 0 : -0.5, headTilt: h ? 0 : talk(f), R: h ? 'up' : 'ladle', itemR: h ? null : 'ladle', lift: q(Math.sin(f * 0.13), 1), L: h ? 'up' : 'hip', bob: h ? 0.05 : idle(f, 3).bob }, [-0.02, 0.12, -0.72], { blob: false });
      bird({ expr: h || f > 96 ? 'wow' : 'normal', look: 0.9, glass: h ? 0 : f > 96 ? 0.5 : 1, tilt: h ? -12 : 2 * Math.sin(f * 0.09) }, [-0.68, 0.79, 0.35], 0.37);
      break;
    }
    case 'year': { const t = ramp(f, 149, 218), p = scr(f, lerp(0.95, -0.42, M.easeOut(t)), lerp(-0.55, -0.42, t), 9); bird({ flap: Math.sin(f * 0.55), tilt: 7 * Math.sin(f * 0.1), look: 0.6, bob: 0 }, p, 0.85, { shadow: false }); break; }
    case 'closed': {
      const d = f >= 290;
      add('nobetci', { ...live(f, 8), expr: d ? 'smile' : 'stern', look: -0.4, L: 'hip', R: f > 262 && !d ? 'fingerup' : d ? 'hip' : 'hang', headTilt: talk(f) * 0.5, bob: f >= 290 && f < 300 ? 0.05 : 0.01 * Math.sin(f * 0.1) }, [73, -3.2 + 0.05 * Math.sin(f * 0.08), 2.0], { blob: false, s: 1.05 });
      if (d) bird({ expr: f > 304 ? 'flat' : 'wow', look: -0.4, flap: f < 298 ? Math.sin(f * 0.9) : null }, [79.5, lerp(5.4, 3.95, M.easeOut(ramp(f, 290, 300))), -1.35], 0.72, { shadow: false });
      break;
    }
    case 'emperor': {
      const s1 = f < 336 ? 0 : f < 344 ? M.easeIn(ramp(f, 336, 344)) : f < 350 ? 1 - M.smooth(ramp(f, 345, 350)) : M.easeIn(ramp(f, 350, 356)), up = f > 326;
      add('imparator', { ...live(f, 4), expr: up ? 'shout' : 'stern', L: up ? 'slam' : 'hip', R: up ? 'slam' : 'point', slam: s1, headTilt: up ? 3 * Math.sin(f * 0.8) : 0, look: up ? 0 : 0.5, bob: up ? 0.03 * (1 - s1) : 0 }, [0, 0.06, -0.42], { blob: false });
      bird({ expr: f > 344 ? 'wow' : 'normal', look: -0.8 }, [1.02, 1.5, -1.98], 0.4, { shadow: false });
      break;
    }
    case 'fleet': bird({ flap: Math.sin(f * 0.55), expr: 'flat', look: -0.6, bob: 0, tilt: 5 * Math.sin(f * 0.1) }, scr(f, lerp(0.62, 0.42, ramp(f, 368, 412)), -0.52 + 0.03 * Math.sin(f * 0.15), 8), 0.8, { shadow: false }); break;
    case 'lone': {
      const w = f >= 466;
      add('kaptan', { ...live(f, 5), facing: 1, expr: w ? 'wow' : 'neutral', scope: w ? 0 : 1, R: w ? 'hang' : 'scope', L: w ? 'up' : 'hip', look: 0.8, bob: w && f < 480 ? hop(f) : idle(f, 5).bob }, [10.4, 0, 0.02]);
      break;
    }
    case 'cannon': {
      const b = f >= 516;
      add('topcu', { ...live(f, 6), expr: b ? (f > 526 ? 'grin' : 'shock') : 'sly', facing: -1, look: -0.7, L: b ? 'cheek' : 'give', R: b ? 'cheek' : f > 506 ? 'cheek' : 'hip', itemL: b ? null : 'fuse', bob: b ? -0.02 : 0, tilt: b && f < 526 ? 8 : 0 }, [b ? 0.98 : 0.9, 0, -0.3]);
      break;
    }
    case 'flight': {
      const x = ballX(f), a = M.smooth(ramp(f, 586, 632)), flat = f > 622;
      bird({ flap: Math.sin(f * 0.6), expr: flat ? 'flat' : 'wow', look: flat ? 0 : lerp(0.2, -0.5, a), tilt: flat ? 4 * Math.sin(f * 0.15) : -6, bob: 0, blink: flat ? 0 : blinkAt(f, 9) }, [x + lerp(0.6, 0.72, a) + 0.05 * Math.sin(f * 0.13), lerp(2.55, 2.85, a) + 0.08 * Math.sin(f * 0.2), 0.3], 0.95, { shadow: false });
      break;
    }
    case 'hit': {
      const h = f >= 708, see = f >= 694;
      add('kaptan', { ...live(f, 5), seed: 5, expr: h ? 'shock' : see ? 'wow' : 'smile', look: see ? 0.8 : -0.6, L: h ? 'up' : 'hip', R: h ? 'up' : 'hang' }, [0.82, 0, -1.5]);
      add('tayfa1', { ...live(f, 7), seed: 7, expr: h ? 'shock' : 'relief_open', look: see ? 0.8 : 0.5, L: h ? 'up' : 'hip', R: h ? 'up' : 'hang' }, [-0.82, 0, -1.35]);
      add('asci', { ...live(f, 3), expr: h ? 'shock' : 'lick', headTilt: h ? 0 : talk(f) * 1.4, R: h ? 'up' : 'ladle', itemR: h ? null : 'ladle', lift: q(Math.sin(f * 0.16), 1), L: h ? 'up' : 'hip', bob: h ? 0.06 : 0.02 * Math.sin(f * 0.2) }, [-0.02, 0.12, -0.72], { blob: false, order: 3 });
      break;
    }
    case 'chaos': {
      const sp = f >= 770, cl = f >= 790, e = sp ? 'shock' : 'wow', up = sp ? 0 : 0.9;
      add('tayfa1', { ...live(f, 7), blink: 0, seed: 7, expr: e, up, soup: sp ? 1 : 0, L: sp ? 'hang' : 'up', R: sp ? 'hang' : 'up', look: cl ? 0.9 : 0.3 }, [-0.86, 0, -0.75], { order: 3 });
      add('asci', { ...live(f, 3), blink: 0, expr: cl ? 'pained' : e, up, soup: sp ? 1 : 0, L: sp ? 'cheek' : 'up', R: sp ? 'cheek' : 'up', look: cl ? 0.9 : 0 }, [-0.12, 0, -0.62], { order: 4 });
      add('kaptan', { ...live(f, 5), blink: 0, seed: 5, hat: cl ? 'pot' : 'tricorn', expr: cl ? 'dazed' : e, up: cl ? 0 : up, soup: sp ? 1 : 0, L: 'hang', R: sp ? 'hang' : 'up', bob: cl ? -0.07 * Math.exp(-(f - 790) * 0.25) : 0, headTilt: cl ? 9 * Math.exp(-(f - 790) * 0.1) * Math.sin((f - 790) * 0.8) : 0 }, [0.66, 0, 0.05], { order: 5 });
      break;
    }
    case 'surrender': {
      add('tayfa1', { ...live(f, 7), seed: 7, expr: 'nervous', soup: 1, L: 'up', R: 'up', bob: hop(f, 0.3, 0.03) }, [-0.98, 0, -1.2]);
      add('asci', { ...live(f, 3), expr: 'nervous', soup: 1, L: 'up', R: 'up', headTilt: talk(f) }, [0.98, 0, -1.6]);
      add('kaptan', { ...live(f, 5), seed: 5, hat: 'pot', expr: f > 846 ? 'nervous' : 'tired', soup: 1, L: 'hang', R: 'pole', headTilt: 3 * Math.sin(f * 0.25), bob: hop(f, 0.25, 0.03) }, [-0.2, 0, 0], { order: 3 });
      bird({ expr: f > 846 ? 'happy' : 'flat', look: 0.8, soup: 1, carrot: 1 }, [-0.78, 0.79, 0.3], 0.36, { order: 6 });
      break;
    }
    case 'museum': {
      const r = f >= 950;
      bird({ expr: r ? 'happy' : f > 912 ? 'normal' : 'flat', look: r ? 0 : 0.8, glass: r ? 0 : M.smooth(ramp(f, 886, 898)), carrot: 1, tilt: r ? 5 * Math.sin(f * 0.35) : undefined }, [-0.8, 0, 1.4], 0.4, { blob: true });
      add('asci', { ...live(f, 3), expr: r ? 'relief_open' : 'sly', look: -0.7, facing: -1, L: r ? 'up' : 'hang', R: r ? 'up' : 'hip', headTilt: talk(f) * 0.6, bob: r ? hop(f, 0.35, 0.05) : idle(f, 3).bob }, [1.2, 0, -0.6]);
      break;
    }
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.07 * s, z: pos[2], s, blob: false, shadow: false, order: 8, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const word = (txt, a, b, pos, s, col, size) => { if (f >= a && f < b) out.push(FX('w' + txt, (p) => T.fxWord(p, txt, col, size), pos, s * pop(f, a, 6) * (1 - 0.6 * ramp(f, b - 4, b)), { order: 12, roll: 0.05 * Math.sin(f * 0.9) })); };
  const soup = (a, d, pos, s, n = 14) => { if (f >= a && f < a + d) { const t = q((f - a) / d, 2); out.push(FX('soup' + t, (p) => T.fxSoup(p, t), pos, s, { order: 7, alpha: 1 - M.easeIn(ramp(f, a + d * 0.6, a + d)) })); } };
  const steam = (x, y, z, s) => { for (let i = 0; i < 2; i++) { const t = q(((f + i * 17) % 34) / 34, 2); out.push(FX('stm' + t, (p) => T.fxSteam(p, t), [x + (i ? 0.33 : -0.3), y + t * 0.25, z], s, { order: 5 })); } };
  const veg = (k, pos, s, roll, o = 9) => out.push(FX('veg' + k, (p) => T.fxVeg(p, k), pos, s, { roll, order: o }));
  switch (S.id) {
    case 'hook': {
      if (f < 127) { steam(-0.12, 1.42, 0.05, 0.3); const b = HOOK_BALL(f), v = Math.floor(f / 3) % 4; out.push(FX('tr' + v, (p) => T.fxTrail(p, v), [b[0] + 0.36, b[1], b[2] - 0.05], 0.4, { order: 3 })); }
      soup(127, 20, [0, 1.55, 0.2], 0.8); word('DANN!', 128, 148, [0.12, 2.0, 0.6], 0.62, '#ffd34a', 170);
      break;
    }
    case 'year': { const a = 197; if (f >= a - 4) { const k = f < a ? lerp(2.4, 1, M.easeIn(ramp(f, a - 4, a))) : 1 + 0.07 * Math.exp(-(f - a) * 0.3) * Math.cos((f - a) * 1.1); out.push(FX('yr', (p) => T.fxStamp(p, '1784'), scr(f, 0, 0.42, 9), 3.0 * k, { alpha: f < a ? 0.75 : 1, order: 9 })); } break; }
    case 'closed': if (f >= 290 && f < 312) { const t = q((f - 290) / 22); for (const z of [-2, 2.4]) out.push(FX('pf' + t, (p) => T.fxPuffBB(p, t), [79, -2.5, z], 1.5)); } break;
    case 'emperor': for (const a of [344, 356]) if (f >= a && f < a + 9) { const t = q((f - a) / 9, 1); out.push(FX('bm' + t, (p) => T.fxPuffBB(p, t), [-0.55, 1.35, 0.75], 0.42)); out.push(FX('bm' + t, (p) => T.fxPuffBB(p, t), [0.55, 1.35, 0.75], 0.42)); } word('GÜM!', 356, 368, [0, 2.55, 0.3], 0.55, '#ffd34a'); break;
    case 'lone': { const t = M.smooth(ramp(f, 425, 490)); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, v = q(f * 0.05 + i, 1); out.push(FX('fog' + v, (p) => T.fxFog(p, v), [38 - i * 2.2, 3 + (i % 3) * 2.5, 6 + s * (2 + i * 0.8 + t * 13) + 0.6 * Math.sin(f * 0.03 + i)], 8.5, { alpha: 0.95 * (1 - 0.75 * t), order: 3 })); } break; }
    case 'cannon': {
      const k = f - 516;
      if (k < 0) { const t = q((f % 8) / 8, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t), [0.42, 1.12, 0.32], 0.2)); }
      else { if (k < 7) { const t = q(k / 7, 1); out.push(FX('boom' + t, (p) => T.fxBoom(p, t), [-0.98, 0.9, 0.4], 0.8, { order: 7 })); }
        if (k > 2) for (let i = 0; i < 4; i++) { const t = q(ramp(k, 2 + i * 2, 28 + i * 3), 2); if (t < 1) out.push(FX('ps' + t, (p) => T.fxPuffBB(p, t), [-0.85 - t * 0.5 + (i % 2) * 0.3, 1.45 + i * 0.28 + t * 0.4, 0.45], 0.55 + 0.35 * t, { order: 6 })); }
        word('BAAM!', 517, 545, [-0.12, 2.25, 0.8], 0.66, '#ff9a3a', 170); }
      break;
    }
    case 'flight': { const v = Math.floor(f / 3) % 4; out.push(FX('tr' + v, (p) => T.fxTrail(p, v), [ballX(f) + 0.72, 4, -0.1], 0.85, { order: 3 })); break; }
    case 'hit': {
      if (f < 708) steam(-0.05, 1.42, 0.05, 0.3);
      if (f >= 694 && f < 708) { const t = ramp(f, 694, 708); out.push(FX('tr1', (p) => T.fxTrail(p, 1), [lerp(2.95, 0.8, t), lerp(2.75, 1.25, t * t), 0.05], 0.42, { roll: 0.5, order: 3 })); }
      soup(708, 27, [0, 1.75, 0.2], 1.15); word('DANN!', 709, 735, [0.05, 0.95, 0.9], 0.62, '#ffd34a', 170);
      break;
    }
    case 'chaos': {
      const air = f < 770, t = ramp(f, 736, 770), dr = ramp(f, 762, 776);
      const g = [[-0.7, 2.75, 0.5], [0.05, 3.05, 0.62], [0.72, 2.7, 0.42], [-0.3, 2.45, 0.38], [0.42, 2.45, 0.34]];
      if (f < 776) g.forEach(([x, y, s], i) => { const v = q(f * 0.12 + i, 1); out.push(FX('gl' + v, (p) => T.fxGlob(p, v), [x, lerp(y + 0.08 * Math.sin(f * 0.09 + i), y - 1.25, M.easeIn(dr)), 0.25], s, { order: 8, alpha: 1 - ramp(f, 771, 776) })); });
      if (f >= 770 && f < 784) { const k = q(ramp(f, 770, 784)); for (const [x, y] of [[-0.85, 1.9], [-0.1, 2.05], [0.66, 1.95]]) out.push(FX('soup' + k, (p) => T.fxSoup(p, k), [x, y, 0.3], 0.45, { order: 9, alpha: 1 - k * k })); }
      for (let i = 0; i < 6; i++) { const x = [-0.95, -0.45, 0.3, 0.98, -0.05, 0.62][i], d0 = 768 + i * 2, y = f < d0 ? 2.35 + (i % 3) * 0.36 + 0.07 * Math.sin(f * 0.1 + i) : lerp(2.35 + (i % 3) * 0.36, 0.12, M.easeIn(ramp(f, d0, d0 + 17))); veg(i % 4, [x, y, 0.55 + (i % 2) * 0.2], 0.17, f < d0 + 17 ? f * 0.05 + i : 1.4 + i); }
      word('DONK!', 791, 812, [0.42, 2.25, 0.5], 0.5, '#8fd6d8', 170);
      break;
    }
    case 'surrender': { const v = q(f * 0.28, 1) % 6.3; out.push(FX('flg' + q(v, 1), (p) => T.fxFlag(p, v), [0.24 + 0.07 * Math.sin(f * 0.2), 1.6 + 0.03 * Math.sin(f * 0.4), 0.06], 0.95, { order: 2, roll: -0.12 + 0.13 * Math.sin(f * 0.2) })); break; }
    case 'museum': {
      [[-0.55, 2.35, 900, 0.32], [0.55, 2.5, 907, 0.4], [0.02, 2.72, 914, 0.5]].forEach(([x, y, a, s], i) => { if (f >= a && f < 946) out.push(FX('q' + i, (p) => T.fxWord(p, '?', i % 2 ? '#8fd6d8' : '#ffd34a', 300), [x, y + 0.03 * Math.sin(f * 0.2 + i), 0.5], s * pop(f, a), { order: 12, roll: 0.15 * Math.sin(f * 0.15 + i) })); });
      if (f >= 948) { const t = q((f % 20) / 20, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t), [0, 1.75, 0.35], 0.85, { order: 9 })); }
      break;
    }
  }
  return out;
};
