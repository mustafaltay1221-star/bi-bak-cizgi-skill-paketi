// ---------- world: river Scheldt, 1784 (R river, D deck = R with the near rail off, P palace, M museum) ----------
const DECK = 0, WATER = -3.6;
const world = new THREE.Group(); scene.add(world);
const setR = new THREE.Group(), setP = new THREE.Group(), setM = new THREE.Group();
for (const g of [setR, setP, setM]) world.add(g);
const C_ = (c) => toon({ color: c });
const K = { cream: C_('#f4e6c3'), cream2: C_('#e6cf9c'), turq: C_('#2aa5a5'), turqD: C_('#17747a'), must: C_('#e3a92f'), red: C_('#c23a30'), dark: C_('#33303c'), lead: C_('#7fa3ab'), wood: C_('#9a6238'), woodD: C_('#6d4229'),
  asphalt: C_('#a99c8c'), curb: C_('#d8ccb2'), rail: C_('#4d5a62'), glass: C_('#9fdbe0'), win: C_('#3b4a5c'), white: C_('#fbf6e8'), hill: C_('#7fae6a'), green: C_('#4f8a5a'), black: C_('#2a2c36') };
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(new T.Pen(c.getContext('2d')), c.getContext('2d')); const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const rw = P.rng(77);
// ---- water ----
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.14,.22) + vec2(t*.2, 0.);
      float n = noise(p)*.6 + noise(p*2.3+7.)*.4; vec3 c = mix(deep, shal, smoothstep(.3,.7,n));
      float s = smoothstep(.74,.78, noise(vW.xz*vec2(.12,.75) + vec2(t*.35, 0.))); c = mix(c, glint, s*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }` });
const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = WATER; water.userData.nd = waterNd; water.receiveShadow = false; setR.add(water);

// ---- banks, Dutch houses, windmills ----
const deckTex = () => toon({ map: P.tex(P.planks(5), 0.32, 0.32) }); const deckM = deckTex();
const cloudy = C_('#e9dcc0'), sailM = toon({ color: '#f8efd8', side: THREE.DoubleSide }), brick = ['#c0563f', '#d98f6d', '#e9c47a', '#8cb0a8', '#f1e3c2'];
const facM = brick.map((col, i) => toon({ map: canvasTex(256, 384, (p, g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 384); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 26 + c * 76, y = 30 + r * 118; if (r === 2 && c === 1) { g.fillStyle = '#2f6b5c'; g.fillRect(x, y - 4, 52, 110); continue; } g.fillStyle = '#fff7e2'; g.fillRect(x - 6, y - 6, 60, 82); g.fillStyle = '#33485a'; g.fillRect(x, y, 48, 70); g.fillStyle = '#fff7e2'; g.fillRect(x + 22, y, 4, 70); g.fillRect(x, y + 34, 48, 4); g.fillStyle = i % 2 ? '#2f6b5c' : '#e07b2a'; g.fillRect(x - 14, y, 9, 70); g.fillRect(x + 53, y, 9, 70); } }) }));
const plainM = brick.map((c) => C_(c));
const gable = (x, z, h, rot, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; setR.add(g); const w = 6.5; add(box(w, h, 8), facM[i % 5], 0, h / 2, 0, g);
  for (let k = 0; k < 4; k++) add(box(w * (0.9 - k * 0.22), 1, 0.7), plainM[i % 5], 0, h + 0.5 + k, 3.6, g); const r = add(new THREE.ConeGeometry(0.72, 1, 4), M.roof, 0, h + 1.7, -0.4, g); r.rotation.y = Math.PI / 4; r.scale.set(w, 3.4, 7.6); };
const bank = (z, d) => { add(box(700, 4, d), K.hill, 0, -2.2, z, setR, { cast: false }).userData.nd = waterNd; };
bank(-150, 200); add(box(700, 1.2, 3), K.curb, 0, -2.9, -49.5, setR, { cast: false }); bank(190, 200);
for (let i = 0; i < 34; i++) { const x = -150 + i * 9.3 + rw() * 2; if (Math.abs(x + 4) < 9 || Math.abs(x - 40) < 9) continue; gable(x, -58 - rw() * 3, 6 + rw() * 5, 0, (i * 3) % 5); if (i % 2) gable(x + 3, -76 - rw() * 6, 9 + rw() * 5, 0, (i * 3 + 2) % 5); }
const mills = [];
const mill = (x, z, s, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rot; setR.add(g);
  add(new THREE.CylinderGeometry(2.2, 3.4, 9, 10), K.cream, 0, 4.5, 0, g); add(new THREE.CylinderGeometry(3.7, 3.7, 0.3, 14), K.wood, 0, 3.2, 0, g); add(new THREE.SphereGeometry(2.35, 14, 8, 0, 6.2832, 0, 1.5708), K.red, 0, 9, 0, g); add(box(1.2, 2.2, 0.2), K.turqD, 0, 1.2, 3.35, g); add(box(0.9, 1.1, 0.2), K.win, 0, 6.4, 2.75, g);
  const b = new THREE.Group(); b.position.set(0, 9.3, 3); g.add(b); add(new THREE.CylinderGeometry(0.4, 0.4, 1, 10), K.dark, 0, 0, -0.3, b).rotation.x = Math.PI / 2;
  for (let k = 0; k < 4; k++) { const a = new THREE.Group(); a.rotation.z = k * Math.PI / 2; b.add(a); add(box(0.22, 7.6, 0.2), K.woodD, 0, 3.8, 0, a); add(box(1.5, 5.6, 0.08), K.white, 0.82, 4.6, 0, a); for (let j = 0; j < 5; j++) add(box(1.5, 0.12, 0.12), K.woodD, 0.82, 2.4 + j * 1.1, 0.06, a); } mills.push(b); };
mill(-4, -58, 1.35); mill(40, -60, 1.5); mill(-86, -70, 1.7); mill(118, -58, 1.4); mill(-48, -92, 1.6); mill(76, 100, 1.4, Math.PI);
for (let i = 0; i < 40; i++) { const x = -200 + rw() * 400, z = -95 - rw() * 90; add(new THREE.CylinderGeometry(0.3, 0.4, 3, 6), M.trunk, x, 1, z, setR); const c = add(new THREE.SphereGeometry(1, 10, 8), K.green, x, 5, z, setR); c.scale.set(3, 4, 3); }
{ const g = new THREE.Group(); g.position.set(17, 0, -84); setR.add(g); add(box(9, 16, 9), plainM[0], 0, 8, 0, g); add(new THREE.ConeGeometry(6.4, 15, 4), K.lead, 0, 23.5, 0, g).rotation.y = Math.PI / 4; add(new THREE.SphereGeometry(0.5, 8, 8), K.must, 0, 31.3, 0, g); }
// ---- ships ----
const flagTex = (cols) => toon({ side: THREE.DoubleSide, map: canvasTex(96, 96, (p, g) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 96 / cols.length, 96, 96 / cols.length + 1); })) });
const outline = (k = 1) => { const s = new THREE.Shape(), S = (x, y) => [(x - 0) * (k === 1 ? 1 : 0.982), y * k]; s.moveTo(...S(-13, -2.7)); s.lineTo(...S(-13, 2.7)); s.quadraticCurveTo(...S(-4, 3.7), ...S(4, 3.4)); s.quadraticCurveTo(...S(11, 2.7), ...S(15, 0)); s.quadraticCurveTo(...S(11, -2.7), ...S(4, -3.4)); s.quadraticCurveTo(...S(-4, -3.7), ...S(-13, -2.7)); return s; };
const layer = (sh, h, m, y, par, s = 1) => { const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 14 }); g.rotateX(-Math.PI / 2); const x = add(g, m, 0, y, 0, par); x.scale.set(s, 1, s); return x; };
const sail = (w, h, bulge) => { const g = new THREE.PlaneGeometry(w, h, 12, 8), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / w * 2, v = a.getY(i) / h * 2; a.setZ(i, bulge * (1 - u * u) * (1 - 0.6 * v * v)); a.setX(i, a.getX(i) * (1 - 0.1 * v)); } g.computeVertexNormals(); g.rotateY(Math.PI / 2); return g; };
const makeShip = (hullC, stripe, flagCols) => { const g = new THREE.Group(); setR.add(g); const o = outline(), hc = C_(hullC), sc = C_(stripe);
  layer(o, 1.6, K.black, -4.4, g, 0.93); layer(o, 1.0, hc, -2.8, g, 0.97); layer(o, 0.9, sc, -1.8, g, 0.99); layer(o, 0.88, hc, -0.9, g, 1);
  layer(o, 0.02, deckM, -0.02, g, 0.985);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { add(box(0.9, 0.62, 0.12), K.dark, -9 + i * 3, -1.35, s * (3.42 - 0.06 * Math.abs(i - 3)), g, { cast: false }); const c = add(new THREE.CylinderGeometry(0.17, 0.2, 1, 10), K.black, -9 + i * 3, -1.35, s * 3.6, g); c.rotation.x = Math.PI / 2; }
  const ring = outline(); ring.holes.push(outline(0.95)); const rail = new THREE.Group(); g.add(rail); layer(ring, 0.85, hc, 0, rail); layer(ring, 0.1, K.must, 0.85, rail, 1.012);
  const far = new THREE.Group(); g.add(far); add(box(27, 0.85, 0.16), hc, 0, 0.42, -3.35, far); add(box(27, 0.1, 0.3), K.must, 0, 0.9, -3.35, far); for (let x = -12; x <= 12; x += 1.5) add(box(0.14, 0.85, 0.1), sc, x, 0.42, -3.24, far);
  add(box(3.6, 1.9, 5), hc, -11.3, 0.95, 0, g); add(box(3.9, 0.16, 5.3), K.must, -11.3, 1.95, 0, g); for (const z of [-1.5, 0, 1.5]) add(box(0.1, 0.9, 0.9), C_('#ffe39a'), -13.12, 1.05, z, g); for (const z of [-1.3, 1.3]) add(box(0.1, 1.1, 0.8), K.win, -9.46, 0.9, z, g);
  const sails = new THREE.Group(); g.add(sails);
  for (const [x, h] of [[-8, 14], [-2.7, 18], [6.2, 15]]) { add(new THREE.CylinderGeometry(0.13, 0.26, h, 10), K.wood, x, h / 2, 0, g); add(new THREE.CylinderGeometry(0.8, 0.5, 0.5, 12), K.woodD, x, h * 0.72, 0, g); let y = 4.6; for (const [w, hh] of [[8.6, h * 0.28], [7, h * 0.23], [5, h * 0.16]]) { const q = new THREE.Group(); q.position.set(x + 0.25, y + hh / 2, 0); q.rotation.y = 0.62; sails.add(q); add(sail(w, hh, 1.1), sailM, 0, 0, 0, q, { cast: false }); const yd = add(new THREE.CylinderGeometry(0.09, 0.09, w * 0.98, 8), K.woodD, -0.05, hh / 2, 0, q, { cast: false }); yd.rotation.x = Math.PI / 2; y += hh + 0.25; } }
  const bs = add(new THREE.CylinderGeometry(0.1, 0.2, 9, 8), K.wood, 17, 2.2, 0, sails); bs.rotation.z = -1.1;
  const tri = (a, b, c) => { const s = new THREE.Shape(); s.moveTo(...a); s.lineTo(...b); s.lineTo(...c); add(new THREE.ShapeGeometry(s), sailM, 0, 0, 0, sails, { cast: false }); }; tri([20.4, 4], [7.2, 12], [10.5, 3.2]); tri([17, 2.6], [6.9, 8.4], [9, 2]); tri([-8.2, 3], [-8.2, 10], [-15, 4]);
  const ft = flagTex(flagCols); const f1 = add(new THREE.PlaneGeometry(3, 2), ft, -4.3, 18.3, 0, g, { cast: false }); const f2 = add(new THREE.PlaneGeometry(4, 2.6), ft, -15.4, 5.2, 0, g, { cast: false }); add(new THREE.CylinderGeometry(0.07, 0.07, 5, 6), K.woodD, -13.4, 4.2, 0, g);
  g.userData = { rail, far, sails }; return g; };
const AUS = ['#c9322c', '#fbf6e8', '#c9322c'], NED = ['#c9322c', '#fbf6e8', '#2b4a7c'];
const louis = makeShip('#7a3b30', '#f1dba6', AUS), ship3 = makeShip('#6b4a34', '#e6cf9c', AUS), ship4 = makeShip('#5b3f4c', '#eed9b0', AUS), dolf = makeShip('#24505a', '#e07b2a', NED);
// ---- props ----
const ironM = C_('#565264'), ironL = C_('#77738a');
const pot = new THREE.Group(); world.add(pot); const lathe = (pts, m, par, y = 0, seg = 36) => { const x = add(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m, 0, y, 0, par); return x; };
ironM.side = THREE.DoubleSide; lathe([[0, -0.36], [0.26, -0.34], [0.44, -0.2], [0.5, 0], [0.47, 0.2], [0.42, 0.32]], ironM, pot); add(new THREE.TorusGeometry(0.43, 0.045, 10, 36), ironL, 0, 0.33, 0, pot).rotation.x = Math.PI / 2;
for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; const l = add(new THREE.CylinderGeometry(0.05, 0.035, 0.24, 8), ironM, Math.cos(a) * 0.3, -0.38, Math.sin(a) * 0.3, pot); l.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * -0.3); } for (const s of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.1, 0.028, 8, 16), ironL, s * 0.53, 0.16, 0, pot); }
const potSoup = add(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 30), C_('#ec8a2c'), 0, 0.29, 0, pot); for (const [x, z, c] of [[0.15, 0.1, '#f07a2a'], [-0.17, 0.05, '#8fbf4a'], [0.02, -0.18, '#f7e3b0']]) add(new THREE.SphereGeometry(0.07, 8, 6), C_(c), x, 0.02, z, potSoup);
const fire = new THREE.Group(); world.add(fire); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; const s = add(new THREE.SphereGeometry(0.13, 8, 6), K.asphalt, Math.cos(a) * 0.52, 0.09, Math.sin(a) * 0.46, fire); s.scale.y = 0.8; } for (const a of [0.4, 1.6, 2.7]) { const l = add(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), K.woodD, 0, 0.1, 0, fire); l.rotation.set(Math.PI / 2, 0, a); }
[[0, 0.12, 0.42, '#f08a2c'], [-0.2, 0.2, 0.34, '#f08a2c'], [0.2, 0.2, 0.36, '#f08a2c'], [0, 0.26, 0.26, '#ffd34a'], [-0.28, 0.04, 0.24, '#ffd34a'], [0.29, 0.05, 0.25, '#ffd34a']].forEach(([x, z, h, c], i) => { const m = add(new THREE.ConeGeometry(h * 0.33, h, 8), new THREE.MeshBasicMaterial({ color: c }), x, 0.1 + h / 2, z, fire, { cast: false }); m.userData.fl = i + 1; });
const ball = new THREE.Group(); world.add(ball); add(new THREE.SphereGeometry(0.17, 28, 20), C_('#3a3744'), 0, 0, 0, ball); { const m = add(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: '#d9d6e6' }), -0.06, 0.1, 0.125, ball, { cast: false }); m.userData.ndSkip = true; }
const gun = new THREE.Group(); world.add(gun); { const br = new THREE.Group(); br.position.set(0, 0.82, 0); br.rotation.z = -0.1; gun.add(br); const L = lathe([[0, 0], [0.2, 0.02], [0.24, 0.1], [0.23, 0.5], [0.18, 0.55], [0.16, 1.5], [0.2, 1.54], [0.21, 1.68], [0.12, 1.7], [0.1, 1.4]], C_('#8a7a3a'), br); L.rotation.z = Math.PI / 2; L.position.x = 0.55; add(new THREE.SphereGeometry(0.1, 12, 8), C_('#8a7a3a'), 0.65, 0, 0, br);
  for (const z of [-0.27, 0.27]) { add(box(1.3, 0.34, 0.12), K.red, 0.05, 0.58, z, gun); add(box(0.7, 0.24, 0.12), K.red, 0.3, 0.8, z, gun); for (const x of [-0.42, 0.46]) { const w = add(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 20), K.woodD, x, 0.27, z * 1.45, gun); w.rotation.x = Math.PI / 2; const h = add(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), K.must, x, 0.27, z * 1.45, gun); h.rotation.x = Math.PI / 2; } } }
const barrel = new THREE.Group(); world.add(barrel); lathe([[0, 0], [0.27, 0], [0.34, 0.4], [0.27, 0.8], [0, 0.8]], K.wood, barrel); for (const [y, r] of [[0.14, 0.31], [0.62, 0.32]]) add(new THREE.TorusGeometry(r, 0.022, 8, 30), ironL, 0, y, 0, barrel).rotation.x = Math.PI / 2;
// the closed river mouth: chain of barrels + sign
const barrier = new THREE.Group(); setR.add(barrier);
for (let i = -11; i <= 11; i++) { const z = i * 4; if (i === 0) continue; const b = add(new THREE.CylinderGeometry(0.75, 0.75, 1.9, 16), i % 2 ? K.red : K.white, 0, WATER + 0.25, z, barrier); b.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.13, 0.13, 2.3, 8), ironL, 0, WATER + 0.3, z + 2, barrier).rotation.x = Math.PI / 2; }
for (const z of [-2.1, 2.1]) add(new THREE.CylinderGeometry(0.16, 0.2, 9, 10), K.wood, 0, 0.6, z, barrier); add(box(2.6, 0.5, 6), K.woodD, 0, WATER + 0.25, 0, barrier);
{ const g = new THREE.Group(); g.position.set(0, 0, 0); barrier.add(g); }
const board = new THREE.Group(); setR.add(board); { const sg = toon({ map: canvasTex(1024, 512, (p, g) => { g.fillStyle = '#f7ecd0'; g.fillRect(0, 0, 1024, 512); g.lineWidth = 30; g.strokeStyle = '#c9322c'; g.strokeRect(26, 26, 972, 460); T.bbText(p, 'KAPALI', 512, 270, 250, '#c9322c', { maxW: 860 }); }) }); add(box(0.24, 2.5, 5), [K.wood, sg, K.wood, K.wood, K.wood, K.wood], 0, 0, 0, board); add(box(0.5, 0.24, 5.4), K.turqD, 0, 1.35, 0, board); }
const boat = new THREE.Group(); barrier.add(boat); boat.position.set(-7, WATER, 2.0); { const s = new THREE.Shape(); s.moveTo(-1.6, -0.62); s.quadraticCurveTo(0, -0.9, 1.7, 0); s.quadraticCurveTo(0, 0.9, -1.6, 0.62); s.closePath(); const b = layer(s, 0.75, K.turq, -0.1, boat); b.rotation.y = Math.PI / 2; const c = layer(s, 0.1, K.must, 0.65, boat, 1.05); c.rotation.y = Math.PI / 2; }
// ---- set P: the palace ----
const toys = [];
{ const wall = toon({ map: canvasTex(1024, 768, (p, g) => { g.fillStyle = '#8f2f3a'; g.fillRect(0, 0, 1024, 768); g.fillStyle = '#a8404a'; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 64, 768); g.fillStyle = '#d9a441'; for (let x = 32; x < 1024; x += 64) for (let y = 40; y < 768; y += 96) { g.beginPath(); g.ellipse(x, y + (x % 128 === 32 ? 0 : 48), 7, 13, 0, 0, 7); g.fill(); } }) });
  add(box(9, 5.4, 0.3), wall, 0, 2.7, -2.4, setP); add(box(9, 1, 0.4), K.cream, 0, 0.5, -2.38, setP); add(box(9, 0.12, 0.5), K.must, 0, 1.03, -2.36, setP); add(box(9, 0.2, 12), toon({ map: P.tex(P.planks(3), 3, 3) }), 0, -0.1, 2, setP);
  add(box(1.5, 2.6, 0.1), K.must, 1.15, 2.75, -2.22, setP); add(box(1.26, 2.36, 0.1), C_('#bfeef0'), 1.15, 2.75, -2.18, setP); add(box(0.07, 2.4, 0.1), K.white, 1.15, 2.75, -2.12, setP); for (const y of [2.3, 3.1]) add(box(1.3, 0.07, 0.1), K.white, 1.15, y, -2.12, setP); for (const s of [-1, 1]) { const c = add(new THREE.CylinderGeometry(0.17, 0.24, 3, 10), K.turqD, 1.15 + s * 0.86, 2.6, -2.02, setP); } add(box(1.7, 0.1, 0.3), K.must, 1.15, 1.42, -2.1, setP);
  const pic = toon({ map: canvasTex(256, 320, (p, g) => { g.fillStyle = '#2f6b5c'; g.fillRect(0, 0, 256, 320); p.ell(128, 270, 90, 80, '#e3a92f', 8); p.ell(128, 150, 60, 66, '#ffdcb8', 8); p.ell(128, 96, 70, 34, '#f4efe4', 8); p.dot(108, 150, 7); p.dot(148, 150, 7); p.stroke([[110, 184], [146, 184]], 7); }) }); add(box(1.25, 1.5, 0.1), K.must, -1.05, 2.9, -2.22, setP); add(box(1.05, 1.3, 0.08), [K.must, K.must, K.must, K.must, pic, K.must], -1.05, 2.9, -2.16, setP);
  const map = toon({ map: canvasTex(1024, 512, (p, g) => { g.fillStyle = '#efdcab'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#9cc27a'; g.fillRect(40, 40, 944, 150); g.fillRect(40, 330, 944, 142); g.fillStyle = '#58b4bd'; g.beginPath(); g.moveTo(40, 220); g.bezierCurveTo(300, 150, 600, 300, 984, 200); g.lineTo(984, 350); g.bezierCurveTo(600, 420, 300, 260, 40, 310); g.fill(); g.lineWidth = 14; g.strokeStyle = '#c9322c'; g.beginPath(); g.moveTo(830, 200); g.lineTo(910, 330); g.moveTo(910, 200); g.lineTo(830, 330); g.stroke(); }) });
  const tb = new THREE.Group(); tb.position.set(0, 0, 0.55); setP.add(tb); add(box(2.6, 0.1, 1), K.wood, 0, 0.88, 0, tb); add(box(2.4, 0.7, 0.8), K.turqD, 0, 0.45, 0, tb); add(box(2.66, 0.1, 0.06), K.must, 0, 0.86, 0.5, tb); for (const x of [-0.8, 0, 0.8]) add(box(0.6, 0.42, 0.04), K.must, x, 0.45, 0.4, tb); for (const x of [-0.8, 0, 0.8]) add(box(0.5, 0.32, 0.05), K.turq, x, 0.45, 0.41, tb); add(box(2.1, 0.02, 0.86), [K.cream, K.cream, map, K.cream, K.cream, K.cream], 0, 0.94, 0, tb);
  for (const [x, z] of [[-0.62, 0.22], [-0.3, 0.3], [0.62, 0.2]]) { const t = new THREE.Group(); t.position.set(x, 0.97, z); tb.add(t); const h = add(new THREE.CylinderGeometry(0.1, 0.06, 0.08, 4), x > 0 ? C_('#e07b2a') : K.red, 0, 0.03, 0, t); h.scale.x = 1.6; add(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6), K.woodD, 0, 0.16, 0, t); add(box(0.16, 0.15, 0.015), K.white, 0, 0.2, 0.01, t); toys.push(t); } }
// ---- set M: the museum ----
{ add(box(9, 6, 0.3), C_('#2f7d7f'), 0, 3, -2.4, setM); add(box(9, 0.9, 0.4), K.cream, 0, 0.45, -2.38, setM); add(box(9, 0.12, 0.5), K.must, 0, 0.93, -2.36, setM); add(box(9, 0.2, 12), toon({ map: P.tex(P.planks(3), 3, 3) }), 0, -0.1, 2, setM);
  const sea = toon({ map: canvasTex(512, 320, (p, g) => { g.fillStyle = '#d8f0ee'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#35a0a8'; g.fillRect(0, 210, 512, 110); for (const [x, c, d] of [[140, '#7a3b30', 1], [370, '#24505a', -1]]) { p.poly([[x - 70, 200], [x + 74, 200], [x + 52, 240], [x - 54, 240]], c, 7); p.stroke([[x, 200], [x, 70]], 8); p.poly([[x + 4 * d, 80], [x + 62 * d, 178], [x + 4 * d, 184]], '#fbf6e8', 6); p.poly([[x - 6 * d, 96], [x - 52 * d, 180], [x - 6 * d, 184]], '#fbf6e8', 6); } p.dot(256, 150, 11); }) });
  for (const x of [-1.25, 1.3]) { add(box(1.5, 1.05, 0.1), K.must, x, 3.05, -2.2, setM); add(box(1.3, 0.85, 0.08), [K.must, K.must, K.must, K.must, sea, K.must], x, 3.05, -2.15, setM); }
  const pl = toon({ map: canvasTex(1024, 640, (p, g) => { g.fillStyle = '#e9c25a'; g.fillRect(0, 0, 1024, 640); g.lineWidth = 16; g.strokeStyle = '#7a5418'; g.strokeRect(26, 26, 972, 588); T.bbText(p, 'TENCERE', 512, 180, 190, '#3a2420', { maxW: 880 }); T.bbText(p, 'SAVAŞI', 512, 368, 190, '#c9322c', { maxW: 880 }); T.bbText(p, '1784', 512, 530, 110, '#3a2420', {}); }) });
  add(box(1.5, 0.14, 1.2), K.cream2, 0, 0.07, 0, setM); add(box(1.3, 0.94, 1.0), K.white, 0, 0.6, 0, setM); add(box(1.45, 0.1, 1.15), K.cream2, 0, 1.1, 0, setM); add(box(1.18, 0.74, 0.04), [K.must, K.must, K.must, K.must, pl, K.must], 0, 0.6, 0.53, setM); }
const cloth = new THREE.Group(); world.add(cloth); { const g = new THREE.LatheGeometry([[0, 2.12], [0.3, 2.1], [0.62, 2.0], [0.84, 1.78], [0.92, 1.4], [1.08, 1.14], [1.15, 0.6], [1.24, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 72), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = a.getY(i), t = Math.atan2(z, x), k = 1 + 0.09 * Math.sin(t * 9) * Math.max(0, (1.9 - y) / 1.9); a.setX(i, x * k); a.setZ(i, z * k); } g.computeVertexNormals(); add(g, toon({ color: '#c9322c', side: THREE.DoubleSide }), 0, 0, 0, cloth); }
