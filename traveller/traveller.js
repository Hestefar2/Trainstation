// The Traveller: one low-polygon character, used for both the station crowd and the player avatars.
//
// This is the model only. There are no animations here: how he moves is in run.js. He has a skeleton for that.
//
// How he is built: every corner is placed by hand, and a plane is only split where the shape
// really changes, or where a joint has to bend later (elbow, knee).
//
// The body is neutral on purpose. Who a traveller is comes from four slots on top of it:
//   HEAD (hat or hair), FACE (painted on the flat face), TOP (coat and sleeves), LEGS (trousers and shoes).
// A new part is one more entry in PARTS, with a `build` and a `paint` function.
//
// THE HEAD SLOT. The skull has no top. It stops at the HAIRLINE: six fixed corners running from
// the forehead, past the ears, round the back of the head. Every hair and every hat starts
// from exactly those six corners and builds upwards and outwards. So a head part can never
// cut through the skull, because there is no skull above the line, and the person making a
// new part only has to think about the shape above it.
import * as T from './vendor/three.module.js';

// ---------------------------------------------------------------- skeleton (bind pose, metres)
// He faces +z. His left is +x. He is about 1.65 tall, four heads.
export const BONES = [
  ['hips', null, 0, 0.66, 0],
  ['spine', 'hips', 0, 0.85, 0],
  ['chest', 'spine', 0, 1.0, 0],
  ['head', 'chest', 0, 1.19, 0],
  ['armL', 'chest', 0.17, 1.1, 0], ['foreL', 'armL', 0.225, 0.9, 0], ['handL', 'foreL', 0.27, 0.7, 0],
  ['armR', 'chest', -0.17, 1.1, 0], ['foreR', 'armR', -0.225, 0.9, 0], ['handR', 'foreR', -0.27, 0.7, 0],
  ['legL', 'hips', 0.075, 0.66, 0], ['shinL', 'legL', 0.075, 0.36, 0], ['footL', 'shinL', 0.075, 0.06, 0],
  ['legR', 'hips', -0.075, 0.66, 0], ['shinR', 'legR', -0.075, 0.36, 0], ['footR', 'shinR', -0.075, 0.06, 0],
  // Four bones for cloth that hangs over the legs (a skirt, the lower part of a long coat): front and back, left and
  // right. Each one turns at a hip joint, like the leg beside it. A leg pushes the cloth in front of it forward and
  // the cloth behind it back, but never pulls cloth along. See hang() below and run.js.
  ['clothFL', 'hips', 0.075, 0.66, 0], ['clothBL', 'hips', 0.075, 0.66, 0],
  ['clothFR', 'hips', -0.075, 0.66, 0], ['clothBR', 'hips', -0.075, 0.66, 0],
];
const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

// ---------------------------------------------------------------- the texture: one 128 x 128 picture
export const ATLAS = 128;
const R = { // areas in pixels: x, y, width, height
  face: [0, 0, 40, 52],        // the flat front of the head, painted straight on
  hair: [40, 0, 88, 20],
  hairTop: [40, 20, 12, 12],
  skin: [52, 20, 12, 12],
  skinShade: [64, 20, 12, 12],
  shoe: [76, 20, 12, 12],
  collar: [88, 20, 12, 12],
  nose: [100, 20, 12, 12],     // the nose has its own colour, so a face can give it a red or orange one
  noseShade: [112, 20, 12, 12],
  jaw: [40, 32, 20, 20],       // the two side planes of the jaw, so a beard can go round the face
  jawShade: [60, 32, 20, 20],
  chinUnder: [80, 32, 12, 12], // the underside of the chin
  torso: [0, 52, 64, 48],
  sleeve: [64, 52, 32, 32],
  leg: [96, 52, 32, 32],
  skirt: [0, 100, 64, 28],
  brim: [64, 100, 24, 12],
  crown: [64, 112, 64, 16],
};
// the face plane is painted on a flat area that covers this part of the front view
const FACE_X = 0.16, FACE_Y0 = 1.17, FACE_Y1 = 1.58;
// the side planes of the jaw are painted too: across from the front edge to the ear, and down from cheekbone to chin
const JAW_Y0 = 1.18, JAW_Y1 = 1.4, JAW_Z0 = 0.005, JAW_Z1 = 0.142;
const jawPx = (rect) => (p) => [rect[0] + 1 + ((JAW_Z1 - p[2]) / (JAW_Z1 - JAW_Z0)) * (rect[2] - 2), rect[1] + 1 + ((JAW_Y1 - p[1]) / (JAW_Y1 - JAW_Y0)) * (rect[3] - 2)];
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
  //   us, vs: where each corner and each outline sits in the texture area (0 to 1).
  //           us can also be a list of lists: one set of corners per outline.
  //   w: the bone weights, one per outline. An outline can also give a list: one set of weights per corner.
  skin({ loops, rect, us, vs, w }) {
    const n = loops[0].length, first = [];
    loops.forEach((loop, li) => {
      const U = !us ? Array.from({ length: n + 1 }, (_, i) => i / n) : Array.isArray(us[0]) ? us[li] : us;
      const wl = Array.isArray(w) ? w[li] : w;
      const py = rect[1] + 0.5 + (rect[3] - 1) * (vs ? vs[li] : li / (loops.length - 1));
      first.push(this.pos.length / 3);
      for (let i = 0; i <= n; i++) this.vert(loop[i % n], rect[0] + 0.5 + (rect[2] - 1) * U[i], py, Array.isArray(wl) ? wl[i % n] : wl);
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

// ---------------------------------------------------------------- the head
// A long six-cornered shield. The face is one flat plane that leans back, so the chin comes
// forward. Behind it the head widens once, at the cheekbones, and closes towards the back.
const P = { // the named corners of the right half (his left, +x). The left half is mirrored.
  faceTop: [0.1, 1.56, 0.09], faceCheek: [0.148, 1.4, 0.125], faceChin: [0.055, 1.19, 0.142],
  sideTop: [0.135, 1.58, -0.01], sideCheek: [0.178, 1.4, 0.005], sideChin: [0.07, 1.18, 0.04],
  backTop: [0.1, 1.55, -0.14], backMid: [0.13, 1.4, -0.145], backChin: [0.05, 1.25, -0.09],
};
const L = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, [-p[0], p[1], p[2]]]));
// The six fixed corners every head part starts from: front-left, front-right, right, back-right, back-left, left.
export const HAIRLINE = [L.faceTop, P.faceTop, P.sideCheek, P.backMid, L.backMid, L.sideCheek];

const SKIN = '#e6b288', SKIN_SHADE = '#cf9871';
const BODY = {
  build(m) {
    const H = { head: 1 };
    m.face([L.faceTop, P.faceTop, P.faceCheek, P.faceChin, L.faceChin, L.faceCheek], R.face, H, (p) => facePx(p[0], p[1]));
    for (const [S, rect, jaw] of [[P, R.skin, R.jaw], [L, R.skinShade, R.jawShade]]) {
      m.face([S.faceTop, S.faceCheek, S.sideCheek], rect, H);                 // temple
      m.face([S.faceCheek, S.faceChin, S.sideChin, S.sideCheek], jaw, H, jawPx(jaw));   // cheek and jaw
      m.face([S.sideCheek, S.sideChin, S.backChin, S.backMid], R.skinShade, H); // behind the ear
    }
    m.face([L.faceChin, P.faceChin, P.sideChin, L.sideChin], R.chinUnder, H); // under the chin
    m.face([L.backMid, P.backMid, P.backChin, L.backChin], R.skinShade, H);   // nape
    // nose: two planes and an underside, meeting in a point
    const bridge = [0, 1.45, 0.117], nl = [-0.03, 1.355, 0.135], nr = [0.03, 1.355, 0.135], tip = [0, 1.345, 0.2];
    m.face([bridge, nr, tip], R.nose, H); m.face([bridge, nl, tip], R.noseShade, H); m.face([nl, nr, tip], R.noseShade, H);
    // ears: one flap each, just under the hairline
    const ear = [[0.176, 1.4, 0.01], [0.215, 1.395, -0.03], [0.21, 1.335, -0.03], [0.168, 1.345, 0.012]];
    m.face(ear, R.skin, H); m.face(mirror(ear), R.skin, H);
    // neck
    m.skin({ loops: [box4(0, 1.13, 0, 0.034, 0.034), box4(0, 1.21, 0.015, 0.034, 0.034)], rect: R.skinShade, w: [{ chest: 1 }, H] });
    // hands: flat mittens
    for (const s of [1, -1]) {
      const bone = { [s > 0 ? 'handL' : 'handR']: 1 };
      const loops = [box4(0.272 * s, 0.705, 0, 0.02, 0.026), box4(0.292 * s, 0.62, 0.006, 0.02, 0.04), box4(0.297 * s, 0.56, 0.01, 0.012, 0.024)];
      m.skin({ loops, rect: R.skin, w: bone });
      m.face(loops[2], R.skin, bone);
    }
  },
  paint(g) {
    fill(g, R.face, SKIN); fill(g, R.skin, SKIN); fill(g, R.skinShade, SKIN_SHADE); fill(g, R.nose, SKIN); fill(g, R.noseShade, SKIN_SHADE);
    fill(g, R.jaw, SKIN); fill(g, R.jawShade, SKIN_SHADE); fill(g, R.chinUnder, SKIN_SHADE);
  },
};

// ---------------------------------------------------------------- the slot parts
// Two rules make the parts fit each other whatever the mix:
//   every TOP reaches down to the waist (y 0.8 or lower), and every LEGS part reaches up to it (y 0.86).
//   every HEAD part starts on the six HAIRLINE corners.
// The body has no arms or legs of its own. A part that leaves skin bare (a short sleeve, a skirt)
// brings that piece of arm or leg with it.
const ring = (y, fx, fz, bx, bz) => [[-fx, y, fz], [fx, y, fz], [bx, y, -bz], [-bx, y, -bz]]; // front-left, front-right, back-right, back-left
const sides = (fn) => { for (const s of [1, -1]) fn(s, s > 0 ? 'L' : 'R'); };
const FRONT_US = [0, 0.42, 0.56, 0.86, 1]; // the front of the trunk gets the most texture
const frontMid = (rect) => Math.round(rect[0] + rect[2] * 0.21);

