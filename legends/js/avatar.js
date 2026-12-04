// Stylized 3D artist: built at runtime from smooth lathe shapes, glossy
// materials, a joint hierarchy and procedural animation clips.
import * as THREE from 'three';

const V2 = THREE.Vector2, PI = Math.PI, s = Math.sin, c = Math.cos;

// ---------- geometry helpers ----------
function lathe(pts, seg = 32) {
  const g = new THREE.LatheGeometry(pts.map(p => new V2(Math.max(p[0], 1e-4), p[1])), seg);
  g.computeVertexNormals();
  return g;
}
// capsule-ish profile: top at y=0 (radius r0), bottom at y=-len (radius r1); bottom→top
function capP(r0, r1, len, n = 7) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = -PI / 2 + i / n * PI / 2; p.push([r1 * c(a), -len + r1 * s(a)]); }
  for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; p.push([r0 * c(a), r0 * s(a)]); }
  return p;
}
// open tube between two radii (for sleeves / trouser legs)
function tubeP(r0, r1, y0, y1, bulge = 0, n = 6) {
  const p = [];
  for (let i = 0; i <= n; i++) { const k = i / n; p.push([r1 + (r0 - r1) * k + s(k * PI) * bulge, y1 + (y0 - y1) * k]); }
  return p;
}
function clip(pts, ya, yb) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const [r, y] = pts[i];
    if (y >= ya && y <= yb) out.push([r, y]);
    const n = pts[i + 1];
    if (!n) break;
    for (const cut of [ya, yb]) {
      if ((y < cut && n[1] > cut) || (y > cut && n[1] < cut)) {
        const k = (cut - y) / (n[1] - y); out.push([r + (n[0] - r) * k, cut]);
      }
    }
  }
  return out.sort((a, b) => a[1] - b[1]);
}
const grow = (pts, o) => pts.map(([r, y]) => [r > 1e-3 ? r + o : r, y]);

