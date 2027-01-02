// How the Traveller moves on flat ground: he stands still, walks or runs to a point in any direction, and stops
// there. Made for "tap where you want to go" movement.
//
// Nothing here is a recorded animation. While he moves, the pose is worked out fresh every frame, so he can set
// off from standing, be sent somewhere else in the middle of a step, or stop in the middle of a step.
// While he stands still, nothing is worked out at all.
//
// The feet come first.
//   A foot on the ground stays on its spot on the floor until it is lifted. It does not slide.
//   A foot in the air is carried in an arc to the spot where it will land: a stride in front of where he will be.
//   Then each knee is bent by exactly as much as it takes to reach its foot.
// When he slows down the strides get shorter, and when he stops, the last foot is brought in beside the other.
// Standing still, he is exactly as the model was built.
//
// The walk and the run are the same movement with two sets of numbers (WALK and RUN below). In the walk a foot
// is on the ground for more than half of the time, so one foot is always down, and he is slower.
//
// There are two ways in:
//   poseTraveller(t, { step, run })   one moment of the steady run, for looking at it. `step` is where he is in
//                                     the run (one whole number is two footfalls, left then right) and `run`
//                                     is how much of the run he is doing, from 0 (standing) to 1 (full speed).
//   new Runner(t)                     one traveller moving about: runner.goTo(x, z), and runner.update(seconds)
//                                     every frame. This is the one the game uses. runner.walking = true makes
//                                     him walk, false makes him run. It can be changed in the middle of a step.
//
// He can also be given any speed: runner.speed = metres a second, from SLOWEST to FASTEST, at any moment. Up to
// WALK_LIMIT he walks, above it he runs. The steps are made to fit the speed (gaitForSpeed below): slower is
// shorter, fewer and calmer steps, faster is longer and quicker ones. Set back to null, he walks or runs at
// the walk's or the run's own speed again.
//
// At one speed everyone is equally fast. A legs part can ask for its own way of running (`gait` in traveller.js):
//   stride   the length of a step, 1 is the full one. Shorter steps are quicker steps, so the speed is the same.
//   knee     how high the knee carries the foot forward, 1 is the full height.
//   kick     how high the heel comes up behind, 1 is the full height.
//   thigh    the furthest the thigh may come up in front, in radians from straight down.
//   wide     the furthest from the middle of him a foot may be put down, in metres.
//   turnout  the furthest the knee may turn outwards with the foot, in radians.
//   taut     true for cloth that is one piece across both legs (see the cloth bones below).
//   room     with taut: how far a thigh can lean to the side inside the hem before the hem has to go with it, in metres.
//   backIn   how far the cloth at the back may hang in under him when he leans forward, in radians. Left out: as far as it hangs.
// A skirt takes lower knees. A narrow skirt also takes shorter steps, and keeps the knees together.

import { Matrix4, Quaternion, Vector3 } from './vendor/three.module.js';

// ---------------------------------------------------------------- the body, from the skeleton in traveller.js
const HIP = 0.66;        // height of the hip joint when standing
const HIP_X = 0.075;     // each hip joint is this far from the middle
const LEG = 0.6;         // thigh and shin, 0.3 each
const SOLE = 0.06;       // the ankle is this high above the sole
const TOE = 0.15, HEEL = 0.06;   // the sole reaches this far in front of and behind the ankle
const ANKLE_UP = 0.25;   // the most the ankle can pull the toes up towards the shin (radians)
const NEAR = 0.055;  // a foot is never nearer the middle of him than this, so the legs cannot cross (how far out it may go is `wide` in the gait)
const TOE_IN = 0.35, TOE_OUT = 0.6; // and it never points further inwards or outwards than this (radians), seen from him
const SOLE_REACH = Math.hypot(SOLE, TOE), SOLE_ANGLE = Math.atan2(SOLE, TOE);   // from the ankle to the tip of the toes

// ---------------------------------------------------------------- the run and the walk, in numbers
// The two are the same movement with different numbers. `pace` says which: 1 is the run, 0 is the walk, and
// on the way from one to the other every number is somewhere in between.
const RUN = {
  cadence: 1.7,    // whole cycles a second at stride 1, so 3.4 footfalls a second
  ground: 0.36,    // the share of a cycle that a foot is on the ground. Under half, so he is in the air between footfalls
  ahead: 0.16,     // a foot lands this far in front of the hip
  behind: 0.4,     // and leaves the ground this far behind it, with the leg stretched
  narrow: 0.25,    // at full speed the feet land this much nearer the middle than they stand
  kick: 0.17,      // how high the heel comes up behind him
  knee: 0.2,       // how high the foot is carried as the knee comes forward
  crouch: 0.03,    // he moves a little lower than he stands
  bounce: 0.02,    // and bobs up and down by this much with every footfall
  lowAt: 0.45,     // he is lowest this far through a footfall: the run sinks onto the foot, just before the middle
  shift: 0.012,    // the hips move this far over the foot he stands on
  leanBody: 0.2,   // forward lean of the trunk at full speed (radians)
  nod: 0.035,      // the trunk nods this much on each footfall
  hipTurn: 0.16, shoulderTurn: 0.1, hipTilt: 0.06,
  armSwing: 0.65, armBack: 0.25,   // the upper arm swings this far each way, around a point a little behind straight down
  elbow: 1.5, elbowPump: 0.3,      // the elbow is bent about a right angle, more when the hand comes up in front
  armIn: 0.048,                    // the upper arm is held this much in towards the body when the hand is furthest forward, and not at all when it is furthest back (radians)
  // the foot on the ground: it lands on the heel with the toes up by `strike`, is flat after `strikeEnd` of the
  // footfall, and from `roll` of the footfall on the heel comes up, to `push` as it leaves (radians, shares)
  strike: 0.22, strikeEnd: 0.18, roll: 0.5, push: 0.8,
  droop: 0.2,      // how much the toes hang down while the foot is in the air
  leanPush: 0.011, dipPush: 0.0016,   // how much he leans and sinks when he speeds up or brakes
  bankTurn: 0.011,                   // how much he leans into a turn
  accel: 14, brake: 17,              // metres a second, every second: full speed in about a fifth of a second
  turn: 16, maxTurn: 15,             // how fast he turns to face where he is going (radians a second)
  thighCut: 0,     // how much less far than the legs part allows a thigh may come up in front (more at a higher speed)
};
const WALK = {
  cadence: 1.25,   // 2.5 footfalls a second: he is small, so his steps are short and quick
  ground: 0.62,    // over half: for a moment at every step both feet are on the ground, and he is never in the air
  ahead: 0.2, behind: 0.3,
  narrow: 0.12,
  kick: 0.05, knee: 0.035,         // the foot is only just lifted clear of the floor
  crouch: 0.02, bounce: 0.016,
  lowAt: 0.1,      // the walk is lowest while both feet are down, and highest as he passes over the standing leg
  shift: 0.012,
  leanBody: 0.03, nod: 0.01,
  hipTurn: 0.1, shoulderTurn: 0.07, hipTilt: 0.03,
  armSwing: 0.38, armBack: 0.02,   // the arms hang and swing from the shoulder
  elbow: 0.22, elbowPump: 0.18,    // nearly straight, bending a little as the hand comes forward
  armIn: -0.07,                    // and held a little out from the body, so the hands swing clear of a coat or a wide skirt
  strike: 0.3, strikeEnd: 0.16, roll: 0.6, push: 0.55,
  droop: 0.04,
  leanPush: 0.005, dipPush: 0.0006,
  bankTurn: 0.005,
  accel: 5, brake: 3.5,            // he comes up to walking speed over his first step, and slows down over his last
  turn: 10, maxTurn: 8,            // he turns round in two or three steps, not on the spot in one
  thighCut: 0,
};
// top speed in metres a second: the ground a planted foot covers, over the time it is planted
RUN.speed = (RUN.cadence * (RUN.ahead + RUN.behind)) / RUN.ground;
WALK.speed = (WALK.cadence * (WALK.ahead + WALK.behind)) / WALK.ground;
export const GAIT = RUN;
export const RUN_SPEED = RUN.speed, WALK_SPEED = WALK.speed;
// the numbers for a pace between the two, written into `out`. (At 0 and 1 it is the walk and the run themselves.)
function gaitAt(pace, out) {
  if (pace >= 1) return RUN;
  if (pace <= 0) return WALK;
  for (const k in RUN) out[k] = WALK[k] + (RUN[k] - WALK[k]) * pace;
  return out;
}
const MIXED = { ...RUN }, TUNED = { ...RUN };

