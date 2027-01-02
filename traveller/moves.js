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
// How long the line (x, y) or (x, y, z) is. The same sums in the same order as Math.hypot does them in Chrome, so
// they give the same number to the last digit (tried on five million lines each), without what Math.hypot costs
// there: it makes a list of its numbers on every call, and that list is thrown away again.
function hyp2(x, y) {
  const ax = Math.abs(x), ay = Math.abs(y), max = ax > ay ? ax : ay;
  if (max === 0) return 0;
  if (max === Infinity) return Infinity;
  let n = ax / max, part = n * n;
  const sum = 0 + part, lost = (sum - 0) - part;
  n = ay / max; part = n * n - lost;
  return Math.sqrt(sum + part) * max;
}
function hyp3(x, y, z) {
  const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
  let max = ax > ay ? ax : ay; if (az > max) max = az;
  if (max === 0) return 0;
  if (max === Infinity) return Infinity;
  let n = ax / max, part = n * n, sum = 0 + part, lost = (sum - 0) - part;
  n = ay / max; part = n * n - lost; let next = sum + part; lost = (next - sum) - part; sum = next;
  n = az / max; part = n * n - lost; next = sum + part;
  return Math.sqrt(next) * max;
}

// ---------------------------------------------------------------- the body, from the skeleton in traveller.js
const JOINT = Object.fromEntries(BONES.map(([name, , x, y, z]) => [name, [x, y, z]]));   // where each joint is when he stands
const HIP = JOINT.hips[1], HIP_X = JOINT.legL[0];
const SHOULDER = JOINT.armL, ELBOW = JOINT.foreL, WRIST = JOINT.handL;
const UPPER = [ELBOW[0] - SHOULDER[0], ELBOW[1] - SHOULDER[1]], FORE = [WRIST[0] - ELBOW[0], WRIST[1] - ELBOW[1]];   // (outwards, up)
const ARM_LEN = Math.hypot(WRIST[0] - SHOULDER[0], WRIST[1] - SHOULDER[1]);   // from the shoulder to the wrist, as it hangs
// the elbow bends around the line across him. With the elbow bent by an angle, the wrist is this far from the shoulder:
//   distance squared = REACH_0 + REACH_1 * cos(angle)
const REACH_0 = (UPPER[0] + FORE[0]) ** 2 + UPPER[1] ** 2 + FORE[1] ** 2, REACH_1 = 2 * UPPER[1] * FORE[1];
const ELBOW_MOST = 2.0;                                     // the most the elbow bends (radians): more and a bare forearm is in its short sleeve
const ARM_MIN = Math.sqrt(REACH_0 + REACH_1 * Math.cos(ELBOW_MOST));
// The most the hand bends away from the line of the forearm: towards the palm, towards the back of the hand, and
// to a side. And the most it turns about that line. (A cuff goes with its hand, see `sleeves` in traveller.js, so
// these are nearly the limits of a wrist. They were measured on the narrowest cuff, the jacket's: bent further,
// the heel of the hand comes out through the end of the sleeve. A hand turned thumb-outwards folds in less far.)
const WRIST_IN = 0.85, WRIST_IN_TURNED = 0.5, WRIST_BACK = 0.95, WRIST_SIDE = 0.5, WRIST_TURN = 1.6;
const STANCE = 0.26;                                        // the furthest from the middle of him a foot is put down in a move
// What the clothes allow. All of these were found by trying every top with every legs part (and every head),
// and looking for surfaces that cut through each other.
const LAP_MOST = 1.6;                                       // how far a thigh can come up against the hips (radians). A long top allows less: `lap` in traveller.js
const TUCK = 0.15;                                          // and how gently he comes up against that
const BEND_MOST = 0.5, TWIST_MOST = 0.5;                    // the most his back bends forward or back, and twists
// How far his head can nod and tilt before his jaw is in his collar or his hair in his shoulders. It depends on
// which way he is looking, so it is a table, measured on the model: the rows are how far he looks to his left
// (0, 0.15 ... 1.05; to his right is the same the other way round), the columns are the way the head goes, 15
// degrees apart (the first is straight down, the seventh is straight over to his left, the thirteenth is
// straight back), and each number is how far it can go that way on every top and every head there is (the
// least of what was measured around that place, and never more than half a radian). When a top with a higher
// collar or a head with longer hair is added, it has to be measured again.
const HEAD_ROOM = [
  [0.26, 0.20, 0.17, 0.16, 0.16, 0.17, 0.19, 0.21, 0.28, 0.48, 0.50, 0.50, 0.50, 0.50, 0.50, 0.48, 0.28, 0.21, 0.19, 0.17, 0.16, 0.16, 0.17, 0.20],   // look 0.00
  [0.26, 0.21, 0.19, 0.18, 0.18, 0.19, 0.20, 0.23, 0.29, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.49, 0.28, 0.21, 0.19, 0.17, 0.16, 0.16, 0.17, 0.20],   // look 0.15
  [0.26, 0.22, 0.21, 0.19, 0.19, 0.19, 0.21, 0.25, 0.33, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.33, 0.25, 0.21, 0.20, 0.20, 0.20, 0.22, 0.28],   // look 0.30
  [0.27, 0.24, 0.22, 0.21, 0.20, 0.21, 0.22, 0.26, 0.36, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.37, 0.30, 0.27, 0.26, 0.26, 0.27, 0.30, 0.34],   // look 0.45
  [0.22, 0.18, 0.17, 0.17, 0.17, 0.18, 0.21, 0.25, 0.37, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.42, 0.36, 0.33, 0.33, 0.33, 0.35, 0.37, 0.29],   // look 0.60
  [0.16, 0.14, 0.14, 0.14, 0.14, 0.16, 0.19, 0.25, 0.35, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.48, 0.43, 0.41, 0.41, 0.41, 0.43, 0.29, 0.20],   // look 0.75
  [0.15, 0.13, 0.12, 0.12, 0.13, 0.14, 0.18, 0.23, 0.33, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.49, 0.49, 0.50, 0.37, 0.26, 0.18],   // look 0.90
  [0.15, 0.13, 0.12, 0.12, 0.12, 0.14, 0.17, 0.20, 0.29, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.42, 0.33, 0.26, 0.18],   // look 1.05
];
const HEAD_LOOKS = 0.15, HEAD_WAYS = 24, HEAD_SPARE = 0.93, LOOK_MOST = HEAD_LOOKS * (HEAD_ROOM.length - 1);
// the most his head can go the way `way` (the angle from nodding straight down round to tilting left) when he looks `look` to his left
function headRoom(look, way) {
  if (look < 0) { look = -look; way = -way; }
  const r = Math.min(look / HEAD_LOOKS, HEAD_ROOM.length - 1), r0 = Math.min(HEAD_ROOM.length - 2, Math.floor(r)), rk = r - r0;
  let c = (way / (2 * Math.PI)) * HEAD_WAYS; c -= Math.floor(c / HEAD_WAYS) * HEAD_WAYS;
  const c0 = Math.floor(c) % HEAD_WAYS, c1 = (c0 + 1) % HEAD_WAYS, ck = c - Math.floor(c);
  const a = HEAD_ROOM[r0], b = HEAD_ROOM[r0 + 1];
  return HEAD_SPARE * ((a[c0] + (a[c1] - a[c0]) * ck) * (1 - rk) + (b[c0] + (b[c1] - b[c0]) * ck) * rk);
}
const BACK_IN = 0.12, FRONT_IN = 0.08, BACK_OUT = 1.1;       // a coat over a wide skirt: the most it swings in under him at the back and at the front, and the most the two fold up behind him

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
const G = new Vector3(), PALM = new Vector3(), THIRD = new Vector3(), N0 = new Vector3(), BUILT = new Vector3(), FORE_DIR = new Vector3(), CHEST = new Vector3(), SHOULDER_L = new Vector3(), SHOULDER_R = new Vector3();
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

const FOOT_A = { x: 0, z: 0, yaw: 0, lift: 0, pitch: 0, down: true, used: 0, facing: 0 }, FOOT_B = { x: 0, z: 0, yaw: 0, lift: 0, pitch: 0, down: true, used: 0, facing: 0 };
function footFrom(P, o, s, gait, spin, out) {
  const wide = gait.taut ? gait.wide : STANCE;
  const x = s * clamp(HIP_X + P[o], STANDING.near, Math.max(wide, HIP_X)), z = P[o + 1] * gait.stride;
  const c = Math.cos(spin), n = Math.sin(spin);
  out.x = x * c + z * n; out.z = -x * n + z * c;
  out.yaw = s * P[o + 4] + spin; out.facing = spin;              // (he has spun round as a whole: his knees go round with him)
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
  // A coat over a wide skirt hangs on the same four bones as the skirt, and swings further than the skirt does
  // under it. So it only swings in towards him a little, at the back and at the front: the skirt is there.
  if (hems && hems.layered) { bl = Math.min(bl, BACK_IN); br = Math.min(br, BACK_IN); fl = Math.max(fl, -FRONT_IN); fr = Math.max(fr, -FRONT_IN); }
  // Here he can also be low, or sit on something (`seat`: how high it is): the floor or the seat pushes the cloth too.
  const ground = gait.taut ? FLOOR : Math.max(FLOOR, P[I.seat]);
  if (hems && hips.position.y - ground < hems.low) {
    fl = overFloor(hems.FL, fl, 1, hips, 1, ground); bl = overFloor(hems.BL, bl, -1, hips, 1, ground);
    fr = overFloor(hems.FR, fr, 1, hips, -1, ground); br = overFloor(hems.BR, br, -1, hips, -1, ground);
    if (gait.taut) { fl = fr = Math.max(fl, fr); bl = br = Math.min(bl, br); }
    // Under a coat the back of a wide skirt cannot fold up behind her either: the coat is there. Where she is
    // so low and leans so far back that it would have to, the back of the skirt goes into the floor instead.
    if (hems.layered) { bl = Math.max(bl, -BACK_OUT); br = Math.max(br, -BACK_OUT); }
  }
  B.clothFL.quaternion.set(-Math.sin(fl / 2), 0, 0, Math.cos(fl / 2)); B.clothBL.quaternion.set(-Math.sin(bl / 2), 0, 0, Math.cos(bl / 2));
  B.clothFR.quaternion.set(-Math.sin(fr / 2), 0, 0, Math.cos(fr / 2)); B.clothBR.quaternion.set(-Math.sin(br / 2), 0, 0, Math.cos(br / 2));
  // A narrow skirt is a loop around both thighs at its hem, so its hem also goes to the side with her legs: when
  // her hips are over one foot, both thighs lean. (Only the hem is sewn to these four bones, so moving them to
  // the side moves the hem, and the skirt stays where it is on her hips.)
  let side = 0;
  if (hems && hems.tube) {
    V.set(0, -1, 0).applyQuaternion(B.legL.quaternion); const lo = HIP_X + TUBE_AT * V.x + hems.tube.out - hems.tube.side;    // the hem is outside her left thigh from here on
    V.set(0, -1, 0).applyQuaternion(B.legR.quaternion); const hi = -HIP_X + TUBE_AT * V.x - hems.tube.out + hems.tube.side;   // and outside her right thigh up to here
    side = lo > hi ? (lo + hi) / 2 : clamp(0, lo, hi);
  }
  hemTo(B, side);
  // the back
  bend = clamp(bend, -BEND_MOST, BEND_MOST); const twist = clamp(P[I.twist], -TWIST_MOST, TWIST_MOST) * 0.5, sway = P[I.sway] * 0.5;
  turned(Q, twist, bend * 0.55, sway); B.spine.quaternion.copy(Q);
  turned(Q, twist, bend * 0.45, sway); B.chest.quaternion.copy(Q);
}
const TIP_TAUT = 0.08;
const TUBE_AT = 0.27, TUBE_SPARE = 0.006;                   // how far down her thigh the hem of a narrow skirt is taken to be, and the room it keeps to the thigh
// the hem of what hangs over his legs, moved to his left by `side` (0: as built)
function hemTo(B, side) {
  B.clothFL.position.x = B.clothBL.position.x = HIP_X + side; B.clothFR.position.x = B.clothBR.position.x = side - HIP_X;
}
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
  const C = up * hem.y + fwd * hem.z, S = up * hem.z - fwd * hem.y, R = hyp2(C, S);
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
// The cloth that hangs over his legs, one garment at a time (a coat over a skirt is two): the corners of every
// triangle that has a corner on a cloth bone and none on an arm. Of each corner: where it is as built, which
// cloth bone it goes with (its place in CLOTH_BONES, or -1) and by how much. Found once for each mesh.
const CLOTH_BONES = ['clothFL', 'clothBL', 'clothFR', 'clothBR'];
const GARMENTS = new WeakMap();
function garmentsOf(g) {
  if (GARMENTS.has(g)) return GARMENTS.get(g);
  const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index.array;
  const isArm = (v) => (sw.getX(v) > 0 && /^(arm|fore|hand)/.test(BONES[si.getX(v)][0])) || (sw.getY(v) > 0 && /^(arm|fore|hand)/.test(BONES[si.getY(v)][0]));
  const clothAt = (v) => {
    const a = CLOTH_BONES.indexOf(BONES[si.getX(v)][0]), b = CLOTH_BONES.indexOf(BONES[si.getY(v)][0]);
    return sw.getX(v) > 0 && a >= 0 ? [a, sw.getX(v)] : sw.getY(v) > 0 && b >= 0 ? [b, sw.getY(v)] : [-1, 0];
  };
  // (the texture can split one corner into several: the same place and the same bone is one corner)
  const ids = new Map(), corners = [], group = [];
  const root = (i) => (group[i] === i ? i : (group[i] = root(group[i])));
  const corner = (v) => {
    const [bone, goes] = clothAt(v), key = [pos.getX(v), pos.getY(v), pos.getZ(v), goes].map((n) => Math.round(n * 1e5)).join(',') + ',' + bone;
    if (!ids.has(key)) { ids.set(key, corners.length); group.push(corners.length); corners.push({ at: [pos.getX(v), pos.getY(v), pos.getZ(v)], bone, goes }); }
    return ids.get(key);
  };
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    if (clothAt(a)[0] < 0 && clothAt(b)[0] < 0 && clothAt(c)[0] < 0) continue;
    if (isArm(a) || isArm(b) || isArm(c)) continue;
    const t = [corner(a), corner(b), corner(c)];
    group[root(t[1])] = root(t[0]); group[root(t[2])] = root(t[0]);
  }
  const garments = new Map();
  corners.forEach((c, i) => { const r = root(i); if (!garments.has(r)) garments.set(r, []); garments.get(r).push(c); });
  GARMENTS.set(g, [...garments.values()]);
  return GARMENTS.get(g);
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
  // A narrow skirt is also a loop around both thighs at its hem. How wide that loop is (its narrowest corner,
  // from the middle of her), and how far the outside of a thigh is from her hip joint where the skirt is.
  // (Under a coat the skirt is the narrower of the two: each garment is measured on its own.)
  hems.tube = null;
  if (any && t.gait && t.gait.taut && g.index) {
    let side = Infinity, low = 0, out = 0;
    for (const garment of garmentsOf(g)) {
      let least = Infinity, lowest = 0;
      for (let k = 0; k < 4; k++) {
        let far = -1;
        for (const c of garment) if (c.bone === k && c.goes >= 0.5) { far = Math.max(far, Math.abs(c.at[0])); lowest = Math.min(lowest, c.at[1] - HIP); }
        least = far < 0 ? -1 : Math.min(least, far);           // (a garment that does not hang from all four is not a loop)
        if (far < 0) break;
      }
      if (least >= 0 && least < side) { side = least; low = lowest; }
    }
    const legs = ['legL', 'shinL', 'legR', 'shinR'].map((n) => BONES.findIndex((b) => b[0] === n));
    for (let i = 0; i < pos.count; i++) {
      const mine = (sw.getX(i) > 0 && legs.includes(si.getX(i))) || (sw.getY(i) > 0 && legs.includes(si.getY(i)));
      if (mine && pos.getY(i) - HIP > low - 0.08) out = Math.max(out, Math.abs(pos.getX(i)) - HIP_X);
    }
    if (side < Infinity) hems.tube = { side, out: out + TUBE_SPARE };
  }
  HEMS.set(g, any ? hems : null);
  return HEMS.get(g);
}

