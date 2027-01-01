// The Traveller: one low-polygon character used for both the station crowd and the player avatars.
//
// He is one body with one skeleton. On top of the body sit four slots:
//   HEAD (hat or hair), FACE (painted on the head), TOP (jacket and sleeves), LEGS (trousers and shoes).
// Each slot part adds its own polygons and paints its own area of one small shared texture,
// so a whole traveller is drawn as a single mesh. That keeps a crowd of 60 cheap on a phone.
// To add a part later, write one more entry in PARTS with a `build` and a `paint` function.
import * as T from './vendor/three.module.js';

// ---------------------------------------------------------------- skeleton
// name, parent, position in the bind pose (metres, character faces +z, his left is +x)
export const BONES = [
  ['hips', null, 0, 0.44, 0],
  ['spine', 'hips', 0, 0.54, 0],
  ['chest', 'spine', 0, 0.68, 0],
  ['head', 'chest', 0, 0.885, 0],
  ['armL', 'chest', 0.235, 0.81, 0], ['foreL', 'armL', 0.25, 0.665, 0], ['handL', 'foreL', 0.25, 0.53, 0],
  ['armR', 'chest', -0.235, 0.81, 0], ['foreR', 'armR', -0.25, 0.665, 0], ['handR', 'foreR', -0.25, 0.53, 0],
  ['legL', 'hips', 0.08, 0.42, 0], ['shinL', 'legL', 0.08, 0.24, 0], ['footL', 'shinL', 0.08, 0.07, 0],
  ['legR', 'hips', -0.08, 0.42, 0], ['shinR', 'legR', -0.08, 0.24, 0], ['footR', 'shinR', -0.08, 0.07, 0],
];
const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

// ---------------------------------------------------------------- texture atlas
export const ATLAS = 128; // the whole character uses one 128 x 128 texture
const R = { // areas of the atlas, in pixels: x, y, width, height
  head: [0, 0, 128, 48],
  torso: [0, 48, 64, 48],
  sleeve: [64, 48, 32, 32],
  hips: [96, 48, 32, 6],
  leg: [96, 54, 32, 26],
  skin: [64, 80, 16, 8],
  nose: [80, 80, 8, 8],
  shoe: [64, 88, 16, 8],
  crown: [0, 96, 64, 16],
  brim: [0, 112, 64, 8],
};

// Angles (degrees, 0 = straight back) for an 8-sided ring with a wide flat front.
// Used for the head and the chest so the face and the tie sit on one flat surface.
const WIDE_FRONT = [20, 70, 110, 145, 215, 250, 290, 340, 380];
const frontU = (angles) => (180 - angles[0]) / 360; // where "straight ahead" lands, 0..1 across the area
const even = (n) => Array.from({ length: n + 1 }, (_, i) => (360 * (i + 0.5)) / n);

// ---------------------------------------------------------------- geometry builder
class Builder {
  constructor() { this.pos = []; this.uv = []; this.si = []; this.sw = []; this.idx = []; }

