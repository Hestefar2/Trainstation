// The Ticket Inspector: a 3D particular of his Form, for the platform. Made from draft 14 of the Form.
//
// The Form is text with numbered rules. The rule a shape is there for is named beside it (B2, H3 ...).
// This is the model only, standing in the pose the Form gives him. He has no skeleton yet. The pieces that move
// (N4) are separate: his head, his two brows, the blade of his tie, the loose end of the roll, his two arms and
// his two legs. He has the travellers' ten moods (H6).
//
// HOW THE PLANES ARE USED. The first try was stacked level outlines: every edge level or upright, every limb a
// box. This one is built the way a drawing is: from tipped outlines and from shapes that
// flare and end in points.
//   - No outline is level. Every outline round his trunk is tipped, so an edge runs at a slant.
//   - Limbs are diamonds in cross-section, not boxes, and they taper and flare: a sleeve widens to the cuff.
//   - What sticks out of his outline is a shard: one or two planes that end in a point (brows, whiskers, hair,
//     the collar, the tails of the vest, the peak of the cap, the toes).
//   - He is not the same on both sides: his head is tilted, each arm does its own thing, and the roll hangs at one hip.
//   - Roundness is painted, not built: the shading of a fold or of the chest is in the texture.
// He faces +z, his left is +x, and he is written in metres.
import * as T from '../traveller/vendor/three.module.js';
import { FORM, HEIGHT } from './form.js';

const C = FORM.colours;

// ---------------------------------------------------------------- the texture: one 128 x 128 picture
export const ATLAS = 128;
const R = { // areas in pixels: x, y, width, height
  vest: [0, 0, 80, 64],       // the front of the vest, unrolled from one side seam to the other
  face: [80, 0, 48, 44],      // the flat front of the head
  sleeve: [80, 44, 24, 40],   // a shirt sleeve, shoulder at the top, cuff at the bottom
  badge: [104, 44, 24, 16],   // the front plane of the cap
  back: [0, 64, 64, 40],      // the back of the vest
  leg: [104, 60, 24, 24],     // a trouser leg, hip at the top
  ticket: [80, 84, 24, 10],   // one ticket to the east, stub on the left
  rim: [80, 96, 24, 6],       // the edge of the ticket roll: tickets wound round it
  rollSide: [106, 84, 20, 20],// the round side of the roll: wound paper round a dark core
};
['navy', 'shirt', 'steam', 'red', 'brass', 'skin', 'rosy', 'charcoal', 'black', 'steel', 'blueGrey'].forEach((k, i) => { R[k] = [i * 8, 104, 8, 8]; });
R.skinShade = [88, 104, 8, 8]; R.steamShade = [96, 104, 8, 8]; R.navyDark = [104, 104, 8, 8]; R.shirtShade = [112, 104, 8, 8]; R.redDark = [120, 104, 8, 8]; R.steelDark = [64, 112, 8, 8]; R.horn = [72, 112, 8, 8]; R.brassDark = [96, 112, 8, 8]; R.card = [80, 112, 8, 8]; R.cardShade = [88, 112, 8, 8];

// ---------------------------------------------------------------- small vector helpers
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mirror = (pts) => pts.map((p) => [-p[0], p[1], p[2]]);

