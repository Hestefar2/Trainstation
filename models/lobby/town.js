// The cozy rural town: what stands on the platform (flowers, milk, signs) and what is seen behind the track (cottages, landmarks, hay).
// TOWN-FORM.md says what each must be. Built and used like everything in lobby.js: makeThing('thatch-cottage', textures).
import { V } from '../trees/trees.js';

export const TOWN_KINDS = { flowers: ['flower-barrel', 'flower-crate'], milk: ['milk-stand', 'milk-cart'], sign: ['name-board', 'signpost'],
  cottage: ['thatch-cottage', 'timber-cottage'], landmark: ['windmill', 'church'], hay: ['haystack', 'hay-cart'], stone: ['field-stone', 'field-stones'] };
export const TOWN_TEXTURES = ['rock-plane', 'tin', 'tin-churn', 'barrel-staves', 'iron-green', 'iron-black', 'brass', 'boards-brown', 'boards-white', 'crate-side-planks', 'crate-top', 'sign-face-station', 'sign-face-arrow-left', 'sign-face-arrow-right', 'engine-wheel-small', 'flat-wagon-deck',
  'stone-wall', 'stone-base', 'stone-carved', 'plaster-cream', 'timber-frame', 'roof-tiles', 'roof-slate', 'brick-red', 'window-arched', 'window-round', 'clock-face', 'earth', 'bark',
  'thatch', 'thatch-hem', 'hay', 'mill-sail', 'flower-mound-red', 'flower-mound-yellow', 'flower-top-red', 'flower-top-yellow', 'cottage-door', 'cottage-window', 'roses-climbing'];

// a heap of leaves and blossoms: the ragged edge hangs over whatever it grows in, the crown is painted from above
const mound = (k, name, [x, y, z], r, h, { n = 8, turn = 0, stretch = [1, 1] } = {}) => {
  k.lathe('flower-mound-' + name, [[y - 0.14, r, 0.95], [y + h * 0.4, r * 0.96, 1.2]], { n, turn, at: [x, z], stretch, reps: 1, lid: false });
  const B = k.batch('flower-top-' + name), rows = [[y + h * 0.38, r * 0.97, 1.2], [y + h * 0.84, r * 0.6, 1.35], [y + h, 0, 1.45]].map(([yy, q, s]) => Array.from({ length: n + 1 }, (_, i) => { const a = turn + i / n * Math.PI * 2, px = Math.sin(a) * q * stretch[0], pz = Math.cos(a) * q * stretch[1]; return k.put(V(x + px, yy, z + pz), px * 1.25 + x, -pz * 1.25, s); }));
  for (let i = 0; i < n; i++) { B.quad(rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]); B.tri(rows[1][i], rows[1][i + 1], rows[2][i]); }
};
const churn = (k, [x, y, z], s = 1) => {
  k.lathe('tin-churn', [[y, 0.18 * s, 1.15], [y + 0.44 * s, 0.19 * s, 1.4], [y + 0.58 * s, 0.11 * s, 1.45], [y + 0.64 * s, 0.11 * s, 1]], { n: 8, at: [x, z], lid: false });
  k.lathe('tin-churn', [[y + 0.64 * s, 0.15 * s, 1.1], [y + 0.71 * s, 0.15 * s, 1.5], [y + 0.76 * s, 0.05 * s, 1.6]], { n: 8, at: [x, z] });
  for (const e of [-1, 1]) k.tube('iron-black', [[x + e * 0.14 * s, y + 0.5 * s, z, 0.022], [x + e * 0.22 * s, y + 0.53 * s, z, 0.022], [x + e * 0.2 * s, y + 0.4 * s, z, 0.022]], { n: 4, s: 1.3 });
};
const stick = (k, name, x, y, z, w, h, s = 1.1) => k.face(name, V(x - w / 2, y, z), V(x + w / 2, y, z), V(x + w / 2, y + h, z), V(x - w / 2, y + h, z), { fit: true, s });   // a door, a window: hung on a wall that faces +z
// a roof with two slopes whose ridge runs left to right. sag: how much the ridge hangs in the middle
function gable(k, roof, wall, { x = 0, z = 0, w, d, y, top, over = 0.14, drop = 0.1, lean = 0 }) {
  const X = w / 2 + over, Z = d / 2 + over, y0 = y - drop, P = (sx, sz) => V(x + sx * X, y0, z + sz * Z), R = (sx) => V(x + sx * (X - 0.04) + lean, top, z), t = 0.09;
  k.face(roof, P(-1, 1), P(1, 1), R(1), R(-1), { s: 1.15 }); k.face(roof, P(1, -1), P(-1, -1), R(-1), R(1), { s: 0.9 });
  for (const sz of [-1, 1]) { const a = P(-sz, sz), b = P(sz, sz), dn = (p) => V(p.x, p.y - t, p.z); k.face(roof, dn(a), dn(b), b, a, { s: 0.7 }); }
  for (const sx of [-1, 1]) { const a = V(x + sx * w / 2, y, z + sx * d / 2), b = V(x + sx * w / 2, y, z - sx * d / 2), c = V(x + sx * w / 2 + lean, top - 0.08, z), B = k.batch(wall); B.tri(k.put(a, 0, 0, 1), k.put(b, d / 2, 0, 1), k.put(c, d / 4, (top - y) / 2, 1)); }
}
const chimney = (k, x, z, y, h) => { k.box('brick-red', [x, y, z], [0.34, h, 0.34], { s: 1.05 }); k.box('stone-carved', [x, y + h, z], [0.42, 0.09, 0.42], { s: 1.1 }); k.lathe('brick-red', [[y + h + 0.09, 0.09], [y + h + 0.27, 0.07, 0.8]], { n: 5, at: [x, z] }); };

