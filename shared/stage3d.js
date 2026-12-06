/* Headliner shared 3D (three.js r128). Stylised figures and themed sets built from primitives.
   S3.mount(el, preset, { cast: [look...], title, sub, year, logo, grid, positions, tint }) -> handle
   handle.dispose(), handle.setPositions([[col,row],...], seconds) for the dance preset.
   Every mount owns its geometries, materials and textures and frees them on dispose. */
(function () {
const S3 = window.S3 = { ok: null };
S3.available = () => {
  if (!window.THREE) return false;
  if (S3.ok !== null) return S3.ok;
  try { const c = document.createElement('canvas'); S3.ok = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { S3.ok = false; }
  if (window.HL && HL.store.get('hl-3d', true) === false) S3.ok = false;
  return S3.ok;
};
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

S3.SKINS = ['#f6d7c3', '#eebd9a', '#d9a07a', '#b97c55', '#8d5a3b', '#5e3b26'];
S3.HAIRS = ['short', 'long', 'bob', 'bun', 'pony', 'curly', 'buzz', 'waves'];
S3.HAIRCOL = ['#16110d', '#3b2516', '#6b4226', '#a8742f', '#e2c27a', '#b8b8b8', '#c2452f', '#e58fb1'];
S3.randomLook = (o = {}) => Object.assign({
  skin: S3.SKINS[Math.floor(Math.random() * S3.SKINS.length)], hair: S3.HAIRS[Math.floor(Math.random() * S3.HAIRS.length)],
  hairColor: S3.HAIRCOL[Math.floor(Math.random() * 5)], top: 'tee', topColor: '#' + Math.floor(rnd(.2, .9) * 0xffffff).toString(16).padStart(6, '0'),
  bottom: Math.random() < .3 ? 'skirt' : 'pants', bottomColor: '#222630', age: 26
}, o);

function makeCtx() {
  const C = { geos: [], mats: [], texs: [] };
  C.mat = (color, o = {}) => {
    let m;
    if (o.basic) m = new THREE.MeshBasicMaterial({ color, transparent: o.opacity != null, opacity: o.opacity != null ? o.opacity : 1, side: o.side || THREE.FrontSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.add, map: o.map || null });
    else m = new THREE.MeshStandardMaterial({ color, roughness: o.rough != null ? o.rough : .7, metalness: o.metal || 0, emissive: o.emissive || 0, emissiveIntensity: o.ei || 1, side: o.side || THREE.FrontSide, map: o.map || null, transparent: o.opacity != null, opacity: o.opacity != null ? o.opacity : 1 });
    C.mats.push(m); return m;
  };
  C.geo = (kind, ...a) => { const g = new THREE[kind](...a); C.geos.push(g); return g; };
  C.mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
  C.box = (w, h, d, m, x, y, z) => C.mesh(C.geo('BoxGeometry', w, h, d), m, x, y, z);
  C.cyl = (r0, r1, h, m, x, y, z, s = 18, open = false) => C.mesh(C.geo('CylinderGeometry', r0, r1, h, s, 1, open), m, x, y, z);
  C.sph = (r, m, x, y, z, s = 16) => C.mesh(C.geo('SphereGeometry', r, s, Math.max(8, s * .7 | 0)), m, x, y, z);
  C.grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
  C.tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); C.texs.push(t); return t; };
  C.seg = (len, r0, r1, m) => { const g = new THREE.Group(); g.add(C.cyl(r0, r1, len, m, 0, -len / 2, 0, 12)); g.add(C.sph(r0, m, 0, 0, 0, 10)); g.add(C.sph(r1, m, 0, -len, 0, 10)); return g; };
  return C;
}

// ------------------------------------------------------------------ figure
function figure(C, look) {
  look = Object.assign({ skin: '#e6b48f', hair: 'short', hairColor: '#2b1d14', top: 'tee', topColor: '#3b6fd8', bottom: 'pants', bottomColor: '#24262e', shoes: '#141414', age: 26 }, look || {});
  const age = look.age || 26;
  const k = age < 17 ? .56 + .44 * Math.max(0, age - 6) / 11 : 1;
  const hk = age < 17 ? 1 + .25 * (1 - (k - .56) / .44) : 1;
  const root = C.grp(); const body = C.grp(); body.scale.setScalar(k); root.add(body);
  const skin = C.mat(look.skin, { rough: .6 }), top = C.mat(look.topColor, { rough: .75 }), bot = C.mat(look.bottomColor, { rough: .8 });
  const hairM = C.mat(look.hairColor, { rough: .5 }), shoe = C.mat(look.shoes || '#141414', { rough: .4 }), dark = C.mat('#141018', { rough: .3 });
  const hipY = .84, P = {};
  // legs
  const legs = [];
  [.088, -.088].forEach((sx, i) => {
    const hip = C.grp(sx, hipY, 0); const up = C.seg(.41, .072, .058, bot); hip.add(up);
    const knee = C.grp(0, -.41, 0); hip.add(knee); knee.add(C.seg(.38, .056, .045, look.bottom === 'shorts' ? skin : bot));
    const sh = C.box(.1, .07, .2, shoe, 0, -.4, .04); knee.add(sh);
    body.add(hip); legs.push({ hip, knee });
  });
  P.legL = legs[0]; P.legR = legs[1];
  const upper = C.grp(0, hipY, 0); body.add(upper); P.upper = upper;
  upper.add(C.cyl(.155, .165, .16, bot, 0, 0, 0));
  const torso = C.cyl(.19, .155, .5, top, 0, .3, 0); torso.scale.z = .72; upper.add(torso);
  const sh = C.sph(.19, top, 0, .53, 0); sh.scale.set(1.05, .38, .74); upper.add(sh);
  if (look.top === 'suit' || look.top === 'tux') { upper.add(C.box(.09, .36, .02, C.mat('#f4f2ee'), 0, .36, .145)); upper.add(C.box(.035, .26, .022, C.mat(look.top === 'tux' ? '#111' : (look.tie || '#8a1c2b')), 0, .38, .152)); }
  if (look.top === 'sparkle') { torso.material = C.mat(look.topColor, { metal: .7, rough: .25 }); }
  if (look.bottom === 'gown' || look.bottom === 'dress' || look.bottom === 'skirt') {
    const L = look.bottom === 'gown' ? hipY + .04 : look.bottom === 'dress' ? .5 : .32;
    const r1 = look.bottom === 'gown' ? .46 : look.bottom === 'dress' ? .3 : .25;
    const sk = C.cyl(.16, r1, L, look.bottom === 'skirt' ? bot : C.mat(look.bottomColor, { rough: .5, metal: look.shine ? .5 : 0 }), 0, -L / 2 + .05, 0, 26); sk.scale.z = .85; upper.add(sk);
    if (look.bottom !== 'skirt') torso.material = sk.material;
    if (look.bottom === 'gown') { legs.forEach(l => { l.hip.visible = false; }); }
  }
  // arms
  const arms = [];
  [1, -1].forEach(sx => {
    const shd = C.grp(sx * .225, .5, 0); const sleeve = look.top === 'tank' ? skin : top;
    shd.add(C.seg(.3, .056, .048, sleeve)); const el = C.grp(0, -.3, 0); shd.add(el);
    el.add(C.seg(.27, .047, .04, (look.top === 'tee' || look.top === 'tank') ? skin : top)); el.add(C.sph(.05, skin, 0, -.3, 0, 10));
    shd.rotation.z = sx * .1; upper.add(shd); arms.push({ sh: shd, el });
  });
  P.armL = arms[0]; P.armR = arms[1];
  upper.add(C.cyl(.052, .056, .1, skin, 0, .6, 0, 10));
  const head = C.grp(0, .76, 0); head.scale.setScalar(hk); upper.add(head); P.head = head;
  const R = .135;
  const hs = C.sph(R, skin, 0, 0, 0, 22); hs.scale.set(.95, 1.04, .97); head.add(hs);
  [1, -1].forEach(sx => {
    head.add(C.sph(.02, dark, sx * .046, .012, R * .9, 10));
    head.add(C.sph(.007, C.mat('#ffffff', { basic: true }), sx * .046 + .007, .02, R * .9 + .016, 6));
    const br = C.box(.04, .009, .01, hairM, sx * .047, .052, R * .88); br.rotation.z = sx * -.15; head.add(br);
    head.add(C.sph(.017, C.mat('#ff8f8f', { opacity: .35, basic: true }), sx * .078, -.028, R * .82, 8));
  });
  const smile = C.mesh(C.geo('TorusGeometry', .028, .006, 6, 14, Math.PI), C.mat(look.lip || '#9c3b3b')); smile.position.set(0, -.04, R * .93); smile.rotation.z = Math.PI; head.add(smile);
  head.add(C.sph(.016, skin, 0, -.005, R * .99, 8));
  // hair
  const cap = C.mesh(C.geo('SphereGeometry', R * 1.07, 22, 14, 0, Math.PI * 2, 0, Math.PI * .5), hairM); cap.position.set(0, .012, -.008); cap.rotation.x = -.18;
  const hair = look.hair;
  if (hair !== 'bald') head.add(cap);
  if (hair === 'buzz') cap.scale.setScalar(.96);
  if (hair === 'long' || hair === 'waves') { const b = C.box(.27, hair === 'waves' ? .34 : .4, .09, hairM, 0, -.13, -.085); head.add(b); [1, -1].forEach(sx => head.add(C.box(.05, .26, .1, hairM, sx * .12, -.08, -.01))); if (hair === 'waves') for (let i = 0; i < 6; i++) head.add(C.sph(.05, hairM, -.11 + i * .045, -.3, -.07, 8)); }
  if (hair === 'bob') { head.add(C.cyl(R * 1.1, R * 1.16, .16, hairM, 0, -.04, -.01, 22, true)); }
  if (hair === 'bun') head.add(C.sph(.07, hairM, 0, .14, -.06, 12));
  if (hair === 'pony') { const t = C.cyl(.045, .02, .3, hairM, 0, -.08, -.17, 10); t.rotation.x = .35; head.add(t); }
  if (hair === 'curly') for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; head.add(C.sph(.052, hairM, Math.cos(a) * .12, .05 + Math.sin(i * 1.7) * .03, Math.sin(a) * .1 - .02, 8)); }
  if (look.hat === 'crown') head.add(C.cyl(.08, .09, .06, C.mat('#e9c25a', { metal: .8, rough: .25 }), 0, .15, 0, 8, true));
  if (look.glasses) [1, -1].forEach(sx => { const g = C.mesh(C.geo('TorusGeometry', .028, .005, 6, 16), dark); g.position.set(sx * .046, .012, R * .97); head.add(g); });
  root.userData = { P, k, look, seed: Math.random() * 10 };
  return root;
}
S3.figure = figure;