// ---------------------------------------------------------------- the shell: where his body is, so that his arms keep out of it
// His body is measured once from his mesh (travellers in the same clothes share it). It is taken as pieces that
// each move as one: his hips, his waist, his chest, his head with its hair or hat, his thighs and shins.
// Each piece is a stack of thin slices, and of each slice is kept where its middle is, how wide and how deep it
// is, and how square its corners are. An arm is kept out of these slices, wherever his back, his head and his
// legs have taken them. So a hand that a move puts on his hip lies on his hip in a blouse and on his coat in a
// coat, and a raised arm clears a hat with a wide brim.
// The cloth that hangs over his legs (a skirt, the tails of a coat) does not move as one piece: it swings,
// stretches and folds. So of each garment's cloth the corners are kept. Each time the cloth has swung they are
// put where the bones have them now, and the shape an arm is kept out of is the one a sheet pulled tight around
// those corners would have: flat faces, no folds and no hollows, whatever the cloth does. So there is always a
// plain way out of it, and it never lets an arm in under a skirt. See placeCloth and clothOut.
const SLICE = 0.02, CAP = 0.03;
const CORNERS = [2, 3, 4, 6, 12];                            // how square a slice can be: 2 is an oval, 12 nearly a box
// The points of an arm that are kept out: how far along the upper arm, the forearm or the hand each one is.
// (The elbow is the end of the upper arm, the wrist the end of the forearm.)
const UPPER_AT = 0.5, ABOVE_AT = 0.8, FORE_AT = 0.5, PALM_AT = 0.075, TIP_AT = 0.132;   // (`above`: on the upper arm, just above the elbow)
const ABOVE_FROM = 0.6;                                    // the point above the elbow is as thick as the arm is from this far down the upper arm to the elbow
// Each of those points stands for a short piece of arm around it, which is a box: half its size across him as he
// stands, along the arm, and from front to back. (A sleeve is square: a corner of it reaches further than a side.)
const ALONG = 0.02, SPARE = 0.004;
const PALM_BOX = [0.024, 0.02, 0.046], TIP_BOX = [0.017, 0.012, 0.034];   // the mitten is thin through the palm and wide across it, and its fingertips are 14.4 cm from the wrist
const PIECES = [
  { bone: 'hips', of: 'hips' }, { bone: 'spine', of: 'spine' }, { bone: 'chest', of: 'chest' }, { bone: 'head', of: 'head', corners: true },
  { bone: 'legL', of: 'legL' }, { bone: 'legR', of: 'legR' }, { bone: 'shinL', of: 'shinL' }, { bone: 'shinR', of: 'shinR' },
];
const OWN_MIDDLE = { legL: true, legR: true, shinL: true, shinR: true };   // measured around its own middle, not around the middle of his body
const POINTS = ['cuff', 'palm', 'tip', 'elbow', 'upper', 'above', 'fore', 'foreUp', 'foreLow'];
const FORE_POINTS = [['foreUp', 0.25], ['fore', FORE_AT], ['foreLow', 0.75]];   // the points along his forearm, and how far down it each is
const SHELLS = new WeakMap();
function shellOf(t) {
  const g = t.mesh && t.mesh.geometry;
  if (!g || !g.index) return null;
  if (SHELLS.has(g)) return SHELLS.get(g);
  const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index.array;
  const groupOf = BONES.map(([n]) => (/^(arm|fore|hand)/.test(n) ? 'arm' : /^foot/.test(n) ? null : /^cloth/.test(n) ? 'cloth' : n));
  const found = {};                                              // points on each group: x, y, z, x, y, z ...
  const w = new Float32Array(BONES.length);
  const share = (v, k) => { w[si.getX(v)] += sw.getX(v) * k; w[si.getY(v)] += sw.getY(v) * k; };
  const isArm = (v) => (sw.getX(v) > 0 && groupOf[si.getX(v)] === 'arm') || (sw.getY(v) > 0 && groupOf[si.getY(v)] === 'arm');
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    if (isArm(a) || isArm(b) || isArm(c)) continue;
    const ax = pos.getX(a), ay = pos.getY(a), az = pos.getZ(a), bx = pos.getX(b), by = pos.getY(b), bz = pos.getZ(b), cx = pos.getX(c), cy = pos.getY(c), cz = pos.getZ(c);
    const long = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz));
    const K = clamp(Math.ceil(long / 0.01), 2, 40);
    for (let p = 0; p <= K; p++) for (let q = 0; q <= K - p; q++) {
      const u = p / K, v = q / K, r = 1 - u - v;
      w.fill(0); share(a, r); share(b, u); share(c, v);
      let best = 0, cloth = 0, leg = -1;
      for (let k = 0; k < w.length; k++) { if (w[k] > w[best]) best = k; if (groupOf[k] === 'cloth') cloth += w[k]; else if (w[k] > 0.25 && /^leg/.test(groupOf[k])) leg = k; }
      // Cloth is everything that goes with a cloth bone at all. And where his hips go over into a leg, the leg
      // has it from a quarter on: when he sits, what is left over of each then lies inside him.
      const group = cloth > 0.02 ? 'cloth' : groupOf[leg >= 0 ? leg : best];
      if (group && group !== 'arm' && group !== 'cloth') (found[group] || (found[group] = [])).push(ax * r + bx * u + cx * v, ay * r + by * u + cy * v, az * r + bz * u + cz * v);
    }
  }
  const slices = {};
  for (const group in found) {
    const pts = found[group], own = OWN_MIDDLE[group];
    let lo = Infinity, hi = -Infinity;
    for (let i = 1; i < pts.length; i += 3) { lo = Math.min(lo, pts[i]); hi = Math.max(hi, pts[i]); }
    const n = Math.max(1, Math.ceil((hi - lo) / SLICE - 1e-6));
    const x0 = new Float32Array(n).fill(Infinity), x1 = new Float32Array(n).fill(-Infinity), z0 = new Float32Array(n).fill(Infinity), z1 = new Float32Array(n).fill(-Infinity);
    const at = (y) => Math.min(n - 1, Math.floor((y - lo) / SLICE));
    for (let i = 0; i < pts.length; i += 3) { const k = at(pts[i + 1]); x0[k] = Math.min(x0[k], pts[i]); x1[k] = Math.max(x1[k], pts[i]); z0[k] = Math.min(z0[k], pts[i + 2]); z1[k] = Math.max(z1[k], pts[i + 2]); }
    for (let k = 0; k < n; k++) if (x0[k] > x1[k]) {           // nothing found in this slice: it is as the nearest slice that has something
      for (let j = 1; j < n; j++) { const d = k - j >= 0 && x0[k - j] <= x1[k - j] ? k - j : k + j < n && x0[k + j] <= x1[k + j] ? k + j : -1; if (d >= 0) { x0[k] = x0[d]; x1[k] = x1[d]; z0[k] = z0[d]; z1[k] = z1[d]; break; } }
    }
    if (!own) for (let k = 0; k < n; k++) { const far = Math.max(-x0[k], x1[k]); x0[k] = -far; x1[k] = far; }   // the same to both sides
    // every slice also covers the slices next to it, so that what lies between two slices is covered too
    const cx = new Float32Array(n), cz = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n), e = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      let l = Infinity, r = -Infinity, bk = Infinity, fr = -Infinity;
      for (let j = Math.max(0, k - 1); j <= Math.min(n - 1, k + 1); j++) { l = Math.min(l, x0[j]); r = Math.max(r, x1[j]); bk = Math.min(bk, z0[j]); fr = Math.max(fr, z1[j]); }
      cx[k] = (l + r) / 2; a[k] = Math.max(0.004, (r - l) / 2); cz[k] = (bk + fr) / 2; b[k] = Math.max(0.004, (fr - bk) / 2);
    }
    // how square: the least square shape that still has every point of the slice, and of the slices next to it, inside it
    const worst = CORNERS.map(() => new Float32Array(n));
    for (let i = 0; i < pts.length; i += 3) {
      const k0 = at(pts[i + 1]);
      for (let k = Math.max(0, k0 - 1); k <= Math.min(n - 1, k0 + 1); k++) {
        const x = Math.abs(pts[i] - cx[k]) / a[k], z = Math.abs(pts[i + 2] - cz[k]) / b[k];
        for (let j = 0; j < CORNERS.length; j++) worst[j][k] = Math.max(worst[j][k], Math.pow(x, CORNERS[j]) + Math.pow(z, CORNERS[j]));
      }
    }
    for (let k = 0; k < n; k++) { let j = 0; while (j < CORNERS.length - 1 && worst[j][k] > 1.03) j++; e[k] = CORNERS[j]; }
    let far = 0; for (let k = 0; k < n; k++) far = Math.max(far, Math.hypot(Math.abs(cx[k]) + a[k], Math.abs(cz[k]) + b[k]));
    const h = new Float32Array(n); for (let k = 0; k < n; k++) h[k] = Math.hypot(a[k], b[k]) * 1.000001;
    // (far: the furthest any of it is from the line up through its joint; for the legs, from their own middle.
    // h: the furthest any of a slice is from the middle of that slice. Both are for a quick no, see pushOut.)
    slices[group] = { lo, n, cx, cz, a, b, e, far, h };
  }
  const shell = { pieces: PIECES.map((p) => ({ ...p, joint: JOINT[p.bone], slices: slices[p.of] || null, r: {}, mid: new Vector3(), round: 0, frame: FRAMES[p.bone] })).filter((p) => p.slices), cloth: null };
  // A ball around each piece, for a quick no (see pushOut). `mid`: its middle, from the piece's joint, in the piece
  // as built. `round`: how far from there any of the piece is, with the slices above and below that a slice is mixed with.
  for (const piece of shell.pieces) {
    const sl = piece.slices, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    const ends = (k) => [sl.cx[k] - sl.a[k], sl.lo + (k - 1) * SLICE - CAP, sl.cz[k] - sl.b[k], sl.cx[k] + sl.a[k], sl.lo + (k + 2) * SLICE + CAP, sl.cz[k] + sl.b[k]];
    for (let k = 0; k < sl.n; k++) { const e = ends(k); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], e[i]); hi[i] = Math.max(hi[i], e[i + 3]); } }
    const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    for (let k = 0; k < sl.n; k++) {
      const e = ends(k);
      for (let c = 0; c < 8; c++) piece.round = Math.max(piece.round, Math.hypot(e[c & 1 ? 3 : 0] - mid[0], e[c & 2 ? 4 : 1] - mid[1], e[c & 4 ? 5 : 2] - mid[2]));
    }
    piece.round *= 1.000001;
    piece.mid.set(mid[0] - piece.joint[0], mid[1] - piece.joint[1], mid[2] - piece.joint[2]);
  }
  // The cloth: the corners of every triangle that has a corner on a cloth bone, one garment at a time (a coat over
  // a skirt is two). Kept of each corner: where it is as built, which cloth bone it goes with, and by how much.
  {
    const garments = garmentsOf(g);
    const parts = [];
    for (const all of garments) {
      // a corner that lies on the line between two others, and goes with the same bone as both, adds nothing
      const same = (p, q) => p.bone === q.bone && Math.abs(p.goes - q.goes) < 1e-6, far = (p, q) => Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1], p.at[2] - q.at[2]);
      const list = all.filter((c) => !all.some((p) => p !== c && same(p, c) && all.some((q) => q !== c && q !== p && same(q, c) && far(p, c) + far(c, q) - far(p, q) < 1e-6 && far(p, c) > 1e-6 && far(c, q) > 1e-6)));
      const n = list.length;
      if (n < 4) continue;
      const part = {
        n, built: new Float32Array(n * 3), bone: new Int8Array(n), goes: new Float32Array(n), now: new Float32Array(n * 3),
        planes: new Float32Array(4 * FACES), count: 0, last: 0, middle: [0, 0, 0], reach: 0,
      };
      list.forEach((c, i) => { part.built.set(c.at, i * 3); part.bone[i] = c.bone; part.goes[i] = c.goes; });
      parts.push(part);
    }
    if (parts.length) { shell.cloth = { parts, key: new Float64Array(17).fill(NaN), r: {} }; placeCloth(shell.cloth, null); }
  }
  // how thick his arm is at the elbow, at the cuff and half way up the upper arm (the left arm is measured)
  const foreL = BONES.findIndex((b) => b[0] === 'foreL'), handL = BONES.findIndex((b) => b[0] === 'handL'), armL = BONES.findIndex((b) => b[0] === 'armL');
  const elbow = [0.02, ALONG, 0.02], cuff = [0.02, ALONG, 0.02], upper = [0, ALONG, 0], above = [0, ALONG, 0];
  const halfUp = SHOULDER[1] + UPPER[1] * UPPER_AT, lowUp = SHOULDER[1] + UPPER[1] * ABOVE_FROM, slope = UPPER[0] / UPPER[1], slopeF = FORE[0] / FORE[1];
  const widen = (box, x, z) => { box[0] = Math.max(box[0], Math.abs(x) + SPARE); box[2] = Math.max(box[2], Math.abs(z) + SPARE); };
  for (let v = 0; v < pos.count; v++) {
    const on = (bone) => (si.getX(v) === bone ? sw.getX(v) : 0) + (si.getY(v) === bone ? sw.getY(v) : 0);
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
    if (on(foreL) > 0 && on(armL) > 0) widen(elbow, x - ELBOW[0] - (y - ELBOW[1]) * slope, z);   // the ring at the elbow goes with both
    if ((on(foreL) > 0 || on(handL) > 0) && y > WRIST[1] - 0.012 && y < WRIST[1] + 0.05) widen(cuff, x - WRIST[0] - (y - WRIST[1]) * slopeF, z);
    if (on(armL) >= 0.99 && y < halfUp + 0.07) widen(upper, x - SHOULDER[0] - (y - SHOULDER[1]) * slope, z);   // the hem of a short sleeve
    if (on(armL) >= 0.99 && y < lowUp) widen(above, x - SHOULDER[0] - (y - SHOULDER[1]) * slope, z);           // the same, when it is wide and low on the arm
  }
  upper[0] = Math.max(upper[0], elbow[0]); upper[2] = Math.max(upper[2], elbow[2]);
  above[0] = Math.max(above[0], elbow[0]); above[2] = Math.max(above[2], elbow[2]);
  const between = (k) => [elbow[0] + (cuff[0] - elbow[0]) * k, ALONG, elbow[2] + (cuff[2] - elbow[2]) * k];
  const box = { elbow, cuff, upper, above, fore: between(FORE_AT), foreUp: between(0.25), foreLow: between(0.75), palm: PALM_BOX, tip: TIP_BOX };
  shell.box = box;
  // As he stands, his arms hang close beside him, and a move must not undo that: against each piece, nothing
  // about an arm is taken to be bigger than the room it has there as he stands, however the arm is turned about
  // itself. (`r`: how much of its size is left.)
  const along = Math.hypot(FORE[0], FORE[1]), fx = FORE[0] / along, fy = FORE[1] / along;
  const rest = {
    cuff: [WRIST[0], WRIST[1]], palm: [WRIST[0] + fx * PALM_AT, WRIST[1] + fy * PALM_AT], tip: [WRIST[0] + fx * TIP_AT, WRIST[1] + fy * TIP_AT],
    elbow: [ELBOW[0], ELBOW[1]], upper: [SHOULDER[0] + UPPER[0] * UPPER_AT, SHOULDER[1] + UPPER[1] * UPPER_AT], above: [SHOULDER[0] + UPPER[0] * ABOVE_AT, SHOULDER[1] + UPPER[1] * ABOVE_AT],
    fore: [ELBOW[0] + FORE[0] * FORE_AT, ELBOW[1] + FORE[1] * FORE_AT], foreUp: [ELBOW[0] + FORE[0] * 0.25, ELBOW[1] + FORE[1] * 0.25], foreLow: [ELBOW[0] + FORE[0] * 0.75, ELBOW[1] + FORE[1] * 0.75],
  };
  const still = new Quaternion(), X = new Vector3(), frame = { at: new Vector3(), q: still, loose: 0, c: null };
  STRAIGHT = STIFF = 0;
  for (const piece of shell.pieces) {
    frame.at.set(piece.joint[0], piece.joint[1], piece.joint[2]);
    for (const name of POINTS) {
      const corner = Math.hypot(box[name][0], box[name][2]), turned = [corner, box[name][1], corner];   // a corner can come to point any way
      const inside = (r) => pushOut(piece, frame, X.set(rest[name][0], rest[name][1], 0), still, turned, r);
      let r = 1;
      if (inside(1)) { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (inside(m)) hi = m; else lo = m; } r = Math.max(0, lo - 0.03); }
      // The upper arm comes out of his chest at the shoulder, and always lies against it there. Only his head,
      // with its hair or hat, is something the upper arm can be kept out of.
      piece.r[name] = name === 'upper' && piece.bone !== 'head' ? 0 : r;
    }
  }
  if (shell.cloth) FRAMES.hips.at.set(JOINT.hips[0], JOINT.hips[1], JOINT.hips[2]), FRAMES.hips.q.identity();   // (as he stands)
  if (shell.cloth) for (const name of POINTS) {
    const corner = Math.hypot(box[name][0], box[name][2]), turned = [corner, box[name][1], corner];
    const inside = (r) => clothOut(shell.cloth, X.set(rest[name][0], rest[name][1], 0), still, turned, r);
    let r = 1;
    if (inside(1)) { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (inside(m)) hi = m; else lo = m; } r = Math.max(0, lo - 0.03); }
    shell.cloth.r[name] = name === 'upper' ? 0 : r;
  }
  SHELLS.set(g, shell);
  return shell;
}
// Push the point X (in his own space) out of one piece of him. `frame`: where the piece's joint is now (at) and
// how the piece is turned (q). The thing at X is a box, turned by `turn`, with `box` half its size along its
// three lines, times `r`: the room it needs is how far that box reaches the way it is pushed.
// There are two ways out: straight away from the middle of the slice, level with it, and up or down along the
// piece to where it is narrower (out from under the brim of a hat, not out past its edge). The nearer way is
// taken, and where the two are about as near, some of both, so that nothing jumps. Says whether it has moved X.
// With `deep`, X is not moved: it only says whether X is further inside than that.
const LOCAL = new Vector3(), OUT = new Vector3(), Q3 = new Quaternion();
const NEARER = 4;                                              // how sharply the nearer way out is preferred
function pushOut(piece, frame, X, turn, box, r, deep = 0) {
  const sl = piece.slices, J = piece.joint, q = frame.q;
  // Nowhere near it: a quick no, which is what nearly every question gets. First by the ball around the piece,
  // then by how far out the piece goes at all, then by the two slices X is between. (`most`: the most room the
  // box can need, whichever way it is pushed, and as much again for a place off the corner of a slice.)
  const most = (Math.sqrt(box[0] * box[0] + box[1] * box[1] + box[2] * box[2]) * r + (frame.loose || 0)) * Math.SQRT2;
  const c = frame.c;
  if (c !== null) {
    const dx = X.x - c.x, dy = X.y - c.y, dz = X.z - c.z, far = piece.round + most;
    if (dx * dx + dy * dy + dz * dz >= far * far) return false;
  }
  LOCAL.copy(X).sub(frame.at).applyQuaternion(Q3.copy(q).conjugate());
  const y = LOCAL.y + J[1] - sl.lo, top = sl.n * SLICE;
  if (y <= -CAP || y >= top + CAP) return false;
  const lx = LOCAL.x + J[0], lz = LOCAL.z + J[2];              // where X is in the piece as it was built
  if (lx * lx + lz * lz >= (sl.far + most) * (sl.far + most)) return false;
  const i = clamp(y / SLICE - 0.5, 0, sl.n - 1), i0 = Math.min(sl.n - 1, Math.floor(i)), i1 = Math.min(sl.n - 1, i0 + 1), k = i - i0;
  const x = lx - (sl.cx[i0] + (sl.cx[i1] - sl.cx[i0]) * k), z = lz - (sl.cz[i0] + (sl.cz[i1] - sl.cz[i0]) * k);
  const size = hyp2(x, z);
  if (size >= Math.max(sl.h[i0], sl.h[i1]) + most) return false;   // (further out than the corners of the two slices it is between)
  const ux = size > 1e-4 ? x / size : 0, uz = size > 1e-4 ? z / size : 1;
  OUT.set(ux, 0, uz).applyQuaternion(q);                       // the level way out, in his own space
  LOCAL.copy(OUT).applyQuaternion(Q3.copy(turn).conjugate());  // and as the box at X sees it
  const room = (box[0] * Math.abs(LOCAL.x) + box[1] * Math.abs(LOCAL.y) + box[2] * Math.abs(LOCAL.z)) * r - deep + (frame.loose || 0);
  IN[0] = lx; IN[1] = y; IN[2] = lz; IN[3] = room; inside(sl);
  const level = IN[4];
  if (level <= 0) return false;
  if (deep > 0) return true;
  // up or down: to the nearest height at which this place is outside
  let along = Infinity, way = 0, was = level;
  for (let j = 1; j <= 8 && j * SLICE < along; j++) {
    IN[1] = y + j * SLICE; inside(sl);
    const d = IN[4];
    if (d <= 0) { along = (j - 1 + was / (was - d)) * SLICE; way = 1; break; }
    was = d;
  }
  was = level;
  for (let j = 1; j <= 8 && j * SLICE < along; j++) {
    IN[1] = y - j * SLICE; inside(sl);
    const d = IN[4];
    if (d <= 0) { const far = (j - 1 + was / (was - d)) * SLICE; if (far < along) { along = far; way = -1; } break; }
    was = d;
  }
  let share = 1;                                               // how much of the way out is the level one
  if (way !== 0) {
    LOCAL.set(0, 1, 0).applyQuaternion(q);                     // the piece's own up
    const squash = 1 - 1 / ((1 + STIFF * ACROSS) * (1 + STIFF * ACROSS));   // (an arm that cannot give way along its own line: see LINE)
    const costAlong = 1 / Math.sqrt(1 - squash * LOCAL.dot(LINE) ** 2), costLevel = 1 / Math.sqrt(1 - squash * OUT.dot(LINE) ** 2);
    LOCAL.applyQuaternion(Q3);                                 // and as the box at X sees it
    along += Math.max(0, (box[0] * Math.abs(LOCAL.x) + box[1] * Math.abs(LOCAL.y) + box[2] * Math.abs(LOCAL.z)) * r - SLICE);   // (a slice already covers the slices next to it)
    const a = Math.pow(along * costAlong, NEARER), l = Math.pow(level * costLevel, NEARER);
    share = a / (a + l);
  }
  X.addScaledVector(OUT, level * share);
  if (share < 1) X.addScaledVector(OUT.set(0, way, 0).applyQuaternion(q), along * (1 - share));
  return true;
}
// How far inside the slices `sl` the place (x, z) is at height y, in the piece as it was built: more than 0 is
// inside. `room`: how much room the thing there needs around it.
// (This is asked very often. So x, y, z and room are handed over in IN, at 0 to 3, and the answer comes back in
// IN at 4: a number that is handed to a function the ordinary way is wrapped up first, and the wrapping is thrown away.)
const IN = new Float64Array(5);
function inside(sl) {
  const x = IN[0], y = IN[1], z = IN[2], room = IN[3];
  const top = sl.n * SLICE;
  if (y <= -CAP || y >= top + CAP) { IN[4] = 0; return; }
  const fade = y < 0 ? 1 + y / CAP : y > top ? 1 - (y - top) / CAP : 1;           // above and below it the piece narrows to nothing
  const i = clamp(y / SLICE - 0.5, 0, sl.n - 1), i0 = Math.min(sl.n - 1, Math.floor(i)), i1 = Math.min(sl.n - 1, i0 + 1), k = i - i0;
  const px = x - (sl.cx[i0] + (sl.cx[i1] - sl.cx[i0]) * k), pz = z - (sl.cz[i0] + (sl.cz[i1] - sl.cz[i0]) * k);
  const size = hyp2(px, pz), dx = size > 1e-4 ? Math.abs(px) / size : 0, dz = size > 1e-4 ? Math.abs(pz) / size : 1;
  const e0 = sl.e[i0], e1 = sl.e[i1];
  const edge0 = 1 / Math.pow(Math.pow(dx / Math.max(1e-3, sl.a[i0] + room), e0) + Math.pow(dz / Math.max(1e-3, sl.b[i0] + room), e0), 1 / e0);
  const edge1 = i1 === i0 ? edge0 : 1 / Math.pow(Math.pow(dx / Math.max(1e-3, sl.a[i1] + room), e1) + Math.pow(dz / Math.max(1e-3, sl.b[i1] + room), e1), 1 / e1);
  IN[4] = (edge0 + (edge1 - edge0) * k) * fade - size;
}

