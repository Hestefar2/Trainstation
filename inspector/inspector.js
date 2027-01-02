// The Ticket Inspector: a 3D particular of his Form, for the platform. Made from draft 1 of the Form.
//
// The Form is text with numbered rules. The rule a shape is there for is named beside it (B2, H3 ...).
// This is the model only, standing. He has no skeleton yet. His head, the two wings of his moustache and his two
// arms are separate pieces, so they can be moved later, and the moustache already shows his three moods (H4).
//
// How he is built, as with the travellers: every corner is placed by hand, a plane is only split where the shape
// really turns, and nothing is round. He faces +z, his left is +x, and he is written in metres at his full height.
import * as T from '../traveller/vendor/three.module.js';
import { FORM, HEIGHT } from './form.js';

const C = FORM.colours;
const WRITTEN = 2.475;                       // the height the corners below are written for

// ---------------------------------------------------------------- the texture: one 128 x 128 picture
export const ATLAS = 128;
const R = { // areas in pixels: x, y, width, height
  vest: [0, 0, 80, 64],       // the front of the vest, unrolled from one side seam to the other
  face: [80, 0, 48, 36],      // the flat front of the head
  sleeve: [80, 36, 24, 40],   // a shirt sleeve, shoulder at the top, cuff at the bottom
  badge: [104, 36, 24, 16],   // the front plane of the cap
  back: [0, 64, 64, 40],      // the back of the vest
};
['navy', 'shirt', 'steam', 'red', 'brass', 'skin', 'rosy', 'charcoal', 'black', 'steel', 'blueGrey'].forEach((k, i) => { R[k] = [i * 8, 104, 8, 8]; });
R.skinShade = [88, 104, 8, 8]; R.steamShade = [96, 104, 8, 8]; R.navyDark = [104, 104, 8, 8];

// the vest is painted on the height from the points of the vest up to the collar
const VEST_Y0 = 0.72, VEST_Y1 = 1.82;
// the face plane is painted on a flat area that covers this part of the front view
const FACE_X = 0.28, FACE_Y0 = 1.84, FACE_Y1 = 2.23;
const facePx = (p) => [R.face[0] + ((p[0] + FACE_X) / (2 * FACE_X)) * R.face[2], R.face[1] + ((FACE_Y1 - p[1]) / (FACE_Y1 - FACE_Y0)) * R.face[3]];

// ---------------------------------------------------------------- mesh builder
class Mesh {
  constructor() { this.pos = []; this.uv = []; }
  get triangles() { return this.pos.length / 9; }
  tri(a, b, c) { for (const [p, q] of [a, b, c]) { this.pos.push(p[0], p[1], p[2]); this.uv.push(q[0] / ATLAS, 1 - q[1] / ATLAS); } }
  // One flat polygon in a single colour area (or painted straight on, with `flat`).
  face(points, rect, flat) {
    const c = [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];
    const v = points.map((p) => [p, flat ? flat(p) : c]);
    for (let i = 1; i < v.length - 1; i++) this.tri(v[0], v[i], v[i + 1]);
  }
  // Joins a row of outlines into a skin. us: where each corner sits across the texture area, 0 to 1 (a closed
  // outline comes back to its first corner at 1). vs: where each outline sits down it, or a function of the corner.
  skin({ loops, rect, us, vs, open = false }) {
    const n = loops[0].length, cols = open ? n : n + 1;
    const U = us || Array.from({ length: cols }, (_, i) => i / (cols - 1));
    const at = (li, i) => {
      const p = loops[li][i % n], v = typeof vs === 'function' ? vs(p) : vs ? vs[li] : li / (loops.length - 1);
      return [p, [rect[0] + 0.5 + (rect[2] - 1) * U[i], rect[1] + 0.5 + (rect[3] - 1) * Math.min(1, Math.max(0, v))]];
    };
    for (let li = 1; li < loops.length; li++) for (let i = 0; i < cols - 1; i++) {
      const a = at(li - 1, i), b = at(li - 1, i + 1), c = at(li, i), d = at(li, i + 1);
      this.tri(a, b, c); this.tri(b, d, c);
    }
  }
  box(cx, cy, cz, hx, hy, hz, rect) {
    const p = (sx, sy, sz) => [cx + sx * hx, cy + sy * hy, cz + sz * hz];
    for (const [a, b, c, d] of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]],
      [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]],
      [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]) this.face([p(...a), p(...b), p(...c), p(...d)], rect);
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}
const mirror = (pts) => pts.map((p) => [-p[0], p[1], p[2]]);
// a four-cornered outline around a centre: front-left, front-right, back-right, back-left
const box4 = (cx, y, cz, hx, hz) => [[cx - hx, y, cz + hz], [cx + hx, y, cz + hz], [cx + hx, y, cz - hz], [cx - hx, y, cz - hz]];