function pose(f, kind, t) {
  const { P, seed } = f.userData; const s = t + seed;
  const set = (o, x, y, z) => { o.rotation.set(x, y, z); };
  set(P.upper, 0, 0, 0); P.upper.position.y = .84; P.head.rotation.set(Math.sin(s * .7) * .05, Math.sin(s * .4) * .12, 0);
  set(P.armL.sh, 0, 0, .1 + Math.sin(s * 1.3) * .03); set(P.armR.sh, 0, 0, -.1 - Math.sin(s * 1.3) * .03); set(P.armL.el, -.15, 0, 0); set(P.armR.el, -.15, 0, 0);
  [P.legL, P.legR].forEach(l => { set(l.hip, 0, 0, 0); set(l.knee, 0, 0, 0); });
  if (kind === 'wave') { set(P.armR.sh, 0, 0, -2.5); P.armR.el.rotation.z = -.5 + Math.sin(s * 7) * .45; }
  else if (kind === 'clap') { const c = Math.abs(Math.sin(s * 8)); set(P.armL.sh, -1.1, 0, .35 - c * .35); set(P.armR.sh, -1.1, 0, -.35 + c * .35); set(P.armL.el, -.9, 0, 0); set(P.armR.el, -.9, 0, 0); }
  else if (kind === 'cheer') { const b = Math.abs(Math.sin(s * 5)); set(P.armL.sh, 0, 0, 2.7); set(P.armR.sh, 0, 0, -2.7); f.userData.bob = b * .06; }
  else if (kind === 'dance') { const b = Math.sin(s * 6); set(P.armL.sh, -.6 + b * .8, 0, .5 + b * .5); set(P.armR.sh, -.6 - b * .8, 0, -.5 + b * .5); set(P.armL.el, -1.1, 0, 0); set(P.armR.el, -1.1, 0, 0); P.upper.rotation.y = b * .25; P.upper.rotation.z = b * .06; P.legL.hip.rotation.x = Math.max(0, b) * -.4; P.legL.knee.rotation.x = Math.max(0, b) * .6; P.legR.hip.rotation.x = Math.max(0, -b) * -.4; P.legR.knee.rotation.x = Math.max(0, -b) * .6; f.userData.bob = Math.abs(b) * .04; }
  else if (kind === 'bow') { const b = (Math.sin(s * 1.6) + 1) / 2; P.upper.rotation.x = b * .75; set(P.armL.sh, -b * .4, 0, .15); set(P.armR.sh, -b * .4, 0, -.15); }
  else if (kind === 'walk') { const w = Math.sin(s * 6); P.legL.hip.rotation.x = w * .45; P.legR.hip.rotation.x = -w * .45; P.legL.knee.rotation.x = Math.max(0, -w) * .5; P.legR.knee.rotation.x = Math.max(0, w) * .5; P.armL.sh.rotation.x = -w * .35; P.armR.sh.rotation.x = w * .35; f.userData.bob = Math.abs(w) * .025; }
  else if (kind === 'sit') { P.legL.hip.rotation.x = -1.5; P.legR.hip.rotation.x = -1.5; P.legL.knee.rotation.x = 1.5; P.legR.knee.rotation.x = 1.5; set(P.armL.sh, -.7, 0, .12); set(P.armR.sh, -.7 + Math.sin(s * 2) * .15, 0, -.12); set(P.armL.el, -.6, 0, 0); set(P.armR.el, -.6, 0, 0); f.userData.bob = -.38; return; }
  else if (kind === 'pose') { set(P.armL.sh, 0, 0, .55); set(P.armL.el, 0, 0, -1.9); P.upper.rotation.y = Math.sin(s * .8) * .25; P.legR.hip.rotation.z = .08; }
  else if (kind === 'sad') { P.head.rotation.x = .35; P.upper.rotation.x = .1; }
  else if (kind === 'point') { set(P.armR.sh, -1.4, 0, -.2); set(P.armR.el, 0, 0, 0); }
  if (kind !== 'cheer' && kind !== 'dance' && kind !== 'walk') f.userData.bob = 0;
}