// Put every corner of the cloth where its bone has it now, and find the flat faces of the shape around them.
// All of this is in the space of his hips as they were built, so it only has to be done again when one of the
// four cloth bones has turned. (`B`: his bones. With none: as built.)
const FACES = 64, FLAT = 1e-6;
const CORNER = new Vector3();
function placeCloth(cloth, B) {
  let same = true;
  const side = B ? B.clothFL.position.x - HIP_X : 0;             // the hem may have been moved to a side as a whole (see poseBody)
  if (cloth.key[16] !== side) { same = false; cloth.key[16] = side; }
  for (let k = 0; k < 4; k++) {
    const q = B ? B[CLOTH_BONES[k]].quaternion : null, key = cloth.key, o = k * 4;
    const x = q ? q.x : 0, y = q ? q.y : 0, z = q ? q.z : 0, w = q ? q.w : 1;
    if (key[o] !== x || key[o + 1] !== y || key[o + 2] !== z || key[o + 3] !== w) { same = false; key[o] = x; key[o + 1] = y; key[o + 2] = z; key[o + 3] = w; }
  }
  if (same) return;
  for (const part of cloth.parts) {
    const p = part.now, built = part.built, n = part.n;
    let mx = 0, my = 0, mz = 0;
    for (let i = 0; i < n; i++) {
      let x = built[i * 3], y = built[i * 3 + 1], z = built[i * 3 + 2];
      const k = part.bone[i], g = part.goes[i];
      if (k >= 0 && B) {                                       // (a corner goes with its cloth bone by `goes`, and with his hips by the rest)
        const J = JOINT[CLOTH_BONES[k]];
        CORNER.set(x - J[0], y - J[1], z - J[2]).applyQuaternion(B[CLOTH_BONES[k]].quaternion);
        x += (CORNER.x + J[0] + side - x) * g; y += (CORNER.y + J[1] - y) * g; z += (CORNER.z + J[2] - z) * g;
      }
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; mx += x; my += y; mz += z;
    }
    mx /= n; my /= n; mz /= n;
    let reach = 0;
    for (let i = 0; i < n; i++) reach = Math.max(reach, hyp3(p[i * 3] - mx, p[i * 3 + 1] - my, p[i * 3 + 2] - mz));
    part.middle[0] = mx; part.middle[1] = my; part.middle[2] = mz; part.reach = reach;   // a ball around all of it, for a quick no
    // The faces: every flat through three corners that has all the other corners on one side of it.
    const P = part.planes; let count = 0;
    for (let i = 0; i < n - 2; i++) for (let j = i + 1; j < n - 1; j++) for (let k = j + 1; k < n; k++) {
      const ax = p[i * 3], ay = p[i * 3 + 1], az = p[i * 3 + 2];
      const ux = p[j * 3] - ax, uy = p[j * 3 + 1] - ay, uz = p[j * 3 + 2] - az, vx = p[k * 3] - ax, vy = p[k * 3 + 1] - ay, vz = p[k * 3 + 2] - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      // (its size, as hyp3 works it out: written out here, because this is done for every three corners)
      const sx = Math.abs(nx), sy = Math.abs(ny), sz = Math.abs(nz);
      let most = sx > sy ? sx : sy; if (sz > most) most = sz;
      let size = 0;
      if (most > 0) {
        let t = sx / most, sq = t * t, sum = 0 + sq, lost = (sum - 0) - sq;
        t = sy / most; sq = t * t - lost; let next = sum + sq; lost = (next - sum) - sq; sum = next;
        t = sz / most; sq = t * t - lost; next = sum + sq;
        size = Math.sqrt(next) * most;
      }
      if (size < 1e-9) continue;                               // three in a line
      nx /= size; ny /= size; nz /= size;
      const h = nx * ax + ny * ay + nz * az;
      let above = false, below = false;
      for (let m = 0; m < n && !(above && below); m++) {
        const d = nx * p[m * 3] + ny * p[m * 3 + 1] + nz * p[m * 3 + 2] - h;
        if (d > FLAT) above = true; else if (d < -FLAT) below = true;
      }
      if (above && below) continue;
      for (let side = above ? -1 : 1; side >= (below ? 1 : -1); side -= 2) {   // (cloth that lies all flat has two faces: one each way)
        const fx = nx * side, fy = ny * side, fz = nz * side, fh = h * side;
        let known = false;
        for (let q = 0; q < count && !known; q++) known = fx * P[q * 4] + fy * P[q * 4 + 1] + fz * P[q * 4 + 2] > 0.999999 && Math.abs(fh - P[q * 4 + 3]) < 1e-5;
        if (known || count >= FACES) continue;
        P[count * 4] = fx; P[count * 4 + 1] = fy; P[count * 4 + 2] = fz; P[count * 4 + 3] = fh; count++;
      }
    }
    part.count = count; part.last = 0;
  }
}
// What is kept out of the cloth is a body: up to three boxes that are turned alike. A hand is one: its cuff, its
// palm and its fingertips. A point of an arm is one box. A body is out of a garment when all of it is beyond one
// and the same face. (Each box beyond some face of its own is not enough: a hand can then lie across the edge
// of a skirt, with the edge through it.) `at`: where each box is from the first one, in his own space. `box`: half
// its size along its three lines. `r`: how much of that size counts (see the room an arm has as he stands).
const BODY = { n: 1, at: [new Vector3(), new Vector3(), new Vector3()], box: [null, null, null], r: [1, 1, 1] };
const AX = new Vector3(), AY = new Vector3(), AZ = new Vector3(), OFF = [new Vector3(), new Vector3(), new Vector3()], Q4 = new Quaternion();
// (gets the body ready, in the space of his hips as built. Q3 must turn from his own space into that.)
function bodyTurned(turn) {
  Q4.copy(Q3).multiply(turn);
  AX.set(1, 0, 0).applyQuaternion(Q4); AY.set(0, 1, 0).applyQuaternion(Q4); AZ.set(0, 0, 1).applyQuaternion(Q4);
  for (let j = 0; j < BODY.n; j++) OFF[j].copy(BODY.at[j]).applyQuaternion(Q3);
}
// how much room the body needs from its first box towards a face that faces (nx, ny, nz)
function roomOf(nx, ny, nz) {
  const ax = Math.abs(nx * AX.x + ny * AX.y + nz * AX.z), ay = Math.abs(nx * AY.x + ny * AY.y + nz * AY.z), az = Math.abs(nx * AZ.x + ny * AZ.y + nz * AZ.z);
  let most = -Infinity;
  for (let j = 0; j < BODY.n; j++) {
    const b = BODY.box[j], o = OFF[j];
    most = Math.max(most, BODY.r[j] * (b[0] * ax + b[1] * ay + b[2] * az) - (nx * o.x + ny * o.y + nz * o.z));
  }
  return most;
}
// his hand as the body: from the wrist along the fingers
function handBody(shell) {
  const box = shell.box, r = shell.cloth.r;
  BODY.n = 3; BODY.at[0].set(0, 0, 0); BODY.at[1].copy(FINGERS).multiplyScalar(PALM_AT); BODY.at[2].copy(FINGERS).multiplyScalar(TIP_AT);
  BODY.box[0] = box.cuff; BODY.box[1] = box.palm; BODY.box[2] = box.tip; BODY.r[0] = r.cuff; BODY.r[1] = r.palm; BODY.r[2] = r.tip;
}
// An arm cannot reach through cloth. How far along the line from S to T (both in his own space: his shoulder and
// where his wrist is to be) can the body go (its first box at the wrist) before it meets a garment? 1: all the
// way, nothing is in between. So a hand that a pose puts under a skirt, or on a leg inside it, stops on the skirt
// where the arm would go in, and the arm bends by what it takes. Because it is always the same line, the hand does
// not jump from one side of the cloth to another when what it reaches for moves about inside.
// A line that only clips a garment (past a corner of it, no deeper than LINE_DEEP) stops the arm only by as much
// as it is in: what is left of that goes out sideways, as for any other piece of him (bodyOut, clothOut). So an
// arm that swings in past the corner of a coat is not pulled back all at once.
const FROM = new Vector3(), TO = new Vector3();
const LINE_DEEP = 0.03, DEPTH_AT = new Float64Array(FACES), DEPTH_BY = new Float64Array(FACES);
// how far inside every one of the first n faces the line is, this far along it
function lineInside(n, t) { let least = Infinity; for (let k = 0; k < n; k++) least = Math.min(least, DEPTH_AT[k] - t * DEPTH_BY[k]); return least; }
function clothMeets(cloth, S, T, turn) {
  const F = FRAMES.hips, J = JOINT.hips;
  Q3.copy(F.q).conjugate();
  FROM.copy(S).sub(F.at).applyQuaternion(Q3); FROM.x += J[0]; FROM.y += J[1]; FROM.z += J[2];
  TO.copy(T).sub(F.at).applyQuaternion(Q3); TO.x += J[0]; TO.y += J[1]; TO.z += J[2];
  bodyTurned(turn);
  const dx = TO.x - FROM.x, dy = TO.y - FROM.y, dz = TO.z - FROM.z;
  let meets = 1;
  for (const part of cloth.parts) {
    const P = part.planes, n = part.count;
    let goesIn = 0, comesOut = 1;                              // the line is inside this garment from `goesIn` to `comesOut`
    for (let k = 0; k < n; k++) {
      const o = k * 4, nx = P[o], ny = P[o + 1], nz = P[o + 2];
      const depth = P[o + 3] + roomOf(nx, ny, nz) - (nx * FROM.x + ny * FROM.y + nz * FROM.z), along = nx * dx + ny * dy + nz * dz;
      DEPTH_AT[k] = depth; DEPTH_BY[k] = along;
      if (along > 1e-9) comesOut = Math.min(comesOut, depth / along);
      else if (along < -1e-9) goesIn = Math.max(goesIn, depth / along);
      else if (depth <= 0) comesOut = -1;                       // level with this face, and beyond it
      if (goesIn >= comesOut) break;
    }
    if (goesIn <= 0 || goesIn >= comesOut || goesIn >= meets) continue;   // (from 0: the shoulder itself is in it. Then this is no help.)
    let a = goesIn, b = comesOut;                              // where along it is the line deepest inside?
    for (let i = 0; i < 8 && lineInside(n, b) < LINE_DEEP; i++) { const lo = a + (b - a) / 3, hi = b - (b - a) / 3; if (lineInside(n, lo) < lineInside(n, hi)) a = lo; else b = hi; }
    const deep = Math.min(1, Math.max(0, lineInside(n, (a + b) / 2), lineInside(n, b)) / LINE_DEEP);
    meets = Math.min(meets, 1 - (1 - goesIn) * deep * deep * (3 - 2 * deep));
  }
  return meets;
}
// Push the body, with its first box at X (in his own space), out of the cloth. (`deep`: as in pushOut.)
// It is out of a garment as soon as it is beyond one of its faces. If it is beyond none, it goes out through the
// nearest face, and where other faces are about as near, some of the way towards those too, so that nothing jumps:
// along that way until it is out. (For a straight arm, a way out across the line of the arm counts as shorter
// than one along it: see LINE.) Says whether it has moved X.
const COST = new Float32Array(FACES), DEPTH = new Float32Array(FACES);
const IN_HIPS = new Vector3(), ARM_LINE = new Vector3();
function bodyOut(cloth, X, turn, deep = 0) {
  const F = FRAMES.hips, J = JOINT.hips;
  Q3.copy(F.q).conjugate();
  IN_HIPS.copy(X).sub(F.at).applyQuaternion(Q3); IN_HIPS.x += J[0]; IN_HIPS.y += J[1]; IN_HIPS.z += J[2];
  bodyTurned(turn);
  ARM_LINE.copy(LINE).applyQuaternion(Q3);
  const squash = 1 - 1 / ((1 + STIFF * ACROSS) * (1 + STIFF * ACROSS)), lx = ARM_LINE.x, ly = ARM_LINE.y, lz = ARM_LINE.z;
  let moved = false;
  for (const part of cloth.parts) {
    const x = IN_HIPS.x, y = IN_HIPS.y, z = IN_HIPS.z, reach = part.reach + 0.25;
    if ((x - part.middle[0]) ** 2 + (y - part.middle[1]) ** 2 + (z - part.middle[2]) ** 2 > reach * reach) continue;
    const P = part.planes, n = part.count;
    let out = false, least = Infinity;
    for (let i = -1; i < n && !out; i++) {                      // (first the face that had it out the last time)
      const k = i < 0 ? part.last : i;
      if (k >= n || (i >= 0 && k === part.last)) continue;
      const o = k * 4, nx = P[o], ny = P[o + 1], nz = P[o + 2];
      const d = P[o + 3] + roomOf(nx, ny, nz) - deep - (nx * x + ny * y + nz * z);
      if (d <= 0) { part.last = k; out = true; break; }
      const c = nx * lx + ny * ly + nz * lz;
      DEPTH[k] = d; COST[k] = d / Math.sqrt(1 - squash * c * c);
      least = Math.min(least, COST[k]);
    }
    if (out) continue;
    if (deep > 0) return true;
    let ux = 0, uy = 0, uz = 0;
    for (let k = 0; k < n; k++) {
      const nx = P[k * 4], ny = P[k * 4 + 1], nz = P[k * 4 + 2], c = squash * (nx * lx + ny * ly + nz * lz);
      const vx = nx - c * lx, vy = ny - c * ly, vz = nz - c * lz;   // the way to this face that is shortest by that measure
      const w = Math.pow(least / COST[k], NEARER) / hyp3(vx, vy, vz);
      ux += vx * w; uy += vy * w; uz += vz * w;
    }
    const size = hyp3(ux, uy, uz);
    if (size < 1e-6) continue;
    ux /= size; uy /= size; uz /= size;
    let far = Infinity;
    for (let k = 0; k < n; k++) {
      const along = P[k * 4] * ux + P[k * 4 + 1] * uy + P[k * 4 + 2] * uz;
      if (along > 1e-6) far = Math.min(far, DEPTH[k] / along);
    }
    if (far === Infinity) continue;
    IN_HIPS.x += ux * far; IN_HIPS.y += uy * far; IN_HIPS.z += uz * far;
    moved = true;
  }
  if (moved) { X.copy(IN_HIPS); X.x -= J[0]; X.y -= J[1]; X.z -= J[2]; X.applyQuaternion(F.q).add(F.at); }
  return moved;
}
// the same for one box at the point X. (`turn`, `box`, `r`: as in pushOut.)
function clothOut(cloth, X, turn, box, r, deep = 0) {
  BODY.n = 1; BODY.at[0].set(0, 0, 0); BODY.box[0] = box; BODY.r[0] = r;
  return bodyOut(cloth, X, turn, deep);
}

