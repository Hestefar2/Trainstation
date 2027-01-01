// The Traveller's moves: everything he does that is not walking or running. They are made for the minigames.
//
//   const mover = new Mover(traveller, runner);     // runner: his Runner from run.js, if he has one
//   mover.play('wave');                              // at any moment, also in the middle of another move
//   every frame:   runner.update(seconds);   mover.update(seconds);      // the mover after the runner
//
// A move that only uses his arms or his head plays on top of whatever his legs are doing: he can wave while he
// walks or runs. A move that uses his whole body is for when he stands. If he is sent off while one plays, his
// legs go with the Runner at once and his arms and head finish the move.
// When a move is over he stands exactly as the model was built, and from then on nothing is worked out.
//
// Nothing is made new while a move plays: the answers of the sums are written into a few objects that are used
// again and again.
//
// HOW A MOVE IS WRITTEN. A move is a short list of poses, each with a time (MOVES, at the end of this file).
// Between two poses he goes smoothly from the one to the other. A pose only says what is different from
// standing, in metres and radians. Sideways is always measured outwards, for both arms and both feet, so a pose
// for the left side is the same numbers as for the right.
//   the body   hip: [x, y, z]   the hips, from where they are when he stands (x to his left, y up, z forward)
//              up               the whole of him off the floor, for a jump
//              lean, turn, tip  the hips lean forward, turn to his left, tip to his left
//              bend, twist, sway  the same three for his back, on top of the hips
//              spin             all of him turned round on the spot
//   the head   nod, look, tilt  down, to his left, ear to his left shoulder
//   a foot     fL, fR: [out, forward, lift, toes, turn]   from where the foot stands: further out, further
//              forward, off the floor, toes pointed down, toes turned out. The knee bends by itself.
//   a hand     L, R: [out, y, z]   where the wrist is, as if he stood upright: it goes with his chest when he
//              bends. ([0.27, 0.7, 0] is where it hangs. The shoulder is at [0.17, 1.1, 0], the arm is 0.41 long.)
//              eL, eR: [out, up, forward]   the way the elbow points
//              gL, gR: [out, up, forward]   the way the fingers point      pL, pR: the way the palm faces
//              holdL, holdR: [out, y, z]    the wrist at a point that stays where it is whatever his body does
//              (a point on the floor, on his knee, on a lever). Measured in his own space, from his feet.
//              hangL, hangR: 1 lets the arm point the same way when he bends over, so it dangles
// A part of him that a pose does not speak of is left alone: it stands as built, or goes with the walk.
//
// Clothes set limits, as they do when he runs (`gait` in traveller.js): a narrow skirt keeps the feet close
// together and the steps short, and a foot in the air is carried no higher than the thigh may come up.
import { Euler, Matrix4, Quaternion, Vector3 } from './vendor/three.module.js';
import { BONES, PARTS } from './traveller.js';
import { standOn, STANDING } from './run.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- the body, from the skeleton in traveller.js
const JOINT = Object.fromEntries(BONES.map(([name, , x, y, z]) => [name, [x, y, z]]));   // where each joint is when he stands
const HIP = JOINT.hips[1], HIP_X = JOINT.legL[0];
const SHOULDER = JOINT.armL, ELBOW = JOINT.foreL, WRIST = JOINT.handL;
const UPPER = [ELBOW[0] - SHOULDER[0], ELBOW[1] - SHOULDER[1]], FORE = [WRIST[0] - ELBOW[0], WRIST[1] - ELBOW[1]];   // (outwards, up)
const ARM_LEN = Math.hypot(WRIST[0] - SHOULDER[0], WRIST[1] - SHOULDER[1]);   // from the shoulder to the wrist, as it hangs
// the elbow bends around the line across him. With the elbow bent by an angle, the wrist is this far from the shoulder:
//   distance squared = REACH_0 + REACH_1 * cos(angle)
const REACH_0 = (UPPER[0] + FORE[0]) ** 2 + UPPER[1] ** 2 + FORE[1] ** 2, REACH_1 = 2 * UPPER[1] * FORE[1];
const ELBOW_MOST = 2.2;                                     // the most the elbow bends (radians): more pinches the sleeve
const ARM_MIN = Math.sqrt(REACH_0 + REACH_1 * Math.cos(ELBOW_MOST));
const WRIST_MOST = 0.8;                                     // the most the hand bends away from the line of the forearm: more and it comes out through the side of the cuff
const STANCE = 0.26;                                        // the furthest from the middle of him a foot is put down in a move
// What the clothes allow. All of these were found by trying every top with every legs part (and every head),
// and looking for surfaces that cut through each other.
const LAP_MOST = 1.6;                                       // how far a thigh can come up against the hips (radians). A long top allows less: `lap` in traveller.js
const TUCK = 0.15;                                          // and how gently he comes up against that
const BEND_MOST = 0.5, TWIST_MOST = 0.5;                    // the most his back bends forward or back, and twists
const NOD_MOST = 0.28, TILT_MOST = 0.24;                    // the most his head nods down, and tilts to a side: more and his jaw is in his collar
const BACK_IN = 0.12;                                       // a coat over a skirt: the most the coat swings in under him at the back

// ---------------------------------------------------------------- a pose: one number for each of these
const NAMES = [
  'body', 'head', 'armL', 'armR',                           // how much of each part of him the move has (0: it leaves that part alone)
  'up', 'hipX', 'hipY', 'hipZ', 'lean', 'turn', 'tip', 'bend', 'twist', 'sway', 'spin', 'seat',
  'nod', 'look', 'tilt',
  'fxL', 'fzL', 'fyL', 'fpL', 'fwL', 'fxR', 'fzR', 'fyR', 'fpR', 'fwR',
];
// an arm: the way it points from the shoulder (lift: up from hanging, side: round from forward to outwards), how
// far the wrist is from the shoulder (reach, 1 is a straight arm), the way the elbow points (e), how much it
// dangles (hang), how much it is held at a point (at, p), and the hand: how much it is turned (hand), the way
// the fingers point (g) and the palm faces (n)
const ARM = ['lift', 'side', 'reach', 'ex', 'ey', 'ez', 'hang', 'at', 'px', 'py', 'pz', 'hand', 'gx', 'gy', 'gz', 'nx', 'ny', 'nz'];
for (const k of ['L', 'R']) for (const a of ARM) NAMES.push(a + k);
const N = NAMES.length, I = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const ARM_L = I.liftL, ARM_R = I.liftR, FOOT_L = I.fxL, FOOT_R = I.fxR;

// standing
const REST = new Float32Array(N);
const REST_LIFT = Math.acos(-(WRIST[1] - SHOULDER[1]) / ARM_LEN);
for (const o of [ARM_L, ARM_R]) { REST[o] = REST_LIFT; REST[o + 1] = Math.PI / 2; REST[o + 2] = 1; REST[o + 3] = 0.15; REST[o + 4] = -0.35; REST[o + 5] = -1; REST[o + 13] = -1; REST[o + 15] = -1; }

const DANGLING = REST.slice(); DANGLING[ARM_L + 6] = DANGLING[ARM_R + 6] = 1;   // both arms hanging straight down from the shoulders
// the same pose for the other side: left and right change places, and what is measured to his left turns round
const SWAP = NAMES.map((n) => I[n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n]);
const SIGN = NAMES.map((n) => (['hipX', 'turn', 'tip', 'twist', 'sway', 'spin', 'look', 'tilt'].includes(n) ? -1 : 1));

// ---------------------------------------------------------------- from the written pose to the numbers
const BODY_WORDS = ['up', 'lean', 'turn', 'tip', 'bend', 'twist', 'sway', 'spin', 'seat'], HEAD_WORDS = ['nod', 'look', 'tilt'];
function poseOf(written, name) {
  const P = REST.slice();
  for (const [word, v] of Object.entries(written)) {
    const k = word.slice(-1), o = k === 'L' ? ARM_L : ARM_R, f = k === 'L' ? FOOT_L : FOOT_R;
    if (BODY_WORDS.includes(word)) { P[I[word]] = v; P[I.body] = 1; }
    else if (HEAD_WORDS.includes(word)) { P[I[word]] = v; P[I.head] = 1; }
    else if (word === 'hip') { P[I.hipX] = v[0]; P[I.hipY] = v[1]; P[I.hipZ] = v[2]; P[I.body] = 1; }
    else if (word === 'fL' || word === 'fR') { for (let i = 0; i < 5; i++) P[f + i] = v[i] || 0; P[I.body] = 1; }
    else if (word === 'L' || word === 'R') {               // where the wrist is: the way the arm points, and how far it reaches
      const x = v[0] - SHOULDER[0], y = v[1] - SHOULDER[1], z = v[2], far = Math.hypot(x, y, z);
      P[o] = Math.acos(clamp(-y / far, -1, 1)); P[o + 1] = Math.atan2(x, z); P[o + 2] = Math.min(1, far / ARM_LEN);
    }
    else if (word === 'eL' || word === 'eR') { P[o + 3] = v[0]; P[o + 4] = v[1]; P[o + 5] = v[2]; }
    else if (word === 'hangL' || word === 'hangR') P[o + 6] = v;
    else if (word === 'holdL' || word === 'holdR') { P[o + 7] = 1; P[o + 8] = v[0]; P[o + 9] = v[1]; P[o + 10] = v[2]; }
    else if (word === 'gL' || word === 'gR') { P[o + 11] = 1; P[o + 12] = v[0]; P[o + 13] = v[1]; P[o + 14] = v[2]; }
    else if (word === 'pL' || word === 'pR') { P[o + 11] = 1; P[o + 15] = v[0]; P[o + 16] = v[1]; P[o + 17] = v[2]; }
    else throw new Error(`The move "${name}" has a pose with "${word}", and there is no such thing.`);
    if (word !== 'fL' && word !== 'fR' && (k === 'L' || k === 'R')) P[k === 'L' ? I.armL : I.armR] = 1;
  }
  return P;
}
// how he gets from one pose to the next
const EASE = {
  smooth: (k) => k * k * (3 - 2 * k),                       // sets off gently and arrives gently
  in: (k) => k * k,                                         // sets off gently and arrives at full speed (falling)
  out: (k) => 1 - (1 - k) * (1 - k),                        // sets off at full speed and arrives gently (thrown up)
  line: (k) => k,                                           // the same speed all the way
  snap: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, // arrives fast, goes a little too far and comes back
};
const EASES = Object.keys(EASE), EASE_FN = EASES.map((k) => EASE[k]);

// A move as it is played: every pose as a row of numbers.
//   time: how long it is.   in, out: how long he takes to get into it and to get back to standing.
//   loop: [from, to]: it goes round between these two times until it is released. (The same time twice: it waits there.)
//   marks: moments a game wants to know about (the ball leaves the hand, the hammer lands), by name.
function compile(name, { keys, loop = null, marks = {}, in: fadeIn = 0.18, out: fadeOut = 0.25, group = '' }) {
  const times = new Float64Array(keys.length), eases = new Uint8Array(keys.length), poses = keys.map(([, written]) => poseOf(written, name));
  keys.forEach(([time, , ease = 'smooth'], i) => {
    if (i && time <= keys[i - 1][0]) throw new Error(`The move "${name}": the poses must be in the order of their times.`);
    if (!(ease in EASE)) throw new Error(`The move "${name}": there is no "${ease}".`);
    times[i] = time; eases[i] = EASES.indexOf(ease);
  });
  // the way round the arm points is an angle: from one pose to the next it takes the short way
  for (const o of [ARM_L, ARM_R]) for (let i = 1; i < poses.length; i++) {
    while (poses[i][o + 1] - poses[i - 1][o + 1] > Math.PI) poses[i][o + 1] -= 2 * Math.PI;
    while (poses[i][o + 1] - poses[i - 1][o + 1] < -Math.PI) poses[i][o + 1] += 2 * Math.PI;
  }
  const time = times[times.length - 1];
  if (loop && (loop[0] < 0 || loop[1] > time || loop[0] > loop[1])) throw new Error(`The move "${name}": the loop does not fit.`);
  return { name, group, time, times, eases, poses, loop, marks, in: fadeIn, out: fadeOut };
}
// the pose of a move at one moment, written into `out`
function sample(m, time, out, mirror) {
  const T = m.times, n = T.length;
  let i = 0;
  if (time >= T[n - 1]) i = n - 1; else while (i < n - 1 && T[i + 1] <= time) i++;
  const a = m.poses[i];
  if (i === n - 1 || time <= T[i]) { for (let c = 0; c < N; c++) out[c] = a[c]; }
  else {
    const b = m.poses[i + 1], k = EASE_FN[m.eases[i + 1]]((time - T[i]) / (T[i + 1] - T[i]));
    for (let c = 0; c < N; c++) out[c] = a[c] + (b[c] - a[c]) * k;
  }
  if (mirror) { for (let c = 0; c < N; c++) MIRRORED[c] = out[SWAP[c]] * SIGN[c]; out.set(MIRRORED); }
}
const MIRRORED = new Float32Array(N), TARGET = new Float32Array(N);
// turned right round is the same as not turned: when a move ends, he does not turn back
const unwound = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// ---------------------------------------------------------------- from the numbers to the bones
const E = new Euler(0, 0, 0, 'YXZ'), M = new Matrix4();
const V = new Vector3(), D = new Vector3(), W = new Vector3(), E1 = new Vector3(), E3 = new Vector3(), POLE = new Vector3(), HINGE = new Vector3(), F3 = new Vector3();
const G = new Vector3(), PALM = new Vector3(), THIRD = new Vector3(), FORE_DIR = new Vector3(), CHEST = new Vector3(), SHOULDER_L = new Vector3(), SHOULDER_R = new Vector3();
const Q = new Quaternion(), Q2 = new Quaternion(), CHEST_Q = new Quaternion(), FROM_CHEST = new Quaternion(), FROM_HIPS = new Quaternion();
const UPPER_Q = new Quaternion(), FORE_Q = new Quaternion(), HAND_Q = new Quaternion(), AS_BUILT = new Quaternion();
// turned to his left (yaw), then leaning forward (pitch), then tipped to his left (roll)
const turned = (q, yaw, pitch, roll) => q.setFromEuler(E.set(pitch, yaw, -roll));
// the turn that takes the three lines x, y, z (square to each other) to where they are now
const fromLines = (q, x, y, z) => q.setFromRotationMatrix(M.makeBasis(x, y, z));
// the hand as built, for each side: the way the fingers point, the way the palm faces, and the line square to both
const HAND_AS_BUILT = {};
for (const s of [1, -1]) {
  const g = new Vector3(s * FORE[0], FORE[1], 0).normalize();   // along the forearm
  const p = new Vector3(s * FORE[1], -FORE[0], 0).normalize();  // towards his thigh, square to the fingers
  HAND_AS_BUILT[s] = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(g, p, new Vector3().crossVectors(g, p))).invert();
}

