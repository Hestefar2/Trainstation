// How the Traveller moves on flat ground: he stands still, runs to a point in any direction, and stops there.
// Made for "tap where you want to go" movement.
//
// Nothing here is a recorded animation. The pose is worked out fresh every frame, so he can set off from
// standing, be sent somewhere else in the middle of a step, or stop in the middle of a step.
//
// The feet come first.
//   A foot on the ground stays on its spot on the floor until it is lifted. It does not slide.
//   A foot in the air is carried in an arc to the spot where it will land: a stride in front of where he will be.
//   Then each knee is bent by exactly as much as it takes to reach its foot.
// When he slows down the strides get shorter, and when he stops, the last foot is brought in beside the other.
// Standing still, he is exactly as the model was built.
//
// There are two ways in:
//   poseTraveller(t, { step, run })   one moment of the steady run, for looking at it. `step` is where he is in
//                                     the run (one whole number is two footfalls, left then right) and `run`
//                                     is how much of the run he is doing, from 0 (standing) to 1 (full speed).
//   new Runner(t)                     one traveller moving about: runner.goTo(x, z), and runner.update(seconds)
//                                     every frame. This is the one the game uses.
//
// Everyone runs at the same speed. A legs part can ask for its own way of running (`gait` in traveller.js):
//   stride   the length of a step, 1 is the full one. Shorter steps are quicker steps, so the speed is the same.
//   knee     how high the knee carries the foot forward, 1 is the full height.
//   kick     how high the heel comes up behind, 1 is the full height.
//   thigh    the furthest the thigh may come up in front, in radians from straight down.
//   wide     the furthest from the middle of him a foot may be put down, in metres.
//   turnout  the furthest the knee may turn outwards with the foot, in radians.
//   taut     true for cloth that is one piece across both legs (see the cloth bones below).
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

// ---------------------------------------------------------------- the run, in numbers
export const GAIT = {
  cadence: 1.7,    // whole cycles a second at stride 1, so 3.4 footfalls a second
  ground: 0.36,    // the share of a cycle that a foot is on the ground. Under half, so he is in the air between footfalls
  ahead: 0.16,     // a foot lands this far in front of the hip
  behind: 0.4,     // and leaves the ground this far behind it, with the leg stretched
  narrow: 0.25,    // at full speed the feet land this much nearer the middle than they stand
  kick: 0.17,      // how high the heel comes up behind him
  knee: 0.2,       // how high the foot is carried as the knee comes forward
  crouch: 0.03,    // he runs a little lower than he stands
  bounce: 0.02,    // and bobs up and down by this much with every footfall
  leanBody: 0.2,   // forward lean of the trunk at full speed (radians)
  hipTurn: 0.16, shoulderTurn: 0.1, hipTilt: 0.06,
  armSwing: 0.65, armBack: 0.25,   // the upper arm swings this far each way, around a point a little behind straight down
  elbow: 1.5, elbowPump: 0.3,      // the elbow is bent about a right angle, more when the hand comes up in front
};
// top speed in metres a second: the ground a planted foot covers, over the time it is planted
export const RUN_SPEED = (GAIT.cadence * (GAIT.ahead + GAIT.behind)) / GAIT.ground;

const ACCEL = 14, BRAKE = 17;      // metres a second, every second: full speed in about a fifth of a second
const TURN = 16, MAX_TURN = 15;    // how fast he turns to face where he is going (radians a second)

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
const stancePitch = (k) => (k < 0.18 ? -0.22 * (1 - k / 0.18) : 0.8 * smooth((k - 0.5) / 0.5));
// A foot in the air, `k` from 0 (it leaves the ground) to 1 (it lands):
// how high it is carried. First the heel comes up behind him, then the knee carries the foot forward.
const swingLift = (k, gait) => GAIT.kick * gait.kick * hump(k / 0.55) + GAIT.knee * gait.knee * hump((k - 0.25) / 0.75);
// its tilt, from the tilt it left the ground with to the tilt it lands with
const swingPitch = (k, from, to, size) => from + (to - from) * smooth(k * 1.1) + 0.2 * size * Math.sin(Math.PI * k) * (1 - k);

