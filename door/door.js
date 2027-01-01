// The Door: a wooden double door in a wooden frame. Low-polygon, and made to fly off its wall and open.
//
// This is the model only. How it moves when somebody goes through it is in transition.js.
//
// It is built in the same way as the traveller: every corner is placed by hand, a shape is a few large flat planes,
// and the little there is of detail (two panels on each leaf) is painted on, not modelled. Only the knobs stick out.
//
// The door has two halves:
//   the WALL part stays on the building: the dark doorway you see when the door has gone, and the threshold;
//   the BODY is the part that moves: the wooden frame, the two leaves on their hinges, and the PORTAL, a flat
//       sheet that fills the opening. transition.js shows the room on that sheet.
//
// It faces +z. The middle of the doorstep is at 0, 0, 0, and the wall is the plane z = 0. Sizes are in metres.
import * as T from '../traveller/vendor/three.module.js';

// The opening is 1.5 wide and 2.1 tall. At 32 texture pixels to the metre a leaf is 24 x 67 pixels, so the painted
// leaves lie pixel for pixel, as the texture kits do.
export const OPEN_W = 1.5, OPEN_H = 2.1;
const SIDE = 0.14, SILL = 0.05, HEAD = 0.16;           // the frame: its sides, its foot and its top
const CAP = 0.07, CAP_OUT = 0.07;                      // a board across the top of the frame, a little wider than it
const HW = OPEN_W / 2, HH = OPEN_H / 2;                // the body is built round the middle of the opening
const MID_Y = SILL + HH;                               // how high that middle is above the ground
const LEAF_T = 0.06;                                   // thick leaves: they have to read as slabs when they swing
const OUT = HW + SIDE;                                 // the outer edge of the frame
const TOP = SILL + OPEN_H + HEAD;                      // the top of the frame, without the cap
const FRAME_BACK = -0.09, FRAME_FRONT = 0.07;          // how deep the frame is, measured from the front of the leaves
const BODY_Z = 0.11;                                   // the body rests this far out: its back just clear of the wall
// How far the open leaves reach towards whoever looks at the door, measured from the middle of the body. The
// camera the door flies up to must be able to see that near (see transition.js).
export const REACH = HW + 0.1;

// Every colour is a step of a row in palette/palette.json, dark to light.
const ROW = {
  wood: ['#552C14', '#7A4520', '#A9682F', '#D39A56'],
  brass: ['#7A5215', '#A87A22', '#D9A93A', '#F8DC7A'],
};
const INK = '#2E1C14';                                  // the darkest colour of the game, a very dark brown

// What makes one door different from the next. A new door is one more entry here.
export const STYLES = {
  wood: { leaf: ROW.wood, frame: ROW.wood },
};

// ---------------------------------------------------------------- the texture: one 128 x 128 picture
const AW = 128, AH = 128;
const R = { // areas in pixels: x, y, width, height
  frontL: [1, 1, 24, 67], frontR: [27, 1, 24, 67], backL: [53, 1, 24, 67], backR: [79, 1, 24, 67],
  lit: [1, 70, 6, 6], mid: [9, 70, 6, 6], shade: [17, 70, 6, 6], dark: [25, 70, 6, 6],
  brassLit: [1, 78, 6, 6], brassMid: [9, 78, 6, 6], brassShade: [17, 78, 6, 6],
  ink: [33, 70, 6, 6], floor: [41, 70, 6, 6],
};
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const fill = (g, r, c) => px(g, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, c);   // one pixel over the edge, so nothing bleeds in

// One side of one leaf: a slab with two sunk panels. Light comes from the top left, as in the texture kits: a
// sunk panel is dark along its top and left, and lit along its bottom and right. `meet` is the side on which this
// leaf meets the other one (-1 its left edge, 1 its right edge): a dark line there keeps the two leaves apart.
function paintLeaf(g, r, c, meet) {
  const [x0, y0, w, h] = r;
  fill(g, r, c[2]);
  px(g, x0, y0, w, 1, c[3]); px(g, x0, y0 + h - 1, w, 1, c[1]);
  px(g, x0 + (meet > 0 ? w - 1 : 0), y0, 1, h, c[0]);
  const panel = (x, y, pw, ph) => {
    px(g, x0 + x, y0 + y, pw, ph, c[1]);
    px(g, x0 + x, y0 + y, pw, 1, c[0]); px(g, x0 + x, y0 + y, 1, ph, c[0]);
    px(g, x0 + x, y0 + y + ph - 1, pw, 1, c[3]); px(g, x0 + x + pw - 1, y0 + y, 1, ph, c[3]);
  };
  panel(4, 5, 16, 31); panel(4, 41, 16, 21);
}
function paint(s) {
  const canvas = document.createElement('canvas'); canvas.width = AW; canvas.height = AH;
  const g = canvas.getContext('2d');
  px(g, 0, 0, AW, AH, INK);
  paintLeaf(g, R.frontL, s.leaf, 1); paintLeaf(g, R.frontR, s.leaf, -1);
  paintLeaf(g, R.backL, s.leaf, -1); paintLeaf(g, R.backR, s.leaf, 1);        // seen from behind, left and right change places
  fill(g, R.lit, s.frame[3]); fill(g, R.mid, s.frame[2]); fill(g, R.shade, s.frame[1]); fill(g, R.dark, s.frame[0]);
  fill(g, R.brassLit, ROW.brass[3]); fill(g, R.brassMid, ROW.brass[2]); fill(g, R.brassShade, ROW.brass[1]);
  fill(g, R.ink, INK); fill(g, R.floor, '#4A3020');
  return canvas;
}

