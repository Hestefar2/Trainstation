// A demo of the textures: the try-out scenes that textures/tools/views.py puts together from the kits
// (views/scenes.json and the pictures beside it), shown the way the game draws them. Pick a place and drag to turn.
import * as T from 'three';
import { makeTraveller, randomOutfit } from './traveller/traveller.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const VIEWS = new URL('./views/', import.meta.url).href;
const scenes = await (await fetch(VIEWS + 'scenes.json')).json();
const loader = new T.TextureLoader(), cache = new Map();
function tex(file) {
  if (!cache.has(file)) cache.set(file, loader.loadAsync(VIEWS + file).then((t) => {
    t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return t;
  }));
  return cache.get(file);
}
function tiled(t, rx, ry) {                          // the same picture, repeated rx times across and ry times up
  const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c;
}
const darkCopy = (map) => new T.MeshBasicMaterial({ map, color: 0x2E1C14, transparent: true, opacity: 0.3, alphaTest: 0.15, depthWrite: false });
const shadowGeo = new T.CircleGeometry(0.24, 8), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });

async function build(sc) {
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const scene = new T.Scene(); scene.background = new T.Color(sc.sky);
  const standing = [];
  scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
  const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
  for (const pl of sc.planes) {
    const m = new T.Mesh(new T.PlaneGeometry(pl.w, pl.h), new T.MeshBasicMaterial({ map: await tex(pl.img), alphaTest: 0.5 }));
    const [x, y, z] = pl.pos;
    if (pl.kind === 'floor') {
      m.rotation.x = -Math.PI / 2; m.position.set(x, y + (pl.lift || 0), z);
      if (pl.profile) {                              // a floor that slopes: its height follows the [z, height] points
        m.geometry = new T.PlaneGeometry(pl.w, pl.h, 1, 64);
        const pts = [...pl.profile].sort((a, b) => a[0] - b[0]), pos = m.geometry.attributes.position;
        const at = (wz) => { if (wz <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (wz <= pts[i][0]) { const [z0, y0] = pts[i - 1], [z1, y1] = pts[i]; return y0 + (y1 - y0) * (wz - z0) / (z1 - z0); } return pts[pts.length - 1][1]; };
        for (let i = 0; i < pos.count; i++) pos.setZ(i, at(z - pos.getY(i)));
        m.position.y = 0;
      }
      if (pl.lift) {                                 // lies on the ground a little raised: its shadow falls to the bottom right
        const sh = new T.Mesh(m.geometry, darkCopy(m.material.map));
        sh.rotation.x = -Math.PI / 2; sh.position.set(x + 0.6 * pl.lift, y + 0.008, z + 0.8 * pl.lift); sh.renderOrder = 1; m.renderOrder = 2; scene.add(sh);
      }
    }
    else if (pl.kind === 'wall' && pl.off) {        // hangs on the wall: its own sheet off the wall, and its shadow on the wall
      m.position.set(x, y + pl.h / 2, z + pl.off); m.renderOrder = 2;
      const sh = new T.Mesh(m.geometry, new T.MeshBasicMaterial({ map: m.material.map, color: 0x2E1C14, transparent: true, opacity: 0.3, alphaTest: 0.15, depthWrite: false }));
      sh.position.set(x + 0.6 * pl.off, y + pl.h / 2 - 0.8 * pl.off, z + 0.035); sh.renderOrder = 1; scene.add(sh);
    }
    else if (pl.kind === 'wall') m.position.set(x, y + pl.h / 2, z);
    else { m.rotation.x = -pl.tilt; m.position.set(x, y + pl.h / 2 * Math.cos(pl.tilt), z - pl.h / 2 * Math.sin(pl.tilt)); }
    scene.add(m);
    for (const [n, sx, sz] of pl.stand || []) {       // plants painted from the side stand up on the ground, with a small shadow under them
      const t = await tex(n + '.png'), w = t.image.width / 32, h = t.image.height / 32;
      const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 }));
      p.position.set(sx, y + h / 2, sz); scene.add(p); standing.push(p);
      const sh = new T.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.set(sx, y + 0.006, sz); sh.scale.set(w * 1.5, 0.5, 1); scene.add(sh);
    }
  }
  const drifting = [];
  for (const w of sc.waters || []) {                 // a sheet of the sea that repeats and drifts: the light under the surface, the glints on it
    const t = await tex(w.img + '.png'), W = w.x1 - w.x0, D = w.z1 - w.z0;
    const map = tiled(t, W / (t.image.width / 32), D / (t.image.height / 32));
    const m = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map, alphaTest: 0.5 }));
    m.rotation.x = -Math.PI / 2; m.position.set((w.x0 + w.x1) / 2, w.y, (w.z0 + w.z1) / 2); scene.add(m);
    drifting.push({ map, vx: w.drift[0] / (t.image.width / 32), vz: w.drift[1] / (t.image.height / 32), px: 1 / t.image.width });
  }
  const blob = (x, y, z, rx, rz) => { const sh = new T.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.set(x, y + 0.01, z); sh.scale.set(rx / 0.24, rz / 0.24, 1); scene.add(sh); };
  const slab = (x, y, z, w, d) => { const sh = new T.Mesh(new T.PlaneGeometry(w, d), shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.set(x, y + 0.01, z); scene.add(sh); };
  for (const b of sc.blocks || []) {                 // things that are built: a simple block with a texture on each face, repeated by the metre
    const side = await tex(b.side + '.png'), top = await tex(b.top + '.png');
    const mat = (t, w, h) => new T.MeshBasicMaterial({ map: tiled(t, w / (t.image.width / 32), h / (t.image.height / 32)) });
    const ms = [mat(side, b.d, b.h), mat(side, b.d, b.h), mat(top, b.w, b.top === b.side ? b.d : Math.max(b.d, top.image.height / 32)), mat(top, b.w, b.d), mat(side, b.w, b.h), mat(side, b.w, b.h)];
    const mesh = new T.Mesh(new T.BoxGeometry(b.w, b.h, b.d), ms); mesh.position.set(b.x, b.y + b.h / 2, b.z); scene.add(mesh);
    if (b.shadow === 'box') slab(b.x + 0.12, b.y, b.z + 0.1, b.w + 0.25, b.d + 0.45);
    else if (b.shadow) blob(b.x + 0.15, b.y, b.z + 0.1, b.shadow[0], b.shadow[1]);
  }
  for (const c of sc.cards || []) {                  // standing sheets that face the front, such as a fence
    const t = await tex(c.img + '.png');
    const mesh = new T.Mesh(new T.PlaneGeometry(c.w, c.h), new T.MeshBasicMaterial({ map: tiled(t, c.w / (t.image.width / 32), 1), alphaTest: 0.5, side: T.DoubleSide }));
    mesh.position.set(c.x, c.y + c.h / 2, c.z); scene.add(mesh);
    slab(c.x + 0.08, c.y, c.z + 0.1, c.w, 0.22);
  }
  for (const l of sc.lumps || []) {                  // a rock: a rough lump with the rock texture on it
    const t = await tex(l.img + '.png');
    const mesh = new T.Mesh(new T.DodecahedronGeometry(l.r, 0), new T.MeshLambertMaterial({ map: tiled(t, l.r * 1.2, l.r * 1.2), flatShading: true }));
    mesh.scale.set(1.25, 0.75, 1); mesh.rotation.y = l.x * 1.7; mesh.position.set(l.x, (l.y || 0) + l.r * 0.3, l.z); scene.add(mesh);      // l.y: the height of the ground it stands on, such as the sea bed
    blob(l.x + 0.1, (l.y || 0) + 0.02, l.z + 0.08, l.r * 1.35, l.r * 1.0);
  }
  for (const st of sc.stumps || []) {                // a stump: bark round it and its rings on top
    const bark = await tex('bark.png'), end = await tex('log-end.png');
    const mesh = new T.Mesh(new T.CylinderGeometry(st.r, st.r * 1.08, st.h, 10), [new T.MeshBasicMaterial({ map: tiled(bark, 3, st.h / 2) }), new T.MeshBasicMaterial({ map: end }), new T.MeshBasicMaterial({ map: end })]);
    mesh.position.set(st.x, st.h / 2, st.z); scene.add(mesh);
    blob(st.x + 0.1, 0, st.z + 0.08, st.r * 1.35, st.r * 1.1);
  }
  for (const bx of sc.boxes || []) {                 // boxes: one texture of the box set on each face
    const mats = [];
    for (const n of [bx.side[0], bx.side[1], bx.top, bx.top, bx.side[2], bx.side[3]]) mats.push(new T.MeshBasicMaterial({ map: await tex(n + '.png') }));
    const m = new T.Mesh(new T.BoxGeometry(bx.s, bx.s, bx.s), mats);
    m.position.set(bx.x, bx.y + bx.s / 2, bx.z); m.rotation.y = bx.yaw; scene.add(m);
  }
  const people = new T.Group(); scene.add(people);
  const person = (x, z, yaw) => {
    const t = makeTraveller(randomOutfit(true, rnd));
    const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1); t.group.add(s);
    t.group.position.set(x, 0, z); t.group.rotation.y = yaw; people.add(t.group);
  };
  if (sc.people === 'sixty') { for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) person((c - 1.5) * 1.3 + (rnd() - 0.5) * 0.7, (r - 2) * 1.6 + (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 2.4); }
  else for (const [x, z, yaw] of sc.people) person(x, z, yaw);
  return { scene, people, standing, drifting, cam: sc.camera };
}

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let gw = 393, gh = 852;
const camera = new T.PerspectiveCamera(44, 0.46, 0.5, 120);
let current = null, name = 'park', showPeople = true;
let yaw = 0, pitch = 0, base = { target: new T.Vector3(), r: 10, pitch: 0.5 };
function setView() {
  if (!current) return;
  const c = current.cam;
  camera.aspect = gw / gh;
  if (c.kind === 'crowd') {                         // outside: the view of the lobby, 6.2 metres across the screen
    camera.fov = 44;
    const d = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
    base.target.set(0, -0.6, 0); base.r = Math.hypot(d * 0.55 + 0.6, d * 0.85); base.pitch = Math.atan2(d * 0.55 + 0.6, d * 0.85);
    if (c.target) { base.target.set(...c.target); base.pitch = c.pitch; }      // the same distance, aimed at another spot
  } else {                                          // inside: lower and twice as close
    camera.fov = 30;
    base.target.set(0, c.look[0], c.look[1]); base.r = (gh / 2) / (c.px * Math.tan(camera.fov * Math.PI / 360)); base.pitch = c.pitch * Math.PI / 180;
  }
  camera.updateProjectionMatrix();
}
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { gw = 393; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / 852))); gh = Math.min(852, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false);
  canvas.style.width = (gw * scale / dpr) + 'px'; canvas.style.height = (gh * scale / dpr) + 'px';
  document.getElementById('help').textContent = `Pick a place and drag to turn the view. Shown as an iPhone 15, ${gw} wide, each game pixel 3 x 3 on the phone.`;
  setView();
}
addEventListener('resize', layout); layout();

