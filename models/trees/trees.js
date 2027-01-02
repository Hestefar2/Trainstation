// The trees: a fir and a young fir, a linden and a bent linden, and a birch. FORM.md says what each must be; this file builds them.
// A tree is skirts (rings of a few planes with a painted ragged hem), a trunk and a foot.
// Metres, y up, the foot at 0. makeTree(kind, textures) gives { group, triangles, height, width }.
// textures: { name: THREE.Texture } for every name in TEXTURES, set up by loadTreeTextures.
import * as T from 'three';

export const TEXTURES = ['fir-skirt', 'linden-skirt', 'birch-skirt', 'bark', 'bark-birch', 'bark-linden', 'leaves'];
export const KINDS = ['fir', 'young-fir', 'linden', 'bent-linden', 'birch'];

export function prepare(t) {            // hard pixels, repeated both ways
  t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t;
}

const V = (x, y, z) => new T.Vector3(x, y, z);

// One Batch is one texture's worth of planes: a single draw call.
class Batch {
  constructor() { this.p = []; this.u = []; this.c = []; }
  tri(a, b, c) {                         // each corner: { p: Vector3, u, v, s: shade 0..1 }
    for (const k of [a, b, c]) { this.p.push(k.p.x, k.p.y, k.p.z); this.u.push(k.u, k.v); this.c.push(k.s, k.s, k.s); }
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }   // anticlockwise seen from outside
  mesh(map, extra = {}) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    return new T.Mesh(g, new T.MeshLambertMaterial({ map, vertexColors: true, ...extra }));
  }
}

// rings of corners, from the top down. ring: { c: centre, r, n, turn, tip: [dx, dz] slope, wob: [..radius factors], lift: [..metres], v, s }
function corners(ring, n, turn, reps) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = turn + (i / n) * Math.PI * 2, w = ring.wob ? ring.wob[i % n % ring.wob.length] : 1;
    const x = Math.sin(a) * ring.r * w, z = Math.cos(a) * ring.r * w;
    out.push({ p: V(ring.c[0] + x, ring.c[1] + (ring.lift ? ring.lift[i % n % ring.lift.length] : 0) + x * (ring.tip?.[0] || 0) + z * (ring.tip?.[1] || 0), ring.c[2] + z), u: (i / n) * reps, v: ring.v, s: ring.s });
  }
  return out;
}
function loft(b, rings, { n, turn = 0, reps = 1 }) {
  const rows = rings.map((r) => corners(r, n, turn, reps));
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) {
    const a = rows[j][i], e = rows[j][i + 1], c = rows[j + 1][i], d = rows[j + 1][i + 1];
    if (rings[j].r === 0) b.tri(a, c, d); else b.quad(a, c, d, e);
  }
  return rows;
}
// the dark plane inside a skirt, so that nobody looks through the crown (A6)
function lining(b, c, r, n, turn, tip, s = 0.3) {
  const row = corners({ c, r, tip, v: 0, s }, n, turn, 1), m = { p: V(...c), s };
  const flat = (k) => ({ ...k, u: k.p.x / 4, v: k.p.z / 4 });
  for (let i = 0; i < n; i++) b.tri(flat(m), flat(row[i]), flat(row[i + 1]));
}
// a root: a three-sided spike from the trunk down to the ground
function root(b, [cx, cz], a, r, h, w, len) {
  const at = (ang, rad, y) => V(cx + Math.sin(ang) * rad, y, cz + Math.cos(ang) * rad);
  const top = { p: at(a, r * 0.8, h), u: 0.5, v: 0.4, s: 1 }, l = { p: at(a - w, r * 1.15, 0), u: 0.1, v: 0, s: 0.62 }, rr = { p: at(a + w, r * 1.15, 0), u: 0.9, v: 0, s: 0.62 };
  const end = { p: at(a + 0.12, len, 0), u: 0.5, v: -0.15, s: 0.85 };
  b.tri(top, l, end); b.tri(top, end, rr);
}