  vert(p, px, py, w) {
    this.pos.push(p[0], p[1], p[2]);
    this.uv.push(px / ATLAS, 1 - py / ATLAS);
    const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 2);
    const sum = e.reduce((s, x) => s + x[1], 0);
    this.si.push(BONE_INDEX[e[0][0]], e[1] ? BONE_INDEX[e[1][0]] : 0, 0, 0);
    this.sw.push(e[0][1] / sum, e[1] ? e[1][1] / sum : 0, 0, 0);
    return this.pos.length / 3 - 1;
  }

  // A tube made of rings stacked along an axis. Every ring is an ellipse with `sides` corners.
  //   rings: [{ y, rx, rz, cx, cz, w: { bone: weight } }]   (first ring = bottom of the texture area)
  //   q: 0 = round, 1 = square cross-section.   map: re-orients the tube (for shoes, nose, ears).
  tube({ rings, rect, sides = 6, angles, q = 0, capTop, capBottom, map, w }) {
    const A = angles || even(sides), n = A.length - 1, [rx0, ry0, rw, rh] = rect;
    const first = [];
    const lo = rings[0].y, hi = rings[rings.length - 1].y;
    rings.forEach((r, ri) => {
      const s = r.v !== undefined ? r.v : (r.y - lo) / (hi - lo || 1);
      const py = ry0 + 0.5 + (rh - 1) * (1 - s);
      first.push(this.pos.length / 3);
      for (let i = 0; i <= n; i++) {
        const a = (A[i] * Math.PI) / 180, sn = Math.sin(a), cs = Math.cos(a);
        const f = Math.pow(1 / Math.max(Math.abs(sn), Math.abs(cs)), q);
        let p = [(r.cx || 0) - r.rx * f * sn, r.y, (r.cz || 0) - r.rz * f * cs];
        if (map) p = map(p);
        const px = rx0 + 0.5 + (rw - 1) * ((A[i] - A[0]) / 360);
        this.vert(p, px, py, r.w || w);
      }
      if (ri > 0) {
        const a0 = first[ri - 1], b0 = first[ri];
        for (let i = 0; i < n; i++) this.idx.push(a0 + i, a0 + i + 1, b0 + i, a0 + i + 1, b0 + i + 1, b0 + i);
      }
    });
    const cap = (ri, dy) => {
      const r = rings[ri];
      let p = [r.cx || 0, r.y + dy, r.cz || 0];
      if (map) p = map(p);
      const s = ri === 0 ? 0 : 1;
      const c = this.vert(p, rx0 + 0.5 + (rw - 1) * frontU(A), ry0 + 0.5 + (rh - 1) * (1 - s), r.w || w);
      for (let i = 0; i < n; i++) this.idx.push(first[ri] + i, first[ri] + i + 1, c);
    };
    if (capTop !== undefined) cap(rings.length - 1, capTop);
    if (capBottom !== undefined) cap(0, capBottom);
  }

  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    g.boundingSphere.radius *= 1.6; // room for raised arms and jumps
    return g;
  }
}

// ---------------------------------------------------------------- painting helpers
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const fill = (g, r, c) => px(g, r[0], r[1], r[2], r[3], c);
// speckle an area a little so flat colours look hand-painted
function grain(g, r, amount, seed) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) {
    const v = rnd();
    if (v < 0.14) px(g, x, y, 1, 1, `rgba(0,0,0,${amount})`);
    else if (v > 0.88) px(g, x, y, 1, 1, `rgba(255,255,255,${amount})`);
  }
}

// ---------------------------------------------------------------- the body (always there)
const SKIN = '#e9b48a', SKIN_DARK = '#cf9670';
const BODY = {
  build(b) {
    // head
    b.tube({
      rect: R.head, angles: WIDE_FRONT, q: 0.45, w: { head: 1 }, capTop: 0.022,
      rings: [
        { y: 0.905, rx: 0.085, rz: 0.085, cz: 0.02 },
        { y: 0.945, rx: 0.15, rz: 0.14, cz: 0.012 },
        { y: 1.02, rx: 0.192, rz: 0.172 },
        { y: 1.13, rx: 0.202, rz: 0.182 },
        { y: 1.21, rx: 0.185, rz: 0.17 },
        { y: 1.262, rx: 0.12, rz: 0.115 },
      ],
    });
    // nose (a small wedge pointing forward)
    b.tube({
      rect: R.nose, sides: 4, w: { head: 1 }, capTop: 0.012, map: (p) => [p[0], p[2], p[1]],
      rings: [{ y: 0.17, rx: 0.036, rz: 0.046, cz: 1.052 }, { y: 0.238, rx: 0.02, rz: 0.024, cz: 1.04 }],
    });
    // ears
    for (const s of [1, -1]) b.tube({
      rect: R.skin, sides: 4, w: { head: 1 }, capTop: 0.006 * s, map: (p) => [p[1], p[2], p[0]],
      rings: [{ y: 0.185 * s, rx: 0.03, rz: 0.04, cz: 1.065, cx: -0.01 }, { y: 0.222 * s, rx: 0.02, rz: 0.03, cz: 1.068, cx: -0.02 }],
    });
    // neck
    b.tube({
      rect: R.skin, sides: 6,
      rings: [{ y: 0.84, rx: 0.055, rz: 0.055, w: { chest: 1 } }, { y: 0.92, rx: 0.055, rz: 0.055, w: { head: 1 } }],
    });
    // hands (mittens)
    for (const [s, bone] of [[1, 'handL'], [-1, 'handR']]) b.tube({
      rect: R.skin, sides: 6, w: { [bone]: 1 }, capBottom: -0.018,
      rings: [
        { y: 0.452, rx: 0.036, rz: 0.03, cx: 0.25 * s },
        { y: 0.495, rx: 0.05, rz: 0.036, cx: 0.25 * s },
        { y: 0.548, rx: 0.036, rz: 0.034, cx: 0.25 * s },
      ],
    });
  },
  paint(g) {
    const [x, y, w, h] = R.head, hair = '#4a3122', hairDark = '#3a2519';
    fill(g, R.head, SKIN);
    grain(g, R.head, 0.05, 7);
    const F = Math.round(x + w * frontU(WIDE_FRONT)); // the column that faces straight ahead
    // hair: the top all the way round, and the sides and back down to ear height
    px(g, x, y, w, 9, hair);
    px(g, x, y, F - 27 - x, 31, hair); px(g, F + 27, y, x + w - (F + 27), 31, hair);
    px(g, F - 27, y + 9, 3, 26, hair); px(g, F + 24, y + 9, 3, 26, hair); // sideburns
    px(g, x, y + 28, F - 27 - x, 3, hairDark); px(g, F + 27, y + 28, x + w - (F + 27), 3, hairDark);
    px(g, F - 24, y + 9, 48, 1, hairDark);
    px(g, x, y + 44, w, 4, SKIN_DARK); // shade under the jaw
    g.fillStyle = SKIN_DARK; g.fillRect(R.nose[0], R.nose[1], R.nose[2], R.nose[3]);
    fill(g, R.skin, SKIN);
  },
};

