// A page for trying pieces held a little way off a wall: ivy, a rain pipe and a sign board on a brick wall.
// Each piece is a flat texture on its own sheet in front of the wall, and a dark copy of it lies on the wall as its
// shadow, pushed down and to the right because the light comes from the top left. Drag to turn the view.
import * as T from 'three';
import { makeTraveller, SETS } from './traveller/traveller.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const KIT = new URL('./textures/', import.meta.url).href;
const loader = new T.TextureLoader();
async function tex(name, rx = 1, ry = 1) {
  const t = await loader.loadAsync(KIT + name + '.png');
  t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}
const scene = new T.Scene(); scene.background = new T.Color('#A9CBDC');
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const camera = new T.PerspectiveCamera(44, 0.46, 1, 90);

async function sheet(name, w, h, mw, mh) {       // a flat plane w x h metres, its texture repeated every mw x mh metres
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: await tex(name, w / mw, h / mh), alphaTest: 0.5 }));
}
const ground = await sheet('square-floor', 24, 40, 24, 40); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 19); scene.add(ground);
const wall = await sheet('brick-red', 12, 8, 4, 4); wall.position.set(0, 4, 0); scene.add(wall);
const base = await sheet('stone-base', 12, 1, 4, 1); base.position.set(0, 0.5, 0.02); scene.add(base);
const win = await sheet('window', 1.125, 1.6875, 1.125, 1.6875); win.position.set(-0.1, 2.3, 0.03); scene.add(win);   // stays flat

// The pieces that come off the wall: name, width and height in metres, the metres one texture covers, where, how far off
const SHADOW = { x: 0.6, y: -0.8 };               // for every metre off the wall, the shadow moves this far right and down
const PIECES = [
  ['ivy', 1.5, 2, 1.5, 2, -2.25, 3.1, 0.15],
  ['ivy', 1.5, 2, 1.5, 2, 2.3, 2.3, 0.15],
  ['drainpipe', 0.28125, 4, 0.28125, 2, 1.45, 3, 0.10],
  ['sign-board', 3, 0.625, 3, 0.625, -0.3, 3.9, 0.12],
];
const pieces = [];
for (const [name, w, h, mw, mh, x, y, off] of PIECES) {
  const mesh = await sheet(name, w, h, mw, mh);
  const shadow = new T.Mesh(mesh.geometry, new T.MeshBasicMaterial({ map: mesh.material.map, color: 0x2E1C14, transparent: true, opacity: 0.3, alphaTest: 0.15, depthWrite: false }));
  scene.add(shadow); scene.add(mesh);
  pieces.push({ mesh, shadow, x, y, off });
}
let floating = true, shadows = true;
function place() {
  for (const p of pieces) {
    const off = floating ? p.off : 0.03;
    p.mesh.position.set(p.x, p.y, off);
    p.shadow.position.set(p.x + off * SHADOW.x, p.y + off * SHADOW.y, 0.035);
    p.shadow.visible = shadows && floating; p.shadow.renderOrder = 1; p.mesh.renderOrder = 2;
  }
}
place();

// a traveller in front of the wall, for size
{
  const t = makeTraveller(SETS[0]);
  const s = new T.Mesh(new T.CircleGeometry(0.24, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
  s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1); t.group.add(s);
  t.group.position.set(0.9, 0, 1.6); t.group.rotation.y = 0.5; scene.add(t.group);
}

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let gw = 393, gh = 852, dist = 16;
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { gw = 393; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / 852))); gh = Math.min(852, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false);
  canvas.style.width = (gw * scale / dpr) + 'px'; canvas.style.height = (gh * scale / dpr) + 'px';
  camera.aspect = gw / gh; camera.updateProjectionMatrix();
  dist = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);      // 6.2 metres across the screen, as in the lobby
  document.getElementById('help').textContent = `Drag to turn the view. Shown as an iPhone 15, ${gw} wide, each game pixel 3 x 3 on the phone.`;
}
addEventListener('resize', layout); layout();

// ---------------------------------------------------------------- the view: drag to turn, and it sways by itself until you do
let yaw = 0, pitch = 0.42, dragging = false, lastX = 0, lastY = 0, idle = 99, clock = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw = Math.max(-1.25, Math.min(1.25, yaw - (e.clientX - lastX) * 0.008));
  pitch = Math.max(0.05, Math.min(1.0, pitch + (e.clientY - lastY) * 0.006));
  lastX = e.clientX; lastY = e.clientY; idle = 0;
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { dragging = false; });
document.getElementById('mode').addEventListener('click', (e) => { floating = !floating; e.target.classList.toggle('on', floating); e.target.textContent = floating ? 'Off the wall' : 'Flat on the wall'; place(); });
document.getElementById('shadow').addEventListener('click', (e) => { shadows = !shadows; e.target.classList.toggle('on', shadows); place(); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  idle += dt;
  if (!dragging && idle > 4) { clock += dt; yaw += (0.6 * Math.sin(clock * 0.7) - yaw) * Math.min(1, dt * 2); }
  const target = new T.Vector3(0, 2.0, 0);
  camera.position.set(target.x + dist * Math.sin(yaw) * Math.cos(pitch), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(yaw) * Math.cos(pitch));
  camera.lookAt(target);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__test = { camera, pieces, setYaw(v) { yaw = v; idle = 0; }, setPitch(v) { pitch = v; } };