const built = {};
async function show(n) {
  name = n;
  for (const b of document.querySelectorAll('[data-scene]')) b.classList.toggle('on', b.dataset.scene === n);
  built[n] ??= build(scenes[n]);
  const s = await built[n];
  if (name !== n) return;
  current = s; yaw = 0; pitch = 0; current.people.visible = showPeople; setView();
}
for (const b of document.querySelectorAll('[data-scene]')) b.addEventListener('click', () => show(b.dataset.scene));
document.getElementById('people').addEventListener('click', (e) => { showPeople = !showPeople; e.target.classList.toggle('on', showPeople); if (current) current.people.visible = showPeople; });

// ---------------------------------------------------------------- drag to turn. The scenes are built to be seen from the front, so the turn is limited
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw = Math.max(-0.7, Math.min(0.7, yaw - (e.clientX - lastX) * 0.006));
  pitch = Math.max(-0.3, Math.min(0.45, pitch + (e.clientY - lastY) * 0.004));
  lastX = e.clientX; lastY = e.clientY;
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { dragging = false; });

function frame() {
  if (current) {
    const p = Math.max(0.08, base.pitch + pitch), t = base.target;
    camera.position.set(t.x + base.r * Math.sin(yaw) * Math.cos(p), t.y + base.r * Math.sin(p), t.z + base.r * Math.cos(yaw) * Math.cos(p));
    camera.lookAt(t);
    for (const s of current.standing) s.rotation.y = Math.atan2(camera.position.x - s.position.x, camera.position.z - s.position.z);   // they turn to face the view, upright
    const now = performance.now() / 1000;             // the drifting sheets move by whole texture pixels, so nothing smears
    for (const d of current.drifting) d.map.offset.set(-Math.round(now * d.vx / d.px) * d.px, Math.round(now * d.vz / d.px) * d.px);
    renderer.render(current.scene, camera);
  }
  requestAnimationFrame(frame);
}
await show('park');
requestAnimationFrame(frame);
window.__test = { show, setYaw(v) { yaw = v; }, setPitch(v) { pitch = v; }, get ready() { return !!current && current === undefined ? false : !!current; }, get name() { return name; } };
