// The Traveller: one low-polygon character, used for both the station crowd and the player avatars.
//
// This is the model only. There are no animations here. He has a skeleton so he can be animated later.
//
// How he is built: every corner is placed by hand. Shapes are made from a few large flat planes,
// and each plane is there for a reason (the flat face, the slanted fringe, the bell of the coat).
// Limbs and trunk have four sides, not round tubes.
//
// The body is neutral on purpose. Who a traveller is comes from four slots on top of it:
//   HEAD (hat or hair), FACE (painted on the flat face), TOP (coat and sleeves), LEGS (trousers and shoes).
// A new part is one more entry in PARTS, with a `build` and a `paint` function.
import * as T from './vendor/three.module.js';

// ---------------------------------------------------------------- skeleton (bind pose, metres)
// He faces +z. His left is +x.
export const BONES = [
  ['hips', null, 0, 0.36, 0],
  ['spine', 'hips', 0, 0.5, 0],
  ['chest', 'spine', 0, 0.62, 0],
  ['head', 'chest', 0, 0.78, 0],
  ['armL', 'chest', 0.16, 0.7, 0], ['foreL', 'armL', 0.225, 0.56, 0], ['handL', 'foreL', 0.265, 0.45, 0],
  ['armR', 'chest', -0.16, 0.7, 0], ['foreR', 'armR', -0.225, 0.56, 0], ['handR', 'foreR', -0.265, 0.45, 0],
  ['legL', 'hips', 0.075, 0.33, 0], ['shinL', 'legL', 0.075, 0.2, 0], ['footL', 'shinL', 0.075, 0.065, 0],
  ['legR', 'hips', -0.075, 0.33, 0], ['shinR', 'legR', -0.075, 0.2, 0], ['footR', 'shinR', -0.075, 0.065, 0],
];
const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

// ---------------------------------------------------------------- the texture: one 128 x 128 picture
export const ATLAS = 128;
const R = { // areas in pixels: x, y, width, height
  face: [0, 0, 48, 48],        // the flat front of the head, painted straight on
  headSide: [48, 0, 80, 12],   // the rest of the head
  hair: [48, 12, 80, 24],
  hairTop: [48, 36, 12, 12],
  skin: [60, 36, 12, 12],
  nose: [72, 36, 12, 12],
  shoe: [84, 36, 20, 12],
  torso: [0, 48, 64, 48],
  sleeve: [64, 48, 32, 32],
  leg: [96, 48, 32, 32],
  collar: [64, 80, 12, 12],
};
// the face plane is painted on a 48 x 48 square that covers this part of the front view
const FACE_X = 0.24, FACE_Y0 = 0.78, FACE_Y1 = 1.14;
const facePx = (x, y) => [R.face[0] + ((x + FACE_X) / (2 * FACE_X)) * R.face[2], R.face[1] + ((FACE_Y1 - y) / (FACE_Y1 - FACE_Y0)) * R.face[3]];

// ---------------------------------------------------------------- mesh builder
class Mesh {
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

  // One flat polygon in a single colour area (or painted straight on, with `flat`).
  face(points, rect, w, flat) {
    const c = [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];
    const ids = points.map((p) => { const q = flat ? flat(p) : c; return this.vert(p, q[0], q[1], w); });
    for (let i = 1; i < ids.length - 1; i++) this.idx.push(ids[0], ids[i], ids[i + 1]);
  }

