// The 3D stage: renderer, stylized sets, crowds, depth-of-field blur, camera.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Avatar, clothMat } from './avatar.js';

const PI = Math.PI, s = Math.sin, c = Math.cos, R = Math.random;

// ---------- canvas textures ----------
function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const TX = {};
function brickTex(base = '#d9b98a', mortar = '#9c8462') {
  const k = 'b' + base; if (TX[k]) return TX[k];
  return TX[k] = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let y = 0; y < h / bh; y++) for (let x = -1; x < w / bw + 1; x++) {
      const col = new THREE.Color(base).offsetHSL((R() - .5) * .02, (R() - .5) * .08, (R() - .5) * .08);
      g.fillStyle = '#' + col.getHexString();
      const ox = (y % 2) * bw / 2;
      g.beginPath(); g.roundRect(x * bw + ox + 3, y * bh + 3, bw - 6, bh - 6, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x * bw + ox + 6, y * bh + 5, bw - 14, 4);
    }
  }, [3, 3]);
}
function foamTex(col = '#3a3f8f') {
  const k = 'f' + col; if (TX[k]) return TX[k];
  return TX[k] = canvasTex(128, 128, (g, w, h) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const gr = g.createLinearGradient(x * 32, y * 32, x * 32 + 32, y * 32 + 32);
      const a = new THREE.Color(col), b = a.clone().multiplyScalar(.55);
      const vert = (x + y) % 2;
      gr.addColorStop(0, '#' + (vert ? a : b).getHexString()); gr.addColorStop(1, '#' + (vert ? b : a).getHexString());
      g.fillStyle = gr; g.fillRect(x * 32, y * 32, 32, 32);
    }
  }, [4, 2]);
}
function woodTex(a = '#8a5a34', b = '#6e4426') {
  const k = 'w' + a; if (TX[k]) return TX[k];
  return TX[k] = canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 32, w, 32);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke();
      for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(0,0,0,.08)'; g.beginPath(); const y = i * 32 + R() * 32; g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 170, y - 4, 256, y); g.stroke(); }
    }
  }, [4, 4]);
}
function gradTex(stops) {
  return canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1]);
}
function textTex(text, opt = {}) {
  const { w = 512, h = 128, font = '900 84px system-ui', col = '#fff', bg = null, glow = null } = opt;
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (glow) { g.shadowColor = glow; g.shadowBlur = 24; }
    g.fillStyle = col; g.fillText(text, w / 2, h / 2 + 4);
  }, [1, 1]);
}
function starTex() {
  if (TX.star) return TX.star;
  return TX.star = canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a1f5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${R()})`; g.fillRect(R() * w, R() * h * .8, 2, 2); }
  }, [1, 1]);
}
function beamTex() {
  if (TX.beam) return TX.beam;
  return TX.beam = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); }, [1, 1], false);
}
function blobTex() {
  if (TX.blob) return TX.blob;
  return TX.blob = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1], false);
}

// ---------- tiny builders ----------
const M = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: .55, clearcoat: .2 }, o));
const E = (col, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) });
function box(g, w, h, d, mat, x = 0, y = 0, z = 0, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; }
function rbox(g, w, h, d, r, mat, x = 0, y = 0, z = 0) { // rounded-ish box via capsule-scaled sphere
  const geo = new THREE.BoxGeometry(w, h, d, 4, 4, 4); const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    const cx = Math.max(-hx, Math.min(hx, v.x)), cy = Math.max(-hy, Math.min(hy, v.y)), cz = Math.max(-hz, Math.min(hz, v.z));
    const dx = v.x - cx, dy = v.y - cy, dz = v.z - cz, l = Math.hypot(dx, dy, dz) || 1; p.setXYZ(i, cx + dx / l * r, cy + dy / l * r, cz + dz / l * r); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m;
}
function cyl(g, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); g.add(m); return m; }
function sph(g, r, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(x, y, z); g.add(m); return m; }
function plane(g, w, h, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; }
function floor(g, mat, size = 40) { return plane(g, size, size, mat, 0, 0, 0, -PI / 2); }
function bulbs(g, from, to, n, col = '#ffd27a', sag = .3, k = 4) {
  const mat = E(col, k), wire = new THREE.MeshBasicMaterial({ color: '#222' });
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const p = new THREE.Vector3().lerpVectors(from, to, t); p.y -= s(t * PI) * sag; pts.push(p); sph(g, .045, mat, p.x, p.y - .05, p.z); }
  const curve = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .006, 4), wire); g.add(m);
}
function plant(g, x, z, h = 1) {
  const pot = M('#d9774a', { roughness: .6 }); cyl(g, .18, .14, .35, pot, x, .175, z);
  const leaf = M('#3fae5a', { roughness: .4, clearcoat: .6 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const m = sph(g, .16, leaf, x + c(a) * .12, .45 + h * .35 + (i % 3) * .1, z + s(a) * .12); m.scale.set(.6, 1.4, .3); m.rotation.set(s(a) * .5, a, c(a) * .5); }
}
function speaker(g, x, y, z, sc = 1) {
  const bm = M('#1c1c22', { roughness: .4 }); const b = rbox(g, .45 * sc, .7 * sc, .4 * sc, .04, bm, x, y, z);
  const cone = M('#333', { roughness: .3, metalness: .4 });
  cyl(g, .14 * sc, .14 * sc, .02, cone, x, y - .1 * sc, z + .2 * sc).rotation.x = PI / 2;
  cyl(g, .07 * sc, .07 * sc, .02, cone, x, y + .2 * sc, z + .2 * sc).rotation.x = PI / 2;
  return b;
}
function person(g, x, z, look, ry = 0) { // a low-cost background human
  const col = look || ['#e84a5f', '#2a9df4', '#ffb400', '#7b5cff', '#1ec28b', '#ff7aa2', '#f2f2f2', '#333'][R() * 8 | 0];
  const body = M(col, { clearcoat: .5, roughness: .4 }), skin = M(['#f1c7a8', '#c98e66', '#8a5536', '#e5b08e'][R() * 4 | 0]);
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .7, 6, 12), body); b.position.y = .75; p.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), skin); h.position.y = 1.42; p.add(h);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 12, 0, PI * 2, 0, 1.6), M(['#2a1a10', '#f0d58a', '#111', '#7a3b1b'][R() * 4 | 0], { clearcoat: .8 })); hr.position.y = 1.44; hr.rotation.x = -.4; p.add(hr);
  return p;
}

// ---------- crowd ----------
class Crowd {
  constructor(g, n, area, opt = {}) {
    const { scale = 1, phones = .15, colors = ['#e84a5f', '#2a9df4', '#ffb400', '#7b5cff', '#1ec28b', '#ff7aa2', '#f2f2f2', '#2b2b33', '#ff8c3a'] } = opt;
    this.n = n; this.data = [];
    const bodyG = new THREE.CapsuleGeometry(.2 * scale, .6 * scale, 4, 10); bodyG.translate(0, .65 * scale, 0);
    const headG = new THREE.SphereGeometry(.15 * scale, 12, 8); headG.translate(0, 1.25 * scale, 0);
    const armG = new THREE.CapsuleGeometry(.05 * scale, .5 * scale, 3, 6); armG.translate(0, 1.45 * scale, 0);
    const matB = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .4 }), matH = new THREE.MeshStandardMaterial({ roughness: .6 });
    this.body = new THREE.InstancedMesh(bodyG, matB, n); this.head = new THREE.InstancedMesh(headG, matH, n);
    const nArms = Math.floor(n * .55); this.arms = new THREE.InstancedMesh(armG, matB, nArms * 2);
    const nPh = Math.floor(n * phones); this.ph = new THREE.InstancedMesh(new THREE.PlaneGeometry(.07 * scale * 1.6, .12 * scale * 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6d0').multiplyScalar(6), side: THREE.DoubleSide }), Math.max(1, nPh));
    const col = new THREE.Color(), skins = ['#f1c7a8', '#c98e66', '#8a5536', '#e5b08e', '#6b3f27'];
    for (let i = 0; i < n; i++) {
      const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
      this.data.push({ x, z, ph: R() * 6, sp: 2 + R() * 2.5, h: .9 + R() * .2, arms: i < nArms, phone: i < nPh });
      this.body.setColorAt(i, col.set(colors[R() * colors.length | 0])); this.head.setColorAt(i, col.set(skins[R() * skins.length | 0]));
      if (i < nArms) { this.arms.setColorAt(i * 2, col.set(skins[R() * skins.length | 0])); this.arms.setColorAt(i * 2 + 1, col); }
    }
    this.data.sort(() => R() - .5);
    this.energy = .6; this.scale = scale;
    for (const m of [this.body, this.head, this.arms, this.ph]) { m.frustumCulled = false; g.add(m); }
    this.update(0);
  }
  update(t) {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    let a = 0, f = 0;
    for (let i = 0; i < this.n; i++) {
      const d = this.data[i], jump = Math.max(0, s(t * d.sp + d.ph)) * .12 * this.energy * this.scale;
      sc.set(1, d.h, 1); p.set(d.x, jump, d.z); q.setFromEuler(e.set(0, s(t * .5 + d.ph) * .3, 0));
      m4.compose(p, q, sc); this.body.setMatrixAt(i, m4); this.head.setMatrixAt(i, m4);
      if (d.arms) {
        const wave = s(t * d.sp * .8 + d.ph) * .35 * this.energy;
        for (const sd of [-1, 1]) {
          q.setFromEuler(e.set(0, 0, sd * (.35 + wave * sd)));
          p.set(d.x + sd * .2 * this.scale, jump - .1 * this.scale * d.h, d.z); m4.compose(p, q, sc); this.arms.setMatrixAt(a++, m4);
        }
      }
      if (d.phone && f < this.ph.count) { q.identity(); p.set(d.x + .2 * this.scale, jump + 2.0 * this.scale * d.h, d.z + .05); m4.compose(p, q, sc.set(1, 1, 1)); this.ph.setMatrixAt(f++, m4); }
    }
    this.arms.count = a; this.ph.count = f;
    for (const m of [this.body, this.head, this.arms, this.ph]) m.instanceMatrix.needsUpdate = true;
  }
}

function beams(g, list, col = '#9fd0ff') {
  const out = [];
  for (const [x, y, z, rx, rz] of list) {
    const piv = new THREE.Group(); piv.position.set(x, y, z); g.add(piv);
    const geo = new THREE.CylinderGeometry(.08, 1.6, 14, 24, 1, true); geo.translate(0, -7, 0);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(.22), alphaMap: beamTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat); piv.add(m); piv.rotation.set(rx, 0, rz); piv.userData.base = [rx, rz]; out.push(piv);
    sph(g, .16, E(col, 6), x, y, z);
  }
  return out;
}
function ledScreen(g, w, h, x, y, z, colors) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const ctx = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.2, 1.2, 1.2) });
  plane(g, w, h, mat, x, y, z);
  box(g, w + .2, h + .2, .1, M('#111'), x, y, z - .06);
  let last = -1;
  return (time) => {
    const k = Math.floor(time * 12); if (k === last) return; last = k;
    const gr = ctx.createLinearGradient(0, 0, 256, 128);
    const o = (time * .15) % 1;
    colors.forEach((col, i) => gr.addColorStop((i / colors.length + o) % 1, col));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    for (let i = 0; i < 6; i++) { const r = 10 + 30 * (.5 + .5 * s(time * 2 + i)); ctx.beginPath(); ctx.arc((i * 47 + time * 40) % 256, 64 + s(time + i) * 30, r, 0, 7); ctx.fill(); }
    t.needsUpdate = true;
  };
}

// ---------- the sets ----------
// Each returns { g, clear, key:[col,int], rim:[col,int], hemi:[sky,ground,int], blur, update(t), crowd }
const SETS = {
  street() {
    const g = new THREE.Group();
    const wall = M('#fff', { map: brickTex(), roughness: .8 });
    plane(g, 16, 8, wall, 0, 4, -3.2);
    box(g, 2.4, 3.4, .3, M('#5a3720', { roughness: .4, clearcoat: .6 }), .3, 1.7, -3.1);
    const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb66b').multiplyScalar(1.4) });
    plane(g, .85, 2.6, glass, -.15, 1.6, -2.94); plane(g, .85, 2.6, glass, .8, 1.6, -2.94);
    plane(g, .6, .35, E('#4aa0ff', 2.2), -.2, 2.2, -2.92);
    plane(g, .5, .6, E('#ff3a3a', 1.6), .75, 1.0, -2.92);
    for (const x of [-1.7, 2.3]) { sph(g, .2, E('#ffd9a0', 5), x, 2.4, -2.9); box(g, .1, .3, .2, M('#2a2a2a'), x, 2.2, -3.0); }
    floor(g, M('#7d6a58', { roughness: .9 }));
    box(g, 1.2, .7, .6, M('#6b4a30', { roughness: .5 }), 4, .35, -2.3);
    plant(g, -3, -2.5); plant(g, 3.2, -1.2, .6);
    return { g, clear: '#3a2a20', key: ['#ffe2c0', 2.6], rim: ['#ffc58a', 2.6], hemi: ['#ffe9d0', '#5a4030', .7], blur: 6 };
  },
  bedroom() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#e9b7c9', { roughness: .9 }), 0, 3.5, -3.2);
    const win = plane(g, 2.2, 1.6, new THREE.MeshBasicMaterial({ map: starTex() }), -1.8, 2.3, -3.15);
    box(g, 2.4, .12, .2, M('#fff'), -1.8, 1.45, -3.1); box(g, .08, 1.7, .1, M('#fff'), -1.8, 2.3, -3.1);
    sph(g, .18, E('#fff4c8', 3), -1.2, 2.7, -3.12);
    floor(g, M('#fff', { map: woodTex('#c79a6a', '#b4875a') }));
    box(g, 2.2, .5, 1.6, M('#f5f0ff', { roughness: .8 }), 2.6, .25, -2.2); box(g, 2.2, .25, 1.6, M('#9f7ce0', { roughness: .7 }), 2.6, .62, -2.2);
    box(g, 1.6, .08, .7, M('#8a5a34'), -.2, .9, -2.7); box(g, .08, .9, .6, M('#8a5a34'), -.95, .45, -2.7); box(g, .08, .9, .6, M('#8a5a34'), .55, .45, -2.7);
    cyl(g, .12, .16, .05, M('#333'), .3, .96, -2.8); cyl(g, .015, .015, .5, M('#333'), .3, 1.2, -2.8); sph(g, .14, E('#ffd27a', 4), .3, 1.5, -2.75);
    bulbs(g, new THREE.Vector3(-4, 3.4, -3.05), new THREE.Vector3(4, 3.4, -3.05), 18, '#ffcf8a', .4, 4);
    const pc = ['#ff5f7e', '#5fd3ff', '#ffd55f', '#9a7bff'];
    pc.forEach((col, i) => plane(g, .7, .95, M(col, { roughness: .6 }), 1.2 + i * .85, 2.4 + (i % 2) * .2, -3.18));
    plant(g, -3.4, -2.4);
    return { g, clear: '#2a1a2a', key: ['#ffe8d8', 2.4], rim: ['#b9a2ff', 2.0], hemi: ['#ffd8e8', '#4a3040', .9], blur: 7 };
  },
  studio() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#fff', { map: foamTex('#3c3a8a'), roughness: .95 }), 0, 3.5, -3.4);
    floor(g, M('#fff', { map: woodTex('#4a3020', '#3b2618') }));
    const glass = new THREE.MeshPhysicalMaterial({ color: '#ffb36b', emissive: new THREE.Color('#ff9a4a'), emissiveIntensity: 1.6, roughness: .1 });
    plane(g, 3.4, 1.5, glass, 2.6, 2.0, -3.35); box(g, 3.6, .12, .3, M('#222'), 2.6, 1.2, -3.3); box(g, 3.6, .12, .3, M('#222'), 2.6, 2.8, -3.3);
    const desk = rbox(g, 3.2, .35, 1.1, .05, M('#26262e', { roughness: .4, clearcoat: .6 }), -1.4, 1.0, -2.2); desk.rotation.x = -.15;
    const btns = ['#ff4a4a', '#4aff9a', '#4ab0ff', '#ffd24a'];
    for (let i = 0; i < 60; i++) sph(g, .025, E(btns[i % 4], 4), -2.8 + (i % 20) * .14, 1.2 - Math.floor(i / 20) * .05, -2.0 + Math.floor(i / 20) * .2);
    speaker(g, -3.0, 1.7, -2.5); speaker(g, .2, 1.7, -2.5);
    for (let i = 0; i < 2; i++) { box(g, .9, .55, .05, M('#111'), -2.0 + i * 1.2, 1.65, -2.6); plane(g, .82, .48, E(i ? '#5ab0ff' : '#b07cff', 1.3), -2.0 + i * 1.2, 1.65, -2.57); }
    const st = M('#222', { metalness: .6, roughness: .3 });
    cyl(g, .015, .015, 1.6, st, 1.6, .8, -1.4); const mic = cyl(g, .07, .07, .2, M('#c9c9c9', { metalness: 1, roughness: .2 }), 1.6, 1.7, -1.4);
    sph(g, .3, E('#ff3a3a', 3), 4.2, 3.0, -3.3);
    return { g, clear: '#14122a', key: ['#ffd9b8', 2.3], rim: ['#7d8cff', 3.0], hemi: ['#9aa0ff', '#2a1a10', .8], blur: 6 };
  },
  radio() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#2b6fe0', { roughness: .8 }), 0, 3.5, -3.3);
    for (let i = 0; i < 9; i++) plane(g, .9, 7, M(i % 2 ? '#3b82f0' : '#2563d8', { roughness: .8 }), -4 + i, 3.5, -3.28);
    const onair = plane(g, 1.8, .55, new THREE.MeshBasicMaterial({ map: textTex('ON AIR', { bg: '#200', col: '#ff3b3b', glow: '#f00' }), color: new THREE.Color(2.5, 2.5, 2.5) }), 1.6, 2.8, -3.2);
    floor(g, M('#3a3a44', { roughness: .7 }));
    rbox(g, 3.4, .12, 1.2, .05, M('#f5f5f5', { roughness: .3, clearcoat: .8 }), -.2, .95, -1.9);
    for (const x of [-1.2, .8]) { cyl(g, .012, .012, .6, M('#222'), x, 1.3, -1.8); cyl(g, .05, .05, .16, M('#1a1a1a', { metalness: .5 }), x, 1.62, -1.7).rotation.x = .8; }
    for (let i = 0; i < 3; i++) { box(g, .7, .45, .05, M('#111'), -2.4 + i * .9, 1.55, -2.6); plane(g, .62, .38, E(['#ffd24a', '#4affc9', '#ff6ad5'][i], 1.2), -2.4 + i * .9, 1.55, -2.57); }
    plant(g, 3.4, -2.6);
    return { g, clear: '#0f1f40', key: ['#fff0e0', 2.4], rim: ['#ff4a6a', 2.4], hemi: ['#a8c8ff', '#2a2a3a', .9], blur: 6 };
  },
  rehearsal() {
    const g = new THREE.Group();
    plane(g, 16, 8, M('#8d8d94', { roughness: .95 }), 0, 4, -4);
    floor(g, M('#5a5a62', { roughness: .6, clearcoat: .4 }));
    box(g, 6, .3, 3, M('#2a2a30'), 0, .15, -2.6);
    const kit = new THREE.Group(); kit.position.set(-.4, .3, -3); g.add(kit);
    const drum = M('#d43a3a', { clearcoat: 1, roughness: .2 }), chrome = M('#ddd', { metalness: 1, roughness: .15 });
    cyl(kit, .35, .35, .45, drum, 0, .35, 0).rotation.x = PI / 2; cyl(kit, .2, .2, .2, drum, -.5, .7, .1); cyl(kit, .2, .2, .2, drum, .5, .7, .1);
    for (const x of [-.9, .9]) { cyl(kit, .01, .01, 1.1, chrome, x, .55, 0); cyl(kit, .3, .3, .01, M('#e0b84a', { metalness: 1, roughness: .2 }), x, 1.1, 0); }
    speaker(g, 2.0, .75, -2.8, 1.4); speaker(g, -2.6, .75, -2.8, 1.4);
    bulbs(g, new THREE.Vector3(-5, 3.6, -3.8), new THREE.Vector3(5, 3.6, -3.8), 20, '#ffe0a0', .5, 4);
    const bm = beams(g, [[-2.5, 4.5, -3.5, .3, .25], [2.5, 4.5, -3.5, .3, -.25], [0, 4.6, -3.6, .2, 0]], '#c07cff');
    return { g, clear: '#1a1626', key: ['#fff', 2.2], rim: ['#c07cff', 3], hemi: ['#d0c0ff', '#303038', .8], blur: 6,
      update: t => bm.forEach((b, i) => b.rotation.z = b.userData.base[1] + s(t * .7 + i) * .3) };
  },
  bar() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#fff', { map: woodTex('#7a4a2a', '#6a3e22'), roughness: .7 }), 0, 3.5, -3.6);
    floor(g, M('#fff', { map: woodTex('#5a3a22', '#4a2e1a') }));
    for (let r = 0; r < 3; r++) bulbs(g, new THREE.Vector3(-5, 3.2 - r * .1, -3.4 + r * 1.2), new THREE.Vector3(5, 3.2 - r * .1, -3.4 + r * 1.2), 16, '#ffc46a', .45, 5);
    for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.6, z = -2.0 - (i % 2) * .6; cyl(g, .45, .45, .05, M('#3a2414', { clearcoat: .8 }), x, .75, z); cyl(g, .05, .05, .75, M('#222'), x, .37, z); sph(g, .05, E('#ffb04a', 6), x, .83, z); }
    for (let i = 0; i < 10; i++) { const p = person(g, -3.6 + i * .8 + R() * .3, -2.6 - (i % 2) * .8, null, PI * (R() * .4 - .2)); p.scale.setScalar(.9 + R() * .15); }
    plane(g, 2.4, .6, new THREE.MeshBasicMaterial({ map: textTex('LIVE MUSIC', { col: '#ffd27a', glow: '#ffa000', font: '900 70px Georgia' }), transparent: true, color: new THREE.Color(2.5, 2.5, 2.5) }), 0, 2.6, -3.55);
    return { g, clear: '#22140c', key: ['#ffd7a8', 2.4], rim: ['#ffb060', 2.8], hemi: ['#ffcf9a', '#3a2010', .8], blur: 7 };
  },
  theater() {
    const g = new THREE.Group();
    const red = M('#b3122a', { roughness: .6, sheen: 1, sheenColor: new THREE.Color('#ff6a7a') });
    for (let i = 0; i < 24; i++) { const m = cyl(g, .22, .22, 8, red, -6 + i * .52, 4, -4.2, 12); m.scale.z = .5; }
    floor(g, M('#fff', { map: woodTex('#5a3a22', '#4c311c') }));
    for (let i = 0; i < 12; i++) sph(g, .07, E('#ffe6a8', 5), -5.5 + i, .08, 1.5);
    const bm = beams(g, [[-3, 6, -2, .15, .45], [3, 6, -2, .15, -.45]], '#fff0d0');
    return { g, clear: '#140608', key: ['#fff4e0', 3], rim: ['#ff5a6a', 2], hemi: ['#ffd0d0', '#2a0a0a', .6], blur: 6 };
  },
  clubstage() { // a small club: brick wall, a low stage and a packed room right at the edge
    const g = new THREE.Group();
    plane(g, 16, 8, M('#fff', { map: brickTex('#5a3a32', '#2a1a16'), roughness: .85 }), 0, 4, -3.8);
    floor(g, M('#1a1414', { roughness: .4, clearcoat: .6 }));
    for (let r = 0; r < 2; r++) bulbs(g, new THREE.Vector3(-5, 3.6 - r * .3, -3.5 + r), new THREE.Vector3(5, 3.6 - r * .3, -3.5 + r), 14, '#ff9a5a', .4, 5);
    const bm = beams(g, [[-2.5, 4.4, -2, .25, .35], [2.5, 4.4, -2, .25, -.35]], '#ff7ab8');
    box(g, 12, .8, .3, M('#0e0a0a'), 0, -.4, 1.6);
    const pit = new THREE.Group(); pit.position.y = -.8; g.add(pit);
    const crowd = new Crowd(pit, 160, [-6, 6, 2.0, 9], { scale: 1.05, phones: .3 });
    return { g, clear: '#120808', key: ['#ffd0b0', 2.4], rim: ['#ff5aa0', 3], hemi: ['#ff9a7a', '#200808', .6], blur: 5, crowd: [crowd],
      update: t => bm.forEach((b, i) => { b.rotation.z = b.userData.base[1] + s(t * .9 + i * 2) * .3; }) };
  },
  theaterstage() { // a theater: red curtains behind, rows of seats out front, a balcony of phone lights
    const g = new THREE.Group();
    const red = M('#b3122a', { roughness: .6, sheen: 1, sheenColor: new THREE.Color('#ff6a7a') });
    for (let i = 0; i < 28; i++) { const m = cyl(g, .22, .22, 9, red, -7 + i * .52, 4.5, -4.2, 12); m.scale.z = .5; }
    floor(g, M('#fff', { map: woodTex('#5a3a22', '#4c311c') }));
    for (let i = 0; i < 12; i++) sph(g, .07, E('#ffe6a8', 5), -5.5 + i, .08, 1.5);
    const bm = beams(g, [[-3, 6, -2, .15, .45], [3, 6, -2, .15, -.45]], '#fff0d0');
    box(g, 14, 1.1, .3, M('#2a140c'), 0, -.55, 1.7);
    const pit = new THREE.Group(); pit.position.y = -1.1; g.add(pit);
    const crowd = new Crowd(pit, 320, [-9, 9, 2.4, 15], { scale: 1.05, phones: .2 });
    const bal = new THREE.Group(); bal.position.y = 2.2; g.add(bal);
    const dots = new Crowd(bal, 260, [-12, 12, 15, 21], { scale: 1.2, phones: .5 });
    return { g, clear: '#140608', key: ['#fff4e0', 3], rim: ['#ff5a6a', 2.2], hemi: ['#ffd0d0', '#2a0a0a', .6], blur: 5, crowd: [crowd, dots],
      update: t => bm.forEach((b, i) => { b.rotation.z = b.userData.base[1] + s(t * .5 + i * 2) * .2; }) };
  },
  arena(o = {}) {
    const g = new THREE.Group();
    const big = o.big;
    floor(g, M('#15151c', { roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }));
    const truss = M('#3a3a44', { metalness: .8, roughness: .3 });
    for (const x of [-6, 6]) box(g, .3, 7, .3, truss, x, 3.5, -4);
    box(g, 12.3, .3, .3, truss, 0, 7, -4);
    const scr = ledScreen(g, 8, 3.6, 0, 3.4, -5.5, o.colors || ['#ff2a8a', '#7a3cff', '#2ad1ff', '#ff2a8a']);
    const bm = beams(g, [[-5, 6.8, -4, .35, .5], [-2.5, 6.8, -4, .3, .2], [2.5, 6.8, -4, .3, -.2], [5, 6.8, -4, .35, -.5]], o.beam || '#8ad8ff');
    // stage deck edge, then the pit crowd in front of the stage (seen as silhouettes, and from behind the artist in events)
    box(g, 14, 1.4, .3, M('#101014'), 0, -.7, 1.6);
    for (let i = 0; i < 9; i++) sph(g, .07, E('#9fd8ff', 4), -6 + i * 1.5, .04, 1.55);
    const pit = new THREE.Group(); pit.position.y = -1.3; g.add(pit);
    const crowd = new Crowd(pit, big ? 700 : 450, [-11, 11, 2.2, 22], { scale: 1.1, phones: .25 });
    // side and back seating bowl with lights
    const bowl = new THREE.Group(); g.add(bowl);
    for (let r = 0; r < 5; r++) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(20 + r * 2.5, 20 + r * 2.5, 1.2, 64, 1, true, -PI * .45, PI * .9), M('#1a1a24', { side: THREE.DoubleSide })); ring.position.set(0, 1 + r * 2, 6); bowl.add(ring); }
    const dots = new Crowd(bowl, big ? 800 : 400, [-20, 20, 18, 30], { scale: 1.6, phones: .6 }); bowl.position.y = 1.5;
    return { g, clear: '#05050c', key: ['#ffffff', 2.8], rim: [o.beam || '#5ab8ff', 3.6], hemi: ['#6a7aff', '#100818', .5], blur: 4, crowd: [crowd, dots],
      update: t => { scr(t); bm.forEach((b, i) => { b.rotation.z = b.userData.base[1] + s(t * .8 + i * 1.3) * .35; b.rotation.x = b.userData.base[0] + c(t * .6 + i) * .15; }); } };
  },
  stadium() { const r = SETS.arena({ big: true, colors: ['#ff4ad5', '#ffd24a', '#4affd2', '#4a7aff'], beam: '#ffd0ff' }); r.clear = '#0a0a24';
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ map: starTex(), side: THREE.BackSide })); r.g.add(sky); return r; },
  festival(o = {}) {
    const g = new THREE.Group();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.MeshBasicMaterial({ map: gradTex(o.sky || [[0, '#2b1e6a'], [.35, '#c84a8a'], [.5, '#ff9a5a'], [.56, '#ffd28a'], [1, '#ffd28a']]), side: THREE.BackSide }));
    g.add(sky);
    sph(g, 3, E('#ffcf7a', 2.2), 10, 6, -60);
    floor(g, M(o.ground || '#6a8a3a', { roughness: .95 }), 200);
    const crowd = new Crowd(g, 900, [-16, 16, -26, -5], { scale: 1.05, phones: .1 });
    // palms + wheel
    const trunk = M('#7a5030', { roughness: .8 }), leaf = M('#2a7a3a', { clearcoat: .5 });
    for (const [x, z, h] of [[-14, -30, 9], [-18, -36, 11], [15, -32, 10], [20, -40, 12]]) {
      const t = cyl(g, .25, .35, h, trunk, x, h / 2, z, 10);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const l = sph(g, 1.2, leaf, x + c(a) * 1.4, h + .1, z + s(a) * 1.4); l.scale.set(1.6, .25, .5); l.rotation.y = -a; l.rotation.z = -.3; }
    }
    if (!o.noWheel) {
      const wheel = new THREE.Group(); wheel.position.set(-24, 12, -52); g.add(wheel);
      const wm = M('#f2f2f2', { metalness: .4 });
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(9, .2, 8, 64), wm));
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; const sp = box(wheel, .1, 9, .1, wm, c(a) * 4.5, s(a) * 4.5, 0); sp.rotation.z = a + PI / 2; sph(wheel, .5, E(['#ff4a8a', '#ffd24a', '#4ad8ff'][i % 3], 3), c(a) * 9, s(a) * 9, 0); }
      g.userData.wheel = wheel;
    }
    // main stage frame behind crowd? No — artist is on the stage, crowd faces her; flags on poles
    for (let i = 0; i < 10; i++) { const x = -15 + i * 3.3; cyl(g, .05, .05, 6, M('#ddd'), x, 3, -28); const f = plane(g, 1, 1.6, M(['#ff4a6a', '#ffd24a', '#4ac8ff', '#9a6aff'][i % 4], { side: THREE.DoubleSide }), x + .5, 5.2, -28); }
    const bm = beams(g, [[-6, 7, -2, .2, .6], [6, 7, -2, .2, -.6]], o.beam || '#ffe0a0');
    if (o.mud) { floor(g, M('#4a3a2a', { roughness: .4, clearcoat: .6 }), 200); }
    return { g, clear: '#2b1e6a', key: [o.key || '#ffd8b0', 2.6], rim: [o.rim || '#ff7a9a', 3], hemi: [o.hs || '#ffb08a', '#3a4a2a', 1.0], blur: 4, crowd: [crowd],
      update: t => { if (g.userData.wheel) g.userData.wheel.rotation.z = t * .05; bm.forEach((b, i) => b.rotation.z = b.userData.base[1] + s(t * .6 + i) * .3); } };
  },
  festnight() { return SETS.festival({ sky: [[0, '#05061a'], [.45, '#1a1050'], [.55, '#3a1a6a'], [1, '#3a1a6a']], ground: '#2a3a2a', key: '#e0e8ff', rim: '#6a8aff', hs: '#5a6aff', mud: true, noWheel: true, beam: '#c0a0ff' }); },
  awards() {
    const g = new THREE.Group();
    const back = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#101018'; x.fillRect(0, 0, w, h); x.font = '700 30px Georgia'; x.fillStyle = '#d9b75a'; for (let y = 0; y < 8; y++) for (let i = 0; i < 4; i++) x.fillText('★ AWARDS', (i * 140 + (y % 2) * 70) - 30, y * 64 + 40); }, [3, 2]);
    plane(g, 14, 7, new THREE.MeshStandardMaterial({ map: back, roughness: .5 }), 0, 3.5, -3);
    floor(g, M('#222'));
    plane(g, 2.6, 20, M('#b3122a', { roughness: .8, sheen: 1, sheenColor: new THREE.Color('#ff4a5a') }), 0, .01, -1, -PI / 2);
    const gold = M('#e0b84a', { metalness: 1, roughness: .2 });
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { cyl(g, .04, .06, 1, gold, sd * 1.8, .5, 2 - i * 1.4); }
    const flashes = [];
    for (let i = 0; i < 14; i++) { const f = sph(g, .12, E('#ffffff', 8), (R() - .5) * 9, 1.4 + R() * .6, -2.2 - R() * .5); f.visible = false; flashes.push(f); }
    for (let i = 0; i < 12; i++) { const p = person(g, (i < 6 ? -1 : 1) * (2.6 + (i % 6) * .55), -2.4 + (i % 2) * .5, '#1a1a1a', (i < 6 ? 1 : -1) * .6); }
    return { g, clear: '#08080c', key: ['#ffffff', 2.8], rim: ['#ffd27a', 2.6], hemi: ['#ffeacc', '#200810', .7], blur: 6,
      update: t => flashes.forEach(f => { f.visible = R() < .04; }) };
  },
  tv() {
    const g = new THREE.Group();
    const sky = canvasTex(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1a4a'); gr.addColorStop(1, '#5a2a7a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { const bw = 20 + R() * 40, bh = 80 + R() * 300, bx = R() * w; x.fillStyle = '#121230'; x.fillRect(bx, h - bh, bw, bh); for (let k = 0; k < 30; k++) { x.fillStyle = R() < .5 ? '#ffd27a' : '#6ac0ff'; x.fillRect(bx + 3 + (k % 4) * (bw / 4), h - bh + 6 + Math.floor(k / 4) * 12, 3, 5); } } });
    plane(g, 16, 6, new THREE.MeshBasicMaterial({ map: sky, color: new THREE.Color(1.6, 1.6, 1.6) }), 0, 3, -4);
    floor(g, M('#3a2a4a', { roughness: .3, clearcoat: 1 }));
    rbox(g, 2.4, .9, .8, .1, M('#f2f2f2', { clearcoat: 1, roughness: .2 }), 2.2, .45, -2.2);
    rbox(g, 2.6, .5, .9, .2, M('#e84a6a', { roughness: .7, sheen: 1 }), -2.2, .45, -2.4); rbox(g, 2.6, .8, .3, .15, M('#e84a6a', { roughness: .7 }), -2.2, .8, -2.8);
    plant(g, 3.8, -3); plant(g, -4, -3.2);
    for (let i = 0; i < 5; i++) sph(g, .1, E('#ffffff', 5), -4 + i * 2, 5, -3);
    return { g, clear: '#0a1030', key: ['#fff4ea', 2.6], rim: ['#7a9aff', 2.8], hemi: ['#c0b0ff', '#2a1a2a', .8], blur: 6 };
  },
  tv70() { // a 1970s variety stage: wood paneling, orange curtains, marquee bulbs, boxy cameras
    const g = new THREE.Group();
    const wood = canvasTex(512, 256, (x, w, h) => { for (let i = 0; i < 32; i++) { x.fillStyle = ['#6a3e1e', '#7a4a24', '#5a3418', '#8a5a2e'][i % 4]; x.fillRect(i * 16, 0, 16, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i * 16, 0, 1, h); } }, [3, 1]);
    plane(g, 16, 7, new THREE.MeshStandardMaterial({ map: wood, roughness: .7 }), 0, 3.5, -4.2);
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) cyl(g, .2, .2, 6, M(['#e8761e', '#d0601a'][i % 2], { roughness: .8, sheen: 1 }), sd * (2.6 + i * .36), 3, -3.9, 12);
    const bulb = E('#ffd890', 4);
    for (let i = 0; i < 15; i++) { sph(g, .07, bulb, -3.5 + i * .5, 4.6, -3.8); }
    for (let i = 0; i < 8; i++) { sph(g, .07, bulb, -3.5, 4.6 - i * .5, -3.8); sph(g, .07, bulb, 3.5, 4.6 - i * .5, -3.8); }
    floor(g, M('#b8762e', { roughness: .95, sheen: 1, sheenColor: new THREE.Color('#e8a050') }));
    rbox(g, 7, .25, 2.4, .08, M('#5a3a20', { roughness: .4, clearcoat: .6 }), 0, .12, -2.6);
    const cam = M('#3a3a3a', { roughness: .5 });
    for (const sd of [-1, 1]) { box(g, .6, .5, .9, cam, sd * 3.6, 1.5, -1.2); cyl(g, .12, .12, .3, M('#111'), sd * 3.6, 1.5, -.6).rotation.x = PI / 2; cyl(g, .05, .05, 1.3, cam, sd * 3.6, .65, -1.2); }
    return { g, clear: '#2a1408', key: ['#ffe0b0', 2.4], rim: ['#ffb060', 2.4], hemi: ['#ffd0a0', '#3a2010', .9], blur: 6 };
  },
  tv80() { // an 80s studio: neon grid, glossy black floor, neon tubes
    const g = new THREE.Group();
    const grid = canvasTex(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a0018'); gr.addColorStop(1, '#3a0a4a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#ff3ad0'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(w / 2 + (i - 8) * 20, h * .55); x.lineTo(w / 2 + (i - 8) * 150, h); x.stroke(); }
      for (let k = 0; k < 7; k++) { const y = h * .55 + Math.pow(k / 7, 1.8) * h * .45; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
      const sun = x.createLinearGradient(0, h * .15, 0, h * .55); sun.addColorStop(0, '#ffd24a'); sun.addColorStop(1, '#ff3a8a'); x.fillStyle = sun; x.beginPath(); x.arc(w / 2, h * .55, 150, PI, 0); x.fill(); });
    plane(g, 16, 7, new THREE.MeshBasicMaterial({ map: grid, color: new THREE.Color(1.4, 1.4, 1.4) }), 0, 3.3, -4.2);
    floor(g, M('#0a0a12', { roughness: .15, clearcoat: 1 }));
    for (const [x, col] of [[-3.2, '#3af0ff'], [-2.4, '#ff3ad0'], [2.4, '#ff3ad0'], [3.2, '#3af0ff']]) box(g, .08, 3.6, .08, E(col, 3), x, 1.8, -3.4);
    box(g, 6, .06, .06, E('#3af0ff', 3), 0, 3.7, -3.4);
    rbox(g, 2.2, .7, .8, .1, M('#1a1a2a', { clearcoat: 1, roughness: .2 }), 2.4, .35, -2.2);
    return { g, clear: '#0a0018', key: ['#ffffff', 2.4], rim: ['#ff3ad0', 3.2], hemi: ['#a080ff', '#1a0a2a', .8], blur: 6 };
  },
  office() {
    const g = new THREE.Group();
    const city = canvasTex(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ac8ff'); gr.addColorStop(1, '#e0f0ff'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { const bw = 30 + R() * 50, bh = 100 + R() * 280; x.fillStyle = ['#6a8ab0', '#8aa0c0', '#5a7090'][i % 3]; x.fillRect(R() * w, h - bh, bw, bh); } });
    plane(g, 14, 6, new THREE.MeshBasicMaterial({ map: city, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, 3, -4.2);
    for (let i = 0; i < 8; i++) box(g, .12, 6, .12, M('#222'), -6 + i * 1.7, 3, -4.1);
    floor(g, M('#d8d0c8', { roughness: .3, clearcoat: .8 }));
    rbox(g, 2.8, .1, 1.2, .04, M('#2a2a2a', { clearcoat: 1, roughness: .2 }), 1.2, .9, -2.2); box(g, .1, .9, 1, M('#aaa', { metalness: 1 }), 0, .45, -2.2); box(g, .1, .9, 1, M('#aaa', { metalness: 1 }), 2.4, .45, -2.2);
    const gold = M('#f3c64f', { metalness: 1, roughness: .15 }), plat = M('#e8e8f0', { metalness: 1, roughness: .1 });
    for (let i = 0; i < 4; i++) { const sx = -3.6 + i * .9; box(g, .7, .9, .05, M('#111'), sx, 2.3, -3.9); const d = cyl(g, .25, .25, .02, i % 2 ? plat : gold, sx, 2.35, -3.85, 32); d.rotation.x = PI / 2; }
    rbox(g, 1, 1.1, .8, .15, M('#3a2a1a', { roughness: .5, clearcoat: .6 }), 1.2, .55, -3.2);
    plant(g, -4, -3); plant(g, 3.8, -3.4, 1.4);
    return { g, clear: '#a0c8f0', key: ['#ffffff', 2.4], rim: ['#ffe8c8', 2.0], hemi: ['#e0f0ff', '#8a8070', 1.1], blur: 6 };
  },
  film() {
    const g = new THREE.Group();
    plane(g, 16, 8, M('#2ad16a', { roughness: .9 }), 0, 4, -4.5);
    floor(g, M('#3a3a3a', { roughness: .8 }));
    const st = M('#222', { metalness: .7, roughness: .3 });
    for (const [x, z, col] of [[-3, -2, '#fff6e0'], [3.2, -2.4, '#cfe4ff']]) {
      cyl(g, .03, .03, 2.4, st, x, 1.2, z); const hd = rbox(g, .6, .5, .4, .06, M('#111'), x, 2.5, z); sph(g, .22, E(col, 6), x, 2.5, z + .22);
    }
    const cam = new THREE.Group(); cam.position.set(-1.4, 0, -2.8); g.add(cam);
    cyl(cam, .04, .04, 1.4, st, 0, .7, 0); rbox(cam, .5, .35, .7, .05, M('#1a1a1a'), 0, 1.5, 0); cyl(cam, .12, .12, .3, M('#333'), 0, 1.5, .45).rotation.x = PI / 2;
    box(g, .7, .05, .5, M('#c03030'), 1.6, .8, -3); cyl(g, .03, .03, .8, M('#5a3a22'), 1.4, .4, -3); cyl(g, .03, .03, .8, M('#5a3a22'), 1.8, .4, -3);
    for (let i = 0; i < 4; i++) person(g, 2.5 + i * .7, -3.2 - (i % 2) * .5, '#1a1a1a', -.3);
    return { g, clear: '#103a20', key: ['#fff8ee', 3.0], rim: ['#cfe4ff', 2.6], hemi: ['#d0ffe0', '#202020', .8], blur: 6 };
  },
  home() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#f3e6d3', { roughness: .9 }), 0, 3.5, -3.4);
    const win = plane(g, 3, 2, new THREE.MeshBasicMaterial({ map: gradTex([[0, '#9fd4ff'], [1, '#fff3d0']]), color: new THREE.Color(1.8, 1.8, 1.8) }), 1.6, 2.2, -3.35);
    box(g, 3.2, .12, .2, M('#fff'), 1.6, 1.15, -3.3);
    floor(g, M('#fff', { map: woodTex('#d8b48a', '#c9a57a') }));
    rbox(g, 3.0, .5, 1.0, .2, M('#6a8adf', { roughness: .8, sheen: 1, sheenColor: new THREE.Color('#bcd0ff') }), -1.6, .45, -2.6); rbox(g, 3.0, .8, .35, .15, M('#6a8adf', { roughness: .8 }), -1.6, .85, -3.05);
    for (const x of [-2.6, -.6]) rbox(g, .5, .5, .2, .1, M(x < -1 ? '#ffd24a' : '#ff7a9a', { roughness: .8 }), x, .9, -2.75);
    rbox(g, 1.2, .1, .7, .03, M('#fff', { clearcoat: 1, roughness: .2 }), -1.5, .45, -1.6);
    plant(g, 3.6, -2.8, 1.5); plant(g, -3.8, -3);
    cyl(g, .02, .02, 1.8, M('#222'), 3.0, .9, -3.0); sph(g, .25, E('#ffe8b0', 2.6), 3.0, 1.9, -3.0);
    return { g, clear: '#e0d0b8', key: ['#fff4e0', 2.5], rim: ['#ffffff', 1.8], hemi: ['#fff0dc', '#8a7050', 1.1], blur: 7 };
  },
  cabin() {
    const g = new THREE.Group();
    plane(g, 14, 7, M('#fff', { map: woodTex('#6a4a30', '#5a3e28'), roughness: .8 }), 0, 3.5, -3.4);
    const fog = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#a8b4b0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(40,60,50,${.3 + R() * .5})`; const tx = R() * w, th = 80 + R() * 170; x.beginPath(); x.moveTo(tx, h - th); x.lineTo(tx - 16, h); x.lineTo(tx + 16, h); x.fill(); } });
    plane(g, 2.4, 1.6, new THREE.MeshBasicMaterial({ map: fog, color: new THREE.Color(1.3, 1.3, 1.3) }), -1.6, 2.2, -3.35);
    floor(g, M('#fff', { map: woodTex('#7a5a3a', '#6a4a2e') }));
    rbox(g, 1.8, 1.6, .8, .1, M('#7a7068', { roughness: .9 }), 2.4, .8, -3.0); plane(g, .9, .6, E('#ff8a2a', 2.6), 2.4, .5, -2.59);
    const plaid = canvasTex(64, 64, (x) => { x.fillStyle = '#8a2a2a'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 20, 64, 10); x.fillRect(20, 0, 10, 64); }, [3, 3]);
    rbox(g, 2.4, .5, 1, .2, M('#fff', { map: plaid, roughness: .9 }), -1.4, .45, -2.5);
    for (let i = 0; i < 6; i++) sph(g, .04, E('#ffd08a', 4), -3 + i * .5, 3, -3.3);
    return { g, clear: '#2a2018', key: ['#ffe0c0', 2.2], rim: ['#ff9a4a', 2.4], hemi: ['#d0c8b8', '#3a2a1a', .9], blur: 7 };
  },
  city() {
    const g = new THREE.Group();
    floor(g, M('#1a1a24', { roughness: .15, clearcoat: 1, clearcoatRoughness: .05 }));
    const cols = ['#ff3ac8', '#3ae0ff', '#ffd23a', '#7a5aff'];
    for (let i = 0; i < 7; i++) { const x = -9 + i * 3, h = 6 + R() * 6; box(g, 2.6, h, 2, M('#242438', { roughness: .6 }), x, h / 2, -6 - (i % 2) * 2);
      for (let k = 0; k < 10; k++) plane(g, .3, .4, E(R() < .5 ? '#ffd8a0' : '#9ac8ff', 1.4), x - 1 + (k % 4) * .65, 1.5 + Math.floor(k / 4) * 1.4, -4.98 - (i % 2) * 2); }
    ['MUSIC', 'OPEN', 'VINYL', 'LIVE'].forEach((w, i) => plane(g, 1.8, .5, new THREE.MeshBasicMaterial({ map: textTex(w, { col: cols[i], glow: cols[i] }), transparent: true, color: new THREE.Color(3, 3, 3) }), -6 + i * 4, 3 + (i % 2), -4.9));
    return { g, clear: '#06060f', key: ['#ffd8f0', 2.2], rim: ['#3ae0ff', 3.4], hemi: ['#7a5aff', '#100818', .7], blur: 5 };
  },
  plane() { // private jet / travel
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 14, 32, 1, true), M('#f4efe6', { side: THREE.BackSide, roughness: .7 })); cab.rotation.x = PI / 2; cab.position.set(0, 1.6, -4); g.add(cab);
    floor(g, M('#6a5a4a', { roughness: .9 }));
    for (let i = 0; i < 4; i++) { rbox(g, .9, 1.1, .9, .2, M('#e8dcc0', { roughness: .4, clearcoat: .6 }), -1.4, .6, -2 - i * 2.2); rbox(g, .9, 1.1, .9, .2, M('#e8dcc0', { roughness: .4 }), 1.4, .6, -2 - i * 2.2);
      plane(g, .5, .35, new THREE.MeshBasicMaterial({ map: gradTex([[0, '#4a8aff'], [1, '#ffffff']]), color: new THREE.Color(2, 2, 2) }), -2.1, 1.7, -2 - i * 2.2, 0, PI / 2); }
    return { g, clear: '#d0c8b8', key: ['#fff4e0', 2.4], rim: ['#bcd8ff', 2], hemi: ['#fff', '#6a5a4a', 1.0], blur: 6 };
  },
};
export const SET_KEYS = Object.keys(SETS);