// He can be given any speed (runner.speed, in metres a second). Up to WALK_LIMIT he walks, above it he runs.
// Just above WALK_LIMIT the run is a jog, with shorter and calmer steps. From RUN_FROM it is the full run, and
// above that only the steps get quicker.
export const WALK_LIMIT = 2, RUN_FROM = 4, SLOWEST = 0.3, FASTEST = 6;
// From SPRINT_FROM he sprints: a run of its own, see gaitForSpeed. Below SPRINT_FROM - SPRINT_IN there is none of it.
export const SPRINT_FROM = 3.5;
const SPRINT_IN = 0.3;
const SPRINT = { air: 0.25, kick: 0.9, lean: 0.1, elbow: 1.75, pump: 0.08, armBack: 0.25, armSwing: 0.2, bounce: 0.3 };
// THE DASH (runner.dashTo): a sudden run to somewhere, DASH times as quick as his full run (10 metres a second).
// It is his run with the clock turned up, so his legs scramble, and on top of it he drops a little, leans into
// it from the hips, sweeps his arms back, and the cloth at his back streams out behind him.
export const DASH = 2.5;
const DASH_IN = 0.07, DASH_OUT = 0.18;       // seconds to get into it and out of it
const DASH_BURST = 0.25;                     // for this long after he is sent off he is in the pose whatever his speed: it is sudden
const DASH_DROP = 1.1;                       // how hard he drops as he sets off (metres a second)
const DASH_LOW = 0.02;                       // how much lower he stays (lower than this, a knee comes through the front of a full skirt)
// How much further forward he leans (radians): mostly as a whole, from the hips. (If the back and the chest bend much
// more than this, the back of a top cuts into the waist of what he wears under it.)
const DASH_HIPS = 0.16, DASH_SPINE = 0.06, DASH_CHEST = 0.06;
const DASH_ARM = 0.8, DASH_ARM_OUT = 0.28, DASH_ELBOW = 0.3;    // the arms: this far back, this far out from the body, the elbow bent this much
const DASH_FLUTTER = 0.1;                    // and they shake this much with every footfall
const DASH_STREAM = 0.3;                     // how far the cloth at his back streams out behind him
const lerp = (a, b, t) => a + (b - a) * t;
// The numbers of a gait for another speed than its own, written into `out`. Slower is shorter steps and fewer
// of them, a foot that is on the ground for more of the time, and less of everything else: less lean, less
// bounce, smaller swings of the arms. Faster is the other way round, as far as the legs reach. Beyond that
// only the steps get quicker.
function gaitForSpeed(G, speed, out, sprinting = 1) {
  if (speed === G.speed) return G;
  const w = clamp((G.ground - RUN.ground) / (WALK.ground - RUN.ground), 0, 1);      // 0 for the run, 1 for the walk
  // (above RUN_FROM the run is as it is at RUN_FROM, with quicker steps and more of each step in the air)
  const q = Math.min(speed, RUN_FROM) / G.speed, len = Math.sqrt(q), less = Math.min(q, len);
  const far = q > 1 ? 1 - Math.exp(-(len - 1) / 0.28) : 0;     // the walk: 0 at its own speed, and close to 1 where the legs reach no further
  const brisk = w * smooth((q - 1.5) / 1.5);                   // the walk, far above its own speed: a hurried walk
  for (const k in G) out[k] = G[k];
  out.speed = speed; out.kickMore = 1;
  // (a faster step is longer mostly behind him: a foot put down far in front would pull the hips down with a
  // bump. The run's steps grow with the speed. The walk's steps grow until the legs reach no further.)
  out.ahead = G.ahead * (q > 1 ? lerp(Math.sqrt(len), 1 + 0.25 * far, w) : len);
  out.behind = G.behind * (q > 1 ? lerp(len, 1 + 0.4 * far, w) : len);
  // (slow, a foot is down for more of the time. Fast, the walk has both feet down for less of it, and the run stays as it is.)
  out.ground = clamp(G.ground + (q < 1 ? 0.12 - 0.05 * w : 0.07 * w) * (1 - q), 0.3 + 0.25 * w, 0.46 + 0.24 * w);
  if (speed > RUN_FROM) out.ground = Math.max(0.28, out.ground - 0.03 * (speed - RUN_FROM) * (1 - w));
  out.cadence = (speed * out.ground) / (out.ahead + out.behind);
  // (faster, the heel comes up higher behind him but the knee no higher in front: higher, it pushes out through a skirt in a turn)
  out.kick = G.kick * len; out.knee = G.knee * Math.min(1, len);
  // (A faster walk bobs more, as its steps are longer. But quick steps must be small bobs, or he shakes. A
  // faster run does not bob more: it is flatter.)
  const bob = q > 1 ? lerp(1, Math.min(len, BOB_RATE / (out.cadence * G.bounce)), w) : less;
  // (he bobs less or more, but the top of each bob stays where it is: any higher and the leg he stands on
  // would be too short for a moment as he passes over it, and the hips would hop)
  out.bounce = G.bounce * bob; out.crouch = G.crouch - G.bounce + out.bounce; out.nod = G.nod * bob;
  // (the walk with longer steps and smaller bobs: he stays low enough to reach the foot in front all the time, with the knees bent)
  if (q > 1) out.crouch = lerp(out.crouch, Math.max(out.crouch, G.crouch + G.bounce + LOW_FOR_REACH * (out.ahead * out.ahead - G.ahead * G.ahead) - out.bounce), w);
  out.leanBody = lerp(G.leanBody * Math.min(q, len), 0.12, brisk);
  // (faster, he brakes harder into a turn, with the hips low and a thigh up in front: it may come up a little
  // less far, or the knee shows through the front of a full skirt)
  out.thighCut = 0.07 * clamp((q - 1) / 0.1, 0, 1) + 0.05 * clamp(speed - RUN_FROM, 0, 1) * (1 - w);
  const hip = q > 1 ? lerp(len, 1 + 0.5 * far, w) : len;
  out.hipTurn = G.hipTurn * hip; out.shoulderTurn = G.shoulderTurn * Math.min(1, len); out.hipTilt = G.hipTilt * hip;
  // (faster, the arms swing as they do at the gait's own speed: any more and a forearm goes into the chest)
  const arm = Math.min(1, len);
  out.armSwing = G.armSwing * arm; out.armBack = G.armBack * arm; out.elbowPump = G.elbowPump * Math.min(1, len);
  // (from a higher speed he brakes for longer, and would rock back further: far enough to put his chin in his collar)
  if (q > 1) out.leanPush = G.leanPush / len;
  // (and above RUN_FROM he rocks back less still as he brakes: with the hips tipped back, a leg in front of
  // him shows through the front of a skirt)
  if (speed > RUN_FROM) { const calm = 1 - 0.5 * clamp((speed - RUN_FROM) / 0.5, 0, 1) * (1 - w); out.leanPush *= calm; }
  // The hurried walk: the elbows bend and the arms pump, as straight arms cannot swing that quickly. And he
  // sets off, stops and turns nearly as sharply as the run does.
  if (brisk > 0) {
    out.elbow = lerp(out.elbow, 1.15, brisk); out.armSwing = lerp(out.armSwing, 0.5, brisk); out.armBack = lerp(out.armBack, 0.12, brisk);
    out.elbowPump = lerp(out.elbowPump, 0.22, brisk);
    for (const k of SHARP) out[k] = lerp(G[k], RUN[k], 0.8 * brisk);
  }
  // THE SPRINT: from SPRINT_FROM he runs in another way than below it. He is in the air for more of each stride, so
  // the strides are longer and there are fewer of them, he leans further forward, his heels come up higher behind
  // him, and his arms are bent tighter and drive further back. (Not higher knees and not a wider swing of the arms
  // in front: a knee pushes out through a skirt in a turn, and a forearm goes into the chest.)
  const sprint = (1 - w) * (sprinting > 1 ? 1 : sprinting * smooth((speed - (SPRINT_FROM - SPRINT_IN)) / SPRINT_IN));   // (sprinting 2: at any speed, see `only`)
  if (sprint > 0) {
    out.ground = Math.max(0.26, out.ground * (1 - SPRINT.air * sprint));
    out.cadence = (speed * out.ground) / (out.ahead + out.behind);
    out.kickMore = 1 + SPRINT.kick * sprint; out.kick *= out.kickMore;
    out.leanBody += SPRINT.lean * sprint;
    out.elbow = lerp(out.elbow, SPRINT.elbow, sprint); out.elbowPump = lerp(out.elbowPump, SPRINT.pump, sprint);   // (bent tight all the way round: bent any further as the hand comes up, the forearm goes into a short sleeve) out.armBack += SPRINT.armBack * sprint; out.armSwing += SPRINT.armSwing * sprint;
    // (the hips turn no further than in the run: further, and a thigh comes out through a narrow skirt)
    const bounce = out.bounce * (1 + SPRINT.bounce * sprint); out.crouch += bounce - out.bounce; out.bounce = bounce;   // (the top of each bob stays where it is)
  }
  return out;
}
const BOB_RATE = 0.03;        // the walk above its own speed: a bob times the steps a second is never more than this
const BOB_MOST = 0.05;        // and the same for everyone at every speed (the plain walk and run stay under it)
const LOW_FOR_REACH = 0.9;    // how much lower the hips must be for a foot put down further in front (metres for each square metre)
const SHARP = ['accel', 'brake', 'turn', 'maxTurn'];
// A legs part can ask for lower knees and heels (`knee` and `kick` in its gait). That is for the run. The walk
// hardly lifts the feet, so there everyone lifts them the same.
const liftShare = (share, pace) => (pace >= 1 ? share : 1 + (share - 1) * Math.max(0, pace));