  // Joins a row of outlines into a skin. Each outline is a list of hand-placed corners.
  //   us: how far along the texture each corner sits (lets the front take more room than the back)
  //   w: the bone weights, one per outline
  skin({ loops, rect, us, w }) {
    const n = loops[0].length, first = [];
    const U = us || Array.from({ length: n + 1 }, (_, i) => i / n);
    loops.forEach((loop, li) => {
      const py = rect[1] + 0.5 + (rect[3] - 1) * (li / (loops.length - 1));
      first.push(this.pos.length / 3);
      for (let i = 0; i <= n; i++) this.vert(loop[i % n], rect[0] + 0.5 + (rect[2] - 1) * U[i], py, Array.isArray(w) ? w[li] : w);
      if (li > 0) {
        const a = first[li - 1], b = first[li];
        for (let i = 0; i < n; i++) this.idx.push(a + i, a + i + 1, b + i, a + i + 1, b + i + 1, b + i);
      }
    });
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
    g.boundingSphere.radius *= 1.6;
    return g;
  }
}
const mirror = (pts) => pts.map((p) => [-p[0], p[1], p[2]]);
// a four-cornered outline around a centre: front-left, front-right, back-right, back-left
const box4 = (cx, y, cz, hx, hz) => [[cx - hx, y, cz + hz], [cx + hx, y, cz + hz], [cx + hx, y, cz - hz], [cx - hx, y, cz - hz]];

// ---------------------------------------------------------------- painting helpers
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const fill = (g, r, c) => px(g, r[0], r[1], r[2], r[3], c);

// ---------------------------------------------------------------- the body (always there)
const SKIN = '#e9b78c', SKIN_SHADE = '#d39c76';
// The head is a cut gem, not a ball. From the front it is a six-cornered shield: a flat top,
// widest at the eyes, and a narrow flat chin. The face itself is one flat plane that leans
// back a little, so the chin comes forward. Behind the face the head widens once and then
// closes towards the back.
const FACE_PLANE = [ // top-left, top-right, right, chin-right, chin-left, left
  [-0.14, 1.12, 0.1], [0.14, 1.12, 0.1], [0.215, 0.975, 0.15], [0.075, 0.79, 0.178], [-0.075, 0.79, 0.178], [-0.215, 0.975, 0.15],
];
const HEAD_WIDE = [
  [-0.17, 1.15, 0], [0.17, 1.15, 0], [0.25, 0.975, 0.02], [0.09, 0.772, 0.06], [-0.09, 0.772, 0.06], [-0.25, 0.975, 0.02],
];
const HEAD_BACK = [
  [-0.13, 1.11, -0.16], [0.13, 1.11, -0.16], [0.18, 0.96, -0.17], [0.06, 0.84, -0.11], [-0.06, 0.84, -0.11], [-0.18, 0.96, -0.17],
];
const BODY = {
  build(m) {
    const H = { head: 1 };
    m.face(FACE_PLANE, R.face, H, (p) => facePx(p[0], p[1]));
    m.skin({ loops: [FACE_PLANE, HEAD_WIDE, HEAD_BACK], rect: R.headSide, w: H });
    m.face(HEAD_BACK, R.skin, H);
    // nose: three planes meeting in a point
    const n = [[-0.032, 0.965, 0.152], [0.032, 0.965, 0.152], [0, 0.9, 0.165]], tip = [0, 0.925, 0.222];
    for (let i = 0; i < 3; i++) m.face([n[i], n[(i + 1) % 3], tip], R.nose, H);
    // ears: one folded flap each
    const ear = [[0.245, 1.0, 0.03], [0.288, 0.995, -0.02], [0.288, 0.935, -0.02], [0.245, 0.93, 0.03]];
    m.face(ear, R.skin, H); m.face(mirror(ear), R.skin, H);
    // neck
    m.skin({ loops: [box4(0, 0.72, 0, 0.04, 0.04), box4(0, 0.8, 0.02, 0.04, 0.04)], rect: R.skin, w: [{ chest: 1 }, H] });
    // hands: flat mittens, thin from the side and broad from the front
    for (const s of [1, -1]) {
      const bone = { [s > 0 ? 'handL' : 'handR']: 1 };
      const loops = [box4(0.268 * s, 0.452, 0, 0.026, 0.03), box4(0.286 * s, 0.392, 0.005, 0.03, 0.05), box4(0.292 * s, 0.335, 0.01, 0.016, 0.03)];
      m.skin({ loops, rect: R.skin, w: bone });
      m.face(loops[2], R.skin, bone);
    }
  },
  paint(g) {
    fill(g, R.face, SKIN); fill(g, R.headSide, SKIN); fill(g, R.skin, SKIN); fill(g, R.nose, SKIN_SHADE);
    px(g, R.headSide[0], R.headSide[1] + 8, R.headSide[2], 4, SKIN_SHADE);
  },
};

