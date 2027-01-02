// THE TICKET INSPECTOR'S ANIMATIONS: what he needs to be the host. An idle, a walk, a talk, and three things he does.
//
//   const him = makeInspector();                 // inspector/inspector.js, made by the character forms chat
//   const anim = new InspectorAnim(him);
//   anim.update(dt);                              // every frame, with the seconds since the last frame
//   anim.goTo(x, z); anim.stop();                 // THE WALK: he walks there and stands idle again. anim.still, anim.x, anim.z, anim.facing
//   anim.talk(true); anim.talk(false);            // THE TALK: he speaks until he is told to stop
//   anim.play('punch');                           // he reaches the punch forward and clicks it once
//   anim.play('handOut');                         // the roll turns, he tears a ticket off and holds it out
//   anim.play('point', side);                     // he points the way with the punch hand. side 1: to his left, -1: to his right
//   anim.busy                                     // true while one of those three plays
//   anim.setMood('angry');                        // HIS FACE: the mood he is in until told otherwise. One of the ten moods the
//                                                 // travellers have (MOODS in inspector.js). Use this in place of him.setMood.
//                                                 // His animations put their own face on top for a moment and give it back:
//                                                 // his mouth opens and shuts when he talks, he smiles when he has punched a
//                                                 // ticket, hands one out, points the way or rises on his toes.
//   anim.acts = false;                            // standing idle, only stand and breathe (no small acts of his own)
//
// He has no skeleton. He is a tree of joints, and this file only turns those joints. Nothing on him is stiff (N2),
// and his chin stays up. It is built in layers that add up, so no part ever stops dead:
//
//   1 STANDING. He breathes with his chest and shoulders. His weight drifts slowly from one foot to the other: his
//     hips go over the foot, his chest leans back the other way and his head follows a little later.
//   2 HIS SMALL ACTS, one at a time with a pause between, never the same twice in a row:
//       look    he turns his head to one side, tilts it the other way (A4), lifts his brows, and turns back
//       click   he lifts the punch a little, looks at it and clicks it twice
//       toes    he bends his knees a hair, rises on his toes with his chest out, and comes down with a small bounce
//       hip     he shifts the hand on his hip, elbow out and back, and settles his shoulders
//       tickets he looks down at his roll and the roll turns a notch
//     Each one starts with a small move the other way, goes a little too far and settles.
//   3 WHAT HANGS. The tie and the loose tickets are two pieces each. They hang down whatever his body does, come
//     after it late, and the end piece comes after the first.
//   4 HIS FACE. He blinks, and sometimes twice. His eyes and mouth are one of ten painted faces, and his brows turn.
//   5 HIS FEET STAY ON THE FLOOR. After everything is turned, he is moved so the lowest point of his feet is on the
//     floor. Walking, how far he moves is read off the foot he stands on, so that foot does not slide. His speed is
//     what his steps give.
//
// THE WALK (N3). Slow and even on short steps, feet turned out as they are built. He stays upright. The heel lands,
// the foot rolls flat, the heel lifts and the toe leaves last. The knee of the leg he carries bends. His shoulders
// turn a little against his hips, his head stays still, and the tie and the loose tickets swing.
//
// Nothing here makes a new object while it runs.
import { Vector3, Quaternion } from './vendor/three.module.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// from 0 to 1 between a and b, going a little past 1 and settling
const over = (t, a, b, much = 0.12) => { const u = clamp((t - a) / (b - a), 0, 1); return smooth(u) + much * Math.sin(Math.PI * u) * Math.sin(Math.PI * u) * (1 - u) * 4; };
// up between a and b (a little too far), held, and down between c and d
const hold = (t, a, b, c, d, much) => over(t, a, b, much) * (1 - smooth((t - c) / (d - c)));
// a quick there and back, at `at`, `wide` seconds long
const tap = (t, at, wide) => { const u = (t - at) / wide; return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; };
// a bounce that dies away, from `at`
const ring = (t, at, fast, dies) => (t > at ? Math.sin((t - at) * fast) * Math.exp(-(t - at) * dies) : 0);