const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hump = (t) => Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 1.5);   // 0 at both ends, 1 in the middle
const frac = (v) => v - Math.floor(v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;
const PLAIN = { stride: 1, knee: 1, kick: 1, wide: 0.105, turnout: 0.2, thigh: 1.22, taut: false };

// ---------------------------------------------------------------- one foot through one step
// The tilt of a foot on the ground (above 0 is toes down): it lands on the heel, rolls flat, and pushes off
// from the toes. `k` runs from 0 (it lands) to 1 (it leaves).
const stancePitch = (k, G) => (k < G.strikeEnd ? -G.strike * (1 - k / G.strikeEnd) : G.push * smooth((k - G.roll) / (1 - G.roll)));
// A foot in the air, `k` from 0 (it leaves the ground) to 1 (it lands):
// how high it is carried. First the heel comes up behind him, then the knee carries the foot forward.
const swingLift = (k, G, knee, kick) => G.kick * kick * hump(k / 0.55) + G.knee * knee * hump((k - 0.25) / 0.75);
// its tilt, from the tilt it left the ground with to the tilt it lands with
const swingPitch = (k, from, to, size, G) => from + (to - from) * smooth(k * 1.1) + G.droop * size * Math.sin(Math.PI * k) * (1 - k);

// A foot as the pose wants it, seen from the traveller: where it is on the floor (x to his left, z in front),
// which way it points (yaw), how high it is carried (lift), its tilt (pitch, and `used`: the tilt it ends up
// with), and whether it is on the ground (down).
// (most: the furthest from the middle of him its ankle may be, for clothes that hold the legs together.)
const newFoot = () => ({ x: 0, z: 0, yaw: 0, lift: 0, pitch: 0, down: true, used: 0, most: Infinity });
const STEADY_L = newFoot(), STEADY_R = newFoot();

// Where one foot is in the steady run, for its place `u` in the cycle (0 = it lands, GAIT.ground = it leaves
// the ground). z is the spot on the floor under the ankle, measured forward from the hip, and x is how far the
// foot is from the middle of him. The answer is written into `out`.
function footAt(G, pace, u, run, gait, x, out) {
  const reach = G.ahead + G.behind;
  let z, lift = 0, pitch;
  if (u < G.ground) {
    const k = u / G.ground;
    z = G.ahead - reach * k;             // on the ground the foot stays where it is, so it falls behind the hip
    pitch = stancePitch(k, G);
  } else {
    const k = (u - G.ground) / (1 - G.ground);
    const carried = (reach * (1 - G.ground)) / G.ground;   // how far he travels while this foot is in the air
    // from its old spot on the floor to its new one. It starts and ends still on the floor, so seen from the
    // hip it first trails further back and at the end is drawn back under him
    z = -G.behind + (reach + carried) * smooth(k) - carried * k;
    lift = swingLift(k, G, liftShare(gait.knee, pace), liftShare(gait.kick, pace));
    pitch = swingPitch(k, G.push, -G.strike, 1, G);
  }
  out.x = x; out.z = z * run * gait.stride; out.yaw = 0;
  out.lift = lift * run; out.pitch = pitch * run; out.down = u < G.ground;
  return out;
}

const A = new Vector3(), J = new Vector3(), D = new Vector3(), E = new Vector3(), H = new Vector3();
const THIGH_DIR = new Vector3(), SHIN_DIR = new Vector3(), Y = new Vector3(), Z = new Vector3();
const ACROSS = new Vector3(1, 0, 0), UP = new Vector3(0, 1, 0);
const M = new Matrix4(), Q = new Quaternion(), LEG_Q = new Quaternion(), SHIN_Q = new Quaternion(), FOOT_Q = new Quaternion();
const FROM_HIPS = new Quaternion(), V = new Vector3(), OWN = new Quaternion();

// The ankle of a foot `f` that is tilted by `pitch`. A foot tilted toes-down stands on its toes, and one
// tilted toes-up stands on its heel, so the ankle moves as the foot tilts.
function ankleOf(f, pitch, out) {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const along = pitch >= 0 ? TOE - (TOE * c - SOLE * s) : -HEEL + (HEEL * c + SOLE * s);
  const up = pitch >= 0 ? SOLE * c + TOE * s : SOLE * c - HEEL * s;
  let x = f.x + Math.sin(f.yaw) * along;
  // A foot that is turned out goes outwards as its heel comes up, and the whole leg leans out with it. In a narrow
  // skirt there is no room for that: the ankle stays where the foot may be, and the toes slide in a little.
  if (f.most < Infinity) x = clamp(x, -f.most, f.most);
  return out.set(x, f.lift + up, f.z + Math.cos(f.yaw) * along);
}
// One leg, from the hip joint J to the ankle of foot `f`: which way the thigh and the shin point (THIGH_DIR,
// SHIN_DIR) and the line the knee bends around (H). The knee is bent by what is left over of the leg's
// length, and points towards `kneeYaw`. Gives back how far forward the thigh points, seen from the hips.
function bendLeg(f, kneeYaw) {
  ankleOf(f, f.used, A);
  D.subVectors(A, J); const far = D.length(); D.multiplyScalar(1 / far);       // from the hip towards the ankle
  const bend = Math.acos(Math.min(1, clamp(far, 0.12, LEG) / LEG));            // half the angle of the knee
  E.set(Math.sin(kneeYaw), 0, Math.cos(kneeYaw)); E.addScaledVector(D, -E.dot(D)).normalize();   // forward, square to the leg
  H.crossVectors(E, D);
  THIGH_DIR.copy(D).multiplyScalar(Math.cos(bend)).addScaledVector(E, Math.sin(bend));
  SHIN_DIR.copy(D).multiplyScalar(Math.cos(bend)).addScaledVector(E, -Math.sin(bend));
  V.copy(THIGH_DIR).applyQuaternion(FROM_HIPS);
  KNEE.side = V.x;
  return Math.atan2(V.z, -V.y);
}
const HEM_AT = 0.27;        // how far down her thigh the hem of a narrow skirt is taken to be (the same in moves.js)
const KNEE = { side: 0 };   // how far to his left of its hip joint the knee is, seen from the hips, for a thigh 1 long (from the last bendLeg)
// A knee that is up in front of him stays on its own side of him: at least KNEE_LOW from the middle of his hips,
// and KNEE_HIGH when the thigh is far up (KNEE_UP in front of where cloth hangs, and more). Going straight, also
// when he sets off and stops, his knees are always further out than that, so this changes nothing there. In a
// sharp turn a foot is carried close to the middle with the toes in, and the knee would come up across the
// middle, under the other half of a skirt or of a coat.
const KNEE_LOW = 0.038, KNEE_HIGH = 0.06, KNEE_UP = [0.35, 0.85], KNEE_FROM = 0.1, THIGH_LEN = LEG / 2;
const kneeLeast = (up) => (KNEE_LOW + (KNEE_HIGH - KNEE_LOW) * smooth((up - KNEE_UP[0]) / (KNEE_UP[1] - KNEE_UP[0]))) * smooth(up / KNEE_FROM);
const KNEE_TURN = 1.2;      // the most a knee is turned outwards for that (radians)
// turn a bone so that it points along `down`, with its joint bending around `hinge`
function aim(q, hinge, down) {
  Y.copy(down).negate(); Z.crossVectors(hinge, Y);
  return q.setFromRotationMatrix(M.makeBasis(hinge, Y, Z));
}

// A foot on the ground that the leg cannot reach: if it is behind him the heel comes up, as far as it takes.
// If that is not enough, or the foot is in front, the hips come down. `s` is the side (1 left, -1 right).
// Gives back the height of the hips.
// In the walk (pace under 1) a foot that is in the air in front of him, just above the floor, counts too, by as
// much as it is near the floor. So the hips come down as the foot comes down, and not all at once as it lands.
function reachFoot(f, s, hips, hipX, hipY, hipZ, stretch, pace) {
  f.used = f.pitch;
  if (!f.down) {
    const near = pace < 1 ? (1 - pace) * (1 - smooth(f.lift / 0.04)) : 0;
    if (near <= 0) return hipY;
    J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion); J.x += hipX; J.y += hipY; J.z += hipZ;
    ankleOf(f, f.used, A);
    if ((J.x - f.x) * Math.sin(f.yaw) + (J.z - f.z) * Math.cos(f.yaw) > 0) return hipY;      // it is behind him
    const flat = Math.hypot(A.x - J.x, A.z - J.z);
    if (A.distanceTo(J) > stretch && flat < stretch) hipY -= near * Math.min(0.07, J.y - (A.y + Math.sqrt(stretch * stretch - flat * flat)));
    return hipY;
  }
  J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion); J.x += hipX; J.y += hipY; J.z += hipZ;
  if (ankleOf(f, f.used, A).distanceTo(J) <= stretch) return hipY;
  const back = (J.x - f.x) * Math.sin(f.yaw) + (J.z - f.z) * Math.cos(f.yaw);   // how far behind the hip it is
  if (back > 0) {
    // In the walk the hips still come down for a foot that is only just behind him, and less the further back
    // it is. So the hips do not hop up at the moment he passes over the foot he stands on.
    const share = pace < 1 ? (1 - pace) * (1 - smooth(back / 0.1)) : 0;
    if (share > 0) {
      const flat = Math.hypot(A.x - J.x, A.z - J.z);
      if (flat < stretch) { const d = share * Math.min(0.07, J.y - (A.y + Math.sqrt(stretch * stretch - flat * flat))); hipY -= d; J.y -= d; }
    }
    let lo = Math.max(0, f.used), hi = 1;
    if (ankleOf(f, hi, A).distanceTo(J) <= stretch) {
      for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; if (ankleOf(f, mid, A).distanceTo(J) > stretch) lo = mid; else hi = mid; }
    }
    f.used = hi; ankleOf(f, hi, A);
  }
  const flat = Math.hypot(A.x - J.x, A.z - J.z);
  if (A.distanceTo(J) > stretch && flat < stretch) hipY -= Math.min(0.07, J.y - (A.y + Math.sqrt(stretch * stretch - flat * flat)));
  return hipY;
}