// ---------------------------------------------------------------- the slot parts
export const PARTS = {
  // FACE: only paint, on the flat face plane. A new face costs no polygons.
  face_plain: {
    slot: 'face', name: 'Plain face',
    paint(g) {
      for (const s of [-1, 1]) {
        const [ex, ey] = facePx(0.1 * s, 0.975).map(Math.round);
        px(g, ex - 2, ey - 4, 4, 9, '#1c1e28'); px(g, ex - 3, ey - 2, 6, 5, '#1c1e28'); // tall dark eye
        px(g, ex - 1, ey - 3, 2, 2, '#ffffff');                                         // glint
        const [cx, cy] = facePx(0.155 * s, 0.915).map(Math.round);
        px(g, cx - 2, cy, 5, 2, '#e79f88');                                             // cheek
      }
      const [mx, my] = facePx(0, 0.86).map(Math.round);
      px(g, mx - 3, my, 6, 1, '#a35f4f');                                               // mouth
    },
  },

  // HEAD: plain hair. A low flat cap with a slanted fringe, one loose lock, and a point at the neck.
  head_hair: {
    slot: 'head', name: 'Plain hair',
    build(m) {
      const H = { head: 1 };
      const top = [[-0.12, 1.215, 0.06], [0.12, 1.215, 0.06], [0.17, 1.2, -0.05], [0.1, 1.19, -0.17], [-0.1, 1.19, -0.17], [-0.17, 1.2, -0.05]];
      const rim = [[-0.2, 1.06, 0.14], [0.2, 1.1, 0.135], [0.275, 1.0, 0], [0.17, 0.905, -0.205], [-0.17, 0.905, -0.205], [-0.275, 1.0, 0]];
      m.skin({ loops: [top, rim], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
      m.face([rim[0], [-0.03, 1.086, 0.142], [-0.125, 0.995, 0.165]], R.hairTop, H); // the loose lock
      m.face([rim[3], rim[4], [0, 0.835, -0.165]], R.hairTop, H);                    // the point at the neck
    },
    paint(g) {
      const c = '#6b4a34', d = '#553826', l = '#80593f';
      fill(g, R.hair, c); fill(g, R.hairTop, l);
      px(g, R.hair[0], R.hair[1] + 19, R.hair[2], 5, d);
      px(g, R.hair[0], R.hair[1], R.hair[2], 5, l);
    },
  },

  // TOP: a plain coat. Narrow sloping shoulders, a bell towards the hem, and sleeves that widen at the cuff.
  top_coat: {
    slot: 'top', name: 'Plain coat',
    build(m) {
      // each outline: front-left, front-right, back-right, back-left. The front is wider than the back.
      const ring = (y, fx, fz, bx, bz) => [[-fx, y, fz], [fx, y, fz], [bx, y, -bz], [-bx, y, -bz]];
      const loops = [ring(0.76, 0.05, 0.045, 0.05, 0.045), ring(0.735, 0.12, 0.06, 0.11, 0.06), ring(0.68, 0.16, 0.088, 0.148, 0.085),
        ring(0.5, 0.145, 0.098, 0.125, 0.09), ring(0.3, 0.195, 0.125, 0.16, 0.12)];
      m.skin({
        loops, rect: R.torso, us: [0, 0.42, 0.56, 0.86, 1],
        w: [{ chest: 1 }, { chest: 1 }, { chest: 1 }, { spine: 0.5, hips: 0.5 }, { hips: 1 }],
      });
      m.face(loops[0], R.collar, { chest: 1 });
      for (const s of [1, -1]) {
        const arm = s > 0 ? 'armL' : 'armR', fore = s > 0 ? 'foreL' : 'foreR';
        m.skin({
          loops: [box4(0.15 * s, 0.725, 0, 0.03, 0.035), box4(0.185 * s, 0.66, 0, 0.046, 0.05), box4(0.225 * s, 0.56, 0, 0.038, 0.042), box4(0.266 * s, 0.445, 0, 0.056, 0.06)],
          rect: R.sleeve, w: [{ chest: 0.5, [arm]: 0.5 }, { [arm]: 1 }, { [arm]: 0.5, [fore]: 0.5 }, { [fore]: 1 }],
        });
      }
    },
    paint(g) {
      const cloth = '#6d9186', dark = '#547469', button = '#f0e4c9';
      const [x, y, w] = R.torso, F = Math.round(x + w * 0.21); // middle of the front
      fill(g, R.torso, cloth);
      px(g, x, y, w, 5, dark);                       // collar and shoulders
      px(g, F - 5, y + 5, 10, 3, dark); px(g, F - 3, y + 8, 6, 2, dark); px(g, F - 1, y + 10, 2, 1, dark);
      px(g, F, y + 11, 1, 37, dark);                 // where the coat closes
      for (const by of [16, 25, 34]) px(g, F - 4, y + by, 2, 2, button);
      px(g, x, y + 44, w, 4, dark);                  // hem
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 26, R.sleeve[2], 6, dark); // cuff
      fill(g, R.collar, dark);
    },
  },

  // LEGS: plain trousers and shoes. Short four-sided legs and wedge-shaped shoes.
  legs_trousers: {
    slot: 'legs', name: 'Plain trousers and shoes',
    build(m) {
      m.skin({ loops: [box4(0, 0.38, 0, 0.13, 0.085), box4(0, 0.3, 0, 0.14, 0.09)], rect: R.leg, w: { hips: 1 } });
      m.face(box4(0, 0.3, 0, 0.14, 0.09), R.leg, { hips: 1 });
      for (const s of [1, -1]) {
        const leg = s > 0 ? 'legL' : 'legR', shin = s > 0 ? 'shinL' : 'shinR', foot = { [s > 0 ? 'footL' : 'footR']: 1 };
        const x = 0.075 * s;
        m.skin({
          loops: [box4(x, 0.34, 0, 0.062, 0.068), box4(x, 0.2, 0, 0.05, 0.054), box4(x, 0.06, 0, 0.05, 0.054)],
          rect: R.leg, w: [{ [leg]: 1 }, { [leg]: 0.5, [shin]: 0.5 }, { [shin]: 1 }],
        });
        // shoe: a wedge. heel, middle and toe outlines standing upright
        const up = (z, hx, h) => [[x - hx, 0, z], [x + hx, 0, z], [x + hx, h, z], [x - hx, h, z]];
        const shoe = [up(-0.065, 0.05, 0.078), up(0.03, 0.058, 0.07), up(0.155, 0.05, 0.022)];
        m.skin({ loops: shoe, rect: R.shoe, w: foot });
        m.face(shoe[0], R.shoe, foot); m.face(shoe[2], R.shoe, foot);
      }
    },
    paint(g) {
      fill(g, R.leg, '#4c4852'); px(g, R.leg[0], R.leg[1] + 29, R.leg[2], 3, '#3a3740');
      fill(g, R.shoe, '#3b2d27');
    },
  },
};

export const FIRST_TRAVELLER = { head: 'head_hair', face: 'face_plain', top: 'top_coat', legs: 'legs_trousers' };

// ---------------------------------------------------------------- putting a traveller together
// Travellers with the same outfit share one mesh and one texture.
const cache = new Map();
function assets(outfit) {
  const key = JSON.stringify(outfit);
  if (cache.has(key)) return cache.get(key);
  const m = new Mesh();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS;
  const g = canvas.getContext('2d');
  px(g, 0, 0, ATLAS, ATLAS, '#1f1613');
  const parts = [BODY, ...['legs', 'top', 'head', 'face'].map((s) => PARTS[outfit[s]]).filter(Boolean)];
  for (const p of parts) { if (p.build) p.build(m); }
  for (const p of parts) { if (p.paint) p.paint(g); }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  const material = new T.MeshLambertMaterial({ map, flatShading: true, side: T.DoubleSide });
  const a = { geometry: m.geometry(), material, canvas };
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
  return { group, mesh, canvas, bone: (name) => bones[BONE_INDEX[name]], triangles: geometry.index.count / 3 };
}
