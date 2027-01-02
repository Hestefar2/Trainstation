// The one standard for hitboxes. HITBOX.md says it in words. Every model gets its hitbox from here, never from a number typed by hand.
// A hitbox is { x, z, r } a circle, or { x, z, w, d } a box, in metres round the foot of the model.
import * as T from 'three';
export const EDGE = 0.05;                // from the outline of the model to its hitbox, the same on every side of every model
export const FOOT = 0.35;                // the foot is everything lower than this

// the hitbox round a list of corners [x, y, z, x, y, z, ...]
export function fit(round, lists, foot = FOOT) {
  let x0 = 99, x1 = -99, z0 = 99, z1 = -99, r = 0;
  const add = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); r = Math.max(r, Math.hypot(x, z)); };
  for (const p of lists) for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) {       // every plane, cut off at the top of the foot
    const a = i + j * 3, b = i + (j + 1) % 3 * 3, ya = p[a + 1], yb = p[b + 1]; if (ya < foot) add(p[a], p[a + 2]);
    if ((ya < foot) !== (yb < foot)) { const t = (foot - ya) / (yb - ya); add(p[a] + (p[b] - p[a]) * t, p[a + 2] + (p[b + 2] - p[a + 2]) * t); }
  }
  return round ? { x: 0, z: 0, r: r + EDGE } : { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0 + 2 * EDGE, d: z1 - z0 + 2 * EDGE };
}
// How far is the model from its hitbox, all the way round? Walks along the hitbox and looks for the nearest bit of the model (its foot, or all of it for a tree).
export function measure(group, S, foot = FOOT) {
  const pts = [], v = [0, 1, 2].map(() => new T.Vector3()), into = group.matrixWorld.clone(); group.updateMatrixWorld(true); into.copy(group.matrixWorld).invert(); let past = -9;
  const gap = (x, z) => { if (S.r) return Math.hypot(x - S.x, z - S.z) - S.r; return Math.max(Math.abs(x - S.x) - S.w / 2, Math.abs(z - S.z) - S.d / 2); };
  group.traverse((m) => {
    if (!m.isMesh || m.name === 'shadow' || m.name === 'rim') return; const a = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : a.count;
    for (let i = 0; i < n; i += 3) {
      v.forEach((q, j) => q.fromBufferAttribute(a, ix ? ix.getX(i + j) : i + j).applyMatrix4(m.matrixWorld).applyMatrix4(into)); for (const q of v) past = Math.max(past, gap(q.x, q.z));
      const k = Math.min(40, Math.ceil(Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[0].distanceTo(v[2])) / 0.03)) || 1;
      for (let s = 0; s <= k; s++) for (let t = 0; t <= k - s; t++) { const c = k - s - t, y = (v[0].y * s + v[1].y * t + v[2].y * c) / k; if (y < foot) pts.push((v[0].x * s + v[1].x * t + v[2].x * c) / k, (v[0].z * s + v[1].z * t + v[2].z * c) / k); }
    }
  });
  const round = Array.from({ length: 96 }, (_, i) => { if (S.r) { const a = i / 96 * Math.PI * 2; return [S.x + Math.sin(a) * S.r, S.z + Math.cos(a) * S.r]; } const t = (i % 24 + 0.5) / 24 - 0.5, e = Math.floor(i / 24); return e < 2 ? [S.x + t * S.w, S.z + (e - 0.5) * S.d] : [S.x + (e - 2.5) * S.w, S.z + t * S.d]; });
  const d = round.map(([x, z]) => { let b = 99; for (let i = 0; i < pts.length; i += 2) b = Math.min(b, (pts[i] - x) ** 2 + (pts[i + 1] - z) ** 2); return Math.sqrt(b); });
  return { least: Math.min(...d), mean: d.reduce((a, b) => a + b) / 96, most: Math.max(...d), past };
}
// the smallest circle round points [x, z, x, z, ...]: start anywhere and keep stepping towards the farthest one
export function around(pts) {
  let x = 0, z = 0, far = 0, r = 0; const look = () => { r = -1; for (let i = 0; i < pts.length; i += 2) { const d = Math.hypot(pts[i] - x, pts[i + 1] - z); if (d > r) { r = d; far = i; } } };
  for (let n = 1; n < 4000; n++) { look(); x += (pts[far] - x) / (n + 1); z += (pts[far + 1] - z) / (n + 1); } look(); return { x, z, r };
}
