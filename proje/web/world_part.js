// ---------- world: 1950s Istanbul (four sets sharing the origin, toggled per shot) ----------
const DECK = 0, WATER = -3.6;
const world = new THREE.Group(); scene.add(world);
const setB = new THREE.Group(), setS = new THREE.Group(), setJ = new THREE.Group(), setC = new THREE.Group();
for (const g of [setB, setS, setJ, setC]) world.add(g);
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
const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = WATER; water.userData.nd = waterNd; water.receiveShadow = false; setB.add(water);
// ---- buildings ----
const facadeCols = ['#f1d9a4', '#e9b98c', '#8cc7c2', '#f4e9cf', '#d98f6d', '#b9cfa5', '#e6c25e'];
const facadeTex = facadeCols.map((col, i) => canvasTex(256, 384, (p, g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 384); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 122, 256, 8); g.fillRect(0, 246, 256, 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 28 + c * 76, y = 32 + r * 122; g.fillStyle = '#fff7e2'; g.fillRect(x - 6, y - 6, 60, 82); g.fillStyle = '#33485a'; g.fillRect(x, y, 48, 70); g.fillStyle = '#6f9aa8'; g.fillRect(x + 4, y + 4, 17, 28); g.fillStyle = '#fff7e2'; g.fillRect(x + 22, y, 4, 70); g.fillRect(x, y + 34, 48, 4); if ((r + c + i) % 4 === 0) { g.fillStyle = '#c9553d'; g.fillRect(x - 8, y + 68, 64, 12); } } }));
const facM = facadeTex.map((t) => toon({ map: t }));
const roofM = M.roof;
const bld = (par, x, y, z, w, d, h, rot, i, flat = false) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; par.add(g); add(box(w, h, d), facM[i % facM.length], 0, h / 2, 0, g);
  if (flat) add(box(w + 0.5, 0.5, d + 0.5), K.cream2, 0, h + 0.2, 0, g); else { const r = add(new THREE.ConeGeometry(0.75, 1, 4), roofM, 0, h + 1.1, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(w, 2.2, d); } return g; };
const cypress = (par, x, y, z, h) => { add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, x, y + 0.5, z, par); const c = add(new THREE.SphereGeometry(1, 10, 10), K.green, x, y + 0.8 + h / 2, z, par); c.scale.set(h * 0.16, h / 2, h * 0.16); };
const mosque = (par, x, y, z, s, rot) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = rot; par.add(g);
  add(box(20, 8, 20), K.cream, 0, 4, 0, g); add(box(14, 4, 14), K.cream, 0, 10, 0, g);
  const dome = (r, X, Y, Z) => { add(new THREE.SphereGeometry(r, 24, 12, 0, 6.2832, 0, 1.5708), K.lead, X, Y, Z, g); add(new THREE.ConeGeometry(r * 0.06, r * 0.4, 6), K.must, X, Y + r * 1.15, Z, g); };
  dome(6.8, 0, 12, 0); for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) dome(4, a, 8, b); for (const a of [-8, 8]) for (const b of [-8, 8]) dome(2.2, a, 8, b);
  for (let i = -3; i <= 3; i++) for (const q of [1, -1]) { add(box(1.2, 3, 0.2), K.win, i * 2.6, 4.2, q * 10.05, g); add(box(0.2, 3, 1.2), K.win, q * 10.05, 4.2, i * 2.6, g); }
  for (const [a, b] of [[12, 12], [-12, 12]]) { add(new THREE.CylinderGeometry(0.9, 1.1, 26, 12), K.cream, a, 13, b, g); add(new THREE.CylinderGeometry(1.6, 1.1, 1, 12), K.cream2, a, 18, b, g); add(new THREE.ConeGeometry(1.1, 6, 12), K.lead, a, 29, b, g); } return g; };