// ------------------------------------------------------------------ helpers for sets
function label(C, text, w, h, o = {}) {
  return C.tex(w, h, (g, W, H) => {
    g.fillStyle = o.bg || '#111'; g.fillRect(0, 0, W, H);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.strokeRect(8, 8, W - 16, H - 16); }
    g.fillStyle = o.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(text).split('\n'); const fs = o.size || H / (lines.length + 1.2);
    g.font = `${o.weight || 800} ${fs}px ${o.font || 'Impact, "Arial Narrow", sans-serif'}`;
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
  });
}
function crowd(C, scene, n, z0, rows, width, color = '#1b1720') {
  const m = C.mat(color, { rough: .9 }); const g = C.geo('SphereGeometry', .13, 10, 8);
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const h = new THREE.Mesh(g, m); h.position.set(-width / 2 + (i + (r % 2) * .5) * width / n, .95 + r * .18, z0 + r * .5); h.scale.y = 1.15; scene.add(h); h.userData.crowd = Math.random() * 6; }
}
function bulbs(C, scene, pts, color = '#ffd27a') { const m = C.mat(color, { basic: true }); const g = C.geo('SphereGeometry', .035, 8, 6); pts.forEach(p => { const b = new THREE.Mesh(g, m); b.position.set(p[0], p[1], p[2]); scene.add(b); }); }
function beam(C, color, len = 8, r = .8) { const m = C.mat(color, { basic: true, opacity: .12, add: true, side: THREE.DoubleSide }); const c = C.cyl(.05, r, len, m, 0, -len / 2, 0, 18, true); const g = C.grp(); g.add(c); return g; }
function floor(C, scene, color, size = 30, o = {}) { const f = C.mesh(C.geo('PlaneGeometry', size, size), C.mat(color, { rough: o.rough != null ? o.rough : .8, metal: o.metal || 0 })); f.rotation.x = -Math.PI / 2; scene.add(f); return f; }
function lights(scene, o = {}) {
  scene.add(new THREE.HemisphereLight(o.sky || 0xffffff, o.ground || 0x303040, o.hemi != null ? o.hemi : .65));
  const d = new THREE.DirectionalLight(o.key || 0xffffff, o.keyI != null ? o.keyI : .9); d.position.set(2.5, 5, 4); scene.add(d);
  const r = new THREE.DirectionalLight(o.rim || 0x88aaff, o.rimI != null ? o.rimI : .35); r.position.set(-3, 3, -4); scene.add(r);
}
const cast = (o, n, d = {}) => { const c = (o.cast || []).slice(0, n); while (c.length < (o.minCast || 0)) c.push(S3.randomLook()); return c.map(l => Object.assign({}, d, l)); };