// Where one foot is in the steady run, for its place `u` in the cycle (0 = it lands, GAIT.ground = it leaves
// the ground). z is the spot on the floor under the ankle, measured forward from the hip.
function footAt(u, run, gait) {
  const G = GAIT, reach = G.ahead + G.behind;
  let z, lift = 0, pitch;
  if (u < G.ground) {
    const k = u / G.ground;
    z = G.ahead - reach * k;             // on the ground the foot stays where it is, so it falls behind the hip
    pitch = stancePitch(k);
  } else {
    const k = (u - G.ground) / (1 - G.ground);
    const carried = (reach * (1 - G.ground)) / G.ground;   // how far he travels while this foot is in the air
    // from its old spot on the floor to its new one. It starts and ends still on the floor, so seen from the
    // hip it first trails further back and at the end is drawn back under him
    z = -G.behind + (reach + carried) * smooth(k) - carried * k;
    lift = swingLift(k, gait);
    pitch = swingPitch(k, 0.8, -0.22, 1);
  }
  return { z: z * run * gait.stride, lift: lift * run, pitch: pitch * run, down: u < G.ground, yaw: 0 };
}

const A = new Vector3(), J = new Vector3(), D = new Vector3(), E = new Vector3(), H = new Vector3();
const THIGH_DIR = new Vector3(), SHIN_DIR = new Vector3(), Y = new Vector3(), Z = new Vector3();
const ACROSS = new Vector3(1, 0, 0), UP = new Vector3(0, 1, 0);
const M = new Matrix4(), Q = new Quaternion(), LEG_Q = new Quaternion(), SHIN_Q = new Quaternion(), FOOT_Q = new Quaternion();
const FROM_HIPS = new Quaternion(), V = new Vector3();

// The ankle of a foot `f` that is tilted by `pitch`. A foot tilted toes-down stands on its toes, and one
// tilted toes-up stands on its heel, so the ankle moves as the foot tilts.
function ankleOf(f, pitch, out) {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const along = pitch >= 0 ? TOE - (TOE * c - SOLE * s) : -HEEL + (HEEL * c + SOLE * s);
  const up = pitch >= 0 ? SOLE * c + TOE * s : SOLE * c - HEEL * s;
  return out.set(f.x + Math.sin(f.yaw) * along, f.lift + up, f.z + Math.cos(f.yaw) * along);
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
  return Math.atan2(V.z, -V.y);
}
// turn a bone so that it points along `down`, with its joint bending around `hinge`
function aim(q, hinge, down) {
  Y.copy(down).negate(); Z.crossVectors(hinge, Y);
  return q.setFromRotationMatrix(M.makeBasis(hinge, Y, Z));
}