// ---- set B: the bridge ----
const BL = 74, BZ = 5.2;
add(box(BL * 2, 0.5, BZ * 2), K.asphalt, 0, -0.26, 0, setB);
for (const s of [-1, 1]) { add(box(BL * 2, 0.16, 1.7), K.curb, 0, 0.0, s * (BZ - 0.85), setB); add(box(BL * 2, 0.5, 0.3), K.turqD, 0, -0.3, s * (BZ + 0.1), setB); }
for (const z of [-2.35, -1.05]) add(box(BL * 2, 0.04, 0.1), K.rail, 0, 0.01, z, setB, { cast: false });
for (const s of [-1, 1]) { const z = s * (BZ - 0.08);
  add(box(BL * 2, 0.11, 0.14), K.turqD, 0, 1.12, z, setB); add(box(BL * 2, 0.07, 0.08), K.turqD, 0, 0.35, z, setB);
  const ig = new THREE.InstancedMesh(box(0.07, 1.05, 0.07), K.turqD, 295), m4 = new THREE.Matrix4(); for (let i = 0; i < 295; i++) ig.setMatrixAt(i, m4.makeTranslation(-73.5 + i * 0.5, 0.58, z)); ig.castShadow = false; ig.userData.ndSkip = true; setB.add(ig);
  for (let x = -70; x <= 70; x += 3.5) add(box(0.2, 1.3, 0.2), K.turqD, x, 0.6, z, setB);
  for (let x = -63; x <= 70; x += 14) { add(new THREE.CylinderGeometry(0.08, 0.13, 4.6, 8), K.dark, x, 2.3, z, setB); add(box(0.08, 0.08, 1.3), K.dark, x, 4.5, z, setB); for (const q of [-0.6, 0.6]) add(new THREE.SphereGeometry(0.24, 12, 10), K.white, x, 4.3, z + q, setB); }
  // lower deck: shops with awnings on pontoons
  add(box(BL * 2 - 30, 2.3, 0.3), K.cream, 0, -1.65, s * (BZ - 0.6), setB);
  for (let i = 0; i < 20; i++) { const x = -57 + i * 6; add(box(3.4, 1.4, 0.1), K.win, x, -1.75, s * (BZ - 0.42), setB, { cast: false }); const aw = add(box(4.2, 0.1, 1.1), i % 2 ? K.must : K.red, x, -0.85, s * (BZ + 0.05), setB); aw.rotation.x = s * 0.45; }
}
for (let x = -60; x <= 60; x += 12) add(box(7, 1.2, 13), K.dark, x, WATER + 0.35, 0, setB);
// Karaköy (+x): quay, houses climbing the hill, Galata Tower
add(box(400, 4, 700), M.dirt, BL + 200, -2.02, 0, setB, { cast: false }); add(box(400, 4, 420), M.dirt, -BL - 200, -2.02, -40, setB, { cast: false });
const hillAt = (x, z) => 20 * Math.exp(-(((x - 172) / 62) ** 2 + ((z + 6) / 78) ** 2));
{ const g = new THREE.PlaneGeometry(240, 360, 40, 50); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hillAt(a.getX(i) + 180, a.getZ(i)) - 0.6); g.computeVertexNormals(); add(g, K.hill, 180, 0, 0, setB, { cast: false }); }
for (let i = 0; i < 12; i++) for (let j = 0; j < 19; j++) { const x = 88 + i * 9 + rw() * 3, z = -108 + j * 12 + rw() * 4; if (Math.abs(z) < 7 && x < 105) continue; if (Math.hypot(x - 172, z + 6) < 15) continue; bld(setB, x, hillAt(x, z) - 1, z, 7.5 + rw() * 2, 8 + rw() * 3, 7 + rw() * 7, rw() * 0.16 - 0.08, (i * 3 + j * 5) % 7); }
const gt = new THREE.Group(); gt.position.set(172, 18.5, -6); gt.scale.setScalar(1.05); setB.add(gt);
const stoneM = texM(P.stone(4, 38, 26, 72), 5, 4);
add(new THREE.CylinderGeometry(7, 7.6, 30, 28), stoneM, 0, 15, 0, gt); add(new THREE.CylinderGeometry(7.9, 7.2, 1.4, 28), K.cream2, 0, 30, 0, gt); add(new THREE.CylinderGeometry(6.8, 6.8, 5, 28), stoneM, 0, 33, 0, gt); add(new THREE.CylinderGeometry(7.8, 7.8, 0.8, 28), K.cream2, 0, 35.6, 0, gt); add(new THREE.CylinderGeometry(5.6, 5.8, 4, 28), stoneM, 0, 38, 0, gt); add(new THREE.ConeGeometry(7, 13, 28), K.lead, 0, 46.4, 0, gt); add(new THREE.SphereGeometry(0.7, 10, 8), K.must, 0, 53.4, 0, gt);
for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; for (const [y, r, h] of [[33, 6.85, 2.6], [22, 7.25, 2], [38, 5.75, 1.8]]) { const w = add(box(0.2, h, 1.2), K.win, Math.cos(a) * r, y, Math.sin(a) * r, gt, { cast: false }); w.rotation.y = -a; } }
// Eminönü (-x) + far shore skyline
mosque(setB, -112, 0, -26, 1.1, 0.2); for (let i = 0; i < 16; i++) bld(setB, -92 - rw() * 70, 0, 24 + i * 7 - (i > 8 ? 190 : 0), 8, 8, 7 + rw() * 5, 0, i);
{ const h = add(new THREE.SphereGeometry(1, 40, 16), K.hill, -20, WATER - 6, -330, setB, { cast: false }); h.scale.set(230, 44, 70); mosque(setB, -30, 36, -318, 1.7, 0); for (let i = 0; i < 60; i++) { const x = -190 + rw() * 360, z = -285 + rw() * 22; bld(setB, x, WATER, z, 11, 10, 10 + rw() * 14, 0, i); } }
{ const h = add(new THREE.SphereGeometry(1, 40, 16), K.hill, 60, WATER - 6, 420, setB, { cast: false }); h.scale.set(300, 38, 70); }
// tram
const tram = new THREE.Group(); setB.add(tram);
{ const L = 7.6, tt = canvasTex(1024, 256, (p, g) => { g.fillStyle = '#c23a30'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#f7ecd0'; g.fillRect(0, 0, 1024, 130); g.fillStyle = '#e3a92f'; g.fillRect(0, 130, 1024, 12); for (let i = 0; i < 8; i++) { g.fillStyle = '#33485a'; g.fillRect(30 + i * 122, 24, 100, 88); g.fillStyle = '#8fc6cc'; g.fillRect(38 + i * 122, 32, 40, 40); } T.bbText(p, 'KARAKÖY · EMİNÖNÜ', 512, 196, 58, '#f7ecd0', {}); });
  const side = toon({ map: tt }); const front = toon({ map: canvasTex(256, 256, (p, g) => { g.fillStyle = '#c23a30'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7ecd0'; g.fillRect(0, 0, 256, 130); g.fillStyle = '#33485a'; g.fillRect(20, 24, 66, 90); g.fillRect(95, 24, 66, 90); g.fillRect(170, 24, 66, 90); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(128, 188, 26, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#241726'; g.stroke(); }) });
  add(box(L, 2.3, 2.1), [front, front, K.cream, K.dark, side, side], 0, 1.85, 0, tram); add(box(L + 0.3, 0.22, 2.3), K.turqD, 0, 3.1, 0, tram); add(box(L * 0.7, 0.35, 1.3), K.cream, 0, 3.35, 0, tram); add(box(L + 0.8, 0.2, 1.8), K.dark, 0, 0.6, 0, tram);
  for (const x of [-2, -1.1, 1.1, 2]) for (const z of [-0.8, 0.8]) { const w = add(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 16), K.dark, x, 0.4, z, tram); w.rotation.x = Math.PI / 2; } const pole = add(box(3, 0.07, 0.07), K.dark, 0.9, 4.1, 0, tram); pole.rotation.z = 0.42; }
// ferry
const ferry = new THREE.Group(); setB.add(ferry);
{ const sh = new THREE.Shape(); sh.moveTo(-13, -2.4); sh.quadraticCurveTo(-16, 0, -13, 2.4); sh.lineTo(11, 2.6); sh.quadraticCurveTo(16, 1.6, 18, 0); sh.quadraticCurveTo(16, -1.6, 11, -2.6); sh.closePath();
  const hull = (h, m, y, s) => { const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 14 }); g.rotateX(-Math.PI / 2); const x = add(g, m, 0, y, 0, ferry); x.scale.set(s, 1, s); };
  hull(1.6, K.black, -0.5, 1); hull(0.35, K.red, 1.1, 1.02); hull(0.25, K.cream2, 1.45, 1.02);
  const dt = toon({ map: canvasTex(1024, 128, (p, g) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 14; i++) { g.fillStyle = '#33485a'; g.fillRect(22 + i * 72, 28, 46, 62); g.fillStyle = '#8fc6cc'; g.fillRect(27 + i * 72, 33, 18, 28); } }) });
  add(box(20, 2.1, 4.2), [K.white, K.white, K.white, K.white, dt, dt], -1, 2.7, 0, ferry); add(box(21.5, 0.2, 4.9), K.cream2, -1, 3.85, 0, ferry); add(box(14, 1.9, 3.6), [K.white, K.white, K.white, K.white, dt, dt], -1, 4.9, 0, ferry); add(box(16, 0.2, 4.3), K.cream2, -1, 5.95, 0, ferry); add(box(2.6, 1.5, 2.8), K.wood, 5, 6.7, 0, ferry); add(box(3, 0.16, 3.2), K.cream2, 5, 7.5, 0, ferry);
  const f = add(new THREE.CylinderGeometry(0.95, 1.05, 4.4, 18), K.must, -1.5, 8, 0, ferry); f.rotation.z = 0.08; add(new THREE.CylinderGeometry(1.0, 0.97, 0.9, 18), K.black, -1.7, 10.2, 0, ferry); for (const x of [10, -10]) add(new THREE.CylinderGeometry(0.06, 0.08, 6, 6), K.wood, x, 6, 0, ferry); }
// ---- set S: clock-tower square ----
add(new THREE.PlaneGeometry(300, 300), toon({ map: P.tex(P.stone(6, 42, 22, 74, 64, 64), 60, 60) }), 0, 0, -40, setS, { cast: false }).rotation.x = -Math.PI / 2;
const ct = new THREE.Group(); ct.position.set(0, 0, -11); setS.add(ct);
const clockHands = [];
{ const dial = toon({ map: canvasTex(512, 512, (p, g) => { g.fillStyle = '#f7ecd0'; g.fillRect(0, 0, 512, 512); p.ell(256, 256, 238, 238, '#e3a92f', 14); p.ell(256, 256, 204, 204, '#fffaf0', 10); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; T.bbText(p, ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160, 46, '#241726', { font: 'Georgia' }); } }) });
  const tier = (w, h, y, m = K.cream) => { add(box(w, h, w), m, 0, y + h / 2, 0, ct); add(box(w + 0.7, 0.35, w + 0.7), K.cream2, 0, y + h, 0, ct); };
  add(box(7.2, 0.5, 7.2), K.cream2, 0, 0.25, 0, ct); add(box(6.4, 0.5, 6.4), K.cream2, 0, 0.7, 0, ct);
  tier(4.8, 4.2, 0.9); tier(3.9, 3.6, 5.3); tier(3.4, 3.4, 9.1); tier(2.6, 2.6, 12.7); add(new THREE.ConeGeometry(1.7, 1.8, 20), K.lead, 0, 16.4, 0, ct); add(new THREE.SphereGeometry(0.25, 10, 8), K.must, 0, 17.5, 0, ct);
  for (const [w, y] of [[4.8, 0.9], [3.9, 5.3]]) for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.26, 0.3, y < 2 ? 4 : 3.4, 12), K.white, sx * w / 2, y + (y < 2 ? 2 : 1.7), sz * w / 2, ct);
  add(box(1.7, 3, 0.16), K.turqD, 0, 2.4, 2.42, ct); add(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 24, 1), K.must, 0, 3.9, 2.38, ct).rotation.x = Math.PI / 2; add(box(1.1, 2, 0.14), K.turq, 0, 7, 1.98, ct); add(box(0.9, 1.6, 0.14), K.win, 0, 14, 1.32, ct);
  const dm = add(new THREE.CircleGeometry(1.42, 48), dial, 0, 10.8, 1.73, ct); dm.castShadow = false;
  for (const [w, h, z] of [[0.15, 0.72, 1.79], [0.1, 1.08, 1.84]]) { const g = box(w, h, 0.05); g.translate(0, h / 2 - 0.12, 0); const m = add(g, K.black, 0, 10.8, z, ct); clockHands.push(m); } add(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 14), K.must, 0, 10.8, 1.83, ct).rotation.x = Math.PI / 2; }
