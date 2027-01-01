// The Door: one low-polygon door that can swing open, fly off its wall and let the player through.
//
// This is the model only. How it moves when somebody goes through it is in transition.js.
//
// How it is built, in the same way as the traveller: every corner is placed by hand, a shape is a few large flat
// planes, and a plane is only split where the shape really changes. The detail (panels, panes, the letter slot) is
// painted on, not modelled. Only what has to catch the eye in 3D sticks out: the knob, and the peak of the lintel.
//
// The door has two halves:
//   the WALL part stays on the building: the stone surround with its peaked lintel, the door stone, and the dark
//       doorway you see when the door has gone;
//   the BODY is the part that moves: the wooden casing, the leaf on its hinge, and the PORTAL, a flat sheet that
//       fills the opening. transition.js shows the room on that sheet.
//
// It faces +z. The middle of the doorstep is at 0, 0, 0, and the wall is the plane z = 0. Sizes are in metres.
import * as T from '../traveller/vendor/three.module.js';

// The opening is 0.94 wide and 2.08 tall. At 32 texture pixels to the metre that is 30 x 67 pixels, so the painted
// leaf lies pixel for pixel, as the texture kits do.
export const OPEN_W = 0.94, OPEN_H = 2.08;
const CASE = 0.08, SILL = 0.05, HEAD = 0.1;            // the wooden casing: its sides, its foot and its top
const HW = OPEN_W / 2, HH = OPEN_H / 2;                // the body is built round the middle of the opening
const MID_Y = SILL + HH;                               // how high that middle is above the ground
const LEAF_T = 0.06;                                   // a thick leaf: it has to read as a slab when it swings

// Every colour is a step of a row in palette/palette.json, dark to light.
const ROW = {
  wood: ['#552C14', '#7A4520', '#A9682F', '#D39A56'],
  green: ['#234F3C', '#2F6A50', '#3F8264', '#5A9C7C'],
  stone: ['#7E7970', '#9A958C', '#ADA89E', '#C0BBB2'],
  glass: ['#2A3A4A', '#34485A', '#54708A', '#8FB0C4'],
  brass: ['#7A5215', '#A87A22', '#D9A93A', '#F8DC7A'],
  boards: ['#B8945F', '#CBAA7A', '#D8BA8E', '#E3CBA4'],
};
const INK = '#2E1C14';                                  // the darkest colour of the game, a very dark brown

// What makes one door different from the next. A new door is one more entry here.
export const STYLES = {
  // the ticket office: warm wood, two panes you can nearly see through, a letter slot
  wood: { leaf: ROW.wood, casing: ROW.wood, panes: true, slot: true, kick: false },
  // the Lost & Found: heavy and painted, no glass, a brass plate at the foot where people kick it open
  green: { leaf: ROW.green, casing: ROW.green, panes: false, slot: false, kick: true },
};

// ---------------------------------------------------------------- the texture: one 64 x 128 picture
const AW = 64, AH = 128;
const R = { // areas in pixels: x, y, width, height
  front: [1, 1, 30, 67], back: [33, 1, 30, 67],
  caseLit: [1, 70, 6, 6], caseMid: [9, 70, 6, 6], caseShade: [17, 70, 6, 6], caseDark: [25, 70, 6, 6],
  stoneTop: [1, 78, 6, 6], stoneFront: [9, 78, 6, 6], stoneSide: [17, 78, 6, 6], stoneUnder: [25, 78, 6, 6],
  brassLit: [1, 86, 6, 6], brassMid: [9, 86, 6, 6], brassShade: [17, 86, 6, 6],
  ink: [33, 70, 6, 6], floor: [41, 70, 6, 6],
};
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const fill = (g, r, c) => px(g, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, c);   // one pixel over the edge, so nothing bleeds in

