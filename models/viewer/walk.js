// Walking round solid things: circles { x, z, r } and boxes { x, z, w, d }. Nothing here knows what the things are.
export const BODY = 0.2;                 // how much room a traveller takes
export const gap = (p, s) => {            // metres from a point to the edge of a solid thing, below zero inside it
  if (s.r) return Math.hypot(p.x - s.x, p.z - s.z) - s.r;
  const dx = Math.abs(p.x - s.x) - s.w / 2, dz = Math.abs(p.z - s.z) - s.d / 2;
  return dx > 0 || dz > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) : Math.max(dx, dz);
};
export class Ground {
  constructor(solids, { x0, x1, z0, z1 }) {
    this.solids = solids; this.edge = { x0, x1, z0, z1 }; const c = BODY + 0.02;
    const round = (s) => (s.r ? Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = (s.r + c) / Math.cos(Math.PI / 14); return { x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r }; })
      : [-1, 1].flatMap((a) => [-1, 1].map((b) => ({ x: s.x + a * (s.w / 2 + c), z: s.z + b * (s.d / 2 + c) }))));
    this.posts = solids.flatMap(round).filter((p) => p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1 && solids.every((s) => gap(p, s) >= BODY - 0.01));
    this.links = this.posts.map((a) => this.posts.map((b) => (this.clear(a, b) ? Math.hypot(a.x - b.x, a.z - b.z) : 0)));
  }
  clear(a, b) {                           // can he go straight from a to b?
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1e-6;
    return this.solids.every((s) => { for (let t = 0; ;) { const g = gap({ x: a.x + (b.x - a.x) * t / l, z: a.z + (b.z - a.z) * t / l }, s) - BODY; if (g < -0.015) return false; if (t >= l) return true; t = Math.min(l, t + Math.max(0.04, g)); } });
  }
  room(p) {                               // the nearest place where he can stand
    const e = this.edge, q = { x: Math.max(e.x0, Math.min(e.x1, p.x)), z: Math.max(e.z0, Math.min(e.z1, p.z)) }; let best = null;
    const free = (o) => o.x >= e.x0 && o.x <= e.x1 && o.z >= e.z0 && o.z <= e.z1 && this.solids.every((s) => gap(o, s) >= BODY);
    if (free(q)) return q;
    for (let r = 0.04; r < 4 && !best; r += 0.04) for (let i = 0; i < 24; i++) { const o = { x: q.x + Math.sin(i * Math.PI / 12) * r, z: q.z + Math.cos(i * Math.PI / 12) * r }; if (free(o)) { best = o; break; } }
    return best || q;
  }
  path(from, to) {
    if (this.clear(from, to)) return [to];
    const P = this.posts, n = P.length, cost = P.map((p) => (this.clear(from, p) ? Math.hypot(p.x - from.x, p.z - from.z) : 1e9)), back = P.map(() => -1), last = P.map((p) => (this.clear(p, to) ? Math.hypot(p.x - to.x, p.z - to.z) : 1e9)), done = new Set();
    for (let k = 0; k < n; k++) { let i = -1; for (let j = 0; j < n; j++) if (!done.has(j) && cost[j] < 1e9 && (i < 0 || cost[j] < cost[i])) i = j; if (i < 0) break; done.add(i); for (let j = 0; j < n; j++) { const d = this.links[i][j]; if (d && cost[i] + d < cost[j]) { cost[j] = cost[i] + d; back[j] = i; } } }
    let end = -1; for (let j = 0; j < n; j++) if (cost[j] + last[j] < 1e9 && (end < 0 || cost[j] + last[j] < cost[end] + last[end])) end = j;
    if (end < 0) return []; const out = [to]; for (let j = end; j >= 0; j = back[j]) out.unshift(P[j]); return out;
  }
}
export class Walk {                       // sends a runner along the way, and keeps him off what is solid
  constructor(ground, runner) { this.g = ground; this.r = runner; this.goal = null; this.way = []; }
  to(x, z) { this.goal = this.g.room({ x, z }); this.way = this.g.path({ x: this.r.x, z: this.r.z }, this.goal); if (!this.way.length) this.goal = null; return this.goal; }
  update(dt) {
    const r = this.r, at = { x: r.x, z: r.z };
    if (this.goal) {
      if (Math.hypot(this.goal.x - at.x, this.goal.z - at.z) < 0.08) this.goal = null;
      else { let i = this.way.length - 1; while (i > 0 && !this.g.clear(at, this.way[i])) i--; if (i === 0 && this.way.length > 1 && Math.hypot(this.way[0].x - at.x, this.way[0].z - at.z) < 0.2) i = 1; this.way.splice(0, i); r.goTo(this.way[0].x, this.way[0].z); }
    }
    r.update(dt);
    for (const s of this.g.solids) if (gap(r, s) < BODY - 0.001) {
      if (s.r) { const d = Math.hypot(r.x - s.x, r.z - s.z) || 1, q = (s.r + BODY) / d; r.x = s.x + (r.x - s.x) * q; r.z = s.z + (r.z - s.z) * q; }
      else { const cx = Math.max(s.x - s.w / 2, Math.min(s.x + s.w / 2, r.x)), cz = Math.max(s.z - s.d / 2, Math.min(s.z + s.d / 2, r.z)), d = Math.hypot(r.x - cx, r.z - cz); if (d > 0.001) { r.x = cx + (r.x - cx) / d * BODY; r.z = cz + (r.z - cz) / d * BODY; } }
    }
  }
}
// Is someone standing at `at` behind this thing, seen from the camera? Only things wide enough to hide a person count.
export function covered(solid, height, at, eye) {
  if ((solid.r ? solid.r * 2 : solid.w) < 1) return false;
  const dx = eye.x - at.x, dz = eye.z - at.z, l = Math.hypot(dx, dz), up = (eye.y - 1.2) / l;
  for (let t = 0.1; t < 4; t += 0.1) if (1.2 + up * t > height) return false; else if (gap({ x: at.x + dx / l * t, z: at.z + dz / l * t }, solid) < -0.08) return true;
  return false;
}