// Pose the traveller.
//   step, run: see the top of this file.
//   arms: how much the arms swing (0 to 1).
//   lean: he leans forward (+) or back (-) as he speeds up or brakes, in radians.   dip: how far he sinks, in metres.
//   bank: he leans into a turn, in radians (above 0 leans to his right).
//   feet: { L, R }, where each foot is, when the Runner below is placing them. Each is { x, z, yaw, lift, pitch, down }
//         in the traveller's own space. Left out, the feet are those of the steady run.
export function poseTraveller(t, { step = 0, run = 0, arms = run, lean = 0, dip = 0, bank = 0, feet = null } = {}) {
  const G = GAIT, b = t.bone, gait = t.gait || PLAIN;
  const uL = frac(step), uR = frac(step + 0.5);
  const low = G.ground * 0.45;                                   // he is lowest just before the middle of a footfall
  const bob = Math.cos(2 * TAU * (uL - low));

  // the pelvis: turns with the leading leg, tips towards the leg in the air, leans forward
  const turn = Math.cos(TAU * (uL + 0.05));                      // +1: left leg forward
  const side = Math.cos(TAU * (uL - G.ground / 2));              // +1: standing on the left leg
  const hips = b('hips');
  const tilt = lean * 0.3;                                       // leaning as a whole: the hips go out over the feet, the feet stay
  const hipsPitch = run * G.leanBody * 0.35 + lean * 0.25 + tilt;
  const hipsYaw = -run * G.hipTurn * gait.stride * turn;
  const sway = run * G.hipTilt * side;
  hips.rotation.set(hipsPitch, hipsYaw, sway + bank);
  const hipX = run * 0.012 * side - HIP * Math.sin(bank), hipZ = HIP * Math.sin(tilt);
  let hipY = HIP - run * (G.crouch + G.bounce * bob) - dip;

  const width = HIP_X * (1 - G.narrow * run);
  const both = [
    ['L', 1, feet ? feet.L : { ...footAt(uL, run, gait), x: width }],
    ['R', -1, feet ? feet.R : { ...footAt(uR, run, gait), x: -width }],
  ];
  // Standing, the legs are straight. Running, a knee is never quite straight: a straight knee snaps.
  const stretch = LEG * (1 - 0.015 * clamp(run * 4, 0, 1));
  // A foot on the ground that the leg cannot reach: if it is behind him the heel comes up, as far as it takes.
  // If that is not enough, or the foot is in front, the hips come down.
  for (const [, s, f] of both) {
    f.used = f.pitch;
    if (!f.down) continue;
    J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion); J.x += hipX; J.y += hipY; J.z += hipZ;
    if (ankleOf(f, f.used, A).distanceTo(J) <= stretch) continue;
    if ((J.x - f.x) * Math.sin(f.yaw) + (J.z - f.z) * Math.cos(f.yaw) > 0) {
      let lo = Math.max(0, f.used), hi = 1;
      if (ankleOf(f, hi, A).distanceTo(J) <= stretch) {
        for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; if (ankleOf(f, mid, A).distanceTo(J) > stretch) lo = mid; else hi = mid; }
      }
      f.used = hi; ankleOf(f, hi, A);
    }
    const flat = Math.hypot(A.x - J.x, A.z - J.z);
    if (A.distanceTo(J) > stretch && flat < stretch) hipY -= Math.min(0.07, J.y - (A.y + Math.sqrt(stretch * stretch - flat * flat)));
  }
  hips.position.set(hipX, hipY, hipZ);

  // the trunk: leans into the run, the shoulders turn against the hips, and it nods a little on each footfall
  const twist = run * (G.hipTurn * gait.stride + G.shoulderTurn * arms) * turn;
  const spinePitch = run * G.leanBody * 0.4 + lean * 0.45 + run * 0.035 * bob;
  const chestPitch = run * G.leanBody * 0.25 + lean * 0.3;
  b('spine').rotation.set(spinePitch, twist * 0.5, -sway * 0.7);
  b('chest').rotation.set(chestPitch, twist * 0.5, -sway * 0.5);
  // the head stays nearly level and keeps facing where he is going, so the face can be read
  b('head').rotation.set(-(hipsPitch + spinePitch + chestPitch) * 0.8, -(hipsYaw + twist) * 0.85, sway * 0.2 - bank * 0.6);

  // the legs: from each hip joint to its ankle, with the knee bent by what is left over
  FROM_HIPS.copy(hips.quaternion).invert();
  const thighs = { L: 0, R: 0 };
  for (const [k, s, f] of both) {
    J.set(s * HIP_X, 0, 0).applyQuaternion(hips.quaternion).add(hips.position);
    const kneeYaw = s * clamp(s * f.yaw * 0.85, -0.15, gait.turnout);            // the knee turns a little with the foot, and hardly inwards: the knees must not cross
    let thigh = bendLeg(f, kneeYaw);
    // A foot in the air is carried no higher than the thigh can come up (`thigh` in the gait). In the steady
    // run it never gets there. It matters in a sharp turn, where the foot can be in front of him and lifted.
    if (!f.down && thigh > gait.thigh && f.lift > 0) {
      let lo = 0, hi = f.lift;
      for (let i = 0; i < 8; i++) { f.lift = (lo + hi) / 2; if (bendLeg(f, kneeYaw) > gait.thigh) hi = f.lift; else lo = f.lift; }
      f.lift = lo; thigh = bendLeg(f, kneeYaw);
    }
    aim(LEG_Q, H, THIGH_DIR); aim(SHIN_Q, H, SHIN_DIR);
    // The ankle only bends so far. A foot in the air hangs from the shin with the toes down, it is not held
    // level. But the toes never dip into the floor.
    const shinBack = Math.atan2(-(SHIN_DIR.x * Math.sin(f.yaw) + SHIN_DIR.z * Math.cos(f.yaw)), -SHIN_DIR.y);
    const floor = Math.asin(Math.min(1, A.y / SOLE_REACH)) - SOLE_ANGLE;
    const pitch = Math.max(f.used, Math.min(shinBack - ANKLE_UP, floor));
    FOOT_Q.setFromAxisAngle(UP, f.yaw).multiply(Q.setFromAxisAngle(ACROSS, pitch));
    b('leg' + k).quaternion.copy(hips.quaternion).invert().multiply(LEG_Q);
    b('shin' + k).quaternion.copy(LEG_Q).invert().multiply(SHIN_Q);
    b('foot' + k).quaternion.copy(SHIN_Q).invert().multiply(FOOT_Q);
    thighs[k] = thigh;
  }
  // Cloth that hangs over the legs (a skirt, the skirt of a coat): a leg pushes the cloth in front of it forward
  // and the cloth behind it back, and never pulls cloth along. Otherwise the cloth hangs straight down. (All
  // seen from the hips, because the cloth is sewn to the hips.) A narrow skirt is one piece across both legs,
  // so its front goes with the leg that is furthest forward and its back with the leg that is furthest back.
  V.set(0, -1, 0).applyQuaternion(FROM_HIPS); const hang = Math.atan2(V.z, -V.y);
  for (const k of ['L', 'R']) {
    const other = thighs[k === 'L' ? 'R' : 'L'];
    b('clothF' + k).rotation.x = -Math.max(hang, thighs[k], gait.taut ? other : hang);
    b('clothB' + k).rotation.x = -Math.min(hang, thighs[k], gait.taut ? other : hang);
  }

  // the arms: each swings with the opposite leg, elbows bent, hands coming in towards the middle in front
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const swing = Math.cos(TAU * (uL + 0.03)) * -s;              // +1: this arm is forward
    const fore = b('fore' + k);
    b('arm' + k).rotation.set(-arms * (G.armSwing * swing - G.armBack), 0, -s * arms * 0.08);
    fore.rotation.order = 'YXZ';
    fore.rotation.set(-arms * (G.elbow + G.elbowPump * swing), -s * arms * 0.12, 0);
    b('hand' + k).rotation.x = -arms * 0.2;
  }
}