// One side of the leaf. Light comes from the top left, as in the texture kits: a sunk panel is dark along its top
// and left, and lit along its bottom and right.
function paintLeaf(g, r, s, outside) {
  const [x0, y0] = r, c = s.leaf;
  fill(g, r, c[2]);
  px(g, x0, y0, 30, 1, c[3]); px(g, x0, y0, 1, 67, c[3]);                      // the lit edges of the slab
  px(g, x0, y0 + 66, 30, 1, c[1]); px(g, x0 + 29, y0, 1, 67, c[1]);
  const panel = (x, y, w, h, glass) => {
    px(g, x0 + x, y0 + y, w, h, glass ? ROW.glass[0] : c[1]);
    px(g, x0 + x, y0 + y, w, 1, c[0]); px(g, x0 + x, y0 + y, 1, h, c[0]);
    px(g, x0 + x, y0 + y + h - 1, w, 1, c[3]); px(g, x0 + x + w - 1, y0 + y, 1, h, c[3]);
    if (glass) {                                                               // a glint: a stair of lighter glass
      for (let i = 0; i < 7; i++) px(g, x0 + x + 1 + i, y0 + y + h - 5 - i * 2, 2, 3, ROW.glass[1]);
      for (let i = 0; i < 4; i++) px(g, x0 + x + 4 + i, y0 + y + h - 12 - i * 2, 2, 2, ROW.glass[2]);
    }
  };
  const glass = s.panes;
  panel(4, 4, 10, 21, glass); panel(16, 4, 10, 21, glass);                     // two tall ones at the top
  panel(4, 29, 10, 17); panel(16, 29, 10, 17);                                 // two in the middle
  panel(4, 50, 22, 12);                                                        // one wide one at the foot
  if (s.slot && outside) { px(g, x0 + 11, y0 + 26, 8, 2, ROW.brass[2]); px(g, x0 + 12, y0 + 27, 6, 1, ROW.brass[0]); }
  if (s.kick && outside) { px(g, x0 + 2, y0 + 58, 26, 7, ROW.brass[1]); px(g, x0 + 2, y0 + 58, 26, 1, ROW.brass[3]); px(g, x0 + 2, y0 + 64, 26, 1, ROW.brass[0]);
    for (const x of [4, 25]) for (const y of [60, 62]) px(g, x0 + x, y0 + y, 1, 1, ROW.brass[0]); }
}
function paint(s) {
  const canvas = document.createElement('canvas'); canvas.width = AW; canvas.height = AH;
  const g = canvas.getContext('2d');
  px(g, 0, 0, AW, AH, INK);
  paintLeaf(g, R.front, s, true); paintLeaf(g, R.back, s, false);
  fill(g, R.caseLit, s.casing[3]); fill(g, R.caseMid, s.casing[2]); fill(g, R.caseShade, s.casing[1]); fill(g, R.caseDark, s.casing[0]);
  fill(g, R.stoneTop, ROW.stone[3]); fill(g, R.stoneFront, ROW.stone[2]); fill(g, R.stoneSide, ROW.stone[1]); fill(g, R.stoneUnder, ROW.stone[0]);
  fill(g, R.brassLit, ROW.brass[3]); fill(g, R.brassMid, ROW.brass[2]); fill(g, R.brassShade, ROW.brass[1]);
  fill(g, R.ink, INK); fill(g, R.floor, '#4A3020');
  return canvas;
}

// ---------------------------------------------------------------- mesh builder
class Mesh {
  constructor() { this.pos = []; this.uv = []; this.idx = []; }
  vert(p, x, y) { this.pos.push(p[0], p[1], p[2]); this.uv.push(x / AW, 1 - y / AH); return this.pos.length / 3 - 1; }
  // One flat polygon in a single colour. Corners go round anticlockwise, seen from outside.
  face(points, rect) {
    const ids = points.map((p) => this.vert(p, rect[0] + rect[2] / 2, rect[1] + rect[3] / 2));
    for (let i = 1; i < ids.length - 1; i++) this.idx.push(ids[0], ids[i], ids[i + 1]);
  }
  // A four-cornered plane with a painted area laid on it: bottom left, bottom right, top right, top left.
  painted(a, b, c, d, r) {
    const e = 0.02, i = [this.vert(a, r[0] + e, r[1] + r[3] - e), this.vert(b, r[0] + r[2] - e, r[1] + r[3] - e), this.vert(c, r[0] + r[2] - e, r[1] + e), this.vert(d, r[0] + e, r[1] + e)];
    this.idx.push(i[0], i[1], i[2], i[0], i[2], i[3]);
  }
  // A plain block, one colour area per side: front (+z), back, left (-x), right, top, bottom.
  block(x0, y0, z0, x1, y1, z1, f, bk, l, r, t, b) {
    if (f) this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], f);
    if (bk) this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], bk);
    if (l) this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], l);
    if (r) this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], r);
    if (t) this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], t);
    if (b) this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b);
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    return g;
  }
}