export const ACTS = {
  // seconds it lasts, and what it adds at the time t since it began. `j` adds a turn to a joint, `s` is 1 or -1: the side
  look: { long: 3.4, run(t, j, s, me) {
    const e = hold(t, 0.15, 0.75, 2.3, 3.2, 0.1), back = -0.25 * tap(t, 0, 0.35);      // (a small turn the other way first)
    j('skull', 0.03 * e, s * (0.42 * e + 0.06 * back), -s * 0.1 * e - me.tiltSide * 0.13 * (1 + s * me.tiltSide) * e);
    j('waist', 0, s * 0.1 * hold(t, 0.3, 1.0, 2.2, 3.3, 0.05), 0);
    me.brow += 0.16 * hold(t, 0.2, 0.55, 1.1, 1.7, 0.2);
  } },
  click: { long: 3.0, run(t, j, s, me) {
    const up = hold(t, 0.1, 0.7, 2.1, 2.9, 0.12), c = tap(t, 0.95, 0.16) + tap(t, 1.25, 0.16);
    j('shoulderR', -0.18 * up, 0, -0.14 * up); j('elbowR', -0.34 * up - 0.06 * c, 0.12 * up, 0);
    j('wristR', 0.1 * up + 0.12 * c, -0.25 * up, 0);
    me.handle += 0.3 * c;
    if (t > 0.95 && t < 1.9) me.face = 'happy';
    j('skull', 0.1 * hold(t, 0.25, 0.8, 1.6, 2.4, 0.08), -0.3 * hold(t, 0.25, 0.8, 1.6, 2.4, 0.1), 0);
    me.brow += 0.1 * (tap(t, 0.95, 0.3) + tap(t, 1.25, 0.3));
  } },
  toes: { long: 2.6, run(t, j, s, me) {
    const dip = tap(t, 0, 0.5) * 0.5 + 0.6 * Math.max(0, ring(t, 1.75, 11, 4.5)), up = hold(t, 0.35, 0.8, 1.35, 1.75, 0.1);
    me.knees += 0.1 * dip; me.toes += 0.3 * up;
    if (t > 0.55 && t < 1.75) me.face = 'happy';
    j('waist', -0.06 * up + 0.04 * dip, 0, 0); j('neck', -0.05 * up + 0.03 * dip, 0, 0);
    j('shoulderL', 0, 0, 0.05 * up); j('shoulderR', 0, 0, -0.05 * up);
    me.brow += 0.12 * up;
  } },
  hip: { long: 2.4, run(t, j, s, me) {
    const e = hold(t, 0.1, 0.6, 0.9, 1.5, 0.15), set = ring(t, 1.3, 9, 3.5);
    j('shoulderL', 0, 0.16 * e, 0.07 * e + 0.02 * set); j('elbowL', 0, -0.14 * e, 0); j('wristL', 0.12 * tap(t, 0.5, 0.5), 0, 0);
    j('shoulderR', 0, 0, -0.03 * e - 0.02 * set); j('waist', 0, 0.06 * e, -0.03 * e);
    j('skull', 0, 0.12 * e, 0);
  } },
  tickets: { long: 3.0, run(t, j, s, me) {
    const e = hold(t, 0.15, 0.8, 2.0, 2.8, 0.08);
    j('skull', 0.08 * e, 0.4 * e, 0.12 * e); j('waist', 0.02 * e, 0.08 * e, 0.03 * e);
    me.roll += 0.5 * over(t, 1.0, 1.5, 0.2);
    me.pull += 0.25 * tap(t, 1.0, 0.7);
    me.brow += 0.08 * tap(t, 1.0, 0.8);
  } },
};
// an arm (shoulder, elbow and wrist of one side) turned `much` of the way to a pose
const arm = (j, side, pose, much) => { j('shoulder' + side, pose[0] * much, pose[1] * much, pose[2] * much); j('elbow' + side, pose[3] * much, pose[4] * much, pose[5] * much); j('wrist' + side, pose[6] * much, pose[7] * much, pose[8] * much); };
const POSE = {
  // where the arm is at the height of each act (worked out so the hand is in the right place and points the right way)
  handOut: [-1.03, 0.4, -0.36, 0.26, 0.31, 0.64, -0.18, 0.16, -0.05],      // the hip hand held out in front of him
  pointLeft: [-1.56, 0.17, 1.28, 1.04, -0.57, -0.79, 0.29, 0.2, -0.25],    // the punch hand across him, to his left
  pointRight: [-1.14, -0.18, -0.65, 0.66, -1.01, -0.2, 0.64, -0.07, -0.15], // the punch hand out to his right
  punch: [-0.7, 1.39, 0.03, 1.27, -0.94, -0.04, 0.54, -0.32, 0.2],          // the punch held forward, over a ticket
};
const NAMES = Object.keys(ACTS);                 // the small acts he does on his own while he stands

