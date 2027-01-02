// The things that stand in the lobby, two of each: fountain, bench, lamp, clock, board, luggage. FORM.md says what each must be.
// Metres, y up, the foot at 0, the front towards +z. makeThing(name, textures) gives
//   { group, triangles, height, solid, thin(on), tick(seconds), setTime(hours, minutes) }
// solid is what nobody can stand on, exactly the shadow: { x, z, r } a circle, or { x, z, w, d } a box.
// Call tick every frame for the fountains. setTime is for the clocks.
import * as T from 'three';
import { V, Batch, net } from '../trees/trees.js';
import { fit } from '../hitbox.js';

export const KINDS = { fountain: ['engine-fountain', 'fish-fountain'], bench: ['park-bench', 'twin-bench'], lamp: ['lantern', 'twin-lamp'],
  clock: ['drum-clock', 'house-clock'], board: ['easel', 'timetable'], luggage: ['trolley', 'pile'],
  spare: ['wheel-bench'] };      // kept for a minigame or something else, not for the lobby
export const TEXTURES = ['stone-carved', 'water-fall', 'water-splash', 'water', 'brass', 'iron-black', 'iron-green', 'bench-slats', 'engine-wheel-small', 'wheel', 'clock-face', 'boards-brown', 'roof-tiles',
  'chalkboard', 'timetable-sheet', 'flat-wagon-deck', 'leather-brown', 'leather-green', 'leather-maroon', 'leather-strap', 'luggage-labels', 'sacking', 'crate-side-brace', 'crate-top', 'poster-seaside'];

const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
const GLOW = lin('#F8DC7A').map((v) => v * 1.5), INK = lin('#2E1C14'), RED = lin('#CF4630'), CREAM = lin('#F2EDDA');

