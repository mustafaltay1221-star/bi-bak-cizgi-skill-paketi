// "Galata Köprüsü'nü Satan Adam": 34.51 s, 1035 frames, timed to voice.mp3 word starts.
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';
export const FPS = 30, TOTAL = 1035, DECK = 0;
export const SHOTS = [
  { id: 'hook', set: 'B', a: 0, b: 121, light: 'day' },
  { id: 'city', set: 'B', a: 122, b: 194, light: 'day' },
  { id: 'osman', set: 'S', a: 195, b: 343, light: 'square' },
  { id: 'shills', set: 'S', a: 344, b: 379, light: 'square' },
  { id: 'clock', set: 'S', a: 380, b: 408, light: 'square' },
  { id: 'pay', set: 'S', a: 409, b: 478, light: 'square' },
  { id: 'buyer', set: 'S', a: 479, b: 581, light: 'square' },
  { id: 'sold', set: 'S', a: 582, b: 653, light: 'square' },
  { id: 'tram', set: 'B', a: 654, b: 698, light: 'day' },
  { id: 'ferry', set: 'B', a: 699, b: 723, light: 'day' },
  { id: 'bridge', set: 'B', a: 724, b: 756, light: 'day' },
  { id: 'caught', set: 'B', a: 757, b: 847, light: 'golden' },
  { id: 'jail', set: 'J', a: 848, b: 904, light: 'cell' },
  { id: 'actor', set: 'C', a: 905, b: 938, light: 'room' },
  { id: 'lesson', set: 'C', a: 939, b: 996, light: 'room' },
  { id: 'money', set: 'C', a: 997, b: 1034, light: 'room' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const W0 = { waterDeep: '#167f8a', waterShal: '#35b0b0', glint: '#fff6dc' };
const day = { az: 125, el: 44, sky: '#d8f0ee', ground: '#a89468', hemi: 1.25, sun: '#fff0d2', sunI: 2.4, fog: '#e2efdf', fogNear: 90, fogFar: 760, skyTop: '#1c9aa6', skyHor: '#f3efd2', sat: 1.08, vig: 0.2, shadowExt: 16, ...W0 };
export const LIGHTS = {
  day, square: { ...day, az: 62, el: 48, shadowExt: 16 },
  golden: { ...day, az: 150, el: 20, sky: '#c0a5b5', ground: '#7a5a48', hemi: 1.1, sun: '#ffc27c', sunI: 2.7, fog: '#f7c98f', skyTop: '#2b8791', skyHor: '#ffc870', sat: 1.1, gain: '#fff4e4', waterDeep: '#256d7c', waterShal: '#dba066', glint: '#ffe9b0', vig: 0.28 },
  cell: { ...day, az: 68, el: 38, sky: '#b9d4da', ground: '#7d858c', hemi: 1.45, sun: '#ffe2ae', sunI: 2.3, vig: 0.34, shadowExt: 6 },
  room: { ...day, az: 65, el: 46, sky: '#fff2d8', ground: '#b08f62', hemi: 1.3, sun: '#fff0d0', sunI: 2.0, vig: 0.24, shadowExt: 7 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook') L.shadowExt = lerp(8, 40, M.smooth(ramp(f, 20, 74)));
  if (S.id === 'city' || S.id === 'bridge') L.shadowExt = 75;
  if (S.id === 'tram' || S.id === 'ferry') L.shadowExt = 26;
  if (S.id === 'osman') L.shadowExt = lerp(8, 22, M.smooth(ramp(f, 262, 292)));
  if (S.id === 'sold') L.shadowExt = 22;
  return L;
};

const CAMS = {
  hook: [
    { f: 0, pos: [-3.1, 1.55, 0.25], look: [0, 1.3, 0.06], fov: 37 },
    { f: 26, pos: [-3.25, 1.6, 0.3], look: [0, 1.32, 0.06], fov: 36 },
    { f: 74, pos: [-8.2, 3.5, 1.3], look: [6, 4.0, -0.4], fov: 52 },
    { f: 121, pos: [-7.7, 3.4, 1.1], look: [6, 4.1, -0.4], fov: 50 },
  ],
  city: [{ f: 122, pos: [-84, 34, 50], look: [60, 8, 0], fov: 46 }, { f: 194, pos: [-70, 21, 42], look: [70, 14, -2], fov: 45, ease: 'easeOut' }],
  osman: [
    { f: 195, pos: [0.5, 1.5, 3.0], look: [0, 1.32, -0.9], fov: 34 },
    { f: 260, pos: [0.1, 1.45, 2.5], look: [0, 1.32, -0.9], fov: 33 },
    { f: 292, pos: [1.5, 1.7, 9.6], look: [0, 5.0, -5], fov: 56 },
    { f: 343, pos: [1.1, 1.75, 8.4], look: [0, 4.2, -5], fov: 54 },
  ],
  shills: [{ f: 344, pos: [-0.5, 1.75, 6.6], look: [0, 1.5, 0], fov: 38 }, { f: 379, pos: [-0.2, 1.65, 6.0], look: [0, 1.6, 0], fov: 38 }],
  clock: [{ f: 380, pos: [2.0, 6.6, 0.2], look: [0, 10.3, -9.3], fov: 38 }, { f: 408, pos: [0.8, 9.6, -3.2], look: [0, 10.8, -9.3], fov: 34, ease: 'easeOut' }],
  pay: [{ f: 409, pos: [0.4, 1.85, 5.9], look: [0, 1.35, 0], fov: 38 }, { f: 478, pos: [0.0, 1.65, 4.8], look: [0, 1.32, 0], fov: 38 }],
  buyer: [
    { f: 479, pos: [3.4, 1.7, 5.4], look: [5.3, 1.35, -3.6], fov: 24 },
    { f: 516, pos: [3.5, 1.68, 4.6], look: [5.25, 1.38, -3.6], fov: 23 },
    { f: 532, pos: [3.9, 1.55, 1.2], look: [5.1, 1.35, -1.6], fov: 38, ease: 'easeOut' },
    { f: 581, pos: [3.98, 1.52, 0.95], look: [5.1, 1.38, -1.6], fov: 36 },
  ],
  sold: [{ f: 582, pos: [0.2, 1.05, 4.9], look: [0, 1.7, 0], fov: 41 }, { f: 612, pos: [0.4, 0.85, 6.4], look: [0, 4.3, -4], fov: 54 }, { f: 653, pos: [0.2, 0.85, 6.0], look: [0, 4.4, -4], fov: 53 }],
  tram: [{ f: 654, pos: [-12.5, 2.3, 4.2], look: [2, 1.8, -1.4], fov: 40 }, { f: 698, pos: [-10.5, 2.1, 3.9], look: [2, 1.9, -1.4], fov: 38 }],
  ferry: [{ f: 699, pos: [-9, 5.5, 66], look: [1, 2.6, 20], fov: 40 }, { f: 723, pos: [-7, 4.6, 62], look: [1.5, 2.8, 20], fov: 45, ease: 'easeOut' }],
  bridge: [{ f: 724, pos: [-86, 32, 20], look: [20, 6, -3], fov: 42 }, { f: 756, pos: [-76, 25, 16], look: [30, 7, -3], fov: 41, ease: 'easeOut' }],
  caught: [
    { f: 757, pos: [-5.6, 1.8, 0.3], look: [0, 1.4, 0.08], fov: 38 },
    { f: 804, pos: [-5.1, 1.75, 0.25], look: [0, 1.42, 0.06], fov: 38 },
    { f: 816, pos: [-4.4, 1.6, 0.1], look: [0, 1.45, 0.02], fov: 37, roll: -3, ease: 'easeOut' },
    { f: 847, pos: [-4.1, 1.58, 0.1], look: [0, 1.45, 0.02], fov: 36, roll: -4 },
  ],
  jail: [{ f: 848, pos: [0.7, 1.7, 4.7], look: [0.05, 1.5, -0.3], fov: 36 }, { f: 904, pos: [0.1, 1.55, 3.6], look: [0, 1.5, -0.3], fov: 36 }],
  actor: [{ f: 905, pos: [1.5, 1.6, 3.6], look: [0.75, 1.35, 0.1], fov: 34 }, { f: 938, pos: [1.2, 1.55, 3.1], look: [0.75, 1.35, 0.1], fov: 33 }],
  lesson: [{ f: 939, pos: [0.6, 1.8, 4.7], look: [0.1, 1.75, -1.4], fov: 45 }, { f: 996, pos: [0.15, 1.85, 5.2], look: [0.0, 1.8, -1.4], fov: 44, ease: 'easeOut' }],
  money: [{ f: 997, pos: [-0.3, 1.6, 2.3], look: [-0.5, 1.33, -0.9], fov: 35 }, { f: 1034, pos: [-0.42, 1.5, 1.75], look: [-0.48, 1.33, -0.9], fov: 34, roll: 2 }],
};
const KICKS = [82, 92, 102, 314, 526, 628, 680, 706, 733, 811, 1016].map((f) => ({ f, a: f === 811 ? 0.035 : 0.018 }));
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS.filter((k) => k.f >= S.a) });
  const fl = { 122: 6, 195: 4, 848: 5, 905: 5 }; c.flash = 0; for (const k in fl) if (f >= +k && f < +k + fl[k]) c.flash = 0.8 * (1 - (f - k) / fl[k]);
  if (S.id === 'osman' || S.id === 'sold') c.shadowAt = [0, 1, -4];
  if (S.id === 'city' || S.id === 'bridge') c.shadowAt = [0, 0, 0];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f).pos, D = (p, cinf, near = 1) => ({ focus: dist(C, p), cinf, near });
  switch (S.id) {
    case 'hook': return D([0, 1.4, 0], lerp(11, 0, M.smooth(ramp(f, 24, 60))));
    case 'osman': return D([0, 1.4, -0.9], lerp(11, 0, M.smooth(ramp(f, 260, 285))));
    case 'shills': case 'pay': return D([0, 1.4, 0.2], 6);
    case 'clock': return D([0, 10.8, -9.2], 6);
    case 'buyer': return D(f < 520 ? [5.3, 1.4, -3.6] : [5.1, 1.4, -1.6], 9);
    case 'sold': return D([0, 1.4, 0], lerp(7, 0, M.smooth(ramp(f, 594, 610))));
    case 'caught': return D([0, 1.4, 0], 9);
    case 'jail': return D([0, 1.5, 0.1], 5);
    case 'actor': return D([0.75, 1.4, 0.1], 10);
    case 'money': return D([-0.5, 1.4, -0.9], 9);
  }
  return { focus: 20, cinf: 0 };
};
export const worldAt = (f) => {
  const S = shotAt(f), id = S.id;
  const W = { set: S.set, tram: null, ferry: null, stall: null, desk: id === 'actor' || id === 'lesson', hands: [0.85, 5.24] };
  if (id === 'hook') W.tram = { x: 34 - f * 0.05 };
  if (id === 'city') { W.tram = { x: -30 + (f - 122) * 0.16 }; W.ferry = { x: 2 + (f - 122) * 0.12, z: 27, r: 0.2 }; }
  if (id === 'tram') W.tram = { x: 5.5 - 3.2 * M.easeOut(ramp(f, 654, 690)) + 0.0 };
  if (id === 'ferry') { W.ferry = { x: -4 + (f - 699) * 0.16, z: 20, r: -1.0 }; W.tram = { x: 10 }; }
  if (id === 'bridge') { W.tram = { x: -8 + (f - 724) * 0.2 }; W.ferry = { x: 20, z: 30, r: 0.1 }; }
  if (id === 'caught') W.tram = { x: 30 - (f - 757) * 0.06 };
  if (S.set === 'B' && !W.ferry) W.ferry = { x: 48, z: -30, r: 0.3 };
  if (id === 'osman') W.stall = f < 303 ? null : { y: (1 - M.easeIn(ramp(f, 303, 314))) * 4.5, sq: 1 - 0.16 * Math.sin(Math.PI * ramp(f, 314, 322)) };
  if (id === 'shills' || id === 'pay') W.stall = { y: 0, sq: 1 };
  if (id === 'clock') { const t = f / 30; W.hands = [0.85 + t * 0.02, 5.24 + 0.105 * M.back(ramp(f, 396, 402))]; }
  return W;
};