// the skirts of a fir
const FIR_WOB = [1, 0.9, 1.07, 0.95, 1.03, 0.88, 1.05], FIR_LIFT = [0, 0.1, -0.06, 0.05, -0.03, 0.12, -0.05];
function needles(leaf, dark, S) {
  const wob = FIR_WOB, lift = FIR_LIFT;
  for (const [x, z, y0, y1, r0, r1, turn, tip, reps, s] of S) {
    const my = y0 + (y1 - y0) * 0.42, mr = r0 + (r1 - r0) * 0.56;       // it swells in the middle, then hangs
    loft(leaf, [{ c: [x, y0, z], r: r0, tip, v: 0.98, s: s * 0.28 }, { c: [x, my, z], r: mr, tip, v: 0.7, s: s * 1.02 }, { c: [x, y1, z], r: r1, tip, wob, lift, v: 0.01, s: s * 1.2 }], { n: 7, turn, reps });
    lining(dark, [x, y1 + 0.34, z], r1 * 0.78, 7, turn, tip);
  }
}
// ---------------------------------------------------------------- the fir: a point (F1 to F4)
function fir() {
  const wood = new Batch(), leaf = new Batch(), dark = new Batch();
  loft(wood, [{ c: [0.03, 1.15, 0], r: 0.19, v: 0.58, s: 0.4 }, { c: [0, 0.4, 0], r: 0.22, v: 0.2, s: 0.95 }, { c: [0, 0, 0], r: 0.31, v: 0, s: 0.7 }], { n: 5, turn: 0.3 });
  [[0.5, 0.72], [1.7, 0.6], [2.9, 0.68], [4.2, 0.62], [5.35, 0.74]].forEach(([a, len]) => root(wood, [0, 0], a, 0.27, 0.36, 0.42, len));
  // each skirt: centre x z, top y, hem y, top radius, hem radius, turn, tip, repeats, light
  const S = [
    [0.00, 0.00, 2.05, 0.78, 0.55, 1.46, 0.10, [0.06, -0.03], 4, 1.15],
    [0.05, 0.00, 2.95, 1.68, 0.40, 1.22, 0.55, [-0.08, 0.04], 3, 1.3],
    [0.03, 0.02, 3.70, 2.52, 0.24, 0.97, 0.95, [0.09, 0.03], 3, 1.45],
  ];
  needles(leaf, dark, S);
  const wob = FIR_WOB, lift = FIR_LIFT;
  // the cap: its tip leans over (F2)
  loft(leaf, [{ c: [0.46, 4.40, 0.10], r: 0, v: 0.98, s: 1.7 }, { c: [0.14, 4.02, 0.03], r: 0.26, tip: [-0.35, -0.08], v: 0.72, s: 1.65 }, { c: [0.04, 3.28, 0.03], r: 0.70, tip: [-0.12, 0.05], wob, lift, v: 0.01, s: 1.6 }], { n: 7, turn: 0.3, reps: 2 });
  lining(dark, [0.04, 3.55, 0.03], 0.44, 7, 0.3, [-0.1, 0.05]);
  return { wood: [wood, 'bark'], leaf: [leaf, 'fir-skirt'], dark: [dark, 'leaves'], shadow: [0, 0, 1.3], height: 4.4, width: 2.9 };
}

// the clouds of a linden
function clouds(leaf, top, C) {
  const wob = [1, 0.9, 1.07, 0.96, 1.04, 0.88, 1.05, 0.94], lift = [0, 0.2, -0.12, 0.06, -0.08, 0.16, -0.05, 0.1];
  for (const [x, z, y, r, h, n, turn, tip, reps, s] of C) {
    const rim = { c: [x, y + h * 0.46, z], r, tip, wob, s, v: 0.95 };
    const hem = { c: [x, y, z], r: r * 1.02, tip, wob, lift, s: s * 0.92, v: 0.01 };
    const shoulder = { c: [x - 0.05 * r, y + h * 0.84, z - 0.03 * r], r: r * 0.64, tip, s: s * 1.08 };
    const peak = { c: [x - 0.14 * r, y + h, z - 0.08 * r], r: 0, s: s * 1.14 };
    // the cap is laid out flat from its peak, so the leaves keep their size all the way down
    const rows = [[peak, 0], [shoulder, r * 0.68], [rim, r * 1.16]].map(([k, arc]) => corners(k, n, turn, 1).map((q, i) => { const a = turn + (i / n) * Math.PI * 2; return { ...q, u: (x + Math.sin(a) * arc) / 4, v: (z - Math.cos(a) * arc) / 4 }; }));
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
      const a = rows[j][i], e = rows[j][i + 1], c = rows[j + 1][i], d = rows[j + 1][i + 1];
      if (j === 0) top.tri(a, c, d); else top.quad(a, c, d, e);
    }
    loft(leaf, [rim, hem], { n, turn, reps });
    lining(top, [x, y + h * 0.3, z], r * 0.9, n, turn, tip);
  }
}
// ---------------------------------------------------------------- the linden: a cloud (L1 to L3)
function linden() {
  const wood = new Batch(), leaf = new Batch(), top = new Batch();
  loft(wood, [{ c: [0.02, 1.35, 0], r: 0.24, v: 0.68, s: 0.72 }, { c: [0, 0.45, 0], r: 0.24, v: 0.22, s: 1 }, { c: [0, 0, 0], r: 0.42, wob: [1.15, 0.85, 1.05, 0.8, 1.1, 0.9], v: 0, s: 0.7 }], { n: 6, turn: 0.2 });
  const limb = (to, r) => loft(wood, [{ c: to, r: r * 0.75, v: 1.1, s: 0.35 }, { c: [to[0] * 0.3, 1.2, to[2] * 0.3], r, v: 0.6, s: 0.75 }], { n: 4, turn: 0.5 });
  limb([-0.75, 2.0, 0.2], 0.15); limb([0.85, 2.1, 0.15], 0.14); limb([0.05, 2.5, -0.3], 0.18);
  // each cloud: centre, hem y, radius, height, corners, turn, tip, repeats, light
  const C = [
    [0.10, -0.25, 2.25, 1.42, 2.35, 8, 0.2, [0.04, -0.03], 4, 1.04],
    [-1.05, 0.28, 1.62, 1.02, 1.45, 7, 0.6, [0.10, -0.06], 3, 0.9],
    [1.12, 0.10, 1.84, 0.94, 1.35, 7, 0.1, [-0.11, -0.04], 3, 0.94],
    [0.16, 0.86, 1.66, 0.82, 1.12, 6, 0.4, [0.03, -0.12], 3, 0.98],
  ];
  clouds(leaf, top, C);
  return { wood: [wood, 'bark-linden'], leaf: [leaf, 'linden-skirt'], dark: [top, 'leaves'], shadow: [0, 0.1, 1.75], height: 4.6, width: 4.1 };
}