// The kit: one Batch for each texture, a place to build at (at), and a few shapes. Textures keep 32 pixels to the metre.
class Kit {
  constructor(tex) { this.tex = tex; this.b = {}; this.m = new T.Matrix4(); }
  batch(name) { return this.b[name] || (this.b[name] = new Batch()); }
  at([x, y, z], [rx, ry, rz], build) {            // build something moved and turned
    const old = this.m; this.m = old.clone().multiply(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)));
    build(); this.m = old;
  }
  size(name) { const i = this.tex[name]?.image; return i ? [i.width / 32, i.height / 32] : [1, 1]; }
  put(p, u, v, s) {                               // darker near the ground (never on something that glows)
    const q = p.clone().applyMatrix4(this.m), f = s.glow ? 1 : 0.68 + 0.32 * Math.min(1, Math.max(0, q.y) / 0.7), c = s.length === 3 ? s : Array(3).fill(s.length ? s[0] : s);
    return { p: q, u, v, s: c.map((k) => k * f) };
  }
  face(name, a, b, c, d, { s = 1, fit = false, turn = false, lay = [0, 0] } = {}) {   // a b c d anticlockwise from the bottom left
    const [tw, th] = this.size(name), w = a.distanceTo(b), h = a.distanceTo(d), B = this.batch(name);
    let U = fit ? 1 : w / (turn ? th : tw), W = fit ? 1 : h / (turn ? tw : th); const [x, y] = lay;
    const uv = [[x, y], [x + U, y], [x + U, y + W], [x, y + W]].map(([u, v]) => (turn ? [v, u] : [u, v]));
    const q = [a, b, c, d].map((p, i) => this.put(p, ...uv[i], s)); B.quad(q[0], q[1], q[2], q[3]);
  }
  // a box standing on y. top: [width, depth] share at the top, for taper. skip: sides to leave out. names/opts per side.
  box(name, [x, y, z], [w, h, d], { top = [1, 1], s = 1, fit = false, turn = false, sides = {}, skip = '' } = {}) {
    const X = w / 2, Z = d / 2, tx = X * top[0], tz = Z * top[1], y1 = y + h;
    const P = (sx, sz, up) => V(x + sx * (up ? tx : X), up ? y1 : y, z + sz * (up ? tz : Z));
    const F = { front: [P(-1, 1, 0), P(1, 1, 0), P(1, 1, 1), P(-1, 1, 1)], back: [P(1, -1, 0), P(-1, -1, 0), P(-1, -1, 1), P(1, -1, 1)], right: [P(1, 1, 0), P(1, -1, 0), P(1, -1, 1), P(1, 1, 1)],
      left: [P(-1, -1, 0), P(-1, 1, 0), P(-1, 1, 1), P(-1, -1, 1)], top: [P(-1, 1, 1), P(1, 1, 1), P(1, -1, 1), P(-1, -1, 1)], under: [P(-1, -1, 0), P(1, -1, 0), P(1, 1, 0), P(-1, 1, 0)] };
    for (const [k, c] of Object.entries(F)) if (!skip.includes(k) && (k !== 'under' || y > 0.05)) this.face(sides[k] || name, ...c, { s: k === 'under' ? [].concat(s).map((v) => v * 0.5) : s, fit: fit || !!sides[k], turn });
  }
  // something turned on a lathe: rings [y, radius, shade?] from the bottom up, with n sides
  lathe(name, rings, { n = 8, at = [0, 0], turn = 0, s = 1, reps = 0, smoothU = false, lid = true, stretch = [1, 1] } = {}) {
    const [tw, th] = this.size(name), B = this.batch(name), most = Math.max(...rings.map((r) => r[1])), R = reps || Math.max(1, Math.round(most * 2 * Math.PI / tw)); let v = 0;
    const ring = ([y, r, k = 1], v0) => Array.from({ length: n + 1 }, (_, i) => { const a = turn + i / n * Math.PI * 2; return this.put(V(at[0] + Math.sin(a) * r * stretch[0], y, at[1] + Math.cos(a) * r * stretch[1]), i / n * R, v0, [].concat(s).map((c) => c * k)); });
    for (let j = 0; j + 1 < rings.length; j++) {
      const len = Math.hypot(rings[j + 1][0] - rings[j][0], rings[j + 1][1] - rings[j][1]) / th, a = ring(rings[j], v), b = ring(rings[j + 1], v + len); v += len;
      for (let i = 0; i < n; i++) if (rings[j + 1][1] < 0.001) B.tri(a[i], a[i + 1], b[i]); else if (rings[j][1] < 0.001) B.tri(a[i], b[i + 1], b[i]); else B.quad(a[i], a[i + 1], b[i + 1], b[i]);
    }
    const [ty, tr, tk = 1] = rings[rings.length - 1]; if (lid && tr > 0.001) this.disc(name, [at[0], ty, at[1]], tr, { n, turn, s: [].concat(s).map((c) => c * tk), stretch });
  }
  disc(name, [x, y, z], r, { n = 8, turn = 0, s = 1, fit = false, stretch = [1, 1] } = {}) {   // flat, facing up
    const [tw, th] = this.size(name), B = this.batch(name), c = (i) => { const a = turn + i / n * Math.PI * 2, dx = Math.sin(a) * r * stretch[0], dz = Math.cos(a) * r * stretch[1]; return this.put(V(x + dx, y, z + dz), fit ? 0.5 + Math.sin(a) / 2 : dx / tw, fit ? 0.5 - Math.cos(a) / 2 : -dz / th, s); };
    const m = this.put(V(x, y, z), fit ? 0.5 : 0, fit ? 0.5 : 0, s); for (let i = 0; i < n; i++) B.tri(m, c(i), c(i + 1));
  }
  wheel(name, [x, y, z], r, w, { n = 10, rim = 'iron-black' } = {}) {       // a wheel that faces left and right
    this.at([x, y, z], [0, 0, -Math.PI / 2], () => { this.lathe(rim, [[-w / 2, r], [w / 2, r]], { n, lid: false }); this.disc(name, [0, w / 2, 0], r, { n, fit: true }); });
    this.at([x, y, z], [0, 0, Math.PI / 2], () => this.disc(name, [0, w / 2, 0], r, { n, fit: true }));
  }
  tube(name, pts, { n = 5, s = 1 } = {}) {         // a bar along points [x, y, z, radius]
    const B = this.batch(name), [tw, th] = this.size(name), P = pts.map((p) => V(p[0], p[1], p[2])); let v = 0;
    const rows = pts.map((p, j) => {
      const dir = P[Math.min(j + 1, P.length - 1)].clone().sub(P[Math.max(j - 1, 0)]).normalize(), side = Math.abs(dir.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1);
      const a = side.clone().cross(dir).normalize(), b = dir.clone().cross(a).normalize(); if (j) v += P[j].distanceTo(P[j - 1]) / th;
      return Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return this.put(P[j].clone().addScaledVector(a, Math.cos(t) * p[3]).addScaledVector(b, Math.sin(t) * p[3]), i / n, v, s); });
    });
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) B.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
  }
  ribbon(name, pts, w, { s = 1.1, twist = 0 } = {}) {   // a strip of falling water along points, seen from both sides
    const B = this.batch(name), [tw, th] = this.size(name); let v = 0;
    const rows = pts.map(([x, y, z], j) => { if (j) v -= Math.hypot(x - pts[j - 1][0], y - pts[j - 1][1], z - pts[j - 1][2]) / th; const k = w * (1 + j * 0.12) / 2, c = Math.cos(twist) * k, d = Math.sin(twist) * k; return [this.put(V(x - c, y, z - d), 0, v, s), this.put(V(x + c, y, z + d), w / tw, v, s)]; });
    for (let j = 0; j + 1 < rows.length; j++) B.quad(rows[j + 1][0], rows[j + 1][1], rows[j][1], rows[j][0]);
  }
}