// ---------------------------------------------------------------- the slot parts
// Each part belongs to one slot. A traveller is the body plus one part per slot.
export const PARTS = {
  // FACE: only paint, on the front of the head. A new face costs no polygons at all.
  face_moustache: {
    slot: 'face', name: 'Moustache',
    paint(g) {
      const [x, y, w] = R.head, F = Math.round(x + w * frontU(WIDE_FRONT));
      for (const s of [-1, 1]) {
        const ex = F + s * 8;
        px(g, ex - 4, y + 16, 8, 2, '#3a2519');           // eyebrow
        px(g, ex - (s < 0 ? 4 : 3), y + 15, 7, 1, '#3a2519');
        px(g, ex - 2, y + 21, 5, 7, '#ffffff');           // eye white
        px(g, ex - 1, y + 22, 3, 5, '#20242e');           // pupil
        px(g, ex - 1, y + 22, 1, 2, '#ffffff');           // glint
        px(g, ex - 2, y + 20, 5, 1, '#3a2519');           // upper lid
        px(g, F + s * 14 - 2, y + 31, 5, 2, '#e79a86');   // rosy cheek
      }
      px(g, F - 8, y + 34, 16, 3, '#3a2519');             // moustache
      px(g, F - 10, y + 36, 4, 2, '#3a2519'); px(g, F + 6, y + 36, 4, 2, '#3a2519');
      px(g, F - 3, y + 38, 6, 1, '#9c4f43');              // mouth
    },
  },

  // HEAD: a fedora
  head_fedora: {
    slot: 'head', name: 'Fedora',
    build(b) {
      b.tube({ // brim
        rect: R.brim, sides: 8, w: { head: 1 },
        rings: [{ y: 1.192, rx: 0.3, rz: 0.31, cz: 0.01 }, { y: 1.212, rx: 0.19, rz: 0.178 }],
      });
      b.tube({ // crown
        rect: R.crown, sides: 8, w: { head: 1 }, capTop: -0.022,
        rings: [
          { y: 1.212, rx: 0.196, rz: 0.182 },
          { y: 1.305, rx: 0.18, rz: 0.166 },
          { y: 1.335, rx: 0.125, rz: 0.14 },
        ],
      });
    },
    paint(g) {
      const felt = '#5b4a3f', band = '#2b2422';
      fill(g, R.crown, felt); grain(g, R.crown, 0.07, 3);
      px(g, R.crown[0], R.crown[1] + 10, R.crown[2], 6, band);
      px(g, R.crown[0], R.crown[1] + 9, R.crown[2], 1, '#3f332c');
      px(g, R.crown[0], R.crown[1], R.crown[2], 3, '#6b584b');
      fill(g, R.brim, '#514238'); grain(g, R.brim, 0.07, 5);
      px(g, R.brim[0], R.brim[1] + 6, R.brim[2], 2, '#43362e');
    },
  },

  // TOP: a suit jacket over a white shirt with a red tie
  top_suit: {
    slot: 'top', name: 'Suit jacket and tie',
    build(b) {
      b.tube({
        rect: R.torso, angles: WIDE_FRONT, q: 0.45, capTop: 0.004,
        rings: [
          { y: 0.345, rx: 0.205, rz: 0.152, w: { hips: 1 } },
          { y: 0.44, rx: 0.192, rz: 0.14, w: { hips: 0.6, spine: 0.4 } },
          { y: 0.55, rx: 0.172, rz: 0.125, w: { spine: 1 } },
          { y: 0.7, rx: 0.188, rz: 0.13, w: { chest: 1 } },
          { y: 0.815, rx: 0.2, rz: 0.125, w: { chest: 1 } },
          { y: 0.868, rx: 0.08, rz: 0.075, w: { chest: 1 } },
        ],
      });
      for (const [s, arm, fore] of [[1, 'armL', 'foreL'], [-1, 'armR', 'foreR']]) b.tube({
        rect: R.sleeve, sides: 6, capTop: 0.012,
        rings: [
          { y: 0.535, rx: 0.062, rz: 0.06, cx: 0.25 * s, w: { [fore]: 1 } },
          { y: 0.665, rx: 0.056, rz: 0.056, cx: 0.25 * s, w: { [arm]: 0.5, [fore]: 0.5 } },
          { y: 0.79, rx: 0.064, rz: 0.064, cx: 0.247 * s, w: { [arm]: 1 } },
          { y: 0.838, rx: 0.04, rz: 0.045, cx: 0.235 * s, w: { [arm]: 0.7, chest: 0.3 } },
        ],
      });
    },
    paint(g) {
      const cloth = '#8a5a3c', dark = '#6e452d', light = '#9c6a49', shirt = '#f3ead8', tie = '#c23b2e';
      const [x, y, w, h] = R.torso, F = Math.round(x + w * frontU(WIDE_FRONT));
      fill(g, R.torso, cloth); grain(g, R.torso, 0.06, 11);
      // rows: y+0 is the collar, y+5 the shoulders, y+16 the chest, y+29 the waist, y+47 the hem
      for (let i = 0; i < 20; i++) {           // shirt showing in the V of the jacket
        const half = Math.max(0, Math.round(5 - i * 0.26));
        if (half > 0) px(g, F - half, y + 1 + i, half * 2, 1, shirt);
      }
      for (let i = 0; i < 20; i++) {           // lapels
        const half = Math.max(1, Math.round(5 - i * 0.26));
        px(g, F - half - 2, y + 1 + i, 2, 1, light); px(g, F + half, y + 1 + i, 2, 1, light);
        px(g, F - half - 3, y + 1 + i, 1, 1, dark); px(g, F + half + 2, y + 1 + i, 1, 1, dark);
      }
      px(g, F - 2, y + 5, 4, 3, tie);                                   // tie knot
      px(g, F - 1, y + 8, 2, 8, tie); px(g, F - 2, y + 12, 4, 6, tie);  // tie
      px(g, F - 1, y + 18, 2, 1, tie);
      px(g, F - 2, y + 7, 4, 1, '#8f261c');
      px(g, F, y + 21, 1, 27, dark);           // where the jacket closes
      px(g, F - 2, y + 25, 2, 2, '#3a2a20'); px(g, F - 2, y + 33, 2, 2, '#3a2a20'); // buttons
      px(g, F - 12, y + 34, 6, 1, dark); px(g, F + 7, y + 34, 6, 1, dark);          // pockets
      px(g, F + 7, y + 15, 3, 2, shirt); px(g, F + 6, y + 17, 5, 1, dark); // pocket square
      px(g, x, y + 46, w, 2, dark);            // hem
      px(g, x, y, w, 1, dark);
      // sleeves
      fill(g, R.sleeve, cloth); grain(g, R.sleeve, 0.06, 13);
      px(g, R.sleeve[0], R.sleeve[1] + 29, R.sleeve[2], 3, shirt);
      px(g, R.sleeve[0], R.sleeve[1] + 27, R.sleeve[2], 2, dark);
    },
  },

  // LEGS: trousers and shoes
  legs_trousers: {
    slot: 'legs', name: 'Trousers and shoes',
    build(b) {
      b.tube({
        rect: R.hips, sides: 8, w: { hips: 1 }, capBottom: 0,
        rings: [{ y: 0.35, rx: 0.15, rz: 0.11 }, { y: 0.4, rx: 0.165, rz: 0.125 }, { y: 0.47, rx: 0.16, rz: 0.12 }],
      });
      for (const [s, leg, shin, foot] of [[1, 'legL', 'shinL', 'footL'], [-1, 'legR', 'shinR', 'footR']]) {
        b.tube({
          rect: R.leg, sides: 6,
          rings: [
            { y: 0.07, rx: 0.07, rz: 0.072, cx: 0.08 * s, w: { [shin]: 1 } },
            { y: 0.24, rx: 0.066, rz: 0.066, cx: 0.08 * s, w: { [leg]: 0.5, [shin]: 0.5 } },
            { y: 0.41, rx: 0.078, rz: 0.078, cx: 0.08 * s, w: { [leg]: 1 } },
          ],
        });
        b.tube({ // shoe, pointing forward
          rect: R.shoe, sides: 6, w: { [foot]: 1 }, capTop: 0.025, capBottom: -0.01,
          map: (p) => [p[0] + 0.08 * s, p[2], p[1]],
          rings: [
            { y: -0.07, rx: 0.052, rz: 0.04, cz: 0.04 },
            { y: 0.03, rx: 0.06, rz: 0.048, cz: 0.048 },
            { y: 0.12, rx: 0.052, rz: 0.03, cz: 0.03 },
          ],
        });
      }
    },
    paint(g) {
      const cloth = '#55606e', dark = '#434c58';
      fill(g, R.hips, cloth);
      fill(g, R.leg, cloth); grain(g, R.leg, 0.06, 17);
      const F = Math.round(R.leg[0] + R.leg[2] * frontU(even(6)));
      px(g, F, R.leg[1], 1, R.leg[3], dark);                       // crease
      px(g, R.leg[0], R.leg[1] + R.leg[3] - 2, R.leg[2], 2, dark); // turn-up
      fill(g, R.shoe, '#3b2a22'); px(g, R.shoe[0], R.shoe[1], R.shoe[2], 2, '#5a4032');
    },
  },
};

