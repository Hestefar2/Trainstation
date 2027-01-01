// A page for trying the door: a piece of the station front with two doors, and the ticket office behind them.
// Tap the ground and the traveller runs there. Tap a door and he runs to it and goes in. Tap again to come out.
import * as T from '../traveller/vendor/three.module.js';
import { makeTraveller, SETS, randomOutfit } from '../traveller/traveller.js';
import { Runner } from '../traveller/run.js';
import { makeDoor } from './door.js';
import { DoorTransition } from './transition.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const KIT = new URL('../textures/', import.meta.url).href;
const loader = new T.TextureLoader();
async function tex(name, rx = 1, ry = 1) {
  const t = await loader.loadAsync(KIT + name + '.png');
  t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}
async function sheet(name, w, h, mw, mh) {       // a flat plane w x h metres, its texture repeated every mw x mh metres
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: await tex(name, w / mw, h / mh), alphaTest: 0.5 }));
}
function lights(scene) {
  scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
  const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
}
const shadowGeo = new T.CircleGeometry(0.24, 8), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
function person(scene, outfit, x, z, yaw) {
  const t = makeTraveller(outfit);
  const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1); t.group.add(s);
  t.group.position.set(x, 0, z); t.group.rotation.y = yaw; scene.add(t.group);
  return t;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------------------------------------------------------------- outside: the front of the station
const WALL_Z = -3.6;
const outside = { scene: new T.Scene(), camera: new T.PerspectiveCamera(44, 0.46, 1, 90) };
outside.scene.background = new T.Color('#A9CBDC');
lights(outside.scene);
{
  const s = outside.scene;
  const ground = await sheet('ground/square-floor', 24, 40, 24, 40); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 14); s.add(ground);
  const wall = await sheet('buildings/brick-red', 24, 8, 4, 4); wall.position.set(0, 4, WALL_Z); s.add(wall);
  const base = await sheet('buildings/stone-base', 24, 1, 4, 1); base.position.set(0, 0.5, WALL_Z + 0.02); s.add(base);
  for (const x of [-4.1, 0, 4.1]) { const w = await sheet('buildings/window', 1.125, 1.6875, 1.125, 1.6875); w.position.set(x, 2.0, WALL_Z + 0.03); s.add(w); }
  for (const [x, z, yaw] of [[-3.2, -1.2, 0.6], [3.4, -0.4, -0.9], [2.6, 2.2, 2.4], [-2.8, 2.9, 1.2], [0.2, 4.2, 3.0], [3.3, 5.0, -2.2]]) person(s, randomOutfit(true, rnd), x, z, yaw);
}
const doors = [makeDoor({ style: 'wood' }), makeDoor({ style: 'green' })];
doors[0].group.position.set(-1.9, 0, WALL_Z); doors[1].group.position.set(1.9, 0, WALL_Z);
for (const d of doors) outside.scene.add(d.group);
const player = person(outside.scene, SETS[0], -0.6, 0.6, Math.PI);
let runner = new Runner(player, { x: -0.6, z: 0.6, facing: Math.PI });
runner.speed = 4;                                          // the run picked for the game

