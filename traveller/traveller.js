// The Traveller: one low-polygon character, used for both the station crowd and the player avatars.
//
// This is the model only. There are no animations here. He has a skeleton so he can be animated later.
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
  torso: [0, 52, 64, 48],
  sleeve: [64, 52, 32, 32],
  leg: [96, 52, 32, 32],
  skirt: [0, 100, 64, 28],
  brim: [64, 100, 24, 12],
  crown: [64, 112, 64, 16],
};
// the face plane is painted on a flat area that covers this part of the front view
const FACE_X = 0.16, FACE_Y0 = 1.17, FACE_Y1 = 1.58;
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
  //   us, vs: where each corner and each outline sits in the texture area (0 to 1)
  //   w: the bone weights, one per outline
  skin({ loops, rect, us, vs, w }) {
    const n = loops[0].length, first = [];
    const U = us || Array.from({ length: n + 1 }, (_, i) => i / n);
    loops.forEach((loop, li) => {
      const py = rect[1] + 0.5 + (rect[3] - 1) * (vs ? vs[li] : li / (loops.length - 1));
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
    for (const [S, rect] of [[P, R.skin], [L, R.skinShade]]) {
      m.face([S.faceTop, S.faceCheek, S.sideCheek], rect, H);                 // temple
      m.face([S.faceCheek, S.faceChin, S.sideChin, S.sideCheek], rect, H);    // cheek and jaw
      m.face([S.sideCheek, S.sideChin, S.backChin, S.backMid], R.skinShade, H); // behind the ear
    }
    m.face([L.faceChin, P.faceChin, P.sideChin, L.sideChin], R.skinShade, H); // under the chin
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
  paint(g) { fill(g, R.face, SKIN); fill(g, R.skin, SKIN); fill(g, R.skinShade, SKIN_SHADE); fill(g, R.nose, SKIN); fill(g, R.noseShade, SKIN_SHADE); },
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

// Face paint helpers. A face is paint only, on the flat face plane (40 x 52 units, painted at double size).
// Every face is built the same way, like a drawn cartoon face: two big white eyes with a dark rim and a small pupil,
// a soft shadow round each eye, two brows, a mouth line, and a colour for the nose. Faces are calm: no strong moods.
const eyeAt = (s) => facePx(0.082 * s, 1.415);
const mouthAt = () => facePx(0, 1.275);
function ell(g, cx, cy, rx, ry, color) { g.fillStyle = color; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function line(g, pts, width, color) {                 // a smooth line through three points
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); g.stroke();
}
function eye(g, s, { rx = 4.4, ry = 5.4, rim = '#5a3826', iris = '#7a4a2a', lid = 1.6, lidColor = rim, socket = '#d7a078' }) {
  const [ex, ey] = eyeAt(s);
  ell(g, ex, ey + 0.4, rx + 2, ry + 1.9, socket);      // soft shadow round the eye
  ell(g, ex, ey, rx + 0.7, ry + 0.7, rim);
  ell(g, ex, ey, rx, ry, '#ffffff');
  ell(g, ex, ey + 0.5, 2.8, 3.3, iris); ell(g, ex, ey + 0.5, 1.5, 1.8, '#15131a');
  ell(g, ex - 1.1, ey - 0.9, 0.7, 0.7, '#ffffff');
  g.strokeStyle = lidColor; g.lineWidth = lid; g.lineCap = 'round';   // the upper lid is a thicker line
  g.beginPath(); g.ellipse(ex, ey, rx + 0.5, ry + 0.5, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  return [ex, ey, rx, ry];
}
// A brow over the eye on side s. slope > 0: the end by the nose is lower. slope < 0: it is higher.
function brow(g, s, cx, cy, len, thick, slope, color) {
  g.save(); g.translate(cx, cy); g.rotate(-s * slope); g.fillStyle = color;
  g.fillRect(-len / 2, -thick / 2, len, thick); g.restore();
}
function noseColor(g, light, shade) { fill(g, R.nose, light); fill(g, R.noseShade, shade); }

// long sleeves: shoulder, elbow, cuff
function sleeves(m, cuffWidth = 0.044) {
  sides((s, k) => m.skin({
    loops: [box4(0.165 * s, 1.105, 0, 0.034, 0.04), box4(0.225 * s, 0.9, 0, 0.034, 0.038), box4(0.272 * s, 0.695, 0, cuffWidth, cuffWidth + 0.004)],
    rect: R.sleeve, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.5, ['fore' + k]: 0.5 }, { ['fore' + k]: 1 }],
  }));
}
// trousers: a seat up to the waist, two legs, and wedge shoes
function trousers(m) {
  const seat = [box4(0, 0.86, 0, 0.118, 0.072), box4(0, 0.66, 0, 0.134, 0.082)];
  m.skin({ loops: seat, rect: R.leg, vs: [0, 0.3], w: { hips: 1 } });
  m.face(seat[1], R.leg, { hips: 1 });
  sides((s, k) => {
    const x = 0.075 * s;
    m.skin({
      loops: [box4(x, 0.68, 0, 0.056, 0.06), box4(x, 0.36, 0, 0.044, 0.046), box4(x, 0.05, 0, 0.044, 0.046)],
      rect: R.leg, w: [{ ['leg' + k]: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
    });
    shoe(m, s, k, 0.048, 0.07, 0.15);
  });
}
function shoe(m, s, k, hx, heel, toe) {
  const x = 0.075 * s, foot = { ['foot' + k]: 1 };
  const up = (z, h) => [[x - hx, 0, z], [x + hx, 0, z], [x + hx, h, z], [x - hx, h, z]];
  const loops = [up(-0.06, heel), up(toe, 0.022)];
  m.skin({ loops, rect: R.shoe, w: foot });
  m.face(loops[0], R.shoe, foot); m.face(loops[1], R.shoe, foot);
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
    paint(g) {
      for (const s of [-1, 1]) {
        const [ex, ey, , ry] = eye(g, s, {});
        brow(g, s, ex, ey - ry - 4, 8.5, 2, -0.08, '#6b4a34');
        for (const [dx, dy] of [[-3, 0], [0, 1.5], [3, 0], [-1.5, 3], [1.5, 3.2]]) ell(g, ex + dx + s, ey + ry + 3.2 + dy, 0.55, 0.55, '#b06a44');
      }
      const [mx, my] = mouthAt();
      line(g, [[mx - 6, my - 0.6], [mx, my + 1.4], [mx + 6, my - 0.6]], 1.2, '#7a3a30');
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
  // A plain long coat. Sloping shoulders, then one straight run down to a wider hem.
  top_coat: {
    slot: 'top', name: 'Long coat',
    tags: { is: 'coat', has: ['long coat', 'buttons', 'long sleeves'], colors: ['green'], gender: 'any' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.168, 0.072, 0.158, 0.066), ring(0.6, 0.205, 0.115, 0.178, 0.105)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 1], w: [{ chest: 1 }, { chest: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m);
    },
    paint(g) {
      const cloth = '#6d9186', dark = '#547469', button = '#f0e4c9';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      px(g, x, y, w, 5, dark);
      px(g, F - 6, y + 5, 12, 2, dark); px(g, F - 4, y + 7, 8, 2, dark); px(g, F - 2, y + 9, 4, 2, dark);
      px(g, F, y + 11, 1, 37, dark);
      for (const by of [14, 22, 30, 38]) px(g, F - 4, y + by, 2, 2, button);
      px(g, x, y + 45, w, 3, dark);
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 28, R.sleeve[2], 4, dark);
      fill(g, R.collar, dark);
    },
  },
  legs_trousers: {
    slot: 'legs', name: 'Dark trousers',
    tags: { is: 'trousers', has: ['long trousers', 'flat shoes'], colors: ['dark grey', 'brown shoes'], gender: 'any' },
    build: trousers,
    paint(g) { paintTrousers(g, '#4c4852', '#3a3740', '#3b2d27'); },
  },

  // ======================================================= set 2: a woman
  face_lashes: {
    slot: 'face', name: 'Lashes and red lips',
    tags: { is: 'face', has: ['long lashes', 'lipstick', 'eye shadow', 'beauty mark', 'rosy cheeks'], colors: ['blue eyes', 'red lips', 'black eyebrows'], gender: 'female' },
    paint(g) {
      const ink = '#1c1e28';
      for (const s of [-1, 1]) {
        const [ex0, ey0] = eyeAt(s);
        ell(g, ex0, ey0 - 1.6, 6, 6.4, '#8fb6cf');                                           // eye shadow above the eye
        const [ex, ey, rx, ry] = eye(g, s, { rim: ink, iris: '#2f6f9f', lid: 1.8, socket: 'rgba(0,0,0,0)' });
        line(g, [[ex + s * (rx - 0.5), ey - 3.4], [ex + s * (rx + 1.6), ey - 4.6], [ex + s * (rx + 2.8), ey - 6.6]], 1.1, ink); // lash flick
        line(g, [[ex - s * 4, ey - ry - 4.2], [ex + s * 1, ey - ry - 6], [ex + s * 5, ey - ry - 4.4]], 1, '#2e2320');         // thin arched brow
        ell(g, ex + s * 1.5, ey + ry + 4, 3, 1.7, '#ee9c8a');                                // rosy cheeks
      }
      const [mx, my] = mouthAt();
      ell(g, mx - 1.9, my - 0.9, 2.5, 1.5, '#c62f35'); ell(g, mx + 1.9, my - 0.9, 2.5, 1.5, '#c62f35'); // lips
      ell(g, mx, my + 0.7, 3.8, 1.7, '#dc4247');
      line(g, [[mx - 4.2, my - 0.1], [mx, my + 0.5], [mx + 4.2, my - 0.1]], 0.6, '#8f1f24');
      ell(g, mx - 7.5, my - 3.5, 0.6, 0.6, ink);                                             // beauty mark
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
  // A short fitted blouse with sleeves to the elbow. The bare forearms come with the part.
  top_blouse: {
    slot: 'top', name: 'Blouse',
    tags: { is: 'blouse', has: ['collar', 'buttons', 'short sleeves', 'bare arms'], colors: ['red', 'white collar'], gender: 'female' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.152, 0.066, 0.144, 0.062), ring(1.0, 0.152, 0.082, 0.138, 0.07), ring(0.8, 0.128, 0.08, 0.122, 0.076)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 0.45, 1], w: [{ chest: 1 }, { chest: 1 }, { chest: 1 }, { spine: 0.6, hips: 0.4 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sides((s, k) => {
        m.skin({ // sleeve, ending in a wide cuff at the elbow
          loops: [box4(0.152 * s, 1.105, 0, 0.034, 0.04), box4(0.215 * s, 0.925, 0, 0.046, 0.05)],
          rect: R.sleeve, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.6, ['fore' + k]: 0.4 }],
        });
        m.skin({ // forearm
          loops: [box4(0.2 * s, 0.98, 0, 0.026, 0.028), box4(0.225 * s, 0.9, 0, 0.026, 0.028), box4(0.272 * s, 0.7, 0, 0.021, 0.026)],
          rect: R.skin, w: [{ ['arm' + k]: 1 }, { ['arm' + k]: 0.5, ['fore' + k]: 0.5 }, { ['fore' + k]: 1 }],
        });
      });
    },
    paint(g) {
      const cloth = '#d9604f', dark = '#b54a3c', white = '#f6eede';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      px(g, x, y, w, 4, white);                                   // round white collar
      px(g, F - 7, y + 4, 14, 3, white); px(g, F - 5, y + 7, 4, 2, white); px(g, F + 1, y + 7, 4, 2, white);
      px(g, F, y + 9, 1, 39, dark);
      for (const by of [14, 24, 34]) px(g, F - 1, y + by, 2, 2, white);
      px(g, x, y + 44, w, 4, dark);                               // waistband
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 26, R.sleeve[2], 6, white);
      fill(g, R.collar, white);
    },
  },
  // A skirt to below the knee. The stockinged lower legs and the shoes come with the part.
  legs_skirt: {
    slot: 'legs', name: 'Skirt',
    tags: { is: 'skirt', has: ['pleats', 'bare legs', 'flat shoes'], colors: ['blue', 'red shoes'], gender: 'female' },
    build(m) {
      m.skin({ loops: [ring(0.86, 0.118, 0.072, 0.114, 0.07), ring(0.4, 0.215, 0.135, 0.195, 0.125)], rect: R.skirt, us: FRONT_US, w: [{ hips: 1 }, { hips: 1 }] });
      sides((s, k) => {
        const x = 0.075 * s;
        m.skin({
          loops: [box4(x, 0.5, 0, 0.038, 0.04), box4(x, 0.36, 0, 0.036, 0.038), box4(x, 0.05, 0, 0.03, 0.032)],
          rect: R.skinShade, w: [{ ['leg' + k]: 1 }, { ['leg' + k]: 0.5, ['shin' + k]: 0.5 }, { ['shin' + k]: 1 }],
        });
        shoe(m, s, k, 0.04, 0.06, 0.13);
      });
    },
    paint(g) {
      const cloth = '#34476b', dark = '#27375a';
      fill(g, R.skirt, cloth);
      for (let x = 5; x < R.skirt[2]; x += 8) px(g, R.skirt[0] + x, R.skirt[1] + 4, 1, 24, dark); // pleats
      px(g, R.skirt[0], R.skirt[1], R.skirt[2], 3, dark); px(g, R.skirt[0], R.skirt[1] + 26, R.skirt[2], 2, dark);
      fill(g, R.shoe, '#7a2b2b');
    },
  },

  // ======================================================= set 3: someone with a hat
  face_moustache: {
    slot: 'face', name: 'Moustache',
    tags: { is: 'face', has: ['moustache', 'thick eyebrows', 'red nose'], colors: ['black moustache', 'black eyebrows', 'dark eyes', 'red nose'], gender: 'male' },
    paint(g) {
      const hair = '#2b2420';
      noseColor(g, '#e0764a', '#c65f3b');
      for (const s of [-1, 1]) {
        const [ex, ey, , ry] = eye(g, s, { ry: 4.6, iris: '#2a2320' });
        brow(g, s, ex, ey - ry - 3.2, 10, 3, 0.12, hair);
      }
      const [mx, my] = mouthAt();
      g.fillStyle = hair;                                                                   // moustache: two wings from under the nose
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(mx, my - 6); g.quadraticCurveTo(mx + s * 6, my - 7.5, mx + s * 10.5, my - 1.5);
        g.quadraticCurveTo(mx + s * 5, my - 3, mx, my - 2.2); g.fill();
      }
      line(g, [[mx - 3.5, my + 0.6], [mx, my + 0.8], [mx + 3.5, my + 0.6]], 1.1, '#7a3a30');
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
  // A suit jacket with a shirt and tie.
  top_suit: {
    slot: 'top', name: 'Suit jacket and tie',
    tags: { is: 'suit jacket', has: ['tie', 'shirt', 'collar', 'pocket square', 'long sleeves'], colors: ['brown', 'red tie', 'white shirt'], gender: 'male' },
    build(m) {
      const loops = [ring(1.175, 0.045, 0.04, 0.045, 0.04), ring(1.125, 0.18, 0.074, 0.17, 0.068), ring(0.68, 0.19, 0.105, 0.17, 0.098)];
      m.skin({ loops, rect: R.torso, us: FRONT_US, vs: [0, 0.1, 1], w: [{ chest: 1 }, { chest: 1 }, { hips: 1 }] });
      m.face(loops[0], R.collar, { chest: 1 });
      sleeves(m, 0.04);
    },
    paint(g) {
      const cloth = '#8a5f41', dark = '#6c4830', shirt = '#f3ead8', tie = '#b8352b';
      const [x, y, w] = R.torso, F = frontMid(R.torso);
      fill(g, R.torso, cloth);
      px(g, x, y, w, 4, dark);
      for (let i = 0; i < 18; i++) {                               // shirt in the V, with lapels
        const half = Math.max(1, Math.round(6 - i * 0.32));
        px(g, F - half, y + 4 + i, half * 2, 1, shirt);
        px(g, F - half - 2, y + 4 + i, 2, 1, dark); px(g, F + half, y + 4 + i, 2, 1, dark);
      }
      px(g, F - 2, y + 5, 4, 3, tie); px(g, F - 1, y + 8, 2, 12, tie);
      px(g, F, y + 22, 1, 26, dark);
      px(g, F - 3, y + 27, 2, 2, dark); px(g, F - 3, y + 36, 2, 2, dark);
      px(g, F + 6, y + 16, 4, 2, shirt);                            // pocket square
      px(g, x, y + 45, w, 3, dark);
      fill(g, R.sleeve, cloth); px(g, R.sleeve[0], R.sleeve[1] + 29, R.sleeve[2], 3, shirt); px(g, R.sleeve[0], R.sleeve[1] + 27, R.sleeve[2], 2, dark);
      fill(g, R.collar, shirt);
    },
  },
  legs_slacks: {
    slot: 'legs', name: 'Grey slacks',
    tags: { is: 'slacks', has: ['long trousers', 'flat shoes'], colors: ['light grey', 'black shoes'], gender: 'any' },
    build: trousers,
    paint(g) { paintTrousers(g, '#8b8478', '#6f695f', '#1f1b1a'); },
  },
};

export const SETS = [
  { head: 'head_hair', face: 'face_freckles', top: 'top_coat', legs: 'legs_trousers' },
  { head: 'head_bob', face: 'face_lashes', top: 'top_blouse', legs: 'legs_skirt' },
  { head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' },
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
  canvas.width = canvas.height = ATLAS * 2;   // painted at double size, so the faces can have round eyes
  const g = canvas.getContext('2d');
  g.scale(2, 2);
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
