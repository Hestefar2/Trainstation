// The kit that the things of the lobby and the town are built with.
import * as T from 'three';
import { V, Batch } from '../trees/trees.js';

const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
export const GLOW = lin('#F8DC7A').map((v) => v * 1.5), INK = lin('#2E1C14'), RED = lin('#CF4630'), CREAM = lin('#F2EDDA');

// The kit: one Batch for each texture, a place to build at (at), and a few shapes. Textures keep 32 pixels to the metre.
export class Kit {
  constructor(tex, scale = 1) { this.tex = tex; this.px = 32 * scale; this.b = {}; this.m = new T.Matrix4(); }
  batch(name) { return this.b[name] || (this.b[name] = new Batch()); }
  at([x, y, z], [rx, ry, rz], build) {            // build something moved and turned
    const old = this.m; this.m = old.clone().multiply(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)));
    build(); this.m = old;
  }
  size(name) { const i = this.tex[name]?.image; return i ? [i.width / this.px, i.height / this.px] : [1, 1]; }
  put(p, u, v, s) {                               // darker near the ground (never on something that glows)
    const q = p.clone().applyMatrix4(this.m), f = s.glow ? 1 : 0.68 + 0.32 * Math.min(1, Math.max(0, q.y) / 0.7), c = s.length === 3 ? s : Array(3).fill(s.length ? s[0] : s);
    return { p: q, u, v, s: c.map((k) => k * f) };
  }
  face(name, a, b, c, d, { s = 1, fit = false, turn = false, lay = [0, 0], size = null, whole = 0 } = {}) {   // a b c d anticlockwise from the bottom left. whole: once from top to bottom
    const [tw, th] = size || this.size(name), w = a.distanceTo(b), h = a.distanceTo(d), B = this.batch(name);
    let U = fit ? 1 : w / (turn ? th : tw), W = fit || whole ? 1 : h / (turn ? tw : th); const [x, y] = lay;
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