export const HOST = {
  // what he does as host, when he is told to. Same form as ACTS.
  punch: { long: 2.3, run(t, j, s, me) {
    const ready = -0.3 * tap(t, 0, 0.45), out = hold(t, 0.25, 0.75, 1.45, 2.2, 0.1), c = tap(t, 0.95, 0.2), kick = ring(t, 1.05, 14, 6);
    arm(j, 'R', POSE.punch, out); j('shoulderR', -0.2 * ready, 0, 0); j('elbowR', 0.2 * ready - 0.1 * c, 0, 0); j('wristR', 0.15 * c + 0.1 * kick, 0, 0);
    me.handle += 0.38 * c;
    if (t > 1.0 && t < 2.0) me.face = 'happy';
    j('waist', 0.07 * out + 0.03 * c, -0.12 * out, 0); j('neck', 0.1 * out, 0, 0); j('skull', 0.05 * out, -0.1 * out, 0);
    me.knees += 0.04 * out + 0.03 * c;
    me.brow += 0.14 * tap(t, 0.9, 0.5);
  } },
  handOut: { long: 3.4, run(t, j, s, me) {
    const look = hold(t, 0.1, 0.6, 1.3, 1.9, 0.08), reach = hold(t, 0.15, 0.6, 1.0, 1.4, 0.1), tear = tap(t, 0.95, 0.3), give = hold(t, 1.3, 1.9, 2.6, 3.3, 0.12);
    j('skull', 0.06 * look + 0.04 * give, 0.38 * look, 0.1 * look); j('waist', 0.02 * look + 0.05 * give, 0.08 * look - 0.06 * give, 0);
    me.roll += 0.9 * over(t, 0.35, 0.95, 0.15);
    me.pull += 0.3 * tap(t, 0.4, 0.7) - 0.5 * tear;
    arm(j, 'L', POSE.handOut, give); j('shoulderL', 0.1 * reach, 0, -0.1 * reach); j('elbowL', 0.15 * reach, 0, 0.35 * reach); j('wristL', 0.3 * tear, 0, 0.3 * tear);
    me.brow += 0.14 * hold(t, 1.5, 1.9, 2.4, 3.0, 0.2);
    me.knees += 0.03 * give;
    me.ticket = t > 1.0 && t < 3.25;
    if (t > 1.6 && t < 3.0) me.face = 'happy';                                       // (the torn-off ticket is in his hand)
  } },
  point: { long: 3.2, run(t, j, s, me) {
    const ready = tap(t, 0, 0.5), out = hold(t, 0.3, 0.85, 2.2, 3.1, 0.14), shake = ring(t, 0.85, 13, 5);
    // (the punch hand goes out to his right, or across him to his left)
    arm(j, 'R', s < 0 ? POSE.pointRight : POSE.pointLeft, out); j('shoulderR', 0, s * 0.2 * ready, -0.05 * shake); j('wristR', 0.08 * shake, 0, 0);
    j('waist', -0.03 * out, s * ((s > 0 ? 0.38 : 0.22) * out - 0.08 * ready), -s * 0.05 * out); j('skull', 0, s * (0.5 * out - 0.1 * ready), -s * 0.08 * out);
    me.toes += 0.14 * hold(t, 0.45, 0.85, 1.9, 2.4, 0.1); me.knees += 0.05 * ready;
    if (t > 0.6 && t < 2.4) me.face = 'happy';
    me.brow += 0.16 * hold(t, 0.4, 0.8, 1.6, 2.4, 0.2);
  } },
};

