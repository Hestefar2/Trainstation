// What is on the page of the cozy rural town: the new things in twos, and one wide platform with the village behind it, in flat open land.
export { TOWN_KINDS as KINDS } from '../lobby/town.js';
export const EDGE = -3.95, WIDE = 11;                    // the platform's edge, and how far the world is finished to each side of the middle
export function makeSet({ T, tex, sheet, stuck, makePlace }) {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // The land behind the track is flat. It looks deep because everything gets smaller towards the horizon: each strip of
  // fields is thinner than the one before it, with finer textures, until a painted plain and the sky stand behind it.
  // The camera never looks farther north than it does here. Above the painted sky goes its top colour, for taller phones.
  const END = EDGE - 6.35;                                // where the plain and the sky stand
  const field = (s, name, x0, x1, z0, z1, fine) => { const m = sheet(s, name, x1 - x0, z1 - z0, [(x0 + x1) / 2, 0.002, (z0 + z1) / 2], { flat: true }); m.material.map.repeat.multiplyScalar(fine); };
  const strip = (s, name, x, w, y, z, fine = 1) => { const h = tex[name].image.height / 32 / fine, m = sheet(s, name, w, h, [x, y + h / 2, z]); m.material.map.repeat.set(w * 32 * fine / tex[name].image.width, 1); return m; };
  function dress(s) {
    const L = WIDE * 2 + 2;
    // the platform and the track
    sheet(s, 'platform-gravel', L, 20, [0, 0, EDGE + 10], { flat: true }); const e = tex['platform-edge-timber-top'].image.height / 32; sheet(s, 'platform-edge-timber-top', L, e, [0, 0.004, EDGE + e / 2], { flat: true });
    sheet(s, 'ballast', L, 3.4, [0, -0.35, EDGE - 1.7], { flat: true }); sheet(s, 'track-across', L, 3, [0, -0.345, EDGE - 1.75], { flat: true });
    // the verge: a grass bank up from the track, a fence on it
    const bank = sheet(s, 'meadow', L, 0.55, [0, -0.17, EDGE - 3.3], { flat: true }); bank.rotation.x = -Math.PI / 2 + 0.68; strip(s, 'verge-tall', 0, L, -0.36, EDGE - 3.06);
    strip(s, 'fence-post-rail', 0, L, 0, EDGE - 3.62);
    for (let i = 0; i < 30; i++) { const n = ['poppies', 'cornflowers', 'cow-parsley', 'poppies'][Math.floor(rnd() * 4)], x = (rnd() - 0.5) * L; stuck(s, n, x, -0.02, EDGE - 3.5 - rnd() * 0.4); }
    // four strips of land: [from, to, how fine, what grows there from west to east]
    const A = EDGE - 3.5, LAND = [[A, A - 1.25, 1, [['meadow', -12, 12]]], [A - 1.25, A - 1.95, 1.4, [['wheat-field', -12, -7.4], ['hay-field', -7.4, -2.9], ['wheat-field', -2.9, 2.2], ['meadow', 2.2, 5.2], ['wheat-field', 5.2, 9.1], ['hay-field', 9.1, 12]]],
      [A - 1.95, A - 2.45, 1.8, [['hay-field', -12, -8.6], ['ploughed-field', -8.6, -4.6], ['meadow', -4.6, -0.8], ['hay-field', -0.8, 4.0], ['ploughed-field', 4.0, 7.2], ['meadow', 7.2, 12]]], [A - 2.45, END, 2, [['wheat-field', -12, -6.0], ['meadow', -6.0, -2.0], ['wheat-field', -2.0, 1.4], ['meadow', 1.4, 6.4], ['wheat-field', 6.4, 12]]]];
    for (const [z1, z0, fine, row] of LAND) for (const [n, a, b] of row) field(s, n, a, b, z0, z1, fine);
    sheet(s, 'lane-along', 1.5, 1.3, [0.25, 0.008, A - 0.62], { flat: true });
    strip(s, 'wheat-edge', -0.35, 5.1, 0, A - 1.25, 1.6); strip(s, 'hedgerow-front', -5.15, 4.5, 0, A - 1.25, 2.4); strip(s, 'fence-post-rail', 3.7, 3, 0, A - 1.25, 1.5); strip(s, 'wheat-edge', -9.7, 4.6, 0, A - 1.25, 1.6); strip(s, 'wheat-edge', 7.15, 3.9, 0, A - 1.25, 1.6); strip(s, 'hedgerow-front', 10.55, 2.9, 0, A - 1.25, 2.4);
    for (const [x, w] of [[-9.4, 5.2], [-3.6, 2.6], [9.2, 5.6]]) strip(s, 'hedgerow-front', x, w, -0.02, A - 1.95, 5); for (const [x, w] of [[-7, 4], [1.9, 5], [7.6, 3]]) strip(s, 'hedgerow-front', x, w, -0.02, A - 2.45, 7);
    strip(s, 'far-plain', 0, 24, 0, END, 2); strip(s, 'far-rise', 0, 24, 0.46, END - 0.05, 2); strip(s, 'sky-open', 0, 24, 0.3, END - 0.1, 2).position.y = 0.3 + 96 / 128;
    sheet(s, 'cabbage-rows', 1.4, 0.6, [-3.55, 0.01, A - 0.6], { flat: true }); sheet(s, 'cabbage-rows', 1.5, 0.6, [6.0, 0.01, A - 0.65], { flat: true });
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
  const places = { platform: makePlace('#A4C4D6', dress, [
    // on the platform. In the middle: what the plan of the lobby has, and the new things
    ['name-board', -1.75, -2.55], ['lantern', 2.75, -2.7], ['flower-barrel', 1.9, -2.75], ['drum-clock', 2.3, 0.4], ['milk-stand', -2.35, 0.3], ['park-bench', 0.1, 2.6], ['flower-crate', -2.35, 3.9], ['pile', 2.1, 4.6], ['signpost', -0.5, 5.7],
    // west and east of it, where the camera pans past
    ['milk-cart', -5.0, -2.3], ['young-fir', -8.3, -1.2], ['flower-crate', -6.6, -2.7], ['house-clock', -6.2, 1.6], ['linden', -8.0, 3.6], ['lantern', -4.4, 4.2], ['flower-barrel', -5.6, 5.4], ['trolley', 5.2, -2.3], ['flower-barrel', 6.9, -2.75], ['birch', 8.2, 0.2], ['milk-stand', 5.6, 2.0], ['lantern', 4.4, 4.9], ['bent-linden', 7.6, 5.0],
    // the village, never walked to
// few houses, and open land between them. The farther away, the smaller
    ['thatch-cottage', -2.2, -8.3, 0.12, 0.62], ['haystack', -0.75, -8.25, 0, 0.42], ['windmill', 2.35, -9.15, 0.06, 0.36],
    ['timber-cottage', -5.3, -8.3, -0.08, 0.6], ['church', -8.4, -9.1, 0.08, 0.36], ['hay-cart', -6.7, -8.05, 0.1, 0.5], ['birch', -9.6, -8.4, 1, 0.45],
    ['timber-cottage', 7.9, -8.3, 0.1, 0.6], ['bent-linden', 4.6, -8.45, 0.5, 0.45], ['hay-cart', 9.5, -8.1, -0.15, 0.5], ['fir', 10.6, -8.5, 0, 0.42]],
  [0.3, 1.2], [[0, -1.2, 1.6, 0.5], [1, 1.2, -1.4, -0.6], [3, 1.0, 4.0, 2.4], [4, -6.0, 3.4, 0.4], [5, 6.3, 3.2, -0.4]], { x0: -9, x1: 9, z0: -3.35, z1: 7 }) };
  places.platform.pan = WIDE - 3.5;
  return { places, start: 'platform', title: { flowers: 'Flowers', milk: 'Milk churns', sign: 'Signs', cottage: 'Cottages', landmark: 'Windmill and church', hay: 'Hay', platform: 'Platform' },
    items: [[['Flowers', 'flowers'], ['Milk', 'milk'], ['Signs', 'sign']], [['Cottages', 'cottage'], ['Landmarks', 'landmark'], ['Hay', 'hay']], [['Platform', 'platform'], ['Train', 'train'], ['Show blocked', 'blocked']]],
    look: (W, viewH) => ({ z: EDGE + (viewH / 2 - 310 * W / 393) * 6.3 / W / Math.sin(35 * Math.PI / 180) }) };
}
