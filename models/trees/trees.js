// The trees: a fir and a young fir, a linden and a bent linden, a birch and a swept birch. FORM.md says what each must be; this file builds them.
// A tree is skirts (rings of a few planes with a painted ragged hem), a trunk and a foot.
// Metres, y up, the foot at 0. makeTree(kind, textures) gives { group, triangles, height, solid }.
// thin(true) makes it a net of pixels while someone is behind it; hides(tree, point, camera) says when.
// solid: { x, z, r } is the round patch nobody can stand on, in the tree's own metres. It is the edge of the bed of earth.
// textures: { name: THREE.Texture } for every name in TEXTURES, set up by loadTreeTextures.
import * as T from 'three';

export const TEXTURES = ['fir-skirt', 'linden-skirt', 'birch-skirt', 'bark', 'bark-birch', 'bark-linden', 'leaves', 'earth'];
export const KINDS = ['fir', 'young-fir', 'linden', 'bent-linden', 'birch', 'swept-birch'];

export function prepare(t) {            // hard pixels, repeated both ways
  t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t;
}

const V = (x, y, z) => new T.Vector3(x, y, z);

// One Batch is one texture's worth of planes: a single draw call.
class Batch {
  constructor(k = 1) { this.k = k; this.p = []; this.u = []; this.c = []; }
  tri(a, b, c) {                         // each corner: { p: Vector3, u, v, s: shade 0..1 }
    for (const k of [a, b, c]) { this.p.push(k.p.x * this.k, k.p.y * this.k, k.p.z * this.k); this.u.push(k.u, k.v); this.c.push(k.s, k.s, k.s); }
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
  const flat = (k) => ({ ...k, u: k.p.x * b.k / 4, v: k.p.z * b.k / 4 });
  for (let i = 0; i < n; i++) b.tri(flat(m), flat(row[i]), flat(row[i + 1]));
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
  const k = 0.68;
  const wood = new Batch(k), leaf = new Batch(k), dark = new Batch(k);
  loft(wood, [{ c: [0.03, 1.15, 0], r: 0.19, v: 0.58, s: 0.4 }, { c: [0, 0.4, 0], r: 0.22, v: 0.2, s: 0.95 }, { c: [0, 0, 0], r: 0.31, v: 0, s: 0.7 }], { n: 5, turn: 0.3 });
  // each skirt: centre x z, top y, hem y, top radius, hem radius, turn, tip, repeats, light
  const S = [
    [0.00, 0.00, 2.05, 0.78, 0.55, 1.46, 0.10, [0.06, -0.03], 3, 1.15],
    [0.05, 0.00, 2.95, 1.68, 0.40, 1.22, 0.55, [-0.08, 0.04], 2, 1.3],
    [0.03, 0.02, 3.70, 2.52, 0.24, 0.97, 0.95, [0.09, 0.03], 2, 1.45],
  ];
  needles(leaf, dark, S);
  const wob = FIR_WOB, lift = FIR_LIFT;
  // the cap: its tip leans over (F2)
  loft(leaf, [{ c: [0.46, 4.40, 0.10], r: 0, v: 0.98, s: 1.7 }, { c: [0.14, 4.02, 0.03], r: 0.26, tip: [-0.35, -0.08], v: 0.72, s: 1.65 }, { c: [0.04, 3.28, 0.03], r: 0.70, tip: [-0.12, 0.05], wob, lift, v: 0.01, s: 1.6 }], { n: 7, turn: 0.3, reps: 2 });
  lining(dark, [0.04, 3.55, 0.03], 0.44, 7, 0.3, [-0.1, 0.05]);
  return { wood: [wood, 'bark'], leaf: [leaf, 'fir-skirt'], dark: [dark, 'leaves'], height: 4.4 * k };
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
    const rows = [[peak, 0], [shoulder, r * 0.68], [rim, r * 1.16]].map(([k, arc]) => corners(k, n, turn, 1).map((q, i) => { const a = turn + (i / n) * Math.PI * 2; return { ...q, u: (x + Math.sin(a) * arc) * top.k / 4, v: (z - Math.cos(a) * arc) * top.k / 4 }; }));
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
  const k = 0.6;
  const wood = new Batch(k), leaf = new Batch(k), top = new Batch(k);
  loft(wood, [{ c: [0.02, 1.35, 0], r: 0.24, v: 0.68, s: 0.72 }, { c: [0, 0.45, 0], r: 0.24, v: 0.22, s: 1 }, { c: [0, 0, 0], r: 0.42, wob: [1.15, 0.85, 1.05, 0.8, 1.1, 0.9], v: 0, s: 0.7 }], { n: 6, turn: 0.2 });
  const limb = (to, r) => loft(wood, [{ c: to, r: r * 0.75, v: 1.1, s: 0.35 }, { c: [to[0] * 0.3, 1.2, to[2] * 0.3], r, v: 0.6, s: 0.75 }], { n: 4, turn: 0.5 });
  limb([-0.75, 2.0, 0.2], 0.15); limb([0.85, 2.1, 0.15], 0.14); limb([0.05, 2.5, -0.3], 0.18);
  // each cloud: centre, hem y, radius, height, corners, turn, tip, repeats, light
  const C = [
    [0.10, -0.25, 2.25, 1.42, 2.35, 8, 0.2, [0.04, -0.03], 3, 1.04],
    [-1.05, 0.28, 1.62, 1.02, 1.45, 7, 0.6, [0.10, -0.06], 2, 0.9],
    [1.12, 0.10, 1.84, 0.94, 1.35, 7, 0.1, [-0.11, -0.04], 2, 0.94],
    [0.16, 0.86, 1.66, 0.82, 1.12, 6, 0.4, [0.03, -0.12], 2, 0.98],
  ];
  clouds(leaf, top, C);
  return { wood: [wood, 'bark-linden'], leaf: [leaf, 'linden-skirt'], dark: [top, 'leaves'], height: 4.6 * k };
}

// ---------------------------------------------------------------- the young fir: short and stout (F5, F6)
function youngFir() {
  const k = 0.74;
  const wood = new Batch(k), leaf = new Batch(k), dark = new Batch(k), wob = FIR_WOB, lift = FIR_LIFT;
  loft(wood, [{ c: [0, 0.8, 0], r: 0.17, v: 0.4, s: 0.4 }, { c: [0, 0.3, 0], r: 0.2, v: 0.15, s: 0.95 }, { c: [0, 0, 0], r: 0.28, v: 0, s: 0.7 }], { n: 5, turn: 0.9 });
  needles(leaf, dark, [
    [0.00, 0.00, 1.62, 0.52, 0.48, 1.25, 0.40, [-0.07, -0.02], 3, 1.2],
    [-0.05, 0.02, 2.34, 1.28, 0.28, 0.98, 0.80, [0.08, 0.05], 2, 1.38],
  ]);
  loft(leaf, [{ c: [-0.44, 3.14, 0.14], r: 0, v: 0.98, s: 1.7 }, { c: [-0.15, 2.66, 0.04], r: 0.26, tip: [0.22, -0.08], v: 0.72, s: 1.65 }, { c: [-0.06, 1.98, 0.03], r: 0.72, tip: [0.14, 0.05], wob, lift, v: 0.01, s: 1.6 }], { n: 7, turn: 0.1, reps: 2 });
  lining(dark, [-0.06, 2.28, 0.03], 0.46, 7, 0.1, [0.14, 0.05]);
  return { wood: [wood, 'bark'], leaf: [leaf, 'fir-skirt'], dark: [dark, 'leaves'], height: 3.1 * k };
}

// ---------------------------------------------------------------- the bent linden: a cloud over an elbow (L4, L5)
function bentLinden() {
  const k = 0.62;
  const wood = new Batch(k), leaf = new Batch(k), top = new Batch(k);
  loft(wood, [{ c: [0.42, 2.3, 0], r: 0.18, v: 1.3, s: 0.35 }, { c: [-0.24, 1.25, 0.02], r: 0.25, v: 0.7, s: 0.85 }, { c: [-0.2, 0.5, 0], r: 0.27, v: 0.25, s: 1 }, { c: [0, 0, 0], r: 0.46, wob: [1.1, 0.8, 1.15, 0.85, 1.05, 0.9], v: 0, s: 0.7 }], { n: 6, turn: 0.5 });
  loft(wood, [{ c: [-0.95, 1.95, 0.05], r: 0.1, v: 1.1, s: 0.4 }, { c: [-0.25, 1.15, 0.02], r: 0.16, v: 0.6, s: 0.8 }], { n: 4, turn: 0.3 });
  clouds(leaf, top, [
    [0.42, -0.10, 2.05, 1.36, 2.05, 8, 0.5, [-0.10, -0.04], 3, 1.04],
    [-0.98, 0.10, 1.62, 0.76, 1.15, 6, 0.1, [0.14, -0.05], 2, 0.95],
    [0.72, 0.84, 1.62, 0.78, 1.05, 6, 0.7, [-0.08, -0.12], 2, 0.98],
  ]);
  return { wood: [wood, 'bark-linden'], leaf: [leaf, 'linden-skirt'], dark: [top, 'leaves'], height: 4.1 * k };
}

// the hanging skirts of a birch
function strands(leaf, dark, S) {
  const wob = [1, 0.88, 1.08, 0.93, 1.05, 0.9, 1.03], lift = [0, 0.18, -0.1, 0.1, -0.08, 0.14, -0.04];
  for (const [x, z, y0, y1, r, n, turn, tip, reps, s, lean, lit] of S) {
    const my = y0 + (y1 - y0) * 0.34, sy = y0 + (y1 - y0) * 0.08;
    loft(leaf, [{ c: [x + lean, y0, z], r: 0, v: 0.98, s: s * lit }, { c: [x + lean * 0.55, sy - 0.1, z], r: r * 0.46, tip, v: 0.9, s: s * lit }, { c: [x, my, z], r: r * 0.86, tip, v: 0.66, s: s * (0.4 + 0.6 * lit) }, { c: [x, y1, z], r, tip, wob, lift, v: 0.01, s: s * 0.86 }], { n, turn, reps });
    lining(dark, [x, y0 + (y1 - y0) * 0.6, z], r * 0.84, n, turn, tip, 0.45);
  }
}
// ---------------------------------------------------------------- the birch: a mop of hair on a fat trunk (B1 to B3)
function birch() {
  const k = 0.69;
  const wood = new Batch(k), leaf = new Batch(k), dark = new Batch(k);
  const A = [[0.12, 2.9, 0, 0.12], [-0.16, 1.5, 0, 0.21], [-0.12, 0.45, 0, 0.26], [-0.1, 0, 0, 0.48]];
  const B = [[0.98, 1.95, 0.22, 0.07], [0.62, 0.95, 0.16, 0.12], [0.16, 0, 0.06, 0.28]];
  for (const [t, turn] of [[A, 0.2], [B, 0.7]]) loft(wood, t.map(([x, y, z, r]) => ({ c: [x, y, z], r, v: y / 2, s: y < 0.1 ? 0.7 : 1 })), { n: 5, turn });
  // each skirt: centre x z, top y, hem y, hem radius, corners, turn, tip, repeats, light, how far the peak leans, light at the top (less where another skirt covers it)
  const S = [
    [0.06, 0.00, 3.05, 1.35, 1.26, 7, 0.2, [-0.13, -0.05], 3, 1.12, 0, 0.3],
    [1.10, 0.26, 2.55, 1.15, 0.60, 6, 0.3, [-0.2, 0.03], 2, 1.2, 0.16, 1],
    [-0.16, 0.00, 4.10, 2.12, 1.02, 7, 0.5, [0.2, 0.05], 2, 1.3, -0.42, 1],
  ];
  strands(leaf, dark, S);
  return { wood: [wood, 'bark-birch'], leaf: [leaf, 'birch-skirt'], dark: [dark, 'leaves'], height: 4.08 * k };
}

// ---------------------------------------------------------------- the swept birch: hair in the wind (B4, B5)
function sweptBirch() {
  const k = 0.69, wood = new Batch(k), leaf = new Batch(k), dark = new Batch(k);
  loft(wood, [[0.62, 2.7, 0, 0.13], [0.1, 1.55, 0, 0.23], [-0.24, 0.6, 0, 0.27], [-0.3, 0, 0, 0.42]].map(([x, y, z, r]) => ({ c: [x, y, z], r, v: y / 2, s: y < 0.1 ? 0.7 : 1 })), { n: 5, turn: 0.4 });
  strands(leaf, dark, [
    [0.46, 0.04, 2.80, 1.25, 1.10, 7, 0.5, [-0.24, 0.03], 3, 1.15, 0.1, 0.3],
    [0.16, 0.00, 3.66, 1.92, 1.06, 7, 0.1, [-0.3, 0.05], 2, 1.3, -0.5, 1],
  ]);
  return { wood: [wood, 'bark-birch'], leaf: [leaf, 'birch-skirt'], dark: [dark, 'leaves'], height: 3.66 * k };
}

// ---------------------------------------------------------------- the bed of earth: the border of where you can stand (G1 to G5)
const BED = 0.17, DOME = 0.16;           // how high its edge is, and how much higher it is in the middle
function bed(earth, wood, r, trunk, share) {
  // a low mound, higher at the trunk, so that it looks like earth over roots and not like a platform
  const n = 12, WOB = [0, 0.05, 0.02, 0.07, 0.01, 0.04, 0.08, 0.02, 0.06, 0, 0.05, 0.03], RISE = [0, 0.03, -0.02, 0.02, 0.04, -0.01, 0.01, -0.03, 0.03, 0, 0.02, -0.02];
  const ring = (rad, y, s, uneven) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2, d = rad * (1 - WOB[i % n] * uneven); return { p: V(Math.sin(a) * d, y + (y ? RISE[i % n] * uneven : 0), Math.cos(a) * d), u: Math.sin(a) * d / 4, v: -Math.cos(a) * d / 4, s }; });
  const inner = ring(r * 0.5, BED + DOME * 0.5, 0.5, 0), edge = ring(r * 0.93, BED, 1.0, 1), foot = ring(r, 0, 0.45, 0.5).map((q) => ({ ...q, u: q.u * 1.2, v: q.v * 1.2 })), mid = { p: V(0, BED + DOME, 0), u: 0, v: 0, s: 0.4 };
  const lip = edge.map((q) => ({ ...q, s: 0.62 }));
  for (let i = 0; i < n; i++) { earth.tri(mid, inner[i], inner[i + 1]); earth.quad(inner[i], edge[i], edge[i + 1], inner[i + 1]); earth.quad(lip[i], foot[i], foot[i + 1], lip[i + 1]); }
  // the roots run from the trunk almost to the edge, each its own length and way
  const k = wood.k, [tx, tz, tr] = trunk, light = share < 0.8 ? 0.75 : 1, at = (x, y, z, u, v, s) => ({ p: V(x / k, y / k, z / k), u, v, s });
  for (const [a, full] of [[0.35, 0.86], [1.5, 0.78], [2.75, 0.84], [3.95, 0.8], [5.2, 0.88]]) {
    const reach = full * share, up = (x, z) => BED + DOME * Math.max(0, 1 - Math.hypot(x, z) / (r * 0.93));
    const dx = Math.sin(a), dz = Math.cos(a), ex = dx * r * reach, ez = dz * r * reach, w = tr * 0.62;
    const top = at(tx + dx * tr * 0.7, up(tx, tz) + 0.26, tz + dz * tr * 0.7, 0.5, 0.3, 1), end = at(ex, up(ex, ez) - 0.01, ez, 0.5, 0, light);
    const kx = tx + (ex - tx) * 0.55, kz = tz + (ez - tz) * 0.55, knee = at(kx + dz * 0.05, up(kx, kz) + 0.1, kz - dx * 0.05, 0.5, 0.1, light);
    const lx = tx + dx * tr, lz = tz + dz * tr, l = at(lx - dz * w, up(lx, lz) - 0.03, lz + dx * w, 0.1, 0, 0.5), q = at(lx + dz * w, up(lx, lz) - 0.03, lz - dx * w, 0.9, 0, 0.5);
    wood.tri(top, l, knee); wood.tri(top, knee, q); wood.tri(knee, l, end); wood.tri(knee, end, q);
  }
}