// One leg: from its hip joint to its ankle, with the knee bent by what is left over. Turns the three bones of
// the leg, and gives back how far forward the thigh points, seen from the hips.
// (Each bone's turn is worked out on the side, in OWN, and handed to the bone in one go. The 3D library keeps
// every bone's turn in two forms, and works the second one out again each time the first is touched.)
function poseLeg(f, s, hips, legBone, shinBone, footBone, gait, thighMax, hang = null) {
  J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion).add(hips.position);
  // the knee turns a little with the foot, and hardly inwards: the knees must not cross
  // (facing: in a move he may have spun round as a whole, see moves.js. Then his knees go round with him.)
  const kneeYaw = f.facing ? f.facing + s * clamp(s * (f.yaw - f.facing) * 0.85, -0.15, gait.turnout) : s * clamp(s * f.yaw * 0.85, -0.15, gait.turnout);
  let thigh = bendLeg(f, kneeYaw);
  // A foot in the air is carried no higher than the thigh can come up (`thigh` in the gait). In the steady
  // run it never gets there. It matters in a sharp turn, where the foot can be in front of him and lifted.
  if (!f.down && thigh > thighMax && f.lift > 0) {
    let lo = 0, hi = f.lift;
    for (let i = 0; i < 8; i++) { f.lift = (lo + hi) / 2; if (bendLeg(f, kneeYaw) > thighMax) hi = f.lift; else lo = f.lift; }
    f.lift = lo; thigh = bendLeg(f, kneeYaw);
  }
  // (hang: the way cloth hangs from his hips, when the Runner poses him. A move poses its own knees.)
  if (hang !== null && thigh > hang) {
    const least = kneeLeast(thigh - hang);
    if (HIP_X + s * KNEE.side * THIGH_LEN < least) {
      let lo = 0, hi = KNEE_TURN;                         // the knee is turned outwards by as little as it takes
      for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; bendLeg(f, kneeYaw + s * mid); if (HIP_X + s * KNEE.side * THIGH_LEN < least) lo = mid; else hi = mid; }
      thigh = bendLeg(f, kneeYaw + s * hi);
    }
  }
  aim(LEG_Q, H, THIGH_DIR); aim(SHIN_Q, H, SHIN_DIR);
  // The ankle only bends so far. A foot in the air hangs from the shin with the toes down, it is not held
  // level. But the toes never dip into the floor.
  const shinBack = Math.atan2(-(SHIN_DIR.x * Math.sin(f.yaw) + SHIN_DIR.z * Math.cos(f.yaw)), -SHIN_DIR.y);
  const floor = Math.asin(Math.min(1, A.y / SOLE_REACH)) - SOLE_ANGLE;
  const pitch = Math.max(f.used, Math.min(shinBack - ANKLE_UP, floor));
  FOOT_Q.setFromAxisAngle(UP, f.yaw).multiply(Q.setFromAxisAngle(ACROSS, pitch));
  legBone.quaternion.copy(OWN.copy(FROM_HIPS).multiply(LEG_Q));
  shinBone.quaternion.copy(OWN.copy(LEG_Q).invert().multiply(SHIN_Q));
  footBone.quaternion.copy(OWN.copy(SHIN_Q).invert().multiply(FOOT_Q));
  return thigh;
}

const ARM_CLEAR = 0.2;   // how much his arms go out from his body while they come up or go down (radians, at the very start: half way up it is a quarter of this)
const FLAP_CLEAR = 0.12; // and how much more for a thigh on the same side that is up in front of him, for each radian it is up
// One arm: it swings with the opposite leg, the elbow bent, the hand coming in towards the middle in front.
// `forward` is 1 when this arm is furthest forward and -1 when it is furthest back.
// `flap`: how far the thigh on this side has lifted the cloth in front of it (radians).
function poseArm(G, s, upper, fore, hand, arms, forward, dash, flap) {
  if (fore.rotation.order !== 'YXZ') fore.rotation.order = 'YXZ';
  // An arm that is held in (the run) comes in as it comes forward: on its way back it has to pass his hip, and
  // the cuff of a sleeve is wide. And as the arms come up when he sets off, and go down when he stops, they go
  // a little out from his body: a hand has to get past the front of a coat that his thigh lifts. The higher
  // the thigh, the further out: in a turn the first step is a high one, and it brings the coat up to his hand.
  const inward = G.armIn > 0 ? G.armIn * (0.5 + 0.5 * forward) - ARM_CLEAR * (1 - arms) : G.armIn;
  const clear = G.armIn > 0 && arms < 1 ? FLAP_CLEAR * flap * (1 - arms) : 0;
  if (dash > 0) {
    // the dash: from the swing of the run to flung out behind him
    const back = DASH_ARM + DASH_FLUTTER * forward;
    upper.rotation.set(lerp(-arms * (G.armSwing * forward - G.armBack), back, dash), 0, lerp(-s * (arms * inward - clear), s * DASH_ARM_OUT, dash));
    fore.rotation.set(lerp(-arms * (G.elbow + G.elbowPump * forward), -DASH_ELBOW, dash), -s * arms * 0.12 * (1 - dash), 0);
    hand.rotation.set(-arms * 0.2 * (1 - dash), 0, 0);
    return;
  }
  upper.rotation.set(-arms * (G.armSwing * forward - G.armBack), 0, -s * (arms * inward - clear));
  fore.rotation.set(-arms * (G.elbow + G.elbowPump * forward), -s * arms * 0.12, 0);
  hand.rotation.set(-arms * 0.2, 0, 0);
}