// Where his chest is, in his own space: the arms need it. (From the bones as they are now, whoever posed them.)
const SPINE_UP = JOINT.spine[1] - JOINT.hips[1], CHEST_UP = JOINT.chest[1] - JOINT.spine[1], SHOULDER_UP = SHOULDER[1] - JOINT.chest[1], HEAD_UP = JOINT.head[1] - JOINT.chest[1];
const WAIST = new Vector3(), WAIST_Q = new Quaternion(), HEAD = new Vector3(), HEAD_Q = new Quaternion();
function findChest(B) {
  CHEST_Q.copy(B.hips.quaternion);
  CHEST.set(0, SPINE_UP, 0).applyQuaternion(CHEST_Q).add(B.hips.position);
  CHEST_Q.multiply(B.spine.quaternion);
  WAIST.copy(CHEST); WAIST_Q.copy(CHEST_Q);
  CHEST.add(V.set(0, CHEST_UP, 0).applyQuaternion(CHEST_Q));
  CHEST_Q.multiply(B.chest.quaternion);
  HEAD.set(0, HEAD_UP, 0).applyQuaternion(CHEST_Q).add(CHEST); HEAD_Q.copy(CHEST_Q).multiply(B.head.quaternion);
  SHOULDER_L.set(SHOULDER[0], SHOULDER_UP, 0).applyQuaternion(CHEST_Q).add(CHEST);
  SHOULDER_R.set(-SHOULDER[0], SHOULDER_UP, 0).applyQuaternion(CHEST_Q).add(CHEST);
  FROM_CHEST.copy(CHEST_Q).invert();
  V.set(1, 0, 0).applyQuaternion(CHEST_Q); HEADING = Math.atan2(-V.z, V.x);   // the way he faces, from the line of his shoulders
}
let HEADING = 0;
const UP = new Vector3(0, 1, 0);

