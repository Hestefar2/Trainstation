// The terrain of the horizon: a few large tilted planes, never rounded (the Form of the horizon, S6).
// Each shape is a short list of points and triangles, so it can be built small for the lobby view or large for a close-up.
//   makeLand(shape, textures, { at: [x, y, z], size: [x, y, z], turn, fine, pale }) gives a group. fine: texture pixels per metre / 32.
import * as T from 'three';

// name: { points, faces: [surface, a, b, c (, d)] }. Seen from the south; what only the north would see is left out.
export const SHAPES = {
  // a long swell of grass that rises slowly and breaks off at one end
  swell: { p: [[-1, 0, 0.1], [-0.45, 0, 0.42], [0.2, 0, 0.5], [0.78, 0, 0.3], [1, 0, 0], [-0.3, 0.52, 0.02], [0.28, 1, -0.05], [0.62, 0.82, -0.02], [0.3, 0.42, 0.28]],
    f: [['grass', 0, 1, 5], ['grass', 1, 8, 5], ['grass', 1, 2, 8], ['grass', 5, 8, 6], ['grass', 8, 7, 6], ['grass', 2, 3, 8], ['grass', 8, 3, 7], ['grass', 3, 4, 7]] },
  // a low bank: grass on top, a steep face towards the track
  bank: { p: [[-1, 0, 0.3], [-0.5, 0, 0.5], [0.1, 0, 0.38], [0.6, 0, 0.5], [1, 0, 0.2], [-0.62, 0.55, 0.3], [0.02, 0.72, 0.2], [0.56, 0.5, 0.32], [-0.4, 1, -0.3], [0.3, 0.9, -0.35]],
    f: [['grass', 0, 1, 5], ['grass', 1, 2, 6, 5], ['grass', 2, 3, 7, 6], ['grass', 3, 4, 7], ['grass', 5, 6, 8], ['grass', 6, 9, 8], ['grass', 6, 7, 9], ['grass', 7, 4, 9], ['grass', 0, 5, 8]] },
  // an outcrop: two slabs that lean the same way, and a broken piece at their foot
  outcrop: { p: [[-0.72, 0, 0.18], [-0.2, 0, 0.42], [0.22, 0, 0.3], [-0.52, 0.66, 0.04], [0.0, 1, 0.06], [0.2, 0.86, -0.1], [0.34, 0, 0.0], [0.1, 0, 0.44], [0.5, 0, 0.5], [0.86, 0, 0.16], [0.3, 0.5, 0.2], [0.62, 0.62, 0.1], [-1, 0, 0.36], [-0.66, 0, 0.56], [-0.5, 0, 0.3], [-0.76, 0.26, 0.36]],
    f: [['rock', 0, 1, 4, 3], ['rock', 1, 2, 5, 4], ['rock', 2, 6, 5], ['rock', 7, 8, 11, 10], ['rock', 8, 9, 11], ['rock', 12, 13, 15], ['rock', 13, 14, 15]] },
};
const SUN = new T.Vector3(-0.55, 0.62, 0.56).normalize();
export function makeLand(shape, tex, { at = [0, 0, 0], size = [1, 1, 1], turn = 0, fine = 1, grass = 'wild-slope', rock = 'rock-plane', pale = 0 } = {}) {
  const S = SHAPES[shape], P = S.p.map(([x, y, z]) => new T.Vector3(x * size[0], y * size[1], z * size[2]).applyAxisAngle(new T.Vector3(0, 1, 0), turn)), group = new T.Group(), by = {}; let triangles = 0;
  for (const [s, ...c] of S.f) for (const [a, b, d] of c.length > 3 ? [[c[0], c[1], c[2]], [c[0], c[2], c[3]]] : [c]) {
    const q = [P[a], P[b], P[d]], n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize(); if (n.y < 0 && n.z < 0) { q.reverse(); n.negate(); }
    const o = (by[s] ??= { p: [], u: [], c: [] }), light = (0.66 + 0.5 * Math.max(0, n.dot(SUN))) * (1 - pale) + pale, name = s === 'grass' ? grass : rock, w = tex[name].image.width / 32 / fine;
    const U = new T.Vector3(1, 0, 0).addScaledVector(n, -n.x).normalize(), Vv = n.clone().cross(U);          // the texture lies flat on each plane
    for (const v of q) { o.p.push(v.x, v.y, v.z); o.u.push(v.dot(U) / w, v.dot(Vv) / w); o.c.push(light, light, light); } triangles++;
  }
  for (const [s, o] of Object.entries(by)) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3));
    group.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tex[s === 'grass' ? grass : rock], vertexColors: true, side: T.DoubleSide })));
  }
  group.position.set(...at); return { group, triangles };
}