// Pose the traveller.
//   step, run: see the top of this file.
//   pace: 1 for the run, 0 for the walk (or in between).
//   speed: the speed the gait is for, in metres a second. Left out, it is the walk's or the run's own speed.
//   sink: how much of the gait's sinking and bobbing he does (0 to 1). Left out, it is the same as `run`.
//   arms: how much the arms swing (0 to 1).
//   lean: he leans forward (+) or back (-) as he speeds up or brakes, in radians.   dip: how far he sinks, in metres.
//   bank: he leans into a turn, in radians (above 0 leans to his right).
//   feet: { L, R }, where each foot is, when the Runner below is placing them. Each is { x, z, yaw, lift, pitch, down }
//         in the traveller's own space. Left out, the feet are those of the steady run. (The pose writes back into
//         them: `used`, the tilt the foot ended up with, and a lower `lift` where the thigh could not come up that far.)
//   dash: how much of the dash pose he is in (0 to 1), on top of the run.
export function poseTraveller(t, { step = 0, run = 0, arms = run, lean = 0, dip = 0, bank = 0, feet = null, pace = 1, speed = null, sink = run, dash = 0 } = {}) {
  const base = gaitAt(pace, MIXED);
  pose(t, speed === null ? base : gaitForSpeed(base, speed, TUNED), pace, step, run, sink, arms, lean, dip, bank, feet, dash);
}
// The same, without the bag of options: the Runner calls this every frame, and makes nothing new to do it.
// (G: the numbers of the pace he moves at.)
function pose(t, G, pace, step, run, sink, arms, lean, dip, bank, feet, dash = 0) {
  const B = t.bones, gait = t.gait || PLAIN;
  const uL = frac(step), uR = frac(step + 0.5);
  const low = G.ground * G.lowAt;                                // where in a footfall he is lowest
  const bob = Math.cos(2 * TAU * (uL - low));

  // the pelvis: turns with the leading leg, tips towards the leg in the air, leans forward
  const turn = Math.cos(TAU * (uL + 0.05));                      // +1: left leg forward
  const side = Math.cos(TAU * (uL - G.ground / 2));              // +1: standing on the left leg
  const hips = B.hips;
  const tilt = lean * 0.3;                                       // leaning as a whole: the hips go out over the feet, the feet stay
  let hipsPitch = run * G.leanBody * 0.35 + lean * 0.25 + tilt;
  if (dash > 0) hipsPitch += dash * DASH_HIPS;
  const hipsYaw = -run * G.hipTurn * gait.stride * turn;
  const held = gait.taut && pace < 1 ? 1 - 0.6 * (1 - pace) : 1;   // in the walk a narrow skirt holds the hips still, or a knee would push out through its side
  const sway = run * G.hipTilt * side * held;
  hips.rotation.set(hipsPitch, hipsYaw, sway + bank);
  const hipX = run * G.shift * side * held - HIP * Math.sin(bank), hipZ = HIP * Math.sin(tilt);
  let hipY = HIP - sink * (G.crouch + G.bounce * bob) - dip;
  // Very quick steps (a high speed, or the short steps of a narrow skirt) must be small bobs, or he shakes.
  // The lowest point of each bob stays where it is, so the legs still reach the floor.
  const most = (BOB_MOST * gait.stride) / G.cadence;
  if (most < G.bounce) hipY = HIP - sink * (G.crouch + G.bounce - most + most * bob) - dip;
  if (dash > 0) hipY -= dash * DASH_LOW;

  const width = HIP_X * (1 - G.narrow * run);
  const fL = feet ? feet.L : footAt(G, pace, uL, run, gait, width, STEADY_L);
  const fR = feet ? feet.R : footAt(G, pace, uR, run, gait, -width, STEADY_R);
  // Standing, the legs are straight. Running, a knee is never quite straight: a straight knee snaps.
  const stretch = LEG * (1 - 0.015 * clamp(run * 4, 0, 1));
  hipY = reachFoot(fL, 1, hips, hipX, hipY, hipZ, stretch, pace);
  hipY = reachFoot(fR, -1, hips, hipX, hipY, hipZ, stretch, pace);
  hips.position.set(hipX, hipY, hipZ);

  // the trunk: leans into the run, the shoulders turn against the hips, and it nods a little on each footfall
  const twist = run * (G.hipTurn * gait.stride + G.shoulderTurn * arms) * turn;
  let spinePitch = run * G.leanBody * 0.4 + lean * 0.45 + run * G.nod * bob;
  let chestPitch = run * G.leanBody * 0.25 + lean * 0.3;
  if (dash > 0) { spinePitch += dash * DASH_SPINE; chestPitch += dash * DASH_CHEST; }
  B.spine.rotation.set(spinePitch, twist * 0.5, -sway * 0.7);
  B.chest.rotation.set(chestPitch, twist * 0.5, -sway * 0.5);
  // the head stays nearly level and keeps facing where he is going, so the face can be read
  B.head.rotation.set(-(hipsPitch + spinePitch + chestPitch) * 0.8, -(hipsYaw + twist) * 0.85, sway * 0.2 - bank * 0.6);

  // the legs
  FROM_HIPS.copy(hips.quaternion).invert();
  V.set(0, -1, 0).applyQuaternion(FROM_HIPS); const hang = Math.atan2(V.z, -V.y);   // the way cloth hangs from his hips: straight down
  const thighMax = gait.thigh - G.thighCut;
  const thighL = poseLeg(fL, 1, hips, B.legL, B.shinL, B.footL, gait, thighMax, hang), leanL = KNEE.side * HEM_AT;
  const thighR = poseLeg(fR, -1, hips, B.legR, B.shinR, B.footR, gait, thighMax, hang), leanR = KNEE.side * HEM_AT;
  // Cloth that hangs over the legs (a skirt, the skirt of a coat): a leg pushes the cloth in front of it forward
  // and the cloth behind it back, and never pulls cloth along. Otherwise the cloth hangs straight down. (All
  // seen from the hips, because the cloth is sewn to the hips.) A narrow skirt is one piece across both legs,
  // so its front goes with the leg that is furthest forward and its back with the leg that is furthest back.
  const withL = gait.taut ? thighR : hang, withR = gait.taut ? thighL : hang;   // what the cloth on each side also goes with
  // (Every bone is set whole, also the turns that stay 0: something else may have moved it, see moves.js.)
  const frontL = Math.max(hang, thighL, withL), frontR = Math.max(hang, thighR, withR);
  B.clothFL.rotation.set(-frontL, 0, 0);
  B.clothFR.rotation.set(-frontR, 0, 0);
  // When he leans forward, the cloth at his back hangs in under him. A wide skirt lets it do that only a little
  // (`backIn` in its gait): a heel that kicks up behind her is right under its hem, and so is a coat worn over it.
  const backIn = gait.backIn === undefined ? Infinity : gait.backIn;
  const backL = Math.min(hang, thighL, withL, backIn), backR = Math.min(hang, thighR, withR, backIn);
  if (dash > 0) {                                                // in the dash the cloth at his back streams out behind him
    B.clothBL.rotation.set(-backL + dash * DASH_STREAM, 0, 0);
    B.clothBR.rotation.set(-backR + dash * DASH_STREAM, 0, 0);
  } else {
    B.clothBL.rotation.set(-backL, 0, 0);
    B.clothBR.rotation.set(-backR, 0, 0);
  }

  // A narrow skirt is also a loop around both thighs at its hem. Going straight her thighs never lean further to
  // a side than the skirt has room for (`room` in its gait). In a sharp turn they do, both the same way, when her
  // hips go out over one foot. Then the hem goes to that side with them. (Only the hem is sewn to these four
  // bones, so moving them sideways moves the hem, and the skirt stays where it is on her hips.)
  if (gait.taut) {
    const room = gait.room || 0, lo = leanL - room, hi = leanR + room;   // the hem has to be this far to her left at least, and at most
    const side = lo > hi ? (lo + hi) / 2 : clamp(0, lo, hi);
    B.clothFL.position.x = B.clothBL.position.x = HIP_X + side; B.clothFR.position.x = B.clothBR.position.x = side - HIP_X;
  }

  // the arms
  const beat = Math.cos(TAU * (uL + 0.03));                      // +1: the right arm is forward
  poseArm(G, 1, B.armL, B.foreL, B.handL, arms, beat * -1, dash, frontL - hang);
  poseArm(G, -1, B.armR, B.foreR, B.handR, arms, beat * 1, dash, frontR - hang);
}