const BUILD = { fir, 'young-fir': youngFir, linden, 'bent-linden': bentLinden, birch, 'swept-birch': sweptBirch };
const TRUNK = { fir: [0, 0.2], 'young-fir': [0, 0.2], linden: [0, 0.23], 'bent-linden': [0, 0.25], birch: [-0.1, 0.26, 0.62], 'swept-birch': [-0.3, 0.26, 0.66] };   // where the foot stands (before the size), how thick, and how far its roots reach
// thin(true) leaves out three of every four pixels of the tree, not of its bed, so whoever is behind it is seen (G6).
// Whole game pixels that are there or not there: nothing is half see-through.
function net(material, thin) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.thin = thin;
    sh.fragmentShader = 'uniform float thin;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n  if (thin > 0.5 && (mod(floor(gl_FragCoord.x), 2.0) > 0.5 || mod(floor(gl_FragCoord.y), 2.0) > 0.5)) discard;');
  };
}
// Is someone standing at `at` behind this tree, seen from the camera?
export function hides(tree, at, camera) {
  const c = tree.group.position, eye = camera.position, r = tree.solid.r * 0.95;
  for (const y of [0.5, 1.3]) {          // his knees and his face
    const dx = eye.x - at.x, dz = eye.z - at.z, l = Math.hypot(dx, dz), t = ((c.x - at.x) * dx + (c.z - at.z) * dz) / l;
    if (t > 0 && Math.hypot(at.x + dx / l * t - c.x, at.z + dz / l * t - c.z) < r && y + (eye.y - y) * (t - r * 0.5) / l < tree.height) return true;
  }
  return false;
}
export function makeTree(kind, tex) {
  const t = BUILD[kind](), group = new T.Group(), k = t.wood[0].k, parts = ['wood', 'dark', 'leaf'];
  // the crown is set in the middle of its bed, and the bed is as wide as the crown (G3)
  let x0 = 9, x1 = -9, z0 = 9, z1 = -9, r = 0; const lp = t.leaf[0].p;
  for (let i = 0; i < lp.length; i += 3) { x0 = Math.min(x0, lp[i]); x1 = Math.max(x1, lp[i]); z0 = Math.min(z0, lp[i + 2]); z1 = Math.max(z1, lp[i + 2]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const key of parts) { const p = t[key][0].p; for (let i = 0; i < p.length; i += 3) { p[i] -= cx; p[i + 1] += BED - 0.02; p[i + 2] -= cz; } }
  for (let i = 0; i < lp.length; i += 3) r = Math.max(r, Math.hypot(lp[i], lp[i + 2]));
  const earth = new Batch(); bed(earth, t.wood[0], r, [TRUNK[kind][0] * k - cx, -cz, TRUNK[kind][1]], TRUNK[kind][2] || 1);
  t.earth = [earth, 'earth']; let triangles = 0; const thin = { value: 0 };
  for (const [key, extra] of [['earth', {}], ['wood', {}], ['dark', { side: T.DoubleSide }], ['leaf', { alphaTest: 0.5, side: T.DoubleSide }]]) {
    const [b, name] = t[key]; triangles += b.p.length / 9; const m = b.mesh(tex[name], extra); m.name = key; group.add(m);
    if (key !== 'earth') net(m.material, thin);
  }
  return { group, triangles, height: t.height + BED, width: 2 * r, solid: { x: 0, z: 0, r }, thin: (on) => { thin.value = on ? 1 : 0; } };
}