// Where every piece of him is now (see the shell): its joint, and how it is turned. After findChest.
// (`loose`: room an arm keeps to the piece on top of what it needs. While he walks or runs his trunk gets some:
// the run turns his chest against his hips, and a top that is one span of cloth from the chest to the hips then
// stands out a little further at the waist than the pieces, which were measured as he stands, say.)
const FRAMES = {};
for (const p of PIECES) FRAMES[p.bone] = { at: new Vector3(), q: new Quaternion(), loose: 0, c: new Vector3() };   // (c: the middle of the ball around it)
const TRUNK = ['hips', 'spine', 'chest'], WALK_ROOM = 0.008;
const THIGH = JOINT.legL[1] - JOINT.shinL[1], UPPER_LEN = Math.hypot(UPPER[0], UPPER[1]), FORE_LEN = Math.hypot(FORE[0], FORE[1]);
function findPieces(B, shell) {
  const hips = B.hips;
  FRAMES.hips.at.copy(hips.position); FRAMES.hips.q.copy(hips.quaternion);
  FRAMES.spine.at.copy(WAIST); FRAMES.spine.q.copy(WAIST_Q);
  FRAMES.chest.at.copy(CHEST); FRAMES.chest.q.copy(CHEST_Q);
  FRAMES.head.at.copy(HEAD); FRAMES.head.q.copy(HEAD_Q);
  for (const k of ['L', 'R']) {
    const leg = FRAMES['leg' + k], shin = FRAMES['shin' + k];
    leg.at.set(k === 'L' ? HIP_X : -HIP_X, 0, 0).applyQuaternion(hips.quaternion).add(hips.position);
    leg.q.copy(hips.quaternion).multiply(B['leg' + k].quaternion);
    shin.at.set(0, -THIGH, 0).applyQuaternion(leg.q).add(leg.at);
    shin.q.copy(leg.q).multiply(B['shin' + k].quaternion);
  }
  for (const piece of shell.pieces) { const F = piece.frame; F.c.copy(piece.mid).applyQuaternion(F.q).add(F.at); }
  if (shell.cloth) placeCloth(shell.cloth, B);
}