// ---------------------------------------------------------------- mesh builder
class Mesh {
  constructor() { this.pos = []; this.uv = []; }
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
  // A limb: a skin along a bent line. Each station is a diamond across the line: a wide and b deep. The diamond
  // is what makes a limb read as a folded shape and not as a box. `tip` closes the end in a point.
  limb(stations, rect, { vs, ref = [0, 0, 1], tip, cap = false, span } = {}) {
    const loops = stations.map((s, i) => {
      const t = unit(sub(stations[Math.min(i + 1, stations.length - 1)].c, stations[Math.max(i - 1, 0)].c));
      const u = unit(cross(t, ref)), w = unit(cross(t, u));
      return [add(s.c, mul(u, s.a)), add(s.c, mul(w, s.b)), add(s.c, mul(u, -s.a)), add(s.c, mul(w, -s.b))];
    });
    // `span`: only the stretch between two stations, so a limb can be cut at a joint and still meet itself there
    const [i0, i1] = span || [0, loops.length - 1], toEnd = i1 === loops.length - 1;
    this.skin({ loops: loops.slice(i0, i1 + 1), rect, vs: Array.isArray(vs) ? vs.slice(i0, i1 + 1) : vs });
    const last = loops[loops.length - 1], end = vs ? () => [rect[0] + rect[2] / 2, rect[1] + rect[3] - 1] : undefined;
    if (toEnd && tip) for (let i = 0; i < 4; i++) this.face([last[i], last[(i + 1) % 4], tip], rect, end);
    else if (toEnd && cap) this.face(last, rect, end);
    return loops;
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

// ---------------------------------------------------------------- B2, B3: the trunk
// B2: he stands like a proud captain. He was first written along a line that leaned forward: hips back, chest
// forward, head furthest forward. The Form now stands him the other way: chest out and lifted, shoulders back,
// a hollow back, head back over his heels. So every point above his hips is moved back by an amount that goes
// with its height. STAND lists [height, how far back]; between two heights it is a straight line.
const STAND = [[0.82, 0], [0.98, 0.01], [1.3, 0.06], [1.5, 0.15], [1.64, 0.22], [2.0, 0.33]];
const back = (y) => {
  if (y <= STAND[0][0]) return 0;
  for (let i = 1; i < STAND.length; i++) if (y <= STAND[i][0]) { const [y0, b0] = STAND[i - 1], [y1, b1] = STAND[i]; return b0 + (b1 - b0) * (y - y0) / (y1 - y0); }
  return STAND[STAND.length - 1][1];
};
export const stand = (p) => [p[0], p[1], p[2] - back(p[1])];
// P1: each outline round him is tipped: the front of it is lower than the back.
// Eight corners round him: side, front and front-centre, and the same behind.
//   y: the height at the sides.  z: how far forward the outline is.  tip: how much lower the front is than the back.
function ring(y, z, tip, sx, fx, fz, cz, bx, bz, bcz) {
  const f = y - tip, b = y + tip;
  return { SL: [-sx, y, z], FL: [-fx, f, z + fz], FC: [0, f - tip * 0.4, z + cz], FR: [fx, f, z + fz], SR: [sx, y, z], BR: [bx, b, z - bz], BC: [0, b + tip * 0.4, z - bcz], BL: [-bx, b, z - bz] };
}
const TRUNK = [
  ring(1.64, 0.18, 0.02, 0.13, 0.09, 0.09, 0.12, 0.09, 0.09, 0.11),        // collar
  ring(1.5, 0.14, 0.05, 0.29, 0.18, 0.13, 0.16, 0.18, 0.12, 0.14),         // B3: sloping shoulders, no wider than his head
  ring(1.3, 0.09, 0.05, 0.25, 0.17, 0.17, 0.21, 0.16, 0.13, 0.15),         // chest
  ring(0.98, 0.0, 0.04, 0.165, 0.11, 0.125, 0.15, 0.105, 0.105, 0.12),     // B3: a very small waist
  ring(0.8, -0.03, 0.03, 0.23, 0.15, 0.15, 0.16, 0.15, 0.13, 0.14),        // the vest flares out again over the hips
  ring(0.7, -0.04, 0.0, 0.28, 0.17, 0.21, 0.15, 0.17, 0.15, 0.13),         // hem
];
// C2: the vest ends in two long tails in front, with a deep notch between them, and is cut short behind
Object.assign(TRUNK[5], { FL: [-0.18, 0.47, 0.22], FR: [0.18, 0.47, 0.22], FC: [0, 0.82, 0.13], BC: [0, 0.8, -0.16] });
TRUNK[5].BL[1] = TRUNK[5].BR[1] = 0.73;
const VEST_Y0 = 0.46, VEST_Y1 = 1.64;
const vestV = (p) => (VEST_Y1 - p[1]) / (VEST_Y1 - VEST_Y0);

// N4: the trunk is cut at the waist, so everything above his belt can turn on it
export const WAIST = [0, 0.98, 0];
function buildChest(m) {
  const up = TRUNK.slice(0, 4);
  // the front, from side seam to side seam, is one unrolled picture: the stripes follow his shape
  m.skin({ loops: up.map((r) => [r.SL, r.FL, r.FC, r.FR, r.SR]), rect: R.vest, us: [0, 0.25, 0.5, 0.75, 1], vs: vestV, open: true });
  // C3: the back is plain
  m.skin({ loops: up.map((r) => [r.SR, r.BR, r.BC, r.BL, r.SL]), rect: R.back, us: [0, 0.27, 0.5, 0.73, 1], vs: vestV, open: true });
  const top = TRUNK[0];
  m.face([top.FC, top.FR, top.SR, top.BR, top.BC, top.BL, top.SL, top.FL], R.shirt);
  // C4: the wing collar: two points of shirt that stand up either side of his chin
  for (const s of [1, -1]) {
    m.face([[0.035 * s, 1.61, 0.305], [0.145 * s, 1.63, 0.24], [0.18 * s, 1.83, 0.32]], R.shirt);
    m.face([[0.145 * s, 1.63, 0.24], [0.145 * s, 1.65, 0.12], [0.18 * s, 1.83, 0.32]], R.shirtShade);
  }
}
function buildHips(m) {
  const low = TRUNK.slice(3);
  m.skin({ loops: low.map((r) => [r.SL, r.FL, r.FC, r.FR, r.SR]), rect: R.vest, us: [0, 0.25, 0.5, 0.75, 1], vs: vestV, open: true });
  m.skin({ loops: low.map((r) => [r.SR, r.BR, r.BC, r.BL, r.SL]), rect: R.back, us: [0, 0.27, 0.5, 0.73, 1], vs: vestV, open: true });
  // the seat of his trousers, up inside the vest
  const seat = [[[-0.14, 0.88, 0.09], [0.14, 0.88, 0.09], [0.14, 0.9, -0.12], [-0.14, 0.9, -0.12]], [[-0.18, 0.56, 0.09], [0.18, 0.56, 0.09], [0.18, 0.6, -0.13], [-0.18, 0.6, -0.13]]];
  m.skin({ loops: seat, rect: R.charcoal });
  m.face(seat[1], R.charcoal);
}
// B4: short legs that stand apart and widen down to the shoe, feet turned out.
// N4: each leg is three pieces, and turns at the hip, the knee and the ankle.
export const HIP = [0.095, 0.62, -0.02], KNEE = [0.125, 0.38, -0.01], ANKLE = [0.16, 0.1, 0.0];
function buildLeg(m, s, which) {
  const out = [Math.sin(0.42) * s, 0, Math.cos(0.42)];                      // the way this foot points
  const at = (p) => [p[0] * s, p[1], p[2]];
  const line = [{ c: at(HIP), a: 0.085, b: 0.1 }, { c: at(KNEE), a: 0.048, b: 0.058 }, { c: at(ANKLE), a: 0.085, b: 0.095 }];
  if (which === 'thigh') m.limb(line, R.leg, { vs: [0, 0.5, 1], ref: out, span: [0, 1] });
  if (which === 'shin') m.limb(line, R.leg, { vs: [0, 0.5, 1], ref: out, span: [1, 2], cap: true });
  if (which === 'foot') {
    // the shoe: long, with the toe coming up to a point
    const heel = [0.16 * s, 0.0, 0.0], side = unit(cross([0, 1, 0], out));
    const on = (along, across, up) => add(add(add(heel, mul(out, along)), mul(side, across)), [0, up, 0]);
    const toe = on(0.41, 0, 0.09);
    const foot = [on(-0.09, -0.06, 0), on(-0.09, 0.06, 0), on(0.2, 0.072, 0), on(0.2, -0.072, 0)], topLine = [on(-0.1, 0, 0.13), on(0.16, 0, 0.12)];
    m.face([foot[0], foot[1], topLine[0]], R.black);
    m.face([foot[1], foot[2], topLine[1], topLine[0]], R.black); m.face([foot[3], foot[0], topLine[0], topLine[1]], R.black);
    m.face([foot[2], toe, topLine[1]], R.black); m.face([foot[3], topLine[1], toe], R.black);
    m.face([foot[0], foot[1], foot[2], toe, foot[3]], R.black);
  }
}

// ---------------------------------------------------------------- B5: the sleeves
// A sleeve starts narrow at the shoulder and widens all the way down to the wrist, where it is caught in a tight
// cuff. The hand is a mitten that ends in a point. Each arm has its own job.
// N4: each arm is three pieces, and turns at the shoulder, the elbow and the wrist.
function buildArm(m, [shoulder, elbow, wrist, fingers, ref], which) {
  const to = unit(sub(fingers, wrist));
  const line = [{ c: shoulder, a: 0.052, b: 0.058 }, { c: elbow, a: 0.068, b: 0.072 }, { c: add(wrist, mul(to, -0.08)), a: 0.095, b: 0.1 }, { c: wrist, a: 0.044, b: 0.047 }];
  if (which === 'upper') m.limb(line, R.sleeve, { vs: [0, 0.45, 0.88, 1], ref, span: [0, 1] });
  if (which === 'fore') m.limb(line, R.sleeve, { vs: [0, 0.45, 0.88, 1], ref, span: [1, 3] });
  if (which === 'hand') m.limb([{ c: wrist, a: 0.038, b: 0.034 }, { c: add(wrist, mul(to, 0.09)), a: 0.066, b: 0.04 }], R.skin, { ref, tip: fingers });
}
// A3: the hand that does the work holds the ticket punch up in front of him
const WRIST_R = [-0.43, 1.1, 0.33], FINGERS_R = [-0.4, 1.2, 0.47];
export const ARM_R = [[-0.29, 1.47, 0.13], [-0.54, 1.08, 0.06], WRIST_R, FINGERS_R, [0, 1, 0]];
// the other hand rests on his hip, just over the holder of the ticket roll, so the elbow stands out
export const ARM_L = [[0.29, 1.47, 0.13], [0.57, 1.1, -0.08], [0.28, 0.96, 0.04], [0.18, 0.87, 0.13], [0, 0, 1]];

// N7: the ticket he has torn off. One ticket to the east in the hand from his hip, held by its end so it lies on
// from his fingers like more of his hand. It is hidden until setTicket(true) shows it.
function buildHeldTicket(m) {
  const [, , wrist, fingers, ref] = ARM_L, to = unit(sub(fingers, wrist)), wide = unit(cross(to, ref));
  const a = add(fingers, mul(to, -0.03)), b = add(fingers, mul(to, 0.23)), across = mul(wide, 0.055);
  const [x, y, w, h] = R.ticket;
  const p = [[add(a, across), [x, y]], [add(b, across), [x + w, y]], [sub(b, across), [x + w, y + h]], [sub(a, across), [x, y + h]]];
  m.tri(p[0], p[1], p[2]); m.tri(p[0], p[2], p[3]);
}

// ---------------------------------------------------------------- the ticket punch (its own Form: rules T1 to T8)
// A conductor's punch, after the reference pictures. It is cut from flat steel, so it is written flat, as
// (along, up) from the rivet, and every part of it lies in one plane (T6).
//   T2: a long straight head of two jaws with one long slot between them, open at the front, ends cut at a slant.
//   T3: two handles that curve apart like a wishbone, each end turning back in.
//   T4: a spring of bent wire between the handles, which loops round into a ring.
//   T5: nickel steel and one rivet. The spring and the rivet are a darker steel.
//   T7: he holds it by the handles, head up, flat side to the viewer.
const PUNCH = (() => {
  const grip = add(WRIST_R, mul(unit(sub(FINGERS_R, WRIST_R)), 0.12));
  const F = unit([-0.2, 1, 0.1]), U = unit(cross([0.25, 0, 1], F)), S = cross(F, U), K = 1.15;   // T1: as long as his forearm
  const at = (lift) => ([f, u]) => add(add(add(grip, mul(F, (f + 0.25) * K)), mul(U, u * K)), mul(S, lift));
  return { plate: at(0), over: at(0.012), rivet: at(0)([-0.008, 0]), axis: S };
})();
function buildPunch(m, which) {
  const { plate, over } = PUNCH;
  const strip = (line, rect, put) => {   // a band of steel that follows a line: [along, up, half width]
    const side = (i, k) => { const a = line[Math.max(i - 1, 0)], b = line[Math.min(i + 1, line.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [line[i][0] - k * line[i][2] * (b[1] - a[1]) / l, line[i][1] + k * line[i][2] * (b[0] - a[0]) / l]; };
    for (let i = 0; i + 1 < line.length; i++) m.face([side(i, 1), side(i + 1, 1), side(i + 1, -1), side(i, -1)].map(put), rect);
  };
  const handle = (s) => strip([[-0.03, 0.022 * s, 0.02], [-0.11, 0.085 * s, 0.018], [-0.2, 0.115 * s, 0.016], [-0.285, 0.1 * s, 0.013], [-0.32, 0.06 * s, 0.009]], s > 0 ? R.steel : R.steelDark, plate);   // T3: the handles
  if (which === 'handle') { handle(1); return; }   // N4: the upper handle is its own piece and turns about the rivet, so the punch can close
  m.face([[-0.05, 0.034], [0.03, 0.05], [0.03, -0.05], [-0.05, -0.034]].map(plate), R.steel);                   // where the two halves cross
  m.face([[0.03, 0.05], [0.31, 0.05], [0.345, 0.011], [0.03, 0.011]].map(plate), R.steel);                      // T2: the upper jaw
  m.face([[0.03, -0.011], [0.345, -0.011], [0.31, -0.05], [0.03, -0.05]].map(plate), R.steelDark);              //     the lower jaw, and the slot between them
  handle(-1);
  const ring = [-0.165, 0], hex = (r) => [0, 1, 2, 3, 4, 5].map((i) => [ring[0] + r * Math.cos(i * Math.PI / 3), ring[1] + r * Math.sin(i * Math.PI / 3)]);
  const outer = hex(0.04), inner = hex(0.021);
  for (let i = 0; i < 6; i++) m.face([outer[i], outer[(i + 1) % 6], inner[(i + 1) % 6], inner[i]].map(over), R.steelDark);   // T4: the ring of the spring
  for (const s of [1, -1]) strip([[-0.15, 0.036 * s, 0.007], [-0.1, 0.078 * s, 0.007]], R.steelDark, over);                   //     and its two ends on the handles
  m.face([[0.012, 0], [-0.008, 0.02], [-0.028, 0], [-0.008, -0.02]].map(over), R.steelDark);                    // T5: the rivet
}

// ---------------------------------------------------------------- the ticket roll and its holder (rules K1 to K8)
// K1: at his left hip, under the hand that rests there, out past the side of his body.
// K6: the axle runs from front to back, so the tickets wound on the roll face out from his hip and the loose ones hang straight off it.
// K7: an eight-sided drum, flat painted tickets, and a holder of a few thin steel strips.
const ROLL = { c: [0.415, 0.665, 0.05], r: 0.125, half: 0.055 };   // K1: close under his belt
const ROLL_A = unit([0.12, 0, -1]), ROLL_H = unit(cross(ROLL_A, [0, 1, 0]));   // its axle, along his hip, and the line that points out from his hip across its round side
const rollAt = (r, deg, side) => add(add(add(ROLL.c, mul(ROLL_H, r * Math.cos(deg * Math.PI / 180))), [0, r * Math.sin(deg * Math.PI / 180), 0]), mul(ROLL_A, side));
export const STRIP_ROOT = rollAt(ROLL.r, 0, 0);                                  // K5: where the loose end leaves the roll
function buildRoll(m) {                                                          // N4: the drum is its own piece and turns on its axle
  const angles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => i * 45 + 22.5), mid = [R.rollSide[0] + 10, R.rollSide[1] + 10];
  const capPx = (deg) => [mid[0] + 9.5 * Math.cos(deg * Math.PI / 180), mid[1] - 9.5 * Math.sin(deg * Math.PI / 180)];
  for (const side of [ROLL.half, -ROLL.half]) {                                  // K3: the two round sides
    const centre = [add(ROLL.c, mul(ROLL_A, side)), mid];
    angles.forEach((a, i) => { const b = angles[(i + 1) % 8] + (i === 7 ? 360 : 0); m.tri(centre, [rollAt(ROLL.r, a, side), capPx(a)], [rollAt(ROLL.r, b, side), capPx(b)]); });
  }
  angles.forEach((a, i) => {                                                     // K4: the edge, with the tickets wound round it
    const b = a + 45, u0 = R.rim[0] + (i % 2) * 12, u1 = u0 + 12, v0 = R.rim[1] + 0.5, v1 = R.rim[1] + R.rim[3] - 0.5;
    const p = [[rollAt(ROLL.r, a, ROLL.half), [u0, v0]], [rollAt(ROLL.r, b, ROLL.half), [u1, v0]], [rollAt(ROLL.r, b, -ROLL.half), [u1, v1]], [rollAt(ROLL.r, a, -ROLL.half), [u0, v1]]];
    m.tri(p[0], p[1], p[2]); m.tri(p[0], p[2], p[3]);
  });
}
// K2: the holder, bent from steel wire: a clip at his waist, a bar, and an arm down each side of the roll to its axle
function buildHolder(m) {
  const top = [0.31, 0.81, 0.04], out = ROLL.half + 0.014;
  for (const side of [out, -out]) {
    const t = add(top, mul(ROLL_A, side)), e = add(add(ROLL.c, mul(ROLL_A, side)), [0, -0.012, 0]);
    m.limb([{ c: t, a: 0.011, b: 0.011 }, { c: e, a: 0.011, b: 0.011 }], side > 0 ? R.steel : R.steelDark, { ref: ROLL_A });   // wire: a thin diamond, so it never turns edge-on
  }
  const a = add(top, mul(ROLL_A, out)), b = add(top, mul(ROLL_A, -out));
  m.face([add(a, [0, 0.025, 0]), add(b, [0, 0.025, 0]), b, a], R.steel);                     // the bar
  m.face([[0.2, 0.86, 0.02], [0.22, 0.78, 0.04], add(top, [0, -0.01, 0.01]), add(top, [0, 0.03, 0])], R.steelDark);   // the clip over his waist
}
// K5: the loose end. Two tickets: the first hangs down and leans outward, the last kicks outward.
// K8, N4: each ticket is its own piece. The first turns where it leaves the roll, the last where it joins the first.
export const STRIP_ENDS = [STRIP_ROOT, add(add(STRIP_ROOT, add([0, -0.26, 0], mul(ROLL_H, 0.06))), mul(ROLL_A, -0.02)), add(add(STRIP_ROOT, add([0, -0.43, 0], mul(ROLL_H, 0.21))), mul(ROLL_A, -0.06))];
function buildStrip(m, i) {
  const ends = STRIP_ENDS, across = mul(ROLL_A, ROLL.half);   // K6: no twist, they face the same way as the tickets on the roll
  const [x, y, w, h] = R.ticket;
  const p = [[add(ends[i], across), [x, y]], [add(ends[i + 1], across), [x + w, y]], [sub(ends[i + 1], across), [x + w, y + h]], [sub(ends[i], across), [x, y + h]]];
  m.tri(p[0], p[1], p[2]); m.tri(p[0], p[2], p[3]);
}

// ---------------------------------------------------------------- C9: the tie
// The one loose thing on him, and it is modelled, not painted. A knot at the collar, then a blade of two planes
// folded along the middle. It hangs a short way down his chest and then kicks out forward and to one side,
// ending in a point, as if a train had just gone by.
// It will be animated (C9), so the knot and the blade are two pieces: the blade turns about TIE_ROOT, under the knot.
export const TIE_ROOT = [0, 1.535, 0.335], TIE_BEND = [0.005, 1.4, 0.39];
const TIE_A = [-0.022, 1.535, 0.335], TIE_B = [0.022, 1.535, 0.335];
function buildTie(m) {
  const top = [0, 1.635, 0.315], kl = [-0.05, 1.585, 0.325], kr = [0.05, 1.585, 0.325], nose = [0, 1.585, 0.375];
  m.face([top, kl, nose], R.red); m.face([top, nose, kr], R.redDark); m.face([kl, TIE_A, TIE_B, kr, nose], R.redDark);   // the knot
}
function buildTieBlade(m, which) {                                           // N4: the blade is two pieces and bends at TIE_BEND
  const A = TIE_A, B = TIE_B;
  const L1 = [-0.05, 1.4, 0.35], R1 = [0.055, 1.41, 0.35], fold1 = TIE_BEND;
  const L2 = [0.09, 1.25, 0.47], R2 = [0.2, 1.31, 0.5], fold2 = [0.15, 1.265, 0.535], tip = [0.31, 1.16, 0.64];
  if (which === 'top') { m.face([A, L1, fold1], R.red); m.face([A, fold1, B], R.red); m.face([B, fold1, R1], R.redDark); return; }
  m.face([L1, L2, fold2, fold1], R.red); m.face([fold1, fold2, R2, R1], R.redDark);
  m.face([L2, tip, fold2], R.red); m.face([fold2, tip, R2], R.redDark);
}

// ---------------------------------------------------------------- H1: the head
// Written around the point where it sits on the collar, so it can be tilted as one piece.
// Wide across the glasses, and narrowing to a small pointed chin.
export const NECK = [0, 1.6, 0.21];
const FACE_X = 0.38, FACE_Y0 = 0, FACE_Y1 = 0.62;
const facePx = (p) => [R.face[0] + ((p[0] + FACE_X) / (2 * FACE_X)) * R.face[2], R.face[1] + ((FACE_Y1 - p[1]) / (FACE_Y1 - FACE_Y0)) * R.face[3]];
const P = { // the named corners of his left half (+x). The right half is mirrored.
  brow: [0.25, 0.62, 0.2], temple: [0.36, 0.43, 0.17], cheek: [0.27, 0.17, 0.215], chin: [0, 0.0, 0.2],
  sideTop: [0.33, 0.63, 0.0], sideMid: [0.42, 0.42, -0.03], sideLow: [0.25, 0.14, 0.01],
  backTop: [0.22, 0.65, -0.27], backMid: [0.27, 0.4, -0.31], backLow: [0.14, 0.12, -0.19],
};
const L = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, [-p[0], p[1], p[2]]]));