export const WALK = {
  swing: 0.3,        // how far a leg swings forward and back from the hip, in radians: short steps
  steps: 1.6,        // steps a second: slow
  speed: 0.56,       // metres a second. It must be what the steps give (swing and steps above), or his legs hurry or drag
  knee: 0.75,        // how far the knee of the carried leg bends
  turn: 1.6,         // how fast he turns towards where he is going, in radians a second
  ease: 0.5,         // seconds to go from standing to walking, and back
  near: 0.05,        // metres: this near, he is there
};
const turnTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export class InspectorAnim {
  constructor(him, { x = him.group.position.x, z = him.group.position.z, facing = him.group.rotation.y } = {}) {
    this.him = him; this.acts = true;
    this.x = x; this.z = z; this.facing = facing; this.target = null; this.still = true; this.speed = 0;
    this.walk = 0; this.phase = 0;      // how much he is walking (0 to 1), and where he is in his two steps
    this.talking = false; this.talkW = 0; this.busy = false; this.mood = him.mood || 'neutral'; this.face = null;
    this.clock = Math.random() * 20;
    const J = him.joints;
    this.J = J;
    this.rest = {};
    for (const name in J) { const r = J[name].rotation; this.rest[name] = [r.x, r.y, r.z]; }
    this.add = (name, x, y, z) => { const r = this.J[name].rotation; r.x += x; r.y += y; r.z += z; };
    this.tiltSide = Math.sign(this.rest.neck[2]) || 1;
    // the two points of each foot that can stand on the floor: the front of the sole and the heel
    this.pins = [];
    for (const name of ['footL', 'footR']) {
      const mesh = him.parts[name], at = mesh.geometry.attributes.position;
      let low = Infinity; for (let i = 0; i < at.count; i++) low = Math.min(low, at.getY(i) + mesh.position.y);
      let toe = -1, heel = -1, far = -Infinity, near = Infinity;
      for (let i = 0; i < at.count; i++) if (at.getY(i) + mesh.position.y < low + 0.012) { const z = at.getZ(i); if (z > far) { far = z; toe = i; } if (z < near) { near = z; heel = i; } }
      for (const i of [toe, heel]) this.pins.push({ mesh, toe: i === toe, local: new Vector3().fromBufferAttribute(at, i), home: new Vector3(), now: new Vector3(), was: new Vector3() });
    }
    this.base = him.figure.position.clone();
    this.place(); this.where(); for (const p of this.pins) { p.home.copy(p.now); p.was.copy(p.now); }
    this.axis = { roll: new Vector3(...J.roll.userData.axis).normalize(), handle: new Vector3(...J.punchHandle.userData.axis).normalize() };
    this.q = new Quaternion();
    this.rollAt = 0; this.rollWas = 0;
    this.brows = ['browL', 'browR'].map((name, i) => ({ joint: J[name], side: i === 0 ? 1 : -1, base: J[name].rotation.z, wrote: J[name].rotation.z }));
    this.act = null; this.actT = 0; this.actSide = 1; this.last = ''; this.pause = 1.5 + 2 * Math.random();
    this.blinkIn = 1 + 3 * Math.random(); this.blinkFor = 0; this.again = false;
    this.tie = { a: 0, va: 0, b: 0, vb: 0, a2: 0, va2: 0, b2: 0, vb2: 0 };
    this.strip = { a: 0, va: 0, b: 0, vb: 0, a2: 0, va2: 0, b2: 0, vb2: 0 };
    this.stood = -1;
    this.headZ = 0; this.headY = 0;   // his head comes after his chest
    this.was = { x: 0, y: 0, vx: 0, vy: 0 };
    this.brow = 0; this.handle = 0; this.knees = 0; this.toes = 0; this.roll = 0; this.pull = 0;
  }

  setMood(name) { this.mood = name; this.him.setMood(name); for (const b of this.brows) { b.base = b.joint.rotation.z; b.wrote = b.base; } }
  goTo(x, z) { this.target = { x, z }; }
  stop() { this.target = null; }
  talk(on) { this.talking = !!on; }
  place() { const g = this.him.group; g.position.x = this.x; g.position.z = this.z; g.rotation.y = this.facing; }
  play(name, side) { const act = ACTS[name] || HOST[name]; if (!act) return false; this.act = act; this.busy = !!HOST[name]; this.actT = 0; this.last = name; this.actSide = side || (Math.random() < 0.5 ? -1 : 1); return true; }

  // the legs of the walk at this.phase, added to the joints (by = 1) or taken off again (by = -1)
  legs(by, wk) {
    const A = WALK.swing * wk, add = this.add;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 'L' : 'R', u = (this.phase + (i === 0 ? 0 : 0.5)) % 1, on = u < 0.5, q = on ? u * 2 : (u - 0.5) * 2;
      // standing: the leg goes from forward to back, the knee gives a little as the weight comes on, the heel lands
      // first and lifts last. Carried: the knee bends and the leg comes forward, eased at both ends.
      const hip = on ? -A + 2 * A * q : A - 2 * A * smooth(q);
      const knee = wk * (on ? 0.12 * tap(q, 0, 0.5) : WALK.knee * Math.sin(Math.PI * Math.min(1, q * 1.15)) ** 1.5 * (1 - 0.25 * q));
      const foot = wk * (on ? -0.22 * (1 - smooth(q / 0.18)) + 0.4 * smooth((q - 0.68) / 0.32) : 0.4 * (1 - smooth(q / 0.35)) - 0.22 * smooth((q - 0.6) / 0.4));
      add('hip' + side, by * hip, 0, 0); add('knee' + side, by * knee, 0, 0); add('ankle' + side, by * (-hip - knee + foot), 0, 0);
    }
  }

  // where the pins are now, in the frame he stands in
  where() {
    const g = this.him.group; g.updateMatrixWorld(true);
    this.him.figure.updateMatrixWorld(true);
    for (const p of this.pins) g.worldToLocal(p.now.copy(p.local).applyMatrix4(p.mesh.matrixWorld));
  }

  update(dt) {
    dt = clamp(dt, 0, 0.1);
    const him = this.him, J = this.J, add = this.add, t = (this.clock += dt);
    for (const name in J) { if (name === 'browL' || name === 'browR') continue; const r = this.rest[name]; J[name].rotation.set(r[0], r[1], r[2]); }
    this.brow = 0; this.handle = 0; this.knees = 0; this.toes = 0; this.roll = 0; this.pull = 0; this.ticket = false; this.face = null;

    // ---- where he is going
    const W = WALK;
    let want = 0;
    if (this.target) {
      const gx = this.target.x - this.x, gz = this.target.z - this.z, far = Math.hypot(gx, gz);
      if (far < W.near) this.target = null;
      else {
        const off = turnTo(this.facing, Math.atan2(gx, gz));
        this.facing += clamp(off, -W.turn * dt, W.turn * dt);
        want = Math.abs(off) < 0.9 ? clamp(far / 0.4, 0.3, 1) : 0.3;      // (his last steps get shorter, so he ends on the spot)
      }
    }
    this.walk += clamp(want - this.walk, -dt / W.ease, dt / W.ease);
    const wk = smooth(this.walk), st = 1 - wk;                           // how much he walks, how much he stands
    const phase0 = this.phase;
    this.phase = this.walk > 0 ? (this.phase + dt * W.steps / 2) % 1 : 0;

    // ---- 1 standing: the breath
    const breath = 0.5 - 0.5 * Math.cos(t * TAU / 4.4), late = 0.5 - 0.5 * Math.cos(t * TAU / 4.4 - 0.7);
    add('waist', -0.022 * breath, 0, 0);
    add('shoulderL', 0, 0, 0.03 * late); add('shoulderR', 0, 0, -0.03 * late);
    add('elbowL', 0, 0, -0.02 * late); add('elbowR', 0, 0, 0.02 * late);
    add('neck', 0.012 * breath, 0, 0);                                   // (his head stays where it is while his chest rises)
    // ---- 1 standing: his weight drifts from foot to foot, never evenly
    const w = 0.6 * Math.sin(t * TAU / 9.3) + 0.3 * Math.sin(t * TAU / 5.1 + 1.3) + 0.1 * Math.sin(t * TAU / 2.7 + 0.4);
    const lean = 0.03 * w * st;
    add('hipL', 0, 0, lean); add('hipR', 0, 0, lean); add('ankleL', 0, 0, -lean); add('ankleR', 0, 0, -lean);
    add('waist', 0, 0.035 * Math.sin(t * TAU / 12.7 + 2), -0.75 * lean);
    this.headZ += (0.45 * lean - this.headZ) * Math.min(1, dt * 2.2);
    this.headY += (-0.05 * Math.sin(t * TAU / 12.7 + 2) + 0.03 * Math.sin(t * TAU / 7.3) - this.headY) * Math.min(1, dt * 2.2);
    add('skull', 0.012 * Math.sin(t * TAU / 6.1), this.headY, this.headZ);
    // (the arm on his hip gives with his hips, and the punch floats a little on its own)
    add('shoulderL', 0, 0, -0.4 * lean); add('shoulderR', 0.012 * Math.sin(t * TAU / 3.7), 0, -0.3 * lean);
    add('wristR', 0.03 * Math.sin(t * TAU / 3.7 + 0.9), 0.03 * Math.sin(t * TAU / 5.3), 0);

    // ---- 2 his small acts
    if (this.act) {
      this.actT += dt;
      if (this.actT >= this.act.long) { this.act = null; this.busy = false; this.pause = 1.2 + 2.6 * Math.random(); }
      else this.act.run(this.actT, add, this.actSide, this);
    } else if (this.acts && this.walk === 0 && !this.talking) {
      this.pause -= dt;
      if (this.pause < 0) { let name; do name = NAMES[Math.floor(Math.random() * NAMES.length)]; while (name === this.last); this.play(name); }
    }
    // ---- the talk: his head, brows and punch hand keep time with what he says
    this.talkW += clamp((this.talking ? 1 : 0) - this.talkW, -dt / 0.35, dt / 0.35);
    if (this.talkW > 0) {
      const k = smooth(this.talkW), beat = Math.max(0, Math.sin(t * 7.1)) ** 3, word = 0.5 + 0.5 * Math.sin(t * 2.3 + Math.sin(t * 0.9) * 2), big = Math.max(0, Math.sin(t * 0.83 + 1)) ** 4;
      add('skull', k * (0.045 * beat * word + 0.05 * big), k * 0.1 * Math.sin(t * 1.1), k * 0.05 * Math.sin(t * 0.7 + 1));
      add('neck', -k * 0.04 * big, 0, 0);
      add('waist', -k * 0.03 * big, k * 0.06 * Math.sin(t * 1.1 - 0.5), 0);
      add('shoulderR', -k * (0.1 + 0.18 * big), 0, -k * 0.08 * word); add('elbowR', -k * (0.12 * beat * word + 0.25 * big), k * 0.1 * Math.sin(t * 1.7), 0);
      add('wristR', k * 0.14 * beat * word, -k * 0.15 * Math.sin(t * 1.7 + 0.6), 0);
      add('shoulderL', 0, k * 0.05 * Math.sin(t * 1.1 + 2), k * 0.03 * big);
      this.brow += k * (0.05 * beat * word + 0.14 * big);
      this.toes += k * 0.06 * big;
      if (k > 0.5) this.face = big > 0.8 ? 'laugh' : beat * word > 0.12 ? 'happy' : 'neutral';      // (his mouth opens on each beat of what he says)
    }

    // ---- the walk: each leg stands for half the time and is carried for the other half
    let stand = -1;
    if (this.walk > 0) {
      const A = W.swing * wk, beat = Math.sin(this.phase * TAU), twice = Math.sin(this.phase * 2 * TAU);
      stand = this.phase < 0.5 ? 0 : 1;                                   // 0: the left foot stands
      this.legs(1, wk);
      // his shoulders turn a little against his hips and he tips a hair onto the leg he stands on. His head stays still.
      add('waist', 0.012 * twice * wk, 0.07 * Math.cos(this.phase * TAU) * wk, -0.025 * beat * wk);
      add('skull', -0.012 * twice * wk, -0.06 * Math.cos(this.phase * TAU) * wk, 0.02 * beat * wk);
      add('shoulderR', 0.03 * twice * wk, 0, 0); add('elbowR', 0.05 * Math.sin(this.phase * 2 * TAU - 0.8) * wk, 0, 0);
      add('shoulderL', 0, 0.04 * Math.cos(this.phase * TAU) * wk, 0);
    }

    // knees a hair bent (knee forward, foot flat), and up on his toes
    if (this.knees) for (const s of ['L', 'R']) { add('hip' + s, -this.knees, 0, 0); add('knee' + s, 2 * this.knees, 0, 0); add('ankle' + s, -this.knees, 0, 0); }
    if (this.toes) for (const s of ['L', 'R']) add('ankle' + s, this.toes, 0, 0);
    // the punch closes, the roll turns and stays turned
    J.punchHandle.quaternion.setFromAxisAngle(this.axis.handle, -this.handle);
    if (this.roll < this.rollWas) this.rollAt += this.rollWas;            // (an act that turned the roll has ended)
    this.rollWas = this.roll;
    J.roll.quaternion.setFromAxisAngle(this.axis.roll, this.rollAt + this.roll);

    // ---- 4 his eyes and brows
    this.blinkIn -= dt;
    if (this.blinkIn < 0 && this.blinkFor <= 0) { this.blinkFor = 0.11; this.blinkIn = this.again ? 2.5 + 4 * Math.random() : Math.random() < 0.25 ? 0.22 : 2.5 + 4 * Math.random(); this.again = this.blinkIn < 1; }
    this.blinkFor -= dt;
    // (the face an animation asks for shows only while he is in no mood of his own, or a glad one)
    const glad = this.mood === 'neutral' || this.mood === 'happy' || this.mood === 'pleased';
    if (him.setFace) him.setFace(this.face && glad ? this.face : this.mood, this.blinkFor > 0); else him.setBlink(this.blinkFor > 0);
    if (him.setTicket) him.setTicket(!!this.ticket);
    for (const b of this.brows) {
      if (b.joint.rotation.z !== b.wrote) b.base = b.joint.rotation.z;      // (someone set his mood: that is what he goes on from)
      b.wrote = b.joint.rotation.z = b.base + (this.brow + 0.02 * breath) * b.side;
    }

    // ---- 3 what hangs: it stays hanging down while he leans, is left behind when he moves, and is stirred by the air
    const air = 0.025 * Math.sin(t * 1.3) + 0.015 * Math.sin(t * 2.9 + 1);
    const wz = J.waist.rotation.z - this.rest.waist[2], wx = J.waist.rotation.x - this.rest.waist[0];
    sway(this.tie, dt, -0.9 * wz - 1.2 * this.was.vx + air, -0.9 * wx + 1.6 * this.was.vy + 0.6 * air, 42, 4.5);
    add('tie', this.tie.b, 0, this.tie.a); add('tieEnd', this.tie.b2 - this.tie.b, 0, this.tie.a2 - this.tie.a);
    sway(this.strip, dt, -1.6 * this.was.vx - air - this.pull, 1.8 * this.was.vy + 0.8 * air + 0.5 * this.pull, 24, 3);
    add('strip', this.strip.b, 0, this.strip.a); add('stripEnd', this.strip.b2 - this.strip.b, 0, this.strip.a2 - this.strip.a);

    // ---- 5 his feet stay on the floor
    him.figure.position.copy(this.base);
    this.where();
    let dx = 0, dy = -Infinity, dz = 0, moved = 0;
    const on = () => { const a = this.pins[stand * 2], b = this.pins[stand * 2 + 1]; return a.home.y - a.now.y > b.home.y - b.now.y ? a : b; };
    if (stand >= 0 && this.stood === stand) {
      // the point he stands on is the lower of the heel and toe of that foot. He goes forward as far as it went back
      // under him. So that he goes at an even speed, his legs are moved on as far as that speed needs.
      let p = on(); moved = p.was.z - p.now.z;
      const want = W.speed * wk * dt;
      if (moved > 1e-6 && want > 0) {
        const more = clamp(want / moved, 0.35, 2.8);
        this.legs(-1, wk); this.phase = (phase0 + (dt * W.steps / 2) * more) % 1;
        if ((this.phase < 0.5 ? 0 : 1) !== stand) this.phase = stand === 0 ? 0.4999 : 0.9999;
        this.legs(1, wk); this.where(); p = on(); moved = p.was.z - p.now.z;
      }
      if (moved < 0) moved = 0;
    }
    for (const p of this.pins) { if (p.toe) { dx += (p.home.x - p.now.x) / 2; dz += (p.home.z - p.now.z) / 2; } dy = Math.max(dy, p.home.y - p.now.y); }
    if (stand >= 0) dz = 0;
    this.stood = stand;
    for (const p of this.pins) p.was.copy(p.now);
    him.figure.position.x += dx; him.figure.position.y += dy; him.figure.position.z += dz;
    this.x += Math.sin(this.facing) * moved; this.z += Math.cos(this.facing) * moved;
    this.speed = dt > 0 ? moved / dt : 0; this.still = this.walk === 0;
    this.place();
    const step = stand >= 0 ? 0.12 * Math.sin(this.phase * TAU) * wk : 0;   // (walking, what hangs is pushed by each step)
    this.was.vx = (dt > 0 ? (dx - this.was.x) / dt : 0) - step; this.was.vy = dt > 0 ? (dy - this.was.y) / dt : 0;   // (how fast his hips move: what hangs feels it next frame)
    this.was.x = dx; this.was.y = dy;
  }
}
export { InspectorAnim as InspectorIdle };

// a hanging thing of two pieces: the first comes after where it is pushed to, late and with a swing of its own, and
// the end comes after the first
function sway(h, dt, a, b, stiff, damp) {
  h.va += ((a - h.a) * stiff - h.va * damp) * dt; h.a += h.va * dt;
  h.vb += ((b - h.b) * stiff - h.vb * damp) * dt; h.b += h.vb * dt;
  h.va2 += ((h.a * 1.5 - h.a2) * stiff * 0.6 - h.va2 * damp * 0.7) * dt; h.a2 += h.va2 * dt;
  h.vb2 += ((h.b * 1.5 - h.b2) * stiff * 0.6 - h.vb2 * damp * 0.7) * dt; h.b2 += h.vb2 * dt;
}
