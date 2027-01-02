// Shows one try-out scene from views.py with travellers on it. Outside, the view is exactly the one of the traveller
// test with sixty (lowres.js). It needs three.js and the traveller code beside it, and the views folder.
let _s = 11; Math.random = () => { _s = (_s * 16807) % 2147483647; return _s / 2147483647; };
import * as T from './vendor/three.module.js';
import { makeTraveller, randomOutfit } from './traveller.js';
const q = new URLSearchParams(location.search), W = 393, H = 852;
const scenes = await (await fetch('views/scenes.json?' + Date.now())).json(), sc = scenes[q.get('scene')];
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
const scene = new T.Scene(); scene.background = new T.Color(sc.sky);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
let camera;
if (sc.camera.kind === 'crowd') {
  camera = new T.PerspectiveCamera(44, W / H, 1, 90);
  const dist = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
  camera.position.set(0, dist * 0.55, dist * 0.85); camera.lookAt(0, -0.6, 0);
} else {                                   // inside: lower and twice as close
  const fov = 30, c = sc.camera, d = (H / 2) / (c.px * Math.tan(fov * Math.PI / 360)), p = c.pitch * Math.PI / 180;
  camera = new T.PerspectiveCamera(fov, W / H, 0.5, 90);
  camera.position.set(0, c.look[0] + d * Math.sin(p), c.look[1] + d * Math.cos(p)); camera.lookAt(0, c.look[0], c.look[1]);
}
const loader = new T.TextureLoader();
for (const pl of sc.planes) {
  const tex = await loader.loadAsync('views/' + pl.img + '?' + Date.now());
  tex.colorSpace = T.SRGBColorSpace; tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false;
  const m = new T.Mesh(new T.PlaneGeometry(pl.w, pl.h), new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }));
  const [x, y, z] = pl.pos;
  if (pl.kind === 'floor') { m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); }
  else if (pl.kind === 'wall') m.position.set(x, y + pl.h / 2, z);
  else { m.rotation.x = -pl.tilt; m.position.set(x, y + pl.h / 2 * Math.cos(pl.tilt), z - pl.h / 2 * Math.sin(pl.tilt)); }
  scene.add(m);
}
for (const bx of sc.boxes || []) {                    // boxes that are really built: one texture of the box set on each face
  const mats = [];
  for (const n of [bx.side[0], bx.side[1], bx.top, bx.top, bx.side[2], bx.side[3]]) {
    const t = await loader.loadAsync('views/' + n + '.png?' + Date.now());
    t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false;
    mats.push(new T.MeshBasicMaterial({ map: t }));
  }
  const m = new T.Mesh(new T.BoxGeometry(bx.s, bx.s, bx.s), mats);
  m.position.set(bx.x, bx.y + bx.s / 2, bx.z); m.rotation.y = bx.yaw; scene.add(m);
}
const shadowGeo = new T.CircleGeometry(0.24, 8), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
function person(x, z, yaw) {
  const t = makeTraveller(randomOutfit(true));
  const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1); t.group.add(s);
  t.group.position.set(x, 0, z); t.group.rotation.y = yaw; scene.add(t.group);
}
if (q.get('people') !== '0') {
  if (sc.people === 'sixty') { for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) person((c - 2.5) * 0.85 + (Math.random() - 0.5) * 0.4, (r - 4.5) * 0.85 + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 2.4); }
  else for (const [x, z, yaw] of sc.people) person(x, z, yaw);
}
renderer.render(scene, camera);
window.png = renderer.domElement.toDataURL('image/png'); window.done = true;
