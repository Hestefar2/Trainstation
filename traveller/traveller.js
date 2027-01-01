// The Traveller: one low-polygon character used for both the station crowd and the player avatars.
//
// He is one body with one skeleton. On top of the body sit four slots:
//   HEAD (hat or hair), FACE (painted on the head), TOP (jacket and sleeves), LEGS (trousers and shoes).
// Each slot part adds its own polygons and paints its own area of one small shared texture,
// so a whole traveller is drawn as a single mesh. That keeps a crowd cheap on a phone.
// The body itself is kept neutral on purpose: who a traveller is comes from the slots.
// This file is the model only. He has a skeleton so he can be animated later, but no animations yet.
// To add a part later, write one more entry in PARTS with a `build` and a `paint` function.
import * as T from './vendor/three.module.js';

// ---------------------------------------------------------------- skeleton
// name, parent, position in the bind pose (metres, character faces +z, his left is +x)
export const BONES = [
  ['hips', null, 0, 0.4, 0],
  ['spine', 'hips', 0, 0.5, 0],
  ['chest', 'spine', 0, 0.62, 0],
  ['head', 'chest', 0, 0.775, 0],
  ['armL', 'chest', 0.17, 0.715, 0], ['foreL', 'armL', 0.195, 0.585, 0], ['handL', 'foreL', 0.2, 0.47, 0],
  ['armR', 'chest', -0.17, 0.715, 0], ['foreR', 'armR', -0.195, 0.585, 0], ['handR', 'foreR', -0.2, 0.47, 0],
  ['legL', 'hips', 0.07, 0.38, 0], ['shinL', 'legL', 0.07, 0.22, 0], ['footL', 'shinL', 0.07, 0.06, 0],
  ['legR', 'hips', -0.07, 0.38, 0], ['shinR', 'legR', -0.07, 0.22, 0], ['footR', 'shinR', -0.07, 0.06, 0],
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
  hair: [0, 96, 128, 24],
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
  //   drop: lowers a ring towards the back (for hair).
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
        let p = [(r.cx || 0) - r.rx * f * sn, r.y - (r.drop || 0) * (1 + cs) / 2, (r.cz || 0) - r.rz * f * cs];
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
    g.boundingSphere.radius *= 1.6; // room for poses later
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
// Neutral on purpose: narrow sloping shoulders, a bell-shaped trunk, thin limbs, big hands and feet.
// The head is the signature: wide and low at the cheeks, a small chin pushed forward,
// a flat face, and a flat top. It is built from a few large flat planes.
const SKIN = '#e8b88f', SKIN_DARK = '#cf9a74';
const HEAD_Y0 = 0.785, HEAD_Y1 = 1.155;
const headRow = (y) => R.head[1] + (R.head[3] - 1) * (1 - (y - HEAD_Y0) / (HEAD_Y1 - HEAD_Y0));
const BODY = {
  build(b) {
    b.tube({
      rect: R.head, angles: WIDE_FRONT, q: 0.6, w: { head: 1 }, capTop: 0.008,
      rings: [
        { y: 0.785, rx: 0.07, rz: 0.06, cz: 0.055 },
        { y: 0.835, rx: 0.17, rz: 0.13, cz: 0.032 },
        { y: 0.905, rx: 0.238, rz: 0.175, cz: 0.015 },
        { y: 1.015, rx: 0.216, rz: 0.19, cz: -0.005 },
        { y: 1.115, rx: 0.19, rz: 0.185, cz: -0.02 },
        { y: 1.155, rx: 0.11, rz: 0.12, cz: -0.03 },
      ],
    });
    b.tube({ // nose: a small wedge
      rect: R.nose, sides: 4, w: { head: 1 }, capTop: 0.01, map: (p) => [p[0], p[2], p[1]],
      rings: [{ y: 0.18, rx: 0.03, rz: 0.034, cz: 0.93 }, { y: 0.24, rx: 0.014, rz: 0.016, cz: 0.922 }],
    });
    for (const s of [1, -1]) b.tube({ // ears
      rect: R.skin, sides: 4, w: { head: 1 }, capTop: 0.006 * s, map: (p) => [p[1], p[2], p[0]],
      rings: [{ y: 0.215 * s, rx: 0.034, rz: 0.05, cz: 0.95, cx: -0.005 }, { y: 0.262 * s, rx: 0.022, rz: 0.036, cz: 0.955, cx: -0.02 }],
    });
    b.tube({ // neck
      rect: R.skin, sides: 6,
      rings: [{ y: 0.72, rx: 0.045, rz: 0.045, w: { chest: 1 } }, { y: 0.8, rx: 0.045, rz: 0.045, cz: 0.01, w: { head: 1 } }],
    });
    for (const [s, bone] of [[1, 'handL'], [-1, 'handR']]) b.tube({ // mitten hands
      rect: R.skin, sides: 6, w: { [bone]: 1 }, capBottom: -0.02,
      rings: [
        { y: 0.385, rx: 0.04, rz: 0.032, cx: 0.202 * s },
        { y: 0.43, rx: 0.058, rz: 0.04, cx: 0.202 * s },
        { y: 0.485, rx: 0.038, rz: 0.034, cx: 0.2 * s },
      ],
    });
  },
  paint(g) {
    fill(g, R.head, SKIN); grain(g, R.head, 0.04, 7);
    px(g, R.head[0], R.head[1] + 43, R.head[2], 5, SKIN_DARK); // shade under the jaw
    fill(g, R.nose, SKIN_DARK);
    fill(g, R.skin, SKIN);
  },
};

// ---------------------------------------------------------------- the slot parts
// Each part belongs to one slot. A traveller is the body plus one part per slot.
export const PARTS = {
  // FACE: only paint, on the front of the head. A new face costs no polygons at all.
  face_plain: {
    slot: 'face', name: 'Plain face',
    paint(g) {
      const F = Math.round(R.head[0] + R.head[2] * frontU(WIDE_FRONT));
      const ey = Math.round(headRow(0.955)), my = Math.round(headRow(0.86));
      for (const s of [-1, 1]) {
        const ex = F + s * 9;
        px(g, ex - 2, ey - 3, 4, 7, '#1d1f2a'); px(g, ex - 1, ey - 4, 2, 9, '#1d1f2a'); // tall dark eye
        px(g, ex - (s < 0 ? 1 : 0), ey - 3, 1, 2, '#ffffff');                            // glint
        px(g, F + s * 16 - 2, ey + 6, 4, 2, '#e59c86');                                  // cheek
      }
      px(g, F - 2, my, 4, 1, '#a8604f');                                                 // mouth
    },
  },

  // HEAD: plain short hair, a simple cap of hair that sits lower at the back
  head_hair: {
    slot: 'head', name: 'Plain hair',
    build(b) {
      b.tube({
        rect: R.hair, angles: WIDE_FRONT, q: 0.6, w: { head: 1 }, capTop: 0.012,
        rings: [
          { y: 1.055, drop: 0.14, rx: 0.25, rz: 0.208, cz: -0.012 },
          { y: 1.125, drop: 0.03, rx: 0.226, rz: 0.206, cz: -0.02 },
          { y: 1.172, rx: 0.125, rz: 0.135, cz: -0.032 },
        ],
      });
    },
    paint(g) {
      const c = '#6a4a35', d = '#543927', l = '#7c5840';
      fill(g, R.hair, c); grain(g, R.hair, 0.06, 3);
      px(g, R.hair[0], R.hair[1] + 21, R.hair[2], 3, d);          // darker lower edge
      for (let x = 3; x < R.hair[2]; x += 9) px(g, R.hair[0] + x, R.hair[1] + 6, 1, 13, d); // strands
      px(g, R.hair[0], R.hair[1], R.hair[2], 4, l);               // lighter on top
    },
  },

  // TOP: a plain buttoned coat, bell-shaped
  top_coat: {
    slot: 'top', name: 'Plain coat',
    build(b) {
      b.tube({
        rect: R.torso, angles: WIDE_FRONT, q: 0.5, capTop: 0.004,
        rings: [
          { y: 0.3, rx: 0.205, rz: 0.165, w: { hips: 1 } },
          { y: 0.42, rx: 0.188, rz: 0.148, w: { hips: 0.5, spine: 0.5 } },
          { y: 0.56, rx: 0.162, rz: 0.125, w: { spine: 0.5, chest: 0.5 } },
          { y: 0.7, rx: 0.15, rz: 0.11, w: { chest: 1 } },
          { y: 0.758, rx: 0.07, rz: 0.066, w: { chest: 1 } },
        ],
      });
      for (const [s, arm, fore] of [[1, 'armL', 'foreL'], [-1, 'armR', 'foreR']]) b.tube({
        rect: R.sleeve, sides: 6, capTop: 0.01,
        rings: [
          { y: 0.465, rx: 0.054, rz: 0.05, cx: 0.202 * s, w: { [fore]: 1 } },
          { y: 0.585, rx: 0.042, rz: 0.042, cx: 0.196 * s, w: { [arm]: 0.5, [fore]: 0.5 } },
          { y: 0.695, rx: 0.05, rz: 0.05, cx: 0.184 * s, w: { [arm]: 1 } },
          { y: 0.742, rx: 0.03, rz: 0.034, cx: 0.165 * s, w: { [arm]: 0.7, chest: 0.3 } },
        ],
      });
    },
    paint(g) {
      const cloth = '#6b8f84', dark = '#537268', light = '#7da195', button = '#efe3c8';
      const [x, y, w] = R.torso, F = Math.round(x + w * frontU(WIDE_FRONT));
      fill(g, R.torso, cloth); grain(g, R.torso, 0.05, 11);
      px(g, x, y, w, 4, dark);                                   // collar
      px(g, F - 4, y + 4, 8, 2, dark); px(g, F - 2, y + 6, 4, 1, dark);
      px(g, F, y + 7, 1, 41, dark);                              // where the coat closes
      for (const by of [12, 22, 32]) px(g, F - 3, y + by, 2, 2, button);
      px(g, x, y + 44, w, 1, light); px(g, x, y + 45, w, 3, dark); // hem
      fill(g, R.sleeve, cloth); grain(g, R.sleeve, 0.05, 13);
      px(g, R.sleeve[0], R.sleeve[1] + 27, R.sleeve[2], 5, dark); // cuff
    },
  },

  // LEGS: plain trousers and shoes
  legs_trousers: {
    slot: 'legs', name: 'Plain trousers and shoes',
    build(b) {
      b.tube({
        rect: R.hips, sides: 8, w: { hips: 1 }, capBottom: 0,
        rings: [{ y: 0.31, rx: 0.12, rz: 0.09 }, { y: 0.36, rx: 0.135, rz: 0.1 }, { y: 0.43, rx: 0.13, rz: 0.095 }],
      });
      for (const [s, leg, shin, foot] of [[1, 'legL', 'shinL', 'footL'], [-1, 'legR', 'shinR', 'footR']]) {
        b.tube({
          rect: R.leg, sides: 6,
          rings: [
            { y: 0.06, rx: 0.056, rz: 0.058, cx: 0.07 * s, w: { [shin]: 1 } },
            { y: 0.22, rx: 0.048, rz: 0.048, cx: 0.07 * s, w: { [leg]: 0.5, [shin]: 0.5 } },
            { y: 0.37, rx: 0.06, rz: 0.06, cx: 0.07 * s, w: { [leg]: 1 } },
          ],
        });
        b.tube({ // shoe, pointing forward
          rect: R.shoe, sides: 6, w: { [foot]: 1 }, capTop: 0.03, capBottom: -0.012,
          map: (p) => [p[0] + 0.07 * s, p[2], p[1]],
          rings: [
            { y: -0.075, rx: 0.056, rz: 0.042, cz: 0.042 },
            { y: 0.04, rx: 0.07, rz: 0.052, cz: 0.052 },
            { y: 0.15, rx: 0.06, rz: 0.034, cz: 0.034 },
          ],
        });
      }
    },
    paint(g) {
      const cloth = '#4f4a52', dark = '#3d3940';
      fill(g, R.hips, cloth);
      fill(g, R.leg, cloth); grain(g, R.leg, 0.05, 17);
      px(g, R.leg[0], R.leg[1] + R.leg[3] - 2, R.leg[2], 2, dark);
      fill(g, R.shoe, '#3a2c26'); px(g, R.shoe[0], R.shoe[1], R.shoe[2], 2, '#594337');
    },
  },
};

export const FIRST_TRAVELLER = { head: 'head_hair', face: 'face_plain', top: 'top_coat', legs: 'legs_trousers' };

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
  return {
    group, mesh, canvas,
    bone: (name) => bones[BONE_INDEX[name]],
    triangles: geometry.index.count / 3,
  };
}