// ---------------------------------------------------------------- one traveller moving about on flat ground
//   const r = new Runner(traveller);   r.goTo(x, z);   every frame: r.update(secondsSinceLastFrame);
export class Runner {
  constructor(traveller, { x = 0, z = 0, facing = 0 } = {}) {
    this.t = traveller;
    this.gait = traveller.gait || PLAIN;
    this.cadence = GAIT.cadence / this.gait.stride;   // shorter steps are quicker steps: the speed is the same
    this.x = x; this.z = z; this.facing = facing;
    this.vx = 0; this.vz = 0;
    this.target = null;
    this.step = 0; this.run = 0; this.arms = 0;
    this.lean = 0; this.leanSpeed = 0; this.dip = 0; this.dipSpeed = 0; this.bank = 0;
    this.lead = 1;
    this.still = true;                                // standing exactly as built
    // a foot: where it is on the floor and which way it points, whether it is in the air (and how far through its
    // step, k), how long it has been down (since) and how long until it may be lifted again (wait), in cycles
    const foot = (s) => ({ s, ...this.homeOf(s), yaw: facing, air: false, quick: false, k: 0, since: 9, wait: 0, lift: 0, pitch: 0, used: 0, from: null });
    this.feet = { L: foot(1), R: foot(-1) };
    this.place();
  }