// One arm (s: 1 the left, -1 the right), from the numbers at `o` in the pose. The wrist is put where the pose
// says and the elbow is bent by exactly what it takes. Where that would put his arm into his body, his head or
// what he wears (`shell`, see above), the wrist and the elbow are moved out of it first. Then the arm is given
// to the bones by `share`: all of it, or part of the way from where they are (`fromRun`: the walk has just posed
// them) or from hanging as built.
function poseArm(P, o, s, shoulder, upper, fore, hand, share, fromRun, shell, even = null) {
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
    // The point can be further away than he can reach (he is running and does not bend down to it). An arm that
    // comes to its full length at speed snaps straight: the last bit of reach moves the elbow a long way. So the
    // last SOFT of the arm's length is given out more and more slowly, and the arm straightens gently.
    if (far > ARM_LEN - SOFT) far = ARM_LEN - SOFT * Math.exp(-(far - (ARM_LEN - SOFT)) / SOFT);
  }
  FAR = clamp(far, ARM_MIN, ARM_LEN);
  POLE.set(s * P[o + 3], P[o + 4], P[o + 5]);
  bendArm(s, FAR); turnHand(P, o, s);
  if (shell) {
    if (even) armPoints(s, FREE_E, FREE_W);
    keepArmOut(P, o, s, shoulder, shell);
    if (even) evenOut(even, o, s, shoulder, shell);
  }
  STRAIGHT = STIFF = 0;
  give(upper, UPPER_Q, share, fromRun); give(fore, FORE_Q, share, fromRun); give(hand, HAND_Q, share, fromRun);
}
// where the elbow and the wrist are, from the shoulder, seen from the chest, with the arm as it is now
function armPoints(s, elbow, wrist) {
  elbow.set(s * UPPER[0], UPPER[1], 0).applyQuaternion(UPPER_Q);
  wrist.set(s * FORE[0], FORE[1], 0).applyQuaternion(Q.copy(UPPER_Q).multiply(FORE_Q)).add(elbow);
}
// The rules that keep an arm out of him can change their mind between one frame and the next: a hand that was
// held back on top of a skirt, because the arm could not reach past it, is let through as soon as it can, and
// would be a hand's length away in one frame. So what keeping out has moved the elbow and the wrist by (seen
// from the chest) only changes so fast: EVEN metres a second. Where the rules want more than that, the arm goes
// a step that way from where it was, and is then looked at once more, the way a mix is (see settleArm): as the
// one arm it is, moved straight out of what it is in. If that throws it far as well (there is something in
// the way), it is held where it was for this frame, moved straight out in the same way. Of the three, it gets
// the one that moves it least. Says whether the arm is another one than the rules gave.
// (`even`: what keeping out had moved this arm by in the frame before, kept by the Mover. STEP: the seconds since.
// FREE_E and FREE_W: where the elbow and the wrist were before it was kept out. `fresh`: if there was no frame
// before, it counts as one in which nothing had to be moved.)
const EVEN = 2.1, EVEN_SPARE = 1.5;
const SOFT = 0.025;                                           // metres: see poseArm, an arm held at a point
const FREE_E = new Vector3(), FREE_W = new Vector3(), KEPT_E = new Vector3(), KEPT_W = new Vector3(), TO_E = new Vector3(), TO_W = new Vector3(), BEST_E = new Vector3(), BEST_W = new Vector3();
const BEST_UPPER = new Quaternion(), BEST_FORE = new Quaternion();
let STEP = 0;
function evenOut(even, o, s, shoulder, shell, fresh = false) {
  armPoints(s, KEPT_E, KEPT_W); KEPT_E.sub(FREE_E); KEPT_W.sub(FREE_W);
  const most = EVEN * STEP;
  let evened = false;
  if (!even.on && fresh) { even.e.set(0, 0, 0); even.w.set(0, 0, 0); even.on = true; }
  if (even.on && most > 0) {
    const jump = Math.max(KEPT_E.distanceTo(even.e), KEPT_W.distanceTo(even.w));
    if (jump > most) {
      const kept = HAND_KEPT, line = NO_LINE;
      let least = jump;
      TO_E.copy(KEPT_E); TO_W.copy(KEPT_W); BEST_E.copy(KEPT_E); BEST_W.copy(KEPT_W); BEST_UPPER.copy(UPPER_Q); BEST_FORE.copy(FORE_Q);
      HAND_KEPT = NO_LINE = true;
      for (let tries = 0; tries < 2; tries++) {
        const k = tries === 0 ? most / jump : 0;
        KEPT_E.copy(TO_E).sub(even.e).multiplyScalar(k).add(even.e); KEPT_W.copy(TO_W).sub(even.w).multiplyScalar(k).add(even.w);
        D.copy(FREE_W).add(KEPT_W); const reach = D.length();
        if (reach < 1e-6) continue;
        D.multiplyScalar(1 / reach); FAR = clamp(reach, ARM_MIN, ARM_LEN);
        AT_ELBOW.copy(FREE_E).add(KEPT_E).applyQuaternion(CHEST_Q).add(shoulder);
        poleAt(shoulder, FAR);                                  // (an elbow on the line of the arm: it points as it did)
        SETTLED[o + 3] = s * POLE.x; SETTLED[o + 4] = POLE.y; SETTLED[o + 5] = POLE.z;
        bendArm(s, FAR); turnHand(SETTLED, o, s);
        keepArmOut(SETTLED, o, s, shoulder, shell);
        armPoints(s, KEPT_E, KEPT_W); KEPT_E.sub(FREE_E); KEPT_W.sub(FREE_W);
        const now = Math.max(KEPT_E.distanceTo(even.e), KEPT_W.distanceTo(even.w));
        if (now < least) { least = now; evened = true; BEST_E.copy(KEPT_E); BEST_W.copy(KEPT_W); BEST_UPPER.copy(UPPER_Q); BEST_FORE.copy(FORE_Q); }
        if (now <= most * EVEN_SPARE) break;
      }
      HAND_KEPT = kept; NO_LINE = line;
      KEPT_E.copy(BEST_E); KEPT_W.copy(BEST_W); UPPER_Q.copy(BEST_UPPER); FORE_Q.copy(BEST_FORE);
    }
  }
  even.e.copy(KEPT_E); even.w.copy(KEPT_W); even.on = true;
  return evened;
}
// Move the arm out of him: as bendArm and turnHand have left it, with its wrist FAR from the shoulder along D.
// (P: the pose it is from, for the way its elbow points and its hand is turned.) Says whether it had to move.
let FAR = 0;
function keepArmOut(P, o, s, shoulder, shell) {
  let poled = false;                                        // is the elbow pointing where it was pushed to, not where the pose says?
  let again = false, moved = false;
  for (let pass = 0; pass < 3; pass++) {
    again = false;
    // first the wrist and the hand
    AT_WRIST.copy(D).multiplyScalar(FAR).applyQuaternion(CHEST_Q).add(shoulder); elbowNow(s, shoulder); lineNow(FAR);
    if (keepWristOut(shell, shoulder)) {
      FAR = aimAt(shoulder); pointElbow(P, o, s, shoulder, FAR, poled);
      bendArm(s, FAR); turnHand(P, o, s); again = true;
    }
    // then the elbow, and the middle of the upper arm and of the forearm
    elbowNow(s, shoulder); lineNow(FAR);
    if (keepElbowOut(shell, shoulder)) {
      FAR = aimAt(shoulder); pointElbow(P, o, s, shoulder, FAR, true);
      bendArm(s, FAR);
      // An elbow can only go round the line from the shoulder to the wrist. Where that does not take it far
      // enough (the arm is nearly straight), the wrist goes with it: across that line, as a swing of the whole arm.
      WAS.copy(AT_ELBOW); elbowNow(s, shoulder); lineNow(FAR);
      AT.copy(WAS).sub(AT_ELBOW); AT.addScaledVector(LINE, -AT.dot(LINE));
      AT_WRIST.addScaledVector(AT, FAR / UPPER_LEN); AT_ELBOW.copy(WAS);   // (the wrist is that much further from the shoulder)
      FAR = aimAt(shoulder); pointElbow(P, o, s, shoulder, FAR, true);
      bendArm(s, FAR); turnHand(P, o, s); poled = true; again = true;
    }
    if (!again) break;
    moved = true;
  }
  if (again) {                                              // still not settled: the hand has the last word (a hand inside him shows most)
    AT_WRIST.copy(D).multiplyScalar(FAR).applyQuaternion(CHEST_Q).add(shoulder); elbowNow(s, shoulder); lineNow(FAR);
    if (keepWristOut(shell, shoulder)) { FAR = aimAt(shoulder); pointElbow(P, o, s, shoulder, FAR, poled); bendArm(s, FAR); turnHand(P, o, s); }
  }
  return moved;
}
// Two arms that are each out of him can be in him where they are mixed: an arm part of the way from hanging at
// his side to a hand by his knee goes through the corner of a skirt in between. So a mix is looked at once more,
// as the one arm it is: taken from the bones as it stands there (where its wrist is, the way its elbow points,
// how its hand is turned on the forearm), moved straight out of what it is in (a mix is never far in, and the
// rule for a hand that reaches through cloth would pull it back all at once) and put back by `share`.
const SETTLED = new Float32Array(N);
let HAND_KEPT = false, NO_LINE = false;
function settleArm(o, s, shoulder, upper, fore, hand, share, shell, even) {
  UPPER_Q.copy(upper.quaternion); FORE_Q.copy(fore.quaternion); HAND_Q.copy(hand.quaternion);
  V.set(s * UPPER[0], UPPER[1], 0).applyQuaternion(UPPER_Q);                                    // the elbow from the shoulder, seen from the chest
  D.set(s * FORE[0], FORE[1], 0).applyQuaternion(Q.copy(UPPER_Q).multiply(FORE_Q)).add(V);      // and the wrist
  const reach = D.length();
  if (reach < 1e-6) return;
  D.multiplyScalar(1 / reach); FAR = clamp(reach, ARM_MIN, ARM_LEN);
  // the way its elbow points: the line bendArm makes of it (F3), taken from the upper arm as it is turned
  const cos = clamp((FAR * FAR - REACH_0) / REACH_1, -1, 1), sin = Math.sqrt(1 - cos * cos);
  W.set(s * (UPPER[0] + FORE[0]), UPPER[1] + FORE[1] * cos, -FORE[1] * sin).normalize();
  E1.set(1, 0, 0).addScaledVector(W, -W.x).normalize(); E3.crossVectors(E1, W);
  POLE.copy(E3).applyQuaternion(UPPER_Q); POLE.addScaledVector(D, -POLE.dot(D)).normalize();
  SETTLED[o + 3] = s * POLE.x; SETTLED[o + 4] = POLE.y; SETTLED[o + 5] = POLE.z;
  HAND_KEPT = NO_LINE = true;
  bendArm(s, FAR); turnHand(SETTLED, o, s);
  armPoints(s, FREE_E, FREE_W);
  let moved = keepArmOut(SETTLED, o, s, shoulder, shell);
  if (evenOut(even, o, s, shoulder, shell, true)) moved = true;   // (a mix begins as an arm that nothing had to be done to)
  HAND_KEPT = NO_LINE = false; STRAIGHT = STIFF = 0;
  if (moved) { give(upper, UPPER_Q, share, true); give(fore, FORE_Q, share, true); give(hand, HAND_Q, share, true); }
}
// The line from the shoulder to the wrist, in his own space, and how straight the arm is (STRAIGHT. 0: well bent,
// 1: straight) and how stiff along that line (STIFF: 1 when it is straight, and also when it is bent as far as an
// elbow goes). A straight arm cannot give way along its own line: it has to bend for that, and its elbow then
// goes a long way for a small push. And an arm that is bent all the way cannot come any nearer to the shoulder.
// So where a point of a stiff arm has to move out of something, ways are measured as if everything were
// ACROSS + 1 times as long along that line: a way out across the line is taken before a way out along it.
// (This is still a nearest way out, so nothing jumps because of it.)
const LINE = new Vector3(0, -1, 0);
let STRAIGHT = 0, STIFF = 0;
const STRAIGHT_FROM = 0.86, STRAIGHT_AT = 0.96, BENT_FROM = 1.25, ACROSS = 3;
function lineNow(far) {
  LINE.copy(D).applyQuaternion(CHEST_Q);
  const k = clamp((far / ARM_LEN - STRAIGHT_FROM) / (STRAIGHT_AT - STRAIGHT_FROM), 0, 1), b = clamp((BENT_FROM - far / ARM_MIN) / (BENT_FROM - 1), 0, 1);
  STRAIGHT = k * k * (3 - 2 * k); STIFF = Math.max(STRAIGHT, b * b * (3 - 2 * b));
}
// Point the elbow again after his arm has been moved out of something: at where the elbow was pushed to (if it
// was: `pushed`), else the way the pose says. A straight arm keeps to the pose: its elbow lies on the line of the
// arm, and pointing it at every small push would only turn the arm about itself (and a sleeve is square: turned,
// it needs more room, and is pushed again).
function pointElbow(P, o, s, shoulder, far, pushed) {
  lineNow(far);
  if (pushed && STRAIGHT < 1 && poleAt(shoulder, far)) {
    if (STRAIGHT > 0) { V.set(s * P[o + 3], P[o + 4], P[o + 5]).normalize(); POLE.normalize().lerp(V, STRAIGHT); }
  } else POLE.set(s * P[o + 3], P[o + 4], P[o + 5]);
}
// The upper arm and the forearm, seen from the chest: the wrist `far` from the shoulder along D, the elbow
// pointing the way POLE says.
function bendArm(s, far) {
  // the elbow, bent so that the wrist is that far from the shoulder
  const cos = clamp((far * far - REACH_0) / REACH_1, -1, 1), bend = Math.acos(cos), sin = Math.sin(bend);
  // the arm as built with the elbow bent like that: the line from the shoulder to the wrist (W), and the line
  // the elbow bends around, made square to it (E1)
  W.set(s * (UPPER[0] + FORE[0]), UPPER[1] + FORE[1] * cos, -FORE[1] * sin).normalize();
  E1.set(1, 0, 0).addScaledVector(W, -W.x).normalize(); E3.crossVectors(E1, W);
  fromLines(Q2, E1, W, E3).invert();
  // and as it has to be: the same line along D, the elbow pointing the way the pose says
  HINGE.crossVectors(D, POLE); let size = HINGE.length();
  if (size < 0.25) { POLE.x += s * (0.25 - size) * 4; POLE.y -= (0.25 - size) * 2; HINGE.crossVectors(D, POLE); size = HINGE.length(); }   // the elbow cannot point along the arm
  if (size < 1e-6) HINGE.set(1, 0, 0); else HINGE.multiplyScalar(1 / size);
  F3.crossVectors(HINGE, D);
  fromLines(UPPER_Q, HINGE, D, F3).multiply(Q2);
  FORE_Q.set(-Math.sin(bend / 2), 0, 0, Math.cos(bend / 2));
  UPPER_NOW.copy(CHEST_Q).multiply(UPPER_Q); FORE_NOW.copy(UPPER_NOW).multiply(FORE_Q);   // and in his own space
}
const UPPER_NOW = new Quaternion(), FORE_NOW = new Quaternion(), HAND_NOW = new Quaternion();
// The hand: in line with the forearm, or turned so that the fingers and the palm face the way the pose says.
// Also keeps, in his own space, how the hand is turned now (HAND_NOW) and the way its fingers point (FINGERS).
function turnHand(P, o, s) {
  Q.copy(UPPER_Q).multiply(FORE_Q);                         // the forearm, seen from the chest
  if (!HAND_KEPT) HAND_Q.identity();                        // (kept: the hand stays as it is turned on the forearm, see settleArm)
  if (!HAND_KEPT && P[o + 11] > 0) {
    FORE_DIR.set(s * FORE[0], FORE[1], 0).normalize().applyQuaternion(Q);
    G.set(s * P[o + 12], P[o + 13], P[o + 14]).normalize();
    PALM.set(s * P[o + 15], P[o + 16], P[o + 17]); PALM.addScaledVector(G, -PALM.dot(G));
    if (PALM.lengthSq() < 1e-8) PALM.crossVectors(G, HINGE);
    PALM.normalize();
    // The wrist only bends and turns so far. The hand the pose asks for is taken apart: how much it is bent away
    // from the line of the forearm (`bent`, towards V), and how its palm would face with that bend taken out (N0).
    const along = G.dot(FORE_DIR);
    V.copy(G).addScaledVector(FORE_DIR, -along); const off = V.length();
    let bent = 0;
    if (off > 1e-5) {
      V.multiplyScalar(1 / off); bent = Math.atan2(off, along);
      THIRD.copy(V).multiplyScalar(along).addScaledVector(FORE_DIR, -off);   // square to the fingers, in the plane of the bend
      const a = PALM.dot(THIRD); THIRD.crossVectors(FORE_DIR, V);
      N0.copy(V).multiplyScalar(a).addScaledVector(THIRD, PALM.dot(THIRD));
    } else {                                                 // the fingers along the forearm (or, never wanted, straight back along it)
      N0.copy(PALM).addScaledVector(FORE_DIR, -PALM.dot(FORE_DIR)).normalize();
      V.copy(N0); if (along < 0) bent = Math.PI;
    }
    // the turn: from the way the palm faces as built, about the forearm
    BUILT.set(s * FORE[1], -FORE[0], 0).normalize().applyQuaternion(Q);
    THIRD.crossVectors(BUILT, N0);
    let turn = Math.atan2(THIRD.dot(FORE_DIR), BUILT.dot(N0));
    if (Math.abs(turn) > WRIST_TURN) {
      turn = Math.sign(turn) * WRIST_TURN; THIRD.crossVectors(FORE_DIR, BUILT);
      N0.copy(BUILT).multiplyScalar(Math.cos(turn)).addScaledVector(THIRD, Math.sin(turn));
    }
    // the bend: each way has its own limit, and in between it is the oval through them
    THIRD.crossVectors(FORE_DIR, V);
    const a = N0.dot(V), b = N0.dot(THIRD);
    const folds = WRIST_IN + (WRIST_IN_TURNED - WRIST_IN) * clamp((s * turn) / (Math.PI / 2), 0, 1);
    bent = Math.min(bent, 1 / hyp2(a / (a > 0 ? folds : WRIST_BACK), b / WRIST_SIDE));
    const c = Math.cos(bent), n = Math.sin(bent);
    G.copy(FORE_DIR).multiplyScalar(c).addScaledVector(V, n);
    PALM.copy(THIRD).multiplyScalar(b).addScaledVector(V, a * c).addScaledVector(FORE_DIR, -a * n).normalize();
    THIRD.crossVectors(G, PALM);
    fromLines(Q2, G, PALM, THIRD).multiply(HAND_AS_BUILT[s]);   // the hand, seen from the chest
    Q2.premultiply(Q3.copy(Q).invert());                     // and seen from the forearm
    HAND_Q.slerp(Q2, Math.min(1, P[o + 11]));
  }
  HAND_NOW.copy(Q).multiply(HAND_Q).premultiply(CHEST_Q);
  FINGERS.set(s * FORE[0], FORE[1], 0).normalize().applyQuaternion(HAND_NOW);
}
const FINGERS = new Vector3();