// ---------------------------------------------------------------- the wall part (stays on the building)
// The stone surround leans: each side is wider at the foot than at the top, and the lintel has a low peak. That
// slight lean is what gives the door its stance. Seen from the front, his left is +x.
const OUT = HW + CASE;                                  // the outer edge of the casing, where the stone begins
const TOP = SILL + OPEN_H + HEAD;                       // the top of the casing
const SZ = 0.2;                                         // how far the stone stands out from the wall
const BODY_Z = 0.11;                                    // the body rests this far out: its back just clear of the wall
function buildWall(m) {
  for (const s of [-1, 1]) {
    const foot = [s * (OUT + 0.22), 0], head = [s * (OUT + 0.16), TOP];      // the outer edge: foot and top
    const f = (pts, rect) => m.face(s > 0 ? pts : pts.slice().reverse(), rect);
    // front, outer side, and the inner side you see once the door has gone
    f([[s * OUT, 0, SZ], [foot[0], 0, SZ], [head[0], TOP, SZ], [s * OUT, TOP, SZ]], R.stoneFront);
    f([[foot[0], 0, SZ], [foot[0], 0, 0], [head[0], TOP, 0], [head[0], TOP, SZ]], R.stoneSide);
    f([[s * OUT, 0, 0], [s * OUT, 0, SZ], [s * OUT, TOP, SZ], [s * OUT, TOP, 0]], R.stoneSide);
  }
  // the lintel: a block with a peak in the middle, a little wider than the sides and further out from the wall
  const lx = OUT + 0.22, ly0 = TOP, ly1 = TOP + 0.2, peak = TOP + 0.32, lz = SZ + 0.05;
  m.face([[-lx, ly0, lz], [lx, ly0, lz], [lx, ly1, lz], [0, peak, lz], [-lx, ly1, lz]], R.stoneFront);
  m.face([[-lx, ly1, lz], [0, peak, lz], [0, peak, 0], [-lx, ly1, 0]], R.stoneTop);
  m.face([[0, peak, lz], [lx, ly1, lz], [lx, ly1, 0], [0, peak, 0]], R.stoneTop);
  m.face([[-lx, ly0, 0], [lx, ly0, 0], [lx, ly0, lz], [-lx, ly0, lz]], R.stoneUnder);
  m.face([[lx, ly0, lz], [lx, ly0, 0], [lx, ly1, 0], [lx, ly1, lz]], R.stoneSide);
  m.face([[-lx, ly0, 0], [-lx, ly0, lz], [-lx, ly1, lz], [-lx, ly1, 0]], R.stoneSide);
  // the door stone on the ground
  m.block(-OUT - 0.3, 0, 0, OUT + 0.3, 0.05, 0.55, R.stoneSide, null, R.stoneSide, R.stoneSide, R.stoneTop, null);
  // the dark doorway, with a strip of floor at its foot so it reads as a way in and not as a black sheet
  m.face([[-OUT, 0, 0.004], [OUT, 0, 0.004], [OUT, TOP, 0.004], [-OUT, TOP, 0.004]], R.ink);
  m.face([[-HW, 0.05, 0.006], [HW, 0.05, 0.006], [HW * 0.62, 0.5, 0.006], [-HW * 0.62, 0.5, 0.006]], R.floor);
}