// For moves.js: the legs under hips that are already turned. The hips are put at (x, y, z), or lower when a
// foot on the ground cannot be reached from there, and each knee is bent by what it takes to reach its foot.
// fL and fR are feet as above ({ x, z, yaw, lift, pitch, down }, in the traveller's own space). Gives back how
// far forward each thigh points, seen from the hips (the answer is only good until the next call).
// near: the nearest a hip joint may come to the ankle of a foot on the ground (0: as near as the pose asks).
const THIGHS = { L: 0, R: 0 };
export function standOn(t, fL, fR, x, y, z, near = 0) {
  const B = t.bones, hips = B.hips, gait = t.gait || PLAIN;
  y = reachFoot(fL, 1, hips, x, y, z, LEG, 1);
  y = reachFoot(fR, -1, hips, x, y, z, LEG, 1);
  if (near > 0) y = Math.max(y, clearOf(fL, 1, hips, x, y, z, near), clearOf(fR, -1, hips, x, y, z, near));
  hips.position.set(x, y, z);
  FROM_HIPS.copy(hips.quaternion).invert();
  THIGHS.L = poseLeg(fL, 1, hips, B.legL, B.shinL, B.footL, gait, gait.thigh);
  THIGHS.R = poseLeg(fR, -1, hips, B.legR, B.shinR, B.footR, gait, gait.thigh);
  return THIGHS;
}
// How high the hips have to be for a hip joint to be no nearer than `near` to the ankle of its foot on the ground:
// clothes that do not let the knee bend all the way keep the hips up.
function clearOf(f, s, hips, x, y, z, near) {
  if (!f.down) return y;
  J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion); J.x += x; J.y += y; J.z += z;
  ankleOf(f, f.used, A);
  const flat = Math.hypot(A.x - J.x, A.z - J.z);
  return flat >= near ? y : y + A.y + Math.sqrt(near * near - flat * flat) - J.y;
}
export const STANDING = { hip: HIP, hipX: HIP_X, leg: LEG, near: NEAR, plain: PLAIN };

// ---------------------------------------------------------------- one traveller moving about on flat ground
//   const r = new Runner(traveller);   r.goTo(x, z);   every frame: r.update(secondsSinceLastFrame);
//
// While he runs, nothing new is made from one frame to the next: the answers of the small sums below are
// written into these few objects, which are used again and again. (So an answer is only good until the next
// sum of the same kind. Where two are needed at once, each gets its own.)
const HOME = { x: 0, z: 0 };
const PLACE = { side: 0, ahead: 0, turn: 0 }, PLACE_2 = { side: 0, ahead: 0, turn: 0 };
// how far a foot is from where it belongs, as one number
const astray = (p) => Math.hypot(p.side, p.ahead) + Math.abs(p.turn) * 0.2;
// where a foot is in its cycle: 0 as it lands, GAIT.ground when it may be lifted, 1 as it lands again
const phaseOf = (f, G) => (f.air ? G.ground + (1 - G.ground) * f.k : G.ground - clamp(f.wait, 0, G.ground));
// one step of a damped spring: how fast the value is changing after `dt` seconds
const springRate = (value, rate, goal, stiff, damp, dt) => rate + (stiff * stiff * (goal - value) - 2 * damp * stiff * rate) * dt;

export class Runner {
  constructor(traveller, { x = 0, z = 0, facing = 0 } = {}) {
    this.t = traveller;
    this.gait = traveller.gait || PLAIN;
    this.walking = false;                             // set this to true and he walks, to false and he runs. At any moment.
    this.pace = 1;                                    // where he is between the walk (0) and the run (1): it follows `walking`
    this.mixed = { ...RUN };                          // the numbers of a pace in between, while he changes
    // Set this to a speed in metres a second and he moves at that speed: walking up to WALK_LIMIT, running
    // above it (`walking` is then not looked at). Left at null, he walks or runs at the walk's or the run's own speed.
    this.speed = null;
    // For a page that compares them: 'walk', 'run' or 'sprint' makes him move in that way at any speed he is given,
    // also where the game would pick another. Set it before he is sent anywhere. Left at null, the speed picks.
    this.only = null;
    this.spedFor = null; this.top = 0; this.tuned = { ...RUN };
    this.dashed = 0; this.dashedFor = 0;
    this.tune();
    this.x = x; this.z = z; this.facing = facing;
    this.vx = 0; this.vz = 0;
    this.target = null;
    this.step = 0; this.run = 0; this.arms = 0; this.sink = 0;
    this.lean = 0; this.leanSpeed = 0; this.dip = 0; this.dipSpeed = 0; this.bank = 0;
    this.lead = 1;
    this.dashing = false;                             // is he dashing (see dashTo)? Only to be read.
    this.dashed = 0; this.burst = 0;                  // how far into the dash he is (0 to 1), and how fresh it is
    this.still = true;                                // standing exactly as built
    // a foot: where it is on the floor and which way it points, whether it is in the air (and how far through its
    // step, k), how long it has been down (since) and how long until it may be lifted again (wait), in cycles
    // (from: where it was and how it was turned when it was last lifted)
    const foot = (s) => { const h = this.homeOf(s); return { s, x: h.x, z: h.z, yaw: facing, air: false, quick: false, k: 0, since: 9, wait: 0, lift: 0, pitch: 0, used: 0, from: { x: 0, z: 0, yaw: 0, pitch: 0 } }; };
    this.feet = { L: foot(1), R: foot(-1) };
    this.seen = { L: newFoot(), R: newFoot() };       // the two feet as seen from him, for the pose (see place)
    this.place();
  }

  // Run to this point on the ground. Can be called at any moment, also in the middle of a run.
  goTo(x, z) { this.target = { x, z }; this.dashing = false; }
  // Dash to this point: a sudden run, DASH times as quick as his full run whatever speed he was given, leaning
  // into it with his arms swept back. There is no wind-up: he is off at once (if he faces the other way he
  // first spins round, in under a tenth of a second). It lasts until he is there, or until he is sent
  // somewhere else (goTo) or stopped. Made for short stretches: a door that was tapped.
  dashTo(x, z) {
    this.target = { x, z }; this.dashing = true; this.burst = 1;
    const drop = DASH_DROP * (1 - smooth(this.run));   // he drops as he sets off from standing. Already running, he is down there
    if (this.dipSpeed < drop) this.dipSpeed = drop;
  }
  // Stop where he is (he takes the room he needs to slow down).
  stop() { this.target = null; this.dashing = false; }
  get moving() { return this.target !== null || Math.hypot(this.vx, this.vz) > 0.001; }
  // The speed he goes by. A dash is always his full run with the clock turned up, whatever speed he was given,
  // so it is the same dash every time: DASH * RUN_FROM metres a second.
  pacing() { return this.dashing || this.dashed > 0 ? RUN_FROM : this.speed; }
  // the pace he should be at: the walk (0) or the run (1)
  paceWanted() { if (this.only) return this.only === 'walk' ? 0 : 1; const given = this.pacing(); return given === null ? (this.walking ? 0 : 1) : given <= WALK_LIMIT ? 0 : 1; }
  // take the numbers of the pace and the speed he is at: G, and how much of a part's lower knees and heels applies
  tune() {
    const base = gaitAt(this.pace, this.mixed);
    if (this.pacing() === null) this.top = base.speed;
    this.G = gaitForSpeed(base, this.top, this.tuned, this.only === 'run' ? 0 : this.only === 'sprint' ? 2 : 1 - this.dashed);   // (the dash is as it was made: none of the sprint in it)
    this.kneeUp = liftShare(this.gait.knee, this.pace); this.kickUp = liftShare(this.gait.kick, this.pace);
    // (a part that asks for lower heels, such as a skirt, and a long coat get none of the sprint's higher heels: they go into the hem at the back)
    if ((this.gait.kick < 1 || this.gait.tail) && this.G.kickMore > 1) this.kickUp /= this.G.kickMore;
  }