// ---------------------------------------------------------------- the young fir: short and stout (F5, F6)
function youngFir() {
  const wood = new Batch(), leaf = new Batch(), dark = new Batch(), wob = FIR_WOB, lift = FIR_LIFT;
  loft(wood, [{ c: [0, 0.8, 0], r: 0.17, v: 0.4, s: 0.4 }, { c: [0, 0.3, 0], r: 0.2, v: 0.15, s: 0.95 }, { c: [0, 0, 0], r: 0.28, v: 0, s: 0.7 }], { n: 5, turn: 0.9 });
  [[0.1, 0.58], [1.5, 0.52], [3.0, 0.6], [4.5, 0.5]].forEach(([a, len]) => root(wood, [0, 0], a, 0.24, 0.3, 0.45, len));
  needles(leaf, dark, [
    [0.00, 0.00, 1.62, 0.52, 0.48, 1.25, 0.40, [-0.07, -0.02], 4, 1.2],
    [-0.05, 0.02, 2.34, 1.28, 0.28, 0.98, 0.80, [0.08, 0.05], 3, 1.38],
  ]);
  loft(leaf, [{ c: [-0.44, 3.14, 0.14], r: 0, v: 0.98, s: 1.7 }, { c: [-0.15, 2.66, 0.04], r: 0.26, tip: [0.22, -0.08], v: 0.72, s: 1.65 }, { c: [-0.06, 1.98, 0.03], r: 0.72, tip: [0.14, 0.05], wob, lift, v: 0.01, s: 1.6 }], { n: 7, turn: 0.1, reps: 2 });
  lining(dark, [-0.06, 2.28, 0.03], 0.46, 7, 0.1, [0.14, 0.05]);
  return { wood: [wood, 'bark'], leaf: [leaf, 'fir-skirt'], dark: [dark, 'leaves'], shadow: [0, 0, 1.15], height: 3.1, width: 2.5 };
}

// ---------------------------------------------------------------- the bent linden: a cloud over an elbow (L4, L5)
function bentLinden() {
  const wood = new Batch(), leaf = new Batch(), top = new Batch();
  loft(wood, [{ c: [0.42, 2.3, 0], r: 0.18, v: 1.3, s: 0.35 }, { c: [-0.24, 1.25, 0.02], r: 0.25, v: 0.7, s: 0.85 }, { c: [-0.2, 0.5, 0], r: 0.27, v: 0.25, s: 1 }, { c: [0, 0, 0], r: 0.46, wob: [1.1, 0.8, 1.15, 0.85, 1.05, 0.9], v: 0, s: 0.7 }], { n: 6, turn: 0.5 });
  loft(wood, [{ c: [-0.95, 1.95, 0.05], r: 0.1, v: 1.1, s: 0.4 }, { c: [-0.25, 1.15, 0.02], r: 0.16, v: 0.6, s: 0.8 }], { n: 4, turn: 0.3 });
  clouds(leaf, top, [
    [0.42, -0.10, 2.05, 1.36, 2.05, 8, 0.5, [-0.10, -0.04], 4, 1.04],
    [-0.98, 0.10, 1.62, 0.76, 1.15, 6, 0.1, [0.14, -0.05], 2, 0.95],
    [0.72, 0.84, 1.62, 0.78, 1.05, 6, 0.7, [-0.08, -0.12], 2, 0.98],
  ]);
  return { wood: [wood, 'bark-linden'], leaf: [leaf, 'linden-skirt'], dark: [top, 'leaves'], shadow: [0.15, 0.1, 1.6], height: 4.1, width: 3.6 };
}

