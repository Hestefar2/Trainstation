// Panning over the lobby. The lobby is one world, and the camera only moves over it (camera.js). It has places where it
// rests: one for each screen. A swipe drags the world under the finger and the camera then glides to the nearest rest.
// The camera can also be sent somewhere by the game (goTo), to show something that happens on another screen. While it
// is on its way it shows whatever lies between, so everything between two rests has to be finished too.
//   const pan = new Pan({ rests: [-6.3, 0, 6.3] });
//   pan.grab(); pan.drag(metres); pan.release(metresASecond);    // a swipe
//   pan.goTo(x, seconds);                                        // the game sends the camera
//   pan.update(dt); pan.x                                        // every frame: where the camera is
import { ACROSS } from './camera.js';

export const RESTS = [-ACROSS, 0, ACROSS];      // west, middle, east: each is one screen wide
const SWIPE = 0.38, SENT = 0.9, PAST = 0.5;     // seconds a swipe takes to settle, seconds a sent camera takes, metres the world gives past its last rest
const out = (t) => 1 - (1 - t) ** 3, inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

export class Pan {
  constructor({ rests = RESTS, x = 0 } = {}) { this.rests = rests; this.x = x; this.rest = x; this.held = false; this.glide = null; this.from = x; }
  get moving() { return this.held || !!this.glide; }
  nearest(x) { return this.rests.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); }
  grab() { this.held = true; this.glide = null; this.from = this.x; }
  // the finger has moved the camera this many metres from where it was grabbed. Past the last rest the world resists.
  drag(by) {
    if (!this.held) return;
    const lo = this.rests[0], hi = this.rests[this.rests.length - 1]; let x = this.from + by;
    if (x < lo) x = lo - PAST * (1 - 1 / (1 + (lo - x) / PAST)); if (x > hi) x = hi + PAST * (1 - 1 / (1 + (x - hi) / PAST));
    this.x = x;
  }
  // the finger lets go: on to the rest the swipe was going to, never more than one screen from where it began
  release(speed = 0) {
    if (!this.held) return; this.held = false;
    // (a fifth of a screen is enough, or a quick flick)
    const i = this.rests.indexOf(this.rest), went = this.x + speed * 0.22 - this.rest; let to = this.nearest(this.x);
    if (i >= 0) to = this.rests[Math.max(0, Math.min(this.rests.length - 1, i + (Math.abs(went) > ACROSS * 0.2 ? Math.sign(went) : 0)))];
    this.send(to, SWIPE, out); this.rest = to;
  }
  goTo(x, long = SENT) { this.held = false; this.send(x, long, inOut); if (this.rests.includes(x)) this.rest = x; }
  send(to, long, ease) { this.glide = { from: this.x, to, t: 0, long, ease }; }
  update(dt) {
    const g = this.glide; if (!g) return;
    g.t += dt; if (g.t >= g.long) { this.x = g.to; this.glide = null; } else this.x = g.from + (g.to - g.from) * g.ease(g.t / g.long);
  }
}