const BUILD = {
  // ---------------------------------------------------------------- fountains
  'engine-fountain'(k) {
    const st = 'stone-carved';
    k.lathe(st, [[0, 1.15, 0.8], [0.1, 1.15], [0.16, 1.03, 0.8], [0.4, 1.06], [0.44, 1.14], [0.55, 1.14]], { n: 12, turn: 0.1, lid: false });
    k.lathe(st, [[0.55, 1.14, 1.12], [0.55, 0.94, 1.12], [0.38, 0.92, 0.6]], { n: 12, turn: 0.1, lid: false });
    k.disc('water', [0, 0.42, 0], 0.93, { n: 12, turn: 0.1, s: 1.15 });
    k.lathe(st, [[0.38, 0.34, 0.7], [0.56, 0.2], [0.98, 0.17], [1.08, 0.24, 0.7], [1.2, 0.56], [1.3, 0.58]], { n: 8, lid: false });
    k.lathe(st, [[1.3, 0.58, 1.12], [1.3, 0.47, 1.12], [1.22, 0.45, 0.6]], { n: 8, lid: false }); k.disc('water', [0, 1.25, 0], 0.46, { n: 8, s: 1.2 });
    for (let i = 0; i < 5; i++) { const a = 0.5 + i * Math.PI * 2 / 5, x = Math.sin(a), z = Math.cos(a); k.ribbon('water-fall', [[x * 0.56, 1.3, z * 0.56], [x * 0.68, 1.16, z * 0.68], [x * 0.74, 0.43, z * 0.74]], 0.34, { twist: -a }); k.disc('water-splash', [x * 0.72, 0.44, z * 0.72], 0.25, { n: 6, fit: true, s: 1.2 }); }
    k.lathe(st, [[1.2, 0.3, 0.7], [1.4, 0.25]], { n: 6 });
    k.at([0, 1.4, 0], [0, 0.5, 0], () => {          // the brass engine, far too fat for its length
      const b = 'brass';
      k.box('iron-black', [0, 0.05, 0], [0.24, 0.08, 0.58], { s: 1.2 });
      for (const sx of [-1, 1]) for (const z of [-0.17, 0.1]) k.wheel('engine-wheel-small', [sx * 0.175, 0.1, z], 0.115, 0.06, { n: 8, rim: b });
      k.at([0, 0.27, -0.06], [Math.PI / 2, 0, 0], () => k.lathe(b, [[0, 0.15], [0.3, 0.16], [0.34, 0.11]], { n: 7 }));
      k.box(b, [0, 0.12, -0.19], [0.32, 0.34, 0.24], { s: 0.95 }); k.box('iron-black', [0, 0.46, -0.19], [0.4, 0.05, 0.32], { top: [0.8, 0.8], s: 1.3 });
      k.lathe(b, [[0.38, 0.05], [0.52, 0.06], [0.58, 0.11], [0.62, 0.1]], { n: 6, at: [0, 0.16], s: 1.05 }); k.lathe(b, [[0.4, 0.06], [0.48, 0.05], [0.51, 0]], { n: 5, at: [0, 0] });
      for (let i = 0; i < 4; i++) { const a = 0.4 + i * Math.PI / 2, x = Math.sin(a), z = Math.cos(a); k.ribbon('water-fall', [[x * 0.02, 0.6, 0.16 + z * 0.02], [x * 0.1, 0.74, 0.16 + z * 0.1], [x * 0.23, 0.66, 0.16 * 0.9 + z * 0.23], [x * 0.34, 0.2, 0.1 + z * 0.3], [x * 0.38, -0.14, 0.06 + z * 0.32]], 0.1, { twist: -a }); }
    });
    return { round: true, height: 2.14 };
  },
  'fish-fountain'(k) {
    const st = 'stone-carved', t = Math.PI / 10;
    k.lathe(st, [[0, 1.0, 0.8], [0.1, 1.0], [0.15, 0.89, 0.8], [0.34, 0.91], [0.38, 0.99], [0.48, 0.99]], { n: 10, turn: t, lid: false });
    k.lathe(st, [[0.48, 0.99, 1.12], [0.48, 0.81, 1.12], [0.32, 0.79, 0.6]], { n: 10, turn: t, lid: false }); k.disc('water', [0, 0.36, 0], 0.8, { n: 10, turn: t, s: 1.15 });
    k.lathe(st, [[0.3, 0.36, 0.7], [0.56, 0.3]], { n: 6, at: [0, -0.28] });
    k.at([0, 0.56, -0.28], [0, 0.35, 0], () => {    // the fish: on its tail, belly out, mouth open to the sky
      const rows = [[0, 0.02, -0.02, 0.11, 0.1], [0.16, 0, -0.06, 0.13, 0.13], [0.42, 0, 0, 0.27, 0.27], [0.72, 0, 0.08, 0.33, 0.32], [0.98, 0, 0.17, 0.25, 0.25], [1.12, 0, 0.26, 0.15, 0.13]], n = 7, B = k.batch(st);
      const ring = ([y, x, z, a, b], j) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * Math.PI * 2; return k.put(V(x + Math.sin(q) * a, y + Math.cos(q) * b * (j > 2 ? -0.35 : 0), z + Math.cos(q) * b), i / n, j * 0.15, j === 5 ? 1.15 : 1.02); });
      const R = rows.map(ring); for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) B.quad(R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i]);
      const m = k.put(V(0, 1.06, 0.24), 0.5, 0.9, 0.3); for (let i = 0; i < n; i++) B.tri(m, { ...R[5][i], s: [0.35, 0.35, 0.35] }, { ...R[5][i + 1], s: [0.35, 0.35, 0.35] });
      const fin = (a, b, c) => { const q = [a, b, c].map((p) => k.put(V(...p), p[0], p[1], 0.92)); B.tri(q[0], q[1], q[2]); B.tri(q[0], q[2], q[1]); };
      fin([0.28, 0.72, 0.08], [0.56, 0.5, 0.02], [0.27, 0.42, 0]); fin([-0.28, 0.72, 0.08], [-0.27, 0.42, 0], [-0.56, 0.54, 0.02]);
      fin([0, 1.0, -0.06], [0, 0.78, -0.42], [0, 0.4, -0.24]); fin([0, 0.12, -0.05], [0.36, -0.02, -0.16], [0.1, 0.2, -0.04]); fin([0, 0.12, -0.05], [-0.1, 0.2, -0.04], [-0.36, -0.02, -0.16]);
      for (const sx of [-1, 1]) k.at([sx * 0.235, 0.92, 0.24], [0.25, sx * 0.95, 0], () => { k.at([0, 0, 0], [Math.PI / 2, 0, 0], () => { k.lathe(st, [[0, 0.09], [0.05, 0.075]], { n: 6, s: 1.25 }); k.disc('iron-black', [0, 0.055, 0], 0.045, { n: 5, s: 0.6 }); }); });
    });
    k.ribbon('water-fall', [[0.09, 1.66, 0.0], [0.13, 1.79, 0.14], [0.17, 1.74, 0.3], [0.22, 1.34, 0.46], [0.25, 0.37, 0.56]], 0.16, {}); k.ribbon('water-fall', [[0.09, 1.66, 0.0], [0.13, 1.8, 0.14], [0.17, 1.75, 0.3], [0.22, 1.35, 0.46], [0.25, 0.37, 0.56]], 0.14, { twist: 1.3 });
    k.disc('water-splash', [0.25, 0.38, 0.52], 0.27, { n: 6, fit: true, s: 1.2 });
    return { round: true, height: 1.82 };
  },
  // ---------------------------------------------------------------- benches
  'park-bench'(k) {
    const g = 'iron-green';
    for (const sx of [-1, 1]) {
      k.box(g, [sx * 0.82, 0, 0.0], [0.13, 0.42, 0.66], { top: [0.8, 0.8] }); k.box(g, [sx * 0.82, 0.42, -0.2], [0.11, 0.5, 0.12], { top: [1, 0.7] });
      k.at([sx * 0.82, 0.64, 0.02], [0.08, 0, 0], () => k.box(g, [0, 0, 0], [0.13, 0.07, 0.5], { s: 1.15 })); k.box(g, [sx * 0.82, 0.42, 0.18], [0.09, 0.23, 0.09]);
    }
    k.box('boards-brown', [0, 0, 0], [1.54, 0.38, 0.6], { s: 0.42 });                    // dark under the seat: no room there
    k.at([0, 0.42, 0.03], [0.05, 0, 0], () => k.box('bench-slats', [0, 0, 0], [1.56, 0.08, 0.6], { s: 1.05, sides: { front: 'boards-brown', back: 'boards-brown' } }));
    k.at([0, 0.44, -0.2], [-0.2, 0, 0], () => {      // the back: five boards that rise in the middle like a hill
      [[-0.62, 0.48, 0.54], [-0.31, 0.58, 0.64], [0, 0.64, 0.64], [0.31, 0.64, 0.58], [0.62, 0.54, 0.48]].forEach(([x, l, r]) => {
        const a = x - 0.155, b = x + 0.155, f = [V(a, 0, 0.035), V(b, 0, 0.035), V(b, r, 0.035), V(a, l, 0.035)], h = f.map((p) => V(p.x, p.y, -0.035));
        k.face('bench-slats', ...f, { s: 1.08 }); k.face('bench-slats', h[1], h[0], h[3], h[2], { s: 0.9 }); k.face('bench-slats', f[3], f[2], h[2], h[3], { s: 1.2 });
      });
    });
    return { round: false, height: 1.06 };
  },
  'twin-bench'(k) {                       // a seat for two: two round humps, and an iron arm between them
    const g = 'iron-green', wood = { front: 'boards-brown', back: 'boards-brown' };
    for (const sx of [-1, 0, 1]) {
      const x = sx * 0.82, w = sx ? 0.13 : 0.1;
      if (sx) { k.box(g, [x, 0, 0], [w, 0.42, 0.66], { top: [0.8, 0.8] }); k.box(g, [x, 0.42, -0.2], [0.11, 0.3, 0.12], { top: [1, 0.8] }); }
      k.box(g, [x, 0.42, 0.14], [w * 0.7, 0.2, 0.09]); k.box(g, [x, 0.62, -0.02], [w, 0.07, 0.4], { s: 1.15 });
      k.at([x, 0.63, 0.19], [0, 0, 0], () => { k.at([0, 0, 0], [0, 0, -Math.PI / 2], () => k.lathe(g, [[-w * 0.6, 0.09], [w * 0.6, 0.09]], { n: 8, s: 1.1 })); k.at([0, 0, 0], [0, 0, Math.PI / 2], () => k.disc(g, [0, w * 0.6, 0], 0.09, { n: 8, s: 1.1 })); });   // the arm ends in a curl
    }
    k.box('boards-brown', [0, 0, 0], [1.54, 0.38, 0.6], { s: 0.42 });
    k.at([0, 0.42, 0.03], [0.05, 0, 0], () => k.box('bench-slats', [0, 0, 0], [1.56, 0.08, 0.6], { s: 1.05, sides: wood }));
    k.at([0, 0.44, -0.2], [-0.2, 0, 0], () => {
      const at = [-0.38, -0.22, 0, 0.22, 0.38], high = [0.36, 0.56, 0.64, 0.56, 0.36];
      for (const c of [-0.39, 0.39]) for (let i = 0; i < 4; i++) {
        const a = c + at[i], b = c + at[i + 1], l = high[i], r = high[i + 1];
        const f = [V(a, 0, 0.035), V(b, 0, 0.035), V(b, r, 0.035), V(a, l, 0.035)], h = f.map((p) => V(p.x, p.y, -0.035));
        k.face('bench-slats', ...f, { s: 1.08 }); k.face('bench-slats', h[1], h[0], h[3], h[2], { s: 0.9 }); k.face('boards-brown', f[3], f[2], h[2], h[3], { s: 1.3 });
      }
      k.box(g, [0, 0, 0], [0.09, 0.44, 0.1], { s: 1.05 }); k.lathe('brass', [[0.43, 0.06], [0.5, 0.07], [0.56, 0]], { n: 6 });
    });
    return { round: false, height: 1.07 };
  },
  'wheel-bench'(k) {
    for (const sx of [-1, 1]) k.wheel('engine-wheel-small', [sx * 0.8, 0.42, 0], 0.42, 0.13, { n: 12 });
    k.box('iron-black', [0, 0, 0], [1.46, 0.35, 0.72], { s: 0.5, skip: 'top' });
    k.tube('iron-black', [[-0.9, 0.42, 0, 0.05], [0.9, 0.42, 0, 0.05]], { s: 1.3 });
    k.box('flat-wagon-deck', [0, 0.36, 0.0], [1.46, 0.17, 0.78], { s: 1.15 });
    k.box('brass', [0, 0.35, 0.0], [0.1, 0.19, 0.8], { s: 1 });
    return { round: false, height: 0.84 };
  },
  // ---------------------------------------------------------------- lamps
  lantern(k) {
    const g = 'iron-green';
    k.lathe(g, [[0, 0.34, 0.85], [0.1, 0.34], [0.16, 0.25, 0.8], [0.46, 0.17], [0.54, 0.2, 1.1], [0.6, 0.11], [1.5, 0.075], [1.56, 0.14, 1.1], [1.62, 0.13]], { n: 8 });
    const glass = Object.assign([...GLOW], { glow: 1 });
    k.lathe('plain', [[1.62, 0.15], [2.1, 0.27]], { n: 4, turn: Math.PI / 4, s: glass, lid: false });
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(a), z = Math.cos(a); k.tube(g, [[x * 0.155, 1.6, z * 0.155, 0.03], [x * 0.28, 2.12, z * 0.28, 0.03]], { n: 4 }); }
    k.lathe(g, [[2.08, 0.33, 0.6], [2.13, 0.34, 1.1], [2.34, 0.16, 1], [2.4, 0.12, 1.1], [2.58, 0]], { n: 4, turn: Math.PI / 4 }); k.lathe('brass', [[2.52, 0.05], [2.6, 0.07], [2.68, 0]], { n: 5 });
    return { round: true, height: 2.68 };
  },
  'twin-lamp'(k) {
    const g = 'iron-black', globe = Object.assign([...GLOW], { glow: 1 });
    k.lathe(g, [[0, 0.46, 0.9], [0.09, 0.46, 1.2], [0.15, 0.3], [0.4, 0.17], [0.47, 0.21, 1.3], [0.53, 0.11], [1.5, 0.08, 1.2], [1.72, 0.1, 1.3]], { n: 8, s: 1.25 });
    k.tube(g, [[-0.27, 1.9, 0, 0.05], [-0.25, 1.68, 0, 0.05], [0, 1.58, 0, 0.065], [0.25, 1.66, 0, 0.05], [0.27, 1.78, 0, 0.05]], { s: 1.35 });
    for (const [x, y] of [[-0.25, 1.86], [0.25, 1.74]]) { k.lathe('brass', [[y, 0.11], [y + 0.07, 0.13]], { n: 6, at: [x, 0] }); k.lathe('plain', [[y + 0.05, 0.11, 0.8], [y + 0.17, 0.2, 0.95], [y + 0.31, 0.19], [y + 0.42, 0.09, 1.05]], { n: 7, at: [x, 0], s: globe }); k.lathe('brass', [[y + 0.41, 0.08], [y + 0.5, 0]], { n: 5, at: [x, 0] }); }
    return { round: true, height: 2.36 };
  },
  // ---------------------------------------------------------------- clocks
  'drum-clock'(k) {
    const g = 'iron-green';
    k.lathe(g, [[0, 0.58, 0.85], [0.14, 0.58, 1.1], [0.2, 0.42, 0.8], [0.5, 0.26], [0.6, 0.31, 1.1], [0.67, 0.18], [1.24, 0.14], [1.32, 0.24, 1.1]], { n: 10 });
    k.at([0, 1.84, 0], [Math.PI / 2, 0, 0], () => k.lathe(g, [[-0.19, 0.5, 0.9], [-0.19, 0.58, 1.1], [0.19, 0.58, 1.1], [0.19, 0.5, 0.9]], { n: 14, lid: false }));
    for (const r of [0, Math.PI]) k.at([0, 1.84, 0], [0, r, 0], () => k.at([0, 0, 0.16], [Math.PI / 2, 0, 0], () => k.disc('clock-face', [0, 0, 0], 0.52, { n: 14, fit: true, s: 1.12 })));
    k.lathe('brass', [[2.38, 0.16], [2.46, 0.1], [2.54, 0.12], [2.64, 0]], { n: 6 });
    return { round: true, height: 2.64, hands: [[0, 1.84, 0.18, 0, 0.5], [0, 1.84, -0.18, Math.PI, 0.5]] };
  },
  'house-clock'(k) {
    const b = 'boards-brown';
    k.box('stone-carved', [0, 0, 0], [1.06, 0.2, 0.76], { top: [0.9, 0.86], s: 0.95 }); k.box(b, [0, 0.2, 0], [0.56, 1.1, 0.4], { top: [1.18, 1.14], s: 1.05 });
    k.box('poster-seaside', [0, 0.34, 0.22], [0.44, 0.72, 0.03], { s: 1.05, fit: true, skip: 'left right top under back' });
    k.box(b, [0, 1.3, 0], [0.96, 0.96, 0.5], { top: [1.03, 1.06], s: 1.18 });
    for (const r of [0, Math.PI]) k.at([0, 1.77, 0], [0, r, 0], () => k.at([0, 0, 0.275], [Math.PI / 2, 0, 0], () => { k.lathe('brass', [[-0.03, 0.47], [0.01, 0.46]], { n: 12, lid: false }); k.disc('clock-face', [0, 0.005, 0], 0.45, { n: 12, fit: true, s: 1.12 }); }));
    const E = 0.54, D = 0.37, y = 2.2, top = 2.74, lean = 0.06, L = V(-E, y, D), R = V(E, y, D), l = V(-E, y, -D), q = V(E, y, -D), tl = V(lean, top, D), tb = V(lean, top, -D);   // the roof leans a little to one side
    k.face('roof-tiles', R, q, tb, tl, { s: 1.1 }); k.face('roof-tiles', l, L, tl, tb, { s: 1.1 }); k.face(b, l, q, R, L, { s: 0.4 });
    const B = k.batch(b); B.tri(k.put(L, 0, 0, 1.1), k.put(R, 0.55, 0, 1.1), k.put(tl, 0.28, 0.27, 1.1)); B.tri(k.put(q, 0, 0, 1), k.put(l, 0.55, 0, 1), k.put(tb, 0.28, 0.27, 1));
    return { round: false, height: 2.74, hands: [[0, 1.77, 0.3, 0, 0.44], [0, 1.77, -0.3, Math.PI, 0.44]] };
  },
  // ---------------------------------------------------------------- boards
  easel(k) {
    const w = 'boards-brown';
    k.at([0, 0, 0.27], [-0.17, 0, 0], () => {
      for (const sx of [-1, 1]) k.at([sx * 0.66, 0, 0], [0, 0, sx * 0.05], () => k.box(w, [0, 0, 0], [0.12, 1.62, 0.1], { s: 1.15 }));
      k.box('chalkboard', [0, 0.44, 0.02], [1.42, 1.0, 0.08], { fit: true, s: 1.15, sides: { top: w, left: w, right: w, back: w } }); k.box(w, [0, 0.4, 0.07], [1.46, 0.08, 0.14], { s: 1.2 });
    });
    for (const sx of [-1, 1]) k.at([sx * 0.5, 0, -0.34], [0.2, 0, 0], () => k.box(w, [0, 0, 0], [0.1, 1.4, 0.09], { s: 0.8 }));
    k.at([0, 0, 0], [0, 0, 0], () => k.box('crate-side-brace', [0, 0, -0.04], [1.4, 0.4, 0.66], { s: 0.8, fit: true, sides: { top: 'crate-top' } }));   // a box that fills the ground under it
    return { round: false, height: 1.62 };
  },
  timetable(k) {
    const g = 'iron-green';
    for (const sx of [-1, 1]) { k.box(g, [sx * 0.82, 0, 0], [0.34, 0.24, 0.5], { top: [0.7, 0.7] }); k.box(g, [sx * 0.82, 0.24, 0], [0.17, 1.66, 0.17], { top: [0.85, 0.85] }); k.lathe('brass', [[1.9, 0.08], [1.97, 0.1], [2.06, 0]], { n: 5, at: [sx * 0.82, 0] }); }
    k.box('stone-carved', [0, 0, 0], [1.36, 0.16, 0.44], { s: 0.9 }); k.box(g, [0, 0.16, 0], [1.5, 0.28, 0.12], { s: 0.7 });
    k.box(g, [0, 0.4, 0], [1.56, 1.36, 0.14], { sides: { front: 'timetable-sheet', back: 'timetable-sheet' }, s: 1.12 });
    k.face('roof-tiles', V(-0.96, 1.8, 0.27), V(0.96, 1.8, 0.27), V(0.9, 2.16, 0), V(-0.9, 2.12, 0), { s: 1.1 }); k.face('roof-tiles', V(0.96, 1.8, -0.27), V(-0.96, 1.8, -0.27), V(-0.9, 2.12, 0), V(0.9, 2.16, 0), { s: 1.0 });
    k.face(g, V(-0.96, 1.8, -0.27), V(0.96, 1.8, -0.27), V(0.96, 1.8, 0.27), V(-0.96, 1.8, 0.27), { s: 0.4 });
    for (const sx of [-1, 1]) { const q = [V(sx * 0.96, 1.8, sx * 0.27), V(sx * 0.96, 1.8, -sx * 0.27), V(sx * 0.9, 2.14, 0)].map((p) => k.put(p, p.z, p.y, 1)); k.batch(g).tri(...q); }
    return { round: false, height: 2.16 };
  },
  // ---------------------------------------------------------------- luggage
  trolley(k) {
    const case_ = (leather, [x, y, z], [w, h, d], yaw, roll, label) => k.at([x, y, z], [0, yaw, roll], () => {
      k.box(leather, [0, 0, 0], [w, h, d], { top: [0.97, 0.95], s: 1.15 });
      for (const sx of [-1, 1]) k.box('leather-strap', [sx * w * 0.28, -0.005, 0], [0.07, h + 0.02, d + 0.02], { s: 0.8 });
      k.box('brass', [0, h * 0.55, d / 2 - 0.01], [0.1, 0.07, 0.03]); if (label) k.face('luggage-labels', V(-0.1 - w * 0.1, h * 0.08, d / 2 + 0.012), V(w * 0.24, h * 0.08, d / 2 + 0.012), V(w * 0.24, h * 0.8, d / 2 + 0.005), V(-0.1 - w * 0.1, h * 0.8, d / 2 + 0.005), { fit: true, s: 1.15 });
    });
    for (const sx of [-1, 1]) for (const z of [-0.375, 0.375]) k.at([sx * 0.5, 0.19, z], [0, Math.PI / 2, 0], () => k.wheel('wheel', [0, 0, 0], 0.19, 0.08, { n: 8 }));
    k.box('iron-black', [0, 0, 0], [1.38, 0.27, 0.68], { s: 0.5, skip: 'top' }); k.box('flat-wagon-deck', [0, 0.27, 0], [1.44, 0.11, 0.8], { s: 1.15 });
    k.tube('iron-green', [[-0.67, 0.36, -0.3, 0.045], [-0.71, 1.08, -0.3, 0.045], [-0.71, 1.08, 0.3, 0.045], [-0.67, 0.36, 0.3, 0.045]], { s: 1.15 });
    case_('leather-maroon', [0.06, 0.38, 0.0], [1.06, 0.34, 0.62], 0.05, 0, true); case_('leather-brown', [0.0, 0.72, 0.02], [0.86, 0.28, 0.54], -0.14, 0.05, false); case_('leather-green', [0.1, 1.02, 0], [0.62, 0.24, 0.44], 0.22, -0.07, true);
    k.lathe('sacking', [[1.25, 0.2, 1], [1.43, 0.21, 1.15], [1.45, 0.17, 1.2]], { n: 8, at: [0.06, 0], s: 1.15 }); k.lathe('leather-strap', [[1.31, 0.215], [1.36, 0.215]], { n: 8, at: [0.06, 0], lid: false });
    return { round: false, height: 1.45 };
  },
  pile(k) {
    k.at([0, 0, -0.26], [0, 0.02, 0], () => {      // the trunk, with a rounded lid
      k.box('leather-brown', [0, 0, 0], [1.44, 0.46, 0.5], { top: [1.03, 1.04], s: 1.15 });
      const X = 0.74, pts = [[0.27, 0.46], [0.22, 0.62], [0, 0.7], [-0.22, 0.62], [-0.27, 0.46]];
      for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[i + 1]]; k.face('leather-brown', V(-X, a[1], a[0]), V(X, a[1], a[0]), V(X, b[1], b[0]), V(-X, b[1], b[0]), { s: 1.22 }); }
      const B = k.batch('leather-brown'); for (const sx of [-1, 1]) for (let i = 1; i < 4; i++) { const q = [pts[0], pts[i], pts[i + 1]].map(([z, y]) => k.put(V(sx * X, y, z), z, y, 1.1)); if (sx > 0) B.tri(q[0], q[2], q[1]); else B.tri(q[0], q[1], q[2]); }
      for (const x of [-0.48, 0.48]) { k.box('leather-strap', [x, 0, 0], [0.1, 0.47, 0.55], { s: 0.85 }); for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[i + 1]], e = 0.015; k.face('leather-strap', V(x - 0.05, a[1] + e, a[0] * 1.04), V(x + 0.05, a[1] + e, a[0] * 1.04), V(x + 0.05, b[1] + e, b[0] * 1.04), V(x - 0.05, b[1] + e, b[0] * 1.04), { s: 0.9 }); } }
      k.box('brass', [0, 0.36, 0.265], [0.16, 0.16, 0.05], { s: 1.1 });
    });
    k.at([-0.31, 0.02, 0.44], [-0.42, 0.04, 0.03], () => { k.box('leather-maroon', [0, 0, 0], [0.8, 0.5, 0.2], { top: [0.96, 0.95], s: 1.2 }); k.face('luggage-labels', V(-0.28, 0.1, 0.104), V(0.24, 0.1, 0.104), V(0.24, 0.42, 0.1), V(-0.28, 0.42, 0.1), { fit: true, s: 1.15 }); k.tube('leather-strap', [[-0.1, 0.49, 0, 0.025], [-0.08, 0.57, 0, 0.025], [0.08, 0.57, 0, 0.025], [0.1, 0.49, 0, 0.025]], { n: 4, s: 0.7 }); });
    k.box('leather-green', [0.42, 0, 0.27], [0.64, 0.2, 0.52], { top: [0.97, 0.97], s: 1.2 }); for (const x of [0.24, 0.6]) k.box('leather-strap', [x, 0, 0.27], [0.07, 0.205, 0.535], { s: 0.8 });   // a flat case under the sack
    k.lathe('sacking', [[0.2, 0.25, 0.8], [0.32, 0.3, 1], [0.58, 0.25, 1.1], [0.75, 0.1, 0.8], [0.83, 0.17, 1.2], [0.85, 0.05, 0.6]], { n: 7, at: [0.42, 0.26], turn: 0.2, s: 1.15 }); k.lathe('leather-strap', [[0.725, 0.125], [0.775, 0.125]], { n: 7, at: [0.42, 0.26], lid: false, s: 0.8 });
    return { round: false, height: 0.85 };
  },
};

