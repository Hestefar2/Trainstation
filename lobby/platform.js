// The platform of the lobby: the first piece of the one world that the lobby is.
// North is -z. From north to south: the sky, the open land (the horizon Jonas approved, made by the MODELS chat), the
// track, the platform's edge, the platform, and the station with the way out to the square.
// There is no train here, only its place (train.js). There are no things on the platform yet either.
//   const p = await makePlatform(T, loadTexture); scene.add(p.group); p.update(dt) every frame.
import { makeTree, prepare } from '../models/trees/trees.js';
import { makeThing } from '../models/lobby/lobby.js';
import { makeLand } from '../models/lobby/land.js';
import { makeTrainSlot } from './train.js';

export const EDGE = -3.95;            // where the platform ends at the track
export const WIDE = 12;               // the world is finished this far to each side of the middle
// Where the plan of the screen has its lines, in game pixels down an iPhone 15 (393 x 852). The early plan had the
// edge at 250. It is 60 lower here, so that more of the horizon is seen. Change EDGE_DOWN and everything follows.
export const EDGE_DOWN = 310, WALK_DEEP = 422, ROOF_DOWN = EDGE_DOWN + 18 + WALK_DEEP;
const TOWN = '../models/viewer/textures-town/', TREES = '../models/trees/textures/', THINGS = '../models/lobby/textures/', OLD = '../models/viewer/textures-lobby/';
const FILES = {
  'platform-gravel': TOWN, 'platform-edge-timber-top': TOWN, ballast: TOWN, 'track-across': TOWN, 'wild-meadow-near': TOWN, 'wild-meadow-mid': TOWN, 'wild-meadow-far': TOWN,
  'verge-tall': TOWN, 'wild-grass-edge': TOWN, 'wild-plain': TOWN, 'sky-tall': TOWN, cornflowers: TOWN, 'cow-parsley': TOWN, 'wild-bush-a': TOWN, 'wild-bush-b': TOWN, 'rock-plane': TOWN, 'wild-slope': TOWN,
  'fir-skirt': TREES, 'linden-skirt': TREES, 'birch-skirt': TREES, bark: TREES, 'bark-birch': TREES, 'bark-linden': TREES, leaves: TREES,
  'roof-tiles': THINGS, 'stone-carved': THINGS, 'brick-red': OLD,
};
export const SKY = '#81A8BE';         // the top colour of the painted sky, for what a tall phone sees above it