// ---------------------------------------------------------------- B2, B3: the boiler
// Seven corners round him at each height: the ridge down the middle of the front, then front, side and back on
// each side. The belly does not round off: it comes forward to the ridge, and the buttons run down it.
//   y, how far forward the ridge is, then (x, z) of the front corner, the side corner and the back corner.
const ring = (y, ridge, fx, fz, sx, sz, bx, bz) => ({ ridge: [0, y, ridge], FR: [fx, y, fz], SR: [sx, y, sz], BR: [bx, y, -bz], BL: [-bx, y, -bz], SL: [-sx, y, sz], FL: [-fx, y, fz] });
const TRUNK = [
  ring(1.81, 0.15, 0.13, 0.12, 0.19, 0.0, 0.13, 0.14),     // collar
  ring(1.72, 0.21, 0.22, 0.15, 0.297, 0.0, 0.2, 0.17),     // shoulders: narrow, 60% of the belly (B3)
  ring(1.5, 0.37, 0.3, 0.25, 0.4, 0.02, 0.27, 0.22),       // chest
  ring(1.2, 0.57, 0.36, 0.37, 0.495, 0.04, 0.32, 0.27),    // belly: the widest, at half his height (B2)
  ring(0.95, 0.51, 0.32, 0.33, 0.44, 0.03, 0.3, 0.25),     // under the belly
  ring(0.817, 0.4, 0.19, 0.37, 0.36, 0.02, 0.26, 0.21),    // hem: where the trunk ends and the legs begin
];
// C2: the front of the vest ends in two points with a notch between them
TRUNK[5].ridge[1] = 0.875; TRUNK[5].FR[1] = TRUNK[5].FL[1] = 0.735;

const LEG = 0.11;                            // how wide one leg is at the top

function buildBody(m) {
  const vestV = (p) => (VEST_Y1 - p[1]) / (VEST_Y1 - VEST_Y0);
  // the front, from side seam to side seam, is one unrolled picture: the stripes run straight up it
  m.skin({ loops: TRUNK.map((r) => [r.SL, r.FL, r.ridge, r.FR, r.SR]), rect: R.vest, us: [0, 0.229, 0.5, 0.771, 1], vs: vestV, open: true });
  // C3: the back is plain
  m.skin({ loops: TRUNK.map((r) => [r.SR, r.BR, r.BL, r.SL]), rect: R.back, us: [0, 0.26, 0.74, 1], vs: vestV, open: true });
  const top = TRUNK[0];
  m.face([top.ridge, top.FR, top.SR, top.BR, top.BL, top.SL, top.FL], R.shirt);
  // trousers: a seat up inside the vest, and B4: two thin legs with the gap between them always open
  const seat = [box4(0, 0.9, 0.03, 0.3, 0.2), box4(0, 0.69, 0, 0.175, 0.095)];
  m.skin({ loops: seat, rect: R.charcoal });
  m.face(seat[1], R.charcoal);
  for (const s of [1, -1]) {
    const x = 0.115 * s;
    m.skin({ loops: [box4(x, 0.71, 0, LEG / 2, 0.06), box4(x, 0.09, 0, 0.046, 0.05)], rect: R.charcoal });
    // a small shoe: a wedge, high at the heel and low at the toe
    const up = (z, h) => [[x - 0.058, 0, z], [x + 0.058, 0, z], [x + 0.058, h, z], [x - 0.058, h, z]];
    const shoe = [up(-0.075, 0.09), up(0.06, 0.09), up(0.24, 0.03)];
    m.skin({ loops: shoe, rect: R.black });
    m.face(shoe[0], R.black); m.face(shoe[2], R.black);
  }
}