function buildHead(m) {
  m.face([L.brow, P.brow, P.temple, P.cheek, P.chin, L.cheek, L.temple], R.face, facePx);
  for (const [S, lit] of [[P, R.skin], [L, R.skinShade]]) {
    m.face([S.brow, S.temple, S.sideMid, S.sideTop], lit);                // temple
    m.face([S.temple, S.cheek, S.sideLow, S.sideMid], lit);               // cheek
    m.face([S.cheek, P.chin, S.sideLow], R.skinShade);                    // under the jaw
    m.face([S.sideTop, S.sideMid, S.backMid, S.backTop], R.steam);        // white hair
    m.face([S.sideMid, S.sideLow, S.backLow, S.backMid], R.steamShade);
  }
  m.face([L.backTop, P.backTop, P.backMid, L.backMid], R.steam);
  m.face([L.backMid, P.backMid, P.backLow, L.backLow], R.steamShade);
  m.face([P.chin, P.sideLow, P.backLow, L.backLow, L.sideLow], R.skinShade);   // under the chin
  // H4: a small nose that points down, under the bridge of his glasses
  const bridge = [0, 0.37, 0.19], nl = [-0.05, 0.25, 0.21], nr = [0.05, 0.25, 0.21], tip = [0, 0.2, 0.37];
  m.face([bridge, nr, tip], R.rosy); m.face([bridge, nl, tip], R.rosy); m.face([nl, nr, tip], R.rosy);
  // H6: whiskers that sweep back from his cheeks, and hair that streams out behind, as if he were moving fast
  for (const s of [1, -1]) {
    const q = (x, y, z) => [x * s, y, z];
    m.face([q(0.4, 0.42, 0.0), q(0.3, 0.16, 0.05), q(0.6, 0.1, -0.2)], R.steam);
    m.face([q(0.4, 0.42, 0.0), q(0.6, 0.1, -0.2), q(0.4, 0.38, -0.17)], R.steamShade);
    m.face([q(0.27, 0.6, -0.24), q(0.27, 0.36, -0.3), q(0.4, 0.34, -0.62)], R.steam);
    m.face([q(0.27, 0.6, -0.24), q(0.4, 0.34, -0.62), q(0.1, 0.55, -0.3)], R.steamShade);
  }
  m.face([[-0.2, 0.58, -0.28], [0.2, 0.58, -0.28], [0.04, 0.28, -0.72]], R.steam);
  m.face([[-0.2, 0.58, -0.28], [0.04, 0.28, -0.72], [-0.12, 0.3, -0.32]], R.steamShade);
  m.face([[0.2, 0.58, -0.28], [0.14, 0.3, -0.32], [0.04, 0.28, -0.72]], R.steamShade);

  // H2: the cap. A little too big for him. A narrow red band, a crown that widens to a top tipped up at the
  // front, and a peak that is turned up and comes to a point.
  const six = ([f, s, b]) => [[-f[0], f[1], f[2]], f, s, b, [-b[0], b[1], b[2]], [-s[0], s[1], s[2]]];   // front-left, front-right, right, back-right, back-left, left
  const band0 = six([[0.27, 0.6, 0.23], [0.36, 0.62, 0.0], [0.24, 0.65, -0.29]]), band1 = six([[0.275, 0.69, 0.235], [0.365, 0.71, 0.0], [0.245, 0.74, -0.295]]);
  const crown = six([[0.31, 0.9, 0.32], [0.47, 0.87, 0.03], [0.29, 0.79, -0.37]]);
  m.skin({ loops: [band0, band1], rect: R.red });
  m.face([band1[0], band1[1], crown[1], crown[0]], R.badge, (p) => [R.badge[0] + ((p[0] + 0.31) / 0.62) * R.badge[2], R.badge[1] + ((0.9 - p[1]) / 0.21) * R.badge[3]]);
  for (let i = 1; i < 6; i++) m.face([band1[i], band1[(i + 1) % 6], crown[(i + 1) % 6], crown[i]], i === 3 ? R.navyDark : R.navy);
  // the top is folded along the middle, so it catches the light in two halves
  const ridgeF = [0, 0.92, 0.34], ridgeB = [0, 0.82, -0.39];
  m.face([crown[0], ridgeF, ridgeB, crown[4], crown[5]], R.navy); m.face([ridgeF, crown[1], crown[2], crown[3], ridgeB], R.navyDark);
  const peak = [0, 0.67, 0.51];                                                    // H2: the peak is turned up, so it does not cover his eyes from above
  m.face([[-0.27, 0.605, 0.23], [0, 0.615, 0.25], peak, [-0.2, 0.645, 0.41]], R.black); m.face([[0, 0.615, 0.25], [0.27, 0.605, 0.23], [0.2, 0.645, 0.41], peak], R.black);
}

