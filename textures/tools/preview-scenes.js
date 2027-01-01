// The try-out scenes behind the pictures in textures/pictures. It needs three.js and the traveller code beside it;
// it is kept here as a record of the camera and the scale, not as part of the game.
let _s=7;Math.random=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};
import * as T from './vendor/three.module.js';
import { makeTraveller, randomOutfit } from './traveller.js';
const W = 393, H = 852;
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
const loader = new T.TextureLoader();
const PPM = { outside: 16, inside: 32 };
const cache = {};
async function tex(name) {
  if (!cache[name]) {
    const t = await loader.loadAsync('tex/' + name + '.png');
    t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = T.RepeatWrapping;
    cache[name] = t;
  }
  return cache[name];
}
// a flat piece w x h metres with the texture laid at its true scale. shade darkens it (for walls turned away from the light)
async function piece(name, w, h, shade = 1, ox = 0, oy = 0) {
  const base = await tex(name), t = base.clone(); t.needsUpdate = true;
  const ppm = PPM[name.split('/')[0]];
  t.repeat.set(w * ppm / base.image.width, h * ppm / base.image.height); t.offset.set(ox, oy);
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color: new T.Color(shade, shade, shade) }));
}
const flat = (w, h, color) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color }));
async function ground(scene, name, x0, x1, z0, z1, y = 0) {
  const m = await piece(name, x1 - x0, z1 - z0); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); scene.add(m); return m;
}
async function wall(scene, name, x0, x1, y0, y1, z, shade = 1) {
  const m = await piece(name, x1 - x0, y1 - y0, shade); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); scene.add(m); return m;
}
function box(scene, x0, x1, y0, y1, z, color) { const m = flat(x1 - x0, y1 - y0, color); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); scene.add(m); return m; }
const shadowGeo = new T.CircleGeometry(0.26, 8), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
let unit = null;
function person(scene, x, z, yaw) {
  const t = makeTraveller(randomOutfit(true));
  if (!unit) { const b = new T.Box3().setFromObject(t.group); unit = 1.75 / (b.max.y - b.min.y); window.tall = b.max.y - b.min.y; }
  const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.01; s.scale.set(1 / unit, 0.75 / unit, 1);
  t.group.add(s); t.group.scale.setScalar(unit); t.group.position.set(x, 0, z); t.group.rotation.y = yaw; scene.add(t.group);
}
function newScene(bg) {
  const scene = new T.Scene(); scene.background = new T.Color(bg);
  scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9)); const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
  return scene;
}
// the camera looks down at the ground; px is how many game pixels one metre is across the middle of the screen
function cam(pitchDeg, px, lookZ, lookY = 0, fov = 30) {
  const c = new T.PerspectiveCamera(fov, W / H, 1, 400), d = (H / 2) / (px * Math.tan(fov * Math.PI / 360)), p = pitchDeg * Math.PI / 180;
  c.position.set(0, lookY + d * Math.sin(p), lookZ + d * Math.cos(p)); c.lookAt(0, lookY, lookZ); return c;
}
async function roofOver(scene, x0, x1, y, z, depth = 5, rise = 2.2) {
  const len = Math.hypot(depth, rise), m = await piece('outside/roof-tiles', x1 - x0, len);
  m.rotation.x = -Math.atan2(depth, rise); m.position.set((x0 + x1) / 2, y + rise / 2, z - depth / 2); scene.add(m);
  box(scene, x0 - 0.1, x1 + 0.1, y - 0.25, y + 0.1, z + 0.02, 0x5a2a1c);
}
function windowAt(scene, x, y, z, w = 1.1, h = 1.5) {
  box(scene, x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.12, y + h + 0.12, z + 0.02, 0xf0e6cf);
  box(scene, x - w / 2, x + w / 2, y, y + h, z + 0.03, 0x34485a);
  box(scene, x - 0.04, x + 0.04, y, y + h, z + 0.04, 0xf0e6cf); box(scene, x - w / 2, x + w / 2, y + h * 0.55, y + h * 0.55 + 0.08, z + 0.04, 0xf0e6cf);
}
async function door(scene, name, x, z, w = 1.3, h = 2.3) {
  box(scene, x - w / 2 - 0.15, x + w / 2 + 0.15, 0, h + 0.15, z + 0.02, 0x3a2418);
  await wall(scene, name, x - w / 2, x + w / 2, 0, h, z + 0.03);
  box(scene, x + w / 2 - 0.28, x + w / 2 - 0.16, h * 0.45, h * 0.45 + 0.12, z + 0.04, 0xe2b64a);
}
const scenes = {
  async square() {
    const s = newScene(0x9cc3dd), zb = -9;
    await ground(s, 'outside/square-setts', -14, 14, zb, 9);
    await ground(s, 'outside/street-flagstones', -14, 14, 9, 11);
    await ground(s, 'outside/road-asphalt', -14, 14, 11, 22, -0.15);
    box(s, -14, 14, -0.15, 0, 11, 0x8e8778);
    await wall(s, 'outside/brick-red', -14, 14, 1, 7, zb); await wall(s, 'outside/stone-base', -14, 14, 0, 1, zb + 0.01);
    box(s, -1.8, 1.8, 0, 4.2, zb + 0.02, 0xd9c9a8); box(s, -1.5, 1.5, 0, 3.9, zb + 0.03, 0x2b2420);   // the archway
    await door(s, 'outside/wood-green', -4.2, zb); await door(s, 'outside/wood-green', 4.2, zb);
    for (const x of [-4.2, 4.2]) windowAt(s, x, 4.2, zb);
    windowAt(s, 0, 5, zb, 1.4, 1.4);
    await roofOver(s, -14, 14, 7, zb);
    [[-3, -4, 0.4], [2.5, -2, -0.6], [-1, 1, 2.6], [3.5, 3, 3.5], [-4, 4.5, 1.2], [0.5, 5.5, -2.2], [4, -5.5, 0.1], [-2.2, 7, 0.8], [1.8, 7.5, 2.9], [-4.4, -0.5, -1.2]].forEach(([x, z, a]) => person(s, x, z, a));
    return [s, cam(48, 34, 0.5)];
  },
  async street() {
    const s = newScene(0x9cc3dd), zb = -8;
    await ground(s, 'outside/street-flagstones', -14, 14, zb, 9);
    await ground(s, 'outside/grass', -2, 2, 1.5, 5, 0.02);
    await wall(s, 'outside/hedge', -2, 2, 0, 0.9, 5); const ht = await piece('outside/hedge', 4, 0.6); ht.rotation.x = -Math.PI / 2; ht.position.set(0, 0.9, 4.7); s.add(ht);
    const aw = await piece('outside/awning-green', 4, 2); aw.rotation.x = -Math.PI / 3; aw.position.set(2.6, 2.9, zb + 0.8); s.add(aw);
    await ground(s, 'outside/road-asphalt', -14, 14, 9, 22, -0.15); box(s, -14, 14, -0.15, 0, 9, 0x8e8778);
    const houses = [[-14, -6.2, 'outside/plaster-rose', 6.2, 'outside/wood-brown'], [-6.2, -0.4, 'outside/brick-yellow', 7, 'outside/wood-green'], [-0.4, 5.6, 'outside/plaster-green', 5.8, 'outside/wood-brown'], [5.6, 14, 'outside/plaster-blue', 6.6, 'outside/wood-green']];
    for (const [x0, x1, t, h, d] of houses) {
      await wall(s, t, x0, x1, 0.6, h, zb); await wall(s, 'outside/stone-base', x0, x1, 0, 0.6, zb + 0.01);
      box(s, x0, x0 + 0.12, 0, h, zb + 0.015, 0x5b4a3a);
      const cx = (x0 + x1) / 2;
      await door(s, d, cx + 1.2, zb); windowAt(s, cx - 1.3, 1.2, zb); windowAt(s, cx - 1.3, 3.6, zb); windowAt(s, cx + 1.2, 3.6, zb);
      await roofOver(s, x0, x1, h, zb);
    }
    [[-3.5, -4, 0.4], [2.5, -3, -0.6], [-3, 0, 2.6], [3.5, 1, 3.5], [-4, 4.5, 1.2], [0.5, 6.5, -2.2], [4, -5.5, 0.1], [2.6, 6.5, 2]].forEach(([x, z, a]) => person(s, x, z, a));
    return [s, cam(48, 34, 0.5)];
  },
  async platform() {
    const s = newScene(0x9cc3dd), e = -5;
    await ground(s, 'outside/platform-slabs', -14, 14, e + 1, 13);
    const edge = await piece('outside/platform-edge', 28, 1); edge.rotation.x = -Math.PI / 2; edge.position.set(0, 0, e + 0.5); s.add(edge);
    box(s, -14, 14, -0.9, 0, e, 0x5b564e);
    const tr = await piece('outside/track', 28, 3); tr.rotation.x = -Math.PI / 2; tr.position.set(0, -0.9, e - 1.5); s.add(tr);
    const tr2 = await piece('outside/track', 28, 3); tr2.rotation.x = -Math.PI / 2; tr2.position.set(0, -0.9, e - 5); s.add(tr2);
    await ground(s, 'outside/ballast', -14, 14, e - 3.5, e - 3, -0.9); await ground(s, 'outside/ballast', -14, 14, e - 9, e - 6.5, -0.9);
    await ground(s, 'outside/grass', -14, 14, e - 16, e - 9, -0.9);
    // the kiosk
    await wall(s, 'outside/wood-green', -4.6, -1.6, 0, 2.4, 1); box(s, -4.2, -2, 1, 2, 1.02, 0x2b2420); box(s, -4.3, -1.9, 0.9, 1, 1.03, 0xd9a93a);
    const top = await piece('outside/awning-red', 3.4, 2); top.rotation.x = -Math.PI / 2.6; top.position.set(-3.1, 2.75, 0.3); s.add(top);
    await wall(s, 'outside/fence-white', 6, 14, -0.9, 1.1, e - 9);
    await wall(s, 'outside/hedge', -14, 6, -0.9, 1.1, e - 9);
    [[2, -2, 0.4], [-1, 0.5, -0.6], [3.5, 2.5, 2.6], [-3.6, 4, 3.5], [0.8, 5, 1.2], [4, 6.5, -2.2], [-2, 7.5, 0.1], [1.5, -3.2, 3.1]].forEach(([x, z, a]) => person(s, x, z, a));
    return [s, cam(48, 34, 0.5)];
  },
  async ticketOffice() {
    const s = newScene(0x2b2420), zb = -3.2;
    await ground(s, 'inside/floor-checker', -5, 5, zb, 4);
    await wall(s, 'inside/wall-paper', -5, 5, 1.5, 4.5, zb); await wall(s, 'inside/wall-panelling', -5, 5, 0, 1.5, zb + 0.01);
    box(s, -1.3, 1.3, 1.5, 3.3, zb + 0.02, 0x3a2418); box(s, -1.15, 1.15, 1.5, 3.15, zb + 0.03, 0x54646a);   // the clerk's window
    await ground(s, 'inside/carpet-red', -1, 1, -1.4, 4, 0.01);
    await wall(s, 'inside/counter-front', -5, 5, 0, 1, -1.4);
    const top = await piece('inside/counter-top', 10, 0.5); top.rotation.x = -Math.PI / 2; top.position.set(0, 1, -1.65); s.add(top);
    [[-1.1, 1.5], [0.1, 2.1], [1.2, 1.4]].forEach(([x, z]) => person(s, x, z, Math.PI));
    return [s, cam(24, 68, -0.9, 1.25)];
  },
  async lostAndFound() {
    const s = newScene(0x2b2420), zb = -3.2;
    await ground(s, 'inside/floor-planks', -5, 5, zb, 4);
    await wall(s, 'inside/wall-paper', -5, 5, 3.2, 4.5, zb); await wall(s, 'inside/wall-boards', -5, 5, 0, 3.2, zb + 0.01);
    await wall(s, 'inside/counter-front', -5, 5, 0, 1, -1.4);
    const ct = await piece('inside/counter-top', 10, 0.5); ct.rotation.x = -Math.PI / 2; ct.position.set(0, 1, -1.65); s.add(ct);
    for (const y of [1.6, 2.3, 3.0]) {
      const board = await piece('inside/shelf', 10, 0.5); board.position.set(0, y, zb + 0.6); s.add(board);
      const topb = await piece('inside/shelf', 10, 0.5, 0.8); topb.rotation.x = -Math.PI / 2; topb.position.set(0, y + 0.25, zb + 0.35); s.add(topb);
    }
    [[-1.2, 1.5], [0.2, 2.1], [1.3, 1.4]].forEach(([x, z]) => person(s, x, z, Math.PI));
    return [s, cam(24, 68, -0.9, 1.25)];
  },
};
window.png = {};
for (const [name, make] of Object.entries(scenes)) {
  const [s, c] = await make();
  renderer.render(s, c);
  window.png[name] = renderer.domElement.toDataURL('image/png');
}
window.done = true;