// ---------------------------------------------------------------- B5: the big sleeves
// Wide at the elbow and gathered to a tight cuff. Because of the belly the arm hangs a little out from his side.
function buildArm(m, s) {
  const sleeve = [box4(0.315 * s, 1.715, 0, 0.078, 0.085), box4(0.57 * s, 1.36, 0.01, 0.112, 0.118), box4(0.665 * s, 1.03, 0.02, 0.05, 0.056)];
  m.skin({ loops: sleeve, rect: R.sleeve, vs: [0, 0.55, 1] });
  m.face(sleeve[0], R.shirt);
  const hand = [box4(0.667 * s, 1.03, 0.02, 0.04, 0.048), box4(0.69 * s, 0.9, 0.03, 0.045, 0.078), box4(0.695 * s, 0.8, 0.035, 0.03, 0.05)];
  m.skin({ loops: hand, rect: R.skin });
  m.face(hand[2], R.skin);
}
// C8: the ticket punch, in his right hand. Two handles that open towards the back, and a head with a slot.
function buildPunch(m) {
  const x = -0.69;
  m.box(x, 0.88, 0.16, 0.022, 0.03, 0.1, R.steel);        // upper handle and jaw
  m.box(x, 0.81, 0.12, 0.022, 0.024, 0.09, R.steel);      // lower handle
  m.box(x, 0.86, 0.285, 0.03, 0.06, 0.035, R.steel);      // the head
  m.box(x, 0.86, 0.325, 0.032, 0.014, 0.012, R.black);    // the slot the ticket goes in
}

// ---------------------------------------------------------------- H1: the hourglass head
// The head flares out downwards to a wide, heavy jaw. The cap flares out upwards. They meet at the brow.
const P = { // the named corners of his left half (+x). The right half is mirrored.
  faceTop: [0.155, 2.23, 0.17], faceJaw: [0.27, 1.94, 0.205], faceChin: [0.17, 1.84, 0.195],
  sideTop: [0.2, 2.23, 0.0], sideJaw: [0.315, 1.96, 0.02], sideChin: [0.2, 1.84, 0.0],
  backTop: [0.14, 2.23, -0.17], backJaw: [0.21, 1.98, -0.19], backChin: [0.14, 1.86, -0.13],
};
const L = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, [-p[0], p[1], p[2]]]));