// ---------------------------------------------------------------- inside: the ticket office, seen over the shoulder
const inside = { scene: new T.Scene(), camera: new T.PerspectiveCamera(56, 0.46, 0.5, 60) };
inside.scene.background = new T.Color('#2E1C14');
lights(inside.scene);
{
  const s = inside.scene, BACK = -2.2, COUNTER = -0.7;
  const floor = await sheet('inside/floor-tiles', 8, 10, 1, 1); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); s.add(floor);
  const paper = await sheet('inside/wallpaper', 8, 7, 1, 1); paper.position.set(0, 3.5, BACK); s.add(paper);
  const panel = await sheet('inside/wall-panelling', 8, 1.5, 1, 1.5); panel.position.set(0, 0.75, BACK + 0.01); s.add(panel);
  const front = await sheet('inside/counter-front', 8, 1, 1, 1); front.position.set(0, 0.5, COUNTER); s.add(front);
  const top = await sheet('inside/counter-top', 8, 0.5, 2, 0.5); top.rotation.x = -Math.PI / 2; top.position.set(0, 1, COUNTER - 0.25); s.add(top);
  // the board with the seats for sale: green paint, cream cards, painted in the colours of the palette
  const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d');
  g.fillStyle = '#552C14'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#2F6A50'; g.fillRect(3, 3, 122, 42); g.fillStyle = '#234F3C'; g.fillRect(3, 3, 122, 2);
  const DIGIT = { 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 6: '111100111101111', 9: '111101111001111' };
  [[1, 2], [1, 9], [2, 6], [3, 3]].forEach((n, i) => { const x = 9 + i * 29; g.fillStyle = '#F2E6CA'; g.fillRect(x, 10, 24, 30); g.fillStyle = '#D2C29C'; g.fillRect(x, 38, 24, 2); g.fillRect(x + 22, 10, 2, 30);
    n.forEach((dgt, k) => { for (let j = 0; j < 15; j++) if (DIGIT[dgt][j] === '1') { g.fillStyle = '#2E1C14'; g.fillRect(x + 4 + k * 9 + (j % 3) * 2, 16 + Math.floor(j / 3) * 3, 2, 3); } }); });
  const bt = new T.CanvasTexture(c); bt.colorSpace = T.SRGBColorSpace; bt.magFilter = bt.minFilter = T.NearestFilter; bt.generateMipmaps = false;
  const board = new T.Mesh(new T.PlaneGeometry(2, 0.75), new T.MeshBasicMaterial({ map: bt })); board.position.set(0, 2.85, BACK + 0.02); s.add(board);
  person(s, { head: 'head_hair', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' }, 0, -1.35, 0);
  person(s, SETS[0], 0, 0.9, Math.PI); person(s, SETS[1], -0.6, 0.35, Math.PI - 0.2); person(s, { head: 'head_quiff', face: 'face_stubble', top: 'top_braces', legs: 'legs_checked' }, 0.62, 0.45, Math.PI + 0.2);
  inside.camera.position.set(0, 2.3, 2.8); inside.camera.lookAt(0, 2.02, -1.2);
}

const moves = doors.map((door) => new DoorTransition({ renderer, door, outside, inside }));
let active = moves[0], heading = null, slow = false;

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let gw = 393, gh = 852;
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { gw = 393; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / 852))); gh = Math.min(852, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false);
  canvas.style.width = (gw * scale / dpr) + 'px'; canvas.style.height = (gh * scale / dpr) + 'px';
  // outside: the view of the traveller test with sixty, 6.2 metres across the screen
  const cam = outside.camera; cam.aspect = gw / gh;
  const dist = 3.1 / (Math.tan((22 * Math.PI) / 180) * cam.aspect);
  cam.position.set(0, dist * 0.55, dist * 0.85); cam.lookAt(0, -0.6, 0); cam.updateProjectionMatrix();
  inside.camera.aspect = gw / gh; inside.camera.updateProjectionMatrix();
  for (const m of moves) m.setSize(gw, gh);
  document.getElementById('help').textContent = `Tap the ground to run there. Tap a door to go in, and tap again to come out. Shown as an iPhone 15, ${gw} wide, each game pixel 3 x 3 on the phone.`;
}
addEventListener('resize', layout); layout();

// ---------------------------------------------------------------- taps
const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = new T.Vector3(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), v = new T.Vector3();
canvas.addEventListener('pointerdown', (e) => {
  if (active.state === 'inside') { comeOut(); return; }
  if (active.state !== 'outside') return;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  // a door? Its opening, a little generous, as it lies on the screen
  for (let i = 0; i < doors.length; i++) {
    const d = doors[i], p = d.group.position;
    const a = v.set(p.x - 0.75, 0, p.z).project(outside.camera).clone(), b = v.set(p.x + 0.75, 2.6, p.z).project(outside.camera);
    if (ndc.x > a.x && ndc.x < b.x && ndc.y > a.y && ndc.y < b.y) { heading = i; runner.goTo(p.x, p.z - 0.4); return; }
  }
  ray.setFromCamera(ndc, outside.camera);
  if (ray.ray.intersectPlane(floor, hit)) { heading = null; runner.goTo(Math.max(-5, Math.min(5, hit.x)), Math.max(WALL_Z + 0.6, Math.min(9, hit.z))); }
});
function comeOut() {
  const p = active.door.group.position;
  runner = new Runner(player, { x: p.x, z: p.z + 0.05, facing: 0 });
  runner.speed = 4;
  player.group.visible = false; heading = null;
  active.leave();
}
document.getElementById('slow').addEventListener('click', (e) => { slow = !slow; e.target.classList.toggle('on', slow); });

// ---------------------------------------------------------------- every frame
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * (slow ? 0.15 : 1); last = now;
  runner.update(dt);
  if (heading !== null && active.state === 'outside') {
    // The move starts while he is still on his way: about a third of a second before he reaches the doorway.
    const p = doors[heading].group.position;
    if (Math.hypot(runner.x - p.x, runner.z - p.z) < 1.3) { active = moves[heading]; active.enter(); }
  }
  if (active.state === 'entering' && runner.z < WALL_Z + 0.2) player.group.visible = false;
  if (active.state === 'leaving' && active.progress < 0.5 && !player.group.visible) { player.group.visible = true; runner.goTo(runner.x, WALL_Z + 1.6); }
  if (active.state === 'inside' && heading !== null) { heading = null; runner.stop(); }
  active.update(dt);
  active.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__demo = { moves, doors, outside, inside, renderer, get active() { return active; }, set active(m) { active = m; } };