for (let i = 0; i < 9; i++) { bld(setS, -40 + i * 10, 0, -38 - (i % 3) * 3, 9.6, 9, 9 + rw() * 6, 0, i * 2 + 1); bld(setS, -34 - (i % 2) * 2, 0, -30 + i * 8, 8, 7.6, 9 + rw() * 5, Math.PI / 2, i + 3); bld(setS, 34 + (i % 2) * 2, 0, -30 + i * 8, 8, 7.6, 9 + rw() * 5, -Math.PI / 2, i + 1); }
for (const [x, z, h] of [[-9, -14, 8], [-13, -8, 7], [9.5, -15, 9], [13, -9, 7], [-18, -20, 9], [18, -20, 9]]) cypress(setS, x, 0, z, h);
for (const x of [-6, 6]) { add(new THREE.CylinderGeometry(0.09, 0.14, 4.4, 8), K.dark, x, 2.2, -4, setS); add(new THREE.SphereGeometry(0.34, 14, 10), K.white, x, 4.6, -4, setS); }
const stall = new THREE.Group(); setS.add(stall);
{ add(box(2.1, 0.09, 0.8), K.wood, 0, 0.93, 0, stall); add(box(1.96, 0.8, 0.62), K.turq, 0, 0.5, 0, stall); for (const x of [-0.98, 0.98]) add(box(0.08, 2.5, 0.08), K.woodD, x, 1.25, -0.32, stall);
  const aw = toon({ map: canvasTex(512, 128, (p, g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f7ecd0' : '#e3a92f'; g.fillRect(i * 64, 0, 64, 128); } }) }); const a = add(box(2.4, 0.07, 1.1), aw, 0, 2.52, 0.05, stall); a.rotation.x = 0.3;
  const sg = toon({ map: canvasTex(768, 256, (p, g) => { g.fillStyle = '#f7ecd0'; g.fillRect(0, 0, 768, 256); g.lineWidth = 14; g.strokeStyle = '#c9322c'; g.strokeRect(14, 14, 740, 228); T.bbText(p, 'SAAT AYARI', 384, 88, 98, '#c9322c', { maxW: 660 }); T.bbText(p, '1 LİRA', 384, 184, 82, '#17747a', {}); }) });
  add(box(1.6, 0.54, 0.05), [K.wood, K.wood, K.wood, K.wood, sg, K.wood], 0, 0.5, 0.35, stall); add(new THREE.CylinderGeometry(0.2, 0.13, 0.13, 18), K.must, 0, 1.04, 0.12, stall); }
// ---- set J: the cell ----
{ const st = toon({ map: P.tex(P.stone(12, 188, 16, 56), 2, 2) }); add(box(7, 5, 0.3), st, 0, 2.5, -1.8, setJ); for (const s of [-1, 1]) add(box(0.3, 5, 6), st, s * 2.6, 2.5, 0, setJ); add(box(7, 0.2, 9), K.asphalt, 0, -0.1, 1, setJ);
  add(box(1.3, 1.0, 0.1), C_('#bfeef0'), 0.72, 2.75, -1.62, setJ); for (let i = 0; i < 4; i++) add(box(0.07, 1.0, 0.1), K.dark, 0.27 + i * 0.3, 2.75, -1.52, setJ); add(box(1.5, 0.12, 0.3), K.curb, 0.72, 2.2, -1.55, setJ);
  for (let i = -5; i <= 4; i++) add(new THREE.CylinderGeometry(0.045, 0.045, 4, 10), K.dark, i * 0.66 + 0.33, 2, 0.45, setJ); for (const y of [0.35, 2.5]) add(box(5, 0.12, 0.12), K.dark, 0, y, 0.45, setJ); add(box(1.6, 0.14, 0.7), K.woodD, -1.6, 0.55, -1.3, setJ); }
// ---- set C: the classroom ----
{ add(box(9, 5, 0.3), C_('#f2dfb0'), 0, 2.5, -2.2, setC); add(box(9, 1.1, 0.36), K.turqD, 0, 0.55, -2.19, setC); add(box(9, 0.2, 12), toon({ map: P.tex(P.planks(3), 3, 3) }), 0, -0.1, 2, setC); for (const s of [-1, 1]) add(box(0.3, 5, 12), C_('#ead29a'), s * 4, 2.5, 3, setC);
  const bt = toon({ map: canvasTex(1024, 768, (p, g) => { g.fillStyle = '#235f57'; g.fillRect(0, 0, 1024, 768); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,.035)'; g.beginPath(); g.ellipse(rw() * 1024, rw() * 768, 60 + rw() * 160, 20 + rw() * 40, rw(), 0, 7); g.fill(); }
    const ch = '#fdf8ea', o = { font: 'Segoe Print' }; T.bbText(p, 'DERS 1', 512, 92, 92, '#ffd968', o); T.bbText(p, 'KÖPRÜ NASIL SATILIR?', 512, 214, 74, ch, { ...o, maxW: 920 });
    p.stroke([[130, 520], [894, 520]], 9, ch); p.stroke([[130, 545], [894, 545]], 6, ch); for (let i = 0; i < 5; i++) p.arc(230 + i * 141, 630, 62, 80, 180, 360, 8, ch); for (let i = 0; i < 16; i++) p.stroke([[145 + i * 49, 520], [145 + i * 49, 478]], 5, ch); p.stroke([[130, 478], [894, 478]], 6, ch);
    p.stroke([[330, 430], [330, 320], [694, 320], [694, 430], [330, 430]], 7, '#ffd968'); T.bbText(p, 'SATILIK', 512, 377, 74, '#ffd968', { ...o, maxW: 330 }); for (let x = 90; x < 930; x += 90) p.arc(x + 45, 712, 42, 14, 180, 360, 5, '#8fd6d8'); }) });
  add(box(3.7, 2.66, 0.08), K.wood, 0, 2.35, -1.98, setC); add(box(3.45, 2.42, 0.06), [K.wood, K.wood, K.wood, K.wood, bt, K.wood], 0, 2.35, -1.94, setC); add(box(3.2, 0.08, 0.2), K.woodD, 0, 1.0, -1.88, setC); }
const desk = new THREE.Group(); setC.add(desk); { add(box(1.15, 0.08, 0.6), K.wood, 0, 0.88, 0, desk); for (const x of [-0.5, 0.5]) add(box(0.08, 0.88, 0.5), K.woodD, x, 0.44, 0, desk); add(box(0.44, 0.03, 0.3), K.white, 0, 0.94, 0.02, desk); add(box(1.0, 0.4, 0.05), K.wood, 0, 0.62, 0.24, desk); }