export const FIRST_TRAVELLER = { head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_trousers' };

// ---------------------------------------------------------------- putting a traveller together
// Travellers with the same outfit share one geometry and one texture.
const cache = new Map();
function assets(outfit) {
  const key = JSON.stringify(outfit);
  if (cache.has(key)) return cache.get(key);
  const b = new Builder();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS;
  const g = canvas.getContext('2d');
  px(g, 0, 0, ATLAS, ATLAS, '#1f1613');
  const parts = [BODY, ...['legs', 'top', 'head', 'face'].map((s) => PARTS[outfit[s]]).filter(Boolean)];
  for (const p of parts) { if (p.build) p.build(b); }
  for (const p of parts) { if (p.paint) p.paint(g); }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  const material = new T.MeshLambertMaterial({ map, flatShading: true, side: T.DoubleSide });
  const a = { geometry: b.geometry(), material, canvas };
  cache.set(key, a);
  return a;
}

export function makeTraveller(outfit = FIRST_TRAVELLER) {
  const { geometry, material, canvas } = assets(outfit);
  const bones = BONES.map(([name]) => { const o = new T.Bone(); o.name = name; return o; });
  BONES.forEach(([, parent, x, y, z], i) => {
    if (parent === null) { bones[i].position.set(x, y, z); return; }
    const p = BONES[BONE_INDEX[parent]];
    bones[i].position.set(x - p[2], y - p[3], z - p[4]);
    bones[BONE_INDEX[parent]].add(bones[i]);
  });
  const mesh = new T.SkinnedMesh(geometry, material);
  mesh.add(bones[0]);
  mesh.bind(new T.Skeleton(bones));
  const group = new T.Group();
  group.add(mesh);

  const mixer = new T.AnimationMixer(mesh);
  const actions = {};
  for (const c of CLIPS) actions[c.name] = mixer.clipAction(c);
  let current = null;
  const play = (name, fade = 0.18) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().play();
    if (current) current.crossFadeTo(next, fade, false); else next.setEffectiveWeight(1);
    current = next;
  };
  play('idle', 0);
  return {
    group, mesh, mixer, play, canvas,
    bone: (name) => bones[BONE_INDEX[name]], // for putting things in his hands later
    triangles: geometry.index.count / 3,
  };
}

