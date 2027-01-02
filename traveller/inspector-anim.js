// THE TICKET INSPECTOR'S TWO ANIMATIONS: an idle and a walk, and no others (rule N1 of his Form, draft 10).
//
//   const him = makeInspector();                 // inspector/inspector.js, made by the character forms chat
//   const walker = new InspectorWalker(him);
//   walker.goTo(x, z);                            // he walks there and stands still again
//   walker.stop();                                // he stops where he is
//   walker.update(dt);                            // every frame, with the seconds since the last frame
//   walker.setMood('pleased' | 'neutral' | 'stern');   // his brows (H5). Use this in place of him.setMood.
//   walker.still, walker.x, walker.z, walker.facing, walker.speed
//
// He has no skeleton. He is rigid pieces on pivots, and this file only turns those pivots and moves him:
// the neck (head, glasses and brows), the two brows, the blade of the tie, the loose end of the ticket roll, and
// the two legs at the hip. His arms are not moved: the punch stays held up and the other hand stays on his hip (A3).
//
// THE IDLE (N2). He stands upright. Only small things move: he breathes (his trunk rises and sinks a little while his
// feet stay where they are), his head tilts to the other side now and then and back (A4), his brows lift for a
// moment (A5), and the tie and the loose tickets stir.
//
// THE WALK (N3). Slow and even, on short steps, feet turned out as they are built. He stays upright and does not
// lean into it. His legs have no knees, so each leg swings whole from the hip, like a wooden figure: the leg he
// stands on rolls from heel to toe on the ground, and the other is lifted a little at the hip, up under the tails of
// his vest, and carried forward. A FOOT ON THE GROUND NEVER SLIDES: how far he moves each frame is read off the foot
// he stands on, so his speed is what his steps give and is not a number of its own. The tie and the loose tickets swing.
//
// Nothing here makes a new object while it runs.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const turnTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export const INSPECTOR = {
  swing: 0.3,        // how far a leg swings forward and back from the hip, in radians: short steps
  steps: 1.7,        // steps a second: slow
  lift: 0.03,        // how high the foot that is carried forward clears the floor, in his own units
  sway: 0.02,        // how far he tips onto the leg he stands on, in radians
  turn: 1.6,         // how fast he turns towards where he is going, in radians a second
  ease: 0.45,        // seconds to go from standing to walking, and back
  near: 0.05,        // metres: this near, he is there
  breath: 4.2,       // seconds for one breath
  rise: 0.008,       // how far his trunk rises with a breath, in metres
};

export class InspectorWalker {
  constructor(him, { x = 0, z = 0, facing = 0 } = {}) {
    this.him = him; this.x = x; this.z = z; this.facing = facing;
    this.target = null; this.still = true; this.speed = 0;
    this.walk = 0;                  // how much he is walking: 0 standing, 1 walking
    this.phase = 0;                 // where he is in his two steps, 0 to 1. The left leg stands in the first half.
    this.clock = Math.random() * 10;
    const k = him.figure.scale.y;
    this.k = k;
    // every corner of each leg, as it is built, from its hip: to find what a leg touches the floor with
    this.legs = him.legs.map((hip, i) => {
      const mesh = him.parts[i === 0 ? 'legL' : 'legR'], at = mesh.geometry.attributes.position, n = at.count;
      const y = new Float32Array(n), zz = new Float32Array(n);
      for (let j = 0; j < n; j++) { y[j] = at.getY(j) + mesh.position.y; zz[j] = at.getZ(j) + mesh.position.z; }
      return { hip, y, z: zz, n, homeY: hip.position.y, homeX: hip.position.x, angle: 0, low: 0, lowY: 0 };
    });
    for (const leg of this.legs) this.lowest(leg, 0);
    this.floor = Math.min(this.legs[0].lowY, this.legs[1].lowY);      // (as built he may stand a hair over or under the floor: kept)
    this.neck = { x: him.neck.rotation.x, z: him.neck.rotation.z };
    this.tilt = 1; this.tiltAt = 1; this.tiltIn = 4 + 4 * Math.random();      // his head: on its own side (1) or the other (-1)
    this.brows = ['browL', 'browR'].map((name, i) => { const pivot = him.parts[name].parent; return { pivot, side: i === 0 ? 1 : -1, base: pivot.rotation.z, wrote: pivot.rotation.z }; });
    this.browUp = 0; this.browIn = 3 + 5 * Math.random();
    this.tie = { x: him.tie.rotation.x, z: him.tie.rotation.z, a: 0, va: 0, b: 0, vb: 0 };
    this.strip = { x: him.strip.rotation.x, z: him.strip.rotation.z, a: 0, va: 0, b: 0, vb: 0 };
    this.place();
  }