// a block of stone between a foot and a slanted top, both with five corners. Every side is one flat plane, and the texture lies flat on it
function slab(k, foot, top, name = 'rock-plane') {
  const [tw, th] = k.size(name), B = k.batch(name), F = foot.map(([x, z]) => V(x, 0, z)), P = top.map((q) => V(...q)), n = F.length, mid = P.reduce((m, q) => m.add(q), V(0, 0, 0)).multiplyScalar(1 / n);
  const flat = (pts, s) => { const u = pts[1].clone().sub(pts[0]).normalize(), nn = u.clone().cross(pts[2].clone().sub(pts[0])).normalize(), v = nn.clone().cross(u); return pts.map((q) => k.put(q, q.dot(u) / tw, q.dot(v) / th, s)); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; B.tri(...flat([F[i], F[j], P[j]], 0.95)); B.tri(...flat([F[i], P[j], P[i]], 0.95)); B.tri(...flat([P[i], P[j], mid], 1.15)); }
}
export const TOWN = {
  // ---------------------------------------------------------------- flowers
  'flower-barrel'(k) {
    k.lathe('barrel-staves', [[0, 0.37, 0.85], [0.26, 0.43], [0.52, 0.41, 1.1]], { n: 10, lid: false, reps: 1 }); k.disc('earth', [0, 0.46, 0], 0.4, { n: 10, s: 0.7 });
    mound(k, 'red', [0, 0.54, 0], 0.45, 0.42, { n: 9 }); mound(k, 'yellow', [0.1, 0.84, -0.04], 0.24, 0.24, { n: 6, turn: 0.4 });
    return { round: true, height: 1.08 };
  },
  'flower-crate'(k) {
    k.box('crate-side-planks', [0, 0, 0], [1.2, 0.44, 0.52], { fit: true, s: 1.1, sides: { top: 'earth' } }); for (const sx of [-1, 1]) k.box('boards-brown', [sx * 0.57, 0, 0], [0.1, 0.49, 0.57], { s: 1.15 });
    mound(k, 'yellow', [-0.33, 0.48, 0], 0.27, 0.36, { n: 7 }); mound(k, 'red', [0.04, 0.5, 0.01], 0.28, 0.5, { n: 7, turn: 0.5 }); mound(k, 'yellow', [0.36, 0.48, 0], 0.25, 0.3, { n: 7, turn: 0.2 });
    return { round: false, height: 1.0 };
  },
  // ---------------------------------------------------------------- milk
  'milk-stand'(k) {                       // the farmers' milk waits for the first train, on a low stand
    k.box('boards-brown', [0, 0, 0], [1.3, 0.28, 0.56], { s: 0.6, skip: 'top' }); k.box('flat-wagon-deck', [0, 0.3, 0], [1.42, 0.08, 0.66], { s: 1.2 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box('boards-brown', [sx * 0.64, 0, sz * 0.26], [0.13, 0.29, 0.13], { s: 1.1, skip: 'top' });
    churn(k, [-0.44, 0.38, -0.04]); churn(k, [0.0, 0.38, 0.05], 1.12); churn(k, [0.46, 0.38, -0.03], 0.86);
    return { round: false, height: 1.23 };
  },
  'milk-cart'(k) {
    for (const sz of [-1, 1]) k.at([-0.12, 0.33, sz * 0.35], [0, Math.PI / 2, 0], () => k.wheel('engine-wheel-small', [0, 0, 0], 0.33, 0.08, { n: 10 }));
    k.box('boards-brown', [0, 0, 0], [1.26, 0.36, 0.68], { s: 0.42, skip: 'top' }); k.box('boards-white', [0, 0.36, 0], [1.24, 0.2, 0.6], { s: 1.0, sides: {} }); k.box('iron-green', [0, 0.54, 0], [1.28, 0.05, 0.64], { s: 1.2 });
    for (const sz of [-1, 1]) k.tube('iron-green', [[0.56, 0.5, sz * 0.24, 0.035], [0.6, 0.98, sz * 0.24, 0.035]], { n: 5, s: 1.2 }); k.tube('iron-green', [[0.6, 0.97, -0.28, 0.04], [0.6, 0.97, 0.28, 0.04]], { n: 5, s: 1.3 });
    churn(k, [-0.34, 0.59, 0.02], 1.1); churn(k, [0.14, 0.59, -0.02], 0.95);
    return { round: false, height: 1.43 };
  },
  // ---------------------------------------------------------------- signs
  'name-board'(k) {                       // the name is written on it by the game
    const g = 'iron-green', w = 1.12, y = 1.0, h = 0.6;
    k.box('boards-white', [0, 0, 0], [2.1, 0.4, 0.44], { s: 0.95, sides: {} }); k.box('earth', [0, 0.4, 0], [2.0, 0.02, 0.36], { s: 0.6 });
    for (const sx of [-1, 1]) { k.box(g, [sx * 1.04, 0, 0], [0.15, 1.72, 0.15], { s: 1.05 }); k.box(g, [sx * 1.04, 0, 0], [0.24, 0.5, 0.5], { s: 0.9 }); k.lathe('brass', [[1.72, 0.07], [1.8, 0.1], [1.9, 0]], { n: 6, at: [sx * 1.04, 0] }); }
    k.box(g, [0, y - 0.05, 0], [1.96, h + 0.1, 0.07], { s: 0.9 });
    for (const r of [0, Math.PI]) k.at([0, 0, 0], [0, r, 0], () => { const z = 0.045, F = (a, b, u) => k.face('sign-face-station', V(a, y, z), V(b, y, z), V(b, y + h, z), V(a, y + h, z), { s: 1.15, lay: [u, 0], size: [3.5, h] }); F(-0.96, 0, 0); F(0, 0.96, 1 - 0.96 / 3.5); });
    for (const [x, c, q] of [[-0.66, 'red', 0.3], [0, 'yellow', 0.26], [0.66, 'red', 0.3]]) mound(k, c, [x, 0.44, 0.02], 0.27, q, { n: 7, stretch: [1.25, 0.9] });
    return { round: false, height: 1.9 };
  },
  signpost(k) {                           // arms to everywhere, out of a ring of field stones with flowers in it
    k.lathe('stone-wall', [[0, 0.5, 0.8], [0.24, 0.5, 1.1], [0.27, 0.4, 1.2]], { n: 10, reps: 1 }); mound(k, 'yellow', [0, 0.32, 0], 0.42, 0.3, { n: 8 });
    k.at([0, 0, 0], [0, 0, 0.03], () => { k.lathe('bark', [[0.3, 0.09], [2.2, 0.07], [2.3, 0.0]], { n: 6, s: 1.2 }); });
    for (const [y, yaw, side, dx] of [[1.78, 0.12, 'right', 0.06], [1.42, -0.16, 'left', -0.08], [1.08, 0.3, 'right', 0.04]]) k.at([-0.04 + dx * 0.4, y, 0.09], [0, yaw, 0.03 * (dx > 0 ? 1 : -1)], () => {
      const w = 0.44, h = 0.3, t = 0.03, d = side === 'right' ? 1 : -1, pts = [[-d * w, 0], [d * (w - 0.13), 0], [d * w, h / 2], [d * (w - 0.13), h], [-d * w, h]], q = d > 0 ? pts : [...pts].reverse(), B = k.batch('sign-face-arrow-' + side), C = k.batch('boards-brown');
      const uv = ([x, yy]) => [(x + w) / (2 * w), yy / h], f = q.map((p) => k.put(V(p[0], p[1], t), ...uv(p), 1.15)), e = q.map((p) => k.put(V(p[0], p[1], -t), ...p, 0.9));
      for (let i = 1; i < 4; i++) { B.tri(f[0], f[i], f[i + 1]); C.tri(e[0], e[i + 1], e[i]); } for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; C.quad(k.put(V(...q[i], -t), 0, 0, 1), k.put(V(...q[j], -t), 0.2, 0, 1), k.put(V(...q[j], t), 0.2, 0.05, 1), k.put(V(...q[i], t), 0, 0.05, 1)); }
    });
    return { round: true, height: 2.3 };
  },
  // ---------------------------------------------------------------- cottages (behind the track)
  'thatch-cottage'(k) {                   // a loaf: a straw roof as thick as a duvet, pulled down over the windows
    k.box('stone-wall', [0, 0, 0], [2.66, 0.28, 1.56], { s: 0.95 }); k.box('plaster-cream', [0, 0.28, 0], [2.56, 1.45, 1.46], { s: 1.1, skip: 'top' });
    stick(k, 'cottage-door', -0.45, 0.06, 0.79, 0.86, 1.6); stick(k, 'cottage-window', 0.62, 0.66, 0.74, 0.86, 0.86); stick(k, 'roses-climbing', -1.05, 0.1, 0.76, 0.5, 1.25);
    k.at([0, 0, 0], [0, Math.PI / 2, 0], () => stick(k, 'cottage-window', 0, 0.66, 1.29, 0.86, 0.86));
    const R = [[1.62, 1.5, 0.98, 0.8], [1.78, 1.54, 1.02, 1], [2.25, 1.38, 0.78, 1.1], [2.66, 1.12, 0.42, 1.2], [2.84, 0.92, 0.1, 1.25]], c = ([y, x, z, s]) => [[-x, z], [x, z], [x, -z], [-x, -z]].map(([a, b]) => [V(a, y + (Math.abs(a) < 1.2 ? 0 : 0), b), s]);
    for (let j = 0; j < 4; j++) { const a = c(R[j]), b = c(R[j + 1]); for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; k.face('thatch', a[i][0], a[n][0], b[n][0], b[i][0], { s: (a[i][1] + b[i][1]) / 2 * (i === 2 ? 0.85 : 1), lay: [0, j * 0.3] }); } }
    k.face('thatch', ...c(R[4]).map((q) => q[0]), { s: 1.25 }); k.face('thatch', ...c([1.62, 1.5, 0.98, 1]).map((q) => q[0]).reverse(), { s: 0.35 });
    const H = c([1.72, 1.55, 1.035, 1]).map((q) => q[0]); for (let i = 0; i < 4; i++) { const a = H[i], b = H[(i + 1) % 4], dn = (p) => V(p.x, p.y - 0.3, p.z); k.face('thatch-hem', dn(a), dn(b), V(b.x, b.y + 0.2, b.z), V(a.x, a.y + 0.2, a.z), { s: 0.95, whole: 0.75 }); }
    chimney(k, 0.72, -0.1, 2.3, 0.75);
    return { round: false, height: 3.35, far: true };
  },
  'timber-cottage'(k) {                   // narrow and tall, the upper floor wider than the lower, and a roof that leans
    k.box('stone-wall', [0, 0, 0], [1.9, 0.3, 1.5], { s: 0.95 }); k.box('plaster-cream', [0, 0.3, 0], [1.8, 1.35, 1.4], { s: 1.05 });
    stick(k, 'cottage-door', -0.38, 0.06, 0.76, 0.86, 1.6); stick(k, 'cottage-window', 0.5, 0.62, 0.72, 0.74, 0.86);
    k.box('boards-brown', [0, 1.62, 0], [2.14, 0.12, 1.66], { s: 0.9 }); k.box('timber-frame', [0, 1.72, 0], [2.06, 1.0, 1.58], { top: [1.03, 1.02], s: 1.1 });
    stick(k, 'cottage-window', 0, 1.8, 0.82, 0.86, 0.86);
    k.at([0, 0, 0], [0, Math.PI / 2, 0], () => gable(k, 'roof-tiles', 'timber-frame', { w: 1.6, d: 2.12, y: 2.7, top: 3.8, over: 0.14, lean: 0 }));
    chimney(k, 0.62, -0.35, 2.9, 0.95);
    return { round: false, height: 4.1, far: true };
  },
  // ---------------------------------------------------------------- landmarks (behind the track)
  windmill(k) {                           // its sails turn
    k.lathe('stone-wall', [[0, 0.95, 0.9], [0.34, 0.95, 1.05], [0.36, 0.86, 1.1]], { n: 8, turn: Math.PI / 8, reps: 1 }); k.lathe('plaster-cream', [[0.34, 0.84], [1.5, 0.68, 1.12], [2.5, 0.58, 1.15]], { n: 8, turn: Math.PI / 8, lid: false });
    k.lathe('boards-brown', [[2.42, 0.7, 0.8], [2.5, 0.74, 1.1], [2.58, 0.6, 1]], { n: 8, turn: Math.PI / 8 }); k.lathe('roof-tiles', [[2.5, 0.68, 0.9], [2.86, 0.58, 1.1], [3.16, 0.3, 1.2], [3.28, 0, 1.25]], { n: 8, turn: Math.PI / 8 });
    k.at([0, 0, 0], [0.0, 0, 0], () => { stick(k, 'cottage-door', 0, 0.06, 0.92, 0.78, 1.5); k.at([0, 1.62, 0.655], [-0.1, 0, 0], () => stick(k, 'window-round', 0, 0, 0, 0.5, 0.5)); });
    k.at([0, 2.74, 0.5], [Math.PI / 2, 0, 0], () => k.lathe('iron-black', [[0, 0.1], [0.42, 0.08], [0.5, 0.13], [0.6, 0]], { n: 6, s: 1.3 }));
    return { round: true, height: 3.3, far: true, spin: { at: [0, 2.74, 1.0], build: (q) => { for (let i = 0; i < 4; i++) q.at([0, 0, i * 0.035], [0, 0, i * Math.PI / 2 + 0.5], () => { q.face('mill-sail', V(-0.1, 0.25, 0), V(0.5, 0.25, 0), V(0.5, 1.75, 0), V(-0.1, 1.75, 0), { s: 1.15, fit: true }); q.box('boards-brown', [-0.02, 0.0, 0], [0.09, 1.78, 0.06], { s: 1.0 }); }); } } };
  },
  church(k) {                             // small, with a tower that is too big for it
    k.box('stone-wall', [0.72, 0, -0.06], [1.7, 1.35, 1.3], { s: 1.05, skip: 'top' }); gable(k, 'roof-slate', 'stone-wall', { x: 0.72, z: -0.06, w: 1.7, d: 1.3, y: 1.35, top: 2.2, over: 0.1 });
    for (const x of [0.66, 1.2]) stick(k, 'window-arched', x, 0.36, 0.6, 0.44, 0.84);
    k.box('stone-wall', [-0.52, 0, 0], [1.2, 2.5, 1.3], { top: [0.94, 0.94], s: 1.12 }); k.box('stone-carved', [-0.52, 2.46, 0], [1.28, 0.12, 1.36], { s: 1.1 });
    k.lathe('roof-slate', [[2.56, 0.92, 0.9], [2.8, 0.66, 1.1], [3.9, 0, 1.3]], { n: 4, turn: Math.PI / 4, at: [-0.52, 0] }); k.lathe('brass', [[3.78, 0.07], [3.86, 0.1], [4.05, 0]], { n: 5, at: [-0.52, 0] });
    stick(k, 'cottage-door', -0.52, 0.02, 0.67, 0.78, 1.42);
    k.at([-0.52, 1.98, 0.625], [0, 0, 0], () => k.at([0, 0, 0.02], [Math.PI / 2, 0, 0], () => k.disc('clock-face', [0, 0, 0], 0.36, { n: 12, fit: true, s: 1.15 })));
    return { round: false, height: 4.05, far: true, hands: [[-0.52, 1.98, 0.665, 0, 0.35]] };
  },
  // ---------------------------------------------------------------- hay (behind the track)
  haystack(k) {
    k.lathe('hay', [[0, 0.78, 0.85], [0.5, 0.86], [0.95, 0.72, 1.1], [1.4, 0.36, 1.2], [1.62, 0.08, 1.25]], { n: 9 }); k.tube('bark', [[0.0, 1.3, 0, 0.05], [0.05, 2.0, 0, 0.04]], { n: 5, s: 1.2 });
    k.at([0.62, 0, 0.86], [-0.28, 0, 0.2], () => { k.tube('boards-brown', [[0, 0.05, 0, 0.025], [0, 1.1, 0, 0.025]], { n: 4, s: 1.2 }); for (const x of [-0.09, 0, 0.09]) k.tube('iron-black', [[x, 1.1, 0, 0.014], [x, 1.36, 0, 0.01]], { n: 3, s: 1.5 }); k.tube('iron-black', [[-0.1, 1.1, 0, 0.018], [0.1, 1.1, 0, 0.018]], { n: 3, s: 1.5 }); });
    return { round: true, height: 2.0, far: true };
  },
  'hay-cart'(k) {
    for (const sz of [-1, 1]) for (const [x, r] of [[-0.5, 0.36], [0.5, 0.28]]) k.at([x, r, sz * 0.46], [0, Math.PI / 2, 0], () => k.wheel('engine-wheel-small', [0, 0, 0], r, 0.08, { n: 10, rim: 'boards-brown' }));
    k.box('boards-brown', [0, 0.06, 0], [1.4, 0.34, 0.74], { s: 0.45 }); k.box('flat-wagon-deck', [0, 0.4, 0], [1.66, 0.1, 0.84], { s: 1.15 });
    for (const sz of [-1, 1]) k.at([0, 0.48, sz * 0.46], [sz * 0.3, 0, 0], () => k.box('boards-brown', [0, 0, 0], [1.66, 0.28, 0.05], { s: 1.15 }));
    k.lathe('hay', [[0.5, 0.5, 0.9], [0.86, 0.62, 1.05], [1.24, 0.5, 1.15], [1.46, 0.2, 1.25], [1.5, 0, 1.25]], { n: 9, stretch: [1.5, 0.9] });
    return { round: false, height: 1.5, far: true };
  },
  // ---------------------------------------------------------------- stones: few, large, flat planes. All of them lean the same way, and one corner is cut off
  'field-stone'(k) {                      // one broad slab that leans like a ship's bow
    slab(k, [[-0.62, 0.3], [0.2, 0.46], [0.66, 0.1], [0.3, -0.36], [-0.5, -0.3]], [[-0.2, 0.62, 0.2], [0.52, 0.98, 0.16], [0.86, 0.72, -0.02], [0.62, 0.92, -0.26], [-0.12, 0.66, -0.22]]);
    return { round: true, far: true, height: 0.98 };
  },
  'field-stones'(k) {                     // a tall one, and a low one that lies against it
    slab(k, [[-0.36, 0.1], [0.1, 0.26], [0.34, 0.0], [0.12, -0.34], [-0.3, -0.28]], [[-0.06, 1.18, 0.06], [0.3, 1.5, 0.1], [0.5, 1.2, -0.04], [0.36, 1.46, -0.22], [0.0, 1.2, -0.18]]);
    slab(k, [[-0.3, 0.36], [0.24, 0.5], [0.56, 0.3], [0.5, 0.02], [-0.2, 0.06]], [[-0.02, 0.26, 0.3], [0.44, 0.42, 0.38], [0.7, 0.3, 0.24], [0.62, 0.46, 0.04], [0.04, 0.3, 0.06]]);
    return { round: true, far: true, height: 1.5 };
  },
};