// ---------------------------------------------------------------- H3: the glasses
// Not painted on the face. They are one flat sheet with holes, held a little in front of the face, and a dark
// copy of the sheet lies on the face as their shadow (the rule of textures/README.md for things that stick out
// from a surface, brought down from the size of a wall to the size of a face). Light comes from the top left, so
// the shadow falls to the right and down. Two side bars run back to his ears.
// They are oversized: each lens is half his face across. They have a small picture of their own, GLASS_W x GLASS_H,
// drawn at the same pixel size as the face, so the pixels of the rims and of his eyes match.
const GLASS_W = 50, GLASS_H = 24, LENS = 11.6, LENS_X = 12.5;   // in pixels: the picture, the radius of a lens, and how far its middle is from the nose
const MX = (2 * FACE_X) / R.face[2], MY = (FACE_Y1 - FACE_Y0) / R.face[3];   // metres to a face pixel
const GL = { off: 0.05, face: 0.214, eye: 0.373, hw: GLASS_W * MX / 2, hh: GLASS_H * MY / 2 };
const glassPx = (p) => [((p[0] + GL.hw) / (2 * GL.hw)) * ATLAS, ((GL.eye + GL.hh - p[1]) / (2 * GL.hh)) * ATLAS];
function buildGlasses(m) {
  const z = GL.face + GL.off, y0 = GL.eye - GL.hh, y1 = GL.eye + GL.hh;
  m.face([[-GL.hw, y1, z], [GL.hw, y1, z], [GL.hw, y0, z], [-GL.hw, y0, z]], R.navy, glassPx);
}
function buildGlassBars(m) {
  const z = GL.face + GL.off;
  for (const s of [1, -1]) m.face([[0.375 * s, 0.395, z], [0.375 * s, 0.355, z], [0.42 * s, 0.39, -0.02]], R.horn);
}