// Move one point of an arm out of every piece of him, and up onto the floor. `turn`: how the piece of arm around
// the point is turned. (`cloth`: also out of the cloth over his legs.) Says whether it has moved the point.
function outOf(shell, X, name, turn, cloth = true) {
  let moved = false;
  const box = shell.box[name], size = Math.sqrt(box[0] * box[0] + box[1] * box[1] + box[2] * box[2]);
  for (const piece of shell.pieces) {
    const r = piece.r[name];
    if (r <= 0) continue;
    // (nowhere near this piece: the same quick no as in pushOut, here already, because it is asked so often)
    const F = piece.frame, c = F.c, far = piece.round + (size * r + F.loose) * Math.SQRT2, dx = X.x - c.x, dy = X.y - c.y, dz = X.z - c.z;
    if (dx * dx + dy * dy + dz * dz >= far * far) continue;
    if (pushOut(piece, F, X, turn, box, r)) moved = true;
    if (piece.corners && cornersOut(piece, F, X, turn, box, r)) moved = true;
  }
  if (cloth && shell.cloth && shell.cloth.r[name] > 0 && clothOut(shell.cloth, X, turn, box, shell.cloth.r[name])) moved = true;
  // (how far the box reaches down: its three lines, as far as each points up or down)
  const x = turn.x, y = turn.y, z = turn.z, w = turn.w;
  const low = FLOOR + box[0] * Math.abs(2 * (x * y + w * z)) + box[1] * Math.abs(1 - 2 * (x * x + z * z)) + box[2] * Math.abs(2 * (y * z - w * x));
  if (X.y < low) { X.y = low; moved = true; }
  return moved;
}
// His head, with its hair or hat, is wider higher up than lower down, and a piece of arm that comes up beside it
// on a slant can be outside it where its middle is and inside it with a corner. So against his head the corners
// of the box are looked at too, each at its own height, and the box moves by what it takes to get a corner out.
const EDGE_X = new Vector3(), EDGE_Y = new Vector3(), EDGE_Z = new Vector3(), ITS_CORNER = new Vector3(), CORNER_WAS = new Vector3(), NO_BOX = [0, 0, 0];
function cornersOut(piece, frame, X, turn, box, r) {
  const sl = piece.slices, J = piece.joint, reach = hyp3(box[0], box[1], box[2]) * r;
  const c = frame.c;
  if (c !== null) {                                            // (no corner of it is in the ball around the piece)
    const dx = X.x - c.x, dy = X.y - c.y, dz = X.z - c.z, far = piece.round + reach + (frame.loose || 0) * Math.SQRT2;
    if (dx * dx + dy * dy + dz * dz >= far * far) return false;
  }
  LOCAL.copy(X).sub(frame.at).applyQuaternion(Q3.copy(frame.q).conjugate());
  const y = LOCAL.y + J[1] - sl.lo;                            // nowhere near it: a quick no
  if (y <= -CAP - reach || y >= sl.n * SLICE + CAP + reach || hyp2(LOCAL.x + J[0], LOCAL.z + J[2]) >= sl.far + reach) return false;
  EDGE_X.set(box[0] * r, 0, 0).applyQuaternion(turn); EDGE_Y.set(0, box[1] * r, 0).applyQuaternion(turn); EDGE_Z.set(0, 0, box[2] * r).applyQuaternion(turn);
  let moved = false;
  for (let c = 0; c < 8; c++) {
    ITS_CORNER.copy(X).addScaledVector(EDGE_X, c & 1 ? 1 : -1).addScaledVector(EDGE_Y, c & 2 ? 1 : -1).addScaledVector(EDGE_Z, c & 4 ? 1 : -1);
    CORNER_WAS.copy(ITS_CORNER);
    if (pushOut(piece, frame, ITS_CORNER, turn, NO_BOX, 1)) { X.add(ITS_CORNER).sub(CORNER_WAS); moved = true; }
  }
  return moved;
}
// Is the point deep inside a piece of him, or deep under the floor?
const DEEP = 0.02;
function deepIn(shell, X, name, turn) {
  const box = shell.box[name], size = Math.sqrt(box[0] * box[0] + box[1] * box[1] + box[2] * box[2]);
  for (const piece of shell.pieces) {
    const r = piece.r[name];
    if (r <= 0) continue;
    const F = piece.frame, c = F.c, far = piece.round + (size * r + F.loose) * Math.SQRT2, dx = X.x - c.x, dy = X.y - c.y, dz = X.z - c.z;
    if (dx * dx + dy * dy + dz * dz >= far * far) continue;     // (nowhere near this piece, as in outOf)
    if (pushOut(piece, F, X, turn, box, r, DEEP)) return true;
  }
  const x = turn.x, y = turn.y, z = turn.z, w = turn.w;
  return X.y < FLOOR - DEEP + box[0] * Math.abs(2 * (x * y + w * z)) + box[1] * Math.abs(1 - 2 * (x * x + z * z)) + box[2] * Math.abs(2 * (y * z - w * x));
}
// the hand with its wrist this far along the forearm (1: where the wrist is now): is any of it deep inside him?
function handDeep(shell, far) {
  AT.copy(AT_ELBOW).addScaledVector(FOREARM, far);
  if (deepIn(shell, AT, 'cuff', HAND_NOW)) return true;
  if (deepIn(shell, AT.addScaledVector(FINGERS, PALM_AT), 'palm', HAND_NOW)) return true;
  return deepIn(shell, AT.addScaledVector(FINGERS, TIP_AT - PALM_AT), 'tip', HAND_NOW);
}
// The wrist (at AT_WRIST, in his own space) and the hand: moved out of him. Says whether they had to move.
// Cloth that hangs over his legs first: the wrist stops where the line from his shoulder meets it (clothMeets).
// A hand that a pose puts deep inside him comes back along its own forearm (from the elbow, at AT_ELBOW), the
// way it went in, until it is nearly out: so it stops where it meets him. The last of the way, and a hand that
// is only a little inside, goes straight out, see pushOut.
const AT_WRIST = new Vector3(), AT_ELBOW = new Vector3(), AT = new Vector3(), WAS = new Vector3(), FOREARM = new Vector3();
function keepWristOut(shell, shoulder) {
  let moved = false;
  const cloth = shell.cloth;
  if (cloth && !NO_LINE) {                                    // cloth: only as far as the arm can reach without going through it
    handBody(shell);
    const meets = clothMeets(cloth, shoulder, AT_WRIST, HAND_NOW);
    if (meets < 1) {
      // (no nearer to the shoulder than a bent arm has it: from there it goes out sideways, see LINE)
      AT_WRIST.sub(shoulder); const far = AT_WRIST.length(), to = Math.max(far * meets, Math.min(far, ARM_MIN));
      AT_WRIST.multiplyScalar(to / far).add(shoulder); lineNow(to); moved = true;
    }
  }
  FOREARM.copy(AT_WRIST).sub(AT_ELBOW);
  if (handDeep(shell, 1)) {
    let out = -1, deep = 1;
    for (let far = 0.9; far > 0.25; far -= 0.1) { if (!handDeep(shell, far)) { out = far; break; } deep = far; }
    if (out > 0) {
      for (let i = 0; i < 4; i++) { const mid = (out + deep) / 2; if (handDeep(shell, mid)) deep = mid; else out = mid; }
      AT_WRIST.copy(AT_ELBOW).addScaledVector(FOREARM, out); moved = true;
    }
  }
  for (let round = 0; round < 2; round++) {
    let now = false;
    if (cloth) { handBody(shell); now = bodyOut(cloth, AT_WRIST, HAND_NOW); }   // (the hand as one, against cloth)
    if (outOf(shell, AT_WRIST, 'cuff', HAND_NOW, false)) now = true;
    WAS.copy(AT_WRIST).addScaledVector(FINGERS, PALM_AT); AT.copy(WAS);
    if (outOf(shell, AT, 'palm', HAND_NOW, false)) { AT_WRIST.add(AT).sub(WAS); now = true; }
    WAS.copy(AT_WRIST).addScaledVector(FINGERS, TIP_AT); AT.copy(WAS);
    if (outOf(shell, AT, 'tip', HAND_NOW, false)) { AT_WRIST.add(AT).sub(WAS); now = true; }
    if (!now) break;
    moved = true;
  }
  return moved;
}
// The elbow (at AT_ELBOW), two points on the upper arm and the middle of the forearm: moved out of him. The
// middle of the forearm takes the elbow and the wrist along alike. Says whether anything had to move.
function keepElbowOut(shell, shoulder) {
  let moved = false;
  for (let round = 0; round < 2; round++) {
    let now = outOf(shell, AT_ELBOW, 'elbow', UPPER_NOW);
    WAS.copy(AT_ELBOW).sub(shoulder).multiplyScalar(UPPER_AT).add(shoulder); AT.copy(WAS);
    if (outOf(shell, AT, 'upper', UPPER_NOW)) { AT_ELBOW.addScaledVector(AT.sub(WAS), 1 / UPPER_AT); now = true; }
    WAS.copy(AT_ELBOW).sub(shoulder).multiplyScalar(ABOVE_AT).add(shoulder); AT.copy(WAS);
    if (outOf(shell, AT, 'above', UPPER_NOW)) { AT_ELBOW.addScaledVector(AT.sub(WAS), 1 / ABOVE_AT); now = true; }
    for (let i = 0; i < FORE_POINTS.length; i++) {               // his forearm, at three places along it: it moves as a whole
      WAS.copy(AT_WRIST).sub(AT_ELBOW).multiplyScalar(FORE_POINTS[i][1]).add(AT_ELBOW); AT.copy(WAS);
      if (outOf(shell, AT, FORE_POINTS[i][0], FORE_NOW)) { AT.sub(WAS); AT_ELBOW.add(AT); AT_WRIST.add(AT); now = true; }
    }
    if (!now) break;
    moved = true;
  }
  return moved;
}
// where the elbow is now, in his own space, with the arm as bendArm has left it
function elbowNow(s, shoulder) { AT_ELBOW.set(s * UPPER[0], UPPER[1], 0).applyQuaternion(UPPER_Q).applyQuaternion(CHEST_Q).add(shoulder); }
// point D at AT_WRIST, and give how far from the shoulder the wrist is to be
function aimAt(shoulder) {
  D.copy(AT_WRIST).sub(shoulder).applyQuaternion(FROM_CHEST);
  const reach = D.length();
  if (reach > 1e-6) D.multiplyScalar(1 / reach); else D.set(0, -1, 0);
  return clamp(reach, ARM_MIN, ARM_LEN);
}
// Point POLE from the line of the arm (D) at AT_ELBOW, for an arm with its wrist `far` from the shoulder.
// The straighter the arm, the nearer its elbow is to that line, and the less a small push on the elbow may turn
// the arm about itself: so the way the elbow pointed until now (F3, from bendArm) is held on to, as if the elbow
// were never nearer to the line than STEADY. Says no if there is nothing to point at.
const STEADY = 0.06;
function poleAt(shoulder, far) {
  V.copy(AT_ELBOW).sub(shoulder).applyQuaternion(FROM_CHEST); V.addScaledVector(D, -V.dot(D));
  const along = (UPPER_LEN * UPPER_LEN + far * far - FORE_LEN * FORE_LEN) / (2 * far);   // from the shoulder along the line to the point the elbow is level with
  const off = Math.sqrt(Math.max(0, UPPER_LEN * UPPER_LEN - along * along));           // and how far from the line the elbow is
  E1.copy(F3).addScaledVector(D, -F3.dot(D));
  if (E1.lengthSq() > 1e-8) V.addScaledVector(E1.normalize(), hyp2(off, STEADY) - off);
  if (V.lengthSq() < 1e-10) return false;
  POLE.copy(V).normalize();
  return true;
}
function give(bone, q, share, fromRun) {
  if (share >= 1) bone.quaternion.copy(q);
  else if (fromRun) bone.quaternion.slerp(q, share);
  else bone.quaternion.copy(Q.identity().slerp(q, share));
}

// One arm of a move: first it dangles (by `dangle`), then the move's own pose for it goes on top (by `share`).
// Says whether it has posed the arm at all.
function placeArm(P, o, s, shoulder, upper, fore, hand, share, dangle, walking, shell, even) {
  let based = walking;                                      // is there a pose on the bones to go on from? (The walk has just put one there.)
  let last = 1, all = 0;                                    // how much of the arm the last of these took, and how much they took together
  if (dangle > 0 && share < 1) { poseArm(DANGLING, o, s, shoulder, upper, fore, hand, dangle, based, shell, even.dangle); based = true; last = all = dangle; }
  else even.dangle.on = false;
  if (share > 1e-4) { poseArm(P, o, s, shoulder, upper, fore, hand, share, based, shell, even.pose); last = share; all = 1 - (1 - all) * (1 - share); }
  else even.pose.on = false;
  // (Over a walk the walk's own arm is left as it is. So the mix is put right by as much as the move has the arm,
  // and wholly from MIX_FULL on: a mix of two arms is as likely to be in him when it is mostly the walk's.)
  if (shell && last < 1 && all > 0) settleArm(o, s, shoulder, upper, fore, hand, walking ? smooth(all / MIX_FULL) : 1, shell, even.mix);
  else even.mix.on = false;
  return all > 0;
}