const FOOT_A = { x: 0, z: 0, yaw: 0, lift: 0, pitch: 0, down: true, used: 0 }, FOOT_B = { x: 0, z: 0, yaw: 0, lift: 0, pitch: 0, down: true, used: 0 };
function footFrom(P, o, s, gait, spin, out) {
  const wide = gait.taut ? gait.wide : STANCE;
  const x = s * clamp(HIP_X + P[o], STANDING.near, Math.max(wide, HIP_X)), z = P[o + 1] * gait.stride;
  const c = Math.cos(spin), n = Math.sin(spin);
  out.x = x * c + z * n; out.z = -x * n + z * c;
  out.yaw = s * P[o + 4] + spin;
  out.lift = Math.max(0, P[o + 2] + P[I.up]); out.pitch = P[o + 3]; out.down = out.lift < 1e-4;
  return out;
}

// The hips, the legs, the cloth over the legs and the back.
// `lap`: how far his thighs can come up against his hips in the clothes he has on.
function poseBody(t, P, hems, lap) {
  const B = t.bones, gait = t.gait || STANDING.plain, hips = B.hips;
  const spin = P[I.spin], yaw = P[I.turn] + spin, c = Math.cos(spin), n = Math.sin(spin);
  const x = P[I.hipX] * c + P[I.hipZ] * n, y = HIP + P[I.hipY] + P[I.up], z = -P[I.hipX] * n + P[I.hipZ] * c;
  const near = gait.squat ? STANDING.leg * Math.cos(gait.squat / 2) : 0;   // a narrow skirt: the knees only bend so far, so the hips stay higher
  const tip = gait.taut ? clamp(P[I.tip], -TIP_TAUT, TIP_TAUT) : P[I.tip];   // and the hips cannot tip over the legs, or a knee comes out through its side
  let lean = P[I.lean], bend = P[I.bend];
  turned(Q, yaw, lean, tip); hips.quaternion.copy(Q);
  let thighs = standOn(t, footFrom(P, FOOT_L, 1, gait, spin, FOOT_A), footFrom(P, FOOT_R, -1, gait, spin, FOOT_B), x, y, z, near);
  // His thighs only come up so far against his hips, or they come out through the front of what he has on. When
  // a pose asks for more (he crouches, he sits), his hips roll back under him and his back bends forward instead.
  const d = Math.max(thighs.L, thighs.R) - lap, over = d <= -TUCK ? 0 : d >= TUCK ? d : ((d + TUCK) * (d + TUCK)) / (4 * TUCK);
  if (over > 0) {
    lean -= over; bend = Math.max(bend, Math.min(bend + over, BEND_MOST));
    turned(Q, yaw, lean, tip); hips.quaternion.copy(Q);
    thighs = standOn(t, footFrom(P, FOOT_L, 1, gait, spin, FOOT_A), footFrom(P, FOOT_R, -1, gait, spin, FOOT_B), x, y, z, near);
  }
  // Cloth that hangs over the legs, as in run.js: a leg pushes the cloth in front of it forward and the cloth
  // behind it back, and otherwise the cloth hangs straight down.
  FROM_HIPS.copy(hips.quaternion).invert();
  V.set(0, -1, 0).applyQuaternion(FROM_HIPS); const hang = Math.atan2(V.z, -V.y);
  let fl = Math.max(hang, further(thighs.L, hems && hems.FL)), bl = Math.min(hang, thighs.L);
  let fr = Math.max(hang, further(thighs.R, hems && hems.FR)), br = Math.min(hang, thighs.R);
  // A narrow skirt is one tube around both legs. Its front goes with the leg that is furthest forward, and its
  // back with the leg that is furthest back, also when that leg is forward: when she sits, the tube lies along her thighs.
  if (gait.taut) { fl = fr = Math.max(fl, fr); bl = br = Math.min(thighs.L, thighs.R); }
  // A coat over a skirt: the back of the coat cannot swing in under him, the skirt is there.
  if (hems && hems.layered) { bl = Math.min(bl, BACK_IN); br = Math.min(br, BACK_IN); }
  // Here he can also be low, or sit on something (`seat`: how high it is): the floor or the seat pushes the cloth too.
  const ground = gait.taut ? FLOOR : Math.max(FLOOR, P[I.seat]);
  if (hems && hips.position.y - ground < hems.low) {
    fl = overFloor(hems.FL, fl, 1, hips, 1, ground); bl = overFloor(hems.BL, bl, -1, hips, 1, ground);
    fr = overFloor(hems.FR, fr, 1, hips, -1, ground); br = overFloor(hems.BR, br, -1, hips, -1, ground);
    if (gait.taut) { fl = fr = Math.max(fl, fr); bl = br = Math.min(bl, br); }
  }
  B.clothFL.quaternion.set(-Math.sin(fl / 2), 0, 0, Math.cos(fl / 2)); B.clothBL.quaternion.set(-Math.sin(bl / 2), 0, 0, Math.cos(bl / 2));
  B.clothFR.quaternion.set(-Math.sin(fr / 2), 0, 0, Math.cos(fr / 2)); B.clothBR.quaternion.set(-Math.sin(br / 2), 0, 0, Math.cos(br / 2));
  // the back
  bend = clamp(bend, -BEND_MOST, BEND_MOST); const twist = clamp(P[I.twist], -TWIST_MOST, TWIST_MOST) * 0.5, sway = P[I.sway] * 0.5;
  turned(Q, twist, bend * 0.55, sway); B.spine.quaternion.copy(Q);
  turned(Q, twist, bend * 0.45, sway); B.chest.quaternion.copy(Q);
}
const TIP_TAUT = 0.08;
// Cloth that only goes part of the way with its bone (the hem of a wide skirt, see `follow` in traveller.js) falls
// behind a thigh that comes up high, and the thigh would come through it. So from about 40 degrees on the bone is
// turned further than the thigh, by as much as it takes for the hem to be where the thigh points.
function further(a, hem) {
  if (!hem || hem.f >= 1 || a <= 0.7) return a;
  return a + smooth((a - 0.7) / 0.4) * Math.asin(Math.min(1, ((1 - hem.f) / hem.f) * Math.sin(Math.min(a, Math.PI))));
}
// Cloth never goes under the floor (or under what he sits on: `floor` is how high that is). `hem` is the lowest
// edge of one of the four pieces of cloth, measured from the hip joint it turns at. If the edge would be under
// the floor with the cloth turned by `a`, the cloth is turned on, forward (way 1) or back (way -1), until the
// edge is on the floor.
const FLOOR = 0.012;
function overFloor(hem, a, way, hips, s, floor) {
  if (!hem) return a;
  const q = hips.quaternion, up = 1 - 2 * (q.x * q.x + q.z * q.z), fwd = 2 * (q.y * q.z - q.w * q.x);   // how much of the hips' own up and forward is up
  const joint = hips.position.y + 2 * (q.x * q.y + q.w * q.z) * s * HIP_X;
  const C = up * hem.y + fwd * hem.z, S = up * hem.z - fwd * hem.y, R = Math.hypot(C, S);
  const need = (floor - joint - (1 - hem.f) * C) / hem.f;   // the height of the edge is C cos(a) + S sin(a) above the joint, and has to be this
  if (C * Math.cos(a) + S * Math.sin(a) >= need) return a;
  const best = Math.atan2(S, C);
  if (need >= R) return best;
  const half = Math.acos(need / R);
  let to = way > 0 ? best - half : best + half;
  while (way > 0 && to < a) to += 2 * Math.PI;
  while (way < 0 && to > a) to -= 2 * Math.PI;
  return Math.abs(to - a) > Math.PI ? a : to;
}
// the lowest edges of the cloth of one traveller, measured once from his mesh (travellers in the same clothes share it)
const HEMS = new WeakMap();
function hemsOf(t) {
  const g = t.mesh && t.mesh.geometry;
  if (!g) return null;
  if (HEMS.has(g)) return HEMS.get(g);
  const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const hems = { low: 0, layered: false }; let any = false, least = 1, most = 0;
  for (const k of ['FL', 'BL', 'FR', 'BR']) {
    const bone = BONES.findIndex((b) => b[0] === 'cloth' + k); let far = 0; hems[k] = null;
    for (let i = 0; i < pos.count; i++) for (let j = 0; j < 2; j++) {
      const f = j ? sw.getY(i) : sw.getX(i);
      if ((j ? si.getY(i) : si.getX(i)) !== bone || f <= 0) continue;
      const y = pos.getY(i) - HIP, z = pos.getZ(i), d = Math.hypot(y, z);
      least = Math.min(least, f); most = Math.max(most, f);
      if (d > far) { far = d; hems[k] = { y, z, f }; any = true; }
    }
    hems.low = Math.max(hems.low, far + 0.03);
  }
  hems.layered = most - least > 0.01;                  // two things hang over his legs (a coat over a skirt): they go with the bones by different amounts
  HEMS.set(g, any ? hems : null);
  return HEMS.get(g);
}

// Where his chest is, in his own space: the arms need it. (From the bones as they are now, whoever posed them.)
const SPINE_UP = JOINT.spine[1] - JOINT.hips[1], CHEST_UP = JOINT.chest[1] - JOINT.spine[1], SHOULDER_UP = SHOULDER[1] - JOINT.chest[1];
function findChest(B) {
  CHEST_Q.copy(B.hips.quaternion);
  CHEST.set(0, SPINE_UP, 0).applyQuaternion(CHEST_Q).add(B.hips.position);
  CHEST_Q.multiply(B.spine.quaternion);
  CHEST.add(V.set(0, CHEST_UP, 0).applyQuaternion(CHEST_Q));
  CHEST_Q.multiply(B.chest.quaternion);
  SHOULDER_L.set(SHOULDER[0], SHOULDER_UP, 0).applyQuaternion(CHEST_Q).add(CHEST);
  SHOULDER_R.set(-SHOULDER[0], SHOULDER_UP, 0).applyQuaternion(CHEST_Q).add(CHEST);
  FROM_CHEST.copy(CHEST_Q).invert();
  V.set(1, 0, 0).applyQuaternion(CHEST_Q); HEADING = Math.atan2(-V.z, V.x);   // the way he faces, from the line of his shoulders
}
let HEADING = 0;
const UP = new Vector3(0, 1, 0);

// One arm (s: 1 the left, -1 the right), from the numbers at `o` in the pose. The wrist is put where the pose
// says and the elbow is bent by exactly what it takes. Then the arm is given to the bones by `share`: all of it,
// or part of the way from where they are (`fromRun`: the walk has just posed them) or from hanging as built.
function poseArm(P, o, s, shoulder, upper, fore, hand, share, fromRun) {
  // the way the arm points, seen from the chest
  const lift = P[o], side = P[o + 1], out = Math.sin(lift);
  D.set(s * out * Math.sin(side), -Math.cos(lift), out * Math.cos(side));
  if (P[o + 6] > 0) {                                       // dangling: the same way whatever his back does (but it turns with him)
    V.copy(D).applyAxisAngle(UP, HEADING).applyQuaternion(FROM_CHEST); D.lerp(V, Math.min(1, P[o + 6])).normalize();
  }
  let far = clamp(P[o + 2], 0, 1) * ARM_LEN;
  if (P[o + 7] > 0) {                                       // held at a point in his own space
    V.set(s * P[o + 8], P[o + 9], P[o + 10]).sub(shoulder).applyQuaternion(FROM_CHEST);
    D.multiplyScalar(far).lerp(V, Math.min(1, P[o + 7])); far = D.length();
    if (far > 1e-6) D.multiplyScalar(1 / far); else D.set(0, -1, 0);
  }
  far = clamp(far, ARM_MIN, ARM_LEN);
  // the elbow, bent so that the wrist is that far from the shoulder
  const cos = clamp((far * far - REACH_0) / REACH_1, -1, 1), bend = Math.acos(cos), sin = Math.sin(bend);
  // the arm as built with the elbow bent like that: the line from the shoulder to the wrist (W), and the line
  // the elbow bends around, made square to it (E1)
  W.set(s * (UPPER[0] + FORE[0]), UPPER[1] + FORE[1] * cos, -FORE[1] * sin).normalize();
  E1.set(1, 0, 0).addScaledVector(W, -W.x).normalize(); E3.crossVectors(E1, W);
  fromLines(Q2, E1, W, E3).invert();
  // and as it has to be: the same line along D, the elbow pointing the way the pose says
  POLE.set(s * P[o + 3], P[o + 4], P[o + 5]);
  HINGE.crossVectors(D, POLE); let size = HINGE.length();
  if (size < 0.25) { POLE.x += s * (0.25 - size) * 4; POLE.y -= (0.25 - size) * 2; HINGE.crossVectors(D, POLE); size = HINGE.length(); }   // the elbow cannot point along the arm
  if (size < 1e-6) HINGE.set(1, 0, 0); else HINGE.multiplyScalar(1 / size);
  F3.crossVectors(HINGE, D);
  fromLines(UPPER_Q, HINGE, D, F3).multiply(Q2);
  FORE_Q.set(-Math.sin(bend / 2), 0, 0, Math.cos(bend / 2));
  // the hand: in line with the forearm, or turned so that the fingers and the palm face the way the pose says
  HAND_Q.identity();
  if (P[o + 11] > 0) {
    Q.copy(UPPER_Q).multiply(FORE_Q);                       // the forearm, seen from the chest
    FORE_DIR.set(s * FORE[0], FORE[1], 0).normalize().applyQuaternion(Q);
    G.set(s * P[o + 12], P[o + 13], P[o + 14]).normalize();
    const along = G.dot(FORE_DIR);
    if (along < Math.cos(WRIST_MOST)) {                     // the wrist only bends so far
      V.copy(G).addScaledVector(FORE_DIR, -along);
      if (V.lengthSq() < 1e-8) V.copy(HINGE);
      G.copy(FORE_DIR).multiplyScalar(Math.cos(WRIST_MOST)).addScaledVector(V.normalize(), Math.sin(WRIST_MOST));
    }
    PALM.set(s * P[o + 15], P[o + 16], P[o + 17]); PALM.addScaledVector(G, -PALM.dot(G));
    if (PALM.lengthSq() < 1e-8) PALM.crossVectors(G, HINGE);
    PALM.normalize(); THIRD.crossVectors(G, PALM);
    fromLines(Q2, G, PALM, THIRD).multiply(HAND_AS_BUILT[s]);   // the hand, seen from the chest
    Q.invert().multiply(Q2);                                // and seen from the forearm
    HAND_Q.slerp(Q, Math.min(1, P[o + 11]));
  }
  give(upper, UPPER_Q, share, fromRun); give(fore, FORE_Q, share, fromRun); give(hand, HAND_Q, share, fromRun);
}
function give(bone, q, share, fromRun) {
  if (share >= 1) bone.quaternion.copy(q);
  else if (fromRun) bone.quaternion.slerp(q, share);
  else bone.quaternion.copy(Q.identity().slerp(q, share));
}