  // Call this every frame with the seconds since the last frame. A long frame is worked through in short
  // pieces, so he moves the same on a phone that draws slowly, and after a long pause he carries on from where
  // he was instead of jumping.
  // While he stands still and has not been sent anywhere, there is nothing to work out and nothing to place:
  // a crowd of standing travellers costs next to nothing. Only the clocks of his two feet run on (how long
  // each has been down), so that setting off again is the same however long he stood.
  // (To move him by hand, set x, z and facing and call place().)
  update(dt) {
    dt = clamp(dt, 0, 0.25);
    if (!(dt > 0)) return;
    if (this.dashing || this.dashed > 0) {
      // the dash: he gets into it and out of it by the clock on the wall, and his own clock runs faster
      this.dashed = this.dashing ? Math.min(1, this.dashed + dt / DASH_IN) : Math.max(0, this.dashed - dt / DASH_OUT);
      this.burst = Math.max(0, this.burst - dt / DASH_BURST);
      dt *= 1 + (DASH - 1) * this.dashed;
    }
    const pieces = Math.ceil(dt / 0.034), piece = dt / pieces;
    if (this.still && this.target === null) {
      const given = this.pacing();
      if (this.pace !== this.paceWanted() || this.spedFor !== given) {
        this.pace = this.paceWanted(); this.spedFor = given;
        if (given !== null) this.top = clamp(given, SLOWEST, FASTEST);
        this.tune();
      }
      // (shorter steps are quicker steps, so the clocks go by the part's stride too)
      const L = this.feet.L, R = this.feet.R, tick = (this.G.cadence / this.gait.stride) * 1.5 * piece;
      for (let i = 0; i < pieces; i++) { L.since += tick; L.wait -= tick; R.since += tick; R.wait -= tick; }
      return;
    }
    for (let i = 0; i < pieces; i++) this.advance(piece);
    this.place();
  }
  advance(dt) {
    const L = this.feet.L, R = this.feet.R;
    // changing between the walk and the run takes about a third of a second
    const pace = this.paceWanted(), given = this.pacing();
    let retune = this.spedFor !== given || this.dashedFor !== this.dashed;
    this.spedFor = given; this.dashedFor = this.dashed;
    if (this.pace !== pace) {
      if (this.still) this.pace = pace;               // he was standing: there is nothing to change over from
      else { this.pace += (pace - this.pace) * (1 - Math.exp(-dt * 9)); if (Math.abs(pace - this.pace) < 0.02) this.pace = pace; }
      retune = true;
    }
    // a new speed comes in over about a quarter of a second too
    if (given !== null) {
      const to = clamp(given, SLOWEST, FASTEST);
      if (this.top !== to) {
        if (this.still) this.top = to;
        else { this.top += (to - this.top) * (1 - Math.exp(-dt * 8)); if (Math.abs(to - this.top) < 0.01) this.top = to; }
        retune = true;
      }
    }
    if (retune) this.tune();
    const G = this.G, top = G.speed;
    const before = Math.hypot(this.vx, this.vz);
    let dirX = 0, dirZ = 0, want = 0, wantFacing = this.facing;
    if (this.target) {
      const dx = this.target.x - this.x, dz = this.target.z - this.z, dist = Math.hypot(dx, dz);
      if (dist < 0.02 && before < 0.35) { this.x = this.target.x; this.z = this.target.z; this.vx = this.vz = 0; this.target = null; this.dashing = false; }
      else if (dist > 1e-6) {
        dirX = dx / dist; dirZ = dz / dist;
        if (dist > 0.05) wantFacing = Math.atan2(dx, dz);
        want = Math.min(top, Math.sqrt(2 * G.brake * 0.8 * dist));   // slow down in time to stop on the spot
      }
    }
    // turn to face the way he is going
    const off = wrap(wantFacing - this.facing);
    const turned = clamp(off * (1 - Math.exp(-dt * G.turn)), -G.maxTurn * dt, G.maxTurn * dt);
    this.facing = wrap(this.facing + turned);
    const turnRate = turned / dt;
    // he only picks up speed once he is more or less facing the right way
    want *= clamp((Math.cos(off) + 0.2) / 0.9, 0, 1);
    let ax = dirX * want - this.vx, az = dirZ * want - this.vz;
    // The walk slows down gently to arrive. But sent somewhere that is not the way he is going, he stops short
    // first, as the run always does: he must not drift one way while he faces another.
    const offCourse = this.target !== null && this.vx * dirX + this.vz * dirZ < 0.7 * before;
    const need = Math.hypot(ax, az), most = (want > before ? G.accel : offCourse ? Math.max(G.brake, RUN.brake) : G.brake) * dt;
    if (need > most) { ax *= most / need; az *= most / need; }
    this.vx += ax; this.vz += az;
    let speed = Math.hypot(this.vx, this.vz);
    if (!this.target && speed < 0.02) { this.vx = this.vz = 0; speed = 0; }
    this.x += this.vx * dt; this.z += this.vz * dt;

    // how much of the run he is doing follows his speed. Turning on the spot takes a few small steps.
    // (slowing down to a lower speed he is for a moment faster than its top speed: that is still the whole of it)
    const share = this.pace < 1 || speed > top * 1.001 ? Math.min(1, speed / top) : speed / top;
    const goal = Math.max(share, speed < 0.5 ? 0.28 * clamp(Math.abs(turnRate) / 8, 0, 1) : 0);
    const starting = this.run < 0.02 && goal >= 0.02;
    // setting off: a foot already in the air goes first, or the foot on the side he turns to, or the other foot from last time
    if (starting) this.lead = L.air ? 1 : R.air ? -1 : off > 0.2 ? 1 : off < -0.2 ? -1 : -this.lead;
    this.run += (goal - this.run) * (1 - Math.exp(-dt * 40));
    if (this.run < 0.002 && goal === 0) this.run = 0;
    // How much he sinks and bobs. In the run that is all of it at once: he drops into the run. In the walk it
    // comes in over the first two steps, as his feet come apart, so he does not duck as he sets off.
    if (this.pace >= 1 || this.run <= this.sink) this.sink = this.run;
    else this.sink += (this.run - this.sink) * (1 - Math.exp(-dt * (5 + 35 * this.pace)));
    // shorter steps are quicker steps: the speed is the same. And slow, he steps a little quicker: the first and last steps are short ones
    const clock = (G.cadence / this.gait.stride) * (1 + 0.5 * (1 - this.run));
    this.stepFeet(dt, clock, starting, speed);
    this.arms += (this.run - this.arms) * (1 - Math.exp(-dt * (this.run > this.arms ? 30 : 10)));   // the arms settle last

    // the body answers to speeding up and slowing down: it leans in when he sets off, rocks back and sinks a
    // little when he brakes, and settles. Two small springs.
    const push = (speed - before) / dt;
    this.leanSpeed = springRate(this.lean, this.leanSpeed, clamp(push * G.leanPush, -0.2, 0.2), 17, 0.5, dt);
    this.lean += this.leanSpeed * dt;
    this.dipSpeed = springRate(this.dip, this.dipSpeed, clamp(-push * G.dipPush, 0, 0.03), 20, 0.55, dt);
    this.dip = Math.max(this.dip + this.dipSpeed * dt, -0.004);
    this.bank += (clamp(-G.bankTurn * turnRate * (speed / top), -0.2, 0.2) - this.bank) * (1 - Math.exp(-dt * 18));   // lean into a turn

    // has everything come to rest? Then he stands exactly as built.
    const calm = Math.abs(this.lean) + Math.abs(this.leanSpeed) * 0.05 + Math.abs(this.dip) + Math.abs(this.bank) + this.arms < 0.002;
    this.still = !this.moving && this.run === 0 && this.atHome(L) && this.atHome(R) && calm && this.dashed === 0;
    if (this.still) {
      this.lean = this.leanSpeed = this.dip = this.dipSpeed = this.bank = this.arms = 0;
      this.bringHome(L); this.bringHome(R);
    }
  }