const MIX_FULL = 0.2;
const BODY_BONES = ['hips', 'spine', 'chest', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'clothFL', 'clothBL', 'clothFR', 'clothBR'];
const KEPT = BODY_BONES.map(() => new Quaternion()), KEPT_AT = new Vector3();

// ---------------------------------------------------------------- one traveller doing moves
const BLINK = 0.12;           // seconds his eyes are shut in a blink
export class Mover {
  constructor(traveller, runner = null) {
    this.t = traveller; this.runner = runner;
    this.hems = hemsOf(traveller);
    this.shell = shellOf(traveller);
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
    this.moodFor = null;                              // the mood asked for with the move he is doing, see play()
    this.mood = 'neutral';                            // the mood his face is in when no move gives it one: set it to any of MOODS (traveller.js)
    this.blinks = true; this.blinkIn = 1 + 4 * Math.random();   // he blinks every few seconds. Set blinks to false and he does not.
    this.has = { body: false, head: false, armL: false, armR: false };   // the parts a move has posed and not yet given back
    this.hem = false;                                 // a move has moved the hem of his clothes to a side and not yet given it back
    // What keeping each arm out of him moved its elbow and its wrist by in the frame before (see evenOut): for the
    // arm as it dangles, for the arm of the move, and for the mix of those with each other or with the walk.
    const was = () => ({ on: false, e: new Vector3(), w: new Vector3() }), arm = () => ({ dangle: was(), pose: was(), mix: was() });
    this.even = { L: arm(), R: arm() };
  }

  // His face: the mood of the move he is doing, or else the mood he is in, and a blink every few seconds.
  face(dt) {
    const t = this.t;
    if (!t.setFace) return;
    let mood = this.mood;
    const m = this.move;
    if (!this.still && !this.ending && m) {
      if (this.moodFor) mood = this.moodFor;
      else if (typeof m.mood === 'string') mood = m.mood;
      else if (m.mood) { const at = this.time / m.time; for (const [from, name] of m.mood) if (at >= from) mood = name; }
    }
    this.blinkIn -= dt;
    if (this.blinkIn < -BLINK) this.blinkIn = 2 + 4 * Math.random();
    t.setFace(mood, this.blinks && this.blinkIn < 0);
  }

  // Do a move, from this moment on. He goes over into it from whatever he was doing.
  //   mirror: true does it the other way round (a wave with the other hand).
  //   mood: a mood for his face in this move, in place of the move's own (a wave that is sad). One of MOODS in traveller.js.
  play(name, { mirror = false, mood = null } = {}) {
    this.moodFor = mood;
    const m = MOVES[name];
    if (!m) throw new Error(`There is no move called "${name}".`);
    this.from.set(this.pose); this.from[I.spin] = unwound(this.from[I.spin]);
    if (this.still) this.ground = this.runner !== null && !this.runner.still ? 0 : 1;   // (he may have set off since his last move: then his body is the Runner's from the start)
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
    this.face(dt);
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
      if (walking) {
        const back = 1 - smooth(this.ground);
        BODY_BONES.forEach((k, i) => B[k].quaternion.slerp(KEPT[i], back)); B.hips.position.lerp(KEPT_AT, back);
        hemTo(B, (B.clothFL.position.x - HIP_X) * (1 - back));
      } else has.body = true;
      this.hem = true;
    } else {
      if (has.body) { has.body = false; for (const k of BODY_BONES) B[k].quaternion.identity(); B.hips.position.set(0, HIP, 0); }
      if (this.hem) { this.hem = false; if (!walking) hemTo(B, 0); }   // (while he walks the hem is the Runner's, and it has just put it where it belongs)
    }
    // the head
    const head = clamp(P[I.head], 0, 1);
    if (head > 1e-4) {
      const look = clamp(P[I.look], -LOOK_MOST, LOOK_MOST); let nod = P[I.nod], tilt = P[I.tilt];
      const far = hyp2(nod, tilt);                                 // down and to a side it only goes so far
      if (far > 1e-6) { const most = headRoom(look, Math.atan2(tilt, nod)); if (far > most) { nod *= most / far; tilt *= most / far; } }
      turned(Q2, look, nod, tilt);
      give(B.head, Q2, head, walking); has.head = !walking;
    } else if (has.head) { has.head = false; B.head.quaternion.identity(); }
    // The arms. An arm that the move does not speak of hangs from the shoulder whatever his back does, while the
    // move has his body. (As built it would go with his chest, like the arm of a doll.)
    const armL = clamp(P[I.armL], 0, 1), armR = clamp(P[I.armR], 0, 1);
    const dangle = body <= 1e-4 ? 0 : walking ? smooth(this.ground) : 1;
    const loose = WALK_ROOM * (1 - smooth(this.ground)); for (const k of TRUNK) FRAMES[k].loose = loose;
    if (armL > 1e-4 || armR > 1e-4 || dangle > 0) { findChest(B); if (this.shell) findPieces(B, this.shell); }
    STEP = dt;
    if (placeArm(P, ARM_L, 1, SHOULDER_L, B.armL, B.foreL, B.handL, armL, dangle, walking, this.shell, this.even.L)) has.armL = !walking;
    else if (has.armL) { has.armL = false; B.armL.quaternion.identity(); B.foreL.quaternion.identity(); B.handL.quaternion.identity(); }
    if (placeArm(P, ARM_R, -1, SHOULDER_R, B.armR, B.foreR, B.handR, armR, dangle, walking, this.shell, this.even.R)) has.armR = !walking;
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
    if (this.hem) { this.hem = false; if (this.runner === null || this.runner.still) hemTo(B, 0); }
    has.body = has.head = has.armL = has.armR = false;
    for (const arm of [this.even.L, this.even.R]) arm.dangle.on = arm.pose.on = arm.mix.on = false;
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
// the two hands together, fingers up: the wrists stay a cuff's width apart and the fingers lean in until their tips meet
const steeple = { e: [0.8, -1, 0], g: [-0.31, 0.83, 0.48], p: [-1, 0, 0] };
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
    [0.0, { ...two({ '': [0.05, 1.18, 0.27], ...steeple }), hip: [0, -0.1, 0], lean: 0.1, nod: -0.25 }],
    [0.3, { ...two({ '': [0.05, 1.22, 0.27], ...steeple }), hip: [0, -0.06, 0], lean: 0.1, nod: -0.25 }],
    [0.6, { ...two({ '': [0.05, 1.18, 0.27], ...steeple }), hip: [0, -0.1, 0], lean: 0.1, nod: -0.25 }],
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
    [0.6, { hip: [0, -0.24, -0.29], lean: 0.04, seat: 0.38, ...two({ hold: [0.1, 0.56, -0.1], g: [0, -0.2, 1], p: [0, -1, 0], e: [0.8, -0.3, -1] }) }],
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

// what each move is, in a few words, for a page that lists them and for whoever picks one for a minigame
const WHAT = {
  idle: 'Stands and breathes, shifting a little', shift: 'Puts his weight on one leg and waits', look: 'Looks to one side, then the other',
  lookUp: 'Looks up, as at a clock or a board', behind: 'Looks back over his shoulder', watch: 'Looks at his watch', tap: 'Taps a foot, impatient',
  yawn: 'Stretches both arms and yawns', scratch: 'Scratches his head', pat: 'Pats his pockets and finds nothing', doze: 'Nods off on his feet and jerks awake',
  wave: 'Waves a hand', waveBig: 'Waves a whole arm over his head', handUp: 'Holds a hand up: me', point: 'Points ahead and holds it',
  nod: 'Nods: yes', shake: 'Shakes his head: no', shrug: 'Shrugs', bow: 'Bows', tipHat: 'Lifts his hat', salute: 'Salutes and holds it',
  clap: 'Claps his hands', beckon: 'Waves someone over', stop: 'Holds a palm out: stop', refuse: 'Waves it away: no thanks', talk: 'Talks with his hands',
  call: 'Calls out, a hand at his mouth', listen: 'Holds a hand behind his ear', phone: 'Holds a telephone to his ear',
  give: 'Holds something out', take: 'Takes something and looks at it', pocket: 'Puts something in his inside pocket',
  show: 'Holds something up high to show it', read: 'Reads what he holds in both hands', count: 'Counts notes from one hand into the other',
  cheer: 'Jumps with both arms up', yes: 'Pulls a fist down: yes', jumpJoy: 'Jumps up and down for joy', dance: 'Dances on the spot',
  twirl: 'Spins round once', laugh: 'Laughs, hands on his belly', proud: 'Hands on his hips, chin up', slump: 'Hangs his head and his arms',
  stomp: 'Stamps a foot twice, angry', facepalm: 'Puts a hand over his face', plead: 'Puts his hands together: please',
  fear: 'Leans back with his hands up, shaking', surprise: 'Starts back, hands out',
  jump: 'Jumps straight up', hop: 'A small hop', duck: 'Ducks with his hands over his head', crouch: 'Crouches and stays down',
  sit: 'Sits down on something and stays', dodge: 'Leans out of the way fast', ready: 'Ready to go: knees bent, arms out',
  hit: 'Is hit and staggers back', stumble: 'Trips and catches himself', fall: 'Falls on his back, sits there, gets up', dizzy: 'Sways round, dizzy',
  balance: 'Arms out, tipping from side to side', ouch: 'Hops on one foot, the other one hurt',
  push: 'Pushes something heavy', pull: 'Pulls on something with both hands', carry: 'Carries a box in front of him',
  carryUp: 'Carries something over his head', case: 'Carries a suitcase in one hand', lift: 'Bends down and lifts something',
  putDown: 'Puts it down again', throw: 'Throws overarm', toss: 'Tosses underarm', catch: 'Hands up, then catches and pulls it in', kick: 'Swings a foot back and kicks',
  hammer: 'Brings a hammer down, again and again', shovel: 'Digs with a shovel and throws it aside', lever: 'Pulls a big lever over with both hands', crank: 'Turns a crank',
  pump: 'Pumps a handle up and down', steer: 'Turns a wheel to and fro', climb: 'Climbs a ladder on the spot', cord: 'Reaches up and pulls a cord',
  knock: 'Knocks on a door', press: 'Presses a button', stamp: 'Stamps a ticket he holds in his other hand', sweep: 'Sweeps with a broom',
  mash: 'Hammers on a button fast', drink: 'Drinks from a cup', signal: 'Holds an arm up, then swings it forward: go', flag: 'Waves a flag from side to side',
};
export const MOVES = {};
for (const [name, written] of Object.entries(WRITTEN)) {
  if (!WHAT[name]) throw new Error(`The move "${name}" has no line that says what it is (WHAT).`);
  MOVES[name] = compile(name, written); MOVES[name].what = WHAT[name];
}
// THE FACE IN EACH MOVE. The mood his face has while he does the move (the moods are in traveller.js). A list gives
// moods that follow each other: [how far into the move, from 0 to 1, mood]. A move that is not here leaves his face
// in the mood he is in anyway (mover.mood).
const MOOD = {
  tap: 'angry', yawn: [[0, 'neutral'], [0.2, 'yawn'], [0.8, 'neutral']], pat: [[0, 'neutral'], [0.5, 'sad']],
  doze: [[0, 'closed'], [0.91, 'surprised'], [0.97, 'neutral']],
  wave: 'happy', waveBig: 'happy', tipHat: 'happy', clap: 'happy', beckon: 'happy', stop: 'angry', call: 'surprised',
  show: 'happy', count: 'happy',
  cheer: 'laugh', yes: 'happy', jumpJoy: 'laugh', dance: 'happy', twirl: 'happy', laugh: 'laugh', proud: 'happy', slump: 'sad',
  stomp: 'angry', facepalm: 'sad', plead: 'sad', fear: 'surprised', surprise: 'surprised',
  jump: 'happy', hop: 'happy', duck: 'hurt', dodge: 'surprised', ready: 'angry',
  hit: 'hurt', stumble: [[0, 'surprised'], [0.65, 'neutral']], fall: [[0, 'surprised'], [0.15, 'hurt'], [0.3, 'dizzy'], [0.8, 'neutral']],
  dizzy: 'dizzy', balance: 'surprised', ouch: 'hurt',
  push: 'angry', pull: 'angry', carryUp: 'angry', lift: 'angry', throw: 'angry', kick: 'angry',
  catch: [[0, 'surprised'], [0.4, 'happy']], hammer: 'angry', lever: 'angry',
};
for (const name in MOOD) { if (!MOVES[name]) throw new Error(`MOOD names a move that does not exist: "${name}".`); MOVES[name].mood = MOOD[name]; }
// the moves by what they are for, for a page that lists them
export const GROUPS = {};
for (const m of Object.values(MOVES)) (GROUPS[m.group] = GROUPS[m.group] || []).push(m.name);