  // Run to this point on the ground. Can be called at any moment, also in the middle of a run.
  goTo(x, z) { this.target = { x, z }; }
  // Stop where he is (he takes the room he needs to slow down).
  stop() { this.target = null; }
  get moving() { return this.target !== null || Math.hypot(this.vx, this.vz) > 0.001; }

  // Call this every frame with the seconds since the last frame. A long frame is worked through in short
  // pieces, so he moves the same on a phone that draws slowly, and after a long pause he carries on from where
  // he was instead of jumping.
  update(dt) {
    dt = clamp(dt, 0, 0.25);
    if (!(dt > 0)) return;
    const pieces = Math.ceil(dt / 0.034);
    for (let i = 0; i < pieces; i++) this.advance(dt / pieces);
    this.place();
  }
  advance(dt) {
    const L = this.feet.L, R = this.feet.R;
    const before = Math.hypot(this.vx, this.vz);
    let dirX = 0, dirZ = 0, want = 0, wantFacing = this.facing;
    if (this.target) {
      const dx = this.target.x - this.x, dz = this.target.z - this.z, dist = Math.hypot(dx, dz);
      if (dist < 0.02 && before < 0.35) { this.x = this.target.x; this.z = this.target.z; this.vx = this.vz = 0; this.target = null; }
      else if (dist > 1e-6) {
        dirX = dx / dist; dirZ = dz / dist;
        if (dist > 0.05) wantFacing = Math.atan2(dx, dz);
        want = Math.min(RUN_SPEED, Math.sqrt(2 * BRAKE * 0.8 * dist));   // slow down in time to stop on the spot
      }
    }
    // turn to face the way he is going
    const off = wrap(wantFacing - this.facing);
    const turned = clamp(off * (1 - Math.exp(-dt * TURN)), -MAX_TURN * dt, MAX_TURN * dt);
    this.facing = wrap(this.facing + turned);
    const turnRate = turned / dt;
    // he only picks up speed once he is more or less facing the right way
    want *= clamp((Math.cos(off) + 0.2) / 0.9, 0, 1);
    let ax = dirX * want - this.vx, az = dirZ * want - this.vz;
    const need = Math.hypot(ax, az), most = (want > before ? ACCEL : BRAKE) * dt;
    if (need > most) { ax *= most / need; az *= most / need; }
    this.vx += ax; this.vz += az;
    let speed = Math.hypot(this.vx, this.vz);
    if (!this.target && speed < 0.02) { this.vx = this.vz = 0; speed = 0; }
    this.x += this.vx * dt; this.z += this.vz * dt;

    // how much of the run he is doing follows his speed. Turning on the spot takes a few small steps.
    const goal = Math.max(speed / RUN_SPEED, speed < 0.5 ? 0.28 * clamp(Math.abs(turnRate) / 8, 0, 1) : 0);
    const starting = this.run < 0.02 && goal >= 0.02;
    // setting off: a foot already in the air goes first, or the foot on the side he turns to, or the other foot from last time
    if (starting) this.lead = L.air ? 1 : R.air ? -1 : off > 0.2 ? 1 : off < -0.2 ? -1 : -this.lead;
    this.run += (goal - this.run) * (1 - Math.exp(-dt * 40));
    if (this.run < 0.002 && goal === 0) this.run = 0;
    const clock = this.cadence * (1 + 0.5 * (1 - this.run));       // slow, he steps a little quicker: the first and last steps are short ones
    this.stepFeet(dt, clock, starting, speed);
    this.arms += (this.run - this.arms) * (1 - Math.exp(-dt * (this.run > this.arms ? 30 : 10)));   // the arms settle last

    // the body answers to speeding up and slowing down: it leans in when he sets off, rocks back and sinks a
    // little when he brakes, and settles. Two small springs.
    const push = (speed - before) / dt;
    const spring = (value, rate, goalValue, stiff, damp) => { rate += (stiff * stiff * (goalValue - value) - 2 * damp * stiff * rate) * dt; return [value + rate * dt, rate]; };
    [this.lean, this.leanSpeed] = spring(this.lean, this.leanSpeed, clamp(push * 0.011, -0.2, 0.2), 17, 0.5);
    [this.dip, this.dipSpeed] = spring(this.dip, this.dipSpeed, clamp(-push * 0.0016, 0, 0.03), 20, 0.55);
    this.dip = Math.max(this.dip, -0.004);
    this.bank += (clamp(-0.011 * turnRate * (speed / RUN_SPEED), -0.2, 0.2) - this.bank) * (1 - Math.exp(-dt * 18));   // lean into a turn

    // has everything come to rest? Then he stands exactly as built.
    const home = (f) => { const p = this.placeOf(f); return !f.air && Math.hypot(p.side, p.ahead) < 0.0005 && Math.abs(p.turn) < 0.002; };
    const calm = Math.abs(this.lean) + Math.abs(this.leanSpeed) * 0.05 + Math.abs(this.dip) + Math.abs(this.bank) + this.arms < 0.002;
    this.still = !this.moving && this.run === 0 && home(L) && home(R) && calm;
    if (this.still) {
      this.lean = this.leanSpeed = this.dip = this.dipSpeed = this.bank = this.arms = 0;
      for (const f of [L, R]) { Object.assign(f, this.homeOf(f.s)); f.yaw = this.facing; f.lift = f.pitch = 0; }
    }
  }