// ---------------------------------------------------------------- H5: the brows
// Two white tufts that start over his glasses and sweep up and out, past the sides of his cap. Each one turns
// about its inner end, so they can lift and drop.
export const BROW_ROOT = [0.1, 0.55, 0.215];
function buildBrow(m, s) {
  // It begins in the narrow gap between the top of his glasses and the peak of the cap, and touches neither:
  // it stays under the band of the cap and behind the glasses until it is out past the side of his face.
  const q = (x, y, z) => [x * s, y, z];
  m.face([q(0.06, 0.553, 0.226), q(0.3, 0.572, 0.236), q(0.62, 0.8, 0.06)], R.steam);
  m.face([q(0.06, 0.553, 0.226), q(0.62, 0.8, 0.06), q(0.34, 0.548, 0.19), q(0.1, 0.542, 0.224)], R.steamShade);
}

// ---------------------------------------------------------------- painting
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const fill = (g, r, c) => px(g, r[0], r[1], r[2], r[3], c);
function shade(hex, by) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * by))).toString(16).padStart(2, '0')).join('');
}
// darkens or lightens what is already painted: this is how roundness is painted on and not built
function wash(g, x, y, w, h, color, strength) { g.globalAlpha = strength; px(g, x, y, w, h, color); g.globalAlpha = 1; }

function paint(g) {
  for (const k of Object.keys(C)) if (R[k]) fill(g, R[k], C[k]);
  fill(g, R.skinShade, shade(C.skin, 0.88)); fill(g, R.steamShade, shade(C.steam, 0.86)); fill(g, R.navyDark, shade(C.navy, 0.8)); fill(g, R.shirtShade, shade(C.shirt, 0.86)); fill(g, R.redDark, shade(C.red, 0.8)); fill(g, R.steelDark, shade(C.steel, 0.72)); fill(g, R.horn, C.horn); fill(g, R.card, C.card); fill(g, R.cardShade, C.cardShade); fill(g, R.brassDark, shade(C.brass, 0.72));
  const LAPEL = shade(C.navy, 1.32), DARK = shade(C.navy, 0.62);

  // C1: the front of the vest. The middle of the picture (x 40) is the middle of his chest.
  const [vx, vy, vw, vh] = R.vest, mid = vx + 40;
  fill(g, R.vest, C.navy);
  for (let i = 3; i < 40; i += 5) { px(g, mid + i, vy, 1, vh, C.chalk); px(g, mid - i - 1, vy, 1, vh, C.chalk); }   // pinstripes, wide enough to count
  wash(g, vx, vy + 10, vw, 9, '#ffffff', 0.1);                                      // the chest catches the light
  for (let v = 30; v < vh; v++) wash(g, vx, vy + v, vw, 1, '#060818', Math.min(0.42, (v - 30) * 0.013));   // and the tails fall into shade
  wash(g, vx, vy, 7, vh, '#060818', 0.25); wash(g, vx + vw - 7, vy, 7, vh, '#060818', 0.25);               // as do the sides
  px(g, mid - 1, vy + 20, 2, 26, DARK);                                            // where the two fronts meet
  for (let v = 0; v < 22; v++) {                                                   // the opening at the neck
    const w = Math.round(10 * (1 - v / 22));
    px(g, mid - w - 5, vy + v, 5, 1, LAPEL); px(g, mid + w, vy + v, 5, 1, LAPEL);  // the lapels
    px(g, mid - w - 6, vy + v, 1, 1, DARK); px(g, mid + w + 5, vy + v, 1, 1, DARK);
    if (w > 0) px(g, mid - w, vy + v, 2 * w, 1, C.shirt);                          // C4: the shirt
  }
  px(g, mid - 16, vy + 7, 6, 1, DARK); px(g, mid + 10, vy + 7, 6, 1, DARK);        // the notch in each lapel
  for (const v of [24, 30, 36, 42]) px(g, mid - 1, vy + v, 2, 2, C.brass);         // buttons
  for (const s of [1, -1]) {                                                       // two flap pockets on the hips
    const x0 = s > 0 ? mid + 9 : mid - 23;
    px(g, x0, vy + 41, 14, 3, LAPEL); px(g, x0, vy + 44, 14, 1, DARK); px(g, x0, vy + 40, 14, 1, DARK);
  }
  px(g, mid + 11, vy + 19, 8, 1, DARK);                                            // the chest pocket
  for (let i = 0; i <= 10; i++) {                                                  // C6: the watch chain, from a button to his pocket
    const t = i / 10, x = mid + 1 + t * 10, y = 31 + t * 8 + Math.sin(t * Math.PI) * 3;
    px(g, x, vy + y, 1, 1, C.brass);
  }

  // C3: the plain back, with the strap and its buckle
  const [bx, by, bw, bh] = R.back;
  fill(g, R.back, C.blueGrey);
  for (let v = 0; v < bh; v++) wash(g, bx, by + v, bw, 1, '#060818', Math.min(0.35, v * 0.009));
  px(g, bx + bw / 2, by, 1, bh, shade(C.blueGrey, 0.72));
  px(g, bx + 12, by + 22, bw - 24, 2, shade(C.blueGrey, 0.6));
  px(g, bx + bw / 2 - 2, by + 21, 5, 4, C.brass);

  // B5 and C5: the sleeve, with one red garter round the upper arm, and folds painted where it bunches at the cuff
  const [sx, sy, sw, sh] = R.sleeve;
  fill(g, R.sleeve, C.shirt);
  px(g, sx, sy + 8, sw, 3, C.red); px(g, sx, sy + 11, sw, 1, shade(C.shirt, 0.82));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 10; j++) px(g, sx + ((i * 8 + j) % sw), sy + 23 + j, 1, 1, shade(C.shirt, 0.86));
  px(g, sx, sy + sh - 6, sw, 1, shade(C.shirt, 0.7)); px(g, sx, sy + sh - 5, sw, 5, shade(C.shirt, 0.93));
  px(g, sx + 2, sy + sh - 3, 2, 2, C.brass);

  // the trouser leg: creases down it, and a turn-up at the bottom
  const [lx, ly, lw, lh] = R.leg;
  fill(g, R.leg, C.charcoal);
  for (const [x, by2] of [[3, 1.25], [9, 0.75], [15, 1.25], [21, 0.75]]) px(g, lx + x, ly, 1, lh, shade(C.charcoal, by2));
  px(g, lx, ly + lh - 5, lw, 1, shade(C.charcoal, 0.6)); px(g, lx, ly + lh - 4, lw, 4, shade(C.charcoal, 1.18));

  // H2: the badge on the front of the cap
  const [cx, cy, cw, chh] = R.badge, cm = cx + cw / 2;
  fill(g, R.badge, C.navy);
  px(g, cm - 2, cy + 4, 4, 1, C.brass); px(g, cm - 3, cy + 5, 6, 5, C.brass); px(g, cm - 2, cy + 10, 4, 1, C.brass); px(g, cm - 1, cy + 11, 2, 1, C.brass);
  px(g, cm - 1, cy + 6, 2, 3, shade(C.brass, 0.68));
  px(g, cx, cy + chh - 1, cw, 1, shade(C.navy, 0.7));

  paintFace(g, 'neutral', false);

  // The ticket to the east, as its own Form says, at the smallest size that still carries the word: a darker stub
  // on the left with a red bar, the perforation, a red frame, and EAST in letters 3 wide and 5 tall.
  const [tx, ty, tw, th] = R.ticket, LET = { E: '111100110100111', A: '010101111101101', S: '011100010001110', T: '111010010010010' };
  fill(g, R.ticket, C.card); px(g, tx, ty, 4, th, C.cardShade); px(g, tx + 1, ty + 6, 2, 2, C.ticketRed);
  for (let y = 0; y < th; y += 2) px(g, tx + 4, ty + y, 1, 1, C.ink);
  px(g, tx + 5, ty + 1, 19, 1, C.ticketRed); px(g, tx + 5, ty + 8, 19, 1, C.ticketRed); px(g, tx + 5, ty + 1, 1, 8, C.ticketRed); px(g, tx + 23, ty + 1, 1, 8, C.ticketRed);
  [...'EAST'].forEach((ch, i) => [...LET[ch]].forEach((b, k) => { if (b === '1') px(g, tx + 7 + i * 4 + k % 3, ty + 3 + Math.floor(k / 3) - 1 + 1 - 1, 1, 1, C.ink); }));
  // the edge of the roll: the same tickets, squeezed, as they lie wound round it
  const [rx, ry, rw, rh] = R.rim;
  fill(g, R.rim, C.card); px(g, rx, ry, rw, 1, C.ticketRed); px(g, rx, ry + rh - 1, rw, 1, C.ticketRed);
  for (const o of [0, 12]) { px(g, rx + o, ry, 2, rh, C.cardShade); px(g, rx + o + 4, ry + 2, 6, 2, C.ink); }
  // the round side of the roll: rings of wound paper round a dark core with a brass axle
  const [qx, qy] = R.rollSide;
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const d = Math.hypot(x - 9.5, y - 9.5);
    px(g, qx + x, qy + y, 1, 1, d < 1.3 ? C.steel : d < 3 ? C.ink : d > 8.6 ? shade(C.cardShade, 0.88) : Math.floor(d) % 2 ? C.card : C.cardShade);
  }
}