// ------------------------------------------------------------------ presets
const PRESETS = {
  table(C, scene, o) {
    scene.background = new THREE.Color('#2a1d17'); lights(scene, { key: 0xffe2bb, hemi: .55 });
    floor(C, scene, '#5a3d2b'); const wall = C.box(14, 5, .1, C.mat('#3a2a22'), 0, 2.5, -2.4); scene.add(wall);
    const wood = C.mat('#8a5a36', { rough: .5 }); scene.add(C.box(3.4, .07, 1.1, wood, 0, .74, 0));
    [[-1.6, -.45], [1.6, -.45], [-1.6, .45], [1.6, .45]].forEach(p => scene.add(C.box(.06, .74, .06, wood, p[0], .37, p[1])));
    const paper = C.mat('#f3efe4'); const people = cast(o, 8);
    const figs = people.map((l, i) => {
      const side = i % 2 ? 1 : -1, x = -1.2 + Math.floor(i / 2) * .8;
      scene.add(C.box(.42, .05, .42, C.mat('#222'), x, .44, side * .85)); scene.add(C.box(.42, .5, .05, C.mat('#222'), x, .7, side * 1.06));
      const f = figure(C, l); f.position.set(x, .06, side * .82); f.rotation.y = side > 0 ? Math.PI : 0; scene.add(f);
      const s = C.box(.22, .02, .3, paper, x, .79, side * .3); s.rotation.y = rnd(-.2, .2); scene.add(s);
      f.userData.act = 'sit'; return f;
    });
    for (let i = 0; i < 3; i++) { const lamp = C.sph(.12, C.mat('#ffd9a0', { basic: true }), -1 + i, 2.2, 0); scene.add(lamp); scene.add(C.cyl(.005, .005, .8, C.mat('#111'), -1 + i, 2.65, 0)); const pl = new THREE.PointLight(0xffc98a, .5, 4); pl.position.set(-1 + i, 2, 0); scene.add(pl); }
    return { figs, cam: [0, 2.3, 3.3], look: [0, .8, 0], orbit: .35 };
  },
  carpet(C, scene, o) {
    scene.background = new THREE.Color('#0d0b10'); lights(scene, { hemi: .45, key: 0xfff0e0 });
    floor(C, scene, '#1a1a1e'); const rug = C.mesh(C.geo('PlaneGeometry', 1.8, 14), C.mat('#b3122b', { rough: .9 })); rug.rotation.x = -Math.PI / 2; rug.position.y = .005; scene.add(rug);
    const logo = o.logo || 'RED CARPET';
    const t = C.tex(512, 256, (g, W, H) => { g.fillStyle = '#f2efe8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a1a1a'; g.font = '800 26px Impact, sans-serif'; g.textAlign = 'center'; for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) g.fillText(logo, 128 + x * 256 + (y % 2 ? 128 : 0) - (y % 2 && x ? 512 : 0), 40 + y * 60); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1);
    const wall = C.box(.1, 3, 12, C.mat('#ffffff', { map: t, rough: .9 }), -1.5, 1.5, -1); scene.add(wall);
    const rope = C.mat('#d4af37', { metal: .8, rough: .3 });
    for (let z = -6; z < 4; z += 1.2) { scene.add(C.cyl(.03, .03, .9, rope, 1.05, .45, z, 8)); scene.add(C.sph(.06, rope, 1.05, .92, z, 8)); }
    const flashes = [];
    for (let i = 0; i < 7; i++) { const z = -5 + i * 1.3; const p = figure(C, S3.randomLook({ topColor: '#222', bottomColor: '#1a1a1a' })); p.position.set(1.8, 0, z); p.rotation.y = -Math.PI / 2; p.userData.act = 'point'; scene.add(p); const fl = C.sph(.07, C.mat('#ffffff', { basic: true }), 1.6, 1.5, z + .05); fl.visible = false; scene.add(fl); const pl = new THREE.PointLight(0xffffff, 0, 5); pl.position.set(1.5, 1.6, z); scene.add(pl); flashes.push({ fl, pl, t: Math.random() * 3 }); }
    const people = cast(o, 3, {}); const figs = people.map((l, i) => { const f = figure(C, l); f.position.set(-.2 + i * .45, 0, -4 - i * .6); f.userData.act = 'walk'; f.userData.walkTo = .6 - i * .5; scene.add(f); return f; });
    return {
      figs, cam: [1.2, 1.6, 3.2], look: [0, 1.1, -.5], orbit: .15,
      update(t, dt) {
        figs.forEach(f => { if (f.position.z < f.userData.walkTo) { f.position.z += dt * .7; f.userData.act = 'walk'; } else f.userData.act = 'pose'; });
        flashes.forEach(F => { F.t -= dt; if (F.t < 0) { F.t = rnd(.2, 1.6); F.on = .08; if (window.HL && Math.random() < .3) HL.sfx('flash'); } F.on = (F.on || 0) - dt; F.fl.visible = F.on > 0; F.pl.intensity = F.on > 0 ? 3 : 0; });
      }
    };
  },
  awards(C, scene, o) {
    scene.background = new THREE.Color('#0a0812'); lights(scene, { hemi: .35, key: 0xfff1d6, rim: 0xc89bff });
    floor(C, scene, '#121018', 30, { rough: .3, metal: .4 });
    const stage = C.cyl(3, 3.1, .3, C.mat('#1b1626', { rough: .3, metal: .5 }), 0, .15, -1, 40); scene.add(stage);
    const scr = C.box(6, 3, .1, C.mat('#ffffff', { map: label(C, (o.title || 'AWARDS'), 1024, 512, { bg: '#2a1745', fg: '#ffd56a' }), basic: true }), 0, 2.4, -3); scene.add(scr);
    const gold = C.mat('#e7bd52', { metal: .9, rough: .2 });
    const pod = C.box(.6, 1.05, .45, C.mat('#2b2238', { metal: .4, rough: .3 }), .9, .82, -.6); scene.add(pod);
    const statue = C.grp(-1.4, .3, -1.6); statue.add(C.cyl(.18, .22, .3, C.mat('#222'), 0, .15, 0)); statue.add(C.cyl(.06, .09, .9, gold, 0, .75, 0)); statue.add(C.sph(.11, gold, 0, 1.28, 0)); statue.scale.setScalar(1.3); scene.add(statue);
    const beams = []; for (let i = 0; i < 4; i++) { const b = beam(C, i % 2 ? '#ffd56a' : '#b48cff', 7, .9); b.position.set(-3 + i * 2, 6.5, 0); scene.add(b); beams.push(b); }
    crowd(C, scene, 14, 2.2, 3, 8);
    const people = cast(o, 3); const figs = people.map((l, i) => { const f = figure(C, l); f.position.set(i === 0 ? 0 : (i === 1 ? -.7 : .7), .3, i === 0 ? -.3 : -.9); f.userData.act = i === 0 ? (o.act || 'cheer') : 'clap'; scene.add(f); return f; });
    const sp = new THREE.SpotLight(0xffffff, 1.6, 12, .35, .5); sp.position.set(0, 6, 2); sp.target = figs[0] || stage; scene.add(sp);
    return { figs, cam: [0, 1.7, 4.2], look: [0, 1.2, -.6], orbit: .3, update(t) { beams.forEach((b, i) => { b.rotation.z = Math.sin(t * .6 + i) * .45; b.rotation.x = Math.cos(t * .5 + i) * .2; }); } };
  },
  villa(C, scene, o) {
    scene.background = new THREE.Color('#0e1530'); lights(scene, { hemi: .45, sky: 0x6b7bd6, key: 0xffb27a, keyI: .6 });
    floor(C, scene, '#6d4c34');
    const pool = C.mesh(C.geo('PlaneGeometry', 4, 1.6), C.mat('#2bb8d9', { emissive: '#0d7fa3', ei: .8, rough: .1 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .01, -2.2); scene.add(pool);
    for (let i = 0; i < 60; i++) scene.add(C.sph(.02, C.mat('#ffffff', { basic: true }), rnd(-12, 12), rnd(3, 8), rnd(-10, -6), 4));
    const pts = []; for (let r = 0; r < 3; r++) for (let i = 0; i <= 16; i++) { const x = -3 + i * .375; pts.push([x, 2.6 - Math.sin(i / 16 * Math.PI) * .45 + r * .05, -1.6 + r * 1.1]); }
    bulbs(C, scene, pts, '#ffd690');
    const pl = new THREE.PointLight(0xffb36b, 1.2, 6); pl.position.set(0, .6, .6); scene.add(pl);
    const fire = C.cyl(.35, .4, .3, C.mat('#333'), 0, .15, .7); scene.add(fire); const flame = C.sph(.18, C.mat('#ff8a2a', { basic: true }), 0, .4, .7); scene.add(flame);
    const people = cast(o, 8); const n = people.length;
    const figs = people.map((l, i) => { const a = Math.PI * (.15 + .7 * (n === 1 ? .5 : i / (n - 1))); const f = figure(C, l); f.position.set(Math.cos(a) * -2, 0, .7 - Math.sin(a) * 1.6); f.lookAt(0, 0, .7); f.userData.act = o.act || 'idle'; scene.add(f); return f; });
    if (o.pair) figs.forEach((f, i) => { if (i < 2) f.userData.act = 'wave'; });
    return { figs, cam: [0, 1.8, 3.6], look: [0, 1, -.3], orbit: .25, update(t) { flame.scale.setScalar(1 + Math.sin(t * 12) * .12); pl.intensity = 1.1 + Math.sin(t * 9) * .2; } };
  },
  theatre(C, scene, o) {
    scene.background = new THREE.Color('#0b0608'); lights(scene, { hemi: .3, key: 0xfff0d0, keyI: 1 });
    floor(C, scene, '#3a2416', 30, { rough: .4 });
    const gold = C.mat('#c9a14a', { metal: .7, rough: .35 }), red = C.mat('#8e0f22', { rough: .8 });
    scene.add(C.box(.5, 4.2, .5, gold, -3.3, 2.1, -1.4)); scene.add(C.box(.5, 4.2, .5, gold, 3.3, 2.1, -1.4)); scene.add(C.box(7.1, .6, .5, gold, 0, 4.2, -1.4));
    for (let i = 0; i < 22; i++) { const x = -3 + i * .13; scene.add(C.cyl(.08, .08, 3.9, red, x < 0 ? x - .05 : x, 2, -1.5 - (i % 2) * .05, 8)); }
    for (let i = 0; i < 22; i++) { const x = 3 - i * .13; scene.add(C.cyl(.08, .08, 3.9, red, x, 2, -1.5 - (i % 2) * .05, 8)); }
    scene.add(C.box(7, 1.2, .1, red, 0, 3.6, -1.35));
    scene.add(C.box(14, .4, 6, C.mat('#2a1a10'), 0, .2, -3.5)); scene.add(C.box(9, 4, .1, C.mat(o.tint || '#3c2a52'), 0, 2.4, -4.4));
    for (let i = 0; i < 12; i++) scene.add(C.sph(.05, C.mat('#ffe2a0', { basic: true }), -2.75 + i * .5, .45, -.55, 6));
    crowd(C, scene, 16, 1.3, 3, 9);
    const people = cast(o, 7); const n = people.length;
    const figs = people.map((l, i) => { const f = figure(C, l); f.position.set((i - (n - 1) / 2) * .62, .4, -1.05); f.userData.act = o.act || 'bow'; scene.add(f); return f; });
    const sp = new THREE.SpotLight(0xfff2d0, 1.4, 14, .5, .5); sp.position.set(0, 7, 3); sp.target.position.set(0, .5, -1); scene.add(sp); scene.add(sp.target);
    return { figs, cam: [0, 1.55, 4.3], look: [0, 1.3, -1.2], orbit: .2, update(t) { scene.children.forEach(c => { if (c.userData.crowd != null) c.position.y = .95 + Math.abs(Math.sin(t * 6 + c.userData.crowd)) * .05; }); } };
  },
  premiere(C, scene, o) {
    const y = o.year || 2026, old = y < 1960;
    scene.background = new THREE.Color(old ? '#0c0a08' : '#05060d'); lights(scene, { hemi: .4, key: old ? 0xffe0b0 : 0xffffff });
    floor(C, scene, old ? '#2a2620' : '#15161c');
    const facade = C.box(7, 4.5, .4, C.mat(old ? '#6b5a44' : '#20232e', { rough: .6 }), 0, 2.25, -3); scene.add(facade);
    const mq = C.box(5, 1, .5, C.mat('#ffffff', { map: label(C, (o.title || 'PREMIERE').toUpperCase().slice(0, 26) + '\n' + y, 1024, 256, { bg: old ? '#f3e6c5' : '#111', fg: old ? '#1a1206' : '#ffd56a', border: old ? '#c9a14a' : '#ffd56a' }), basic: true }), 0, 3.1, -2.6); scene.add(mq);
    const bp = []; for (let i = 0; i < 18; i++) bp.push([-2.5 + i * .29, 2.55, -2.32]); bulbs(C, scene, bp, '#ffe5a0');
    const rug = C.mesh(C.geo('PlaneGeometry', 1.6, 7), C.mat('#a1112a', { rough: .9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .006, 0); scene.add(rug);
    const beams = []; [-4, 4].forEach((x, i) => { const b = beam(C, old ? '#fff2c0' : '#cfe0ff', 12, 1); b.position.set(x, .3, -1); b.rotation.z = Math.PI; scene.add(b); beams.push(b); });
    const people = cast(o, 3); const figs = people.map((l, i) => { const f = figure(C, l); f.position.set((i - (people.length - 1) / 2) * .6, 0, .2); f.userData.act = i === 0 ? 'wave' : 'pose'; scene.add(f); return f; });
    return { figs, cam: [0, 1.5, 4.4], look: [0, 1.6, -1], orbit: .2, update(t) { beams.forEach((b, i) => { b.rotation.z = Math.PI + Math.sin(t * .7 + i * 2) * .5; b.rotation.x = Math.cos(t * .5 + i) * .25; }); } };
  },
  dance(C, scene, o) {
    scene.background = new THREE.Color('#07070c'); lights(scene, { hemi: .4, key: 0xffffff, rim: 0xff4fa0, rimI: .6 });
    const g = o.grid || { cols: 7, rows: 5 }; const cw = .8, rh = .7;
    const W = g.cols * cw + .6, D = g.rows * rh + .6;
    scene.add(C.box(W, .25, D, C.mat('#18181f', { rough: .25, metal: .4 }), 0, -.125, 0));
    const lineM = C.mat('#3a3a50', { basic: true });
    for (let c = 0; c <= g.cols; c++) scene.add(C.box(.01, .005, g.rows * rh, lineM, -g.cols * cw / 2 + c * cw, .003, 0));
    for (let r = 0; r <= g.rows; r++) scene.add(C.box(g.cols * cw, .005, .01, lineM, 0, .003, -g.rows * rh / 2 + r * rh));
    const led = C.mat(o.tint || '#ff3d8b', { basic: true }); const wall = C.box(W + 1, 3.2, .1, led, 0, 1.6, -D / 2 - .6); scene.add(wall);
    const ledCols = ['#ff3d8b', '#3df0ff', '#ffd23d', '#8b5cff'];
    const toXZ = ([c, r]) => [(-(g.cols - 1) / 2 + c) * cw, (-(g.rows - 1) / 2 + r) * rh];
    const people = cast(o, 9); const pos = (o.positions || []).slice();
    const figs = people.map((l, i) => { const f = figure(C, l); const p = toXZ(pos[i] || [i % g.cols, Math.floor(i / g.cols)]); f.position.set(p[0], 0, p[1]); f.userData.act = o.act || 'dance'; f.userData.from = p; f.userData.to = p; scene.add(f); return f; });
    let tw = null;
    return {
      figs, cam: [0, 3.3, D / 2 + 3], look: [0, .5, 0], orbit: .2,
      update(t, dt) {
        led.color.set(ledCols[Math.floor(t / 1.2) % ledCols.length]);
        if (tw) { tw.t += dt; const k = Math.min(1, tw.t / tw.d), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; figs.forEach(f => { const a = f.userData.from, b = f.userData.to; f.position.x = a[0] + (b[0] - a[0]) * e; f.position.z = a[1] + (b[1] - a[1]) * e; }); if (k >= 1) tw = null; }
      },
      api: { setPositions(list, d = .8) { figs.forEach((f, i) => { f.userData.from = [f.position.x, f.position.z]; f.userData.to = toXZ(list[i] || [0, 0]); }); tw = { t: 0, d }; } }
    };
  },
  dressing(C, scene, o) {
    scene.background = new THREE.Color('#1d1414'); lights(scene, { hemi: .4, key: 0xffe0c0, keyI: .7 });
    floor(C, scene, '#3d2b26'); scene.add(C.box(8, 4, .1, C.mat(o.tint || '#5c3f45'), 0, 2, -1.6));
    scene.add(C.box(2, .08, .6, C.mat('#e9e1d5'), 0, .8, -1.25)); scene.add(C.box(1.9, .8, .5, C.mat('#cfc4b4'), 0, .4, -1.3));
    const mirror = C.box(1.3, .95, .03, C.mat('#9fb3c4', { metal: .9, rough: .05 }), 0, 1.55, -1.53); scene.add(mirror);
    const pts = []; for (let i = 0; i < 7; i++) { pts.push([-.75 + i * .25, 2.1, -1.5]); } for (let i = 0; i < 4; i++) { pts.push([-.75, 1.15 + i * .3, -1.5]); pts.push([.75, 1.15 + i * .3, -1.5]); } bulbs(C, scene, pts, '#fff1c4');
    const pl = new THREE.PointLight(0xfff0cc, .8, 5); pl.position.set(0, 1.8, -1); scene.add(pl);
    if (o.star !== false) { const st = C.box(.5, .5, .02, C.mat('#ffffff', { map: label(C, '★', 128, 128, { bg: '#2a2a2a', fg: '#ffd56a' }), basic: true }), 1.9, 2, -1.54); scene.add(st); }
    for (let i = 0; i < 5; i++) scene.add(C.box(.12, .5 + rnd(0, .3), .03, C.mat(['#e74c3c', '#f5c542', '#3d8bf5', '#9b59b6', '#2ecc71'][i]), -2.4 + i * .16, 1, -1.5));
    const people = cast(o, 2); const figs = people.map((l, i) => { const f = figure(C, l); f.position.set(i ? .9 : 0, 0, -.35); f.rotation.y = i ? -.4 : 0; f.userData.act = o.act || (i ? 'clap' : 'idle'); scene.add(f); return f; });
    return { figs, cam: [.4, 1.5, 2.4], look: [0, 1.2, -.8], orbit: .18 };
  },
  fitting(C, scene, o) {
    scene.background = new THREE.Color(o.bg || '#e9e3dc'); lights(scene, { hemi: .8, ground: 0x998877, key: 0xffffff, keyI: .7, rimI: .2 });
    floor(C, scene, '#d8cfc4', 30, { rough: .5 });
    const plinth = C.cyl(.7, .75, .18, C.mat('#ffffff', { rough: .3 }), 0, .09, 0, 40); scene.add(plinth);
    const frame = C.mat('#d9b25a', { metal: .6, rough: .35 }), glass = C.mat('#eef3f7', { metal: .3, rough: .1, emissive: '#9fb0bf', ei: .35 });
    [-1, 0, 1].forEach(i => { const g = C.grp(i * 1.2, 1.25, -1.7 + Math.abs(i) * .45); g.rotation.y = -i * .55; g.add(C.box(.98, 2.3, .05, frame)); g.add(C.box(.86, 2.16, .06, glass, 0, 0, .01)); scene.add(g); });
    scene.add(C.box(14, 5, .1, C.mat(o.wall || '#f3ece4'), 0, 2.5, -2.6));
    const people = cast(o, 1); const figs = people.map(l => { const f = figure(C, l); f.position.y = .18; f.userData.act = 'pose'; scene.add(f); return f; });
    return { figs, cam: [0, 1.3, 2.35], look: [0, 1.02, 0], orbit: 0, update(t) { figs.forEach(f => f.rotation.y = RM ? .4 : Math.sin(t * .5) * .9); } };
  },
  studio(C, scene, o) {
    scene.background = new THREE.Color('#0b0f1c'); lights(scene, { hemi: .5, key: 0xfff4e0, rim: 0x6aa7ff });
    floor(C, scene, '#1b1f2c', 30, { rough: .4, metal: .3 });
    const sky = C.tex(1024, 400, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1b44'); gr.addColorStop(1, '#5b2f6b'); g.fillStyle = gr; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const w = 20 + Math.random() * 40, h = 60 + Math.random() * 220, x = i * 26; g.fillStyle = '#0a0e1e'; g.fillRect(x, H - h, w, h); g.fillStyle = '#ffd77a'; for (let j = 0; j < h / 18; j++) if (Math.random() < .4) g.fillRect(x + 4 + Math.random() * (w - 10), H - h + 6 + j * 18, 4, 6); } });
    scene.add(C.box(9, 3.5, .1, C.mat('#ffffff', { map: sky, basic: true }), 0, 1.9, -2.6));
    scene.add(C.box(1.5, .8, .6, C.mat(o.tint || '#8a1c2b', { rough: .4 }), -1, .4, -.6)); scene.add(C.box(1.6, .06, .7, C.mat('#d8c9a8'), -1, .82, -.6));
    scene.add(C.box(1.8, .42, .7, C.mat('#3b4a7a'), 1, .21, -.8)); scene.add(C.box(1.8, .5, .2, C.mat('#3b4a7a'), 1, .55, -1.1));
    const people = cast(o, 3);
    const figs = people.map((l, i) => { const f = figure(C, l); if (i === 0) { f.position.set(-1, .06, -1.15); } else { f.position.set(.6 + (i - 1) * .8, .06, -.75); } f.userData.act = 'sit'; scene.add(f); return f; });
    crowd(C, scene, 12, 2, 2, 7);
    return { figs, cam: [0, 1.6, 3.6], look: [0, .9, -.8], orbit: .25 };
  },
  kidset(C, scene, o) {
    scene.background = new THREE.Color('#7fd3ff'); lights(scene, { hemi: .9, key: 0xffffff, rimI: .2 });
    floor(C, scene, '#7ccf5a');
    const sun = C.sph(.6, C.mat('#ffd23d', { basic: true }), 2.4, 3, -3); scene.add(sun);
    [['#ff6b6b', -2.2], ['#ffb84d', -.6], ['#7c6bff', 1.2]].forEach(([c, x]) => { scene.add(C.box(1.2, 1.2, .8, C.mat(c), x, .6, -2.4)); const roof = C.cyl(0, .95, .7, C.mat('#ffffff'), x, 1.55, -2.4, 4); roof.rotation.y = Math.PI / 4; scene.add(roof); });
    scene.add(C.box(4, .9, .06, C.mat('#ffffff', { map: label(C, o.title || 'SUNNY SIDE', 1024, 220, { bg: '#ff4f9a', fg: '#fff' }), basic: true }), 0, 3.1, -2.9));
    const people = cast(o, 4); const figs = people.map((l, i) => { const f = figure(C, l); f.position.set((i - (people.length - 1) / 2) * .7, 0, -.4); f.userData.act = o.act || (i === 0 ? 'wave' : 'cheer'); scene.add(f); return f; });
    return { figs, cam: [0, 1.4, 3.6], look: [0, 1, -.8], orbit: .3, update(t) { sun.scale.setScalar(1 + Math.sin(t * 2) * .05); } };
  },
  hall(C, scene, o) {
    scene.background = new THREE.Color('#0d0a07'); lights(scene, { hemi: .35, key: 0xffe0a0, rim: 0xffc060 });
    floor(C, scene, '#2b241c', 30, { rough: .25, metal: .5 });
    const gold = C.mat('#d9b25a', { metal: .8, rough: .3 }), marble = C.mat('#e9e3d8', { rough: .3 });
    const people = cast(o, 7, {}); const n = Math.max(1, people.length);
    const figs = people.map((l, i) => { const a = Math.PI * (.2 + .6 * (n === 1 ? .5 : i / (n - 1))); const x = -Math.cos(a) * 2.6, z = -Math.sin(a) * 1.6; scene.add(C.cyl(.4, .45, .5, marble, x, .25, z, 24)); scene.add(C.cyl(.42, .42, .04, gold, x, .52, z, 24)); const f = figure(C, l); f.position.set(x, .54, z); f.lookAt(0, .54, 2); f.userData.act = ['pose', 'wave', 'cheer', 'idle'][i % 4]; scene.add(f); const sp = new THREE.PointLight(0xffd890, .55, 3); sp.position.set(x, 2.6, z + .3); scene.add(sp); return f; });
    scene.add(C.box(4, .7, .05, C.mat('#ffffff', { map: label(C, o.title || 'HALL OF FAME', 1024, 180, { bg: '#1a140c', fg: '#e8c36a' }), basic: true }), 0, 3, -2.2));
    return { figs, cam: [0, 1.9, 3.8], look: [0, 1.1, -.8], orbit: .35 };
  }
};
S3.PRESETS = Object.keys(PRESETS);

// ------------------------------------------------------------------ mount
S3.mount = (el, preset, o = {}) => {
  const cap = (o.title || o.sub) ? `<div class="cap">${o.title ? `<b>${esc(o.title)}</b>` : ''}${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</div>` : '';
  if (!S3.available() || !PRESETS[preset]) { el.innerHTML = `<div class="flat"><div><div style="font-family:var(--display);font-size:1.6rem;font-weight:900">${esc(o.title || '')}</div><div class="small">${esc(o.sub || '')}</div></div></div>`; return { dispose() { }, api: {} }; }
  const C = makeCtx(); const scene = new THREE.Scene();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); } catch (e) { S3.ok = false; return S3.mount(el, preset, o); }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  if (renderer.outputEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  const w0 = el.clientWidth || 320, h0 = el.clientHeight || 240; renderer.setSize(w0, h0, false);
  el.innerHTML = ''; el.appendChild(renderer.domElement); if (cap) el.insertAdjacentHTML('beforeend', cap);
  const camera = new THREE.PerspectiveCamera(o.fov || 42, w0 / h0, .1, 80);
  const set = PRESETS[preset](C, scene, o);
  const cp = new THREE.Vector3(...set.cam), lk = new THREE.Vector3(...set.look);
  if (w0 / h0 < 1.1) cp.multiplyScalar(1.18);
  camera.position.copy(cp); camera.lookAt(lk);
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); });
  ro.observe(el);
  let raf = 0, last = performance.now(), t = 0, dead = false;
  const loop = now => {
    if (dead) return;
    if (!el.isConnected) { h.dispose(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    set.figs.forEach(f => { pose(f, f.userData.act || 'idle', t); f.userData.baseY = f.userData.baseY != null ? f.userData.baseY : f.position.y; f.position.y = f.userData.baseY + (f.userData.bob || 0) * f.userData.k; });
    if (set.update) set.update(t, dt);
    const orb = RM ? 0 : set.orbit; const a = Math.sin(t * .18) * orb;
    camera.position.set(lk.x + (cp.x - lk.x) * Math.cos(a) - (cp.z - lk.z) * Math.sin(a), cp.y + Math.sin(t * .3) * .05, lk.z + (cp.x - lk.x) * Math.sin(a) + (cp.z - lk.z) * Math.cos(a));
    camera.lookAt(lk);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const h = {
    api: set.api || {}, scene,
    setAct(i, act) { if (set.figs[i]) set.figs[i].userData.act = act; },
    dispose() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect();
      C.geos.forEach(g => g.dispose()); C.mats.forEach(m => m.dispose()); C.texs.forEach(x => x.dispose());
      renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); renderer.domElement.remove();
    }
  };
  return h;
};
// mount into a modal or card element by HTML string helper
S3.box = (cls = '') => `<div class="stage3d ${cls}"></div>`;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
})();