function buildHead(m) {
  m.face([L.faceTop, P.faceTop, P.faceJaw, P.faceChin, L.faceChin, L.faceJaw], R.face, facePx);
  for (const [S, lit] of [[P, R.skin], [L, R.skinShade]]) {
    m.face([S.faceTop, S.faceJaw, S.sideJaw, S.sideTop], lit);            // temple and cheek, flaring out to the jaw
    m.face([S.faceJaw, S.faceChin, S.sideChin, S.sideJaw], lit);          // under the jowl
    m.face([S.sideTop, S.sideJaw, S.backJaw, S.backTop], R.steam);        // H7: white hair at the side
    m.face([S.sideJaw, S.sideChin, S.backChin, S.backJaw], R.skinShade);
  }
  m.face([L.backTop, P.backTop, P.backJaw, L.backJaw], R.steamShade);     // H7: white hair at the back
  m.face([L.backJaw, P.backJaw, P.backChin, L.backChin], R.skinShade);    // nape
  m.face([L.faceChin, P.faceChin, P.sideChin, P.backChin, L.backChin, L.sideChin], R.skinShade);   // under the chin: B3, no neck
  // H5: one large pointed nose: two planes and an underside, meeting in a point
  const bridge = [0, 2.155, 0.178], nl = [-0.068, 2.03, 0.2], nr = [0.068, 2.03, 0.2], tip = [0, 2.02, 0.39];
  m.face([bridge, nr, tip], R.rosy); m.face([bridge, nl, tip], R.rosy); m.face([nl, nr, tip], R.rosy);
  // ears: one flap each, at the narrow part
  const ear = [[0.215, 2.17, 0.0], [0.3, 2.165, -0.055], [0.295, 2.05, -0.055], [0.255, 2.055, 0.0]];
  m.face(ear, R.skin); m.face(mirror(ear), R.skin);

  // H2: the cap. A narrow red band, a crown that widens to a flat top tilted up at the front, a flat black peak.
  const six = (y, fx, fz, sx, sz, bx, bz, yf = y, yb = y) => [[-fx, yf, fz], [fx, yf, fz], [sx, y, sz], [bx, yb, -bz], [-bx, yb, -bz], [-sx, y, sz]];
  const band0 = six(2.215, 0.17, 0.187, 0.217, 0.0, 0.152, 0.187), band1 = six(2.29, 0.175, 0.192, 0.222, 0.0, 0.156, 0.192);
  const crown = six(2.44, 0.27, 0.335, 0.365, 0.02, 0.245, 0.3, WRITTEN, 2.4);
  m.skin({ loops: [band0, band1], rect: R.red });
  // the front plane of the crown carries the brass badge
  m.face([band1[0], band1[1], crown[1], crown[0]], R.badge, (p) => [R.badge[0] + ((p[0] + 0.27) / 0.54) * R.badge[2], R.badge[1] + ((WRITTEN - p[1]) / (WRITTEN - 2.29)) * R.badge[3]]);
  for (let i = 1; i < 6; i++) m.face([band1[i], band1[(i + 1) % 6], crown[(i + 1) % 6], crown[i]], i === 3 ? R.navyDark : R.navy);
  m.face(crown, R.navy);
  m.face([[-0.172, 2.222, 0.187], [0.172, 2.222, 0.187], [0.235, 2.207, 0.385], [-0.235, 2.207, 0.385]], R.black);   // the peak: one flat plane
}

// ---------------------------------------------------------------- H3: the moustache
// Two wings that start under the nose and sweep out past the sides of his jaw. Each wing is two planes folded
// along a ridge, and it turns about its root, so the tips can rise and drop (H4).
export const MOUSTACHE_ROOT = [0, 1.985, 0.215];
function buildWing(m, s) {
  const q = (x, y, z) => [x * s, y, z];
  const rootTop = q(0, 2.035, 0.22), rootRidge = q(0, 1.99, 0.262), rootLow = q(0, 1.93, 0.222);
  const midTop = q(0.225, 2.04, 0.236), midRidge = q(0.24, 1.975, 0.285), midLow = q(0.25, 1.885, 0.236), tip = q(0.47, 2.005, 0.1);
  m.face([rootTop, midTop, midRidge, rootRidge], R.steam); m.face([midTop, tip, midRidge], R.steam);
  m.face([rootRidge, midRidge, midLow, rootLow], R.steamShade); m.face([midRidge, tip, midLow], R.steamShade);
}