  // one frame further in his two steps. Standing, he is at the start of a step.
  phase0(dt, P) { this.phase = this.walk > 0 ? (this.phase + dt * P.steps / 2) % 1 : 0; return this.phase; }

  goTo(x, z) { this.target = { x, z }; }
  stop() { this.target = null; }
  setMood(name) { this.him.setMood(name); for (const b of this.brows) { b.base = b.pivot.rotation.z; b.wrote = b.base; } }

  // the lowest corner of a leg turned by `angle` at the hip (forward is a negative angle): its number, and how low it is
  lowest(leg, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    let low = 0, lowY = Infinity;
    for (let j = 0; j < leg.n; j++) { const y = leg.y[j] * c - leg.z[j] * s; if (y < lowY) { lowY = y; low = j; } }
    leg.low = low; leg.lowY = lowY + leg.homeY;
    return lowY;
  }

  update(dt) {
    dt = clamp(dt, 0, 0.1);
    const P = INSPECTOR, him = this.him, k = this.k;
    this.clock += dt;
    // ---- where he is going
    let want = 0;
    if (this.target) {
      const dx = this.target.x - this.x, dz = this.target.z - this.z, far = Math.hypot(dx, dz);
      if (far < P.near) this.target = null;
      else {
        const off = turnTo(this.facing, Math.atan2(dx, dz));
        this.facing += clamp(off, -P.turn * dt, P.turn * dt);
        // (he steps off once he nearly faces it, and his last steps get shorter so he ends on the spot)
        want = Math.abs(off) < 0.9 ? clamp(far / 0.35, 0.25, 1) : 0.25;
      }
    }
    this.walk += clamp(want - this.walk, -dt / P.ease, dt / P.ease);
    const w = smooth(this.walk);
    // ---- the legs
    const stand = this.phase0(dt, P) < 0.5 ? 0 : 1;      // the leg he stands on
    let moved = 0;
    const A = P.swing * w;
    for (let i = 0; i < 2; i++) {
      const leg = this.legs[i], u = (this.phase + (i === 0 ? 0 : 0.5)) % 1;      // 0 to 0.5 it stands, 0.5 to 1 it is carried forward
      const t = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      // standing: from forward to back at an even rate. Carried: from back to forward, eased at both ends.
      const angle = u < 0.5 ? -A + 2 * A * t : A - 2 * A * smooth(t);
      this.lowest(leg, angle);
      if (i === stand) {
        // how far the corner it stands on has gone back under him since the last frame: he goes that far forward
        const j = leg.low;
        moved = ((leg.y[j] * Math.sin(leg.angle) + leg.z[j] * Math.cos(leg.angle)) - (leg.y[j] * Math.sin(angle) + leg.z[j] * Math.cos(angle))) * k;
      }
      leg.up = u < 0.5 ? 0 : P.lift * Math.sin(Math.PI * t) * w;
      leg.angle = angle;
    }
    // he stands as high as the leg he stands on needs, and the other leg is drawn up at the hip to clear the floor
    const breath = P.rise * (0.5 - 0.5 * Math.cos(this.clock * TAU / P.breath)) * (1 - 0.6 * w);
    const up = (this.floor - this.legs[stand].lowY) * k;                   // metres the whole of him is raised
    him.figure.position.y = up + breath + P.sway * Math.abs(Math.sin(this.phase * TAU)) * w * this.legs[0].homeX * k * 2.2;      // (tipping onto a foot must not push it into the floor)
    for (let i = 0; i < 2; i++) {
      const leg = this.legs[i];
      leg.hip.rotation.x = leg.angle;
      // (the leg that is carried is held so its lowest corner is `leg.up` over the floor. The breath is taken out of both, so the feet stay down.)
      const clear = i === stand ? 0 : this.floor + leg.up - leg.lowY - up / k;
      leg.hip.position.y = leg.homeY + clear - breath / k;
    }
    // ---- moving him (as he slows to a stand his steps shrink, and he goes on exactly as far as the foot says)
    this.x += Math.sin(this.facing) * moved; this.z += Math.cos(this.facing) * moved;
    this.speed = dt > 0 ? moved / dt : 0;
    this.still = this.walk === 0;
    // ---- his trunk: upright. It tips a little onto the leg he stands on.
    const beat = Math.sin(this.phase * TAU);
    him.figure.rotation.z = -P.sway * beat * w;
    him.figure.rotation.x = 0;
    // ---- his head: it tilts to the other side now and then, and back (A4). Walking, it stays level against the sway.
    this.tiltIn -= dt;
    if (this.tiltIn < 0) { this.tilt = -this.tilt; this.tiltIn = this.tilt < 0 ? 1.6 + 1.5 * Math.random() : 5 + 6 * Math.random(); }
    this.tiltAt += clamp(this.tilt - this.tiltAt, -dt / 0.5, dt / 0.5);
    const tilt = -1 + 2 * smooth((this.tiltAt + 1) / 2);
    him.neck.rotation.z = this.neck.z * tilt + P.sway * beat * w * 0.8;
    him.neck.rotation.x = this.neck.x + 0.012 * Math.sin(this.clock * TAU / P.breath + 1) + 0.015 * Math.sin(this.phase * 2 * TAU) * w;
    him.neck.rotation.y = 0.05 * (1 - tilt) * 0.5;
    // ---- his brows: they lift for a moment now and then (A5), on top of the mood they are in
    this.browIn -= dt;
    if (this.browIn < -0.7) this.browIn = 4 + 6 * Math.random();
    const lift = this.browIn < 0 ? Math.sin(Math.PI * clamp(-this.browIn / 0.7, 0, 1)) : 0;
    this.browUp = 0.12 * lift + 0.03 * (1 - tilt) * 0.5;
    for (const b of this.brows) {
      if (b.pivot.rotation.z !== b.wrote) b.base = b.pivot.rotation.z;      // (someone set his mood: that is what he goes on from)
      b.wrote = b.pivot.rotation.z = b.base + this.browUp * b.side;
    }
    // ---- the tie and the loose tickets hang from one point each and swing: pushed by his steps, stirred by the air when he stands
    const air = 0.03 * Math.sin(this.clock * 1.3) + 0.02 * Math.sin(this.clock * 2.9 + 1);
    hang(this.tie, dt, 0.16 * beat * w + air, 0.1 * Math.sin(this.phase * 2 * TAU + 0.6) * w + 0.6 * air, 38, 5);
    him.tie.rotation.z = this.tie.z + this.tie.a; him.tie.rotation.x = this.tie.x + this.tie.b;
    hang(this.strip, dt, 0.1 * beat * w - air, 0.12 * Math.sin(this.phase * 2 * TAU + 1.4) * w + 0.8 * air, 26, 3.5);
    him.strip.rotation.z = this.strip.z + this.strip.a; him.strip.rotation.x = this.strip.x + this.strip.b;
    this.place();
  }

  place() { const g = this.him.group; g.position.x = this.x; g.position.z = this.z; g.rotation.y = this.facing; }
}

// a hanging thing follows where it is pushed to, late and with a little swing of its own (a spring)
function hang(h, dt, a, b, stiff, damp) {
  h.va += ((a - h.a) * stiff - h.va * damp) * dt; h.a += h.va * dt;
  h.vb += ((b - h.b) * stiff - h.vb * damp) * dt; h.b += h.vb * dt;
}