  // where a foot belongs: under its hip, or `ahead` metres in front of there
  homeOf(s, ahead = 0) {
    const c = Math.cos(this.facing), n = Math.sin(this.facing), side = s * HIP_X * (1 - GAIT.narrow * this.run);
    return { x: this.x + side * c + ahead * n, z: this.z - side * n + ahead * c };
  }
  // where a foot is, seen from where it belongs: to his left (side), in front (ahead), and turned (turn)
  placeOf(f) {
    const h = this.homeOf(f.s), dx = f.x - h.x, dz = f.z - h.z, c = Math.cos(this.facing), n = Math.sin(this.facing);
    return { side: dx * c - dz * n, ahead: dx * n + dz * c, turn: wrap(f.yaw - this.facing) };
  }

  // The feet. Each is either on its spot on the floor or in the air on its way to the next spot.
  // Running, a foot stays down for its share of the cycle and is then lifted, and the two feet keep half a cycle
  // apart. Under a trot one foot is always on the ground. Standing, a foot that is not where it belongs is
  // brought in with a quick small step.
  stepFeet(dt, clock, starting, speed) {
    const G = GAIT, L = this.feet.L, R = this.feet.R, moving = this.run > 0.02;
    const width = HIP_X * (1 - G.narrow * this.run);             // how far from the middle the feet belong
    // where a foot is in its cycle: 0 as it lands, G.ground when it may be lifted, 1 as it lands again
    const phase = (f) => (f.air ? G.ground + (1 - G.ground) * f.k : G.ground - clamp(f.wait, 0, G.ground));
    const astray = (p) => Math.hypot(p.side, p.ahead) + Math.abs(p.turn) * 0.2;
    if (starting) {
      const a = this.lead > 0 ? L : R, b = a === L ? R : L;
      if (!a.air) this.lift(a);
      a.quick = false;
      if (!b.air) b.wait = G.ground;                             // the other foot pushes off first
    }
    for (const f of [L, R]) {
      const other = f === L ? R : L;
      if (!f.air) {
        f.since += clock * dt; f.wait -= clock * dt;
        const p = this.placeOf(f);
        const lo = NEAR - width, hi = this.gait.wide - width, outward = f.s * p.side;
        const toeOut = f.s * p.turn;
        const out = p.ahead < -0.46 || p.ahead > 0.3 || outward < lo || outward > hi || toeOut < -TOE_IN || toeOut > TOE_OUT;   // further than the leg should reach
        const wrong = Math.hypot(p.side, p.ahead) > 0.02 || Math.abs(p.turn) > 0.1;                        // not where it belongs
        const may = !other.air || (speed > 0.6 && other.k > 0.6);   // both feet are only in the air when he is running, and never for long
        if (moving && (f.wait <= 0 || out) && may) this.lift(f);
        else if (!moving && wrong && !other.air && astray(p) >= astray(this.placeOf(other))) { this.lift(f); f.quick = true; }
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
        const lead = frac(phase(f) - phase(other));
        this.swing(f, dt, f.quick ? 5 : (clock / (1 - G.ground)) * clamp(1 + 1.2 * (0.5 - lead), 0.75, 1.35), speed);
      } else { f.lift = 0; f.pitch = stancePitch(Math.min(1, f.since / G.ground)) * this.run; }
    }
    // the beat that the hips, the trunk and the arms move to stays with the left foot
    if (moving || L.air || R.air) {
      this.step += clock * dt;
      this.step += (frac(phase(L) - this.step + 0.5) - 0.5) * (1 - Math.exp(-dt * 12));
    }
  }
  lift(f) { f.air = true; f.quick = false; f.k = 0; f.from = { x: f.x, z: f.z, yaw: f.yaw, pitch: f.used }; }
  swing(f, dt, rate, speed) {
    const G = GAIT;
    f.k = Math.min(1, f.k + rate * dt);
    // where it will land: a stride in front of where he will be by then. He does not travel past where he is going.
    const left = (1 - f.k) / rate;
    let ax = this.vx * left, az = this.vz * left;
    const go = Math.hypot(ax, az);
    const room = this.target ? Math.hypot(this.target.x - this.x, this.target.z - this.z) : (speed * speed) / (2 * BRAKE);
    if (go > room) { ax *= room / go; az *= room / go; }
    const h = this.homeOf(f.s, G.ahead * this.run * this.gait.stride);
    const tx = h.x + ax, tz = h.z + az, e = smooth(f.k);
    f.x = f.from.x + (tx - f.from.x) * e; f.z = f.from.z + (tz - f.from.z) * e;
    f.yaw = wrap(f.from.yaw + wrap(this.facing - f.from.yaw) * e);
    const size = Math.max(this.run, clamp(Math.hypot(tx - f.from.x, tz - f.from.z) * 0.7, 0.05, 0.3));   // a small step is a low step
    f.lift = size * swingLift(f.k, this.gait);
    f.pitch = swingPitch(f.k, f.from.pitch, -0.22 * this.run, this.run);
    if (f.k >= 1) { f.air = false; f.quick = false; f.since = 0; f.wait = G.ground; f.lift = 0; f.x = tx; f.z = tz; f.yaw = this.facing; }
  }

  // put the model where the numbers say
  place() {
    const g = this.t.group;
    g.position.set(this.x, 0, this.z);
    g.rotation.set(0, this.facing, 0);
    let feet = null;
    if (!this.still) {
      const c = Math.cos(this.facing), n = Math.sin(this.facing);
      // seen from him. A foot is kept on its own side on the way, so a leg never swings through the other leg
      const own = (f) => { const dx = f.x - this.x, dz = f.z - this.z; return { x: f.s * clamp(f.s * (dx * c - dz * n), NEAR, this.gait.wide), z: dx * n + dz * c, yaw: f.s * clamp(f.s * wrap(f.yaw - this.facing), -TOE_IN, TOE_OUT), lift: f.lift, pitch: f.pitch, down: !f.air }; };
      feet = { L: own(this.feet.L), R: own(this.feet.R) };
    }
    poseTraveller(this.t, { step: this.step, run: this.run, arms: this.arms, lean: this.lean, dip: Math.max(0, this.dip), bank: this.bank, feet });
    this.feet.L.used = feet ? feet.L.used : 0; this.feet.R.used = feet ? feet.R.used : 0;
  }
}