// ---------------------------------------------------------------- painting
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const fill = (g, r, c) => px(g, r[0], r[1], r[2], r[3], c);
function shade(hex, by) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * by))).toString(16).padStart(2, '0')).join('');
}
function paint(g) {
  for (const k of Object.keys(C)) if (R[k]) fill(g, R[k], C[k]);
  fill(g, R.skinShade, shade(C.skin, 0.88)); fill(g, R.steamShade, shade(C.steam, 0.9)); fill(g, R.navyDark, shade(C.navy, 0.8));
  const LAPEL = shade(C.navy, 1.32), DARK = shade(C.navy, 0.62);

  // C1: the front of the vest. The middle of the picture (x 40) is the ridge of the belly.
  const [vx, vy, vw, vh] = R.vest, mid = vx + 40;
  fill(g, R.vest, C.navy);
  for (let i = 3; i < 40; i += 5) { px(g, mid + i, vy, 1, vh, C.chalk); px(g, mid - i - 1, vy, 1, vh, C.chalk); }   // pinstripes, wide enough to count
  px(g, mid - 1, vy + 20, 2, vh - 20, DARK);                                       // where the two fronts meet
  for (let v = 0; v < 22; v++) {                                                   // the opening at the neck
    const w = Math.round(10 * (1 - v / 22));
    px(g, mid - w - 5, vy + v, 5, 1, LAPEL); px(g, mid + w, vy + v, 5, 1, LAPEL);  // the lapels
    px(g, mid - w - 6, vy + v, 1, 1, DARK); px(g, mid + w + 5, vy + v, 1, 1, DARK);
    if (w > 0) px(g, mid - w, vy + v, 2 * w, 1, C.shirt);                          // C4: the shirt
  }
  px(g, mid - 16, vy + 7, 6, 1, DARK); px(g, mid + 10, vy + 7, 6, 1, DARK);        // the notch in each lapel
  px(g, mid - 3, vy, 6, 3, C.red); px(g, mid - 2, vy + 3, 4, 14, C.red); px(g, mid - 1, vy + 17, 2, 3, C.red);   // C4: the short red tie
  px(g, mid - 12, vy, 6, 3, C.shirt); px(g, mid + 6, vy, 6, 3, C.shirt);           // the two points of the collar
  px(g, mid - 10, vy + 3, 3, 2, C.shirt); px(g, mid + 7, vy + 3, 3, 2, C.shirt);
  for (const v of [25, 32, 39, 46]) px(g, mid - 1, vy + v, 2, 2, C.brass);         // buttons down the ridge
  for (const s of [1, -1]) {                                                       // two flap pockets at the waist
    const x0 = s > 0 ? mid + 11 : mid - 27;
    px(g, x0, vy + 43, 16, 4, LAPEL); px(g, x0, vy + 47, 16, 1, DARK); px(g, x0, vy + 42, 16, 1, DARK);
  }
  px(g, mid + 12, vy + 25, 9, 1, DARK);                                            // the chest pocket
  for (let i = 0; i <= 12; i++) {                                                  // C6: the watch chain, from a button to his pocket
    const t = i / 12, x = mid + 1 + t * 13, y = 33 + t * 9 + Math.sin(t * Math.PI) * 4;
    px(g, x, vy + y, 1, 1, C.brass);
  }

  // C3: the plain back, with the strap and its buckle
  const [bx, by, bw] = R.back;
  fill(g, R.back, C.blueGrey);
  px(g, bx + bw / 2, by, 1, 40, shade(C.blueGrey, 0.8));
  px(g, bx + 12, by + 26, bw - 24, 2, shade(C.blueGrey, 0.66));
  px(g, bx + bw / 2 - 2, by + 25, 5, 4, C.brass);

  // B5 and C5: the sleeve, with one red garter round the upper arm
  const [sx, sy, sw, sh] = R.sleeve;
  fill(g, R.sleeve, C.shirt);
  px(g, sx, sy + 9, sw, 3, C.red);
  px(g, sx, sy + sh - 4, sw, 4, shade(C.shirt, 0.9));

  // H2: the badge on the front of the cap
  const [cx, cy, cw] = R.badge, cm = cx + cw / 2;
  fill(g, R.badge, C.navy);
  px(g, cm - 2, cy + 5, 4, 1, C.brass); px(g, cm - 3, cy + 6, 6, 4, C.brass); px(g, cm - 2, cy + 10, 4, 1, C.brass); px(g, cm - 1, cy + 11, 2, 1, C.brass);
  px(g, cm - 1, cy + 7, 2, 2, shade(C.brass, 0.7));

  // H6: the face. Two small dark eyes close together, under two thick white brows that touch the peak. H4: no mouth.
  const [fx, fy, fw] = R.face, fm = fx + fw / 2;
  fill(g, R.face, C.skin);
  px(g, fx, fy, fw, 2, shade(C.skin, 0.86));                                        // the shade of the peak
  for (const s of [1, -1]) {
    const at = (d, w) => (s > 0 ? fm + d : fm - d - w);
    px(g, at(3, 11), fy + 2, 11, 4, C.steam); px(g, at(5, 10), fy + 6, 10, 1, C.steam);   // brow
    px(g, at(4, 3), fy + 8, 3, 3, C.black);                                           // eye
    px(g, at(12, 5), fy + 15, 5, 2, shade(C.rosy, 1.08));                             // a warm cheek
  }
}