// ---------------------------------------------------------------- the birch: a mop of hair on a fat trunk (B1 to B3)
function birch() {
  const wood = new Batch(), leaf = new Batch(), dark = new Batch();
  const A = [[0.12, 2.9, 0, 0.12], [-0.16, 1.5, 0, 0.21], [-0.12, 0.45, 0, 0.26], [-0.1, 0, 0, 0.48]];
  const B = [[0.98, 1.95, 0.22, 0.07], [0.62, 0.95, 0.16, 0.12], [0.16, 0, 0.06, 0.28]];
  for (const [t, turn] of [[A, 0.2], [B, 0.7]]) loft(wood, t.map(([x, y, z, r]) => ({ c: [x, y, z], r, v: y / 2, s: y < 0.1 ? 0.7 : 1 })), { n: 5, turn });
  [[0.2, 0.66], [2.4, 0.6], [4.5, 0.74]].forEach(([a, len]) => root(wood, [-0.06, 0], a, 0.34, 0.3, 0.45, len));
  // each skirt: centre x z, top y, hem y, hem radius, corners, turn, tip, repeats, light, how far the peak leans, light at the top (less where another skirt covers it)
  const S = [
    [0.06, 0.00, 3.05, 1.35, 1.26, 7, 0.2, [-0.13, -0.05], 4, 1.12, 0, 0.3],
    [1.10, 0.26, 2.55, 1.15, 0.60, 6, 0.3, [-0.2, 0.03], 2, 1.2, 0.16, 1],
    [-0.16, 0.00, 4.10, 2.12, 1.02, 7, 0.5, [0.2, 0.05], 3, 1.3, -0.42, 1],
  ];
  const wob = [1, 0.88, 1.08, 0.93, 1.05, 0.9, 1.03], lift = [0, 0.18, -0.1, 0.1, -0.08, 0.14, -0.04];
  for (const [x, z, y0, y1, r, n, turn, tip, reps, s, lean, lit] of S) {
    const my = y0 + (y1 - y0) * 0.34, sy = y0 + (y1 - y0) * 0.08;
    loft(leaf, [{ c: [x + lean, y0, z], r: 0, v: 0.98, s: s * lit }, { c: [x + lean * 0.55, sy - 0.1, z], r: r * 0.46, tip, v: 0.9, s: s * lit }, { c: [x, my, z], r: r * 0.86, tip, v: 0.66, s: s * (0.4 + 0.6 * lit) }, { c: [x, y1, z], r, tip, wob, lift, v: 0.01, s: s * 0.86 }], { n, turn, reps });
    lining(dark, [x, y0 + (y1 - y0) * 0.6, z], r * 0.84, n, turn, tip, 0.45);
  }
  return { wood: [wood, 'bark-birch'], leaf: [leaf, 'birch-skirt'], dark: [dark, 'leaves'], shadow: [0.05, 0.05, 1.25], height: 4.08, width: 3.0 };
}

const BUILD = { fir, 'young-fir': youngFir, linden, 'bent-linden': bentLinden, birch };
export function makeTree(kind, tex) {
  const t = BUILD[kind](), group = new T.Group(); let triangles = 0;
  for (const [key, extra] of [['wood', {}], ['dark', { side: T.DoubleSide }], ['leaf', { alphaTest: 0.5, side: T.DoubleSide }]]) {
    const [b, name] = t[key]; triangles += b.p.length / 9; group.add(b.mesh(tex[name], extra));
  }
  const [sx, sz, r] = t.shadow;        // the shadow on the ground falls to the bottom right, as everywhere in the game
  const sh = new T.Mesh(new T.CircleGeometry(r, 12), new T.MeshBasicMaterial({ color: 0x2E1C14, transparent: true, opacity: 0.26, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(sx, 0.012, sz); sh.name = 'shadow'; group.add(sh);
  return { group, triangles, height: t.height, width: t.width };
}