// ---------------------------------------------------------------- the body (moves): casing and leaf
// Built round the middle of the opening, so that transition.js can steer it by that one point.
function buildCasing(m, z0, z1) {
  const c = [R.caseMid, R.caseDark, R.caseShade, R.caseShade, R.caseLit, R.caseDark];
  m.block(-OUT, -HH - SILL, z0, -HW, HH + HEAD, z1, c[0], c[1], c[2], c[2], c[4], c[5]);     // left side
  m.block(HW, -HH - SILL, z0, OUT, HH + HEAD, z1, c[0], c[1], c[2], c[2], c[4], c[5]);       // right side
  m.block(-HW, HH, z0, HW, HH + HEAD, z1, c[0], c[1], null, null, null, c[5]);                // top
  m.block(-HW, -HH - SILL, z0, HW, -HH, z1, c[0], c[1], null, null, c[4], null);              // foot
}
// The leaf, built from its hinge: x runs from the hinge to the free edge, z = 0 is its front.
function buildLeaf(m) {
  const w = OPEN_W - 0.01, y0 = -HH + 0.005, y1 = HH - 0.005, zb = -LEAF_T;
  m.painted([0, y0, 0], [w, y0, 0], [w, y1, 0], [0, y1, 0], R.front);
  m.painted([w, y0, zb], [0, y0, zb], [0, y1, zb], [w, y1, zb], R.back);
  m.block(0, y0, zb, w, y1, 0, null, null, R.caseShade, R.caseShade, R.caseLit, R.caseDark);
  // the knob, on both sides: six corners, a waist and a low cap. Big on purpose, so a thumb can find it.
  for (const side of [1, -1]) {
    const kx = w - 0.13, ky = -0.06, base = side > 0 ? 0 : zb, ring = (rad, z) => Array.from({ length: 6 }, (_, i) => [kx + rad * Math.cos(i * Math.PI / 3), ky + rad * Math.sin(i * Math.PI / 3), base + side * z]);
    const neck = ring(0.028, 0), rim = ring(0.058, 0.045), cap = [kx, ky, base + side * 0.075];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6, lit = i === 1 || i === 2 ? R.brassLit : i === 4 || i === 5 ? R.brassShade : R.brassMid;
      const a = [neck[i], neck[j], rim[j], rim[i]], b = [rim[i], rim[j], cap];
      m.face(side > 0 ? a : a.reverse(), R.brassShade); m.face(side > 0 ? b : b.reverse(), lit);
    }
  }
}

// ---------------------------------------------------------------- putting it together
const cache = new Map();
function assets(style) {
  if (cache.has(style)) return cache.get(style);
  const s = STYLES[style], map = new T.CanvasTexture(paint(s));
  map.colorSpace = T.SRGBColorSpace; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false;
  const material = new T.MeshLambertMaterial({ map, flatShading: true, side: T.DoubleSide });
  const wall = new Mesh(), casing = new Mesh(), leaf = new Mesh();
  buildWall(wall); buildCasing(casing, -0.09, 0.05); buildLeaf(leaf);
  const a = { material, wall: wall.geometry(), casing: casing.geometry(), leaf: leaf.geometry(), sheet: new T.PlaneGeometry(OPEN_W, OPEN_H) };
  cache.set(style, a);
  return a;
}

// makeDoor({ style }) gives:
//   group     put this on the wall: position it at the doorstep and turn it to face out of the building
//   body      the part that moves. Its resting place is body.home (a position) with no turn
//   leaf      the hinge. setOpen(angle) turns it: 0 is shut, 1.75 (about 100 degrees) is wide open towards you
//   portal    the sheet that fills the opening. Give it any material
//   openW, openH   the size of the opening in metres
export function makeDoor({ style = 'wood' } = {}) {
  const a = assets(style);
  const group = new T.Group();
  group.add(new T.Mesh(a.wall, a.material));
  const body = new T.Group();
  body.position.set(0, MID_Y, BODY_Z);
  body.add(new T.Mesh(a.casing, a.material));
  const leaf = new T.Group();
  leaf.position.set(-HW + 0.005, 0, 0.0);
  leaf.add(new T.Mesh(a.leaf, a.material));
  body.add(leaf);
  const portal = new T.Mesh(a.sheet, new T.MeshBasicMaterial({ color: INK }));
  portal.position.z = -0.085;
  body.add(portal);
  group.add(body);
  const triangles = (a.wall.index.count + a.casing.index.count + a.leaf.index.count) / 3 + 2;
  return { group, body, leaf, portal, style, triangles, openW: OPEN_W, openH: OPEN_H, home: body.position.clone(), setOpen(angle) { leaf.rotation.y = -angle; } };
}