// ---------- materials ----------
const texCache = {};
function sequinTex() {
  if (texCache.seq) return texCache.seq;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = 90 + Math.random() * 160 | 0; g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath(); g.arc(x * 8 + (y % 2) * 4 + 4, y * 8 + 4, 3.4, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
  return texCache.seq = t;
}
function denimTex() {
  if (texCache.den) return texCache.den;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * .08})`; g.fillRect(0, i, 64, 1); g.fillRect(i, 0, 1, 64); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.colorSpace = THREE.SRGBColorSpace;
  return texCache.den = t;
}
function cowTex() {
  if (texCache.cow) return texCache.cow;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#fafafa'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#151515';
  for (let i = 0; i < 9; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 18 + Math.random() * 26; g.beginPath();
    for (let k = 0; k <= 14; k++) { const a = k / 14 * PI * 2, rr = r * (.7 + Math.random() * .5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .8); } g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace;
  return texCache.cow = t;
}
export function clothMat(col, finish = 'gloss') {
  const color = new THREE.Color(col);
  if (finish === 'cow') return new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: cowTex(), roughness: .75, sheen: .6, sheenColor: new THREE.Color('#fff') });
  if (finish === 'sequin') return new THREE.MeshPhysicalMaterial({ color, metalness: .75, roughness: .28, bumpMap: sequinTex(), bumpScale: 1.2, clearcoat: 1, clearcoatRoughness: .15, iridescence: .6, iridescenceIOR: 1.6 });
  if (finish === 'satin') return new THREE.MeshPhysicalMaterial({ color, roughness: .32, sheen: 1, sheenColor: color.clone().lerp(new THREE.Color('#fff'), .5), sheenRoughness: .3, clearcoat: .4 });
  if (finish === 'matte') return new THREE.MeshPhysicalMaterial({ color, roughness: .78, sheen: .8, sheenColor: color.clone().lerp(new THREE.Color('#fff'), .3) });
  if (finish === 'denim') return new THREE.MeshPhysicalMaterial({ color, map: denimTex(), roughness: .7, sheen: .5 });
  if (finish === 'leather') return new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, clearcoatRoughness: .1, metalness: .05 });
  if (finish === 'metal') return new THREE.MeshPhysicalMaterial({ color, roughness: .2, metalness: 1, clearcoat: .5 });
  // default: glossy plastic-like cloth, like a stylized game character
  return new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .7, clearcoatRoughness: .18, sheen: .4, sheenColor: color.clone().lerp(new THREE.Color('#fff'), .4) });
}

// ---------- looks ----------
export const SKINS = ['#f7d7c4', '#f1c7a8', '#e5b08e', '#c98e66', '#a8704b', '#8a5536', '#6b3f27', '#4e2c1b'];
export const HAIR_STYLES = ['long', 'curly', 'bangs', 'bob', 'puffs', 'ponytail', 'bun', 'afro', 'braids', 'short', 'buzz', 'waves'];
export const TOPS = ['tee', 'crop', 'tank', 'jacket', 'hoodie', 'blouse', 'bodysuit', 'dress', 'gown', 'suit'];
export const BOTTOMS = ['jeans', 'baggy', 'skirt', 'shorts', 'slacks', 'none'];
export const SHOES = ['sneakers', 'boots', 'heels', 'cowboy'];
export const HATS = ['none', 'cowboy', 'fedora', 'beanie', 'cap'];

export function defaultLook(o = {}) {
  return Object.assign({
    body: 'f', build: 1, height: 1, skin: '#e5b08e', eyes: '#4a3020', lips: '#c0635a', brows: '#3a2618',
    hair: 'long', hairCol: '#3a2618', bangs: false,
    top: 'tee', topCol: '#ffffff', topFin: 'gloss',
    bottom: 'jeans', botCol: '#3a5a8a', botFin: 'denim',
    shoes: 'sneakers', shoeCol: '#f2f2f2',
    hat: 'none', hatCol: '#3a2a20', glasses: false, phones: false, necklace: false, blush: .25,
  }, o);
}

// ---------- the character ----------
export class Avatar {
  constructor(look) {
    this.root = new THREE.Group();
    this.root.name = 'avatar';
    this.t = Math.random() * 10;
    this.clipA = 'idle'; this.clipB = 'idle'; this.w = 1;
    this.blinkT = 2; this.mouth = 0;
    this.props = {};
    this.setLook(look || defaultLook());
  }
  dispose() { // shared textures are cached and kept; geometry and materials are freed
    this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
  }
  setLook(look) {
    this.look = defaultLook(look);
    this.dispose(); // free the old outfit before removing it
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.build();
    this.setAnim(this.clipB, true);
  }
  add(parent, geo, mat, pos, rot, scl) {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) m.scale.set(...scl);
    m.castShadow = true; m.receiveShadow = false;
    parent.add(m); return m;
  }
  joint(name, parent, pos) {
    const g = new THREE.Group(); g.name = name; g.position.set(...pos); parent.add(g); this.j[name] = g; return g;
  }
  build() {
    const L = this.look, m = L.body === 'm', b = L.build;
    this.j = {};
    const skin = new THREE.MeshPhysicalMaterial({ color: L.skin, emissive: new THREE.Color(L.skin).multiplyScalar(.07).lerp(new THREE.Color('#401008'), .3), roughness: .48, sheen: .5, sheenColor: new THREE.Color(L.skin).lerp(new THREE.Color('#ff9a7a'), .5), sheenRoughness: .5, clearcoat: .12, clearcoatRoughness: .5 });
    this.skin = skin;
    const H = m ? 1.04 : 1;
    const body = new THREE.Group(); body.scale.setScalar(H * L.height); this.root.add(body); this.body = body;
    const hips = this.joint('hips', body, [0, .95, 0]);
    const spine = this.joint('spine', hips, [0, .07, 0]);
    const chest = this.joint('chest', spine, [0, .18, 0]);
    const neck = this.joint('neck', chest, [0, .225, 0]);
    const head = this.joint('head', neck, [0, .06, .008]);
    head.scale.setScalar(m ? 1.08 : 1.13);
    const sx = m ? .195 : .165;
    // torso profiles (bottom→top), radius scaled by build
    const k = m ? 1 : 1, bw = b;
    const pelvisP = m ? [[0, -.1], [.1, -.09], [.14, -.05], [.145, 0], [.135, .06], [.125, .11]]
      : [[0, -.1], [.1, -.09], [.148 * bw, -.05], [.156 * bw, 0], [.142 * bw, .06], [.118, .11]];
    const absP = m ? [[.125, 0], [.13, .07], [.14, .13], [.15, .19]] : [[.115, 0], [.108 * Math.min(bw, 1.1), .07], [.112, .12], [.125, .19]];
    const chestP = m ? [[.14, -.02], [.158, .05], [.165, .11], [.165, .16], [.15, .2], [.1, .235], [0, .25]]
      : [[.122, -.02], [.13, .04], [.142, .09], [.143, .13], [.13, .19], [.088, .23], [0, .245]];
    this.add(hips, lathe(pelvisP), skin, null, null, [1, 1, .78]);
    this.add(spine, lathe(absP), skin, null, null, [1, 1, .74]);
    this.add(chest, lathe(chestP), skin, null, null, [1, 1, m ? .72 : .8]);
    
    this.add(neck, lathe(capP(.044, .048, .09)), skin, [0, .08, 0]);
    // head
    const headP = [[0, -.115], [.05, -.112], [.085, -.09], [.108, -.05], [.12, 0], [.122, .04], [.115, .08], [.095, .115], [.06, .138], [0, .148]];
    const hm = this.add(head, lathe(headP, 40), skin, [0, .12, 0], null, [1, 1, 1.02]);
    this.headMesh = hm;
    this.buildFace(head);
    // arms
    for (const side of [1, -1]) {
      const n = side > 0 ? 'L' : 'R';
      const sh = this.joint('sh' + n, chest, [side * sx, .17, -.005]);
      this.add(sh, new THREE.SphereGeometry(m ? .062 : .052, 20, 14), skin);
      this.add(sh, lathe(capP(m ? .056 : .05, m ? .044 : .039, .27)), skin);
      const el = this.joint('el' + n, sh, [0, -.27, 0]);
      this.add(el, lathe(capP(m ? .044 : .039, m ? .034 : .029, .245)), skin);
      const ha = this.joint('ha' + n, el, [0, -.25, 0]);
      this.add(ha, new THREE.SphereGeometry(.042, 20, 14), skin, [0, -.045, 0], null, [.78, 1.15, .5]);
      this.add(ha, lathe(capP(.013, .011, .05)), skin, [side * -.03, -.02, .015], [0, 0, side * -.6]);
      for (let f = 0; f < 4; f++) this.add(ha, lathe(capP(.0105, .009, .055 - Math.abs(f - 1.5) * .006)), skin, [side * (.022 - f * .014), -.085, 0], [0, 0, side * (-.05 + f * .04)]);
      this.j['ha' + n].userData.side = side;
    }
    // legs
    for (const side of [1, -1]) {
      const n = side > 0 ? 'L' : 'R';
      const th = this.joint('th' + n, hips, [side * (m ? .085 : .088), -.045, 0]);
      this.add(th, lathe(capP(m ? .088 : .086 * b, m ? .06 : .056, .44)), skin);
      const kn = this.joint('kn' + n, th, [0, -.44, 0]);
      this.add(kn, lathe(capP(m ? .058 : .054, .04, .42)), skin);
      const ft = this.joint('ft' + n, kn, [0, -.42, 0]);
      this.add(ft, lathe(capP(.04, .035, .14)), skin, [0, -.045, .03], [PI / 2 - .2, 0, 0], [1, 1, .7]);
    }
    this.profiles = { pelvisP, absP, chestP };
    this.dressUp();
    this.buildHair();
    this.buildProps();
    // rest offsets for natural arm hang
  }
  buildFace(head) {
    const L = this.look;
    const f = new THREE.Group(); f.position.set(0, .12, 0); head.add(f); this.face = f;
    const white = new THREE.MeshPhysicalMaterial({ color: '#fbfbf8', roughness: .12, clearcoat: 1 });
    const iris = new THREE.MeshPhysicalMaterial({ color: L.eyes, roughness: .1, clearcoat: 1, clearcoatRoughness: 0 });
    const black = new THREE.MeshBasicMaterial({ color: '#050505' });
    const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.eyes = [];
    const lashM = new THREE.MeshStandardMaterial({ color: '#140c08', roughness: .5 });
    const fem = L.body !== 'm';
    for (const x of [-.05, .05]) {
      const sd = Math.sign(x);
      const e = new THREE.Group(); e.position.set(x, .012, .094); e.rotation.y = sd * .18; f.add(e);
      this.add(e, new THREE.SphereGeometry(.036, 28, 18), white, null, null, [1, 1.08, .55]);
      this.add(e, new THREE.SphereGeometry(.025, 24, 14), iris, [0, -.003, .012], null, [1, 1.08, .42]);
      this.add(e, new THREE.SphereGeometry(.013, 16, 10), black, [0, -.003, .0215], null, [1, 1.05, .35]);
      this.add(e, new THREE.SphereGeometry(.0058, 10, 8), glint, [sd * -.008, .008, .025]);
      this.add(e, new THREE.SphereGeometry(.0028, 8, 6), glint, [sd * .007, -.01, .024]);
      // lash line hugging the upper edge of the eye
      this.add(e, new THREE.TorusGeometry(.036, fem ? .0052 : .003, 6, 28, PI * .86), lashM, [0, .001, .008], [-.25, 0, PI * .07], [1, 1.06, 1]);
      if (fem) for (let k = 0; k < 3; k++) this.add(e, lathe(capP(.0032, .0012, .013)), lashM, [sd * (.032 + k * .002), .02 - k * .008, .012], [0, 0, sd * (-1.05 - k * .32)]);
      this.eyes.push(e);
    }
    const browM = new THREE.MeshStandardMaterial({ color: L.brows, roughness: .7 });
    this.brows = [];
    for (const sd of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(sd * .054, .06, .11); b.rotation.set(-.25, sd * .2, -sd * .1); f.add(b);
      this.add(b, new THREE.TorusGeometry(.06, L.body === 'm' ? .0068 : .0052, 6, 18, PI * .24), browM, [0, -.06, 0], [0, 0, PI / 2 - PI * .12], [1, 1, .6]);
      this.brows.push(b);
    }
    this.add(f, new THREE.SphereGeometry(.015, 16, 12), this.skin, [0, -.02, .119], null, [1.1, .85, .9]);
    this.add(f, lathe(capP(.009, .012, .045)), this.skin, [0, .028, .108], [-.18, 0, 0], [1, 1, .9]);
    for (const sd of [-1, 1]) this.add(f, new THREE.SphereGeometry(.009, 12, 8), this.skin, [sd * .012, -.024, .112]);
    const lipM = new THREE.MeshPhysicalMaterial({ color: L.lips, roughness: .3, clearcoat: .6 });
    this.lipU = this.add(f, new THREE.SphereGeometry(.023, 20, 10), lipM, [0, -.052, .104], null, [1.1, .32, .5]);
    this.lipL = this.add(f, new THREE.SphereGeometry(.022, 20, 10), lipM, [0, -.062, .102], null, [1, .4, .5]);
    this.mouthIn = this.add(f, new THREE.SphereGeometry(.018, 16, 10), new THREE.MeshBasicMaterial({ color: '#3a1010' }), [0, -.057, .1], null, [1, .1, .4]);
    if (L.blush > 0) {
      const bm = new THREE.MeshBasicMaterial({ color: '#ff6a6a', transparent: true, opacity: L.blush * .5, depthWrite: false });
      for (const sd of [-1, 1]) this.add(f, new THREE.CircleGeometry(.018, 16), bm, [sd * .068, -.02, .095], [0, sd * .55, 0]);
    }
    for (const sd of [-1, 1]) this.add(f, new THREE.SphereGeometry(.026, 14, 10), this.skin, [sd * .12, 0, -.005], null, [.4, 1, .7]);
  }
  dressUp() {
    const L = this.look, j = this.j, P = this.profiles, m = L.body === 'm';
    const tm = clothMat(L.topCol, L.topFin), bm = clothMat(L.botCol, L.botFin), sm = clothMat(L.shoeCol, L.shoes === 'boots' || L.shoes === 'cowboy' || L.shoes === 'heels' ? 'leather' : 'gloss');
    const ds = THREE.DoubleSide;
    const tmd = tm.clone(); tmd.side = ds; const bmd = bm.clone(); bmd.side = ds;
    const t = L.top;
    const covChest = t !== 'none';
    if (covChest) {
      let lo = -.02, hi = .25;
      if (t === 'crop') lo = .075;
      const chestC = this.add(j.chest, lathe(grow(clip(P.chestP, lo, hi), .009)), t === 'crop' ? tmd : tm, null, null, [1, 1, m ? .72 : .8]);
      
      if (t !== 'crop') { this.add(j.spine, lathe(grow(P.absP, .009)), tmd, null, null, [1, 1, .74]); if (!['dress', 'gown', 'bodysuit'].includes(t)) this.add(j.hips, lathe(grow(clip(P.pelvisP, .02, .11), .016)), tmd, null, null, [1, 1, .8]); }
      if (['tee', 'jacket', 'hoodie', 'blouse', 'suit'].includes(t)) {
        for (const n of ['L', 'R']) {
          const long = ['jacket', 'hoodie', 'blouse', 'suit'].includes(t);
          this.add(j['sh' + n], new THREE.SphereGeometry(m ? .07 : .06, 20, 14), tm);
          this.add(j['sh' + n], lathe(tubeP(m ? .066 : .058, long ? (m ? .052 : .044) : .05, 0, long ? -.27 : -.11, long ? .006 : 0)), tmd);
          if (long) this.add(j['el' + n], lathe(tubeP(m ? .052 : .046, t === 'blouse' ? .05 : (m ? .042 : .036), .02, -.23, .004)), tmd);
        }
      } else if (t === 'tank' || t === 'bodysuit' || t === 'dress' || t === 'gown') {
        // thin straps
      }
      if (t === 'jacket' || t === 'suit') {
        const open = this.add(j.chest, lathe(grow(P.chestP, .02)), tmd, null, null, [1, 1, .74]);
        this.add(j.spine, lathe(grow(P.absP, .02)), tmd, null, null, [1, 1, .76]);
        // lapels / shirt front
        const inner = clothMat(t === 'suit' ? '#f2f2f2' : '#1a1a1a', 'matte');
        this.add(j.chest, new THREE.BoxGeometry(.07, .2, .01), inner, [0, .1, .108]);
        if (t === 'suit') this.add(j.chest, new THREE.BoxGeometry(.025, .17, .012), clothMat(L.tieCol || '#8a1a2a', 'satin'), [0, .09, .116]);
      }
      if (t === 'hoodie') this.add(j.neck, new THREE.TorusGeometry(.075, .03, 10, 24), tm, [0, .02, -.02], [PI / 2.3, 0, 0]);
    }
    // bottoms
    const bt = L.bottom;
    const dressy = t === 'dress' || t === 'gown' || t === 'bodysuit';
    if (dressy) {
      const dm = (t === 'bodysuit') ? tm : tmd;
      this.add(j.hips, lathe(grow(clip(P.pelvisP, -.1, .11), .01)), tm, null, null, [1, 1, .8]);
      if (t === 'dress' || t === 'gown') {
        const len = t === 'gown' ? .92 : .42, flare = t === 'gown' ? .42 : .27;
        const sk = [];
        for (let i = 0; i <= 10; i++) { const k = i / 10; sk.push([.16 + (flare - .16) * Math.pow(k, 1.3) + s(k * PI * 6) * .004 * k, .06 - len * k]); }
        sk.reverse();
        this.add(j.hips, lathe(sk, 48), tmd, null, null, [1, 1, .86]);
      }
    } else if (bt !== 'none') {
      this.add(j.hips, lathe(grow(clip(P.pelvisP, -.1, .085), .011)), bm, null, null, [1, 1, .8]);
      if (bt === 'skirt') {
        const sk = []; for (let i = 0; i <= 8; i++) { const k = i / 8; sk.push([.165 + .12 * k, .06 - .36 * k]); } sk.reverse();
        this.add(j.hips, lathe(sk, 40), bmd, null, null, [1, 1, .86]);
      } else {
        const baggy = bt === 'baggy', shorts = bt === 'shorts';
        for (const n of ['L', 'R']) {
          this.add(j['th' + n], lathe(tubeP(baggy ? .1 : .094, baggy ? .112 : .066, .04, shorts ? -.2 : -.47, baggy ? .02 : 0)), bmd);
          if (!shorts) {
            const sp = baggy ? [[.065, -.44], [.105, -.4], [.12, -.3], [.118, -.12], [.113, .04]] : tubeP(.068, .05, .03, -.4);
            this.add(j['kn' + n], lathe(baggy ? sp : sp), bmd);
            if (baggy) this.add(j['kn' + n], new THREE.TorusGeometry(.055, .015, 10, 24), clothMat('#2a2a2a', 'matte'), [0, -.38, 0], [PI / 2, 0, 0]);
          }
        }
        if (baggy) { // stripes like a stylized athletic pant
          const st = clothMat('#7fe3d4', 'gloss');
          for (const n of ['L', 'R']) for (const yy of [-.16, -.21]) this.add(j['kn' + n], new THREE.BoxGeometry(.09, .022, .01), st, [0, yy, .114]);
        }
      }
    }
    if (t === 'tank' || t === 'crop' || t === 'bodysuit' || t === 'gown' || t === 'dress') {
      for (const sd of [-1, 1]) this.add(j.chest, new THREE.BoxGeometry(.018, .09, .01), tm, [sd * .085, .2, .05], [.35, 0, sd * .15]);
    }
    if (t === 'bodysuit') { // sparkly sleeves/edge
      for (const n of ['L', 'R']) this.add(j['th' + n], lathe(tubeP(.09, .086, .02, -.03)), tmd);
    }
    // shoes
    for (const n of ['L', 'R']) {
      const ft = j['ft' + n];
      if (L.shoes === 'sneakers') {
        this.add(ft, lathe(capP(.06, .055, .19)), sm, [0, -.045, .05], [PI / 2 - .12, 0, 0], [1, 1, .75]);
        this.add(ft, new THREE.BoxGeometry(.12, .03, .29), clothMat('#ffffff', 'matte'), [0, -.085, .06]);
        this.add(ft, new THREE.BoxGeometry(.05, .004, .09), clothMat('#ff6a3d', 'gloss'), [.052, -.06, .03], [0, 0, PI / 2]);
      } else if (L.shoes === 'heels') {
        this.add(ft, lathe(capP(.044, .036, .15)), sm, [0, -.05, .04], [PI / 2 - .35, 0, 0], [1, 1, .65]);
        this.add(ft, new THREE.CylinderGeometry(.012, .008, .07), sm, [0, -.07, -.04]);
      } else { // boots / cowboy
        this.add(ft, lathe(capP(.05, .044, .17)), sm, [0, -.05, .045], [PI / 2 - .2, 0, 0], [1, 1, .72]);
        this.add(j['kn' + n], lathe(tubeP(L.shoes === 'cowboy' ? .068 : .06, .052, -.2, -.42)), sm);
        if (L.shoes === 'cowboy') this.add(ft, new THREE.BoxGeometry(.05, .04, .05), sm, [0, -.09, -.03]);
      }
    }
    if (L.necklace) this.add(j.chest, new THREE.TorusGeometry(.07, .004, 8, 32), clothMat('#f0c75e', 'metal'), [0, .2, .04], [PI / 2.4, 0, 0]);
  }
  buildHair() {
    const L = this.look, h = this.j.head, st = L.hair;
    const hm = new THREE.MeshPhysicalMaterial({ color: L.hairCol, roughness: .38, clearcoat: .7, clearcoatRoughness: .3, sheen: .25, sheenColor: new THREE.Color(L.hairCol).lerp(new THREE.Color('#fff'), .15), side: THREE.DoubleSide });
    this.hairMat = hm;
    const g = new THREE.Group(); g.position.set(0, .12, 0); h.add(g); this.hair = g;
    const cap = (r = .142, th = 1.75, tilt = -.45) => this.add(g, new THREE.SphereGeometry(r, 40, 24, 0, PI * 2, 0, th), hm, [0, .02, -.008], [tilt, 0, 0], [1, 1.04, 1.06]);
    const back = (len, r0 = .128, r1 = .16, arc = 1.25, wave = .01, front = 0) => {
      const geo = new THREE.CylinderGeometry(r0, r1, len, 40, 10, true, PI - PI * arc, PI * 2 * arc);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i); const k = 1 + s(y * 40 + Math.atan2(x, z) * 6) * wave; p.setX(i, x * k); p.setZ(i, z * k); }
      geo.computeVertexNormals();
      return this.add(g, geo, hm, [0, .02 - len / 2, -.012], null, [1, 1, .95]);
    };
    if (st === 'buzz') { cap(.132, 1.6, -.5); return; }
    if (st === 'short') { cap(.14, 1.65, -.5); this.add(g, new THREE.SphereGeometry(.07, 20, 12), hm, [.03, .1, .07], [0, 0, .5], [1.4, .5, 1]); return; }
    if (L.body === 'm' && st === 'curly') { // tight curls close to the head
      cap(.146, 1.7, -.5);
      for (let i = 0; i < 46; i++) { const u = i / 46, th = .25 + u * 1.25, ph = i * 2.4; // golden-angle spread over the top and back
        const x = s(th) * s(ph) * .148, y = c(th) * .15 + .02, z = s(th) * c(ph) * .15 - .01; if (z > .07 && y < .1) continue;
        this.add(g, new THREE.SphereGeometry(.03, 10, 8), hm, [x, y, z]); }
      return;
    }
    if (L.body === 'm' && st === 'braids') { // cornrows: a tight cap with ridges running front to back
      cap(.142, 1.62, -.5);
      for (let i = 0; i < 7; i++) { const x = (i - 3) * .036;
        this.add(g, new THREE.TorusGeometry(.139 * Math.sqrt(1 - (x / .15) ** 2), .009, 6, 30, PI * .8), hm, [x, .02, -.008], [0, PI / 2, 0], [1, 1.04, 1.06]); }
      return;
    }
    if (L.body === 'm' && st === 'long') { // shoulder length, tucked behind the ears
      cap(.146, 1.72, -.45); back(.15, .134, .142, .5, .006); return;
    }
    if (st === 'afro') { cap(.145, 1.7, -.5); this.add(g, new THREE.SphereGeometry(.19, 36, 24), hm, [0, .1, -.07], [-.3, 0, 0], [1.05, .8, .85]); return; }
    cap();
    if (st === 'long' || st === 'curly' || st === 'bangs' || st === 'waves') {
      back(st === 'long' || st === 'bangs' ? .44 : .4, .13, st === 'curly' ? .18 : .155, .62, st === 'curly' ? .03 : .012);
      for (const sd of [-1, 1]) this.add(g, lathe(capP(.034, .045, .3)), hm, [sd * .108, -.03, .03], [-.08, 0, sd * .1], [.7, 1, .9]);
      if (st === 'curly' || st === 'waves') {
        for (let i = 0; i < 26; i++) { const a = PI + (i / 26 - .5) * PI * 1.25; const y = -.24 - (i % 3) * .07;
          this.add(g, new THREE.SphereGeometry(.045, 14, 10), hm, [s(a) * .155, y, c(a) * .15 - .01], [0, 0, 0], [1, 1.4, 1]); }
        for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) this.add(g, new THREE.SphereGeometry(.04, 12, 8), hm, [sd * (.118 + i * .006), -.12 - i * .07, .04], null, [1, 1.3, 1]);
      }
      if (st === 'bangs' || L.bangs) this.add(g, new THREE.SphereGeometry(.13, 32, 12, PI * .65, PI * .7, .3, .55), hm, [0, -.002, .008], [0, 0, 0], [1, 1.05, 1.06]);
    } else if (st === 'bob') {
      back(.2, .133, .15, .72, .006);
      if (L.bangs) this.add(g, new THREE.SphereGeometry(.13, 32, 12, PI * .65, PI * .7, .3, .55), hm, [0, -.002, .008], null, [1, 1.05, 1.06]);
    } else if (st === 'puffs') {
      for (const sd of [-1, 1]) {
        const p = new THREE.Group(); p.position.set(sd * .11, .12, -.03); g.add(p);
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * PI * 2;
          this.add(p, new THREE.SphereGeometry(.045, 20, 14), hm, [sd * .03 + c(a) * .055, s(a) * .05, c(a * 1.3) * .03], [0, 0, a], [1.6, .75, .9]);
        }
      }
      
    } else if (st === 'ponytail') {
      const p = new THREE.Group(); p.position.set(0, .07, -.13); g.add(p);
      this.add(p, new THREE.SphereGeometry(.045, 18, 12), hm);
      this.add(p, lathe(capP(.05, .03, .36)), hm, [0, -.02, -.03], [.25, 0, 0]);
      this.ponytail = p;
    } else if (st === 'bun') {
      this.add(g, new THREE.SphereGeometry(.07, 24, 16), hm, [0, .15, -.06]);
    } else if (st === 'braids') {
      for (let i = 0; i < 14; i++) { const a = PI + (i / 13 - .5) * PI * 1.3;
        this.add(g, lathe(capP(.016, .012, .4)), hm, [s(a) * .12, -.02, c(a) * .12], [c(a) * .12, 0, -s(a) * .12]); }
    }
  }
  buildProps() {
    const j = this.j, L = this.look;
    const P = this.props;
    // headphones
    P.phones = new THREE.Group(); P.phones.position.set(0, .12, 0); j.head.add(P.phones);
    const hpM = clothMat('#ff5a3c', 'gloss');
    this.add(P.phones, new THREE.TorusGeometry(.15, .014, 10, 40, PI), hpM, [0, .0, 0], [0, 0, 0]);
    for (const sd of [-1, 1]) this.add(P.phones, new THREE.CylinderGeometry(.05, .05, .035, 24), hpM, [sd * .142, -.01, 0], [0, 0, PI / 2]);
    P.phones.visible = !!L.phones;
    // sunglasses
    P.glasses = new THREE.Group(); P.glasses.position.set(0, .132, .112); j.head.add(P.glasses);
    const lens = new THREE.MeshPhysicalMaterial({ color: '#ff7a3a', metalness: .9, roughness: .05, iridescence: 1, clearcoat: 1 });
    for (const sd of [-1, 1]) { this.add(P.glasses, new THREE.CylinderGeometry(.032, .032, .01, 28), lens, [sd * .044, 0, 0], [PI / 2, 0, 0]);
      this.add(P.glasses, new THREE.TorusGeometry(.033, .004, 8, 28), clothMat('#151515', 'gloss'), [sd * .044, 0, 0]); }
    P.glasses.visible = !!L.glasses;
    // hat
    if (L.hat !== 'none') {
      const hat = new THREE.Group(); hat.position.set(0, .23, -.01); j.head.add(hat); P.hat = hat;
      const hmt = clothMat(L.hatCol, L.hat === 'cowboy' || L.hat === 'fedora' ? 'matte' : 'gloss');
      if (L.hat === 'cowboy' || L.hat === 'fedora') {
        this.add(hat, new THREE.CylinderGeometry(.11, .14, .12, 32), hmt, [0, .04, 0]);
        const br = new THREE.CylinderGeometry(.27, .27, .01, 40); const p = br.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (L.hat === 'cowboy') p.setY(i, p.getY(i) + Math.pow(Math.abs(x) / .27, 3) * .07); }
        br.computeVertexNormals();
        this.add(hat, br, hmt, [0, -.02, 0], null, [1, 1, L.hat === 'cowboy' ? .9 : .85]);
        this.add(hat, new THREE.CylinderGeometry(.142, .142, .02, 32), clothMat('#2a1a10', 'leather'), [0, .0, 0]);
      } else if (L.hat === 'cow') { // costume: horns and ears
        hat.position.set(0, .14, 0);
        for (const sd of [-1, 1]) {
          this.add(hat, new THREE.ConeGeometry(.032, .13, 14), clothMat('#f0e6cc', 'matte'), [sd * .085, .1, -.01], [0, 0, -sd * .5]);
          this.add(hat, new THREE.SphereGeometry(.05, 16, 10), clothMat('#fafafa', 'matte'), [sd * .2, -.0, .02], [0, 0, -sd * .5], [1.5, .6, .8]);
          this.add(hat, new THREE.SphereGeometry(.034, 12, 8), clothMat('#ff9ab0', 'matte'), [sd * .203, .002, .045], [0, 0, -sd * .5], [1.4, .5, .3]);
        }
      } else if (L.hat === 'beanie') {
        this.add(hat, new THREE.SphereGeometry(.142, 28, 16, 0, PI * 2, 0, 1.6), hmt, [0, -.05, 0]);
      } else {
        this.add(hat, new THREE.SphereGeometry(.138, 28, 16, 0, PI * 2, 0, 1.5), hmt, [0, -.06, 0]);
        this.add(hat, new THREE.CylinderGeometry(.12, .12, .01, 24, 1, false, -PI / 2, PI), hmt, [0, -.06, .09], [0, 0, 0], [1, 1, 1.2]);
      }
      if (this.hair) this.hair.children[0].visible = L.hat === 'beanie' ? false : this.hair.children[0].visible;
    }
    // hand props
    const hR = j.haR, hL = j.haL;
    P.mic = new THREE.Group(); P.mic.position.set(0, -.07, .02); P.mic.rotation.x = -1.2; hR.add(P.mic);
    this.add(P.mic, new THREE.CylinderGeometry(.016, .011, .17, 16), clothMat('#1a1a1a', 'gloss'), [0, .02, 0]);
    this.add(P.mic, new THREE.SphereGeometry(.03, 20, 14), clothMat('#c8c8c8', 'metal'), [0, .12, 0]);
    P.phone = new THREE.Group(); P.phone.position.set(-.02, -.08, .03); hL.add(P.phone);
    this.add(P.phone, new THREE.BoxGeometry(.065, .13, .01), clothMat('#151515', 'gloss'), null, [-.2, 0, 0]);
    const scr = this.add(P.phone, new THREE.PlaneGeometry(.058, .118), new THREE.MeshBasicMaterial({ color: '#8fd3ff' }), [0, 0, .0062], [-.2, PI, 0]);
    scr.rotation.set(-.2 + PI, 0, PI);
    P.book = new THREE.Group(); P.book.position.set(-.01, -.08, .03); hL.add(P.book);
    this.add(P.book, new THREE.BoxGeometry(.15, .2, .02), clothMat('#7a3b2a', 'leather'), null, [-.5, -.3, 0]);
    this.add(P.book, new THREE.BoxGeometry(.14, .19, .021), clothMat('#f4efe2', 'matte'), [0, 0, .002], [-.5, -.3, 0]);
    P.pen = new THREE.Group(); P.pen.position.set(0, -.07, .01); hR.add(P.pen);
    this.add(P.pen, new THREE.CylinderGeometry(.005, .003, .13, 8), clothMat('#1b3a7a', 'gloss'), null, [.4, 0, .5]);
    P.trophy = new THREE.Group(); P.trophy.position.set(0, -.08, .04); hR.add(P.trophy);
    const gold = clothMat('#f3c64f', 'metal');
    this.add(P.trophy, new THREE.CylinderGeometry(.035, .02, .05, 20), gold, [0, .02, 0]);
    this.add(P.trophy, new THREE.SphereGeometry(.05, 20, 14, 0, PI * 2, 0, PI / 2), gold, [0, .1, 0], [PI, 0, 0]);
    this.add(P.trophy, new THREE.CylinderGeometry(.008, .008, .05, 8), gold, [0, .07, 0]);
    // guitar strapped on the chest
    P.guitar = this.makeGuitar(); P.guitar.position.set(-.05, -.1, .17); P.guitar.rotation.set(0, -.15, PI + .4); P.guitar.scale.setScalar(.85); j.chest.add(P.guitar);
    for (const k of ['mic', 'phone', 'book', 'pen', 'trophy', 'guitar']) P[k].visible = false;
  }
  makeGuitar() {
    const g = new THREE.Group();
    const sh = new THREE.Shape();
    sh.moveTo(0, -.2); sh.bezierCurveTo(.2, -.2, .22, .02, .1, .05); sh.bezierCurveTo(.16, .12, .13, .22, 0, .22);
    sh.bezierCurveTo(-.13, .22, -.16, .12, -.1, .05); sh.bezierCurveTo(-.22, .02, -.2, -.2, 0, -.2);
    const bodyG = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, curveSegments: 24 });
    bodyG.translate(0, 0, -.035);
    const wood = new THREE.MeshPhysicalMaterial({ color: '#c8843e', roughness: .25, clearcoat: 1, clearcoatRoughness: .05 });
    this.add(g, bodyG, wood, [0, 0, 0], [0, 0, 0], [1, 1, 1]).rotation.z = PI / 2;
    this.add(g, new THREE.CircleGeometry(.045, 24), new THREE.MeshBasicMaterial({ color: '#1a0e06' }), [.02, 0, .046]);
    this.add(g, new THREE.BoxGeometry(.5, .045, .025), new THREE.MeshPhysicalMaterial({ color: '#3b2312', roughness: .4, clearcoat: .6 }), [-.43, 0, .03]);
    this.add(g, new THREE.BoxGeometry(.1, .06, .02), new THREE.MeshPhysicalMaterial({ color: '#1e120a', roughness: .3 }), [-.72, 0, .03]);
    this.add(g, new THREE.BoxGeometry(.03, .12, .01), new THREE.MeshPhysicalMaterial({ color: '#1e120a' }), [.12, 0, .047]);
    const str = new THREE.MeshBasicMaterial({ color: '#e8e0d0' });
    for (let i = 0; i < 6; i++) this.add(g, new THREE.BoxGeometry(.85, .0018, .0018), str, [-.3, (i - 2.5) * .007, .046]);
    return g;
  }
  setAnim(name, now) {
    if (!CLIPS[name]) name = 'idle';
    if (name === this.clipB && !now) return;
    this.clipA = this.clipB; this.clipB = name; this.w = now ? 1 : 0;
    const want = CLIPS[name](0).props || [];
    for (const k of ['mic', 'phone', 'book', 'pen', 'trophy', 'guitar']) this.props[k].visible = want.includes(k);
    this.props.phones.visible = !!this.look.phones || want.includes('phones');
  }
  update(dt) {
    this.t += dt;
    this.w = Math.min(1, this.w + dt * 2.5);
    const t = this.t, a = CLIPS[this.clipA](t), b = CLIPS[this.clipB](t), w = this.w * this.w * (3 - 2 * this.w);
    for (const n of JOINTS) {
      const ja = a[n] || Z, jb = b[n] || Z, jo = this.j[n];
      if (!jo) continue;
      const r = REST[n] || Z;
      jo.rotation.set(r[0] + ja[0] + (jb[0] - ja[0]) * w, r[1] + ja[1] + (jb[1] - ja[1]) * w, r[2] + ja[2] + (jb[2] - ja[2]) * w);
    }
    const ya = a.y || 0, yb = b.y || 0;
    this.body.position.y = ya + (yb - ya) * w;
    const xa = a.x || 0, xb = b.x || 0; this.body.position.x = xa + (xb - xa) * w;
    const ra = a.ry || 0, rb = b.ry || 0; this.body.rotation.y = ra + (rb - ra) * w;
    // face
    const mo = (a.mouth || 0) + ((b.mouth || 0) - (a.mouth || 0)) * w;
    this.mouth += (mo - this.mouth) * Math.min(1, dt * 12);
    const mm = Math.max(0, this.mouth);
    this.lipL.position.y = -.062 - mm * .018; this.mouthIn.scale.y = .1 + mm * .9;
    this.blinkT -= dt;
    let bl = 1; if (this.blinkT < 0) { bl = Math.abs(this.blinkT + .07) / .07; if (this.blinkT < -.14) this.blinkT = 2 + Math.random() * 3; }
    for (const e of this.eyes) e.scale.y = Math.max(.08, Math.min(1, bl));
    if (this.ponytail) this.ponytail.rotation.x = s(t * 2.2) * .08;
  }
}
const Z = [0, 0, 0];
const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'shL', 'elL', 'haL', 'shR', 'elR', 'haR', 'thL', 'knL', 'ftL', 'thR', 'knR', 'ftR'];
const REST = { shL: [.05, 0, .14], shR: [.05, 0, -.14], elL: [-.12, 0, 0], elR: [-.12, 0, 0] };

function idle(t, k = 1) {
  const br = s(t * 1.6) * .015 * k;
  return {
    hips: [0, s(t * .35) * .05, s(t * .5) * .025], spine: [br, 0, -s(t * .5) * .012], chest: [br, s(t * .45) * .02, -s(t * .5) * .012],
    neck: [0, 0, 0], head: [s(t * .37) * .04 - .02, s(t * .29) * .18, s(t * .5) * .02],
    shL: [s(t * .8) * .03, 0, br], shR: [s(t * .8 + 1) * .03, 0, -br], elL: [-.05, 0, 0], elR: [-.05, 0, 0],
    thL: [0, 0, -s(t * .5) * .025], thR: [0, 0, -s(t * .5) * .025], haL: [0, 0, 0], haR: [0, 0, 0], y: 0,
  };
}
const merge = (a, b) => Object.assign(a, b);
const CLIPS = {
  idle: t => idle(t),
  pose: t => merge(idle(t, .6), { hips: [0, -.15, .06], chest: [0, .12, -.03], head: [.0, -.12 + s(t * .3) * .05, .12],
    shR: [-.15, 0, -2.0], elR: [-.4, -.2, -1.5], haR: [0, 0, -.3], shL: [.05, 0, .45], elL: [-.2, 0, 0], haL: [.0, 0, .5], thL: [0, 0, -.06], thR: [-.05, 0, .04], knR: [.08, 0, 0] }),
  wave: t => merge(idle(t, .8), { shR: [-.25, 0, -2.4], elR: [-.3, 0, s(t * 8) * .35 - .2], haR: [0, 0, 0], head: [-.03, -.15, .05], mouth: .25 }),
  talk: t => merge(idle(t, .8), { shR: [-.35, 0, -.25], elR: [-1.0 + s(t * 2.6) * .25, 0, -.2], haR: [0, s(t * 2) * .3, 0],
    shL: [-.25 + s(t * 1.7) * .1, 0, .2], elL: [-.8 + s(t * 2.1) * .25, 0, .2], mouth: Math.max(0, s(t * 11) * .5 + s(t * 7) * .3) }),
  think: t => merge(idle(t, .5), { shR: [-.75, 0, -.3], elR: [-2.25, 0, .25], haR: [.2, 0, 0], shL: [-.45, 0, .2], elL: [-1.35, .3, -.2],
    head: [.1 + s(t * .4) * .03, .2, .12], neck: [.05, 0, 0] }),
  write: t => merge(idle(t, .5), { shL: [-.85, 0, .05], elL: [-1.05, .2, -.4], haL: [.1, 0, .3], shR: [-.7, 0, -.1], elR: [-1.25 + s(t * 7) * .05, 0, .25],
    haR: [s(t * 9) * .1, 0, 0], head: [.38, .05 + s(t * .6) * .05, 0], neck: [.15, 0, 0], props: ['book', 'pen'] }),
  sing: t => merge(idle(t, 1), { hips: [0, s(t * 1.3) * .08, s(t * 2.2) * .04], shR: [-.95, .3, -.4], elR: [-2.0, 0, .35], haR: [.3, 0, 0],
    shL: [-.45 + s(t * 1.2) * .15, 0, .95 + s(t * .9) * .2], elL: [-.35, 0, 0], haL: [0, 0, .3], head: [-.12 + s(t * 2.2) * .05, s(t * .7) * .15, s(t * 1.1) * .06],
    mouth: .35 + Math.max(0, s(t * 8) * .35 + s(t * 5.3) * .2), props: ['mic'] }),
  record: t => merge(idle(t, .6), { shR: [-.3, 0, -1.55], elR: [-.2, 0, -1.9], haR: [0, 0, .2], shL: [-.35, 0, .3], elL: [-1.0 + s(t * 1.3) * .15, 0, 0],
    head: [-.08, s(t * .8) * .08, -.08], mouth: .3 + Math.max(0, s(t * 7) * .4), props: ['phones'] }),
  guitar: t => merge(idle(t, .6), { hips: [0, 0, s(t * 2.6) * .02], shR: [-.35, .2, -.25], elR: [-1.25 + s(t * 11) * .14, 0, .5], haR: [s(t * 11) * .2, 0, 0],
    shL: [-.9, -.2, .75], elL: [-1.2, 0, -.6], haL: [0, 0, -.4], head: [.12 + s(t * 2.6) * .04, .15, .05], mouth: .2 + Math.max(0, s(t * 6) * .3), props: ['guitar'] }),
  dance: t => { const q = t * 4.2; return merge(idle(t), { y: Math.abs(s(q)) * .035, hips: [0, s(q / 2) * .25, s(q) * .1], spine: [0, 0, -s(q) * .05], chest: [0, -s(q / 2) * .15, -s(q) * .05],
    shL: [-.3, 0, 2.1 + s(q) * .4], elL: [-.6 + s(q) * .3, 0, 0], shR: [-.3, 0, -2.1 + s(q) * .4], elR: [-.6 - s(q) * .3, 0, 0],
    thL: [-.15 - s(q) * .1, 0, 0], knL: [.25 + s(q) * .2, 0, 0], thR: [-.15 + s(q) * .1, 0, 0], knR: [.25 - s(q) * .2, 0, 0], head: [s(q) * .08, s(q / 2) * .2, 0], mouth: .3 }); },
  phone: t => merge(idle(t, .5), { shL: [-.55, 0, .02], elL: [-1.45, .1, -.35], haL: [.25, 0, .2], shR: [-.5, 0, -.05], elR: [-1.5, 0, .45], haR: [0, 0, s(t * 6) * .1],
    head: [.4, 0, 0], neck: [.15, 0, 0], props: ['phone'] }),
  cheer: t => { const q = t * 5; return merge(idle(t), { y: Math.max(0, s(q)) * .06, shL: [-.2, 0, 2.6 + s(q) * .15], shR: [-.2, 0, -2.6 - s(q) * .15], elL: [-.2, 0, 0], elR: [-.2, 0, 0], head: [-.25, 0, 0], mouth: .8 }); },
  trophy: t => merge(idle(t), { shR: [-.4, 0, -2.3], elR: [-.4, 0, -.2], shL: [-.6, 0, .35], elL: [-1.6, 0, 0], head: [-.2, -.1, 0], mouth: .6 + s(t * 3) * .1, props: ['trophy'] }),
  bow: t => merge(idle(t, .3), { spine: [.45, 0, 0], chest: [.35, 0, 0], head: [.3, 0, 0], shL: [.2, 0, .05], shR: [.2, 0, -.05] }),
  relax: t => merge(idle(t * .6, .5), { shL: [-.15, 0, 2.6], elL: [-.2, 0, 2.0], shR: [-.15, 0, -2.6], elR: [-.2, 0, -2.0], head: [-.15, s(t * .3) * .1, 0], chest: [-.06, 0, 0] }),
  shrug: t => merge(idle(t, .5), { shL: [-.3, 0, .5], elL: [-1.2, -.5, 0], shR: [-.3, 0, -.5], elR: [-1.2, .5, 0], head: [0, 0, .15], mouth: .1 }),
  clap: t => { const q = s(t * 9); return merge(idle(t, .6), { shL: [-.9, 0, .1 + q * .12], elL: [-.9, 0, -.7], shR: [-.9, 0, -.1 - q * .12], elR: [-.9, 0, .7], mouth: .4 }); },
  moonwalk: t => { const q = t * 3.2, k = s(q); // glide: one heel up, the other foot slides back, then swap
    return merge(idle(t, .3), { x: s(t * .55) * .45, hips: [0, 0, k * .04], spine: [.04, 0, 0], chest: [.03, 0, 0], head: [-.05, .35, 0],
      thL: [-.12 * Math.max(0, k), 0, 0], knL: [.55 * Math.max(0, k), 0, 0], ftL: [-.5 * Math.max(0, k), 0, 0],
      thR: [-.12 * Math.max(0, -k), 0, 0], knR: [.55 * Math.max(0, -k), 0, 0], ftR: [-.5 * Math.max(0, -k), 0, 0],
      shL: [.1, 0, .25], elL: [-.3, 0, 0], shR: [.1, 0, -.25], elR: [-.3, 0, 0] }); },
  freeze: t => ({ hips: [0, .25, 0], chest: [0, -.1, 0], head: [-.12, -.25, 0], neck: [0, 0, 0], shL: [.05, 0, .4], elL: [-.15, 0, 0], haL: [0, 0, .2],
    shR: [-.2, 0, -.55], elR: [-1.2, 0, .2], haR: [0, 0, 0], thL: [0, 0, -.12], thR: [0, 0, .12], knL: [0, 0, 0], knR: [0, 0, 0], y: 0, mouth: 0 }),
  spin: t => merge(idle(t), { ry: (t * 5) % (PI * 2), shL: [-.2, 0, 1.4], shR: [-.2, 0, -1.4], elL: [-.3, 0, 0], elR: [-.3, 0, 0], head: [-.1, 0, 0] }),
  point: t => merge(idle(t, .8), { shR: [-1.6, 0, -.35], elR: [-.1, 0, 0], haR: [0, 0, 0], shL: [.05, 0, .35], head: [-.1, -.1, 0], chest: [0, -.15, 0], mouth: .5 + s(t * 6) * .2, props: ['mic'] }),
  sad: t => merge(idle(t * .5, .3), { head: [.4, 0, 0], neck: [.2, 0, 0], chest: [.12, 0, 0], shL: [.1, 0, .08], shR: [.1, 0, -.08] }),
};
export const ANIMS = Object.keys(CLIPS);