// ---------------------------------------------------------------- mesh builder
class Mesh {
  constructor() { this.pos = []; this.uv = []; this.idx = []; }
  vert(p, x, y) { this.pos.push(p[0], p[1], p[2]); this.uv.push(x / AW, 1 - y / AH); return this.pos.length / 3 - 1; }
  // One flat polygon in a single colour.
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
function buildWall(m) {
  // the dark doorway, with a strip of floor at its foot so it reads as a way in and not as a black sheet
  m.face([[-OUT, 0, 0.004], [OUT, 0, 0.004], [OUT, TOP, 0.004], [-OUT, TOP, 0.004]], R.ink);
  m.face([[-HW, 0.05, 0.006], [HW, 0.05, 0.006], [HW * 0.7, 0.45, 0.006], [-HW * 0.7, 0.45, 0.006]], R.floor);
  // the threshold: one wooden step
  m.block(-OUT - 0.08, 0, 0, OUT + 0.08, 0.05, 0.4, R.shade, null, R.shade, R.shade, R.lit, null);
}

// ---------------------------------------------------------------- the body (moves): frame and leaves
// Built round the middle of the opening, so that transition.js can steer it by that one point.
function buildFrame(m) {
  const z0 = FRAME_BACK, z1 = FRAME_FRONT;
  m.block(-OUT, -HH - SILL, z0, -HW, HH + HEAD, z1, R.mid, R.dark, R.shade, R.shade, null, R.dark);      // left side
  m.block(HW, -HH - SILL, z0, OUT, HH + HEAD, z1, R.mid, R.dark, R.shade, R.shade, null, R.dark);        // right side
  m.block(-HW, HH, z0, HW, HH + HEAD, z1, R.mid, R.dark, null, null, null, R.dark);                      // top
  m.block(-HW, -HH - SILL, z0, HW, -HH, z1, R.mid, R.dark, null, null, R.lit, null);                     // foot
  const c = OUT + CAP_OUT, y = HH + HEAD;                                                                // the cap
  m.block(-c, y, z0, c, y + CAP, z1 + 0.05, R.lit, R.dark, R.shade, R.shade, R.lit, R.dark);
}
// One leaf, built from its hinge. s = 1 is the left leaf (it reaches from its hinge towards +x), s = -1 the right
// one. z = 0 is its front.
function buildLeaf(m, s) {
  const w = HW, y0 = -HH + 0.005, y1 = HH - 0.005, zb = -LEAF_T;
  const x0 = Math.min(0, s * w), x1 = Math.max(0, s * w);
  m.painted([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], s > 0 ? R.frontL : R.frontR);
  m.painted([x1, y0, zb], [x0, y0, zb], [x0, y1, zb], [x1, y1, zb], s > 0 ? R.backL : R.backR);
  m.block(x0, y0, zb, x1, y1, 0, null, null, R.shade, R.shade, R.lit, R.dark);
  // a knob on both sides, near where the leaves meet: six corners, a waist and a low cap. Big on purpose.
  for (const side of [1, -1]) {
    const kx = s * (w - 0.11), ky = -0.06, base = side > 0 ? 0 : zb;
    const ring = (rad, z) => Array.from({ length: 6 }, (_, i) => [kx + rad * Math.cos(i * Math.PI / 3), ky + rad * Math.sin(i * Math.PI / 3), base + side * z]);
    const neck = ring(0.028, 0), rim = ring(0.058, 0.045), cap = [kx, ky, base + side * 0.075];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6, lit = i === 1 || i === 2 ? R.brassLit : i === 4 || i === 5 ? R.brassShade : R.brassMid;
      m.face([neck[i], neck[j], rim[j], rim[i]], R.brassShade); m.face([rim[i], rim[j], cap], lit);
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
  const wall = new Mesh(), frame = new Mesh(), left = new Mesh(), right = new Mesh();
  buildWall(wall); buildFrame(frame); buildLeaf(left, 1); buildLeaf(right, -1);
  const a = { material, wall: wall.geometry(), frame: frame.geometry(), left: left.geometry(), right: right.geometry(), sheet: new T.PlaneGeometry(OPEN_W, OPEN_H) };
  a.triangles = (a.wall.index.count + a.frame.index.count + a.left.index.count + a.right.index.count) / 3 + 2;
  cache.set(style, a);
  return a;
}

// makeDoor({ style }) gives:
//   group     put this on the wall: position it at the doorstep and turn it to face out of the building
//   body      the part that moves. Its resting place is `home` (a position), with no turn
//   leaves    the two hinges, left and right. setOpen(angle) turns both: 0 is shut, and 1.75 (about 100 degrees)
//             is wide open towards you
//   portal    the sheet that fills the opening. Give it any material
//   openW, openH   the size of the opening in metres        reach   see REACH above
export function makeDoor({ style = 'wood' } = {}) {
  const a = assets(style);
  const group = new T.Group();
  group.add(new T.Mesh(a.wall, a.material));
  const body = new T.Group();
  body.position.set(0, MID_Y, BODY_Z);
  body.add(new T.Mesh(a.frame, a.material));
  const left = new T.Group(), right = new T.Group();
  left.position.set(-HW, 0, 0); left.add(new T.Mesh(a.left, a.material));
  right.position.set(HW, 0, 0); right.add(new T.Mesh(a.right, a.material));
  body.add(left, right);
  const portal = new T.Mesh(a.sheet, new T.MeshBasicMaterial({ color: INK }));
  portal.position.z = -0.085;
  body.add(portal);
  group.add(body);
  return {
    group, body, leaves: [left, right], portal, style, triangles: a.triangles,
    openW: OPEN_W, openH: OPEN_H, reach: REACH, home: body.position.clone(),
    setOpen(angle) { left.rotation.y = -angle; right.rotation.y = angle; },
  };
}