let plain = null;
export function makeThing(name, tex) {
  if (!plain) { plain = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); plain.colorSpace = T.SRGBColorSpace; plain.needsUpdate = true; }
  const k = new Kit(tex), t = BUILD[name](k), group = new T.Group(), thin = { value: 0 }, moving = []; let triangles = 0;
  for (const [n, b] of Object.entries(k.b)) {
    let map = n === 'plain' ? plain : tex[n]; const wet = n.startsWith('water') && n !== 'water-splash';
    if (wet) { map = map.clone(); map.needsUpdate = true; moving.push([n, map]); }
    const m = b.mesh(map, n === 'water-fall' || n === 'water-splash' || n === 'luggage-labels' ? { alphaTest: 0.5, side: T.DoubleSide } : { alphaTest: 0.5 });
    if (n === 'plain') m.material = new T.MeshBasicMaterial({ vertexColors: true });      // a lamp is as bright from every side
    m.name = n; net(m.material, thin); group.add(m); triangles += b.p.length / 9;
  }
  const hands = [];
  for (const [x, y, z, yaw, r] of t.hands || []) for (const [len, w, hour] of [[0.56, 0.085, 1], [0.84, 0.055, 0]]) {
    const g = new T.PlaneGeometry(w, r * len); g.translate(0, r * len * 0.4, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#2E1C14' })), turn = new T.Group();
    turn.position.set(x, y, z + Math.sign(z) * (hour ? 0 : 0.01)); turn.rotation.y = yaw; turn.add(m); group.add(turn); hands.push([m, hour]); net(m.material, thin); triangles += 2;
  }
  const S = fit(t.round, Object.values(k.b).map((b) => b.p)), flat = new T.MeshBasicMaterial({ color: 0x2E1C14, transparent: true, opacity: 0.3, depthWrite: false });
  const sh = new T.Mesh(S.r ? new T.CircleGeometry(S.r, 24) : new T.PlaneGeometry(S.w, S.d), flat); sh.rotation.x = -Math.PI / 2; sh.position.set(S.x, 0.012, S.z); sh.name = 'shadow'; group.add(sh);
  const setTime = (h, m) => { for (const [q, hour] of hands) q.rotation.z = -(hour ? (h % 12 + m / 60) / 12 : m / 60) * Math.PI * 2; }; setTime(10, 9);
  return { name, group, triangles, height: t.height, solid: S, setTime, thin: (on) => { thin.value = on ? 1 : 0; },
    tick: (s) => { for (const [n, map] of moving) { if (n === 'water-fall') map.offset.y = Math.floor(s * 40) % 64 / 64; else map.offset.set(Math.floor(s * 3) % 128 / 128, Math.floor(s * 2) % 128 / 128); } } };
}