// ---------- shaders ----------
const FS_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const BLUR_FRAG = `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
void main(){ vec4 c=texture2D(tex,vUv)*0.2270270270;
 c+=texture2D(tex,vUv+dir*1.3846153846)*0.3162162162; c+=texture2D(tex,vUv-dir*1.3846153846)*0.3162162162;
 c+=texture2D(tex,vUv+dir*3.2307692308)*0.0702702703; c+=texture2D(tex,vUv-dir*3.2307692308)*0.0702702703; gl_FragColor=c; }`;
const COMP_FRAG = `uniform sampler2D tex; uniform sampler2D sharp; uniform float mixSharp; uniform float vig; varying vec2 vUv;
void main(){ vec4 c=mix(texture2D(tex,vUv),texture2D(sharp,vUv),mixSharp); float d=distance(vUv,vec2(.5)); c.rgb*=1.-vig*smoothstep(.35,.85,d);
 gl_FragColor=vec4(c.rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    this.scene.environmentIntensity = .45;
    this.camera = new THREE.PerspectiveCamera(30, 1, .1, 300);
    this.hemi = new THREE.HemisphereLight('#fff', '#444', 1);
    this.key = new THREE.DirectionalLight('#fff', 2.5); this.key.position.set(1.6, 5, 3.2); this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024); Object.assign(this.key.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -1, near: .5, far: 15 }); this.key.shadow.bias = -.0005; this.key.shadow.radius = 4;
    this.rim = new THREE.DirectionalLight('#9cf', 2.5); this.rim.position.set(-3, 3, -4);
    this.fill = new THREE.DirectionalLight('#fff', .5); this.fill.position.set(-3, 1.5, 3);
    for (const l of [this.hemi, this.key, this.rim, this.fill]) { l.layers.enableAll(); this.scene.add(l); }
    this.scene.add(this.key.target);
    // sharp layer: artist + NPCs
    this.actors = new THREE.Group(); this.scene.add(this.actors);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    blob.rotation.x = -PI / 2; blob.position.y = .005; this.actors.add(blob); this.blob = blob;
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .28 })); catcher.rotation.x = -PI / 2; catcher.position.y = .003; catcher.receiveShadow = true; this.actors.add(catcher);
    this.setRoot = new THREE.Group(); this.scene.add(this.setRoot);
    this.setCache = {}; this.cur = null; this.curKey = null;
    this.npcs = [];
    // post
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.blurMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: FS_VERT, fragmentShader: BLUR_FRAG, depthTest: false, depthWrite: false, toneMapped: false });
    this.compMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, sharp: { value: null }, mixSharp: { value: 0 }, vig: { value: .35 } }, vertexShader: FS_VERT, fragmentShader: COMP_FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(tri, this.blurMat); this.quad.frustumCulled = false;
    this.postScene = new THREE.Scene(); this.postScene.add(this.quad); this.postCam = new THREE.OrthographicCamera();
    this.rts = null;
    // camera framing
    this.frame = { shiftX: 0, shiftY: 0, dist: 4.6, h: .98, look: .95, yaw: 0, fov: 30 };
    this.camAnim = null; this.blurAmt = 6; this.blurTarget = 6;
    this.clock = new THREE.Clock(); this.t = 0;
    this.drag = 0; this.dragV = 0;
    this.quality = 1;
    this.resize();
    addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  setArtist(look) {
    if (!this.artist) { this.artist = new Avatar(look); this.actors.add(this.artist.root); }
    else this.artist.setLook(look);
  }
  addNPC(look, x, z, ry = 0, anim = 'idle') {
    const a = new Avatar(look); a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.setAnim(anim, true);
    this.actors.add(a.root); this.npcs.push(a);
    const b = this.blob.clone(); b.position.set(x, .005, z); this.actors.add(b); a.blob = b;
    return a;
  }
  clearNPCs() { for (const a of this.npcs) { this.actors.remove(a.root); this.actors.remove(a.blob); a.dispose(); } this.npcs = []; }
  setSet(key) {
    if (key === 'tv' && this.era) key = this.era < 1980 ? 'tv70' : this.era < 1995 ? 'tv80' : 'tv'; // the studio matches the decade
    if (!SETS[key]) key = 'street';
    if (key === this.curKey) return;
    if (this.cur) this.setRoot.remove(this.cur.g);
    let st = this.setCache[key];
    if (!st) { st = SETS[key](); st.g.traverse(o => { o.layers.set(1); if (o.isMesh) o.receiveShadow = true; }); this.setCache[key] = st; }
    this.cur = st; this.curKey = key; this.setRoot.add(st.g);
    this.hemi.color.set(st.hemi[0]); this.hemi.groundColor.set(st.hemi[1]); this.hemi.intensity = st.hemi[2];
    this.key.color.set(st.key[0]); this.key.intensity = st.key[1];
    this.rim.color.set(st.rim[0]); this.rim.intensity = st.rim[1];
    this.blurTarget = st.blur;
  }
  // Event effects: confetti, a spotlight on the artist, a crowd in the foreground, sweeping light beams.
  setFX(list = []) {
    if (this.fx) { this.actors.remove(this.fx.g); this.fx.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.fx = null; }
    this.hemi.intensity = this.cur ? this.cur.hemi[2] : 1;
    if (!list.length) return;
    const g = new THREE.Group(), fx = { g, list, parts: [] }; this.actors.add(g); this.fx = fx;
    if (list.includes('spot')) {
      const geo = new THREE.CylinderGeometry(.35, 1.1, 7, 32, 1, true); geo.translate(0, -3.5, 0);
      const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d8').multiplyScalar(.035), alphaMap: beamTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      cone.position.set(0, 7, -.6); g.add(cone);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(.9, 40), new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: .1, depthWrite: false }));
      pool.rotation.x = -PI / 2; pool.position.y = .008; g.add(pool);
      this.hemi.intensity *= .7;
    }
    if (list.includes('lights')) fx.beams = beams(g, [[-3.5, 6, -3, .35, .5], [3.5, 6, -3, .35, -.5], [-1.5, 6.5, -4, .2, .25], [1.5, 6.5, -4, .2, -.25]], '#6a4aa0');
    if (list.includes('crowd')) { fx.crowd = new Crowd(g, 110, [-3.6, 3.6, 2.3, 3.6], { scale: .42, phones: .08, colors: ['#1a1a2a', '#2a2240', '#22283a', '#3a2a4a', '#141a28'] }); }
    if (list.includes('confetti')) {
      const n = 420, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), cc = new THREE.Color(), pal = ['#ffd24a', '#ff4ad5', '#4affd2', '#4a7aff', '#ffffff', '#ff7a3a'];
      fx.conf = []; for (let i = 0; i < n; i++) { fx.conf.push({ x: (R() - .5) * 6, y: 2 + R() * 4.5, z: (R() - .5) * 3, v: .4 + R() * .6, ph: R() * 6 }); cc.set(pal[i % pal.length]); col.set([cc.r, cc.g, cc.b], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      fx.points = new THREE.Points(geo, new THREE.PointsMaterial({ size: .07, vertexColors: true })); fx.points.frustumCulled = false; g.add(fx.points);
    }
    this.updateFX(0);
  }
  updateFX(dt) {
    const fx = this.fx; if (!fx) return;
    if (fx.crowd) fx.crowd.update(this.t);
    if (fx.beams) fx.beams.forEach((b, i) => { b.rotation.z = b.userData.base[1] + s(this.t * .8 + i) * .35; b.rotation.x = b.userData.base[0] + s(this.t * .6 + i * 2) * .15; });
    if (fx.points) {
      const p = fx.points.geometry.attributes.position;
      fx.conf.forEach((c, i) => { c.y -= c.v * dt; if (c.y < 0) c.y = 4 + R() * 2; p.setXYZ(i, c.x + s(this.t * 1.5 + c.ph) * .15, c.y, c.z); });
      p.needsUpdate = true;
    }
  }
  // A sign above the stage naming the city, for show nights. setBanner(null) removes it.
  setBanner(text) {
    if (this.banner) { this.actors.remove(this.banner); this.banner.geometry.dispose(); this.banner.material.map.dispose(); this.banner.material.dispose(); this.banner = null; }
    if (!text) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: textTex(text, { w: 1024, h: 256, font: `900 ${Math.min(120, Math.round(1700 / text.length))}px system-ui`, col: '#fff', glow: '#ff4ad5' }), transparent: true, color: new THREE.Color(2.2, 2.2, 2.2), depthWrite: false }));
    m.position.set(0, 4.5, -3.4); this.actors.add(m); this.banner = m;
  }
  setCrowdEnergy(e) { if (this.cur && this.cur.crowd) this.cur.crowd.forEach(c => c.energy = e); }
  // framing presets: 'side' (artist on the left, menu on the right), 'center', 'event'
  setFrame(mode, opt = {}) {
    const land = innerWidth > innerHeight;
    const f = this.frame; f.yaw = 0;
    if (mode === 'side') Object.assign(f, land ? { shiftX: .2, shiftY: -.09, dist: 5.4, h: 1.0, look: .93, fov: 30 } : { shiftX: 0, shiftY: .06, dist: 9.2, h: 1.25, look: .95, fov: 30 });
    else if (mode === 'event') Object.assign(f, land ? { shiftX: 0, shiftY: .13, dist: 4.9, h: 1.2, look: 1.02, fov: 32 } : { shiftX: 0, shiftY: .1, dist: 9.4, h: 1.25, look: 1.05, fov: 34 });
    else if (mode === 'close') Object.assign(f, land ? { shiftX: .18, shiftY: 0, dist: 2.4, h: 1.45, look: 1.4, fov: 30 } : { shiftX: 0, shiftY: .12, dist: 2.8, h: 1.45, look: 1.38, fov: 30 });
    else if (mode === 'creator') Object.assign(f, land ? { shiftX: .2, shiftY: 0, dist: 4.4, h: 1.0, look: .93, fov: 30 } : { shiftX: 0, shiftY: .27, dist: 9.6, h: 1.2, look: .95, fov: 30 });
    Object.assign(f, opt);
    this.frameMode = mode;
    this.resize();
  }
  resize() {
    const r = this.renderer, w = innerWidth, h = innerHeight;
    r.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.fov = this.frame.fov;
    const f = this.frame;
    if (f.shiftX || f.shiftY) this.camera.setViewOffset(w, h, f.shiftX * w, f.shiftY * h, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    const v = new THREE.Vector2(); r.getDrawingBufferSize(v);
    const q = this.quality;
    const mk = (k) => new THREE.WebGLRenderTarget(Math.max(2, v.x * k | 0), Math.max(2, v.y * k | 0), { type: THREE.HalfFloatType, depthBuffer: k > .3 });
    if (this.rts) Object.values(this.rts).forEach(t => t.dispose());
    this.rts = { full: mk(.5 * q), a: mk(.25), b: mk(.25) };
  }
  loop() {
    requestAnimationFrame(this.loop);
    const dt = Math.min(.05, this.clock.getDelta()); this.t += dt;
    if (document.hidden) return;
    if (this.artist) { this.artist.update(dt); }
    for (const n of this.npcs) n.update(dt);
    this.updateFX(dt);
    if (this.cur) { this.cur.update && this.cur.update(this.t); if (this.cur.crowd) this.cur.crowd.forEach(c => c.update(this.t)); }
    // camera
    const f = this.frame;
    this.dragV *= .92; this.drag += this.dragV;
    if (!this.dragging) this.drag *= .985;
    if (this.artist) this.artist.root.rotation.y = this.drag + (this.artistYaw || 0);
    let yaw = f.yaw + s(this.t * .15) * .05, dist = f.dist;
    if (this.camAnim) { const k = Math.min(1, (this.t - this.camAnim.t0) / this.camAnim.dur); yaw += this.camAnim.yaw * (1 - k); dist *= 1 + this.camAnim.zoom * (1 - k * k * (3 - 2 * k)); if (k >= 1) this.camAnim = null; }
    this.camera.position.set(s(yaw) * dist, f.h + (dist - 4.6) * .05, c(yaw) * dist);
    this.camera.lookAt(0, f.look, 0);
    this.blurAmt += (this.blurTarget - this.blurAmt) * Math.min(1, dt * 3);
    this.render();
  }
  dolly(zoom = .35, yaw = .25, dur = 2.4) { this.camAnim = { t0: this.t, zoom, yaw, dur }; }
  render() {
    const r = this.renderer, cam = this.camera, rt = this.rts;
    r.autoClear = true;
    // 1) set only (layer 1) to half-res target
    cam.layers.set(1);
    r.setClearColor(this.cur ? this.cur.clear : '#000', 1);
    r.setRenderTarget(rt.full); r.clear(); r.render(this.scene, cam);
    // 2) blur at quarter res
    this.quad.material = this.blurMat;
    const passes = 2, amt = this.blurAmt * .45;
    let src = rt.full;
    for (let i = 0; i < passes; i++) {
      const k = amt * (i + 1) / passes;
      this.blurMat.uniforms.tex.value = src.texture; this.blurMat.uniforms.dir.value.set(k / rt.a.width, 0);
      r.setRenderTarget(rt.b); r.render(this.postScene, this.postCam);
      this.blurMat.uniforms.tex.value = rt.b.texture; this.blurMat.uniforms.dir.value.set(0, k / rt.a.height);
      r.setRenderTarget(rt.a); r.render(this.postScene, this.postCam);
      src = rt.a;
    }
    // 3) composite background
    r.setRenderTarget(null);
    this.quad.material = this.compMat; this.compMat.uniforms.tex.value = rt.a.texture; this.compMat.uniforms.sharp.value = rt.full.texture;
    this.compMat.uniforms.mixSharp.value = Math.max(0, 1 - amt / 1.2);
    r.render(this.postScene, this.postCam);
    // 4) actors sharp on top
    r.autoClear = false; r.clearDepth();
    cam.layers.set(0);
    r.render(this.scene, cam);
    r.autoClear = true;
  }
  snapshot() { this.render(); return this.renderer.domElement.toDataURL('image/jpeg', .9); }
}