// H3: the glasses, on their own picture. Horn rims, a bridge, and a glint of light on each lens. All the rest is a hole.
function paintGlasses(g) {
  const HI = shade(C.horn, 1.7), cy = GLASS_H / 2 - 0.5, n = Math.ceil(LENS);
  for (const s of [1, -1]) {
    const cx = GLASS_W / 2 - 0.5 + s * LENS_X;
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
      const d = Math.hypot(x, y);
      if (d <= LENS && d > LENS - 2) px(g, Math.round(cx + x), Math.round(cy + y), 1, 1, d > LENS - 1 && x + y < -8 ? HI : C.horn);   // the rim, lighter where the light comes from
    }
    px(g, Math.round(cx) + 3, Math.round(cy) - 7, 3, 1, '#ffffff'); px(g, Math.round(cx) + 5, Math.round(cy) - 6, 2, 1, '#ffffff'); px(g, Math.round(cx) + 6, Math.round(cy) - 5, 1, 1, '#ffffff');   // the glint
  }
  px(g, GLASS_W / 2 - 2, cy - 4, 4, 2, C.horn);                                     // the bridge
}

// ---------------------------------------------------------------- putting him together
// ---------------------------------------------------------------- H6: his ten faces
// The same ten moods as a traveller, by the same names. A mood changes his eyes and his mouth here, and his brows
// in makeInspector. The glasses are not painted here: they are their own sheet, and the eyes are drawn to be read
// through them. `laugh` and `yawn` have their eyes shut, as the travellers' do.
export const MOODS = ['neutral', 'happy', 'laugh', 'angry', 'sad', 'surprised', 'hurt', 'closed', 'yawn', 'dizzy'];
const OLD_MOODS = { pleased: 'happy', stern: 'angry' };   // the names he had before draft 14
const SHUT = { laugh: 1, hurt: 1, closed: 1, yawn: 1, dizzy: 1 };
function paintFace(g, mood, blink) {
  const [fx, fy, fw] = R.face, fm = fx + fw / 2, LID = shade(C.skin, 0.9), LINE = '#5b3a2a', WHITE = '#f6f8f4', IN = '#4a1f1c', TONGUE = '#c9584a';
  fill(g, R.face, C.skin);
  px(g, fx, fy, fw, 3, shade(C.skin, 0.84));                                        // the shade of the peak
  const eyes = blink && !SHUT[mood] ? 'closed' : mood;
  for (const s of [1, -1]) {
    const ex = Math.round(fm + s * 10.5 - 0.5), ey = fy + 16;
    const o = (i, y, w, h, c) => px(g, s > 0 ? ex + i : ex - i - w + 1, y, w, h, c);   // i counts from the middle of the eye outward, so both eyes mirror
    if (eyes === 'neutral' || eyes === 'happy') {                                   // calm, under lowered lids
      px(g, ex - 4, ey - 2, 9, 2, LID); px(g, ex - 4, ey, 9, 1, LINE);
      px(g, ex - 3, ey + 1, 7, 3, WHITE); px(g, ex - 2, ey + 4, 5, 1, WHITE);
      px(g, ex - s * 1 - 1, ey + 1, 3, 3, C.black);
      if (eyes === 'happy') { px(g, ex - 3, ey + 4, 7, 1, LID); px(g, ex - 3, ey + 5, 7, 1, shade(C.rosy, 1.05)); }   // the cheek comes up under the eye
    } else if (eyes === 'laugh') {                                                  // shut in an arc
      px(g, ex - 2, ey + 1, 5, 1, LINE); px(g, ex - 3, ey + 2, 1, 1, LINE); px(g, ex + 3, ey + 2, 1, 1, LINE); px(g, ex - 4, ey + 3, 1, 2, LINE); px(g, ex + 4, ey + 3, 1, 2, LINE);
    } else if (eyes === 'angry') {                                                  // the lid comes down at a slant to the nose
      px(g, ex - 3, ey + 1, 7, 4, WHITE);
      o(-4, ey - 2, 9, 3, LID); o(-4, ey + 1, 6, 1, LID); o(-4, ey + 2, 3, 1, LID);
      o(2, ey, 3, 1, LINE); o(-1, ey + 1, 3, 1, LINE); o(-4, ey + 2, 3, 1, LINE);
      o(-2, ey + 2, 3, 3, C.black); px(g, ex - 3, ey + 4, 1, 1, C.skin); px(g, ex + 3, ey + 4, 1, 1, C.skin);
    } else if (eyes === 'sad') {                                                    // the lid slants down to the outside, and he looks down
      px(g, ex - 3, ey + 1, 7, 4, WHITE);
      o(-4, ey - 2, 9, 2, LID); o(-1, ey, 6, 1, LID); o(2, ey + 1, 3, 1, LID);
      o(-4, ey - 1 + 1, 3, 1, LINE); o(-1, ey + 1, 3, 1, LINE); o(2, ey + 2, 3, 1, LINE);
      o(-2, ey + 2, 3, 3, C.black); px(g, ex - 3, ey + 4, 1, 1, C.skin); px(g, ex + 3, ey + 4, 1, 1, C.skin);
    } else if (eyes === 'surprised') {                                              // wide and round, the pupil small
      px(g, ex - 3, ey - 3, 7, 10, WHITE); px(g, ex - 4, ey - 2, 9, 8, WHITE);
      px(g, ex - 3, ey - 4, 7, 1, LINE); px(g, ex - 4, ey - 3, 1, 1, LINE); px(g, ex + 4, ey - 3, 1, 1, LINE);
      px(g, ex - 1, ey, 3, 3, C.black);
    } else if (eyes === 'hurt') {                                                   // squeezed shut: two lines that run together toward the nose
      for (let i = 0; i < 4; i++) { o(3 - 2 * i, ey + i, 2, 1, LINE); o(3 - 2 * i, ey + 6 - i, 2, 1, LINE); }
    } else if (eyes === 'dizzy') {                                                  // a cross where each eye was
      for (let i = -3; i <= 3; i++) { px(g, ex + i, ey + 2 + i, 1, 1, C.black); px(g, ex + i, ey + 2 - i, 1, 1, C.black); px(g, ex + i + (i < 0 ? 1 : -1) * (i !== 0), ey + 2 + i, 1, 1, C.black); px(g, ex + i + (i < 0 ? 1 : -1) * (i !== 0), ey + 2 - i, 1, 1, C.black); }
    } else {                                                                        // closed, yawn, or a blink: the lid is down, level and calm
      px(g, ex - 4, ey - 2, 9, 6, LID); px(g, ex - 4, ey + 4, 9, 1, LINE);
    }
    px(g, fm + s * 12 - (s < 0 ? 4 : 0), fy + 28, 4, 2, shade(C.rosy, 1.1));       // a warm cheek
  }
  const my = fy + 36, both = (x, y, w, h, c) => { px(g, fm + x, y, w, h, c); px(g, fm - x - w, y, w, h, c); };
  if (mood === 'happy') {                                                           // an open smile that shows his teeth
    px(g, fm - 5, my - 2, 10, 1, LINE); px(g, fm - 5, my - 1, 10, 1, WHITE); px(g, fm - 4, my, 8, 1, IN); px(g, fm - 3, my + 1, 6, 1, LINE);
    both(5, my - 3, 1, 2, LINE); both(4, my, 1, 1, LINE); both(3, my + 1, 1, 1, LINE);
  } else if (mood === 'laugh') {                                                    // wide open
    px(g, fm - 6, my - 3, 12, 1, LINE); px(g, fm - 5, my - 2, 10, 1, WHITE); px(g, fm - 5, my - 1, 10, 2, IN); px(g, fm - 4, my + 1, 8, 1, IN); px(g, fm - 3, my + 1, 6, 1, TONGUE); px(g, fm - 3, my + 2, 6, 1, TONGUE); px(g, fm - 2, my + 3, 4, 1, LINE);
    both(6, my - 4, 1, 2, LINE); both(5, my - 2, 1, 3, LINE); both(4, my + 1, 1, 1, LINE); both(3, my + 2, 1, 1, LINE); both(2, my + 3, 1, 1, LINE);
  } else if (mood === 'angry') {                                                    // pressed flat, the ends turned down
    px(g, fm - 5, my - 1, 10, 1, LINE); both(5, my, 1, 1, LINE); both(6, my + 1, 1, 1, LINE);
  } else if (mood === 'sad') {                                                      // small, the ends turned down
    px(g, fm - 3, my - 1, 6, 1, LINE); both(3, my, 1, 1, LINE); both(4, my + 1, 1, 1, LINE);
  } else if (mood === 'surprised') {                                                // a small round mouth
    px(g, fm - 2, my - 2, 4, 5, LINE); px(g, fm - 3, my - 1, 6, 3, LINE); px(g, fm - 2, my - 1, 4, 3, IN);
  } else if (mood === 'hurt') {                                                     // clenched teeth
    px(g, fm - 6, my - 2, 12, 4, LINE); px(g, fm - 5, my - 1, 10, 2, WHITE); for (const x of [-3, -1, 1]) px(g, fm + x, my - 1, 1, 2, shade(C.skin, 0.6));
  } else if (mood === 'yawn') {                                                     // tall and open
    px(g, fm - 3, my - 4, 6, 8, LINE); px(g, fm - 4, my - 3, 8, 5, LINE); px(g, fm - 3, my - 3, 6, 5, IN); px(g, fm - 2, my + 2, 4, 1, IN); px(g, fm - 2, my + 1, 4, 2, TONGUE); px(g, fm - 3, my - 3, 6, 1, WHITE);
  } else if (mood === 'dizzy') {                                                    // a wavy line
    for (let i = -6; i < 6; i++) px(g, fm + i, my - 1 + ((((i + 6) >> 1) % 2) ? 1 : 0), 1, 1, LINE);
  } else {                                                                          // neutral and closed: his small smile
    px(g, fm - 4, my, 8, 1, LINE); both(4, my - 1, 2, 1, LINE); both(6, my - 2, 1, 1, LINE);
  }
}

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
  const gc = document.createElement('canvas'); gc.width = GLASS_W; gc.height = GLASS_H; paintGlasses(gc.getContext('2d'));
  const gmap = new T.CanvasTexture(gc); gmap.colorSpace = T.SRGBColorSpace; gmap.magFilter = gmap.minFilter = T.NearestFilter; gmap.generateMipmaps = false;
  const cut = new T.MeshLambertMaterial({ map: gmap, flatShading: true, side: T.DoubleSide, alphaTest: 0.5 });   // pixels are there or not there
  const shadow = new T.MeshBasicMaterial({ map: gmap, color: 0x2E1C14, side: T.DoubleSide, transparent: true, opacity: 0.3, alphaTest: 0.15, depthWrite: false });
  // B2: a soft piece is stood up point by point (up = true). A stiff piece is moved as a whole, by as much as the
  // point it is held at (up = that point), so it does not bend. The head is written round its own neck (up = false).
  const part = (build, up = true) => {
    const m = new Mesh(); build(m);
    if (up) for (let i = 0; i < m.pos.length; i += 3) m.pos[i + 2] -= up === true ? back(m.pos[i + 1]) : back(up[1]);
    return m.geometry();
  };
  const geo = {
    glasses: part(buildGlasses, false), glassBars: part(buildGlassBars, false), head: part(buildHead, false),
    browL: part((m) => buildBrow(m, 1), false), browR: part((m) => buildBrow(m, -1), false),
    chest: part(buildChest), hips: part(buildHips), tie: part(buildTie), tieBlade: part((m) => buildTieBlade(m, 'top')), tieEnd: part((m) => buildTieBlade(m, 'end')),
    roll: part(buildRoll), holder: part(buildHolder), strip: part((m) => buildStrip(m, 0)), stripEnd: part((m) => buildStrip(m, 1)),
    heldTicket: part(buildHeldTicket, ARM_L[2]), punch: part((m) => buildPunch(m, 'body'), WRIST_R), punchHandle: part((m) => buildPunch(m, 'handle'), WRIST_R),
  };
  for (const [side, s, arm] of [['L', 1, ARM_L], ['R', -1, ARM_R]]) {
    geo['upperArm' + side] = part((m) => buildArm(m, arm, 'upper')); geo['forearm' + side] = part((m) => buildArm(m, arm, 'fore')); geo['hand' + side] = part((m) => buildArm(m, arm, 'hand'));
    geo['thigh' + side] = part((m) => buildLeg(m, s, 'thigh')); geo['shin' + side] = part((m) => buildLeg(m, s, 'shin')); geo['foot' + side] = part((m) => buildLeg(m, s, 'foot'));
  }
  shared = { g, map, canvas, material, cut, shadow, ...geo };
  return shared;
}