// One arm of a move: first it dangles (by `dangle`), then the move's own pose for it goes on top (by `share`).
// Says whether it has posed the arm at all.
function placeArm(P, o, s, shoulder, upper, fore, hand, share, dangle, walking) {
  let based = walking;                                      // is there a pose on the bones to go on from? (The walk has just put one there.)
  if (dangle > 0 && share < 1) { poseArm(DANGLING, o, s, shoulder, upper, fore, hand, dangle, based); based = true; }
  if (share > 1e-4) poseArm(P, o, s, shoulder, upper, fore, hand, share, based);
  return share > 1e-4 || dangle > 0;
}

const BODY_BONES = ['hips', 'spine', 'chest', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'clothFL', 'clothBL', 'clothFR', 'clothBR'];
const KEPT = BODY_BONES.map(() => new Quaternion()), KEPT_AT = new Vector3();

// ---------------------------------------------------------------- one traveller doing moves
export class Mover {
  constructor(traveller, runner = null) {
    this.t = traveller; this.runner = runner;
    this.hems = hemsOf(traveller);
    const top = traveller.outfit && PARTS[traveller.outfit.top];
    this.lap = Math.min(LAP_MOST, (top && top.lap) || LAP_MOST);   // how far his thighs can come up in these clothes
    this.speed = 1;                                   // 2 plays every move twice as fast
    this.playing = null;                              // the name of the move he is doing, or null
    this.time = 0;                                    // how far into it he is, in seconds
    this.move = null; this.mirror = false; this.released = false; this.ending = false;
    this.before = 0; this.wrapped = false;
    this.pose = REST.slice(); this.from = REST.slice(); this.fade = 1; this.fadeFor = 0.2;
    this.ground = 1;                                  // how much of his body a move may have: 0 while he walks or runs
    this.still = true;                                // no move: he is as the model was built, or as the Runner has him
    this.has = { body: false, head: false, armL: false, armR: false };   // the parts a move has posed and not yet given back
  }

  // Do a move, from this moment on. He goes over into it from whatever he was doing.
  //   mirror: true does it the other way round (a wave with the other hand).
  play(name, { mirror = false } = {}) {
    const m = MOVES[name];
    if (!m) throw new Error(`There is no move called "${name}".`);
    this.from.set(this.pose); this.from[I.spin] = unwound(this.from[I.spin]);
    this.move = m; this.playing = name; this.mirror = mirror; this.released = false; this.ending = false;
    this.time = 0; this.before = -1; this.wrapped = false; this.fade = 0; this.fadeFor = m.in; this.still = false;
    return this;
  }
  // A move that goes round and round, or waits, is let go: it plays on to its end.
  release() { this.released = true; }
  // Stop the move now: he goes back to standing (or to his walk) in this many seconds.
  stop(seconds = 0.2) {
    if (this.still || this.ending) return;
    this.from.set(this.pose); this.from[I.spin] = unwound(this.from[I.spin]);
    this.ending = true; this.fade = 0; this.fadeFor = seconds;
  }
  // Has the move just gone past this moment (a name from its `marks`)? True in one frame only.
  passed(mark) {
    const m = this.move;
    if (!m || this.ending || !(mark in m.marks)) return false;
    const at = m.marks[mark];
    return this.wrapped ? at > this.before || at <= this.time : at > this.before && at <= this.time;
  }

  // Call this every frame, after the Runner's update, with the seconds since the last frame.
  update(dt) {
    if (this.still) return;
    dt = clamp(dt, 0, 0.25) * this.speed;
    const m = this.move, P = this.pose;
    if (!this.ending) {
      this.before = this.time; this.time += dt; this.wrapped = false;
      if (m.loop && !this.released && this.time >= m.loop[1]) {
        const round = m.loop[1] - m.loop[0];
        this.time = round > 0 ? m.loop[0] + ((this.time - m.loop[1]) % round) : m.loop[1];
        this.wrapped = round > 0;
      }
      if (this.time >= m.time) this.stop(m.out);
    }
    this.fade = Math.min(1, this.fade + dt / this.fadeFor);
    if (this.ending && this.fade >= 1) { this.finish(); return; }
    if (this.ending) TARGET.set(REST); else sample(m, this.time, TARGET, this.mirror);
    const k = smooth(this.fade), from = this.from;
    for (let c = 0; c < N; c++) P[c] = from[c] + (TARGET[c] - from[c]) * k;
    this.place(dt);
  }

  // put the pose on the bones
  place(dt = 0) {
    const t = this.t, B = t.bones, P = this.pose, has = this.has;
    const walking = this.runner !== null && !this.runner.still;   // the Runner has just posed all of him
    if (walking) { has.body = has.head = has.armL = has.armR = false; }
    // the body: his while he stands. When he sets off, it is handed over to the Runner in a moment.
    this.ground = walking ? Math.max(0, this.ground - dt * 8) : Math.min(1, this.ground + dt * 8);
    const body = clamp(P[I.body], 0, 1);
    if (body > 1e-4 && (!walking || this.ground > 0)) {
      if (walking) { BODY_BONES.forEach((k, i) => KEPT[i].copy(B[k].quaternion)); KEPT_AT.copy(B.hips.position); }
      poseBody(t, P, this.hems, this.lap);
      if (walking) { const back = 1 - smooth(this.ground); BODY_BONES.forEach((k, i) => B[k].quaternion.slerp(KEPT[i], back)); B.hips.position.lerp(KEPT_AT, back); }
      else has.body = true;
    } else if (has.body) { has.body = false; for (const k of BODY_BONES) B[k].quaternion.identity(); B.hips.position.set(0, HIP, 0); }
    // the head
    const head = clamp(P[I.head], 0, 1);
    if (head > 1e-4) {
      let nod = P[I.nod], tilt = P[I.tilt];
      const far = Math.hypot(Math.max(0, nod) / NOD_MOST, tilt / TILT_MOST);   // down and to a side it only goes so far
      if (far > 1) { if (nod > 0) nod /= far; tilt /= far; }
      turned(Q2, P[I.look], nod, tilt);
      give(B.head, Q2, head, walking); has.head = !walking;
    } else if (has.head) { has.head = false; B.head.quaternion.identity(); }
    // The arms. An arm that the move does not speak of hangs from the shoulder whatever his back does, while the
    // move has his body. (As built it would go with his chest, like the arm of a doll.)
    const armL = clamp(P[I.armL], 0, 1), armR = clamp(P[I.armR], 0, 1);
    const dangle = body <= 1e-4 ? 0 : walking ? smooth(this.ground) : 1;
    if (armL > 1e-4 || armR > 1e-4 || dangle > 0) findChest(B);
    if (placeArm(P, ARM_L, 1, SHOULDER_L, B.armL, B.foreL, B.handL, armL, dangle, walking)) has.armL = !walking;
    else if (has.armL) { has.armL = false; B.armL.quaternion.identity(); B.foreL.quaternion.identity(); B.handL.quaternion.identity(); }
    if (placeArm(P, ARM_R, -1, SHOULDER_R, B.armR, B.foreR, B.handR, armR, dangle, walking)) has.armR = !walking;
    else if (has.armR) { has.armR = false; B.armR.quaternion.identity(); B.foreR.quaternion.identity(); B.handR.quaternion.identity(); }
  }

  // the move is over: he stands exactly as built again (unless he is walking: then he is the Runner's)
  finish() {
    const B = this.t.bones, has = this.has;
    if (this.runner === null || this.runner.still) {
      if (has.body) { for (const k of BODY_BONES) B[k].quaternion.identity(); B.hips.position.set(0, HIP, 0); }
      if (has.head) B.head.quaternion.identity();
      if (has.armL) { B.armL.quaternion.identity(); B.foreL.quaternion.identity(); B.handL.quaternion.identity(); }
      if (has.armR) { B.armR.quaternion.identity(); B.foreR.quaternion.identity(); B.handR.quaternion.identity(); }
    }
    has.body = has.head = has.armL = has.armR = false;
    this.pose.set(REST); this.from.set(REST);
    this.still = true; this.playing = null; this.move = null; this.ending = false; this.ground = this.runner !== null && !this.runner.still ? 0 : 1;
  }
}

// One moment of a move, for looking at it: the pose `time` seconds into the move, on a traveller who stands.
export function poseMove(t, name, time, { mirror = false } = {}) {
  const m = new Mover(t); m.play(name, { mirror }); m.fade = 1; m.time = time;
  sample(m.move, time, m.pose, mirror); m.place(0);
}
// One written pose (as in a move, see the top of this file), for trying a pose out before it goes into a move.
export function poseWritten(t, written) {
  const m = new Mover(t); m.pose.set(poseOf(written, 'a pose')); m.still = false; m.place(0);
}

// ---------------------------------------------------------------- the moves
// the same for both arms or both feet: two({ '': wrist, e: elbow, g: fingers, p: palm, f: foot ... })
const two = (o) => { const r = {}; for (const [k, v] of Object.entries(o)) { r[k + 'L'] = v; r[k + 'R'] = v; } return r; };
// the same poses the other way round in time
const backwards = (keys) => { const end = keys[keys.length - 1][0], swap = { in: 'out', out: 'in' }; return keys.map(([t, pose], i) => [+(end - t).toFixed(3), pose, i < keys.length - 1 ? swap[keys[i + 1][2]] || keys[i + 1][2] || 'smooth' : 'smooth']).reverse(); };

// poses that several moves use
const onHips = { '': [0.25, 0.86, 0], e: [1, 0, -0.8], g: [-0.05, -1, 0.2], p: [-1, 0, 0] };              // hands on his hips
const armsUp = { '': [0.42, 1.44, 0.05], e: [1, -0.2, -0.2] };                                           // both arms up in a V, clear of any hat
const holdBox = { '': [0.17, 0.94, 0.27], e: [0.5, -0.6, -1], g: [0, 0.1, 1], p: [-1, 0, 0] };           // holding a box in front of him
const pushing = { '': [0.15, 1.06, 0.37], e: [0.6, -1, -0.3], g: [0, 1, 0.25], p: [0, -0.2, 1] };         // both palms against something in front
const handUp = { R: [0.37, 1.48, 0.08], eR: [1, 0, -0.2], gR: [0.25, 1, 0.1], pR: [0, 0, 1] };
const palmOut = { R: [0.2, 1.22, 0.33], eR: [0.5, -1, -0.2], gR: [0, 1, 0.2], pR: [0, -0.2, 1] };
const atChest = { R: [0.1, 1.1, 0.22], eR: [0.8, -1, -0.2], gR: [-0.3, 0.8, 0.5], pR: [-0.5, 0, -1] };  // something held in front of his chest, to look at
const offered = { R: [0.13, 1.03, 0.38], eR: [0.5, -1, -0.2], gR: [0, 0.1, 1], pR: [0, 1, 0] };         // held out on the flat of his hand
const toes = (pitch, lift = 0) => two({ f: [0, 0, lift, pitch] });