// CLOTH THAT HANGS OVER THE LEGS (a skirt, the lower part of a long coat).
// The legs turn at the hip joint, at height 0.66. Cloth above that height belongs to the hips and never moves with a leg.
// Cloth below it has to get out of the way of the legs, or a leg would come through it when he runs. So below the
// hips the cloth is in four parts: front and back, left and right, each on its own cloth bone (see BONES). A leg
// that swings forward pushes the front part on its side forward, and a leg that swings back pushes the back part
// back. Between the left and the right parts, in the middle of the front and of the back, is a narrow strip that
// stretches. (A narrow skirt is one piece across both legs: its two front parts move together, and its two back
// parts. That is `taut` in its gait, see run.js.)
//   rings: outlines from ring(), top to bottom. The first one sits at the hips and stays with them.
//   follow: for each ring, how much it goes with the cloth bones: 0 not at all, 1 all the way. Or a set of bone weights.
//   gap: half the width of the strip in the middle. It has to be narrower than the gap between the legs.
const HIP_LINE = 0.67;
// Every legs part reaches up to WAIST, inside the top, where it cannot be seen. Its top edge is kept small, so that
// a top has room to lean and twist over it when he runs.
const WAIST = 0.86;
function hang(m, { rings, rect, vs, follow, gap = 0.01 }) {
  const eight = ([fl, fr, br, bl]) => [fl, [-gap, fl[1], fl[2]], [gap, fl[1], fl[2]], fr, br, [gap, br[1], br[2]], [-gap, br[1], br[2]], bl];
  const columns = ([fl, fr, br]) => {                           // the same texture columns as a plain ring, so the two join without a seam
    const f = fr[0], b = br[0], [u0, u1, u2, u3, u4] = FRONT_US;
    return [u0, u0 + (u1 - u0) * (f - gap) / (2 * f), u0 + (u1 - u0) * (f + gap) / (2 * f), u1, u2, u2 + (u3 - u2) * (b - gap) / (2 * b), u2 + (u3 - u2) * (b + gap) / (2 * b), u3, u4];
  };
  const weights = (f) => (typeof f !== 'number' ? f : ['FR', 'FR', 'FL', 'FL', 'BL', 'BL', 'BR', 'BR'].map((k) => (f >= 1 ? { ['cloth' + k]: 1 } : f <= 0 ? { hips: 1 } : { hips: 1 - f, ['cloth' + k]: f })));
  m.skin({ loops: rings.map(eight), rect, us: rings.map(columns), vs, w: follow.map(weights) });
}

// Face paint helpers. A face is paint only, on the flat face plane.
// Faces are seen small, so they are drawn coarse: on a grid of 20 x 26 big squares (each is 2 x 2 texture pixels),
// with only a few big pieces: two white eyes with a pupil, two brows, a mouth, a nose colour.
// c(g, x, y, w, h): x counts squares from the middle of the face (the nose), y counts rows from the top of the face.
const c = (g, x, y, w, h, color) => px(g, R.face[0] + 20 + x * 2, R.face[1] + y * 2, w * 2, h * 2, color);
// both sides at once: x is the distance from the nose to the inner edge of the piece
const both = (g, x, y, w, h, color) => { c(g, x, y, w, h, color); c(g, -x - w, y, w, h, color); };
// FACES THAT SHOW A MOOD. Every face has its own eyes, brows and mouth, and each of the three is drawn for the mood
// he is in. What a face is known by (freckles, a beard, glasses, lipstick, the colours) is the same in every mood,
// so a clue about it is always true. A mood changes only the shape of the eyes, the brows and the mouth.
// (`laugh` is the happy mouth and brows with the eyes shut, and `yawn` the round open mouth with the eyes shut.)
export const MOODS = ['neutral', 'happy', 'laugh', 'angry', 'sad', 'surprised', 'hurt', 'closed', 'yawn', 'dizzy'];
const EYES_AS = { laugh: 'closed', yawn: 'closed' }, BROWS_AS = { laugh: 'happy', yawn: 'happy' }, MOUTH_AS = { laugh: 'happy', yawn: 'surprised' };
const INK = '#1c1a19', LID = '#d3a078';
// The eyes. e: x, top, w, tall: the white of one eye, in squares (x from the nose to its inner edge).
//   pupil: its colour.   cut: the white has its corners cut.   bar: open, the eye is a dark bar with no white (it shows white only when surprised).
//   glass: the eye is behind a glass that the face has drawn already, so only the pupil is drawn, at row `py`.
//   lid, lidTop, lidW: an eyelid of this colour from row lidTop down to the eye.   lash, lashUp: a dark lash line with a flick, on the top row of the eye or (lashUp) on the row above it.
function moodEyes(g, e, mood, blink) {
  mood = EYES_AS[mood] || mood;
  const line = e.line || INK, px0 = e.x + ((e.w - 2) >> 1);
  const lid = (to) => { if (e.lid) for (let y = e.lidTop === undefined ? e.top - 1 : e.lidTop; y < to; y++) both(g, e.x, y, e.lidW || e.w, 1, e.lid); };
  const lash = (y) => { if (e.lash) { both(g, e.x, y, e.w + 1, 1, e.lash); both(g, e.x + e.w + 1, y - 1, 1, 1, e.lash); } };
  if (mood === 'dizzy') {                                   // a cross where each eye was
    const x = e.x + ((e.w - 3) >> 1), y = e.top + Math.floor((e.tall - 3) / 2);
    if (!e.glass) lid(e.top + e.tall);
    for (const [i, j] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) both(g, x + i, y + j, 1, 1, line);
    return;
  }
  if (mood === 'hurt') {                                    // squeezed shut: a line that slants down to the nose
    const r = e.top + (e.tall >> 1);
    if (e.glass) both(g, e.x, e.top, e.w, e.tall, LID); else lid(r);   // (behind a glass the whole lid shows)
    both(g, e.x, r, e.w >> 1, 1, line); both(g, e.x + (e.w >> 1), r - 1, e.w - (e.w >> 1), 1, line);
    return;
  }
  if (mood === 'closed' || blink) {                         // shut: a level line low in the eye
    const r = e.top + Math.max(0, e.tall - 2);
    if (e.glass) both(g, e.x, e.top, e.w, e.tall, LID); else lid(r);
    if (e.lash) lash(r); else both(g, e.x, r, e.w, 1, line);
    return;
  }
  if (e.glass) {
    if (mood === 'angry' || mood === 'sad') both(g, e.x, e.top, e.w, 1, LID);       // a lid comes down behind the glass
    both(g, px0, mood === 'sad' ? e.py + (e.top + e.tall - e.py - 2) : e.py, 2, 2, e.pupil);
    return;
  }
  let top = e.top, tall = e.tall;
  if (mood === 'surprised') { top -= 1; tall += 2; }
  else if ((mood === 'angry' || mood === 'sad') && tall > 1) { top += 1; tall -= 1; }
  if (e.bar && mood !== 'surprised') { both(g, e.x, top, e.w, tall, e.pupil); return; }
  const first = e.lashUp ? top - 1 : top;
  lid(first);
  if (e.cut && tall >= 4) { both(g, e.x + 1, top, e.w - 2, tall, '#ffffff'); both(g, e.x, top + 1, e.w, tall - 2, '#ffffff'); }
  else both(g, e.x, top, e.w, tall, '#ffffff');
  const ph = Math.min(2, tall);
  const py = mood === 'surprised' ? top + ((tall - ph) >> 1) : e.cut && tall >= 4 ? top + tall - 3 : top + tall - ph;
  both(g, px0, py, 2, ph, e.pupil);
  lash(first);
}
// The brows. b: x, y, w, t (thick), color.   tilt: 1 when they slant down to the nose by themselves.   hang: the outer ends hang down.   join: the two are one brow.
function moodBrows(g, b, mood) {
  mood = BROWS_AS[mood] || mood;
  const dy = ({ happy: -1, surprised: -2, dizzy: -1, angry: 1, hurt: 1 })[mood] || 0;
  const tilt = mood === 'angry' || mood === 'hurt' ? 1 : mood === 'sad' || mood === 'dizzy' ? -1 : mood === 'surprised' ? 0 : b.tilt || 0;
  const y = Math.max(2, b.y + dy), outer = b.w >> 1, inner = b.w - outer;
  both(g, b.x, y + tilt, inner, b.t, b.color); both(g, b.x + inner, y, outer, b.t, b.color);
  if (b.hang) both(g, b.x + b.w - 1, y + b.t, 2, 1, b.color);
  if (b.join) c(g, -b.x, y + tilt + b.t - 1, 2 * b.x, 1, b.color);                  // joined over the nose, in every mood
}
// The mouth. m: y (its row), w (how wide it is at rest), color.   lips: painted lips.   rest(g): the face's own mouth at rest.
function moodMouth(g, m, mood) {
  mood = MOUTH_AS[mood] || mood;
  const k = m.color, dark = '#5a211f', y = m.y;
  if (mood === 'happy') {                                   // an open smile that shows the teeth, turned up at the ends
    const W = Math.max(6, m.w + 2), H = W >> 1;
    c(g, -H, y, W, 1, k); c(g, -H + 1, y + 1, W - 2, 1, k); both(g, H - 1, y - 1, 1, 1, k);
    c(g, -H + 1, y, W - 2, 1, '#ffffff'); c(g, -H + 2, y + 1, W - 4, 1, dark);
  } else if (mood === 'angry') {                            // pressed flat and wide, the ends turned down
    const H = (m.w >> 1) + 1;
    c(g, -H, y, 2 * H, 1, k); both(g, H - 1, y + 1, 1, 1, k);
  } else if (mood === 'sad') {                              // small, the ends turned down
    const H = Math.max(1, (m.w >> 1) - 1);
    c(g, -H, y, 2 * H, 1, k); both(g, H, y + 1, 1, 1, k);
  } else if (mood === 'surprised') {                        // a round open mouth
    if (m.lips) { c(g, -2, y - 1, 4, 3, k); c(g, -1, y, 2, 1, dark); } else c(g, -1, y - 1, 2, 3, dark);
  } else if (mood === 'hurt') {                             // clenched teeth
    const H = Math.max(2, m.w >> 1);
    c(g, -H, y - 1, 2 * H, 3, k); c(g, -H + 1, y, 2 * H - 2, 1, '#ffffff');
  } else if (mood === 'dizzy') {                            // a wavy line
    for (let i = -3; i < 3; i++) c(g, i, y + (i & 1), 1, 1, k);
  } else m.rest(g);
}
// In-between shades. A face is drawn above as hard squares of flat colour. Before it is used, every shape in it is
// rounded off and its edge pixels get the shades in between the two colours that meet there, the same way the
// letters of the game font carry their own shades. This is done once, when the face picture is made, and the result
// is stored in the picture. Nothing is smoothed or filtered while the game runs.
const shadedFaces = new Map();
function shadeFace(g, key) {
  const [fx, fy, fw, fh] = R.face;
  if (shadedFaces.has(key)) { g.putImageData(shadedFaces.get(key), fx, fy); return; }
  const cw = fw / 2, ch = fh / 2, img = g.getImageData(fx, fy, fw, fh), d = img.data;
  // the colours of the drawing, one per square
  const pal = [], idx = new Uint8Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const o = (j * 2 * fw + i * 2) * 4;
    let q = pal.findIndex((p) => p[0] === d[o] && p[1] === d[o + 1] && p[2] === d[o + 2]);
    if (q < 0) { q = pal.length; pal.push([d[o], d[o + 1], d[o + 2]]); }
    idx[j * cw + i] = q;
  }
  // work 8 times finer than the squares: each colour's shape is softened, and every fine point goes to the colour
  // that is strongest there. That rounds the corners and turns stair-steps into slopes.
  const S = 8, hw = cw * S, hh = ch * S, sigma = 2.6, rad = 7;
  const kern = []; let ks = 0;
  for (let t = -rad; t <= rad; t++) { const w = Math.exp(-(t * t) / (2 * sigma * sigma)); kern.push(w); ks += w; }
  const best = new Float32Array(hw * hh).fill(-1), who = new Uint8Array(hw * hh), tmp = new Float32Array(hw * hh), m = new Float32Array(hw * hh);
  for (let q = 0; q < pal.length; q++) {
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) m[y * hw + x] = idx[((y / S) | 0) * cw + ((x / S) | 0)] === q ? 1 : 0;
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
      let t = 0; for (let e = -rad; e <= rad; e++) t += m[y * hw + Math.min(hw - 1, Math.max(0, x + e))] * kern[e + rad];
      tmp[y * hw + x] = t / ks;
    }
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
      let t = 0; for (let e = -rad; e <= rad; e++) t += tmp[Math.min(hh - 1, Math.max(0, y + e)) * hw + x] * kern[e + rad];
      t /= ks;
      if (t > best[y * hw + x]) { best[y * hw + x] = t; who[y * hw + x] = q; }
    }
  }
  // each texture pixel is the mix of the 16 fine points inside it: that mix is the in-between shade
  const B = S / 2;
  for (let ty = 0; ty < fh; ty++) for (let tx = 0; tx < fw; tx++) {
    let r = 0, gr = 0, b = 0;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const col = pal[who[(ty * B + y) * hw + tx * B + x]]; r += col[0]; gr += col[1]; b += col[2]; }
    const o = (ty * fw + tx) * 4;
    d[o] = Math.round(r / (B * B)); d[o + 1] = Math.round(gr / (B * B)); d[o + 2] = Math.round(b / (B * B));
  }
  shadedFaces.set(key, img);
  g.putImageData(img, fx, fy);
}
// A beard goes round the face. This colours the side planes of the jaw from the given row of the face drawing down
// to the chin, so the beard meets itself at the edge of the face, and it colours the underside of the chin.
// lit is the colour on the side that catches the light, shade the colour on the other side and underneath.
function jawColor(g, fromRow, lit, shade) {
  const y = FACE_Y1 - (fromRow / 26) * (FACE_Y1 - FACE_Y0);
  for (const [rect, color] of [[R.jaw, lit], [R.jawShade, shade]]) {
    const top = Math.max(0, Math.round(1 + ((JAW_Y1 - y) / (JAW_Y1 - JAW_Y0)) * (rect[3] - 2)));
    px(g, rect[0], rect[1] + top, rect[2], rect[3] - top, color);
  }
  fill(g, R.chinUnder, shade);
}
function noseColor(g, light, shade) { fill(g, R.nose, light); fill(g, R.noseShade, shade); }

