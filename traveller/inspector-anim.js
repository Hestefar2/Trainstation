// THE TICKET INSPECTOR'S IDLE (rules N1 and N2 of his Form, draft 11). His walk is made later.
//
//   const him = makeInspector();                 // inspector/inspector.js, made by the character forms chat
//   const idle = new InspectorIdle(him);
//   idle.update(dt);                              // every frame, with the seconds since the last frame
//   idle.setMood('pleased' | 'neutral' | 'stern');   // his brows (H5). Use this in place of him.setMood.
//   idle.play('punch');                           // start one of his small acts now (see ACTS), or leave it to him
//   idle.acts = false;                            // only stand and breathe
//
// He has no skeleton. He is a tree of joints, and this file only turns those joints. Nothing on him is stiff (N2),
// and his chin stays up. It is built in layers that add up, so no part ever stops dead:
//
//   1 STANDING. He breathes with his chest and shoulders. His weight drifts slowly from one foot to the other: his
//     hips go over the foot, his chest leans back the other way and his head follows a little later.
//   2 HIS SMALL ACTS, one at a time with a pause between, never the same twice in a row:
//       look    he turns his head to one side, tilts it the other way (A4), lifts his brows, and turns back
//       punch   he lifts the punch a little, looks at it and clicks it twice
//       toes    he bends his knees a hair, rises on his toes with his chest out, and comes down with a small bounce
//       hip     he shifts the hand on his hip, elbow out and back, and settles his shoulders
//       tickets he looks down at his roll and the roll turns a notch
//     Each one starts with a small move the other way, goes a little too far and settles.
//   3 WHAT HANGS. The tie and the loose tickets are two pieces each. They hang down whatever his body does, come
//     after it late, and the end piece comes after the first.
//   4 HIS EYES. He blinks, and sometimes twice.
//   5 HIS FEET STAY ON THE FLOOR. After everything is turned, he is moved so the toes are where they were.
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
  punch: { long: 3.0, run(t, j, s, me) {
    const up = hold(t, 0.1, 0.7, 2.1, 2.9, 0.12), c = tap(t, 0.95, 0.16) + tap(t, 1.25, 0.16);
    j('shoulderR', -0.18 * up, 0, -0.14 * up); j('elbowR', -0.34 * up - 0.06 * c, 0.12 * up, 0);
    j('wristR', 0.1 * up + 0.12 * c, -0.25 * up, 0);
    me.handle += 0.3 * c;
    j('skull', 0.1 * hold(t, 0.25, 0.8, 1.6, 2.4, 0.08), -0.3 * hold(t, 0.25, 0.8, 1.6, 2.4, 0.1), 0);
    me.brow += 0.1 * (tap(t, 0.95, 0.3) + tap(t, 1.25, 0.3));
  } },
  toes: { long: 2.6, run(t, j, s, me) {
    const dip = tap(t, 0, 0.5) * 0.5 + 0.6 * Math.max(0, ring(t, 1.75, 11, 4.5)), up = hold(t, 0.35, 0.8, 1.35, 1.75, 0.1);
    me.knees += 0.1 * dip; me.toes += 0.3 * up;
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
const NAMES = Object.keys(ACTS);

export class InspectorIdle {
  constructor(him) {
    this.him = him; this.acts = true;
    this.clock = Math.random() * 20;
    const J = him.joints;
    this.J = J;
    this.rest = {};
    for (const name in J) { const r = J[name].rotation; this.rest[name] = [r.x, r.y, r.z]; }
    this.add = (name, x, y, z) => { const r = this.J[name].rotation; r.x += x; r.y += y; r.z += z; };
    this.tiltSide = Math.sign(this.rest.neck[2]) || 1;
    // the point of each foot that stays where it is: the front of the sole
    this.pins = ['footL', 'footR'].map((name) => {
      const mesh = him.parts[name], at = mesh.geometry.attributes.position;
      let low = Infinity; for (let i = 0; i < at.count; i++) low = Math.min(low, at.getY(i) + mesh.position.y);
      let best = -1, far = -Infinity;
      for (let i = 0; i < at.count; i++) if (at.getY(i) + mesh.position.y < low + 0.012 && at.getZ(i) > far) { far = at.getZ(i); best = i; }
      return { mesh, local: new Vector3().fromBufferAttribute(at, best), home: new Vector3(), now: new Vector3() };
    });
    this.base = him.figure.position.clone();
    this.where(); for (const p of this.pins) p.home.copy(p.now);
    this.axis = { roll: new Vector3(...J.roll.userData.axis).normalize(), handle: new Vector3(...J.punchHandle.userData.axis).normalize() };
    this.q = new Quaternion();
    this.rollAt = 0; this.rollWas = 0;
    this.brows = ['browL', 'browR'].map((name, i) => ({ joint: J[name], side: i === 0 ? 1 : -1, base: J[name].rotation.z, wrote: J[name].rotation.z }));
    this.act = null; this.actT = 0; this.actSide = 1; this.last = ''; this.pause = 1.5 + 2 * Math.random();
    this.blinkIn = 1 + 3 * Math.random(); this.blinkFor = 0; this.again = false;
    this.tie = { a: 0, va: 0, b: 0, vb: 0, a2: 0, va2: 0, b2: 0, vb2: 0 };
    this.strip = { a: 0, va: 0, b: 0, vb: 0, a2: 0, va2: 0, b2: 0, vb2: 0 };
    this.headZ = 0; this.headY = 0;   // his head comes after his chest
    this.was = { x: 0, y: 0, vx: 0, vy: 0 };
    this.brow = 0; this.handle = 0; this.knees = 0; this.toes = 0; this.roll = 0; this.pull = 0;
  }

  setMood(name) { this.him.setMood(name); for (const b of this.brows) { b.base = b.joint.rotation.z; b.wrote = b.base; } }
  play(name, side) { if (!ACTS[name]) return false; this.act = ACTS[name]; this.actT = 0; this.last = name; this.actSide = side || (Math.random() < 0.5 ? -1 : 1); return true; }

  // where the pins are now, in the frame he stands in
  where() {
    const g = this.him.group; g.updateMatrixWorld(true);
    for (const p of this.pins) g.worldToLocal(p.now.copy(p.local).applyMatrix4(p.mesh.matrixWorld));
  }

  update(dt) {
    dt = clamp(dt, 0, 0.1);
    const him = this.him, J = this.J, add = this.add, t = (this.clock += dt);
    for (const name in J) { if (name === 'browL' || name === 'browR') continue; const r = this.rest[name]; J[name].rotation.set(r[0], r[1], r[2]); }
    this.brow = 0; this.handle = 0; this.knees = 0; this.toes = 0; this.roll = 0; this.pull = 0;

    // ---- 1 standing: the breath
    const breath = 0.5 - 0.5 * Math.cos(t * TAU / 4.4), late = 0.5 - 0.5 * Math.cos(t * TAU / 4.4 - 0.7);
    add('waist', -0.022 * breath, 0, 0);
    add('shoulderL', 0, 0, 0.03 * late); add('shoulderR', 0, 0, -0.03 * late);
    add('elbowL', 0, 0, -0.02 * late); add('elbowR', 0, 0, 0.02 * late);
    add('neck', 0.012 * breath, 0, 0);                                   // (his head stays where it is while his chest rises)
    // ---- 1 standing: his weight drifts from foot to foot, never evenly
    const w = 0.6 * Math.sin(t * TAU / 9.3) + 0.3 * Math.sin(t * TAU / 5.1 + 1.3) + 0.1 * Math.sin(t * TAU / 2.7 + 0.4);
    const lean = 0.03 * w;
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
      if (this.actT >= this.act.long) { this.act = null; this.pause = 1.2 + 2.6 * Math.random(); }
      else this.act.run(this.actT, add, this.actSide, this);
    } else if (this.acts) {
      this.pause -= dt;
      if (this.pause < 0) { let name; do name = NAMES[Math.floor(Math.random() * NAMES.length)]; while (name === this.last); this.play(name); }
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
    him.setBlink(this.blinkFor > 0);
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
    let dx = 0, dy = 0, dz = 0;
    for (const p of this.pins) { dx += p.home.x - p.now.x; dy += p.home.y - p.now.y; dz += p.home.z - p.now.z; }
    dx /= 2; dy /= 2; dz /= 2;
    him.figure.position.x += dx; him.figure.position.y += dy; him.figure.position.z += dz;
    this.was.vx = dt > 0 ? (dx - this.was.x) / dt : 0; this.was.vy = dt > 0 ? (dy - this.was.y) / dt : 0;   // (how fast his hips move: what hangs feels it next frame)
    this.was.x = dx; this.was.y = dy;
  }
}

// a hanging thing of two pieces: the first comes after where it is pushed to, late and with a swing of its own, and
// the end comes after the first
function sway(h, dt, a, b, stiff, damp) {
  h.va += ((a - h.a) * stiff - h.va * damp) * dt; h.a += h.va * dt;
  h.vb += ((b - h.b) * stiff - h.vb * damp) * dt; h.b += h.vb * dt;
  h.va2 += ((h.a * 1.5 - h.a2) * stiff * 0.6 - h.va2 * damp * 0.7) * dt; h.a2 += h.va2 * dt;
  h.vb2 += ((h.b * 1.5 - h.b2) * stiff * 0.6 - h.vb2 * damp * 0.7) * dt; h.b2 += h.vb2 * dt;
}
