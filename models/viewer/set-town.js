// What is on the page of the cozy rural town: the new things in twos, and one wide platform with the village behind it.
export { TOWN_KINDS as KINDS } from '../lobby/town.js';
export const EDGE = -3.95, WIDE = 11;                    // the platform's edge, and how far the world is finished to each side of the middle
export function makeSet({ T, tex, sheet, stuck, makePlace }) {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // the land behind the village: flat to FOOT, then it rises
  const FOOT = -9.5, rise = (x, z) => { const d = Math.max(0, FOOT - z); return d * 0.34 + Math.min(1, d) * 0.12 * Math.sin(x * 0.9 + 1) + 0.16 * Math.min(1, d) * Math.sin(x * 0.37); };
  function field(s, name, x0, x1, z0, z1) {               // a piece of that land, laid over its shape
    const nx = Math.ceil((x1 - x0) / 0.5), nz = Math.ceil((z1 - z0) / 0.5), g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, u = g.attributes.uv, i = tex[name].image;
    for (let n = 0; n < p.count; n++) { const x = x0 + (p.getX(n) + 0.5) * (x1 - x0), z = z1 - (p.getY(n) + 0.5) * (z1 - z0), y = rise(x, z); p.setXYZ(n, x, y, z); u.setXY(n, x * 32 / i.width, -(z - y * 0.5) * 32 / i.height); }
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tex[name] })));
  }
  const strip = (s, name, x, w, y, z) => { const h = tex[name].image.height / 32; return sheet(s, name, w, h, [x, y + h / 2, z]); };
  const wave = (s, name, x0, x1, z) => { for (let x = x0; x < x1 - 0.01; x += 1) { const w = Math.min(1, x1 - x), m = strip(s, name, x + w / 2, w, (rise(x, z) + rise(x + w, z)) / 2 - 0.05, z), a = m.geometry.attributes.uv; for (let n = 0; n < a.count; n++) a.setX(n, a.getX(n) + x * 32 / tex[name].image.width / (w * 32 / tex[name].image.width)); m.rotation.z = Math.atan2(rise(x + w, z) - rise(x, z), w); } };
  function dress(s) {
    const L = WIDE * 2 + 2;
    // the platform and the track
    sheet(s, 'platform-gravel', L, 20, [0, 0, EDGE + 10], { flat: true }); const e = tex['platform-edge-timber-top'].image.height / 32; sheet(s, 'platform-edge-timber-top', L, e, [0, 0.004, EDGE + e / 2], { flat: true });
    sheet(s, 'ballast', L, 3.4, [0, -0.35, EDGE - 1.7], { flat: true }); sheet(s, 'track-across', L, 3, [0, -0.345, EDGE - 1.75], { flat: true });
    // the verge: a grass bank up from the track, a fence on it
    const bank = sheet(s, 'meadow', L, 0.55, [0, -0.17, EDGE - 3.3], { flat: true }); bank.rotation.x = -Math.PI / 2 + 0.68; strip(s, 'verge-tall', 0, L, -0.36, EDGE - 3.06);
    sheet(s, 'meadow', L, -FOOT + EDGE - 3.5 + 0.02, [0, 0, (FOOT + EDGE - 3.5) / 2], { flat: true });
    strip(s, 'fence-post-rail', 0, L, 0, EDGE - 3.62);
    for (let i = 0; i < 34; i++) { const n = ['poppies', 'cornflowers', 'cow-parsley', 'poppies'][Math.floor(rnd() * 4)], x = (rnd() - 0.5) * L; stuck(s, n, x, -0.02, EDGE - 3.5 - rnd() * 0.5); }
    // lanes from the village up over the hill
    for (const x of [0.15, 6.9, -6.4]) sheet(s, 'lane-along', 1.5, -FOOT + EDGE - 3.6, [x, 0.006, (FOOT + EDGE - 3.7) / 2], { flat: true });
    // the fields, with hedges between them
    const F = [['hay-field', -12, -9.6], ['wheat-field', -9.6, -6.2], ['hay-field', -6.2, -3.3], ['ploughed-field', -3.3, 0], ['hay-field', 0, 2.9], ['wheat-field', 2.9, 6.5], ['ploughed-field', 6.5, 10.4], ['meadow', 10.4, 12]], G = [['meadow', -12, -6.5], ['ploughed-field', -6.5, -2.4], ['wheat-field', -2.4, 2.2], ['ploughed-field', 2.2, 6.2], ['hay-field', 6.2, 12]];
    for (const [n, a, b] of F) field(s, n, a, b, -11.4, FOOT); for (const [n, a, b] of G) field(s, n, a, b, -15, -11.4); field(s, 'meadow', -12, 12, -24, -15);
    wave(s, 'hedgerow-front', -12, 12, -11.4); wave(s, 'hedgerow-front', -12, 12, -15);
    for (const [n, a, b] of [['hedgerow-front', -12, -9.6], ['wheat-edge', -9.6, -6.2], ['fence-post-rail', -6.2, -3.3], ['hedgerow-front', -3.3, 0], ['fence-post-rail', 0, 2.9], ['wheat-edge', 2.9, 6.5], ['hedgerow-front', 6.5, 12]]) wave(s, n, a, b, FOOT + 0.05);
    for (const [x, z, w, d] of [[5.9, -8.05, 1.5, 0.7], [-3.4, -8.1, 1.4, 0.6], [9.6, -8.3, 2, 0.9]]) sheet(s, 'cabbage-rows', w, d, [x, 0.008, z], { flat: true });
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
  const places = { platform: makePlace('#A9CBDC', dress, [
    // on the platform. In the middle: what the plan of the lobby has, and the new things
    ['name-board', -1.75, -2.55], ['lantern', 2.75, -2.7], ['flower-barrel', 1.9, -2.75], ['drum-clock', 2.3, 0.4], ['milk-stand', -2.35, 0.3], ['park-bench', 0.1, 2.6], ['flower-crate', -2.35, 3.9], ['pile', 2.1, 4.6], ['signpost', -0.5, 5.7],
    // west and east of it, where the camera pans past
    ['milk-cart', -5.0, -2.3], ['young-fir', -8.3, -1.2], ['flower-crate', -6.6, -2.7], ['house-clock', -6.2, 1.6], ['linden', -8.0, 3.6], ['lantern', -4.4, 4.2], ['flower-barrel', -5.6, 5.4], ['trolley', 5.2, -2.3], ['flower-barrel', 6.9, -2.75], ['birch', 8.2, 0.2], ['milk-stand', 5.6, 2.0], ['lantern', 4.4, 4.9], ['bent-linden', 7.6, 5.0],
    // the village, never walked to
    ['thatch-cottage', -2.05, -8.55, 0.12, H], ['windmill', 1.35, -8.95, 0.06, 0.62], ['young-fir', 2.95, -9.1, 0, 0.55], ['swept-birch', -3.55, -9.1, 0.4, 0.5], ['haystack', -0.35, -8.95, 0, 0.5],
    ['timber-cottage', -4.55, -8.6, -0.08, H], ['church', -8.1, -8.5, 0.08, 0.62], ['hay-cart', -5.35, -8.0, 0.1, 0.6], ['birch', -10.0, -8.7, 1, 0.55], ['linden', -6.3, -9.0, 0, 0.5],
    ['timber-cottage', 4.55, -8.6, 0.1, H], ['thatch-cottage', 8.5, -8.65, -0.1, H], ['bent-linden', 6.4, -9.0, 0.5, 0.52], ['hay-cart', 2.75, -8.1, -0.15, 0.55], ['haystack', 10.0, -8.6, 0, 0.5], ['fir', 10.7, -9.1, 0, 0.5]],
  [0.3, 1.2], [[0, -1.2, 1.6, 0.5], [1, 1.2, -1.4, -0.6], [3, 1.0, 4.0, 2.4], [4, -6.0, 3.4, 0.4], [5, 6.3, 3.2, -0.4]], { x0: -9, x1: 9, z0: -3.35, z1: 7 }) };
  places.platform.pan = WIDE - 3.5;
  return { places, start: 'platform', title: { flowers: 'Flowers', milk: 'Milk churns', sign: 'Signs', cottage: 'Cottages', landmark: 'Windmill and church', hay: 'Hay', platform: 'Platform' },
    items: [[['Flowers', 'flowers'], ['Milk', 'milk'], ['Signs', 'sign']], [['Cottages', 'cottage'], ['Landmarks', 'landmark'], ['Hay', 'hay']], [['Platform', 'platform'], ['Train', 'train'], ['Show blocked', 'blocked']]],
    look: (W, viewH) => ({ z: EDGE + (viewH / 2 - 310 * W / 393) * 6.3 / W / Math.sin(35 * Math.PI / 180) }) };
}
