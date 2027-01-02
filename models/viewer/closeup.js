// A close-up of Klip at the platform, looking north. The camera stands low and looks a little up at him.
// Here the land is as deep as it looks: it runs 190 metres to the sky. In the lobby view the same land is drawn flat and short.
import * as T from 'three';
import { makeInspector } from './inspector/inspector.js';
import { InspectorAnim } from './inspector/inspector-anim.js';
import { makeThing } from '../lobby/lobby.js';
import { makeTree } from '../trees/trees.js';
import { makeLand } from '../lobby/land.js';

const EYE = 1.28, BACK = 4.2, KLIP_Z = -2.2, EDGE = -3.95, SKY = -190;
export function makeCloseup({ tex, sheet, stuck, scene }) {
  const s = scene('#81A8BE'), L = 40; let seed = 11, tris = 0; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // far away many pixels of a texture fall on one of the phone, so there the texture is averaged first
  const calm = (m) => { const t = m.material.map; t.generateMipmaps = true; t.minFilter = T.NearestMipmapNearestFilter; t.needsUpdate = true; return m; };
  const ground = (name, w, z1, z0, fine) => { const m = calm(sheet(s, name, w, z1 - z0, [0, 0, (z0 + z1) / 2], { flat: true })); m.material.map.repeat.multiplyScalar(fine); return m; };
  const e = tex['platform-edge-timber-top'].image.height / 32;
  sheet(s, 'platform-gravel', L, 8, [0, 0, EDGE + 4], { flat: true }); sheet(s, 'platform-edge-timber-top', L, e, [0, 0.004, EDGE + e / 2], { flat: true });
  sheet(s, 'ballast', L, 3.4, [0, -0.35, EDGE - 1.7], { flat: true }); sheet(s, 'track-across', L, 3, [0, -0.345, EDGE - 1.75], { flat: true });
  const strip = (name, w, y, z, fine = 1) => { const i = tex[name].image, h = i.height / 32 / fine, m = sheet(s, name, w, h, [0, y + h / 2, z]); m.material.map.repeat.set(w * 32 * fine / i.width, 1); return m; };
  strip('verge-tall', L, -0.36, EDGE - 3.1);
  { const m = sheet(s, 'wild-meadow-near', L, 0.6, [0, -0.19, EDGE - 3.33], { flat: true }); m.rotation.x = -Math.PI / 2 + 0.66; }
  const A = EDGE - 3.5; ground('wild-meadow-near', 60, A, -17, 1).position.y = -0.02; ground('wild-meadow-mid', 90, -17, -44, 0.5).position.y = -0.02; ground('wild-meadow-far', 220, -44, SKY, 0.22).position.y = -0.02;
  // the painted plain stands at the end, no higher than the eye, so the line where the land ends is level and bare
  const plain = tex['wild-plain'].image, px = 0.27, ph = plain.height * px; { const m = sheet(s, 'wild-plain', 220, ph, [0, EYE + 0.9 - ph / 2, SKY + 1]); m.material.map.repeat.set(220 / (plain.width * px), 1); }
  { const i = tex['sky-tall'].image, h = i.height * px, m = sheet(s, 'sky-tall', 330, h, [0, EYE + 0.5 + h / 2, SKY]); m.material.map.repeat.set(330 / (i.width * px), 1); }
  const land = (shape, o) => { const q = makeLand(shape, tex, o); s.add(q.group); tris += q.triangles; return q; };
  const put = (n, x, z, a, size, tree) => { const t = tree ? makeTree(n, tex) : makeThing(n, tex, size); t.group.position.set(x, 0, z); t.group.rotation.y = a; t.group.scale.setScalar(size); t.group.getObjectByName('shadow').visible = false; s.add(t.group); };
  // The terrain. He stands left of the middle, so the land opens to his right: there the line is bare, and one thing breaks it
  // at the edge of the picture. In the west that is a linden, in the middle an outcrop, in the east a birch.
  for (const [shape, x, z, w, h, d, turn, fine, more] of [
    ['outcrop', 5.2, -22, 1.5, 1.75, 1.6, -0.1, 0.8], ['bank', 3.4, -12.5, 1.9, 0.62, 1.5, 0.1, 1], ['bank', -3.6, -14, 2.2, 0.7, 1.6, -0.1, 1], ['bank', 9.6, -13, 2.0, 0.66, 1.5, -0.12, 1], ['bank', -9.8, -12.5, 1.9, 0.6, 1.5, 0.1, 1],
    ['swell', -21, -70, 12, 3.4, 9, 0, 0.35, { grass: 'wild-meadow-mid', pale: 0.2 }], ['swell', 62, -130, 24, 5.4, 12, 0, 0.2, { grass: 'wild-meadow-far', pale: 0.5 }]])
    land(shape, { at: [x, -0.03, z], size: [w, h, d], turn, fine, ...more });
  put('bent-linden', -1.0, -24, 0.4, 1, true); put('swept-birch', 11.2, -21, 0.3, 1, true); put('field-stone', 3.3, -19, 0.25, 1); put('fir', 13.2, -95, 0, 1.1, true); put('young-fir', 15.5, -98, 0, 1, true); put('linden', -2, -110, 0, 1, true);
  for (const [x, z, w, n, kind] of [[-2.2, -8.2, 1.6, 9, 'cow-parsley'], [2.3, -8.6, 1.6, 9, 'cornflowers'], [-7.5, -8.4, 2.4, 10, 'cornflowers'], [7.6, -8.5, 2.4, 10, 'cow-parsley']]) for (let i = 0; i < n; i++) stuck(s, kind, x + (rnd() + rnd() - 1) * w, -0.03, z - rnd() * 1.6);
  for (const [x, z, n] of [[-5.2, -17, 'b'], [7.4, -18, 'a'], [-12, -20, 'a'], [14.5, -18, 'b']]) stuck(s, 'wild-bush-' + n, x, -0.03, z);
  const klip = makeInspector(); s.add(klip.group); klip.group.position.z = KLIP_Z; const anim = new InspectorAnim(klip); let at = 0;
  const shade = new T.Mesh(new T.CircleGeometry(0.38, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.set(0, 0.012, KLIP_Z); s.add(shade);
  return { s, pan: 7, triangles: tris, klip, anim,
    tick(dt) { anim.update(dt); klip.group.position.x += at; shade.position.x = at; },      // his animation stands on its own spot; the page moves him along the platform
    aim(camera, W, viewH, x) {
      const wide = 1.95; at = x; camera.aspect = W / viewH; camera.fov = 2 * Math.atan(wide / 2 / BACK * viewH / W) * 180 / Math.PI; camera.near = 1; camera.far = 260;
      // the camera looks level, and the picture is moved up instead of the camera being tilted, so that nothing leans
      camera.position.set(x + 0.27, EYE, KLIP_Z + BACK); camera.rotation.set(0, 0, 0); camera.setViewOffset(W, viewH, 0, -Math.round(viewH * 0.14), W, viewH); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    } };
}