// H1: his head is tilted to one side and tipped back, chin up, so his face is turned up to a viewer above him
const HEAD_TILT = FORM.stance.headTilt, HEAD_DIP = -FORM.stance.headBack;

// N4: where his skull turns on his neck, written from the neck
export const SKULL = [0, 0.2, -0.04];

// N4: he is built as a tree of joints. A joint is a Group at the point where something turns, and the piece that
// turns hangs under it. Turn a joint and everything further out goes with it. All joints stand at rest (no turn)
// in the stance of the Form, except the neck, which carries the tilt and the lift of his head (H1).
//   figure
//     hips (piece), holder (piece)                          his lower half, which stands still
//     roll          > roll (piece)                          turns about joints.roll.userData.axis
//     strip         > strip (piece), stripEnd > stripEnd    the two loose tickets
//     hipL / hipR   > thigh, knee > shin, ankle > foot
//     waist         > chest (piece), tie (the knot)         everything above his belt
//       tie         > tieBlade (piece), tieEnd > tieEnd
//       shoulderL/R > upperArm, elbow > forearm, wrist > hand
//                     wristR also carries the punch, and punchHandle > punchHandle (turns about its userData.axis)
//                     wristL also carries heldTicket, the ticket he has torn off, hidden until setTicket(true)
//       neck        > skull > head, glasses, glassBars, lids, and browL / browR, each under its own joint
export function makeInspector() {
  const a = assets();
  const group = new T.Group(), figure = new T.Group();
  group.add(figure); figure.userData.at = [0, 0, 0];
  const parts = {}, joints = {};
  // a joint at the point `at`, under another joint. `at` is written in the same terms as the pieces under it.
  const joint = (name, parent, at) => {
    const from = parent.userData.at, g = new T.Group();
    g.name = name; g.userData.at = at; g.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    parent.add(g); joints[name] = g; return g;
  };
  const piece = (name, under = figure, material = a.material) => {
    const o = new T.Mesh(a[name], material), at = under.userData.at;
    o.name = name; o.position.set(-at[0], -at[1], -at[2]); under.add(o); parts[name] = o; return o;
  };
  const stiff = (p, held) => [p[0], p[1], p[2] + stand(held)[2] - held[2]];   // a point of a stiff piece, moved with the point the piece is held at
  piece('hips'); piece('holder');
  // K8: the roll turns on its axle, and the loose tickets hang from the point where they leave the roll
  joint('roll', figure, ROLL.c).userData.axis = ROLL_A; piece('roll', joints.roll);
  const strip = joint('strip', figure, STRIP_ENDS[0]); piece('strip', strip);
  piece('stripEnd', joint('stripEnd', strip, STRIP_ENDS[1]));
  const legs = [['L', 1], ['R', -1]].map(([side, s]) => {
    const at = (p) => [p[0] * s, p[1], p[2]];
    const hip = joint('hip' + side, figure, at(HIP)); piece('thigh' + side, hip);
    const knee = joint('knee' + side, hip, at(KNEE)); piece('shin' + side, knee);
    piece('foot' + side, joint('ankle' + side, knee, at(ANKLE)));
    return hip;
  });
  const waist = joint('waist', figure, stand(WAIST)); piece('chest', waist); piece('tie', waist);
  // C9: the blade of the tie hangs from a point under the knot, and bends once more lower down
  const tie = joint('tie', waist, stand(TIE_ROOT)); piece('tieBlade', tie);
  piece('tieEnd', joint('tieEnd', tie, stand(TIE_BEND)));
  for (const [side, arm] of [['L', ARM_L], ['R', ARM_R]]) {
    const shoulder = joint('shoulder' + side, waist, stand(arm[0])); piece('upperArm' + side, shoulder);
    const elbow = joint('elbow' + side, shoulder, stand(arm[1])); piece('forearm' + side, elbow);
    piece('hand' + side, joint('wrist' + side, elbow, stand(arm[2])));
  }
  piece('heldTicket', joints.wristL).visible = false;   // N7
  // T7: the punch is in his working hand, and its upper handle turns about the rivet
  piece('punch', joints.wristR);
  joint('punchHandle', joints.wristR, stiff(PUNCH.rivet, WRIST_R)).userData.axis = PUNCH.axis; piece('punchHandle', joints.punchHandle);
  // H1: the head. The neck carries its tilt and its lift. The skull is a second joint, written from the neck.
  const neck = joint('neck', waist, stand(NECK)); neck.rotation.set(HEAD_DIP, 0, HEAD_TILT);
  const skull = new T.Group(); skull.name = 'skull'; skull.position.set(...SKULL); skull.userData.at = SKULL; neck.add(skull); joints.skull = skull;
  piece('head', skull); piece('glassBars', skull);
  // H3: the glasses stand off his face, and their shadow lies on it, to the right and down
  const glasses = piece('glasses', skull, a.cut), shade = new T.Mesh(a.glasses, a.shadow);
  glasses.renderOrder = 2; shade.renderOrder = 1;
  shade.position.set(0.6 * GL.off - SKULL[0], -0.8 * GL.off - SKULL[1], 0.006 - GL.off - SKULL[2]);
  skull.add(shade);
  const brows = [['browL', 1], ['browR', -1]].map(([name, side]) => {
    const pivot = joint(name, skull, [BROW_ROOT[0] * side, BROW_ROOT[1], BROW_ROOT[2]]);
    piece(name, pivot);
    return { pivot, side };
  });
  // B1: he is written a little off his true height, and brought to the height of the Form here
  figure.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(figure, true);
  figure.scale.setScalar(HEIGHT / box.max.y);
  const self = {
    group, figure, parts, joints, neck, tie, strip, legs, canvas: a.canvas, material: a.material, draft: FORM.draft, mood: 'neutral',
    triangles: Object.values(parts).reduce((n, o) => n + o.geometry.attributes.position.count / 3, 0),
    blink: false,
    // H6: his ten faces. setFace paints his eyes and mouth for a mood, with his eyes shut for a blink. It paints
    // only when the face changes, so it can be called every frame. It leaves the brows alone.
    setFace(name, blink = false) {
      name = OLD_MOODS[name] || name; blink = !!blink;
      if (!MOODS.includes(name)) throw new Error('The inspector has no mood called ' + name);
      if (a.face !== name + blink) { paintFace(a.g, name, blink); a.map.needsUpdate = true; a.face = name + blink; }
      self.mood = name; self.blink = blink;
    },
    // H5 and H6: setMood is setFace and the brows. A brow turns by the number of the Form, or by its own of a pair (dizzy).
    setMood(name) {
      self.setFace(name, self.blink);
      const turn = FORM.moods[self.mood];
      for (const b of brows) b.pivot.rotation.z = (Array.isArray(turn) ? turn[b.side > 0 ? 0 : 1] : turn) * b.side;
    },
    // N2: he blinks
    setBlink(on) { self.setFace(self.mood, on); },
    // N7: the ticket he has torn off, in the hand from his hip
    setTicket(on) { parts.heldTicket.visible = !!on; },
  };
  return self;
}