  // where a foot belongs: under its hip, or `ahead` metres in front of there
  homeOf(s, ahead = 0) {
    const c = Math.cos(this.facing), n = Math.sin(this.facing), side = s * HIP_X * (1 - this.G.narrow * this.run);
    HOME.x = this.x + side * c + ahead * n; HOME.z = this.z - side * n + ahead * c;
    return HOME;
  }
  // where a foot is, seen from where it belongs: to his left (side), in front (ahead), and turned (turn)
  placeOf(f, out = PLACE) {
    const h = this.homeOf(f.s), dx = f.x - h.x, dz = f.z - h.z, c = Math.cos(this.facing), n = Math.sin(this.facing);
    out.side = dx * c - dz * n; out.ahead = dx * n + dz * c; out.turn = wrap(f.yaw - this.facing);
    return out;
  }
  // is this foot on the ground, exactly where it belongs?
  atHome(f) { const p = this.placeOf(f); return !f.air && Math.hypot(p.side, p.ahead) < 0.0005 && Math.abs(p.turn) < 0.002; }
  // put it exactly where it belongs
  bringHome(f) { const h = this.homeOf(f.s); f.x = h.x; f.z = h.z; f.yaw = this.facing; f.lift = f.pitch = 0; }

  // The feet. Each is either on its spot on the floor or in the air on its way to the next spot.
  // Running, a foot stays down for its share of the cycle and is then lifted, and the two feet keep half a cycle
  // apart. Under a trot one foot is always on the ground. Standing, a foot that is not where it belongs is
  // brought in with a quick small step.
  stepFeet(dt, clock, starting, speed) {
    const G = this.G, L = this.feet.L, R = this.feet.R, moving = this.run > 0.02;
    const width = HIP_X * (1 - G.narrow * this.run);             // how far from the middle the feet belong
    if (starting) {
      const a = this.lead > 0 ? L : R, b = a === L ? R : L;
      if (!a.air) this.lift(a);
      a.quick = false;
      if (!b.air) b.wait = G.ground;                             // the other foot pushes off first
    }
    this.stepFoot(L, R, dt, clock, speed, moving, width);
    this.stepFoot(R, L, dt, clock, speed, moving, width);
    // the beat that the hips, the trunk and the arms move to stays with the left foot
    if (moving || L.air || R.air) {
      this.step += clock * dt;
      this.step += (frac(phaseOf(L, G) - this.step + 0.5) - 0.5) * (1 - Math.exp(-dt * 12));
    }
  }
  // one foot `f`, with the `other` foot to go by
  stepFoot(f, other, dt, clock, speed, moving, width) {
    const G = this.G;
    if (!f.air) {
      f.since += clock * dt; f.wait -= clock * dt;
      const p = this.placeOf(f);
      const lo = NEAR - width, hi = this.gait.wide - width, outward = f.s * p.side;
      const toeOut = f.s * p.turn;
      const out = p.ahead < -0.46 || p.ahead > 0.3 || outward < lo || outward > hi || toeOut < -TOE_IN || toeOut > TOE_OUT;   // further than the leg should reach
      const wrong = Math.hypot(p.side, p.ahead) > 0.02 || Math.abs(p.turn) > 0.1;                        // not where it belongs
      const may = !other.air || (G.ground < 0.5 && speed > 0.6 && other.k > 0.6);   // both feet are only in the air when he is running, and never for long
      if (moving && (f.wait <= 0 || out) && may) this.lift(f);
      else if (!moving && wrong && !other.air && astray(p) >= astray(this.placeOf(other, PLACE_2))) { this.lift(f); f.quick = true; }
      else if (out) {
        // it cannot be lifted yet: it turns and shuffles on the spot to stay within reach
        const h = this.homeOf(f.s), c = Math.cos(this.facing), n = Math.sin(this.facing);
        const side = f.s * clamp(outward, lo, hi), ahead = clamp(p.ahead, -0.46, 0.3);
        f.x = h.x + side * c + ahead * n; f.z = h.z - side * n + ahead * c; f.yaw = this.facing + f.s * clamp(toeOut, -TOE_IN, TOE_OUT);
      } else if (!moving && !wrong) {
        // nearly there (under 2 cm): ease it into place
        const h = this.homeOf(f.s), a = 1 - Math.exp(-dt * 25);
        f.x += (h.x - f.x) * a; f.z += (h.z - f.z) * a; f.yaw = wrap(f.yaw + wrap(this.facing - f.yaw) * a);
      }
    }
    if (f.air) {
      // a running step takes the rest of the cycle. It hurries or dawdles a little to stay half a cycle from the other foot
      const lead = frac(phaseOf(f, G) - phaseOf(other, G));
      this.swing(f, dt, f.quick ? 5 : (clock / (1 - G.ground)) * clamp(1 + 1.2 * (0.5 - lead), 0.75, 1.35), speed);
    } else { f.lift = 0; f.pitch = stancePitch(Math.min(1, f.since / G.ground), G) * this.run; }
  }
  lift(f) { const o = f.from; o.x = f.x; o.z = f.z; o.yaw = f.yaw; o.pitch = f.used; f.air = true; f.quick = false; f.k = 0; }
  swing(f, dt, rate, speed) {
    const G = this.G;
    f.k = Math.min(1, f.k + rate * dt);
    // where it will land: a stride in front of where he will be by then. He does not travel past where he is going.
    const left = (1 - f.k) / rate;
    let ax = this.vx * left, az = this.vz * left;
    const go = Math.hypot(ax, az);
    const room = this.target ? Math.hypot(this.target.x - this.x, this.target.z - this.z) : (speed * speed) / (2 * G.brake);
    if (go > room) { ax *= room / go; az *= room / go; }
    const h = this.homeOf(f.s, G.ahead * this.run * this.gait.stride);
    const tx = h.x + ax, tz = h.z + az, e = smooth(f.k);
    f.x = f.from.x + (tx - f.from.x) * e; f.z = f.from.z + (tz - f.from.z) * e;
    f.yaw = wrap(f.from.yaw + wrap(this.facing - f.from.yaw) * e);
    const size = Math.max(this.run, clamp(Math.hypot(tx - f.from.x, tz - f.from.z) * 0.7, 0.05, 0.3));   // a small step is a low step
    f.lift = size * swingLift(f.k, G, this.kneeUp, this.kickUp);
    // the small step that brings a foot in: the walk hardly lifts its feet, but this one is lifted clear of the floor
    if (f.quick && this.pace < 1) f.lift = Math.max(f.lift, (1 - this.pace) * 0.025 * hump(f.k));
    f.pitch = swingPitch(f.k, f.from.pitch, -G.strike * this.run, this.run, G);
    if (f.k >= 1) { f.air = false; f.quick = false; f.since = 0; f.wait = G.ground; f.lift = 0; f.x = tx; f.z = tz; f.yaw = this.facing; }
  }

  // put the model where the numbers say
  place() {
    const g = this.t.group;
    g.position.set(this.x, 0, this.z);
    g.rotation.set(0, this.facing, 0);
    const L = this.feet.L, R = this.feet.R;
    let feet = null;
    if (!this.still) {
      const c = Math.cos(this.facing), n = Math.sin(this.facing);
      feet = this.seen;
      this.see(L, feet.L, c, n); this.see(R, feet.R, c, n);
    }
    // (the dash pose goes with his speed, so he comes up out of it as he slows down to arrive. But just after he is sent off it is all there at once.)
    const dash = this.dashed > 0 ? this.dashed * Math.max(smooth(this.run), this.burst) : 0;
    pose(this.t, this.G, this.pace, this.step, this.run, this.sink, this.arms, this.lean, Math.max(0, this.dip), this.bank, feet, dash);
    L.used = feet ? feet.L.used : 0; R.used = feet ? feet.R.used : 0;
  }
  // A foot as seen from him (c and n: the cosine and sine of the way he faces). It is kept on its own side on
  // the way, so a leg never swings through the other leg.
  see(f, out, c, n) {
    const dx = f.x - this.x, dz = f.z - this.z;
    out.x = f.s * clamp(f.s * (dx * c - dz * n), NEAR, this.gait.wide);
    out.z = dx * n + dz * c;
    out.yaw = f.s * clamp(f.s * wrap(f.yaw - this.facing), -TOE_IN, TOE_OUT);
    out.lift = f.lift; out.pitch = f.pitch; out.down = !f.air;
    out.most = this.gait.taut ? this.gait.wide : Infinity;
  }
}
