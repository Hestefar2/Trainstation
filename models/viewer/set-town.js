// What is on the page of the cozy rural town: the new things in twos, and one wide platform with open nature behind it.
export { TOWN_KINDS as KINDS } from '../lobby/town.js';
import { makeLand } from '../lobby/land.js';
import { makeCloseup } from './closeup.js';
export const EDGE = -3.95, WIDE = 11;                    // the platform's edge, and how far the world is finished to each side of the middle
export function makeSet({ T, tex, sheet, stuck, makePlace }) {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // The land behind the track is flat. It looks deep because everything gets smaller towards the horizon: each strip of
  // land is thinner than the one before it, with finer textures, until a painted plain and the sky stand behind it.
  // The camera never looks farther north than it does here. Above the painted sky goes its top colour, for taller phones.
  const END = EDGE - 6.35;                                // where the plain and the sky stand
  const field = (s, name, x0, x1, z0, z1, fine) => { const m = sheet(s, name, x1 - x0, z1 - z0, [(x0 + x1) / 2, 0.002, (z0 + z1) / 2], { flat: true }); m.material.map.repeat.multiplyScalar(fine); };
  const strip = (s, name, x, w, y, z, fine = 1) => { const h = tex[name].image.height / 32 / fine, m = sheet(s, name, w, h, [x, y + h / 2, z]); m.material.map.repeat.set(w * 32 * fine / tex[name].image.width, 1); return m; };
  function dress(s) {
    const L = WIDE * 2 + 2;
    // the platform and the track
    sheet(s, 'platform-gravel', L, 20, [0, 0, EDGE + 10], { flat: true }); const e = tex['platform-edge-timber-top'].image.height / 32; sheet(s, 'platform-edge-timber-top', L, e, [0, 0.004, EDGE + e / 2], { flat: true });
    sheet(s, 'ballast', L, 3.4, [0, -0.35, EDGE - 1.7], { flat: true }); sheet(s, 'track-across', L, 3, [0, -0.345, EDGE - 1.75], { flat: true });
    // The land, from the Form of the horizon: nature only, flat, open, three depths, each calmer and paler than the one in front.
    const A = EDGE - 3.5, B = A - 1.3, C = B - 0.85;
    const bank = sheet(s, 'wild-meadow-near', L, 0.55, [0, -0.17, EDGE - 3.3], { flat: true }); bank.rotation.x = -Math.PI / 2 + 0.68; strip(s, 'verge-tall', 0, L, -0.36, EDGE - 3.06);
    field(s, 'wild-meadow-near', -12, 12, B, A, 1); field(s, 'wild-meadow-mid', -12, 12, C, B, 1.5); field(s, 'wild-meadow-far', -12, 12, END, C, 2);
    // the line between two depths is broken: tufts of grass in pieces, some nearer and some farther, with gaps
    for (const [z, fine, step] of [[B, 1.5, 1.7], [C, 2.4, 1.3]]) for (let x = -11.5; x < 11.5; x += step * (0.7 + rnd() * 0.9)) { const m = strip(s, 'wild-grass-edge', x, 0.7 + rnd() * 1.3, -0.02, z + 0.02 + rnd() * 0.34, fine); m.material.map.offset.x = Math.floor(rnd() * 256) / 256; }
    strip(s, 'wild-plain', 0, 24, 0, END, 2); strip(s, 'sky-tall', 0, 24, 0.3, END - 0.1, 2);
    // the terrain: the same few tilted planes as in the close-up of Klip, built small. Low, so most of the line stays bare
    for (const [shape, x, z, w, h, d, turn, fine, more] of [
      ['outcrop', 0.5, -8.9, 0.62, 0.72, 0.4, -0.1, 1.8], ['bank', -8.6, -8.5, 1.2, 0.3, 0.45, 0.06, 1.3], ['bank', 4.3, -8.75, 1.1, 0.28, 0.4, -0.05, 1.4], ['bank', 9.3, -8.9, 1.1, 0.3, 0.4, 0.08, 1.4],
      ['swell', -4.6, -9.7, 1.9, 0.36, 0.3, 0, 2, { grass: 'wild-meadow-mid', pale: 0.2 }], ['swell', 8.0, -10.0, 2.3, 0.34, 0.2, 0, 2, { grass: 'wild-meadow-far', pale: 0.4 }], ['swell', -11.2, -10.0, 1.8, 0.32, 0.2, 0, 2, { grass: 'wild-meadow-far', pale: 0.4 }]])
      s.add(makeLand(shape, tex, { at: [x, 0, z], size: [w, h, d], turn, fine, ...more }).group);
    // wild flowers in drifts, never in a row: [the middle of a drift, how wide, how many, which]
    for (const [x, z, w, n, kind] of [[-9.6, -7.75, 1.5, 6, 'cow-parsley'], [-5.0, -7.8, 1.3, 6, 'cornflowers'], [-1.9, -7.7, 1.1, 5, 'cow-parsley'], [1.1, -7.95, 0.9, 4, 'cornflowers'], [4.5, -7.75, 1.4, 5, 'cornflowers'], [8.9, -7.8, 1.3, 6, 'cow-parsley']])
      for (let i = 0; i < n; i++) stuck(s, kind, x + (rnd() + rnd() - 1) * w, -0.02, z + (rnd() - 0.5) * 0.7);
    // bushes: [x, z, how small, which]
    for (const [x, z, q, n] of [[-10.3, -8.2, 0.9, 'a'], [-4.3, -8.55, 0.7, 'b'], [-3.9, -8.5, 0.8, 'a'], [3.1, -8.6, 0.7, 'a'], [5.0, -8.3, 0.8, 'b'], [9.9, -8.45, 0.8, 'a'], [-7.0, -9.3, 0.4, 'a'], [-0.9, -9.35, 0.36, 'b'], [1.9, -9.5, 0.36, 'a'], [7.1, -9.4, 0.4, 'b']]) stuck(s, 'wild-bush-' + n, x, -0.02, z).scale.setScalar(q);
    // the train, which comes and goes
    const train = new T.Group(); s.add(train); const put = (name, w, h, at, o) => { const m = sheet(s, name, w, h, at, o); train.add(m); return m; }, hang = (name, x, y, z) => train.add(stuck(s, name, x, y, z));
    put('iron-black', 0.4, 2.5, [0, 0.95, -4.75]);                    // the bellows between two carriages
    for (const side of [-1, 1]) {
      const C = 14, cx = side * (C / 2 + 0.14); put('carriage-side-maroon', C, 84 / 32, [cx, 84 / 64 - 0.35, -4.5]); put('carriage-side-cream-top', C, 40 / 32, [cx, 1.65, -4.49]);
      for (const x of [1.55, 9.2]) hang('carriage-door-maroon', side * x, -0.3, -4.47); for (const x of [3.55, 5.4, 7.25, 11.1, 12.9]) hang('carriage-window', side * x, 1.15, -4.47);
      const N = 6, p = [], u = [], ix = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI, z = -5.8 + Math.cos(a) * 1.36, y = 2.26 + Math.sin(a) * 0.5; p.push(cx - C / 2, y, z, cx + C / 2, y, z); u.push(0, i / N * 2.2, C / 2, i / N * 2.2); } for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); train.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tex['carriage-roof'] })));
    }
    const t = { there: false, at: 0, tick: 0 }; train.position.x = 40; train.visible = false;
    return { train: t, tick: (dt) => { t.at = Math.max(0, Math.min(1, t.at + (t.there ? dt : -dt) / 2.6)); const k = 1 - (1 - t.at) ** 3; train.position.x = (1 - k) * 40; train.visible = t.at > 0; } };
  }
  const H = 0.72;
  const places = { platform: makePlace('#81A8BE', dress, [
    // on the platform. In the middle: what the plan of the lobby has, and the new things
    ['name-board', -1.75, -2.55], ['lantern', 2.75, -2.7], ['flower-barrel', 1.9, -2.75], ['drum-clock', 2.3, 0.4], ['milk-stand', -2.35, 0.3], ['park-bench', 0.1, 2.6], ['flower-crate', -2.35, 3.9], ['pile', 2.1, 4.6], ['signpost', -0.5, 5.7],
    // west and east of it, where the camera pans past
    ['milk-cart', -5.0, -2.3], ['young-fir', -8.3, -1.2], ['flower-crate', -6.6, -2.7], ['house-clock', -6.2, 1.6], ['linden', -8.0, 3.6], ['lantern', -4.4, 4.2], ['flower-barrel', -5.6, 5.4], ['trolley', 5.2, -2.3], ['flower-barrel', 6.9, -2.75], ['birch', 8.2, 0.2], ['milk-stand', 5.6, 2.0], ['lantern', 4.4, 4.9], ['bent-linden', 7.6, 5.0],
    // the land, never walked to. One thing to rest the eye on for each screen: a leaning linden, a stone, a birch
    ['bent-linden', -6.5, -8.35, 0.4, 0.5], ['field-stone', -0.35, -8.4, 0.25, 0.45], ['swept-birch', 6.6, -8.35, 0.3, 0.5],
    // far away: single trees and small groups, with wide gaps
    ['fir', -9.3, -9.5, 0, 0.2], ['young-fir', -9.0, -9.55, 0, 0.2], ['linden', -3.5, -9.6, 0, 0.17], ['birch', 2.6, -9.6, 0, 0.17], ['linden', 3.0, -9.65, 1, 0.15], ['young-fir', 9.2, -9.55, 0, 0.2], ['fir', 9.6, -9.6, 0, 0.17], ['linden', 10.5, -9.4, 0, 0.2]],
  [0.3, 1.2], [[0, -1.2, 1.6, 0.5], [1, 1.2, -1.4, -0.6], [3, 1.0, 4.0, 2.4], [4, -6.0, 3.4, 0.4], [5, 6.3, 3.2, -0.4]], { x0: -9, x1: 9, z0: -3.35, z1: 7 }) };
  places.platform.pan = WIDE - 3.5;
  return { places, start: 'platform', closeup: makeCloseup, title: { klip: 'Klip', flowers: 'Flowers', milk: 'Milk churns', sign: 'Signs', cottage: 'Cottages', landmark: 'Windmill and church', hay: 'Hay', stone: 'Stones', platform: 'Platform' },
    items: [[['Flowers', 'flowers'], ['Milk', 'milk'], ['Signs', 'sign'], ['Klip', 'klip']], [['Cottages', 'cottage'], ['Landmarks', 'landmark'], ['Hay', 'hay'], ['Stones', 'stone']], [['Platform', 'platform'], ['Horizon', 'horizon'], ['Train', 'train'], ['Blocked', 'blocked']]],
    // up: 0 is the platform, 1 is lifted to the horizon for an event, with the level line in the middle. Same angle, same lens: the camera only glides north.
    look: (W, viewH, up = 0) => { const m = 6.3 / W / Math.sin(35 * Math.PI / 180), rest = EDGE + (viewH / 2 - 310 * W / 393) * m, high = EDGE - 7.15 - 0.03 * viewH * m; return { z: rest + (high - rest) * up }; } };
}