// ---------------------------------------------------------------- holding him against the Form
// The numbers of this particular, in the same terms as the numbers of the Form (form.js), so the two can be compared.
export function measure() {
  const him = makeInspector();
  him.group.updateMatrixWorld(true);
  const all = new T.Box3().setFromObject(him.group, true), k = him.figure.scale.y, top = all.max.y;
  const span = (name) => new T.Box3().setFromObject(him.parts[name], true);
  const brow = new T.Vector3(0, P.brow[1], P.brow[2]); him.parts.head.localToWorld(brow);
  const collar = TRUNK[0].SL[1] * k, hem = TRUNK[5].SL[1] * k;
  return {
    tall: top / FORM.traveller,
    wide: (Math.max(...['upperArmL', 'forearmL', 'handL'].map((n) => span(n).max.x)) - Math.min(...['upperArmR', 'forearmR', 'handR'].map((n) => span(n).min.x))) / top,
    shares: { cap: (top - brow.y) / top, head: (brow.y - collar) / top, trunk: (collar - hem) / top, legs: hem / top },
    // B2: how far forward of his ankles each part of his trunk sits, in metres
    line: Object.fromEntries(['collar', 'shoulders', 'chest', 'waist', 'hips'].map((name, i) => [name, (stand([0, TRUNK[i].SL[1], TRUNK[i].SL[2]])[2] - ANKLE[2]) * k])),
    head: { back: -him.neck.rotation.x, tilt: him.neck.rotation.z },
  };
}