export async function makePlatform(T, { walkEnd, wallAt }) {
  const tex = {}, loader = new T.TextureLoader();
  await Promise.all(Object.entries(FILES).map(async ([n, dir]) => { tex[n] = prepare(await loader.loadAsync(new URL(dir + n + '.png', import.meta.url).href)); }));
  const group = new T.Group(), L = WIDE * 2;
  function sheet(name, w, h, [x, y, z], { flat = false, fit = false } = {}) {       // textures keep 32 pixels to the metre
    const i = tex[name].image, t = tex[name].clone(); if (!fit) t.repeat.set(w * 32 / i.width, h * 32 / i.height); t.needsUpdate = true;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 })); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); group.add(m); return m;
  }
  const stuck = (name, x, y, z) => sheet(name, tex[name].image.width / 32, tex[name].image.height / 32, [x, y + tex[name].image.height / 64, z], { fit: true });

  // ---------------------------------------------------------------- the platform and the track
  sheet('platform-gravel', L, 40, [0, 0, EDGE + 20], { flat: true });
  const e = tex['platform-edge-timber-top'].image.height / 32; sheet('platform-edge-timber-top', L, e, [0, 0.004, EDGE + e / 2], { flat: true });
  sheet('ballast', L, 3.4, [0, -0.35, EDGE - 1.7], { flat: true }); sheet('track-across', L, 3, [0, -0.345, EDGE - 1.75], { flat: true });

  // ---------------------------------------------------------------- the horizon
  // This is the land of the MODELS chat's page (models/viewer/set-town.js), the one Jonas approved as the horizon of the
  // lobby, put here unchanged: flat and open, nature only, in three depths that each are calmer and paler than the one
  // in front. Each strip is thinner than the one before it, with finer textures, until a painted plain and the sky.
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const END = EDGE - 6.35;
  const field = (name, x0, x1, z0, z1, fine) => { const m = sheet(name, x1 - x0, z1 - z0, [(x0 + x1) / 2, 0.002, (z0 + z1) / 2], { flat: true }); m.material.map.repeat.multiplyScalar(fine); };
  const strip = (name, x, w, y, z, fine = 1) => { const h = tex[name].image.height / 32 / fine, m = sheet(name, w, h, [x, y + h / 2, z]); m.material.map.repeat.set(w * 32 * fine / tex[name].image.width, 1); return m; };
  const A = EDGE - 3.5, B = A - 1.3, C = B - 0.85;
  const bank = sheet('wild-meadow-near', L, 0.55, [0, -0.17, EDGE - 3.3], { flat: true }); bank.rotation.x = -Math.PI / 2 + 0.68; strip('verge-tall', 0, L, -0.36, EDGE - 3.06);
  field('wild-meadow-near', -WIDE, WIDE, B, A, 1); field('wild-meadow-mid', -WIDE, WIDE, C, B, 1.5); field('wild-meadow-far', -WIDE, WIDE, END, C, 2);
  for (const [z, fine, step] of [[B, 1.5, 1.7], [C, 2.4, 1.3]]) for (let x = -11.5; x < 11.5; x += step * (0.7 + rnd() * 0.9)) { const m = strip('wild-grass-edge', x, 0.7 + rnd() * 1.3, -0.02, z + 0.02 + rnd() * 0.34, fine); m.material.map.offset.x = Math.floor(rnd() * 256) / 256; }
  strip('wild-plain', 0, L, 0, END, 2); strip('sky-tall', 0, L, 0.3, END - 0.1, 2);
  for (const [shape, x, z, w, h, d, turn, fine, more] of [
    ['outcrop', 0.5, -8.9, 0.62, 0.72, 0.4, -0.1, 1.8], ['bank', -8.6, -8.5, 1.2, 0.3, 0.45, 0.06, 1.3], ['bank', 4.3, -8.75, 1.1, 0.28, 0.4, -0.05, 1.4], ['bank', 9.3, -8.9, 1.1, 0.3, 0.4, 0.08, 1.4],
    ['swell', -4.6, -9.7, 1.9, 0.36, 0.3, 0, 2, { grass: 'wild-meadow-mid', pale: 0.2 }], ['swell', 8.0, -10.0, 2.3, 0.34, 0.2, 0, 2, { grass: 'wild-meadow-far', pale: 0.4 }], ['swell', -11.2, -10.0, 1.8, 0.32, 0.2, 0, 2, { grass: 'wild-meadow-far', pale: 0.4 }]])
    group.add(makeLand(shape, tex, { at: [x, 0, z], size: [w, h, d], turn, fine, ...more }).group);
  for (const [x, z, w, n, kind] of [[-9.6, -7.75, 1.5, 6, 'cow-parsley'], [-5.0, -7.8, 1.3, 6, 'cornflowers'], [-1.9, -7.7, 1.1, 5, 'cow-parsley'], [1.1, -7.95, 0.9, 4, 'cornflowers'], [4.5, -7.75, 1.4, 5, 'cornflowers'], [8.9, -7.8, 1.3, 6, 'cow-parsley']])
    for (let i = 0; i < n; i++) stuck(kind, x + (rnd() + rnd() - 1) * w, -0.02, z + (rnd() - 0.5) * 0.7);
  for (const [x, z, q, n] of [[-10.3, -8.2, 0.9, 'a'], [-4.3, -8.55, 0.7, 'b'], [-3.9, -8.5, 0.8, 'a'], [3.1, -8.6, 0.7, 'a'], [5.0, -8.3, 0.8, 'b'], [9.9, -8.45, 0.8, 'a'], [-7.0, -9.3, 0.4, 'a'], [-0.9, -9.35, 0.36, 'b'], [1.9, -9.5, 0.36, 'a'], [7.1, -9.4, 0.4, 'b']]) stuck('wild-bush-' + n, x, -0.02, z).scale.setScalar(q);
  // One thing to rest the eye on for each screen (a leaning linden, a stone, a birch), and far away single trees with wide gaps.
  const TREE = ['fir', 'young-fir', 'linden', 'bent-linden', 'birch', 'swept-birch'];
  for (const [n, x, z, turn, size] of [['bent-linden', -6.5, -8.35, 0.4, 0.5], ['field-stone', -0.35, -8.4, 0.25, 0.45], ['swept-birch', 6.6, -8.35, 0.3, 0.5],
    ['fir', -9.3, -9.5, 0, 0.2], ['young-fir', -9.0, -9.55, 0, 0.2], ['linden', -3.5, -9.6, 0, 0.17], ['birch', 2.6, -9.6, 0, 0.17], ['linden', 3.0, -9.65, 1, 0.15], ['young-fir', 9.2, -9.55, 0, 0.2], ['fir', 9.6, -9.6, 0, 0.17], ['linden', 10.5, -9.4, 0, 0.2]]) {
    const t = TREE.includes(n) ? makeTree(n, tex) : makeThing(n, tex, size); t.group.position.set(x, 0, z); t.group.rotation.y = turn; t.group.scale.setScalar(size); t.group.getObjectByName('shadow').visible = false; group.add(t.group);
  }

  // ---------------------------------------------------------------- the station, at the bottom of the screen
  // A stand-in until the station is a real model: we look over its roof, and the way out to the square is a lane
  // through it under an arch. `wallAt` is where its wall stands, `walkEnd` where its roof begins to hide the ground.
  const H = 2.5, GAP = 1.15, RISE = Math.tan(8 * Math.PI / 180), DEEP = 16, slope = Math.atan(RISE), len = DEEP / Math.cos(slope);
  for (const side of [-1, 1]) {
    const w = WIDE - GAP, r = sheet('roof-tiles', w, len, [side * (GAP + w / 2), H + DEEP * RISE / 2, wallAt + DEEP / 2]); r.rotation.x = -Math.PI / 2 - slope;
    const wall = sheet('brick-red', DEEP, H + 0.4, [side * GAP, (H + 0.4) / 2, wallAt + DEEP / 2]); wall.rotation.y = -side * Math.PI / 2;
  }
  const arch = sheet('stone-carved', GAP * 2 + 0.5, 1.2, [0, H + 0.2, wallAt + 0.6]); arch.rotation.x = -Math.PI / 2 - slope;
  sheet('stone-carved', GAP * 2 + 0.5, 0.5, [0, H - 0.05, wallAt + 1.2]).rotation.y = Math.PI; sheet('stone-carved', GAP * 2 + 0.5, 0.5, [0, H - 0.05, wallAt + 1.2]);

  // ---------------------------------------------------------------- what the game needs to know
  const train = makeTrainSlot(T, { edge: EDGE }); group.add(train.group);
  const block = (side) => ({ x: side * (GAP + WIDE / 2), z: walkEnd + 10, w: WIDE, d: 20 });       // the station, and the ground its roof hides
  return {
    group, train, tex,
    walk: { x0: -WIDE + 1, x1: WIDE - 1, z0: EDGE + 0.6, z1: wallAt + 2.5 },       // where feet can be: the platform, and into the lane
    solids: [block(-1), block(1)],
    wayOut: { x: 0, z: wallAt + 1.5 },                                            // walk here to leave for the square
    update(dt) { train.update(dt); },
  };
}
