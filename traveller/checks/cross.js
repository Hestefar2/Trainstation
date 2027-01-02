// The check itself: finds surfaces of one traveller that cut through each other.
// (It loads traveller.js a second time, with its Mesh class handed out, to know which piece each triangle belongs to.)
// Two triangles count when they have different colour areas (rects) and an edge of one goes through the other.
// Left out, because they are how the model is joined together and are there when he stands:
//   two triangles that both belong wholly to the same bone (they never move against each other)
//   the neck, where it goes up into the head and down into the collar
//   an arm (sleeve or bare) where it comes out of the shoulder
//   a bare leg where it goes down into its shoe
//   the underside of the chin where it dips into the front of the collar when he nods: it is hidden under his jaw
import * as T from '../vendor/three.module.js';
let src = await (await fetch('../traveller.js?' + Date.now())).text();
src = src.replace(/from '\.\//g, "from '" + location.origin + "/") + '\nexport { Mesh as __Mesh };';
const mod = await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
const Mesh = mod.__Mesh;
export const BONES = mod.BONES, SETS = mod.SETS, SETS_2 = mod.SETS_2;
let n = 0, pieces = [];
for (const fn of ['skin', 'face']) {
  const orig = Mesh.prototype[fn];
  Mesh.prototype[fn] = function (...a) { const i0 = this.idx.length; const r = orig.apply(this, a); pieces.push({ kind: fn, no: n++, i0, i1: this.idx.length, rect: (fn === 'skin' ? a[0].rect : a[1]).join(',') }); return r; };
}
const RECT = { '0,0,40,52': 'face', '40,0,88,20': 'hair', '40,20,12,12': 'hairTop', '52,20,12,12': 'skin', '64,20,12,12': 'skinShade', '76,20,12,12': 'shoe', '88,20,12,12': 'collar', '100,20,12,12': 'nose', '112,20,12,12': 'noseShade', '40,32,20,20': 'jaw', '60,32,20,20': 'jawShade', '80,32,12,12': 'chin', '0,52,64,48': 'torso', '64,52,32,32': 'sleeve', '96,52,32,32': 'leg', '0,100,64,28': 'skirt', '64,100,24,12': 'brim', '64,112,64,16': 'crown' };
const NAME = BONES.map((b) => b[0]);
// a traveller, with what the check needs to know about his mesh
export function make(outfit) {
  pieces = []; n = 0;
  const t = mod.makeTraveller(outfit), mine = pieces.slice();
  if (!mine.length) throw new Error('no pieces: a cached mesh?');
  const g = t.mesh.geometry, idx = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const bonesOf = (v) => { const r = []; if (sw.getX(v) > 0.001) r.push(NAME[si.getX(v)]); if (sw.getY(v) > 0.001) r.push(NAME[si.getY(v)]); return r; };
  const tris = [];
  mine.forEach((pc, pi) => {
    const used = new Set(); for (let i = pc.i0; i < pc.i1; i++) for (const b of bonesOf(idx[i])) used.add(b);
    const rect = RECT[pc.rect] || pc.rect, all = [...used];
    let label = rect;
    if (rect === 'skin' || rect === 'skinShade') {
      if (all.every((b) => b === 'head')) label = 'headSkin';
      else if (all.includes('head')) label = 'neck';
      else if (all.some((b) => b.startsWith('hand'))) label = 'hand';
      else if (all.some((b) => b.startsWith('arm') || b.startsWith('fore'))) label = 'arm';
      else if (all.some((b) => b.startsWith('leg') || b.startsWith('shin') || b.startsWith('foot'))) label = 'bareLeg';
    }
    pc.label = label; pc.rectName = rect;
    for (let i = pc.i0; i < pc.i1; i += 3) {
      const vs = [idx[i], idx[i + 1], idx[i + 2]], bs = new Set(vs.flatMap(bonesOf));
      const pos = g.attributes.position, mid = [0, 1, 2].map((k) => +((['getX', 'getY', 'getZ'].map((fn) => (pos[fn](vs[0]) + pos[fn](vs[1]) + pos[fn](vs[2])) / 3))[k]).toFixed(3));
      const armShare = (v) => (NAME[si.getX(v)].startsWith('arm') ? sw.getX(v) : 0) + (NAME[si.getY(v)].startsWith('arm') ? sw.getY(v) : 0);
      const upper = vs.every((v) => armShare(v) >= 0.499);            // all of it is on an upper arm: from the shoulder to the ring at the elbow
      tris.push({ pi, vs, bone: bs.size === 1 ? [...bs][0] : null, bones: [...bs].join('+'), mid, upper, rect, label, v: null, lo: [0, 0, 0], hi: [0, 0, 0] });
    }
  });
  const vertLabel = []; for (const tr of tris) for (const v of tr.vs) vertLabel[v] = tr.label;
  return { t, tris, vertLabel };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function pierce(p, q, t) {
  const e1 = sub(t[1], t[0]), e2 = sub(t[2], t[0]), d = sub(q, p), h = cross(d, e2), a = dot(e1, h);
  if (Math.abs(a) < 1e-12) return null;
  const f = 1 / a, s = sub(p, t[0]), u = f * dot(s, h); const E = 0.03;
  if (u < E || u > 1 - E) return null;
  const qq = cross(s, e1), v = f * dot(d, qq);
  if (v < E || u + v > 1 - E) return null;
  const tt = f * dot(e2, qq);
  if (tt < E || tt > 1 - E) return null;
  return [p[0] + d[0] * tt, p[1] + d[1] * tt, p[2] + d[2] * tt];
}
const v3 = new T.Vector3(), INV = new T.Matrix4(), CHEST_INV = new T.Matrix4();
// where every corner of the mesh is now
export function skinned(t) {
  t.group.updateMatrixWorld(true); t.mesh.skeleton.update();
  const pos = t.mesh.geometry.attributes.position, P = [];
  for (let i = 0; i < pos.count; i++) { t.mesh.getVertexPosition(i, v3); P.push([v3.x, v3.y, v3.z]); }
  return P;
}
const NECK_WITH = ['chin', 'torso', 'collar', 'jaw', 'jawShade', 'headSkin', 'hair', 'face'];
const SHOULDER = 0.16;
// the kinds of crossing there are now: { 'a x b': { count, pt } }
export function crossings(m, P) {
  const { t, tris } = m;
  for (const tr of tris) { tr.v = [P[tr.vs[0]], P[tr.vs[1]], P[tr.vs[2]]]; for (let k = 0; k < 3; k++) { tr.lo[k] = Math.min(tr.v[0][k], tr.v[1][k], tr.v[2][k]); tr.hi[k] = Math.max(tr.v[0][k], tr.v[1][k], tr.v[2][k]); } }
  // (the corners are in the mesh's own space, so the shoulders must be too: he may have run somewhere and turned)
  INV.copy(t.mesh.matrixWorld).invert();
  const sh = ['armL', 'armR'].map((k) => { v3.setFromMatrixPosition(t.bones[k].matrixWorld).applyMatrix4(INV); return [v3.x, v3.y, v3.z]; });
  CHEST_INV.copy(t.bones.chest.matrixWorld).invert().multiply(t.mesh.matrixWorld);   // from the mesh's space to the chest's own
  const found = {}, left = m.left || (m.left = {});
  // from the mesh's space to each hand's own (the wrist joint is at 0, and the ring of a cuff is 5 mm beyond it)
  const HANDS = {}; for (const k of ['handL', 'handR']) HANDS[k] = new T.Matrix4().copy(t.bones[k].matrixWorld).invert().multiply(t.mesh.matrixWorld);
  for (let a = 0; a < tris.length; a++) for (let b = 0; b < tris.length; b++) {
    const A = tris[a], B = tris[b];
    if (A.pi === B.pi || A.rect === B.rect) continue;               // the same cloth or the same skin: cannot be seen
    if (A.bone !== null && A.bone === B.bone) continue;             // both belong to the same bone: as built
    if (A.lo[0] > B.hi[0] || A.hi[0] < B.lo[0] || A.lo[1] > B.hi[1] || A.hi[1] < B.lo[1] || A.lo[2] > B.hi[2] || A.hi[2] < B.lo[2]) continue;
    const la = A.label, lb = B.label;
    if ((la === 'neck' && NECK_WITH.includes(lb)) || (lb === 'neck' && NECK_WITH.includes(la))) continue;
    if ((la === 'bareLeg' && lb === 'shoe') || (lb === 'bareLeg' && la === 'shoe')) continue;
    const arm = (la === 'sleeve' || la === 'arm') && lb === 'torso' || (lb === 'sleeve' || lb === 'arm') && la === 'torso';
    const chin = (la === 'chin' && (lb === 'torso' || lb === 'collar')) || (lb === 'chin' && (la === 'torso' || la === 'collar'));
    for (let e = 0; e < 3; e++) {
      const pt = pierce(A.v[e], A.v[(e + 1) % 3], B.v);
      if (!pt) continue;
      if (arm && sh.some((s) => Math.hypot(pt[0] - s[0], pt[1] - s[1], pt[2] - s[2]) < SHOULDER)) continue;
      // The end of a hand is inside the end of its sleeve as the model is built (the cuff goes with the hand). When the
      // wrist bends, the wall of the sleeve passes through that hidden end. Behind the ring of the cuff it cannot be seen.
      if ((la === 'hand' && lb === 'sleeve') || (la === 'sleeve' && lb === 'hand')) {
        const H = la === 'hand' ? A : B, S = la === 'hand' ? B : A;
        if (H.bone && S.bones.split('+').includes(H.bone)) {
          v3.set(pt[0], pt[1], pt[2]).applyMatrix4(HANDS[H.bone]);
          if (v3.y > -0.0055 && Math.hypot(v3.x, v3.z) < 0.07) { left.insideCuff = (left.insideCuff || 0) + 1; continue; }
        }
      }
      // An upper arm comes out of the torso as the model is built: its sleeve is inside the torso at the shoulder and
      // outside it at the elbow. Where along the upper arm it comes out moves with the pose, and that is not a cut.
      // (A ring at the elbow that is inside the torso is: then the forearm's part of the sleeve cuts the torso too.)
      if (arm && ((la === 'sleeve' || la === 'arm') ? A : B).upper) { left.upperArm = (left.upperArm || 0) + 1; continue; }
      if (chin) { v3.set(pt[0], pt[1], pt[2]).applyMatrix4(CHEST_INV); if (v3.z > 0 && Math.abs(v3.x) < 0.1 && v3.y > 0.12 && v3.y < 0.24) continue; }
      const key = [la, lb].sort().join(' x ');
      const f = found[key] || (found[key] = { count: 0, pt: pt.map((x) => +x.toFixed(3)), pts: [] }); f.count++;
      if (m.keepAll) f.pts.push(pt.map((x) => +x.toFixed(3)));
      if (m.detail === key) (f.who || (f.who = [])).push(`${la}[${A.bones}] built at ${A.mid} edge ${e} through ${lb}[${B.bones}] built at ${B.mid}, at ${pt.map((x) => +x.toFixed(3))}`);
    }
  }
  return found;
}