// ---------------------------------------------------------------- animations
// Every animation is a small function from time to a pose. Because all travellers and
// avatars share the skeleton, an animation written once works on every one of them.
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const REST = { armL: [0, 0, 0.16], armR: [0, 0, -0.16], foreL: [-0.18, 0, 0], foreR: [-0.18, 0, 0] };
function keyed(keys) { // keys: [[time 0..1, pose], ...] blended smoothly
  return (t) => {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    const out = {};
    for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[n] || REST[n] || [0, 0, 0], y = b[n] || REST[n] || [0, 0, 0];
      out[n] = [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
    }
    return out;
  };
}
const TAU = Math.PI * 2, pos = (v) => Math.max(0, v);
const MOVES = {
  idle: [3.2, (t) => { const p = t * TAU; return {
    chest: [0.025 * Math.sin(p * 2), 0, 0], head: [0.03 * Math.sin(p * 2 + 1), 0.22 * Math.sin(p), 0],
    armL: [0, 0, 0.16 + 0.025 * Math.sin(p * 2)], armR: [0, 0, -0.16 - 0.025 * Math.sin(p * 2)],
    root: [0, -0.004 + 0.004 * Math.cos(p * 2), 0] }; }],
  walk: [0.9, (t) => { const p = t * TAU, s = Math.sin(p), c = Math.cos(p); return {
    legL: [-0.6 * s, 0, 0], legR: [0.6 * s, 0, 0], shinL: [0.9 * pos(c), 0, 0], shinR: [0.9 * pos(-c), 0, 0],
    footL: [0.25 * pos(s), 0, 0], footR: [0.25 * pos(-s), 0, 0],
    armL: [0.5 * s, 0, 0.14], armR: [-0.5 * s, 0, -0.14], foreL: [-0.25 - 0.2 * pos(-s), 0, 0], foreR: [-0.25 - 0.2 * pos(s), 0, 0],
    hips: [0, 0.1 * s, 0], chest: [0.03, -0.18 * s, 0], head: [0, 0.08 * s, 0],
    root: [0, -0.012 - 0.012 * Math.cos(p * 2), 0] }; }],
  run: [0.56, (t) => { const p = t * TAU, s = Math.sin(p), c = Math.cos(p); return {
    legL: [-0.15 - 1.0 * s, 0, 0], legR: [-0.15 + 1.0 * s, 0, 0], shinL: [0.25 + 1.5 * pos(c), 0, 0], shinR: [0.25 + 1.5 * pos(-c), 0, 0],
    armL: [0.95 * s, 0, 0.2], armR: [-0.95 * s, 0, -0.2], foreL: [-1.45, 0, 0], foreR: [-1.45, 0, 0],
    hips: [0.16, 0.14 * s, 0], chest: [0.16, -0.26 * s, 0], head: [-0.2, 0.1 * s, 0],
    root: [0, -0.02 + 0.035 * Math.abs(s), 0] }; }],
  wave: [1.4, (t) => { const p = t * TAU; return {
    armR: [0, 0, -2.55], foreR: [0, 0, -0.35 + 0.5 * Math.sin(p * 2)], handR: [0, 0, 0.3 * Math.sin(p * 2)],
    head: [0, 0, -0.08], chest: [0, 0, 0.04], root: [0, 0, 0] }; }],
  sit: [3.2, (t) => { const p = t * TAU; return {
    legL: [-1.5, 0, 0.1], legR: [-1.5, 0, -0.1], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0],
    armL: [-0.55, 0, 0.1], armR: [-0.55, 0, -0.1], foreL: [-0.75, 0, -0.35], foreR: [-0.75, 0, 0.35],
    chest: [0.05 + 0.02 * Math.sin(p * 2), 0, 0], head: [0, 0.2 * Math.sin(p), 0], root: [0, -0.165, 0] }; }],
  jump: [1.1, keyed([
    [0, { root: [0, 0, 0] }],
    [0.2, { root: [0, -0.1, 0], legL: [-0.7, 0, 0], legR: [-0.7, 0, 0], shinL: [1.3, 0, 0], shinR: [1.3, 0, 0], armL: [0.7, 0, 0.2], armR: [0.7, 0, -0.2], chest: [0.25, 0, 0] }],
    [0.42, { root: [0, 0.26, 0], armL: [-2.7, 0, 0.55], armR: [-2.7, 0, -0.55], foreL: [-0.1, 0, 0], foreR: [-0.1, 0, 0], footL: [0.6, 0, 0], footR: [0.6, 0, 0], chest: [-0.1, 0, 0] }],
    [0.6, { root: [0, 0.2, 0], armL: [-2.2, 0, 0.5], armR: [-2.2, 0, -0.5], legL: [-0.5, 0, 0.15], legR: [-0.5, 0, -0.15], shinL: [0.9, 0, 0], shinR: [0.9, 0, 0] }],
    [0.8, { root: [0, -0.07, 0], legL: [-0.5, 0, 0], legR: [-0.5, 0, 0], shinL: [0.95, 0, 0], shinR: [0.95, 0, 0], chest: [0.15, 0, 0] }],
    [1, { root: [0, 0, 0] }],
  ])],
  cheer: [0.8, (t) => { const p = t * TAU, s = Math.sin(p); return {
    armL: [0, 0, 2.3 + 0.12 * s], armR: [0, 0, -2.3 - 0.12 * s], foreL: [0, 0, 0.35 - 0.3 * s], foreR: [0, 0, -0.35 + 0.3 * s],
    head: [-0.18, 0, 0], chest: [-0.06, 0, 0], legL: [-0.15 * pos(-s), 0, 0], legR: [-0.15 * pos(-s), 0, 0], shinL: [0.3 * pos(-s), 0, 0], shinR: [0.3 * pos(-s), 0, 0],
    root: [0, 0.05 * pos(s) - 0.03 * pos(-s), 0] }; }],
  give: [2.4, keyed([
    [0, { root: [0, 0, 0] }],
    [0.25, { armR: [-1.3, 0, -0.1], foreR: [-0.35, 0, 0], handR: [0, 1.2, 0], chest: [0.1, 0.18, 0], head: [0.06, -0.1, 0], root: [0, 0, 0] }],
    [0.7, { armR: [-1.38, 0, -0.1], foreR: [-0.25, 0, 0], handR: [0, 1.2, 0], chest: [0.12, 0.18, 0], head: [0.12, -0.1, 0], root: [0, 0, 0] }],
    [1, { root: [0, 0, 0] }],
  ])],
};
export const ANIMATIONS = Object.keys(MOVES);

function makeClip(name, dur, fn) {
  const n = Math.max(12, Math.round(dur * 24)), times = [], q = new T.Quaternion(), e = new T.Euler();
  const rot = Object.fromEntries(BONES.map((b) => [b[0], []])), root = [];
  for (let i = 0; i <= n; i++) {
    times.push((dur * i) / n);
    const pose = fn(i === n ? 0 : i / n);
    for (const [b] of BONES) {
      const r = pose[b] || REST[b] || [0, 0, 0];
      q.setFromEuler(e.set(r[0], r[1], r[2], 'YXZ'));
      rot[b].push(q.x, q.y, q.z, q.w);
    }
    const r = pose.root || [0, 0, 0];
    root.push(BONES[0][2] + r[0], BONES[0][3] + r[1], BONES[0][4] + r[2]);
  }
  const tracks = BONES.map(([b]) => new T.QuaternionKeyframeTrack(`${b}.quaternion`, times, rot[b]));
  tracks.push(new T.VectorKeyframeTrack('hips.position', times, root));
  return new T.AnimationClip(name, dur, tracks);
}
const CLIPS = Object.entries(MOVES).map(([name, [dur, fn]]) => makeClip(name, dur, fn));