const R = (T, who, o, pos, extra = {}) => { o = { ...o }; for (const k in o) if (typeof o[k] === 'number') o[k] = q(o[k], k === 'bob' ? 3 : 1); return { key: who + JSON.stringify(o), draw: (p) => T.person(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra }; };
const live = (f, s) => ({ ...idle(f, s), blink: blinkAt(f, s) });
const talk = (f) => 2.4 * Math.sin(f * 0.42);
const pop = (f, a, d = 9) => Math.max(0.001, M.back(ramp(f, a, a + d)));
const G = (T, f, o, pos, s, extra = {}) => { const oo = { tilt: q(3 * Math.sin(f * 0.09), 1), bob: q(0.25 * Math.sin(f * 0.2), 2), blink: blinkAt(f, 9), ...o }; for (const k of ['glass', 'look', 'flap']) if (typeof oo[k] === 'number') oo[k] = q(oo[k], 2); return { key: 'gull' + JSON.stringify(oo), draw: (p) => T.gull(p, oo), x: pos[0], y: pos[1], z: pos[2], s, blob: false, order: 4, ...extra }; };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], g = S.light === 'golden' ? { tint: '#ffe6c8' } : S.light === 'cell' ? { tint: '#dfe6ea' } : {};
  const add = (who, o, pos, e = {}) => out.push(R(T, who, o, pos, { ...g, ...e }));
  const bird = (o, pos, s, e) => out.push(G(T, f, o, pos, s, { ...g, ...e }));
  switch (S.id) {
    case 'hook': {
      add('osman', { ...live(f, 3), L: 'board', R: 'board', board: 'SATILIK', expr: f < 48 ? 'talk' : f < 78 ? 'sly' : 'grin', headTilt: talk(f), look: f < 40 ? 0 : 0.4 }, [0, 0, 0]);
      [['buyer', 81, 1.9, 1.35], ['buyer2', 91, 2.6, -1.3], ['buyer3', 101, 4.6, 0.95]].forEach(([w, a, x, z], i) => { if (f >= a - 6) add(w, { ...live(f, 20 + i), seed: 11 + i, expr: 'wow', L: i === 1 ? 'up' : 'hang', R: i === 1 ? 'hang' : 'up', bob: 0.05 * Math.abs(Math.sin((f - a) * 0.35)) }, [x, 0, z], { s: pop(f, a - 6) }); });
      bird({ expr: f > 80 ? 'wow' : 'normal', look: -0.9, glass: M.smooth(ramp(f, 34, 48)) * (f > 80 ? 0.5 : 1) }, [0.9, 1.14, -3.9], 0.42);
      break;
    }
    case 'city': { const t = ramp(f, 122, 194); bird({ flap: Math.sin(f * 0.55), tilt: 6 * Math.sin(f * 0.1), look: 0.5, bob: 0 }, (() => { const c = camAt(f); const d = c.look.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return c.pos.map((v, i) => v + d[i] / l * 9 + (i === 1 ? lerp(-2.6, 0.3, t) + 0.2 * Math.sin(f * 0.2) : i === 2 ? lerp(-2.6, 1.0, t) : 0)); })(), 1.1, { shadow: false }); break; }
    case 'osman': {
      const tip = M.smooth(ramp(f, 232, 242)) * (1 - M.smooth(ramp(f, 256, 264))), w = f < 218;
      const x = lerp(-1.15, 0, M.easeOut(ramp(f, 195, 220)));
      add('osman', { ...live(f, 3), step: w ? ((f - 195) / 16) % 1 + 0.001 : 0, facing: w ? 1 : 0, R: tip > 0.02 ? 'brim' : f > 318 ? 'up' : 'hang', L: f > 318 ? 'up' : 'hip', hatLift: tip * 46, expr: tip > 0.3 ? 'grin' : f > 300 && f < 318 ? 'sly' : f >= 318 ? 'grin' : 'smile', bob: f > 318 ? 0.04 * Math.abs(Math.sin(f * 0.3)) : idle(f, 3).bob }, [x, 0, -0.9]);
      if (f > 322) bird({ expr: 'normal', look: 0, glass: M.smooth(ramp(f, 328, 338)) }, [0.72, 2.78, 0.1], 0.4 * pop(f, 322));
      break;
    }
    case 'shills': case 'pay': {
      const pay = S.id === 'pay', inn = M.easeOut(ramp(f, 344, 362)), k = pay ? 1 : inn, st = !pay && f < 360 ? ((f - 344) / 14) % 1 + 0.001 : 0;
      add('osman', { ...live(f, 3), expr: pay && f > 440 ? 'grin' : 'sly', look: pay ? 0.5 * Math.sin(f * 0.12) : 0.5, L: 'hang', R: pay && f > 432 ? 'palm' : 'chin', headTilt: talk(f) * 0.6 }, [0, 0, -0.75]);
      const up = !pay ? M.smooth(ramp(f, 364, 372)) : 0, adj = pay && f < 428, give = pay && f >= 430;
      add('shillA', { ...live(f, 5), seed: 5, facing: give ? 1 : 0, step: st, up, expr: up > 0.5 ? 'talk' : give ? 'smile_closed' : 'smile', L: adj || (!pay && f > 358) ? 'watch' : 'hang', R: adj ? 'tap' : give ? 'give' : 'hang', look: adj ? 0 : 0.6 }, [lerp(-2.4, -0.68, k), 0, 0.62]);
      add('shillB', { ...live(f, 6), seed: 16, facing: give ? -1 : 0, step: st, up, expr: up > 0.5 ? 'talk' : give ? 'smile_closed' : 'smile', R: adj || (!pay && f > 361) ? 'watch' : 'hang', L: adj ? 'tap' : give && f > 440 ? 'give' : 'hang', look: adj ? 0 : -0.6 }, [lerp(2.4, 0.68, k), 0, 0.7]);
      if (!pay) bird({ expr: pay && f > 440 ? 'wow' : 'normal', look: Math.sin(f * 0.13) * 0.9, glass: pay ? 1 : 0.6 }, [0.72, 2.78, 0.1], 0.4);
      break;
    }
    case 'clock': bird({ expr: f > 398 ? 'wow' : 'normal', look: -0.8, glass: f > 398 ? 0.4 : 1 }, [1.55, 9.1, -9.0], 0.75, { shadow: false }); break;
    case 'buyer': {
      const near = f >= 520, j = M.easeOut(ramp(f, 520, 531));
      const pk = M.back(ramp(f, 484, 496));
      add('buyer', { ...live(f, 20), seed: 11, expr: !near ? (f > 498 ? 'wow' : 'neutral') : 'wow', look: near ? 0 : -0.9, tilt: near ? 0 : -9 * pk, L: near ? 'up' : 'hang', R: near ? 'tap' : f > 500 ? 'cheek' : 'hang', bob: near ? 0.05 * Math.abs(Math.sin(f * 0.38)) : 0, headTilt: near ? talk(f) * 1.6 : 0 }, near ? [lerp(5.4, 5.1, j), 0, lerp(-3.6, -1.6, j)] : [6.25 - 0.42 * pk, 0, -4.3]);
      bird({ expr: near ? 'flat' : 'normal', look: near ? -0.8 : 0.4, glass: near ? 0 : 1 }, near ? [5.62, 1.0, -2.2] : [4.95, 0, -3.4], near ? 0.001 : 0.42);
      if (f >= 556) bird({ expr: 'flat', look: -0.9, flap: Math.sin(f * 0.6), tilt: 0 }, [4.74, 1.78, -1.9], 0.3 * pop(f, 554), { shadow: false });
      break;
    }
    case 'sold': {
      const h = M.smooth(ramp(f, 592, 606));
      add('osman', { ...live(f, 3), facing: 1, expr: f > 620 ? 'grin' : 'sly', R: 'give', L: f > 626 ? 'up' : 'hip', look: 0.6 }, [-0.68, 0, 0]);
      add('buyer', { ...live(f, 20), seed: 11, facing: -1, expr: h > 0.8 ? 'wow' : 'talk', L: 'give', R: f > 626 ? 'up' : 'hang', look: -0.6, bob: h > 0.8 ? 0.05 * Math.abs(Math.sin(f * 0.36)) : 0 }, [0.68, 0, 0]);
      out.push({ key: 'key', draw: (p) => T.fxKey(p), x: lerp(-0.22, 0.2, h), y: 0.72 + 0.12 * Math.sin(h * Math.PI), z: 0.12, s: 0.42, roll: -0.25 + 0.1 * Math.sin(f * 0.2), order: 5, blob: false });
      bird({ expr: f > 628 ? 'wow' : 'flat', look: 0 }, [1.36, 0, -0.4], 0.45, { blob: true });
      break;
    }
    case 'tram': add('osman', { ...live(f, 3), R: 'give', L: 'hip', expr: 'grin', look: 0.5 }, [-5.6, 0, 1.45]); add('buyer2', { ...live(f, 21), seed: 12, facing: -1, L: f > 676 ? 'up' : 'hang', R: 'hang', expr: 'wow', bob: f > 676 ? 0.05 * Math.abs(Math.sin(f * 0.4)) : 0 }, [-5.4, 0, 2.42]); break;
    case 'ferry': bird({ flap: Math.sin(f * 0.6), expr: f > 706 ? 'wow' : 'normal', bob: 0 }, [-3.6, 7.4, 45], 1.4, { shadow: false }); break;
    case 'caught': {
      const c = f >= 811, cop = M.smooth(ramp(f, 776, 804)), run = f > 776 && f < 804;
      add('polis', { ...live(f, 8), seed: 8, step: run ? ((f - 776) / 12) % 1 + 0.001 : 0, expr: c ? 'stern' : 'stern', L: c ? 'grab' : 'hang', R: c ? 'whistle' : 'hang', look: -0.5 }, [lerp(lerp(13, 2.4, cop), 0.5, M.easeOut(ramp(f, 803, 811))), 0, lerp(lerp(0.5, 0.1, cop), 0.44, M.easeOut(ramp(f, 803, 811)))], { s: 1.12, order: 2 });
      add('osman', { ...live(f, 3), L: c ? 'up' : 'board', R: c ? 'up' : 'board', board: c ? null : 'SATILIK', expr: c ? 'shock' : 'talk', look: c ? (f > 822 ? 0.9 : 0) : 0.6, headTilt: c ? 3 * Math.sin(f * 0.9) * (1 - ramp(f, 811, 830)) : talk(f), hatLift: c ? 34 * Math.sin(Math.PI * ramp(f, 811, 824)) : 0, facing: c ? 0 : 1, bob: c && f < 822 ? 0.06 : 0 }, [0, 0, -0.42], { order: 3 });
      if (f < 818) add('buyer3', { ...live(f, 22), seed: 13, facing: -1, expr: c ? 'shock' : f > 790 ? 'nervous' : 'smile', L: 'hang', R: 'chin', look: f > 792 ? 0.9 : -0.6 }, [-0.5, 0, lerp(0.66, 3.2, M.easeIn(ramp(f, 809, 818)))], { order: 4 });
      bird({ expr: f > 786 ? 'wow' : 'normal', look: f > 786 ? 0.8 : -0.5, glass: f > 786 ? 0 : 1 }, [2.0, 1.14, -4.7], 0.5);
      break;
    }
    case 'jail': {
      const idea = f >= 880;
      add('osman', { ...live(f, 3), L: 'bars', R: idea ? 'fingerup' : f > 862 ? 'chin' : 'bars', expr: idea ? 'grin' : f > 862 ? 'think' : 'tired', up: f > 862 && !idea ? 0.7 : 0, look: idea ? 0 : 0.6 * Math.sin(f * 0.08), bob: idea ? 0.05 * Math.sin(Math.PI * ramp(f, 880, 890)) : 0 }, [0, 0, 0]);
      bird({ expr: idea ? 'wow' : 'flat', look: -0.8 }, [0.72, 2.27, -1.42], 0.36);
      break;
    }
    case 'actor': case 'lesson': {
      const l = S.id === 'lesson';
      add('aktor', { ...live(f, 7), seed: 7, expr: l ? 'talk' : f > 922 ? 'grin' : 'smile', shadesUp: M.back(ramp(f, 916, 926)), L: l ? 'hang' : 'hip', R: l ? 'write' : f > 914 ? 'brim' : 'hang', wv: l ? f * 0.7 : 0, look: l ? -0.7 : 0, facing: l ? -1 : 0, headTilt: l ? 2 * Math.sin(f * 0.25) : 3 * Math.sin(f * 0.12) }, [0.75, 0, l ? 0.0 : 0.1]);
      add('osman', { ...live(f, 3), R: l ? (Math.floor((f - 939) / 15) % 2 ? 'point' : 'fingerup') : 'hang', L: 'hip', expr: l ? 'talk' : 'sly', look: 0.6, facing: 1, headTilt: talk(f) }, [-0.78, 0, -0.9]);
      bird({ expr: 'normal', look: l ? -0.6 : 0.4, glass: l ? 1 : 0 }, l ? [1.05, 3.66, -1.95] : [1.35, 1.0, -1.7], 0.42);
      break;
    }
    case 'money': {
      const got = f >= 1016;
      add('osman', { ...live(f, 3), blink: f > 1026 ? 0 : blinkAt(f, 3), R: 'palm', L: got ? 'brim' : 'hip', hatLift: got ? 26 * M.smooth(ramp(f, 1018, 1026)) : 0, expr: got ? 'grin' : 'sly', look: got ? 0 : 0.7, headTilt: got ? 4 : talk(f) }, [-0.6, 0, -0.9]);
      bird({ expr: got ? 'happy' : 'flat', look: -0.7 }, [0.03, 1.8, -1.75], 0.32);
      break;
    }
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 8, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const stamp = (a, pos, s, txt = 'SATILDI') => { if (f >= a - 4) { const k = f < a ? lerp(2.6, 1, M.easeIn(ramp(f, a - 4, a))) : 1 + 0.08 * Math.exp(-(f - a) * 0.3) * Math.cos((f - a) * 1.1); out.push(FX('st' + txt, (p) => T.fxStamp(p, txt), [pos[0], pos[1] - 1.07 * s * k, pos[2]], s * k, { alpha: f < a ? 0.75 : 1, order: 9 })); } };
  const coin = (a, d, from, to, h, id) => { if (f >= a && f < a + d) { const t = (f - a) / d, sq = q(Math.cos((f - a) * 0.55 + id), 1); out.push(FX('coin' + sq, (p) => T.fxCoin(p, sq), [lerp(from[0], to[0], t), lerp(from[1], to[1], t) + h * 4 * t * (1 - t) - 0.13, lerp(from[2], to[2], t)], 0.13)); } };
  if (S.id === 'hook') { stamp(82, [2, 3.35, 0.95], 0.78); stamp(92, [3, 4.65, -1.0], 0.86); stamp(102, [4, 6.3, 0.8], 0.98); }
  if (S.id === 'osman' && f >= 314 && f < 330) { const t = q((f - 314) / 16); out.push(FX('pf' + t, (p) => T.fxPuffBB(p, t), [-0.95, -0.4, 0.5], 0.75)); out.push(FX('pf' + t, (p) => T.fxPuffBB(p, t), [0.95, -0.4, 0.5], 0.75)); }
  if (S.id === 'osman' && f >= 240 && f < 262) { const t = q((f - 240) / 22, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t * 2), [0, 0.65, -0.95], 0.75, { order: 1 })); }
  if (S.id === 'pay') for (let i = 0; i < 9; i++) coin(434 + i * 4, 13, i % 2 ? [0.4, 1.05, 0.72] : [-0.38, 1.05, 0.65], [0, 1.08, 0.12], 0.32, i);
  if (S.id === 'buyer' && f >= 524) { if (f < 556) out.push(FX('ln', (p) => T.fxLines(p), [5.1, 0.62, -1.95], 0.92 * (1 + 0.05 * (f % 4 < 2 ? 1 : 0)), { order: 1 })); const t = q((f % 24) / 24, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t), [5.1, 0.55, -1.5], 0.7)); }
  if (S.id === 'sold') { stamp(628, [0, 6.6, -6.5], 2.7); if (f > 604 && f < 640) { const t = q((f % 20) / 20, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t), [0.2, 0.72, 0.16], 0.42)); } }
  if (S.id === 'tram') stamp(680, [-1.8, 2.75, -0.1], 1.75);
  if (S.id === 'ferry') { stamp(706, [0.4, 1.6, 36], 5.0); for (let i = 0; i < 4; i++) { const t = ((f - 699) / 40 + i / 4) % 1, k = q(t, 1); out.push(FX('sm' + k, (p) => T.fxPuffBB(p, k), [-4 + (f - 699) * 0.16 - 0.9 - t * 4, 5 + t * 4, 18.5], 1.6 + t * 1.8, { order: 3 })); } }
  if (S.id === 'bridge') stamp(733, [-36, 13, 8.6], 11.5);
  if (S.id === 'caught' && f >= 811) { out.push(FX('ln2', (p) => T.fxLines(p, '#ffe27a'), [0.15, 0.64, -0.42], 0.9 * (1 + 0.05 * (f % 4 < 2 ? 1 : 0)), { order: 1 })); }
  if (S.id === 'jail' && f >= 880) out.push(FX('bulb', (p) => T.fxBulb(p), [0.02, 1.62, -0.1], 0.32 * pop(f, 880), { roll: 0.08 * Math.sin(f * 0.3) }));
  if (S.id === 'actor') { const t = q((f % 20) / 20, 1); out.push(FX('sp' + t, (p) => T.fxSpark(p, t), [0.75, 0.6, 0.05], 0.72, { order: 1 })); }
  if (S.id === 'money') {
    const land = [-0.205, 1.045, -0.8];
    for (let i = 0; i < 6; i++) { const a = 1002 + i * 3, y = land[1] - 0.13 + i * 0.016, t = ramp(f, a, a + 14), w = q((f * 0.3 + i) % 6.28, 1); if (f >= a) out.push(FX(t < 1 ? 'bill' + w : 'billr', (p) => T.fxBill(p, t < 1 ? w : 0), [land[0] + (1 - t) * 0.22 * Math.sin(f * 0.25 + i), lerp(2.35, y, t), land[2] + 0.01 * i], 0.2, { roll: (1 - t) * Math.sin(f * 0.3 + i), order: 8 + i })); }
  }
  return out;
};