// long sleeves: shoulder, elbow, cuff
// The cuff goes with the hand, as a real cuff sits on the wrist: when the hand bends or turns, the end of the
// sleeve bends and turns with it, so the hand can never come out through the side of its cuff.
function sleeves(m, cuffWidth = 0.044) {
  sides((s, k) => m.skin({
    loops: [box4(0.165 * s, 1.105, 0, 0.034, 0.04), box4(0.225 * s, 0.9, 0, 0.034, 0.038), box4(0.272 * s, 0.695, 0, cuffWidth, cuffWidth + 0.004)],
    rect: R.sleeve, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.5, ['fore' + k]: 0.5 }, { ['hand' + k]: 1 }],
  }));
}
// trousers: a seat up to the waist, two legs, and wedge shoes.
// The top of each leg stays with the hips, as the top of a real trouser leg does. Only from there down does the
// cloth go with the leg. So a raised thigh does not push a bulge out at the hip.
function trousers(m) {
  const seat = [box4(0, WAIST, 0, 0.105, 0.056), box4(0, 0.79, 0, 0.124, 0.076), box4(0, 0.66, 0, 0.134, 0.082)];
  m.skin({ loops: seat, rect: R.leg, vs: [0, 0.1, 0.3], w: { hips: 1 } });
  m.face(seat[2], R.leg, { hips: 1 });
  sides((s, k) => {
    const x = 0.075 * s;
    m.skin({
      loops: [box4(x, 0.68, 0, 0.056, 0.06), box4(x, 0.36, 0, 0.044, 0.046), box4(x, 0.05, 0, 0.044, 0.046)],
      rect: R.leg, w: [{ hips: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
    });
    shoe(m, s, k, 0.04, 0.05, 0.15, 0.05, -0.042);
  });
}
// A shoe is a wedge: `heel` high at the back, low at the toe.
// Two surfaces must never cut through each other where both can be seen, because it shows as stray pixels.
// So under long trousers the shoe is exactly as high as the hem (`heel` = the height of the hem) and stays that high
// until `flat`, just in front of the trouser leg. Standing, it never comes up inside the leg.
// When he runs the foot tips, and the heel does come up into the trouser leg. So under long trousers the shoe is
// also narrower than the leg, and its `back` is inside the back of the leg: the heel goes up inside, out of sight.
function shoe(m, s, k, hx, heel, toe, flat, back = -0.06) {
  const x = 0.075 * s, foot = { ['foot' + k]: 1 };
  const up = (z, h) => [[x - hx, 0, z], [x + hx, 0, z], [x + hx, h, z], [x - hx, h, z]];
  const loops = flat === undefined ? [up(back, heel), up(toe, 0.022)] : [up(back, heel), up(flat, heel), up(toe, 0.022)];
  m.skin({ loops, rect: R.shoe, w: foot });
  m.face(loops[0], R.shoe, foot); m.face(loops[loops.length - 1], R.shoe, foot);
}
function paintTrousers(g, cloth, dark, shoeColor) {
  fill(g, R.leg, cloth); px(g, R.leg[0], R.leg[1] + 29, R.leg[2], 3, dark); px(g, R.leg[0], R.leg[1], R.leg[2], 2, dark);
  fill(g, R.shoe, shoeColor);
}

// Every part carries tags, and the clues are made from the tags:
//   is: what the thing is.   has: what you can see on it.   colors: its colours.
//   gender: 'female' or 'male' when the part is clearly one of them, otherwise 'any'.
// A traveller never wears a female part and a male part together. A player's avatar may.
export const PARTS = {
  // ======================================================= set 1: the plain traveller
  face_freckles: {
    slot: 'face', name: 'Freckles',
    tags: { is: 'face', has: ['freckles'], colors: ['brown eyes', 'brown eyebrows'], gender: 'any' },
    paint(g, mood, blink) {
      both(g, 3, 14, 1, 1, '#c98560'); both(g, 5, 15, 1, 1, '#c98560'); both(g, 7, 14, 1, 1, '#c98560'); // freckles
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#3a2418' }, mood, blink);
      moodBrows(g, { x: 3, y: 6, w: 4, t: 1, color: '#6b4a34' }, mood);
      moodMouth(g, { y: 19, w: 4, color: '#8a4638', rest: (g) => { c(g, -2, 19, 4, 1, '#8a4638'); both(g, 2, 18, 1, 1, '#8a4638'); } }, mood);   // at rest: a small smile
    },
  },
  // Plain hair. It starts on the six hairline corners, swells out once, and ends in a flat top.
  head_hair: {
    slot: 'head', name: 'Short hair',
    tags: { is: 'short hair', has: ['short hair', 'bare head'], colors: ['brown hair'], gender: 'any' },
    build(m) {
      const H = { head: 1 };
      const swell = [[-0.125, 1.61, 0.125], [0.125, 1.625, 0.12], [0.205, 1.5, 0], [0.15, 1.47, -0.185], [-0.15, 1.47, -0.185], [-0.205, 1.5, 0]];
      const top = [[-0.085, 1.675, 0.06], [0.085, 1.675, 0.06], [0.125, 1.665, -0.03], [0.085, 1.645, -0.14], [-0.085, 1.645, -0.14], [-0.125, 1.665, -0.03]];
      m.skin({ loops: [top, swell, HAIRLINE], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
      m.face([swell[0], [-0.01, 1.617, 0.123], [-0.085, 1.505, 0.118]], R.hairTop, H); // one lock over the forehead
    },
    paint(g) {
      fill(g, R.hair, '#6b4a34'); fill(g, R.hairTop, '#7c573e');
      px(g, R.hair[0], R.hair[1] + 10, R.hair[2], 10, '#5a3d2a');
    },
  },
  // An overcoat: wide collar, two rows of buttons, a belt that pulls it in at the waist, and a hem that swings out.
  top_coat: {
    slot: 'top', name: 'Long coat',
    tags: { is: 'coat', has: ['long coat', 'belt', 'buttons', 'collar', 'long sleeves'], colors: ['green'], gender: 'any' },
    lap: 1.15,   // how far his thighs can come up in front of it when he crouches or sits (radians, see moves.js). A short top does not say.
    tail: true,  // it hangs down behind his legs: his heels do not come up higher when he runs fast (see run.js)
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.17, 0.074, 0.16, 0.068), ring(0.88, 0.152, 0.094, 0.14, 0.088), ring(HIP_LINE, 0.196, 0.116, 0.175, 0.107)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 0.5, 0.85], w: [{ chest: 1 }, { chest: 1 }, { spine: 0.6, hips: 0.4 }, { hips: 1 }] });
      hang(m, { rings: [loops[3], ring(0.58, 0.225, 0.136, 0.204, 0.128)], rect: R.torso, vs: [0.85, 1], follow: [0, 1] });   // below the hips the coat makes way for the legs
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m);
    },
    paint(g) {
      const cloth = '#6d9186', dark = '#547469', deep = '#3f5a51', button = '#f0e4c9', brass = '#d9a441';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      px(g, x, y, w, 5, dark);                                    // the collar, all the way round
      for (let i = 0; i < 9; i++) {                               // and its two wide points on the chest
        const half = Math.max(1, 9 - i);
        px(g, F - half, y + 5 + i, half, 1, dark); px(g, F + 1, y + 5 + i, half - 1, 1, dark);
      }
      px(g, F, y + 5, 1, 43, deep);                               // where the two fronts overlap
      for (const by of [16, 29, 37]) { px(g, F - 6, y + by, 2, 2, button); px(g, F + 5, y + by, 2, 2, button); }   // two rows of buttons
      px(g, x, y + 23, w, 3, deep); px(g, F - 2, y + 22, 4, 5, brass); px(g, F - 1, y + 23, 2, 3, deep);          // belt and buckle
      px(g, F - 11, y + 32, 4, 1, deep); px(g, F + 8, y + 32, 4, 1, deep);                                         // pocket flaps
      px(g, x, y + 45, w, 3, dark);
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 26, R.sleeve[2], 2, deep); px(g, R.sleeve[0], R.sleeve[1] + 28, R.sleeve[2], 4, dark);
      fill(g, R.collar, dark);
    },
  },
  // Jeans, with the legs turned up in a wide light cuff.
  legs_trousers: {
    slot: 'legs', name: 'Jeans',
    tags: { is: 'jeans', has: ['long trousers', 'jeans', 'turn-ups', 'flat shoes'], colors: ['dark blue', 'brown shoes'], gender: 'any' },
    build: trousers,
    paint(g) {
      paintTrousers(g, '#33415f', '#273350', '#3b2d27');
      const [x, y, w] = R.leg;
      for (const cx of [x + 1, x + 15, x + 17, x + 31]) px(g, cx, y + 3, 1, 22, '#4a5a7c');   // the seams down the sides, stitched light
      px(g, x, y + 25, w, 7, '#8fa0bd'); px(g, x, y + 25, w, 1, '#6c7d9c');                 // the turned-up cuff shows the pale inside
    },
  },

  // ======================================================= set 2: a woman
  face_lashes: {
    slot: 'face', name: 'Long lashes',
    tags: { is: 'face', has: ['long lashes', 'lipstick', 'rosy cheeks'], colors: ['blue eyes', 'red lips', 'black eyebrows'], gender: 'female' },
    paint(g, mood, blink) {
      both(g, 5, 14, 2, 1, '#ee9c8a');                                  // rosy cheeks
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#2f6f9f', lash: '#1c1e28' }, mood, blink);   // a lash line with a flick
      moodBrows(g, { x: 3, y: 5, w: 4, t: 1, color: '#2e2320' }, mood);
      moodMouth(g, { y: 19, w: 4, color: '#d23c3c', lips: true, rest: (g) => { c(g, -2, 18, 4, 2, '#d23c3c'); both(g, 2, 18, 1, 1, '#d23c3c'); } }, mood);   // red lips
    },
  },
  // A bob. The same start on the hairline, then a curtain of hair that hangs down to the chin,
  // outside the ears and the jaw, and a straight fringe.
  head_bob: {
    slot: 'head', name: 'Bob',
    tags: { is: 'bob', has: ['long hair', 'fringe', 'bare head'], colors: ['black hair'], gender: 'female' },
    build(m) {
      const H = { head: 1 };
      const swell = [[-0.13, 1.625, 0.125], [0.13, 1.625, 0.125], [0.228, 1.5, 0], [0.165, 1.47, -0.195], [-0.165, 1.47, -0.195], [-0.228, 1.5, 0]];
      const top = [[-0.09, 1.685, 0.06], [0.09, 1.685, 0.06], [0.13, 1.675, -0.03], [0.09, 1.655, -0.145], [-0.09, 1.655, -0.145], [-0.13, 1.675, -0.03]];
      m.skin({ loops: [top, swell, HAIRLINE], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
      // the curtain: from the right temple, round the back, to the left temple
      const upper = [[0.13, 1.585, 0.118], swell[2], swell[3], swell[4], swell[5], [-0.13, 1.585, 0.118]];
      const lower = [[0.2, 1.27, 0.11], [0.245, 1.25, -0.01], [0.18, 1.225, -0.21], [-0.18, 1.225, -0.21], [-0.245, 1.25, -0.01], [-0.2, 1.27, 0.11]];
      for (let i = 0; i < 5; i++) m.face([upper[i], upper[i + 1], lower[i + 1], lower[i]], i === 2 ? R.hairTop : R.hair, H, i === 2 ? undefined : () => [R.hair[0] + 4, R.hair[1] + 15]);
      m.face([swell[0], swell[1], [0.118, 1.5, 0.122], [-0.118, 1.5, 0.122]], R.hairTop, H); // fringe
    },
    paint(g) {
      fill(g, R.hair, '#2e2320'); fill(g, R.hairTop, '#3d2f2a');
      px(g, R.hair[0], R.hair[1] + 10, R.hair[2], 10, '#241b19');
    },
  },
  // A short fitted blouse in polka dots, with a round collar, a small bow, and sleeves to just above the elbow. The bare arms come with the part.
  top_blouse: {
    slot: 'top', name: 'Blouse',
    tags: { is: 'blouse', has: ['polka dots', 'collar', 'bow', 'short sleeves', 'bare arms'], colors: ['red', 'white dots', 'white collar', 'black bow'], gender: 'female' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.152, 0.066, 0.144, 0.062), ring(1.0, 0.152, 0.082, 0.138, 0.07), ring(0.8, 0.134, 0.085, 0.132, 0.084)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 0.45, 1], w: [{ chest: 1 }, { chest: 1 }, { chest: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sides((s, k) => {
        m.skin({ // sleeve, ending in a wide cuff just above the elbow. It stays with the upper arm, so a bent forearm passes under it
          loops: [box4(0.152 * s, 1.105, 0, 0.034, 0.04), box4(0.208 * s, 0.95, 0, 0.046, 0.05)],
          rect: R.sleeve, w: { ['arm' + k]: 1 },
        });
        m.skin({ // the bare arm, from up inside the sleeve to the wrist
          loops: [box4(0.183 * s, 1.04, 0, 0.022, 0.026), box4(0.225 * s, 0.9, 0, 0.026, 0.028), box4(0.272 * s, 0.7, 0, 0.021, 0.026)],
          rect: R.skin, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.5, ['fore' + k]: 0.5 }, { ['fore' + k]: 1 }],
        });
      });
    },
    paint(g) {
      const cloth = '#d9604f', dark = '#b54a3c', white = '#f6eede', black = '#2a2627';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      for (let j = 6; j < 44; j += 4) for (let i = (j % 8 === 6 ? 1 : 3); i < w; i += 4) px(g, x + i, y + j, 1, 1, white);   // polka dots
      px(g, x, y, w, 4, white);                                   // round white collar
      px(g, F - 7, y + 4, 14, 3, white); px(g, F - 5, y + 7, 4, 2, white); px(g, F + 1, y + 7, 4, 2, white);
      px(g, F - 4, y + 9, 3, 3, black); px(g, F + 1, y + 9, 3, 3, black); px(g, F - 1, y + 10, 2, 1, black);   // a small bow under the collar
      px(g, F - 3, y + 12, 2, 3, black); px(g, F + 1, y + 12, 2, 3, black);
      px(g, x, y + 44, w, 4, dark);                               // waistband
      fill(g, R.sleeve, cloth);
      for (let j = 3; j < 24; j += 4) for (let i = (j % 8 === 3 ? 1 : 3); i < R.sleeve[2]; i += 4) px(g, R.sleeve[0] + i, R.sleeve[1] + j, 1, 1, white);
      px(g, R.sleeve[0], R.sleeve[1] + 26, R.sleeve[2], 6, white);
      fill(g, R.collar, white);
    },
  },
  // A pencil skirt: round over the hips and narrow at the knee, with a slit at the back. The lower legs and the heeled shoes
  // come with the part.
  legs_skirt: {
    slot: 'legs', name: 'Pencil skirt',
    tags: { is: 'skirt', has: ['pencil skirt', 'bare legs', 'high heels'], colors: ['blue', 'red shoes'], gender: 'female' },
    // a narrow skirt: short, quick steps, low knees, and the knees stay together. (squat: the most the knees bend when she crouches, see moves.js)
    gait: { stride: 0.7, knee: 0.25, kick: 0.5, wide: 0.085, turnout: 0, thigh: 0.78, taut: true, room: 0.015, squat: 1.9 },
    build(m) {
      const loops = [ring(WAIST, 0.105, 0.056, 0.105, 0.056), ring(0.79, 0.124, 0.076, 0.12, 0.074), ring(HIP_LINE, 0.152, 0.098, 0.142, 0.09)];
      m.skin({ loops, rect: R.skirt, us: FRONT_US, vs: [0, 0.16, 0.43], w: { hips: 1 } });
      hang(m, { rings: [loops[2], ring(0.42, 0.132, 0.086, 0.124, 0.082)], rect: R.skirt, vs: [0.43, 1], follow: [0, 1] });
      sides((s, k) => {
        const x = 0.07 * s;
        m.skin({
          loops: [box4(x, 0.5, 0, 0.038, 0.04), box4(x, 0.36, 0, 0.036, 0.038), box4(x, 0.05, 0, 0.028, 0.03)],
          rect: R.skinShade, w: [{ ['leg' + k]: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        shoe(m, s, k, 0.036, 0.095, 0.125);
      });
    },
    paint(g) {
      const cloth = '#34476b', dark = '#27375a';
      const [x, y, w, h] = R.skirt, F = frontMid(R.skirt);
      fill(g, R.skirt, cloth);
      px(g, x, y, w, 3, dark);                                                                        // waistband
      px(g, F - 8, y + 5, 1, 9, dark); px(g, F + 7, y + 5, 1, 9, dark);                              // two darts over the hips
      px(g, x + 45, y + 15, 1, h - 15, dark); px(g, x + 44, y + 22, 3, h - 22, '#1c2740');            // the slit at the back
      px(g, x, y + h - 2, w, 2, dark);
      fill(g, R.shoe, '#7a2b2b');
    },
  },

  // ======================================================= set 3: someone with a hat
  face_moustache: {
    slot: 'face', name: 'Moustache',
    tags: { is: 'face', has: ['moustache', 'thick eyebrows', 'red nose'], colors: ['black moustache', 'black eyebrows', 'dark eyes', 'red nose'], gender: 'male' },
    paint(g, mood, blink) {
      const hair = '#2b2420';
      noseColor(g, '#e0764a', '#c65f3b');
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#1c1a19' }, mood, blink);
      moodBrows(g, { x: 2, y: 6, w: 6, t: 2, color: hair }, mood);      // thick brows, right on top of the eyes
      c(g, -5, 16, 10, 2, hair); both(g, 5, 17, 2, 2, hair);            // moustache
      moodMouth(g, { y: 20, w: 4, color: '#8a4638', rest: (g) => c(g, -2, 20, 4, 1, '#8a4638') }, mood);
    },
  },
  // ======================================================= more faces
  // Sizes: in the station a face is about 20 game pixels wide, and about 10 in a crowd. One square of the face grid
  // is then one pixel or half a pixel. So the feature a face is known by is at least 2 squares thick and 4 wide,
  // and has a colour that stands out from skin. No two faces share the same eyes or the same mouth.
  face_beard: {
    slot: 'face', name: 'Grey beard',
    tags: { is: 'face', has: ['beard', 'bushy eyebrows'], colors: ['grey beard', 'grey eyebrows', 'dark eyes'], gender: 'male' },
    paint(g, mood, blink) {
      const grey = '#d6d0c2', shade = '#b5ae9e';
      both(g, 7, 12, 3, 4, grey);                                       // whiskers down the cheeks
      c(g, -10, 16, 20, 10, grey);                                      // the beard covers the whole lower face
      c(g, -6, 15, 12, 1, grey);
      c(g, -10, 22, 20, 4, shade); both(g, 5, 17, 1, 4, shade);         // a darker underside and two strands
      moodEyes(g, { x: 3, top: 10, w: 4, tall: 2, bar: true, pupil: '#1c1a19' }, mood, blink);   // narrow eyes: two dark bars, white only when they open wide
      moodBrows(g, { x: 2, y: 6, w: 6, t: 2, color: grey, hang: true }, mood);   // bushy brows that hang down at the ends
      moodMouth(g, { y: 19, w: 4, color: '#7a3a30', rest: (g) => c(g, -2, 19, 4, 1, '#7a3a30') }, mood);   // the mouth, inside the beard
      jawColor(g, 12, grey, shade);                                     // and on round the jaw, up to the ears
    },
  },
  face_cateye: {
    slot: 'face', name: 'Red glasses',
    tags: { is: 'face', has: ['glasses', 'lipstick'], colors: ['red glasses', 'green eyes', 'pink lips', 'brown eyebrows'], gender: 'female' },
    paint(g, mood, blink) {
      const red = '#c0392b';
      both(g, 2, 8, 6, 5, red); both(g, 6, 7, 2, 1, red); both(g, 7, 6, 1, 1, red);   // thick frames with a point at the outer top corner
      both(g, 3, 9, 4, 3, '#ffffff');                                   // the glass
      c(g, -2, 9, 4, 1, red);                                           // bridge
      moodEyes(g, { x: 3, top: 9, w: 4, tall: 3, glass: true, py: 10, pupil: '#3f7a4a' }, mood, blink);   // green eyes
      moodBrows(g, { x: 2, y: 6, w: 4, t: 1, color: '#6b4a34' }, mood);
      moodMouth(g, { y: 19, w: 4, color: '#e0607e', lips: true, rest: (g) => { c(g, -2, 18, 4, 2, '#e0607e'); both(g, 2, 19, 1, 1, '#e0607e'); } }, mood);   // pink lips
    },
  },
  // A fedora over short hair. Hairline, a band of hair, then the hat: a flat brim and a tall crown.
  head_fedora: {
    slot: 'head', name: 'Fedora',
    tags: { is: 'fedora', has: ['hat', 'hat band', 'short hair'], colors: ['brown hat', 'black hair'], gender: 'male' },
    build(m) {
      const H = { head: 1 };
      const sit = [[-0.112, 1.59, 0.102], [0.112, 1.59, 0.102], [0.172, 1.55, 0], [0.128, 1.535, -0.16], [-0.128, 1.535, -0.16], [-0.172, 1.55, 0]];
      const brim = [[-0.2, 1.575, 0.25], [0.2, 1.575, 0.25], [0.3, 1.555, 0], [0.21, 1.545, -0.28], [-0.21, 1.545, -0.28], [-0.3, 1.555, 0]];
      const crown = [[-0.098, 1.715, 0.078], [0.098, 1.715, 0.078], [0.142, 1.7, -0.01], [0.1, 1.68, -0.135], [-0.1, 1.68, -0.135], [-0.142, 1.7, -0.01]];
      m.skin({ loops: [sit, HAIRLINE], rect: R.hair, w: H });   // the hair under the hat
      m.skin({ loops: [sit, brim], rect: R.brim, w: H });
      m.skin({ loops: [crown, sit], rect: R.crown, w: H });
      m.face(crown, R.brim, H);
    },
    paint(g) {
      fill(g, R.hair, '#2b2420');
      fill(g, R.brim, '#6a5648');
      fill(g, R.crown, '#77614f'); px(g, R.crown[0], R.crown[1] + 10, R.crown[2], 6, '#2f2622'); // hat band
    },
  },
  // A pinstripe suit jacket with a shirt and tie: square shoulders, a little waist, and a short skirt to the jacket.
  top_suit: {
    slot: 'top', name: 'Suit jacket and tie',
    tags: { is: 'suit jacket', has: ['pinstripes', 'tie', 'shirt', 'collar', 'pocket square', 'long sleeves'], colors: ['brown', 'red tie', 'white shirt'], gender: 'male' },
    lap: 1.3,    // how far his thighs can come up in front of it (see the long coat)
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.184, 0.076, 0.174, 0.07), ring(0.88, 0.162, 0.098, 0.148, 0.092), ring(0.68, 0.19, 0.108, 0.17, 0.1)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 0.6, 1], w: [{ chest: 1 }, { chest: 1 }, { spine: 0.6, hips: 0.4 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m, 0.04);
    },
    paint(g) {
      const cloth = '#8a5f41', dark = '#6c4830', stripe = '#a67a59', shirt = '#f3ead8', tie = '#b8352b';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      for (let i = 1; i < w; i += 4) px(g, x + i, y + 4, 1, 41, stripe);                   // pinstripes
      px(g, x, y, w, 4, dark);
      for (let i = 0; i < 18; i++) {                               // shirt in the V, with lapels
        const half = Math.max(1, Math.round(6 - i * 0.32));
        px(g, F - half, y + 4 + i, half * 2, 1, shirt);
        px(g, F - half - 3, y + 4 + i, 3, 1, dark); px(g, F + half, y + 4 + i, 3, 1, dark);
      }
      px(g, F - 2, y + 5, 4, 3, tie); px(g, F - 1, y + 8, 2, 12, tie);
      px(g, F, y + 22, 1, 26, dark);
      px(g, F - 3, y + 26, 2, 2, dark); px(g, F - 3, y + 33, 2, 2, dark);
      px(g, F + 6, y + 15, 4, 3, shirt);                            // pocket square
      px(g, F - 11, y + 35, 4, 1, dark); px(g, F + 8, y + 35, 4, 1, dark);   // pocket flaps
      px(g, x, y + 45, w, 3, dark);
      fill(g, R.sleeve, cloth);
      for (let i = 1; i < R.sleeve[2]; i += 4) px(g, R.sleeve[0] + i, R.sleeve[1], 1, 27, stripe);
      px(g, R.sleeve[0], R.sleeve[1] + 27, R.sleeve[2], 2, dark); px(g, R.sleeve[0], R.sleeve[1] + 29, R.sleeve[2], 3, shirt);
      fill(g, R.collar, shirt);
    },
  },
  // Pleated slacks, cut a little wide, with a crease. The shoes are one plain colour, like every other shoe:
  // a shoe narrows towards the toe, so a pattern painted across it comes out bent, and it is only a few pixels big in the game.
  legs_slacks: {
    slot: 'legs', name: 'Grey slacks',
    tags: { is: 'slacks', has: ['long trousers', 'flat shoes'], colors: ['light grey', 'black shoes'], gender: 'any' },
    build(m) {
      const seat = [box4(0, WAIST, 0, 0.105, 0.056), box4(0, 0.79, 0, 0.124, 0.076), box4(0, 0.66, 0, 0.142, 0.088)];
      m.skin({ loops: seat, rect: R.leg, vs: [0, 0.1, 0.3], w: { hips: 1 } });
      m.face(seat[2], R.leg, { hips: 1 });
      sides((s, k) => {
        const x = 0.078 * s;
        m.skin({
          loops: [box4(x, 0.68, 0, 0.062, 0.068), box4(x, 0.36, 0, 0.054, 0.058), box4(x, 0.05, 0, 0.05, 0.054)],
          rect: R.leg, w: [{ hips: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        shoe(m, s, k, 0.04, 0.05, 0.15, 0.058, -0.042);
      });
    },
    paint(g) {
      paintTrousers(g, '#8b8478', '#6f695f', '#1f1b1a');
      const [x, y] = R.leg;
      for (const cx of [100, 116]) px(g, cx, y + 3, 1, 26, '#a39c90');                     // a pressed crease, front and back
      px(g, 98, y + 2, 1, 6, '#6f695f'); px(g, 102, y + 2, 1, 6, '#6f695f');               // two pleats under the waistband
    },
  },

  // ======================================================= set 4: a young man in shirt and braces
  face_stubble: {
    slot: 'face', name: 'Stubble',
    tags: { is: 'face', has: ['stubble'], colors: ['dark stubble', 'brown eyes', 'brown eyebrows'], gender: 'male' },
    paint(g, mood, blink) {
      const stubble = '#c09a80', brow = '#3a2a22';
      c(g, -10, 15, 20, 11, stubble); c(g, -5, 14, 10, 1, stubble);     // a shadow over the jaw, the chin and the upper lip
      moodEyes(g, { x: 3, top: 10, w: 4, tall: 2, lid: '#bd8762', pupil: '#4a3020' }, mood, blink);   // half-open eyes under heavy lids
      moodBrows(g, { x: 2, y: 6, w: 7, t: 2, color: brow, tilt: 1 }, mood);   // brows that slant down to the nose
      moodMouth(g, { y: 19, w: 6, color: '#6e3128', rest: (g) => c(g, -3, 19, 6, 1, '#6e3128') }, mood);   // a wide flat mouth
      jawColor(g, 15, stubble, '#a98468');                              // the shadow goes on round the jaw
    },
  },
  // A quiff: short at the back and sides, and a wedge of hair pushed up and forward over the forehead.
  head_quiff: {
    slot: 'head', name: 'Quiff',
    tags: { is: 'quiff', has: ['short hair', 'quiff', 'bare head'], colors: ['blond hair'], gender: 'male' },
    build(m) {
      const H = { head: 1 };
      const swell = [[-0.125, 1.655, 0.165], [0.125, 1.67, 0.16], [0.2, 1.5, 0], [0.148, 1.47, -0.182], [-0.148, 1.47, -0.182], [-0.2, 1.5, 0]];
      const top = [[-0.075, 1.725, 0.09], [0.1, 1.735, 0.085], [0.125, 1.67, -0.03], [0.085, 1.645, -0.14], [-0.085, 1.645, -0.14], [-0.12, 1.665, -0.03]];
      m.skin({ loops: [top, swell, HAIRLINE], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
    },
    paint(g) {
      fill(g, R.hair, '#dcb45e'); fill(g, R.hairTop, '#e8c878');
      px(g, R.hair[0], R.hair[1] + 10, R.hair[2], 10, '#c29a48');
    },
  },
  // A shirt with braces and a tie. The sleeves are rolled up to just above the elbow, so the bare arms come with the part.
  top_braces: {
    slot: 'top', name: 'Shirt and braces',
    tags: { is: 'shirt', has: ['braces', 'tie', 'shirt', 'collar', 'rolled-up sleeves', 'bare arms'], colors: ['white', 'brown tie', 'black braces'], gender: 'male' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.168, 0.072, 0.158, 0.066), ring(0.8, 0.138, 0.086, 0.133, 0.085)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 1], w: [{ chest: 1 }, { chest: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sides((s, k) => {
        m.skin({ // sleeve, ending in a thick roll just above the elbow. It stays with the upper arm, so a bent forearm passes under it
          loops: [box4(0.165 * s, 1.105, 0, 0.036, 0.042), box4(0.211 * s, 0.95, 0, 0.044, 0.048)],
          rect: R.sleeve, w: { ['arm' + k]: 1 },
        });
        m.skin({ // the bare arm, from up inside the sleeve to the wrist
          loops: [box4(0.197 * s, 1.0, 0, 0.024, 0.028), box4(0.225 * s, 0.9, 0, 0.028, 0.03), box4(0.272 * s, 0.7, 0, 0.022, 0.027)],
          rect: R.skin, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.5, ['fore' + k]: 0.5 }, { ['fore' + k]: 1 }],
        });
      });
    },
    paint(g) {
      const shirt = '#f3ead8', fold = '#d6c9b0', brace = '#2f2a2c', tie = '#6b4a2f', clip = '#9a6a3a';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, shirt);
      px(g, F - 6, y + 4, 5, 2, fold); px(g, F + 1, y + 4, 5, 2, fold);     // collar points
      for (const bx of [F - 9, F + 7, x + 40, x + 49]) { px(g, bx, y + 5, 2, 38, brace); px(g, bx, y + 43, 2, 3, clip); }   // braces, front and back
      px(g, F - 2, y + 5, 4, 3, tie); px(g, F - 1, y + 8, 2, 12, tie); px(g, F - 2, y + 20, 4, 11, tie); px(g, F - 1, y + 31, 2, 2, tie);
      px(g, x, y + 46, w, 2, fold);
      fill(g, R.sleeve, shirt); px(g, R.sleeve[0], R.sleeve[1] + 24, R.sleeve[2], 8, fold); px(g, R.sleeve[0], R.sleeve[1] + 24, R.sleeve[2], 1, '#b8ab92');
      fill(g, R.collar, shirt);
    },
  },
  // Wide trousers worn high, in a check, with turn-ups.
  legs_checked: {
    slot: 'legs', name: 'Checked trousers',
    tags: { is: 'trousers', has: ['long trousers', 'wide trousers', 'checks', 'turn-ups', 'flat shoes'], colors: ['brown', 'black shoes'], gender: 'any' },
    build(m) {
      const seat = [box4(0, WAIST, 0, 0.105, 0.056), box4(0, 0.79, 0, 0.124, 0.076), box4(0, 0.66, 0, 0.15, 0.092)];
      m.skin({ loops: seat, rect: R.leg, vs: [0, 0.1, 0.3], w: { hips: 1 } });
      m.face(seat[2], R.leg, { hips: 1 });
      sides((s, k) => {
        const x = 0.08 * s;
        m.skin({
          loops: [box4(x, 0.68, 0, 0.068, 0.074), box4(x, 0.36, 0, 0.064, 0.07), box4(x, 0.045, 0, 0.066, 0.072)],
          rect: R.leg, w: [{ hips: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        shoe(m, s, k, 0.04, 0.045, 0.15, 0.076, -0.042);
      });
    },
    paint(g) {
      const cloth = '#8c6b4c', dark = '#6f5239', light = '#a8855f';
      const [x, y, w, h] = R.leg;
      fill(g, R.leg, cloth);
      for (let i = 2; i < w; i += 8) { px(g, x + i, y, 2, h, dark); px(g, x + i + 4, y, 1, h, light); }
      for (let j = 4; j < h; j += 8) { px(g, x, y + j, w, 2, dark); px(g, x, y + j + 4, w, 1, light); }
      px(g, x, y, w, 2, dark);                                    // waistband
      px(g, x, y + 27, w, 1, dark); px(g, x, y + 28, w, 4, light); // turn-ups
      fill(g, R.shoe, '#1f1b1a');
    },
  },

  // ======================================================= set 5: a woman in a suit and a hat
  face_eyeshadow: {
    slot: 'face', name: 'Blue eyeshadow',
    tags: { is: 'face', has: ['eyeshadow', 'lipstick', 'beauty spot'], colors: ['blue eyeshadow', 'brown eyes', 'red lips'], gender: 'female' },
    paint(g, mood, blink) {
      const red = '#c62f3a';
      moodEyes(g, { x: 3, top: 10, w: 4, tall: 2, lid: '#4f86c6', lidTop: 7, lidW: 5, lash: '#1c1e28', lashUp: true, pupil: '#6b4424' }, mood, blink);   // low wide eyes under a band of eyeshadow
      moodBrows(g, { x: 3, y: 4, w: 6, t: 1, color: '#3a2a22', tilt: 1 }, mood);   // arched brows
      c(g, 6, 15, 1, 1, '#3a2418');                                     // a beauty spot, on one cheek only
      moodMouth(g, { y: 18, w: 8, color: red, lips: true, rest: (g) => {
        c(g, -4, 17, 8, 1, red); c(g, -3, 18, 6, 1, red); both(g, 4, 16, 1, 1, red);   // at rest: a wide closed smile with full lips, turned up at the ends
      } }, mood);
    },
  },
  // ======================================================= eight more faces
  // Each is known by something no other face has, and that is the same in every mood. Like the first eight they are
  // built from a few big pieces with their corners taken off, a second shade in the hair, and no thin outlines.
  face_monocle: {
    slot: 'face', name: 'Monocle',
    tags: { is: 'face', has: ['monocle', 'curled moustache'], colors: ['gold monocle', 'grey moustache', 'grey eyebrows', 'grey eyes'], gender: 'male' },
    paint(g, mood, blink) {
      const gold = '#d2a63a', dark = '#a37c22', grey = '#9aa0a6', shade = '#7c8288';
      moodEyes(g, { x: 3, top: 9, w: 4, tall: 4, cut: true, pupil: '#5a6470' }, mood, blink);
      // the monocle: a round gold ring over one eye, thicker underneath, and a chain down the cheek
      c(g, 3, 7, 4, 1, gold); c(g, 2, 8, 1, 1, gold); c(g, 7, 8, 1, 1, gold); c(g, 1, 9, 1, 4, gold); c(g, 8, 9, 1, 4, gold);
      c(g, 2, 13, 1, 1, dark); c(g, 7, 13, 1, 1, dark); c(g, 3, 14, 4, 1, dark);
      c(g, 9, 13, 1, 1, dark); c(g, 9, 15, 1, 1, gold); c(g, 9, 17, 1, 1, dark); c(g, 9, 19, 1, 1, gold);
      moodBrows(g, { x: 2, y: 5, w: 6, t: 1, color: grey }, mood);
      c(g, -4, 16, 8, 2, grey); both(g, 4, 16, 2, 1, grey); both(g, 6, 15, 1, 1, grey);   // a full moustache, its ends waxed and curled up
      c(g, -3, 17, 6, 1, shade); c(g, -1, 16, 2, 1, SKIN);
      moodMouth(g, { y: 20, w: 4, color: '#7a3a30', rest: (g) => c(g, -2, 20, 4, 1, '#7a3a30') }, mood);
    },
  },
  face_shiner: {
    slot: 'face', name: 'Black eye',
    tags: { is: 'face', has: ['black eye', 'thick eyebrows'], colors: ['purple black eye', 'dark eyebrows', 'brown eyes'], gender: 'male' },
    paint(g, mood, blink) {
      const bruise = '#8a6a9c', deep = '#5f4478';
      // a black eye: a round purple bruise all the way round one eye, darkest underneath
      c(g, 2, 6, 6, 1, bruise); c(g, 1, 7, 8, 6, bruise); c(g, 2, 13, 6, 1, bruise); c(g, 3, 14, 4, 1, bruise);
      c(g, 2, 12, 6, 1, deep); c(g, 3, 13, 4, 1, deep); c(g, 7, 10, 2, 2, deep);
      noseColor(g, '#dc9a78', '#c07f5c');                                // a nose that has been hit a few times
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 4, cut: true, pupil: '#4a3020' }, mood, blink);
      if (mood === 'closed' || mood === 'hurt' || mood === 'laugh' || mood === 'yawn' || blink) c(g, 3, 8, 4, 2, '#a486b4');   // the lid of that eye is bruised too
      moodBrows(g, { x: 2, y: 5, w: 6, t: 2, color: '#33261f' }, mood);  // thick brows
      moodMouth(g, { y: 19, w: 6, color: '#7a3a30', rest: (g) => { c(g, -3, 19, 6, 1, '#7a3a30'); both(g, 3, 20, 1, 1, '#7a3a30'); } }, mood);   // at rest: a wide mouth, the ends turned down
    },
  },
  face_sideburns: {
    slot: 'face', name: 'Sideburns',
    tags: { is: 'face', has: ['sideburns', 'thick eyebrows'], colors: ['red sideburns', 'red eyebrows', 'brown eyes'], gender: 'male' },
    paint(g, mood, blink) {
      const red = '#c2622d', shade = '#9c4a20';
      // whiskers down the sides of the face: narrow at the temple, wide at the jaw, curving in towards the mouth
      both(g, 8, 8, 2, 4, red); both(g, 7, 12, 3, 4, red); both(g, 6, 16, 4, 2, red); both(g, 5, 18, 4, 1, red); both(g, 6, 19, 2, 1, red);
      both(g, 8, 13, 1, 4, shade); both(g, 6, 18, 2, 1, shade);
      for (const [rect, color] of [[R.jaw, red], [R.jawShade, shade]]) px(g, rect[0] + 6, rect[1], rect[2] - 6, 16, color);   // and on back to the ears
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#8a5a2a' }, mood, blink);
      moodBrows(g, { x: 2, y: 6, w: 6, t: 2, color: red }, mood);       // thick brows
      moodMouth(g, { y: 19, w: 6, color: '#8a4638', rest: (g) => { c(g, -3, 19, 6, 1, '#8a4638'); both(g, 3, 18, 1, 1, '#8a4638'); } }, mood);   // at rest: a wide grin
    },
  },
  face_patch: {
    slot: 'face', name: 'Eye patch',
    tags: { is: 'face', has: ['eye patch', 'scar'], colors: ['black eye patch', 'blue eye', 'brown eyebrows'], gender: 'any' },
    paint(g, mood, blink) {
      const scar = '#c07f5c';
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#3f5f8a' }, mood, blink);
      moodBrows(g, { x: 2, y: 6, w: 6, t: 2, color: '#4f3726' }, mood);
      // the patch: a round black pad over one eye and its brow, with a little light on it
      c(g, 3, 6, 4, 1, INK); c(g, 2, 7, 6, 1, INK); c(g, 1, 8, 8, 4, INK); c(g, 2, 12, 6, 1, INK); c(g, 3, 13, 4, 1, INK);
      c(g, 3, 8, 2, 1, '#45454d');
      c(g, 9, 7, 1, 1, INK);                                            // its strap, out to the ear
      c(g, 1, 6, 1, 1, INK); c(g, 0, 5, 1, 1, INK); c(g, -1, 4, 1, 1, INK); c(g, -10, 3, 9, 1, INK);   // and up across the forehead
      c(g, -7, 13, 1, 1, scar); c(g, -6, 14, 1, 1, scar); c(g, -5, 15, 1, 2, scar); c(g, -4, 17, 1, 1, scar);   // a scar down the other cheek
      moodMouth(g, { y: 19, w: 5, color: '#8a4638', rest: (g) => { c(g, -3, 19, 5, 1, '#8a4638'); c(g, 2, 18, 1, 1, '#8a4638'); } }, mood);   // at rest: a one-sided smile
    },
  },
  face_mask: {
    slot: 'face', name: 'Mask',
    tags: { is: 'face', has: ['mask'], colors: ['black mask', 'green eyes', 'brown eyebrows'], gender: 'any' },
    paint(g, mood, blink) {
      // a burglar's mask: a black band over the eyes from ear to ear, cut away over the nose, with a hole for each eye
      c(g, -10, 8, 20, 4, INK); c(g, -9, 7, 18, 1, INK); c(g, -9, 12, 18, 1, INK); c(g, -7, 13, 5, 1, INK); c(g, 2, 13, 5, 1, INK);
      c(g, -1, 12, 2, 1, SKIN);
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 4, cut: true, pupil: '#3f7a4a', line: '#f3e7d6' }, mood, blink);   // (shut, an eye is a pale line in the black)
      moodBrows(g, { x: 3, y: 5, w: 5, t: 1, color: '#5a4030' }, mood);
      moodMouth(g, { y: 19, w: 4, color: '#8a4638', rest: (g) => { c(g, -2, 19, 5, 1, '#8a4638'); c(g, 3, 18, 1, 1, '#8a4638'); c(g, 4, 17, 1, 1, '#8a4638'); } }, mood);   // at rest: a smirk, up at one end
    },
  },
  face_halfmoon: {
    slot: 'face', name: 'Half-moon glasses',
    tags: { is: 'face', has: ['glasses', 'half-moon glasses', 'wrinkles', 'lipstick'], colors: ['gold glasses', 'grey eyebrows', 'grey eyes', 'mauve lips'], gender: 'female' },
    paint(g, mood, blink) {
      const gold = '#d2a63a', dark = '#a37c22', line = '#c58c66';
      both(g, 8, 8, 1, 1, line); both(g, 9, 9, 1, 1, line); both(g, 8, 10, 1, 1, line);   // lines at the corners of the eyes
      both(g, 5, 16, 1, 1, line); both(g, 6, 17, 1, 3, line);           // and from the nose down past the mouth
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 3, lid: '#d9a57e', pupil: '#5a6470' }, mood, blink);   // the eyes look over the glasses
      moodBrows(g, { x: 2, y: 5, w: 5, t: 1, color: '#a8a39a' }, mood);
      // reading glasses low on the nose: flat on top, round underneath, a thick gold rim
      both(g, 2, 12, 6, 2, '#eef3f5'); both(g, 3, 14, 4, 1, '#eef3f5');
      both(g, 1, 12, 1, 2, gold); both(g, 8, 12, 1, 2, gold); both(g, 2, 14, 1, 1, gold); both(g, 7, 14, 1, 1, gold); both(g, 3, 15, 4, 1, dark);
      c(g, -1, 12, 2, 1, gold);                                         // bridge
      moodMouth(g, { y: 19, w: 4, color: '#b0566a', lips: true, rest: (g) => { c(g, -2, 19, 4, 1, '#b0566a'); c(g, -1, 20, 2, 1, '#b0566a'); } }, mood);
    },
  },
  face_liner: {
    slot: 'face', name: 'Eyeliner',
    tags: { is: 'face', has: ['eyeliner', 'dark lips'], colors: ['black eyeliner', 'plum lips', 'grey eyes', 'brown eyebrows'], gender: 'female' },
    paint(g, mood, blink) {
      const ink = '#15141a', plum = '#7a2a4a';
      moodEyes(g, { x: 3, top: 9, w: 5, tall: 4, cut: true, pupil: '#7d8794', lash: ink, lashUp: true }, mood, blink);   // wide eyes under a black line with a long flick
      moodBrows(g, { x: 3, y: 4, w: 4, t: 1, color: '#4a3428' }, mood);   // short brown brows, held high
      moodMouth(g, { y: 19, w: 4, color: plum, lips: true, rest: (g) => { c(g, -2, 18, 1, 1, plum); c(g, 1, 18, 1, 1, plum); c(g, -2, 19, 4, 1, plum); c(g, -1, 20, 2, 1, plum); } }, mood);   // dark lips in the shape of a heart
    },
  },
  face_unibrow: {
    slot: 'face', name: 'Joined eyebrows',
    tags: { is: 'face', has: ['joined eyebrows', 'thick eyebrows', 'lipstick'], colors: ['black eyebrows', 'red lips', 'brown eyes'], gender: 'female' },
    paint(g, mood, blink) {
      const red = '#b3263a';
      both(g, 5, 14, 3, 1, '#e89a80');                                  // warm cheeks
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 5, cut: true, pupil: '#5a3418' }, mood, blink);
      moodBrows(g, { x: 2, y: 5, w: 6, t: 2, color: '#241a17', join: true, hang: true }, mood);   // thick dark brows that meet over the nose and curve down at the ends
      moodMouth(g, { y: 19, w: 6, color: red, lips: true, rest: (g) => { c(g, -3, 18, 6, 1, red); c(g, -2, 19, 4, 1, red); both(g, 1, 17, 1, 1, red); } }, mood);   // full red lips
    },
  },
  // A pillbox hat: a small flat drum on top of the hair. The hair is pinned up in a bun at the back.
  head_pillbox: {
    slot: 'head', name: 'Pillbox hat',
    tags: { is: 'pillbox hat', has: ['hat', 'hat band', 'hair bun'], colors: ['grey hat', 'brown hair'], gender: 'female' },
    build(m) {
      const H = { head: 1 };
      const swell = [[-0.125, 1.615, 0.122], [0.125, 1.615, 0.122], [0.205, 1.5, 0], [0.152, 1.47, -0.187], [-0.152, 1.47, -0.187], [-0.205, 1.5, 0]];
      const top = [[-0.085, 1.67, 0.06], [0.085, 1.67, 0.06], [0.125, 1.66, -0.03], [0.085, 1.64, -0.14], [-0.085, 1.64, -0.14], [-0.125, 1.66, -0.03]];
      m.skin({ loops: [top, swell, HAIRLINE], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
      const bun = [box4(0, 1.52, -0.2, 0.05, 0.04), box4(0, 1.465, -0.215, 0.072, 0.058), box4(0, 1.41, -0.2, 0.05, 0.04)];
      m.skin({ loops: bun, rect: R.hairTop, w: H });
      m.face(bun[0], R.hairTop, H); m.face(bun[2], R.hair, H, () => [R.hair[0] + 4, R.hair[1] + 15]);
      const base = [[-0.088, 1.62, 0.108], [0.088, 1.62, 0.108], [0.146, 1.63, 0], [0.088, 1.625, -0.112], [-0.088, 1.625, -0.112], [-0.146, 1.63, 0]];
      const lid = base.map((p) => [p[0] * 0.96, 1.73, p[2] * 0.96]);
      m.skin({ loops: [lid, base], rect: R.crown, w: H });
      m.face(lid, R.brim, H);
    },
    paint(g) {
      fill(g, R.hair, '#5b3a26'); fill(g, R.hairTop, '#6c4730');
      px(g, R.hair[0], R.hair[1] + 10, R.hair[2], 10, '#4a2e1e');
      fill(g, R.crown, '#9d968d'); px(g, R.crown[0], R.crown[1] + 10, R.crown[2], 6, '#3a3534'); // hat band
      fill(g, R.brim, '#aaa39a');
    },
  },
  // A short fitted jacket: nipped in at the waist with a belt, and flaring out over the hips.
  top_jacket: {
    slot: 'top', name: 'Fitted jacket',
    tags: { is: 'jacket', has: ['jacket', 'collar', 'buttons', 'belt', 'long sleeves'], colors: ['grey', 'black collar', 'black belt'], gender: 'female' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.152, 0.066, 0.144, 0.062), ring(1.0, 0.152, 0.084, 0.138, 0.07),
        ring(0.87, 0.126, 0.08, 0.124, 0.079), ring(0.74, 0.185, 0.12, 0.17, 0.11)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 0.42, 0.74, 1], w: [{ chest: 1 }, { chest: 1 }, { chest: 1 }, { hips: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m, 0.036);
    },
    paint(g) {
      const cloth = '#a59d93', dark = '#877f76', black = '#2a2627';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      px(g, x, y, w, 4, black); px(g, F - 7, y + 4, 6, 3, black); px(g, F + 1, y + 4, 6, 3, black);   // round black collar
      px(g, F, y + 7, 1, 41, dark);
      for (const by of [11, 18, 25]) px(g, F - 1, y + by, 3, 3, black);
      px(g, x, y + 34, w, 3, black); px(g, F - 1, y + 34, 3, 3, '#d9c9a0');                           // belt and buckle
      px(g, x, y + 46, w, 2, dark);
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 28, R.sleeve[2], 4, dark);
      fill(g, R.collar, black);
    },
  },
  // A full skirt: a wide bell down to the calf. The lower legs and the heeled shoes come with the part.
  legs_fullskirt: {
    slot: 'legs', name: 'Full skirt',
    tags: { is: 'skirt', has: ['full skirt', 'bare legs', 'high heels'], colors: ['grey', 'black shoes'], gender: 'female' },
    gait: { knee: 0.25, kick: 0.42, thigh: 0.85, backIn: 0.05 },   // a skirt: low knees when she runs, so the skirt is not thrown up, and a back that stays out from her heels
    build(m) {
      // it swings out sideways from the waist, but stays flat front and back down to 0.58, so it fits inside the long coat and the suit jacket
      const loops = [ring(WAIST, 0.105, 0.056, 0.105, 0.056), ring(0.79, 0.124, 0.076, 0.12, 0.074), ring(0.58, 0.205, 0.116, 0.182, 0.107)];
      m.skin({ loops, rect: R.skirt, us: FRONT_US, vs: [0, 0.1, 0.5], w: { hips: 1 } });
      hang(m, { rings: [loops[2], ring(0.34, 0.3, 0.215, 0.28, 0.205)], rect: R.skirt, vs: [0.5, 1], follow: [0, 0.8] });   // wide enough that only the lower part has to move
      sides((s, k) => {
        const x = 0.075 * s;
        m.skin({
          loops: [box4(x, 0.45, 0, 0.038, 0.04), box4(x, 0.36, 0, 0.036, 0.038), box4(x, 0.05, 0, 0.028, 0.03)],
          rect: R.skinShade, w: [{ ['leg' + k]: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        shoe(m, s, k, 0.036, 0.095, 0.125);
      });
    },
    paint(g) {
      const cloth = '#a59d93', dark = '#877f76', light = '#b6aea4';
      const [x, y, w, h] = R.skirt;
      fill(g, R.skirt, cloth);
      for (let i = 3; i < w; i += 8) { px(g, x + i, y + 7, 1, h - 7, dark); px(g, x + i + 1, y + 12, 2, h - 12, light); }   // soft folds
      px(g, x, y, w, 2, dark); px(g, x, y + h - 2, w, 2, dark);
      fill(g, R.shoe, '#1f1b1a');
    },
  },

  // ======================================================= set 6: a woman dressed for a day out
  face_round: {
    slot: 'face', name: 'Round glasses',
    tags: { is: 'face', has: ['glasses', 'round glasses'], colors: ['black glasses', 'dark eyes', 'brown eyebrows'], gender: 'any' },
    paint(g, mood, blink) {
      const ink = '#1c1a19';
      both(g, 2, 7, 6, 6, ink); both(g, 3, 8, 4, 4, '#ffffff');         // two big frames with white glass
      for (const [cx, cy] of [[2, 7], [7, 7], [2, 12], [7, 12]]) both(g, cx, cy, 1, 1, SKIN);   // corners off: the frames are round
      c(g, -2, 9, 4, 1, ink); both(g, 8, 9, 2, 1, ink);                 // bridge and arms
      moodEyes(g, { x: 3, top: 8, w: 4, tall: 4, glass: true, py: 9, pupil: ink }, mood, blink);   // small dot eyes
      moodBrows(g, { x: 3, y: 5, w: 4, t: 1, color: '#6b4a34' }, mood);   // brows held high
      moodMouth(g, { y: 18, w: 2, color: '#7a3a30', rest: (g) => c(g, -1, 18, 2, 2, '#7a3a30') }, mood);   // at rest: a small pursed mouth
    },
  },
  // Set hair: height on top, a roll over the forehead, and a thick roll that curls under round the sides and back.
  head_curls: {
    slot: 'head', name: 'Rolled hair',
    tags: { is: 'rolled hair', has: ['rolled hair', 'bare head'], colors: ['red hair'], gender: 'female' },
    build(m) {
      const H = { head: 1 };
      const swell = [[-0.13, 1.63, 0.13], [0.13, 1.63, 0.13], [0.225, 1.52, 0], [0.16, 1.48, -0.19], [-0.16, 1.48, -0.19], [-0.225, 1.52, 0]];
      const top = [[-0.09, 1.7, 0.06], [0.09, 1.7, 0.06], [0.13, 1.69, -0.03], [0.09, 1.67, -0.14], [-0.09, 1.67, -0.14], [-0.13, 1.69, -0.03]];
      m.skin({ loops: [top, swell, HAIRLINE], rect: R.hair, w: H });
      m.face(top, R.hairTop, H);
      // the roll: from the right temple, round the back, to the left temple. Out, then tucked under.
      const upper = [[0.13, 1.59, 0.12], swell[2], swell[3], swell[4], swell[5], [-0.13, 1.59, 0.12]];
      const half = [[0.215, 1.44, 0.135], [0.285, 1.42, -0.01], [0.2, 1.4, -0.235]];
      const under = [[0.17, 1.32, 0.09], [0.21, 1.31, -0.01], [0.15, 1.3, -0.17]];
      const mid = [...half, ...mirror(half).reverse()], lower = [...under, ...mirror(under).reverse()];
      const shade = () => [R.hair[0] + 4, R.hair[1] + 15];
      for (let i = 0; i < 5; i++) {
        m.face([upper[i], upper[i + 1], mid[i + 1], mid[i]], i === 2 ? R.hair : R.hairTop, H, i === 2 ? () => [R.hair[0] + 4, R.hair[1] + 4] : undefined);
        m.face([mid[i], mid[i + 1], lower[i + 1], lower[i]], R.hair, H, shade);
      }
      m.face([swell[0], swell[1], [0.115, 1.53, 0.152], [-0.115, 1.53, 0.152]], R.hairTop, H); // the roll over the forehead
    },
    paint(g) {
      fill(g, R.hair, '#a04e2c'); fill(g, R.hairTop, '#b8603a');
      px(g, R.hair[0], R.hair[1] + 10, R.hair[2], 10, '#82391f');
    },
  },
  // A pullover with the shirt collar and cuffs showing.
  top_sweater: {
    slot: 'top', name: 'Sweater',
    tags: { is: 'sweater', has: ['sweater', 'collar', 'long sleeves'], colors: ['blue', 'white collar'], gender: 'any' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.172, 0.074, 0.162, 0.068), ring(0.78, 0.152, 0.094, 0.14, 0.088)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 1], w: [{ chest: 1 }, { chest: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m, 0.04);
    },
    paint(g) {
      const wool = '#34466b', dark = '#27365a', white = '#f3ead8';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, wool);
      px(g, x, y, w, 3, dark);                                    // neck rib
      px(g, F - 7, y + 3, 6, 3, white); px(g, F + 1, y + 3, 6, 3, white); px(g, F - 5, y + 6, 3, 1, white); px(g, F + 2, y + 6, 3, 1, white);   // shirt collar
      px(g, x, y + 42, w, 6, dark);                               // waist rib
      for (let i = 1; i < w; i += 3) px(g, x + i, y + 43, 1, 5, wool);
      fill(g, R.sleeve, wool); px(g, R.sleeve[0], R.sleeve[1] + 25, R.sleeve[2], 4, dark); px(g, R.sleeve[0], R.sleeve[1] + 29, R.sleeve[2], 3, white);
      fill(g, R.collar, white);
    },
  },
  // Capri trousers: tight, and ending on the calf. The bare ankles come with the part.
  legs_capri: {
    slot: 'legs', name: 'Capri trousers',
    tags: { is: 'capri trousers', has: ['capri trousers', 'bare ankles', 'flat shoes'], colors: ['red', 'black shoes'], gender: 'female' },
    build(m) {
      const seat = [box4(0, WAIST, 0, 0.105, 0.056), box4(0, 0.79, 0, 0.122, 0.075), box4(0, 0.66, 0, 0.13, 0.08)];
      m.skin({ loops: seat, rect: R.leg, vs: [0, 0.1, 0.3], w: { hips: 1 } });
      m.face(seat[2], R.leg, { hips: 1 });
      sides((s, k) => {
        const x = 0.075 * s;
        m.skin({
          loops: [box4(x, 0.68, 0, 0.054, 0.058), box4(x, 0.36, 0, 0.042, 0.044), box4(x, 0.23, 0, 0.038, 0.04)],
          rect: R.leg, w: [{ hips: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        m.skin({ loops: [box4(x, 0.26, 0, 0.03, 0.032), box4(x, 0.05, 0, 0.027, 0.029)], rect: R.skinShade, w: { ['shin' + k]: 1 } });
        shoe(m, s, k, 0.04, 0.05, 0.13);
      });
    },
    paint(g) {
      fill(g, R.leg, '#c23b32'); px(g, R.leg[0], R.leg[1], R.leg[2], 2, '#9c2c26'); px(g, R.leg[0], R.leg[1] + 28, R.leg[2], 4, '#9c2c26');
      fill(g, R.shoe, '#1f1b1a');
    },
  },
};

// The sixteen faces: the first eight, and a second set of eight. These are the only faces of travellers and players in the game. (The viewer puts the fourth,
// fifth and sixth on the first three sets, so their order matters: anyone, female, male.)
export const FACES = ['face_freckles', 'face_lashes', 'face_moustache', 'face_round', 'face_cateye', 'face_beard', 'face_stubble', 'face_eyeshadow',
  'face_monocle', 'face_shiner', 'face_sideburns', 'face_patch', 'face_mask', 'face_halfmoon', 'face_liner', 'face_unibrow'];
export const SETS = [
  { head: 'head_hair', face: 'face_freckles', top: 'top_coat', legs: 'legs_trousers' },
  { head: 'head_bob', face: 'face_lashes', top: 'top_blouse', legs: 'legs_skirt' },
  { head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' },
];
// Sets 4 to 6, made from pictures of clothes of the 1950s.
export const SETS_2 = [
  { head: 'head_quiff', face: 'face_stubble', top: 'top_braces', legs: 'legs_checked' },
  { head: 'head_pillbox', face: 'face_eyeshadow', top: 'top_jacket', legs: 'legs_fullskirt' },
  { head: 'head_curls', face: 'face_round', top: 'top_sweater', legs: 'legs_capri' },
];
export const FIRST_TRAVELLER = SETS[0];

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
  for (const p of parts) { if (p.paint) p.paint(g, 'neutral', false); }
  shadeFace(g, outfit.face + ' neutral');
  const material = materialOf(canvas);
  const a = { geometry: m.geometry(), material, canvas, looks: new Map([['neutral', material]]), face: PARTS[outfit.face], faceKey: outfit.face };
  cache.set(key, a);
  return a;
}
function materialOf(canvas) {
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  return new T.MeshLambertMaterial({ map, flatShading: true, side: T.DoubleSide });
}
// The same outfit with the face in another mood, or with the eyes shut for a blink: a copy of the picture with the
// face painted again. It is made the first time it is asked for and kept, and everyone in that outfit shares it.
function look(a, mood, blink) {
  const key = blink ? mood + ' blink' : mood;
  let material = a.looks.get(key);
  if (material) return material;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS;
  const g = canvas.getContext('2d');
  g.drawImage(a.canvas, 0, 0);
  if (a.face) { fill(g, R.face, SKIN); a.face.paint(g, mood, blink); shadeFace(g, a.faceKey + ' ' + key); }
  material = materialOf(canvas);
  a.looks.set(key, material);
  return material;
}

export function makeTraveller(outfit = FIRST_TRAVELLER) {
  const a = assets(outfit), { geometry, material, canvas } = a;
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
  // gait: how this traveller runs. A legs part can ask for its own (each number is explained at the top of run.js).
  const gait = { stride: 1, knee: 1, kick: 1, wide: 0.105, turnout: 0.2, thigh: 1.22, taut: false, ...((PARTS[outfit.legs] && PARTS[outfit.legs].gait) || {}), tail: !!(PARTS[outfit.top] && PARTS[outfit.top].tail) };
  // bones: every bone by its name (bones.head, bones.legL ...), for code that moves him every frame
  const byName = {}; for (const o of bones) byName[o.name] = o;
  const t = { group, mesh, canvas, bone: (name) => bones[BONE_INDEX[name]], bones: byName, triangles: geometry.index.count / 3, outfit, gait, mood: 'neutral', blink: false };
  // setFace('happy') gives his face that mood (one of MOODS). setFace(mood, true) is the same with the eyes shut, for a blink.
  // (moves.js does this by itself for a traveller with a Mover: each move has its mood, and he blinks.)
  t.setFace = (mood = 'neutral', blink = false) => {
    if (!MOODS.includes(mood)) mood = 'neutral';
    if (mood === 'closed' || mood === 'hurt' || mood === 'dizzy' || mood === 'laugh' || mood === 'yawn') blink = false;   // there is nothing to blink with
    if (t.mood === mood && t.blink === blink) return;
    t.mood = mood; t.blink = blink; mesh.material = look(a, mood, blink);
  };
  // the picture of his face in a mood, for a page that shows faces: a canvas of 128 x 128 with the face in its top left corner (40 x 52)
  t.faceCanvas = (mood = 'neutral', blink = false) => look(a, mood, blink).map.image;
  return t;
}

export const SLOTS = ['head', 'face', 'top', 'legs'];
// Is this outfit allowed on a traveller? (Players may wear anything.)
export function travellerMayWear(outfit) {
  const g = new Set(SLOTS.map((k) => PARTS[outfit[k]].tags.gender));
  return !(g.has('female') && g.has('male'));
}
// A random outfit. For a traveller: pick a gender first, then only parts of that gender or 'any'.
export function randomOutfit(forTraveller = true, rnd = Math.random) {
  const gender = rnd() < 0.5 ? 'female' : 'male';
  const outfit = {};
  for (const slot of SLOTS) {
    const ok = Object.keys(PARTS).filter((k) => PARTS[k].slot === slot && (!forTraveller || ['any', gender].includes(PARTS[k].tags.gender)));
    outfit[slot] = ok[Math.floor(rnd() * ok.length)];
  }
  return outfit;
}