const WRITTEN = {
  // ================================================================ waiting about
  idle: { group: 'Waiting', in: 0.5, out: 0.4, loop: [0, 4], keys: [
    [0.0, { hip: [0.012, 0, 0], tip: -0.02, sway: 0.02, look: 0.1 }],
    [1.0, { hip: [0.008, -0.004, 0], tip: -0.012, sway: 0.012, bend: 0.03, look: 0.16 }],
    [2.0, { hip: [-0.012, 0, 0], tip: 0.02, sway: -0.02, look: -0.08 }],
    [3.0, { hip: [-0.008, -0.004, 0], tip: 0.012, sway: -0.012, bend: 0.03, look: -0.14 }],
    [4.0, { hip: [0.012, 0, 0], tip: -0.02, sway: 0.02, look: 0.1 }],
  ] },
  shift: { group: 'Waiting', in: 0.45, loop: [0.1, 0.1], keys: [
    [0.0, { hip: [0.05, -0.005, 0], tip: -0.06, sway: 0.07, fR: [0.01, 0.07, 0, 0.3, 0.15], tilt: -0.03 }],
    [0.5, { hip: [0.05, -0.005, 0], tip: -0.06, sway: 0.07, fR: [0.01, 0.07, 0, 0.3, 0.15], tilt: -0.03 }],
  ], out: 0.45 },
  look: { group: 'Waiting', keys: [
    [0.0, {}], [0.35, { look: 0.75, twist: 0.12 }], [0.9, { look: 0.75, twist: 0.12 }],
    [1.4, { look: -0.75, twist: -0.12 }], [1.95, { look: -0.75, twist: -0.12 }], [2.3, {}],
  ] },
  lookUp: { group: 'Waiting', loop: [0.4, 0.4], keys: [
    [0.0, {}], [0.4, { nod: -0.5, lean: -0.04, bend: -0.06 }], [0.9, { nod: -0.5, lean: -0.04, bend: -0.06 }],
  ], out: 0.4 },
  behind: { group: 'Waiting', keys: [
    [0.0, {}], [0.4, { twist: 0.75, turn: 0.2, look: 0.9, fR: [0, 0, 0, 0.25, -0.1] }], [1.1, { twist: 0.75, turn: 0.2, look: 0.9, fR: [0, 0, 0, 0.25, -0.1] }], [1.5, {}],
  ] },
  watch: { group: 'Waiting', keys: [
    [0.0, {}],
    [0.4, { L: [0.02, 1.1, 0.25], eL: [1, -0.35, 0.2], gL: [-1, 0.1, 0.25], pL: [0, -1, -0.2], nod: 0.42, look: 0.12 }],
    [1.5, { L: [0.02, 1.1, 0.25], eL: [1, -0.35, 0.2], gL: [-1, 0.1, 0.25], pL: [0, -1, -0.2], nod: 0.42, look: 0.12 }],
    [1.9, {}],
  ] },
  tap: { group: 'Waiting', in: 0.35, loop: [0, 0.36], keys: [
    [0.00, { ...two(onHips), hip: [0.03, 0, 0], tip: -0.03, sway: 0.03, tilt: 0.05, fR: [0.02, 0.1, 0, 0, 0.1] }],
    [0.16, { ...two(onHips), hip: [0.03, 0, 0], tip: -0.03, sway: 0.03, tilt: 0.05, fR: [0.02, 0.1, 0, -0.4, 0.1] }],
    [0.36, { ...two(onHips), hip: [0.03, 0, 0], tip: -0.03, sway: 0.03, tilt: 0.05, fR: [0.02, 0.1, 0, 0, 0.1] }, 'in'],
  ], marks: { tap: 0.36 } },
  yawn: { group: 'Waiting', keys: [
    [0.0, {}],
    [0.7, { ...two({ '': [0.44, 1.4, -0.04], e: [1, 0.2, -0.3] }), lean: -0.1, bend: -0.14, nod: -0.35 }],
    [1.5, { ...two({ '': [0.5, 1.3, -0.08], e: [1, 0.2, -0.3] }), lean: -0.12, bend: -0.16, nod: -0.4 }],
    [2.3, {}],
  ] },
  scratch: { group: 'Waiting', keys: [
    [0.0, {}],
    [0.35, { R: [0.36, 1.3, 0], eR: [1, -0.6, -0.1], gR: [-0.25, 1, 0], pR: [-1, -0.2, 0], tilt: 0.09, look: 0.1 }],
    [0.55, { R: [0.36, 1.26, 0], eR: [1, -0.6, -0.1], gR: [-0.1, 1, 0], pR: [-1, -0.2, 0], tilt: 0.09, look: 0.1 }],
    [0.75, { R: [0.36, 1.3, 0], eR: [1, -0.6, -0.1], gR: [-0.25, 1, 0], pR: [-1, -0.2, 0], tilt: 0.09, look: 0.1 }],
    [0.95, { R: [0.36, 1.26, 0], eR: [1, -0.6, -0.1], gR: [-0.1, 1, 0], pR: [-1, -0.2, 0], tilt: 0.09, look: 0.1 }],
    [1.15, { R: [0.36, 1.3, 0], eR: [1, -0.6, -0.1], gR: [-0.25, 1, 0], pR: [-1, -0.2, 0], tilt: 0.09, look: 0.1 }],
    [1.6, {}],
  ] },
  pat: { group: 'Waiting', keys: [
    [0.0, {}],
    [0.3, { R: [0.07, 1.05, 0.2], eR: [1, -0.8, 0], gR: [-0.6, 0.6, 0.2], pR: [0, 0, -1], nod: 0.35 }],
    [0.45, { R: [0.07, 1.05, 0.24], eR: [1, -0.8, 0], gR: [-0.6, 0.6, 0.2], pR: [0, 0, -1], nod: 0.35 }],
    [0.6, { R: [0.07, 1.05, 0.2], eR: [1, -0.8, 0], gR: [-0.6, 0.6, 0.2], pR: [0, 0, -1], L: [0.07, 1.05, 0.24], eL: [1, -0.8, 0], gL: [-0.6, 0.6, 0.2], pL: [0, 0, -1], nod: 0.35 }],
    [0.78, { L: [0.07, 1.05, 0.2], eL: [1, -0.8, 0], gL: [-0.6, 0.6, 0.2], pL: [0, 0, -1], R: [0.22, 0.86, 0.22], eR: [1, 0, -0.5], gR: [0, -1, 0.3], pR: [-0.5, 0, -1], nod: 0.38, look: 0.1 }],
    [1.0, { ...two({ '': [0.22, 0.86, 0.22], e: [1, 0, -0.5], g: [0, -1, 0.3], p: [-0.5, 0, -1] }), nod: 0.45 }],
    [1.2, { ...two({ '': [0.22, 0.86, 0.26], e: [1, 0, -0.5], g: [0, -1, 0.3], p: [-0.5, 0, -1] }), nod: 0.45 }],
    [1.4, { ...two({ '': [0.22, 0.86, 0.22], e: [1, 0, -0.5], g: [0, -1, 0.3], p: [-0.5, 0, -1] }), nod: 0.45 }],
    [1.85, { ...two({ '': [0.4, 0.98, 0.12], e: [0.2, -1, -0.3], g: [0.8, 0.15, 0.5], p: [0, 1, 0] }), tilt: 0.12, nod: -0.05 }],
    [2.3, { ...two({ '': [0.4, 0.98, 0.12], e: [0.2, -1, -0.3], g: [0.8, 0.15, 0.5], p: [0, 1, 0] }), tilt: 0.12, nod: -0.05 }],
    [2.7, {}],
  ] },
  doze: { group: 'Waiting', in: 0.6, loop: [0.6, 3.6], keys: [
    [0.0, {}],
    [0.6, { nod: 0.3, bend: 0.1 }],
    [2.2, { nod: 0.6, bend: 0.22, lean: 0.06, hip: [0.02, -0.01, 0], sway: -0.04 }],
    [2.45, { nod: -0.05, bend: 0 }, 'snap'],
    [3.0, { nod: 0.1, bend: 0.05 }],
    [3.6, { nod: 0.3, bend: 0.1 }],
    [4.0, {}],
  ] },

  // ================================================================ greeting and telling
  wave: { group: 'Telling', in: 0.3, loop: [0, 0.48], keys: [
    [0.00, { R: [0.44, 1.38, 0.08], eR: [1, -0.5, -0.2], gR: [0.5, 1, 0], pR: [0, 0, 1], tilt: -0.05 }],
    [0.24, { R: [0.31, 1.44, 0.08], eR: [1, -0.5, -0.2], gR: [-0.3, 1, 0], pR: [0, 0, 1], tilt: -0.05 }],
    [0.48, { R: [0.44, 1.38, 0.08], eR: [1, -0.5, -0.2], gR: [0.5, 1, 0], pR: [0, 0, 1], tilt: -0.05 }],
  ], out: 0.3 },
  waveBig: { group: 'Telling', in: 0.35, loop: [0, 0.8], keys: [
    [0.0, { R: [0.52, 1.31, 0.05], eR: [1, 0, -0.3], gR: [0.85, 0.5, 0], pR: [0, 0, 1], sway: -0.07, hip: [0, 0.03, 0], ...toes(0.3), nod: -0.1 }],
    [0.4, { R: [0.36, 1.47, 0.05], eR: [1, 0, -0.3], gR: [0.3, 1, 0], pR: [0, 0, 1], sway: 0.05, hip: [0, 0.03, 0], ...toes(0.3), nod: -0.1 }],
    [0.8, { R: [0.52, 1.31, 0.05], eR: [1, 0, -0.3], gR: [0.85, 0.5, 0], pR: [0, 0, 1], sway: -0.07, hip: [0, 0.03, 0], ...toes(0.3), nod: -0.1 }],
  ], out: 0.35 },
  handUp: { group: 'Telling', in: 0.25, loop: [0.1, 0.1], keys: [[0.0, { ...handUp, nod: -0.08 }], [0.4, { ...handUp, nod: -0.08 }]], out: 0.3 },
  point: { group: 'Telling', loop: [0.25, 0.25], keys: [
    [0.00, {}],
    [0.25, { R: [0.12, 1.14, 0.6], eR: [0.3, -1, 0], gR: [0, 0, 1], pR: [-1, 0, 0], twist: 0.12, lean: 0.04 }, 'snap'],
    [0.6, { R: [0.12, 1.14, 0.6], eR: [0.3, -1, 0], gR: [0, 0, 1], pR: [-1, 0, 0], twist: 0.12, lean: 0.04 }],
  ] },
  nod: { group: 'Telling', in: 0.08, out: 0.15, keys: [[0.0, { nod: 0 }], [0.15, { nod: 0.32 }], [0.32, { nod: -0.04 }], [0.5, { nod: 0.28 }], [0.68, { nod: 0 }]] },
  shake: { group: 'Telling', in: 0.08, out: 0.15, keys: [[0.0, { look: 0 }], [0.14, { look: 0.5 }], [0.38, { look: -0.5 }], [0.62, { look: 0.45 }], [0.86, { look: -0.4 }], [1.05, { look: 0 }]] },
  shrug: { group: 'Telling', keys: [
    [0.0, {}],
    [0.3, { ...two({ '': [0.4, 0.98, 0.12], e: [0.2, -1, -0.3], g: [0.8, 0.15, 0.5], p: [0, 1, 0] }), tilt: 0.14, nod: -0.06 }, 'snap'],
    [0.9, { ...two({ '': [0.4, 0.98, 0.12], e: [0.2, -1, -0.3], g: [0.8, 0.15, 0.5], p: [0, 1, 0] }), tilt: 0.14, nod: -0.06 }],
    [1.3, {}],
  ] },
  bow: { group: 'Telling', keys: [
    [0.00, {}],
    [0.45, { hip: [0, 0, -0.06], lean: 0.55, bend: 0.3, nod: 0.25, hangL: 0.6, hangR: 0.6 }],
    [0.85, { hip: [0, 0, -0.06], lean: 0.55, bend: 0.3, nod: 0.25, hangL: 0.6, hangR: 0.6 }],
    [1.30, {}],
  ] },
  tipHat: { group: 'Telling', keys: [
    [0.0, {}],
    [0.28, { R: [0.3, 1.36, 0.12], eR: [1, -0.25, 0.15], gR: [-0.55, 0.8, 0.05], pR: [0.2, -0.6, 0.8] }],
    [0.5, { R: [0.3, 1.36, 0.12], eR: [1, -0.25, 0.15], gR: [-0.55, 0.8, 0.05], pR: [0.2, -0.6, 0.8], nod: 0.25 }],
    [0.75, { R: [0.3, 1.36, 0.12], eR: [1, -0.25, 0.15], gR: [-0.55, 0.8, 0.05], pR: [0.2, -0.6, 0.8], nod: 0 }],
    [1.05, {}],
  ] },
  salute: { group: 'Telling', in: 0.2, loop: [0.1, 0.1], keys: [
    [0.0, { R: [0.3, 1.36, 0.12], eR: [1, -0.25, 0.15], gR: [-0.55, 0.8, 0.05], pR: [0.2, -0.6, 0.8], bend: -0.04 }],
    [0.4, { R: [0.3, 1.36, 0.12], eR: [1, -0.25, 0.15], gR: [-0.55, 0.8, 0.05], pR: [0.2, -0.6, 0.8], bend: -0.04 }],
  ] },
  clap: { group: 'Telling', in: 0.22, loop: [0, 0.3], keys: [
    [0.00, { ...two({ '': [0.14, 1.08, 0.27], e: [0.7, -1, -0.1], g: [-0.25, 0.45, 1], p: [-1, 0, 0.2] }) }],
    [0.13, { ...two({ '': [0.024, 1.1, 0.3], e: [0.7, -1, -0.1], g: [0, 0.5, 1], p: [-1, 0, 0] }) }, 'in'],
    [0.30, { ...two({ '': [0.14, 1.08, 0.27], e: [0.7, -1, -0.1], g: [-0.25, 0.45, 1], p: [-1, 0, 0.2] }) }, 'out'],
  ], marks: { clap: 0.13 } },
  beckon: { group: 'Telling', keys: [
    [0.0, {}],
    [0.3, { R: [0.16, 1.0, 0.36], eR: [0.4, -1, -0.3], gR: [0, 0.3, 1], pR: [0, 1, -0.3] }],
    [0.5, { R: [0.16, 1.08, 0.3], eR: [0.4, -1, -0.3], gR: [0, 1, 0.2], pR: [0, 0.2, -1] }],
    [0.7, { R: [0.16, 1.0, 0.36], eR: [0.4, -1, -0.3], gR: [0, 0.3, 1], pR: [0, 1, -0.3] }],
    [0.9, { R: [0.16, 1.08, 0.3], eR: [0.4, -1, -0.3], gR: [0, 1, 0.2], pR: [0, 0.2, -1] }],
    [1.1, { R: [0.16, 1.0, 0.36], eR: [0.4, -1, -0.3], gR: [0, 0.3, 1], pR: [0, 1, -0.3] }],
    [1.4, {}],
  ] },
  stop: { group: 'Telling', loop: [0.22, 0.22], keys: [[0.0, {}], [0.22, { ...palmOut, lean: -0.04 }, 'snap'], [0.6, { ...palmOut, lean: -0.04 }]] },
  refuse: { group: 'Telling', keys: [
    [0.0, {}],
    [0.22, { ...palmOut, lean: -0.05 }, 'snap'],
    [0.42, { ...palmOut, R: [0.24, 1.22, 0.33], lean: -0.05, look: 0.4 }],
    [0.66, { ...palmOut, R: [0.16, 1.22, 0.33], lean: -0.05, look: -0.4 }],
    [0.9, { ...palmOut, R: [0.24, 1.22, 0.33], lean: -0.05, look: 0.35 }],
    [1.14, { ...palmOut, R: [0.16, 1.22, 0.33], lean: -0.05, look: -0.3 }],
    [1.35, { ...palmOut, lean: -0.05 }],
    [1.6, {}],
  ] },
  talk: { group: 'Telling', in: 0.3, loop: [0, 2.4], keys: [
    [0.0, { R: [0.2, 1.02, 0.3], eR: [0.5, -1, -0.2], gR: [0.1, 0.3, 1], pR: [-0.3, 1, 0], L: [0.24, 0.93, 0.2], eL: [0.5, -1, -0.4], gL: [0, 0.2, 1], pL: [-0.7, 0.5, 0], nod: 0.05, look: 0.05 }],
    [0.6, { R: [0.28, 1.08, 0.27], eR: [0.5, -1, -0.2], gR: [0.3, 0.3, 1], pR: [-0.3, 1, 0], L: [0.24, 0.93, 0.2], eL: [0.5, -1, -0.4], gL: [0, 0.2, 1], pL: [-0.7, 0.5, 0], nod: -0.04, look: 0.1 }],
    [1.2, { R: [0.24, 0.93, 0.2], eR: [0.5, -1, -0.4], gR: [0, 0.2, 1], pR: [-0.7, 0.5, 0], L: [0.2, 1.02, 0.3], eL: [0.5, -1, -0.2], gL: [0.1, 0.3, 1], pL: [-0.3, 1, 0], nod: 0.06, look: -0.05 }],
    [1.8, { R: [0.24, 0.93, 0.2], eR: [0.5, -1, -0.4], gR: [0, 0.2, 1], pR: [-0.7, 0.5, 0], L: [0.28, 1.08, 0.27], eL: [0.5, -1, -0.2], gL: [0.3, 0.3, 1], pL: [-0.3, 1, 0], nod: -0.03, tilt: 0.05 }],
    [2.4, { R: [0.2, 1.02, 0.3], eR: [0.5, -1, -0.2], gR: [0.1, 0.3, 1], pR: [-0.3, 1, 0], L: [0.24, 0.93, 0.2], eL: [0.5, -1, -0.4], gL: [0, 0.2, 1], pL: [-0.7, 0.5, 0], nod: 0.05, look: 0.05 }],
  ], out: 0.3 },
  call: { group: 'Telling', in: 0.25, loop: [0, 1.0], keys: [
    [0.0, { ...two({ '': [0.12, 1.2, 0.2], e: [1, -0.6, 0.2], g: [-0.1, 0.75, 0.65], p: [-1, 0, 0] }), lean: 0.14, nod: -0.18, hip: [0, 0, -0.03] }],
    [0.5, { ...two({ '': [0.12, 1.2, 0.2], e: [1, -0.6, 0.2], g: [-0.1, 0.75, 0.65], p: [-1, 0, 0] }), lean: 0.19, nod: -0.22, hip: [0, 0, -0.04] }],
    [1.0, { ...two({ '': [0.12, 1.2, 0.2], e: [1, -0.6, 0.2], g: [-0.1, 0.75, 0.65], p: [-1, 0, 0] }), lean: 0.14, nod: -0.18, hip: [0, 0, -0.03] }],
  ], out: 0.3 },
  listen: { group: 'Telling', in: 0.3, loop: [0.1, 0.1], keys: [
    [0.0, { R: [0.35, 1.27, 0], eR: [1, -0.7, 0], gR: [0, 1, 0], pR: [0, 0, 1], look: 0.22, twist: 0.12, lean: 0.05 }],
    [0.4, { R: [0.35, 1.27, 0], eR: [1, -0.7, 0], gR: [0, 1, 0], pR: [0, 0, 1], look: 0.22, twist: 0.12, lean: 0.05 }],
  ], out: 0.3 },
  phone: { group: 'Telling', in: 0.3, loop: [0.1, 0.1], keys: [
    [0.0, { R: [0.34, 1.26, 0.03], eR: [1, -0.8, 0.1], gR: [-0.1, 1, 0], pR: [-1, 0, 0], look: -0.06, nod: 0.05 }],
    [0.4, { R: [0.34, 1.26, 0.03], eR: [1, -0.8, 0.1], gR: [-0.1, 1, 0], pR: [-1, 0, 0], look: -0.06, nod: 0.05 }],
  ], out: 0.3 },

  // ================================================================ tickets and money
  give: { group: 'Tickets', in: 0.28, loop: [0.1, 0.1], keys: [[0.0, { ...offered, lean: 0.1, nod: 0.08 }], [0.4, { ...offered, lean: 0.1, nod: 0.08 }]], out: 0.3 },
  take: { group: 'Tickets', keys: [
    [0.0, {}],
    [0.28, { R: [0.13, 1.05, 0.39], eR: [0.5, -1, -0.2], gR: [0, 0, 1], pR: [-1, 0, 0], lean: 0.1 }],
    [0.4, { R: [0.13, 1.05, 0.39], eR: [0.5, -1, -0.2], gR: [0, 0, 1], pR: [-1, 0, 0], lean: 0.1 }],
    [0.75, { ...atChest, nod: 0.35 }],
    [1.3, { ...atChest, nod: 0.35 }],
    [1.6, {}],
  ], marks: { take: 0.4 } },
  pocket: { group: 'Tickets', keys: [
    [0.0, {}],
    [0.3, { ...atChest, nod: 0.3 }],
    [0.6, { R: [0.04, 1.02, 0.19], eR: [1, -0.8, 0], gR: [-0.7, -0.5, 0.2], pR: [0, 0, -1], nod: 0.35 }],
    [0.85, { R: [0.04, 0.98, 0.19], eR: [1, -0.8, 0], gR: [-0.7, -0.5, 0.2], pR: [0, 0, -1], nod: 0.35 }],
    [1.2, {}],
  ] },
  show: { group: 'Tickets', in: 0.25, loop: [0.3, 0.9], keys: [
    [0.0, { ...handUp, nod: -0.1 }],
    [0.3, { ...handUp, nod: -0.1, hip: [0, 0.03, 0], ...toes(0.3) }],
    [0.6, { ...handUp, R: [0.39, 1.47, 0.08], nod: -0.1, hip: [0, 0.01, 0], ...toes(0.1) }],
    [0.9, { ...handUp, nod: -0.1, hip: [0, 0.03, 0], ...toes(0.3) }],
  ], out: 0.3 },
  read: { group: 'Tickets', in: 0.35, loop: [0, 2.4], keys: [
    [0.0, { ...two({ '': [0.11, 1.1, 0.3], e: [0.8, -1, -0.1], g: [-0.1, 0.8, 0.6], p: [-0.6, 0.2, -0.6] }), nod: 0.32, look: 0.12 }],
    [1.2, { ...two({ '': [0.11, 1.1, 0.3], e: [0.8, -1, -0.1], g: [-0.1, 0.8, 0.6], p: [-0.6, 0.2, -0.6] }), nod: 0.36, look: -0.12 }],
    [2.4, { ...two({ '': [0.11, 1.1, 0.3], e: [0.8, -1, -0.1], g: [-0.1, 0.8, 0.6], p: [-0.6, 0.2, -0.6] }), nod: 0.32, look: 0.12 }],
  ], out: 0.35 },
  count: { group: 'Tickets', in: 0.3, loop: [0, 0.5], keys: [
    [0.0, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.04, 1.09, 0.3], eR: [0.8, -0.8, -0.2], gR: [-0.3, -0.3, 1], pR: [0, -1, 0], nod: 0.35 }],
    [0.25, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.15, 1.07, 0.38], eR: [0.8, -0.8, -0.2], gR: [0, -0.2, 1], pR: [0, -1, 0], nod: 0.35 }, 'out'],
    [0.5, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.04, 1.09, 0.3], eR: [0.8, -0.8, -0.2], gR: [-0.3, -0.3, 1], pR: [0, -1, 0], nod: 0.35 }],
  ], marks: { count: 0.25 }, out: 0.3 },

  // ================================================================ winning and losing
  cheer: { group: 'Feelings', keys: [
    [0.00, {}],
    [0.18, { hip: [0, -0.16, -0.03], lean: 0.12, ...two({ '': [0.25, 0.8, -0.1] }) }],
    [0.30, { ...two({ '': [0.42, 1.3, 0.1], e: [1, -0.2, -0.2] }), ...toes(0.5) }, 'in'],
    [0.52, { up: 0.26, ...two(armsUp), ...toes(0.6), nod: -0.2 }, 'out'],
    [0.74, { ...two(armsUp), ...toes(0.3), nod: -0.1 }, 'in'],
    [0.86, { hip: [0, -0.12, -0.02], lean: 0.08, ...two({ '': [0.42, 1.38, 0.08], e: [1, -0.2, -0.2] }) }, 'out'],
    [1.10, { ...two(armsUp) }],
    [1.50, { ...two(armsUp) }],
  ], marks: { leave: 0.30, land: 0.74 } },
  yes: { group: 'Feelings', keys: [
    [0.0, {}],
    [0.2, { R: [0.34, 1.44, 0.1], eR: [1, -0.2, -0.2], gR: [0.2, 1, 0], pR: [-1, 0, 0], nod: -0.12 }],
    [0.42, { R: [0.2, 1.06, 0.14], eR: [0.4, -0.7, -1], gR: [0, 1, 0.3], pR: [-1, 0, 0], L: [0.3, 0.75, -0.08], hip: [0, -0.1, -0.02], lean: 0.18, nod: 0.12 }, 'snap'],
    [0.8, { R: [0.2, 1.06, 0.14], eR: [0.4, -0.7, -1], gR: [0, 1, 0.3], pR: [-1, 0, 0], L: [0.3, 0.75, -0.08], hip: [0, -0.1, -0.02], lean: 0.18, nod: 0.12 }],
    [1.1, {}],
  ], marks: { yes: 0.42 } },
  jumpJoy: { group: 'Feelings', in: 0.2, loop: [0.1, 0.62], keys: [
    [0.00, { ...two(armsUp) }],
    [0.10, { ...two(armsUp), hip: [0, -0.1, 0], lean: 0.06 }],
    [0.20, { ...two(armsUp), ...toes(0.5) }, 'in'],
    [0.36, { ...two({ '': [0.45, 1.41, 0.05], e: [1, -0.2, -0.2] }), up: 0.13, ...toes(0.6) }, 'out'],
    [0.52, { ...two(armsUp), ...toes(0.3) }, 'in'],
    [0.62, { ...two(armsUp), hip: [0, -0.1, 0], lean: 0.06 }, 'out'],
    [0.85, { ...two(armsUp) }],
  ], marks: { leave: 0.2, land: 0.52 } },
  dance: { group: 'Feelings', in: 0.3, loop: [0, 1.2], keys: [
    [0.0, { hip: [0.03, -0.07, 0], turn: 0.32, twist: -0.6, look: 0.28, fL: [0, 0, 0, 0, 0.35], fR: [0, 0, 0, 0.3, -0.3], R: [0.26, 1.02, 0.22], eR: [0.6, -0.8, -0.6], L: [0.3, 0.98, 0], eL: [0.6, -0.6, -1] }],
    [0.3, { hip: [0, -0.11, 0], R: [0.28, 1.0, 0.12], eR: [0.6, -0.7, -0.8], L: [0.28, 1.0, 0.12], eL: [0.6, -0.7, -0.8] }],
    [0.6, { hip: [-0.03, -0.07, 0], turn: -0.32, twist: 0.6, look: -0.28, fR: [0, 0, 0, 0, 0.35], fL: [0, 0, 0, 0.3, -0.3], L: [0.26, 1.02, 0.22], eL: [0.6, -0.8, -0.6], R: [0.3, 0.98, 0], eR: [0.6, -0.6, -1] }],
    [0.9, { hip: [0, -0.11, 0], R: [0.28, 1.0, 0.12], eR: [0.6, -0.7, -0.8], L: [0.28, 1.0, 0.12], eL: [0.6, -0.7, -0.8] }],
    [1.2, { hip: [0.03, -0.07, 0], turn: 0.32, twist: -0.6, look: 0.28, fL: [0, 0, 0, 0, 0.35], fR: [0, 0, 0, 0.3, -0.3], R: [0.26, 1.02, 0.22], eR: [0.6, -0.8, -0.6], L: [0.3, 0.98, 0], eL: [0.6, -0.6, -1] }],
  ], out: 0.3 },
  twirl: { group: 'Feelings', keys: [
    [0.0, {}],
    [0.18, { hip: [0, -0.08, 0], twist: -0.3, ...two({ '': [0.36, 0.85, 0.05] }) }],
    [0.3, { spin: 0.3, up: 0.02, ...two({ '': [0.56, 1.12, 0.02], e: [0, -0.3, -1] }), ...toes(0.4) }, 'in'],
    [0.6, { spin: 3.3, up: 0.05, ...two({ '': [0.56, 1.14, 0.02], e: [0, -0.3, -1] }), ...toes(0.5) }, 'line'],
    [0.9, { spin: 6.0, up: 0.02, ...two({ '': [0.56, 1.12, 0.02], e: [0, -0.3, -1] }), ...toes(0.4) }, 'line'],
    [1.05, { spin: 6.2832, hip: [0, -0.07, 0], ...two({ '': [0.45, 1.0, 0.06] }) }, 'out'],
    [1.35, { spin: 6.2832 }],
  ] },
  laugh: { group: 'Feelings', in: 0.25, loop: [0, 0.32], keys: [
    [0.0, { lean: -0.1, bend: -0.08, nod: -0.25, ...two({ '': [0.16, 0.92, 0.24], e: [1, -0.5, -0.5], g: [-0.5, -0.3, 1], p: [-0.3, 0, -1] }) }],
    [0.16, { lean: -0.08, bend: -0.01, nod: -0.12, hip: [0, -0.02, 0], ...two({ '': [0.16, 0.9, 0.24], e: [1, -0.5, -0.5], g: [-0.5, -0.3, 1], p: [-0.3, 0, -1] }) }],
    [0.32, { lean: -0.1, bend: -0.08, nod: -0.25, ...two({ '': [0.16, 0.92, 0.24], e: [1, -0.5, -0.5], g: [-0.5, -0.3, 1], p: [-0.3, 0, -1] }) }],
  ], out: 0.3 },
  proud: { group: 'Feelings', in: 0.35, loop: [0.1, 0.1], keys: [
    [0.0, { ...two(onHips), bend: -0.08, lean: -0.02, nod: -0.14, ...two({ f: [0.05, 0] }) }],
    [0.4, { ...two(onHips), bend: -0.08, lean: -0.02, nod: -0.14, ...two({ f: [0.05, 0] }) }],
  ], out: 0.35 },
  slump: { group: 'Feelings', in: 0.6, loop: [0, 2.4], keys: [
    [0.0, { nod: 0.55, bend: 0.38, lean: 0.08, hip: [0, -0.03, -0.02], ...two({ '': [0.25, 0.71, 0.04], hang: 1 }) }],
    [1.2, { nod: 0.6, bend: 0.45, lean: 0.1, hip: [0, -0.04, -0.03], ...two({ '': [0.25, 0.71, 0.04], hang: 1 }) }],
    [2.4, { nod: 0.55, bend: 0.38, lean: 0.08, hip: [0, -0.03, -0.02], ...two({ '': [0.25, 0.71, 0.04], hang: 1 }) }],
  ], out: 0.5 },
  stomp: { group: 'Feelings', keys: [
    [0.0, {}],
    [0.18, { fR: [0.02, 0.05, 0.16, 0.2], hip: [0.04, 0, 0], lean: 0.12, nod: 0.15, ...two({ '': [0.3, 0.75, -0.08], e: [0.5, 0, -1] }) }],
    [0.3, { fR: [0.02, 0.06], hip: [0.02, -0.05, 0], lean: 0.16, nod: 0.2, ...two({ '': [0.31, 0.72, -0.04], e: [0.5, 0, -1] }) }, 'in'],
    [0.5, { fR: [0.02, 0.05, 0.16, 0.2], hip: [0.04, 0, 0], lean: 0.12, nod: 0.15, ...two({ '': [0.3, 0.75, -0.08], e: [0.5, 0, -1] }) }],
    [0.62, { fR: [0.02, 0.06], hip: [0.02, -0.05, 0], lean: 0.16, nod: 0.2, ...two({ '': [0.31, 0.72, -0.04], e: [0.5, 0, -1] }) }, 'in'],
    [0.9, { fR: [0.02, 0.06], hip: [0.02, -0.03, 0], lean: 0.14, nod: 0.2, ...two({ '': [0.31, 0.72, -0.04], e: [0.5, 0, -1] }) }],
    [1.15, {}],
  ], marks: { stomp: 0.3, again: 0.62 } },
  facepalm: { group: 'Feelings', keys: [
    [0.0, {}],
    [0.35, { R: [0.03, 1.15, 0.3], eR: [1, -0.9, 0.2], gR: [-0.1, 1, 0.1], pR: [0, 0.1, -1], nod: 0.3, bend: 0.08 }],
    [0.7, { R: [0.03, 1.15, 0.3], eR: [1, -0.9, 0.2], gR: [-0.1, 1, 0.1], pR: [0, 0.1, -1], nod: 0.3, bend: 0.08, look: 0.08 }],
    [1.0, { R: [0.03, 1.15, 0.3], eR: [1, -0.9, 0.2], gR: [-0.1, 1, 0.1], pR: [0, 0.1, -1], nod: 0.3, bend: 0.08, look: -0.08 }],
    [1.3, { R: [0.03, 1.15, 0.3], eR: [1, -0.9, 0.2], gR: [-0.1, 1, 0.1], pR: [0, 0.1, -1], nod: 0.3, bend: 0.08 }],
    [1.7, {}],
  ] },
  plead: { group: 'Feelings', in: 0.3, loop: [0, 0.6], keys: [
    [0.0, { ...two({ '': [0.024, 1.18, 0.27], e: [0.8, -1, 0], g: [0, 0.9, 0.5], p: [-1, 0, 0] }), hip: [0, -0.1, 0], lean: 0.1, nod: -0.25 }],
    [0.3, { ...two({ '': [0.024, 1.22, 0.27], e: [0.8, -1, 0], g: [0, 0.9, 0.5], p: [-1, 0, 0] }), hip: [0, -0.06, 0], lean: 0.1, nod: -0.25 }],
    [0.6, { ...two({ '': [0.024, 1.18, 0.27], e: [0.8, -1, 0], g: [0, 0.9, 0.5], p: [-1, 0, 0] }), hip: [0, -0.1, 0], lean: 0.1, nod: -0.25 }],
  ], out: 0.3 },
  fear: { group: 'Feelings', in: 0.2, loop: [0, 0.24], keys: [
    [0.0, { lean: -0.14, bend: -0.05, hip: [0.012, -0.06, -0.03], nod: 0.05, ...two({ '': [0.17, 1.2, 0.24], e: [0.8, -1, -0.2], g: [0, 1, 0.2], p: [0, -0.2, 1] }) }],
    [0.12, { lean: -0.14, bend: -0.05, hip: [-0.012, -0.06, -0.03], nod: 0.05, ...two({ '': [0.17, 1.2, 0.24], e: [0.8, -1, -0.2], g: [0, 1, 0.2], p: [0, -0.2, 1] }) }],
    [0.24, { lean: -0.14, bend: -0.05, hip: [0.012, -0.06, -0.03], nod: 0.05, ...two({ '': [0.17, 1.2, 0.24], e: [0.8, -1, -0.2], g: [0, 1, 0.2], p: [0, -0.2, 1] }) }],
  ], out: 0.3 },
  surprise: { group: 'Feelings', in: 0.08, keys: [
    [0.0, {}],
    [0.12, { up: 0.05, lean: -0.1, bend: -0.06, nod: -0.12, ...two({ '': [0.45, 1.15, 0.08], e: [0.6, -1, -0.3], g: [0.7, 0.7, 0.2], p: [0, 0, 1] }), ...toes(0.4) }, 'out'],
    [0.25, { lean: -0.1, bend: -0.06, nod: -0.12, hip: [0, -0.04, 0], ...two({ '': [0.45, 1.15, 0.08], e: [0.6, -1, -0.3], g: [0.7, 0.7, 0.2], p: [0, 0, 1] }) }, 'in'],
    [0.7, { lean: -0.08, bend: -0.05, nod: -0.1, ...two({ '': [0.45, 1.13, 0.08], e: [0.6, -1, -0.3], g: [0.7, 0.7, 0.2], p: [0, 0, 1] }) }],
    [1.0, {}],
  ] },

  // ================================================================ action
  jump: { group: 'Action', keys: [
    [0.0, {}],
    [0.2, { hip: [0, -0.2, -0.05], lean: 0.3, bend: 0.1, nod: -0.1, ...two({ '': [0.26, 0.78, -0.18], e: [0.3, 0.3, -1] }) }],
    [0.3, { hip: [0, 0.02, 0], lean: 0.05, ...two({ '': [0.3, 1.25, 0.25], e: [1, -0.5, -0.2] }), ...toes(0.6) }, 'in'],
    [0.55, { up: 0.42, lean: -0.03, ...two({ '': [0.38, 1.45, 0.1], e: [1, -0.2, -0.2] }), ...two({ f: [0, -0.05, 0.06, 0.5] }) }, 'out'],
    [0.8, { ...two({ '': [0.34, 1.1, 0.22], e: [1, -0.5, -0.2] }), ...toes(0.35) }, 'in'],
    [0.9, { hip: [0, -0.16, -0.04], lean: 0.25, ...two({ '': [0.3, 0.9, 0.2], e: [1, -0.5, -0.5] }) }, 'out'],
    [1.15, {}],
  ], marks: { leave: 0.3, top: 0.55, land: 0.8 } },
  hop: { group: 'Action', in: 0.06, out: 0.12, keys: [
    [0.0, {}],
    [0.08, { hip: [0, -0.07, 0], lean: 0.05, ...two({ '': [0.27, 0.86, 0.1], e: [0.3, -0.2, -1] }) }],
    [0.14, { ...two({ '': [0.27, 0.88, 0.1], e: [0.3, -0.2, -1] }), ...toes(0.5) }, 'in'],
    [0.27, { up: 0.13, ...two({ '': [0.27, 0.9, 0.1], e: [0.3, -0.2, -1] }), ...toes(0.6, 0.03) }, 'out'],
    [0.4, { ...two({ '': [0.27, 0.88, 0.1], e: [0.3, -0.2, -1] }), ...toes(0.3) }, 'in'],
    [0.48, { hip: [0, -0.06, 0], lean: 0.04, ...two({ '': [0.27, 0.86, 0.1], e: [0.3, -0.2, -1] }) }, 'out'],
    [0.6, {}],
  ], marks: { leave: 0.14, land: 0.4 } },
  duck: { group: 'Action', in: 0.08, loop: [0.16, 0.16], keys: [
    [0.0, {}],
    [0.16, { hip: [0, -0.32, -0.1], lean: 0.62, bend: 0.32, nod: 0.1, ...two({ '': [0.32, 1.3, 0.12], e: [1, -0.4, 0.3], g: [-0.3, 1, 0], p: [-1, 0, 0] }) }, 'out'],
    [0.5, { hip: [0, -0.32, -0.1], lean: 0.62, bend: 0.32, nod: 0.1, ...two({ '': [0.32, 1.3, 0.12], e: [1, -0.4, 0.3], g: [-0.3, 1, 0], p: [-1, 0, 0] }) }],
  ], out: 0.3 },
  crouch: { group: 'Action', in: 0.3, loop: [0.1, 0.1], keys: [
    [0.0, { hip: [0, -0.33, -0.14], lean: 0.5, bend: 0.2, nod: -0.35, ...two({ '': [0.2, 0.78, 0.28] }) }],
    [0.4, { hip: [0, -0.33, -0.14], lean: 0.5, bend: 0.2, nod: -0.35, ...two({ '': [0.2, 0.78, 0.28] }) }],
  ], out: 0.35 },
  sit: { group: 'Action', loop: [0.6, 0.6], keys: [
    [0.0, {}],
    [0.25, { hip: [0, -0.08, -0.12], lean: 0.35, bend: 0.1, ...two({ '': [0.24, 0.78, 0.18] }) }],
    [0.6, { hip: [0, -0.24, -0.29], lean: 0.04, ...two({ hold: [0.1, 0.56, -0.1], g: [0, -0.2, 1], p: [0, -1, 0], e: [0.8, -0.3, -1] }) }],
    [1.0, { hip: [0, -0.1, -0.14], lean: 0.4, bend: 0.1, ...two({ '': [0.24, 0.78, 0.18] }) }],
    [1.35, {}],
  ] },
  dodge: { group: 'Action', in: 0.06, keys: [
    [0.0, {}],
    [0.14, { hip: [0.16, -0.08, 0], tip: 0.1, sway: 0.28, tilt: -0.2, fL: [0.12, 0], ...two({ '': [0.34, 0.86, 0.06] }) }, 'out'],
    [0.4, { hip: [0.16, -0.08, 0], tip: 0.1, sway: 0.28, tilt: -0.2, fL: [0.12, 0], ...two({ '': [0.34, 0.86, 0.06] }) }],
    [0.65, {}],
  ] },
  ready: { group: 'Action', in: 0.25, loop: [0.1, 0.1], keys: [
    [0.0, { hip: [0, -0.1, -0.04], lean: 0.26, nod: -0.22, fL: [0.07, 0.06], fR: [0.07, -0.06, 0, 0.1], ...two({ '': [0.25, 0.95, 0.2], e: [0.6, -0.4, -1] }) }],
    [0.4, { hip: [0, -0.1, -0.04], lean: 0.26, nod: -0.22, fL: [0.07, 0.06], fR: [0.07, -0.06, 0, 0.1], ...two({ '': [0.25, 0.95, 0.2], e: [0.6, -0.4, -1] }) }],
  ], out: 0.3 },
  hit: { group: 'Action', in: 0.05, keys: [
    [0.0, {}],
    [0.1, { lean: -0.22, bend: -0.2, nod: 0.25, hip: [0, -0.03, -0.08], fR: [0, -0.22, 0.03], ...two({ '': [0.3, 1.15, 0.3], e: [0.8, -1, 0] }) }, 'out'],
    [0.3, { lean: -0.16, bend: -0.14, nod: -0.2, hip: [0, -0.06, -0.1], fR: [0, -0.24], ...two({ '': [0.42, 1.05, 0.12], e: [0.8, -1, 0] }) }],
    [0.6, { lean: 0.1, bend: 0.06, hip: [0, -0.05, -0.06], fR: [0, -0.24], ...two({ '': [0.3, 0.85, 0.1] }) }],
    [0.9, {}],
  ], marks: { hit: 0.1 } },
  stumble: { group: 'Action', in: 0.06, keys: [
    [0.0, {}],
    [0.16, { lean: 0.45, bend: 0.2, nod: -0.25, hip: [0, -0.05, 0.1], fR: [0, 0.32, 0.02], L: [0.4, 1.25, 0.15], eL: [1, -0.3, 0], R: [0.4, 0.95, -0.2], eR: [1, 0, -0.5] }, 'out'],
    [0.38, { lean: 0.38, bend: 0.15, nod: -0.2, hip: [0, -0.1, 0.12], fR: [0, 0.32], L: [0.38, 0.9, -0.2], eL: [1, 0, -0.5], R: [0.4, 1.25, 0.15], eR: [1, -0.3, 0] }],
    [0.65, { lean: 0.12, hip: [0, -0.04, 0.06], fR: [0, 0.2], ...two({ '': [0.36, 0.85, 0.05] }) }],
    [0.95, {}],
  ] },
  fall: { group: 'Action', in: 0.06, loop: [1.0, 2.0], keys: [
    [0.0, {}],
    [0.18, { lean: -0.3, bend: -0.15, hip: [0, -0.1, -0.12], nod: 0.2, ...two({ '': [0.42, 1.3, 0.2], e: [1, -0.5, 0] }), ...two({ f: [0, 0.05, 0, -0.3] }) }, 'out'],
    [0.5, { lean: -0.9, hip: [0, -0.5, -0.36], nod: 0.5, ...two({ '': [0.24, 0.72, -0.25], e: [1, 0.2, -0.6], hang: 1 }), ...two({ f: [0.02, 0.1, 0, -0.5] }) }, 'in'],
    [0.62, { lean: -0.86, hip: [0, -0.48, -0.36], nod: 0.45, ...two({ '': [0.24, 0.72, -0.25], e: [1, 0.2, -0.6], hang: 1 }), ...two({ f: [0.02, 0.14, 0, -0.55] }) }, 'out'],
    [1.0, { lean: -0.9, hip: [0, -0.5, -0.36], nod: 0.5, tilt: 0.12, ...two({ '': [0.24, 0.72, -0.25], e: [1, 0.2, -0.6], hang: 1 }), ...two({ f: [0.02, 0.14, 0, -0.55] }) }],
    [1.5, { lean: -0.9, hip: [0, -0.5, -0.36], nod: 0.45, tilt: -0.12, look: 0.1, ...two({ '': [0.24, 0.72, -0.25], e: [1, 0.2, -0.6], hang: 1 }), ...two({ f: [0.02, 0.14, 0, -0.55] }) }],
    [2.0, { lean: -0.9, hip: [0, -0.5, -0.36], nod: 0.5, tilt: 0.12, ...two({ '': [0.24, 0.72, -0.25], e: [1, 0.2, -0.6], hang: 1 }), ...two({ f: [0.02, 0.14, 0, -0.55] }) }],
    [2.4, { lean: 0.2, bend: 0.3, hip: [0, -0.42, -0.2], nod: 0.1, ...two({ '': [0.2, 0.8, 0.3] }), ...two({ f: [0.02, 0.05] }) }],
    [2.8, { lean: 0.5, bend: 0.2, hip: [0, -0.25, -0.1], nod: -0.2, ...two({ '': [0.22, 0.8, 0.25] }) }],
    [3.2, {}],
  ], marks: { down: 0.5 } },
  dizzy: { group: 'Action', in: 0.3, loop: [0, 1.6], keys: [
    [0.0, { lean: 0.1, tip: 0, hip: [0, -0.04, 0.03], bend: 0.06, sway: 0, nod: 0.15, tilt: 0.2, ...two({ '': [0.33, 0.76, 0.05], hang: 1 }) }],
    [0.4, { lean: 0, tip: 0.1, hip: [0.03, -0.04, 0], bend: 0, sway: 0.06, nod: -0.15, tilt: 0.1, ...two({ '': [0.33, 0.76, 0.05], hang: 1 }) }, 'line'],
    [0.8, { lean: -0.1, tip: 0, hip: [0, -0.04, -0.03], bend: -0.06, sway: 0, nod: -0.1, tilt: -0.2, ...two({ '': [0.33, 0.76, 0.05], hang: 1 }) }, 'line'],
    [1.2, { lean: 0, tip: -0.1, hip: [-0.03, -0.04, 0], bend: 0, sway: -0.06, nod: 0.15, tilt: -0.1, ...two({ '': [0.33, 0.76, 0.05], hang: 1 }) }, 'line'],
    [1.6, { lean: 0.1, tip: 0, hip: [0, -0.04, 0.03], bend: 0.06, sway: 0, nod: 0.15, tilt: 0.2, ...two({ '': [0.33, 0.76, 0.05], hang: 1 }) }, 'line'],
  ], out: 0.4 },
  balance: { group: 'Action', in: 0.3, loop: [0, 1.6], keys: [
    [0.0, { L: [0.56, 1.2, 0], R: [0.56, 1.0, 0], ...two({ e: [0, -0.3, -1], g: [1, 0, 0], p: [0, -1, 0] }), sway: -0.08, tilt: 0.06 }],
    [0.8, { L: [0.56, 1.0, 0], R: [0.56, 1.2, 0], ...two({ e: [0, -0.3, -1], g: [1, 0, 0], p: [0, -1, 0] }), sway: 0.08, tilt: -0.06 }],
    [1.6, { L: [0.56, 1.2, 0], R: [0.56, 1.0, 0], ...two({ e: [0, -0.3, -1], g: [1, 0, 0], p: [0, -1, 0] }), sway: -0.08, tilt: 0.06 }],
  ], out: 0.3 },
  ouch: { group: 'Action', in: 0.1, loop: [0.1, 0.8], keys: [
    [0.0, { fR: [0.02, 0.14, 0.2, 0.3], hip: [0.05, 0, 0], tip: -0.04, lean: 0.1, nod: 0.2, R: [0.22, 0.8, 0.26], L: [0.38, 0.95, 0.05] }],
    [0.1, { fR: [0.02, 0.14, 0.2, 0.3], hip: [0.05, -0.05, 0], tip: -0.04, lean: 0.12, nod: 0.2, R: [0.22, 0.8, 0.26], L: [0.38, 0.95, 0.05] }],
    [0.18, { fR: [0.02, 0.14, 0.2, 0.3], fL: [0, 0, 0, 0.5], hip: [0.05, 0, 0], tip: -0.04, lean: 0.1, nod: 0.15, R: [0.22, 0.8, 0.26], L: [0.4, 1.0, 0.05] }, 'in'],
    [0.33, { fR: [0.02, 0.14, 0.26, 0.3], fL: [0, 0, 0.07, 0.5], hip: [0.05, 0.07, 0], tip: -0.04, lean: 0.1, nod: 0.1, R: [0.22, 0.82, 0.26], L: [0.42, 1.05, 0.05] }, 'out'],
    [0.48, { fR: [0.02, 0.14, 0.2, 0.3], fL: [0, 0, 0, 0.3], hip: [0.05, 0, 0], tip: -0.04, lean: 0.1, nod: 0.15, R: [0.22, 0.8, 0.26], L: [0.4, 1.0, 0.05] }, 'in'],
    [0.58, { fR: [0.02, 0.14, 0.2, 0.3], hip: [0.05, -0.05, 0], tip: -0.04, lean: 0.12, nod: 0.2, R: [0.22, 0.8, 0.26], L: [0.38, 0.95, 0.05] }, 'out'],
    [0.8, { fR: [0.02, 0.14, 0.2, 0.3], hip: [0.05, -0.05, 0], tip: -0.04, lean: 0.12, nod: 0.2, R: [0.22, 0.8, 0.26], L: [0.38, 0.95, 0.05] }],
  ], out: 0.3 },

  // ================================================================ work: hands on things
  push: { group: 'Work', in: 0.3, loop: [0.1, 0.1], keys: [
    [0.0, { ...two(pushing), lean: 0.3, hip: [0, -0.05, 0.04], fR: [0, -0.3], fL: [0, 0.1], nod: -0.2 }],
    [0.4, { ...two(pushing), lean: 0.3, hip: [0, -0.05, 0.04], fR: [0, -0.3], fL: [0, 0.1], nod: -0.2 }],
  ], out: 0.3 },
  pull: { group: 'Work', in: 0.3, loop: [0, 1.0], keys: [
    [0.0, { L: [0.04, 1.0, 0.36], R: [0.04, 0.96, 0.28], ...two({ e: [0.8, -1, -0.3], g: [-0.3, 0.2, 1], p: [-1, 0, 0] }), lean: -0.22, hip: [0, -0.1, -0.1], fL: [0.02, 0.2, 0, -0.2], fR: [0.02, -0.12], nod: 0.15 }],
    [0.45, { L: [0.06, 0.98, 0.26], R: [0.06, 0.94, 0.2], ...two({ e: [0.8, -1, -0.5], g: [-0.3, 0.2, 1], p: [-1, 0, 0] }), lean: -0.42, hip: [0, -0.16, -0.2], fL: [0.02, 0.2, 0, -0.2], fR: [0.02, -0.12], nod: 0.25 }, 'out'],
    [1.0, { L: [0.04, 1.0, 0.36], R: [0.04, 0.96, 0.28], ...two({ e: [0.8, -1, -0.3], g: [-0.3, 0.2, 1], p: [-1, 0, 0] }), lean: -0.22, hip: [0, -0.1, -0.1], fL: [0.02, 0.2, 0, -0.2], fR: [0.02, -0.12], nod: 0.15 }],
  ], marks: { heave: 0.45 }, out: 0.3 },
  carry: { group: 'Work', in: 0.3, loop: [0.1, 0.1], keys: [[0.0, { ...two(holdBox), lean: -0.06 }], [0.4, { ...two(holdBox), lean: -0.06 }]], out: 0.3 },
  carryUp: { group: 'Work', in: 0.35, loop: [0.1, 0.1], keys: [
    [0.0, { ...two({ '': [0.33, 1.47, 0.06], e: [1, -0.3, 0.1], g: [0.1, 1, 0], p: [-1, 0.3, 0] }) }],
    [0.4, { ...two({ '': [0.33, 1.47, 0.06], e: [1, -0.3, 0.1], g: [0.1, 1, 0], p: [-1, 0.3, 0] }) }],
  ], out: 0.35 },
  case: { group: 'Work', in: 0.3, loop: [0.1, 0.1], keys: [
    [0.0, { R: [0.3, 0.71, 0.02], eR: [0.15, -0.35, -1], sway: 0.06, hip: [0.01, 0, 0] }],
    [0.4, { R: [0.3, 0.71, 0.02], eR: [0.15, -0.35, -1], sway: 0.06, hip: [0.01, 0, 0] }],
  ], out: 0.3 },
  lift: { group: 'Work', loop: [1.3, 1.3], keys: [
    [0.0, {}],
    [0.45, { hip: [0, -0.26, -0.14], lean: 0.75, bend: 0.4, nod: -0.3, ...two({ hold: [0.15, 0.2, 0.3], e: [1, 0.2, -0.3], g: [0, -1, 0.2], p: [-1, 0, 0] }) }],
    [0.6, { hip: [0, -0.27, -0.14], lean: 0.75, bend: 0.4, nod: -0.3, ...two({ hold: [0.15, 0.2, 0.3], e: [1, 0.2, -0.3], g: [0, -1, 0.2], p: [-1, 0, 0] }) }],
    [1.0, { hip: [0, -0.1, -0.06], lean: 0.25, bend: 0.1, ...two({ '': [0.17, 0.8, 0.27], e: [0.5, -0.6, -1], g: [0, 0.1, 1], p: [-1, 0, 0] }) }],
    [1.3, { ...two(holdBox), lean: -0.06 }],
    [1.6, { ...two(holdBox), lean: -0.06 }],
  ], marks: { grab: 0.6 } },
  throw: { group: 'Work', keys: [
    [0.0, {}],
    [0.25, { twist: -0.55, turn: -0.15, hip: [0, -0.03, -0.05], R: [0.32, 1.36, -0.2], eR: [1, -0.5, -0.5], gR: [0.2, 1, -0.3], pR: [0, 0.3, 1], L: [0.14, 1.12, 0.36], eL: [0.5, -1, 0], fL: [0, 0.1, 0.03], look: 0.5 }],
    [0.42, { twist: 0.35, turn: 0.1, lean: 0.12, hip: [0, -0.04, 0.05], R: [0.2, 1.34, 0.32], eR: [1, -0.6, -0.2], gR: [0, 0.6, 1], pR: [0, -0.5, 1], L: [0.3, 0.85, -0.1], fL: [0, 0.26], fR: [0, 0, 0, 0.3], look: -0.25 }, 'in'],
    [0.6, { twist: 0.6, turn: 0.15, lean: 0.3, hip: [0, -0.08, 0.08], R: [-0.02, 0.86, 0.3], eR: [1, -0.3, 0], L: [0.32, 0.88, -0.16], fL: [0, 0.26], fR: [0, 0, 0, 0.45], look: -0.45 }, 'out'],
    [0.85, { twist: 0.3, lean: 0.15, hip: [0, -0.04, 0.05], R: [0.1, 0.8, 0.26], fL: [0, 0.2], fR: [0, 0, 0, 0.2] }],
    [1.1, {}],
  ], marks: { release: 0.42 } },
  toss: { group: 'Work', keys: [
    [0.0, {}],
    [0.3, { R: [0.28, 0.76, -0.26], eR: [0.3, 0.3, -1], gR: [0, -1, -0.5], pR: [0, -0.5, 1], hip: [0, -0.12, -0.02], lean: 0.25, fL: [0, 0.18], nod: -0.2 }],
    [0.5, { R: [0.2, 1.08, 0.38], eR: [0.4, -1, -0.2], gR: [0, 0.5, 1], pR: [0, 1, -0.5], hip: [0, -0.02, 0.05], lean: 0.05, fL: [0, 0.18], fR: [0, 0, 0, 0.3], nod: -0.1 }, 'in'],
    [0.7, { R: [0.2, 1.3, 0.3], eR: [0.4, -1, -0.2], gR: [0, 1, 0.5], pR: [0, 0.5, -1], lean: -0.02, fL: [0, 0.18], fR: [0, 0, 0, 0.3] }, 'out'],
    [1.0, {}],
  ], marks: { release: 0.5 } },
  catch: { group: 'Work', in: 0.2, loop: [0.1, 0.1], keys: [
    [0.0, { ...two({ '': [0.15, 1.22, 0.3], e: [0.8, -1, -0.2], g: [0.2, 1, 0.3], p: [-0.3, -0.2, 1] }), hip: [0, -0.07, 0], lean: 0.08, nod: -0.15, ...two({ f: [0.04, 0] }) }],
    [0.3, { ...two({ '': [0.15, 1.22, 0.3], e: [0.8, -1, -0.2], g: [0.2, 1, 0.3], p: [-0.3, -0.2, 1] }), hip: [0, -0.07, 0], lean: 0.08, nod: -0.15, ...two({ f: [0.04, 0] }) }],
    [0.4, { ...two({ '': [0.06, 1.14, 0.3], e: [0.8, -1, -0.2], g: [0, 0.7, 0.7], p: [-1, 0, 0.1] }), hip: [0, -0.08, 0], lean: 0.05, nod: 0.1, ...two({ f: [0.04, 0] }) }, 'snap'],
    [0.6, { ...two({ '': [0.07, 1.06, 0.22], e: [0.8, -1, -0.2], g: [0, 0.7, 0.7], p: [-1, 0, 0.1] }), hip: [0, -0.1, -0.02], lean: -0.02, nod: 0.25, ...two({ f: [0.04, 0] }) }],
    [0.9, { ...two({ '': [0.07, 1.06, 0.22], e: [0.8, -1, -0.2], g: [0, 0.7, 0.7], p: [-1, 0, 0.1] }), nod: 0.2 }],
  ], marks: { catch: 0.4 }, out: 0.3 },
  kick: { group: 'Work', keys: [
    [0.0, {}],
    [0.22, { fR: [0, -0.26, 0.12, 0.6], hip: [0.04, -0.02, 0.02], lean: 0.12, L: [0.2, 0.95, 0.3], R: [0.34, 0.85, -0.2] }],
    [0.38, { fR: [0, 0.42, 0.3, -0.25], hip: [0.04, 0, 0], lean: -0.14, L: [0.34, 0.85, -0.18], R: [0.25, 1.0, 0.3] }, 'in'],
    [0.5, { fR: [0, 0.46, 0.36, -0.2], hip: [0.04, 0.01, 0], lean: -0.18, L: [0.36, 0.88, -0.2], R: [0.25, 1.05, 0.3] }, 'out'],
    [0.8, { fR: [0, 0.1, 0.03], hip: [0.02, 0, 0], L: [0.3, 0.75, 0], R: [0.3, 0.75, 0] }],
    [1.0, {}],
  ], marks: { kick: 0.38 } },
  hammer: { group: 'Work', in: 0.25, loop: [0, 0.7], keys: [
    [0.0, { R: [0.28, 1.4, 0.02], eR: [0.6, -0.3, -1], gR: [0, 1, -0.3], pR: [-1, 0, 0], L: [0.1, 0.92, 0.3], eL: [0.8, -1, -0.2], bend: -0.04, lean: 0.06, nod: 0.25, hip: [0, -0.04, 0] }],
    [0.42, { R: [0.28, 1.4, 0.02], eR: [0.6, -0.3, -1], gR: [0, 1, -0.3], pR: [-1, 0, 0], L: [0.1, 0.92, 0.3], eL: [0.8, -1, -0.2], bend: -0.04, lean: 0.06, nod: 0.25, hip: [0, -0.04, 0] }],
    [0.54, { R: [0.12, 0.88, 0.37], eR: [0.8, -0.6, -1], gR: [0, -0.3, 1], pR: [-1, 0, 0], L: [0.1, 0.92, 0.3], eL: [0.8, -1, -0.2], bend: 0.28, lean: 0.14, nod: 0.3, hip: [0, -0.08, 0] }, 'in'],
    [0.7, { R: [0.28, 1.4, 0.02], eR: [0.6, -0.3, -1], gR: [0, 1, -0.3], pR: [-1, 0, 0], L: [0.1, 0.92, 0.3], eL: [0.8, -1, -0.2], bend: -0.04, lean: 0.06, nod: 0.25, hip: [0, -0.04, 0] }],
  ], marks: { hit: 0.54 }, out: 0.3 },
  shovel: { group: 'Work', in: 0.3, loop: [0, 1.4], keys: [
    [0.0, { lean: 0.55, bend: 0.3, hip: [0, -0.14, -0.08], twist: -0.25, nod: -0.25, R: [0.2, 0.86, 0.12], eR: [0.6, 0.3, -1], L: [0.02, 0.72, 0.38], eL: [1, -0.3, 0], fL: [0.03, 0.14], fR: [0.03, -0.1] }],
    [0.4, { lean: 0.6, bend: 0.34, hip: [0, -0.16, -0.04], twist: -0.2, nod: -0.25, R: [0.16, 0.86, 0.2], eR: [0.6, 0.3, -1], L: [0.02, 0.74, 0.41], eL: [1, -0.3, 0], fL: [0.03, 0.14], fR: [0.03, -0.1] }],
    [0.75, { lean: 0.2, bend: 0.05, hip: [0, -0.06, -0.03], twist: 0.2, nod: -0.1, R: [0.12, 0.95, 0.24], eR: [0.8, -0.5, -1], L: [0.2, 1.05, 0.33], eL: [1, -0.5, 0], fL: [0.03, 0.14], fR: [0.03, -0.1] }],
    [0.95, { lean: 0.1, bend: -0.02, hip: [0, -0.03, 0], twist: 0.6, nod: 0, look: -0.2, R: [0.1, 1.05, 0.28], eR: [0.8, -0.5, -1], L: [0.32, 1.2, 0.26], eL: [1, -0.4, 0], fL: [0.03, 0.14], fR: [0.03, -0.1] }, 'snap'],
    [1.4, { lean: 0.55, bend: 0.3, hip: [0, -0.14, -0.08], twist: -0.25, nod: -0.25, R: [0.2, 0.86, 0.12], eR: [0.6, 0.3, -1], L: [0.02, 0.72, 0.38], eL: [1, -0.3, 0], fL: [0.03, 0.14], fR: [0.03, -0.1] }],
  ], marks: { dig: 0.4, throw: 0.95 }, out: 0.35 },
  lever: { group: 'Work', keys: [
    [0.0, {}],
    [0.35, { ...two({ '': [0.06, 1.18, 0.4], e: [0.8, -1, -0.2], g: [-0.3, 0.3, 1], p: [-1, 0, 0] }), lean: 0.12, fL: [0.03, 0.16], fR: [0.03, -0.08] }],
    [0.5, { ...two({ '': [0.06, 1.18, 0.4], e: [0.8, -1, -0.2], g: [-0.3, 0.3, 1], p: [-1, 0, 0] }), lean: 0.14, fL: [0.03, 0.16], fR: [0.03, -0.08] }],
    [0.9, { ...two({ '': [0.07, 1.02, 0.22], e: [0.8, -0.6, -1], g: [-0.3, 0.3, 1], p: [-1, 0, 0] }), lean: -0.28, hip: [0, -0.12, -0.14], fL: [0.03, 0.16, 0, -0.2], fR: [0.03, -0.08], nod: 0.2 }],
    [1.2, { ...two({ '': [0.07, 1.02, 0.22], e: [0.8, -0.6, -1], g: [-0.3, 0.3, 1], p: [-1, 0, 0] }), lean: -0.26, hip: [0, -0.12, -0.14], fL: [0.03, 0.16, 0, -0.2], fR: [0.03, -0.08], nod: 0.2 }],
    [1.6, {}],
  ], marks: { pulled: 0.9 } },
  crank: { group: 'Work', in: 0.25, loop: [0, 0.8], keys: [
    [0.0, { R: [0.1, 1.12, 0.36], eR: [0.8, -1, -0.3], gR: [-0.3, 0, 1], pR: [0, -1, 0], L: [0.2, 0.92, 0.24], eL: [0.6, -0.6, -1], lean: 0.12, bend: 0.02, hip: [0, -0.03, 0] }],
    [0.2, { R: [0.2, 1.02, 0.36], eR: [0.8, -1, -0.3], gR: [-0.3, 0, 1], pR: [0, -1, 0], L: [0.2, 0.92, 0.24], eL: [0.6, -0.6, -1], lean: 0.14, bend: 0.05, hip: [0, -0.04, 0] }, 'line'],
    [0.4, { R: [0.1, 0.92, 0.36], eR: [0.8, -1, -0.3], gR: [-0.3, 0, 1], pR: [0, -1, 0], L: [0.2, 0.92, 0.24], eL: [0.6, -0.6, -1], lean: 0.16, bend: 0.1, hip: [0, -0.06, 0] }, 'line'],
    [0.6, { R: [0.0, 1.02, 0.36], eR: [0.8, -1, -0.3], gR: [-0.3, 0, 1], pR: [0, -1, 0], L: [0.2, 0.92, 0.24], eL: [0.6, -0.6, -1], lean: 0.14, bend: 0.05, hip: [0, -0.04, 0] }, 'line'],
    [0.8, { R: [0.1, 1.12, 0.36], eR: [0.8, -1, -0.3], gR: [-0.3, 0, 1], pR: [0, -1, 0], L: [0.2, 0.92, 0.24], eL: [0.6, -0.6, -1], lean: 0.12, bend: 0.02, hip: [0, -0.03, 0] }, 'line'],
  ], marks: { round: 0.8 }, out: 0.3 },
  pump: { group: 'Work', in: 0.3, loop: [0, 1.0], keys: [
    [0.0, { ...two({ '': [0.14, 1.26, 0.28], e: [0.8, -1, -0.2], g: [0, 0.2, 1], p: [0, -1, 0] }), lean: -0.04, hip: [0, 0.01, 0], ...toes(0.2), nod: -0.1 }],
    [0.45, { ...two({ '': [0.14, 0.82, 0.3], e: [1, -0.3, -0.6], g: [0, -0.3, 1], p: [0, -1, 0] }), lean: 0.5, bend: 0.25, hip: [0, -0.16, -0.1], nod: -0.25 }, 'in'],
    [1.0, { ...two({ '': [0.14, 1.26, 0.28], e: [0.8, -1, -0.2], g: [0, 0.2, 1], p: [0, -1, 0] }), lean: -0.04, hip: [0, 0.01, 0], ...toes(0.2), nod: -0.1 }],
  ], marks: { down: 0.45 }, out: 0.3 },
  steer: { group: 'Work', in: 0.3, loop: [0, 2.0], keys: [
    [0.0, { ...two({ '': [0.14, 1.1, 0.34], e: [0.8, -1, -0.2], g: [0, 0.3, 1], p: [-1, 0, 0] }) }],
    [0.5, { R: [0.16, 0.99, 0.34], L: [0.05, 1.17, 0.34], ...two({ e: [0.8, -1, -0.2], g: [0, 0.3, 1], p: [-1, 0, 0] }), sway: -0.06, tilt: -0.05 }],
    [1.0, { ...two({ '': [0.14, 1.1, 0.34], e: [0.8, -1, -0.2], g: [0, 0.3, 1], p: [-1, 0, 0] }) }],
    [1.5, { L: [0.16, 0.99, 0.34], R: [0.05, 1.17, 0.34], ...two({ e: [0.8, -1, -0.2], g: [0, 0.3, 1], p: [-1, 0, 0] }), sway: 0.06, tilt: 0.05 }],
    [2.0, { ...two({ '': [0.14, 1.1, 0.34], e: [0.8, -1, -0.2], g: [0, 0.3, 1], p: [-1, 0, 0] }) }],
  ], out: 0.3 },
  climb: { group: 'Work', in: 0.25, loop: [0, 1.0], keys: [
    [0.0, { R: [0.22, 1.46, 0.24], L: [0.22, 1.12, 0.26], ...two({ e: [0.8, -1, -0.2], g: [0, 1, 0.3], p: [0, -0.2, 1] }), fL: [0, 0.12, 0.3, 0.2], hip: [-0.03, 0.0, 0], lean: 0.06, nod: -0.3 }],
    [0.25, { R: [0.22, 1.3, 0.24], L: [0.22, 1.28, 0.26], ...two({ e: [0.8, -1, -0.2], g: [0, 1, 0.3], p: [0, -0.2, 1] }), fL: [0, 0.06, 0.1, 0.1], fR: [0, 0.02, 0.06, 0.2], hip: [0, 0.03, 0], lean: 0.06, nod: -0.3 }],
    [0.5, { L: [0.22, 1.46, 0.24], R: [0.22, 1.12, 0.26], ...two({ e: [0.8, -1, -0.2], g: [0, 1, 0.3], p: [0, -0.2, 1] }), fR: [0, 0.12, 0.3, 0.2], hip: [0.03, 0.0, 0], lean: 0.06, nod: -0.3 }],
    [0.75, { L: [0.22, 1.3, 0.24], R: [0.22, 1.28, 0.26], ...two({ e: [0.8, -1, -0.2], g: [0, 1, 0.3], p: [0, -0.2, 1] }), fR: [0, 0.06, 0.1, 0.1], fL: [0, 0.02, 0.06, 0.2], hip: [0, 0.03, 0], lean: 0.06, nod: -0.3 }],
    [1.0, { R: [0.22, 1.46, 0.24], L: [0.22, 1.12, 0.26], ...two({ e: [0.8, -1, -0.2], g: [0, 1, 0.3], p: [0, -0.2, 1] }), fL: [0, 0.12, 0.3, 0.2], hip: [-0.03, 0.0, 0], lean: 0.06, nod: -0.3 }],
  ], marks: { step: 0.5, again: 1.0 }, out: 0.3 },
  cord: { group: 'Work', keys: [
    [0.0, {}],
    [0.3, { R: [0.3, 1.49, 0.12], eR: [1, -0.2, 0], gR: [0, 1, 0], pR: [-1, 0, 0], nod: -0.3, hip: [0, 0.03, 0], ...toes(0.3) }],
    [0.5, { R: [0.26, 1.12, 0.14], eR: [0.6, -1, -0.6], gR: [0, 1, 0], pR: [-1, 0, 0], nod: -0.05, hip: [0, -0.08, 0], lean: 0.06 }, 'in'],
    [0.8, { R: [0.26, 1.12, 0.14], eR: [0.6, -1, -0.6], gR: [0, 1, 0], pR: [-1, 0, 0], nod: -0.05, hip: [0, -0.07, 0], lean: 0.06 }],
    [1.0, { R: [0.3, 1.45, 0.12], eR: [1, -0.2, 0], gR: [0, 1, 0], pR: [-1, 0, 0], nod: -0.2 }],
    [1.3, {}],
  ], marks: { pulled: 0.5 } },
  knock: { group: 'Work', keys: [
    [0.0, {}],
    [0.25, { R: [0.16, 1.3, 0.28], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }],
    [0.35, { R: [0.16, 1.3, 0.38], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }, 'in'],
    [0.47, { R: [0.16, 1.3, 0.28], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }, 'out'],
    [0.57, { R: [0.16, 1.3, 0.38], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }, 'in'],
    [0.69, { R: [0.16, 1.3, 0.28], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }, 'out'],
    [0.79, { R: [0.16, 1.3, 0.38], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05 }, 'in'],
    [0.95, { R: [0.16, 1.3, 0.28], eR: [0.8, -1, -0.2], gR: [0, 1, 0.4], pR: [-1, 0, 0], lean: 0.05, look: 0.1 }, 'out'],
    [1.3, {}],
  ], marks: { knock: 0.35, knock2: 0.57, knock3: 0.79 } },
  press: { group: 'Work', in: 0.1, keys: [
    [0.0, {}],
    [0.16, { R: [0.12, 1.12, 0.41], eR: [0.5, -1, -0.2], gR: [0, 0, 1], pR: [0, -1, 0], lean: 0.06 }, 'snap'],
    [0.3, { R: [0.12, 1.12, 0.41], eR: [0.5, -1, -0.2], gR: [0, 0, 1], pR: [0, -1, 0], lean: 0.06 }],
    [0.5, {}],
  ], marks: { press: 0.16 } },
  stamp: { group: 'Work', in: 0.25, loop: [0, 0.7], keys: [
    [0.0, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.08, 1.25, 0.26], eR: [0.8, -0.8, -0.3], gR: [0, 0.3, 1], pR: [-1, 0, 0], nod: 0.3 }],
    [0.3, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.08, 1.25, 0.26], eR: [0.8, -0.8, -0.3], gR: [0, 0.3, 1], pR: [-1, 0, 0], nod: 0.3 }],
    [0.4, { L: [0.1, 0.99, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.05, 1.09, 0.29], eR: [0.8, -0.8, -0.3], gR: [0, -0.1, 1], pR: [-1, 0, 0], nod: 0.36 }, 'in'],
    [0.7, { L: [0.1, 1.0, 0.3], eL: [0.6, -1, -0.2], gL: [-0.2, 0.1, 1], pL: [0, 1, 0], R: [0.08, 1.25, 0.26], eR: [0.8, -0.8, -0.3], gR: [0, 0.3, 1], pR: [-1, 0, 0], nod: 0.3 }],
  ], marks: { stamp: 0.4 }, out: 0.3 },
  sweep: { group: 'Work', in: 0.3, loop: [0, 1.4], keys: [
    [0.0, { R: [0.06, 1.12, 0.22], L: [0.12, 0.86, 0.3], ...two({ e: [1, -0.5, -0.3] }), lean: 0.2, twist: -0.32, look: 0.2, nod: 0.25, hip: [0, -0.03, 0] }],
    [0.7, { R: [0.06, 1.12, 0.22], L: [0.12, 0.86, 0.3], ...two({ e: [1, -0.5, -0.3] }), lean: 0.2, twist: 0.32, look: -0.2, nod: 0.25, hip: [0, -0.03, 0] }],
    [1.4, { R: [0.06, 1.12, 0.22], L: [0.12, 0.86, 0.3], ...two({ e: [1, -0.5, -0.3] }), lean: 0.2, twist: -0.32, look: 0.2, nod: 0.25, hip: [0, -0.03, 0] }],
  ], out: 0.3 },
  mash: { group: 'Work', in: 0.15, loop: [0, 0.22], keys: [
    [0.0, { R: [0.1, 1.02, 0.34], eR: [0.8, -0.6, -1], gR: [0, -0.2, 1], pR: [0, -1, 0], lean: 0.12, nod: 0.25 }],
    [0.1, { R: [0.1, 0.9, 0.36], eR: [0.8, -0.6, -1], gR: [0, -0.4, 1], pR: [0, -1, 0], lean: 0.14, nod: 0.27 }, 'in'],
    [0.22, { R: [0.1, 1.02, 0.34], eR: [0.8, -0.6, -1], gR: [0, -0.2, 1], pR: [0, -1, 0], lean: 0.12, nod: 0.25 }, 'out'],
  ], marks: { hit: 0.1 }, out: 0.25 },
  drink: { group: 'Work', keys: [
    [0.0, {}],
    [0.4, { R: [0.07, 1.18, 0.24], eR: [1, -0.7, 0.1], gR: [-0.5, 0.6, 0.3], pR: [-0.5, 0, -1] }],
    [0.7, { R: [0.07, 1.26, 0.27], eR: [1, -0.4, 0.1], gR: [-0.6, 0.6, 0], pR: [-0.5, 0, -1], nod: -0.3, bend: -0.05 }],
    [1.3, { R: [0.07, 1.26, 0.27], eR: [1, -0.4, 0.1], gR: [-0.6, 0.6, 0], pR: [-0.5, 0, -1], nod: -0.32, bend: -0.05 }],
    [1.6, { R: [0.1, 1.1, 0.25], eR: [1, -0.7, 0.1], gR: [-0.5, 0.6, 0.3], pR: [-0.5, 0, -1] }],
    [1.9, {}],
  ] },
  signal: { group: 'Work', keys: [
    [0.0, {}],
    [0.3, { ...handUp, nod: -0.05 }],
    [0.9, { ...handUp, nod: -0.05 }],
    [1.15, { R: [0.12, 1.14, 0.6], eR: [0.3, -1, 0], gR: [0, 0, 1], pR: [-1, 0, 0], twist: 0.12, lean: 0.06 }, 'in'],
    [1.7, { R: [0.12, 1.14, 0.6], eR: [0.3, -1, 0], gR: [0, 0, 1], pR: [-1, 0, 0], twist: 0.12, lean: 0.06 }],
    [2.0, {}],
  ], marks: { go: 1.15 } },
  flag: { group: 'Work', in: 0.3, loop: [0, 1.0], keys: [
    [0.0, { R: [0.48, 1.27, 0.2], eR: [0.5, -1, -0.3], gR: [0.8, 0.6, 0.3], pR: [0, 0, 1], sway: -0.05 }],
    [0.5, { R: [0.0, 1.33, 0.36], eR: [0.8, -1, -0.3], gR: [-0.6, 0.8, 0.3], pR: [0, 0, 1], sway: 0.05 }],
    [1.0, { R: [0.48, 1.27, 0.2], eR: [0.5, -1, -0.3], gR: [0.8, 0.6, 0.3], pR: [0, 0, 1], sway: -0.05 }],
  ], out: 0.3 },
};
WRITTEN.putDown = { group: 'Work', keys: backwards(WRITTEN.lift.keys), marks: { down: 1.0 } };

export const MOVES = {};
for (const [name, written] of Object.entries(WRITTEN)) MOVES[name] = compile(name, written);
// the moves by what they are for, for a page that lists them
export const GROUPS = {};
for (const m of Object.values(MOVES)) (GROUPS[m.group] = GROUPS[m.group] || []).push(m.name);