// ---------------------------------------------------------------- putting him together
let shared = null;
function assets() {
  if (shared) return shared;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS;
  const g = canvas.getContext('2d');
  px(g, 0, 0, ATLAS, ATLAS, '#1f1613');
  paint(g);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  const material = new T.MeshLambertMaterial({ map, flatShading: true, side: T.DoubleSide });
  const part = (build) => { const m = new Mesh(); build(m); return m.geometry(); };
  shared = {
    canvas, material,
    body: part(buildBody), head: part(buildHead),
    armL: part((m) => buildArm(m, 1)), armR: part((m) => { buildArm(m, -1); buildPunch(m); }),
    wingL: part((m) => buildWing(m, 1)), wingR: part((m) => buildWing(m, -1)),
  };
  return shared;
}

export function makeInspector() {
  const a = assets();
  const group = new T.Group(), figure = new T.Group();
  figure.scale.setScalar(HEIGHT / WRITTEN);
  group.add(figure);
  const parts = {};
  const add = (name, parent = figure) => { const o = new T.Mesh(a[name], a.material); parent.add(o); parts[name] = o; return o; };
  add('body'); add('armL'); add('armR');
  const head = add('head');
  // each wing turns about the root of the moustache, under the nose
  const wings = [['wingL', 1], ['wingR', -1]].map(([name, side]) => {
    const pivot = new T.Group(); pivot.position.set(...MOUSTACHE_ROOT); head.add(pivot);
    const o = add(name, pivot); o.position.set(-MOUSTACHE_ROOT[0], -MOUSTACHE_ROOT[1], -MOUSTACHE_ROOT[2]);
    return { pivot, side };
  });
  const self = {
    group, parts, canvas: a.canvas, material: a.material, draft: FORM.draft, mood: 'neutral',
    triangles: Object.values(parts).reduce((n, o) => n + o.geometry.attributes.position.count / 3, 0),
    // H4: the tips rise when he is pleased, lie level when he is neutral, and drop when he is stern
    setMood(name) { self.mood = name; for (const w of wings) w.pivot.rotation.z = FORM.moods[name] * w.side; },
  };
  return self;
}

// ---------------------------------------------------------------- holding him against the Form
// The numbers of this particular, in the same terms as the numbers of the Form (form.js), so the two can be compared.
export function measure() {
  const a = assets();
  let top = 0;
  for (const k of ['body', 'head', 'armL', 'armR', 'wingL', 'wingR']) { const p = a[k].attributes.position; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i)); }
  const brow = P.faceTop[1], collar = TRUNK[0].ridge[1], hem = TRUNK[5].SR[1], belly = 2 * TRUNK[3].SR[0];
  return {
    tall: (top * HEIGHT / WRITTEN) / FORM.traveller,
    shares: { cap: (top - brow) / top, head: (brow - collar) / top, trunk: (collar - hem) / top, legs: hem / top },
    belly: belly / top, bellyAt: TRUNK[3].SR[1] / top, shoulders: (2 * TRUNK[1].SR[0]) / belly, leg: LEG / belly,
    moustachePastJaw: 0.47 - P.sideJaw[0],
  };
}
