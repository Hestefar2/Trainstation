// A page for trying the door: three double doors at different places on the screen (one on the station front at
// the back, one on a house in the middle, one on a house near the bottom), and the ticket office behind them.
// Tap the ground and the traveller runs there. Tap a door and he runs to it and goes in. Tap again to come out.
import * as T from '../traveller/vendor/three.module.js';
import { makeTraveller, SETS, randomOutfit } from '../traveller/traveller.js';
import { Runner } from '../traveller/run.js';
import { makeGust } from '../sprites/gust/gust.js';
import { makeDoor } from './door.js';
import { DoorTransition } from './transition.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, stencil: true, powerPreference: 'low-power' });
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
  for (const x of [-4.3, 0.6, 4.1]) { const w = await sheet('buildings/window', 1.125, 1.6875, 1.125, 1.6875); w.position.set(x, 2.0, WALL_Z + 0.03); s.add(w); }
  for (const [x, z, yaw] of [[-3.0, -1.6, 0.6], [0.4, -2.0, -0.4], [2.9, 3.4, 2.4], [0.9, 6.0, 3.0], [-0.5, 0.9, 1.2]]) person(s, randomOutfit(true, rnd), x, z, yaw);
}
// A small house: a front, two sides and a roof that slopes up away from us. Its door goes in the middle of the front.
async function house(x, z, plaster, w = 3.3, h = 2.65, d = 1.5) {
  const s = outside.scene;
  const front = await sheet(plaster, w, h, 2, 2); front.position.set(x, h / 2, z); s.add(front);
  for (const side of [-1, 1]) {
    const p = await sheet(plaster, d, h, 2, 2); p.material.color.set('#d6cfc2');
    p.rotation.y = side * Math.PI / 2; p.position.set(x + side * w / 2, h / 2, z - d / 2); s.add(p);
  }
  const slope = 0.3, len = d + 0.4;
  const roof = await sheet('buildings/roof-tiles', w + 0.4, len, 2, 1.5); roof.rotation.x = -Math.PI / 2 + slope;
  roof.position.set(x, h + Math.sin(slope) * len / 2 - 0.05, z + 0.2 - Math.cos(slope) * len / 2); s.add(roof);
}
// where the three doors are: the doorstep, on the ground
const SPOTS = [[-1.7, WALL_Z], [1.5, 0.2], [-1.1, 4.7]];
await house(SPOTS[1][0], SPOTS[1][1], 'buildings/plaster-blue');
await house(SPOTS[2][0] - 0.4, SPOTS[2][1], 'buildings/plaster-rose');
const doors = SPOTS.map(([x, z]) => { const d = makeDoor(); d.group.position.set(x, 0, z + 0.01); outside.scene.add(d.group); return d; });
const player = person(outside.scene, SETS[0], 0.4, 2.6, Math.PI);
let runner = new Runner(player, { x: 0.4, z: 2.6, facing: Math.PI });
runner.speed = 4;                                          // the run picked for the game
// the gust of wind he leaves behind when he dashes for a door
const gust = await makeGust(T, new URL('../sprites/gust/gust.png', import.meta.url).href); outside.scene.add(gust.mesh);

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
  person(s, SETS[1], -0.6, 0.35, Math.PI - 0.2); person(s, { head: 'head_quiff', face: 'face_stubble', top: 'top_braces', legs: 'legs_checked' }, 0.62, 0.45, Math.PI + 0.2);
  inside.camera.position.set(0, 2.3, 2.8); inside.camera.lookAt(0, 2.02, -1.2);
}

// The avatar's copy in the room: the same figure, seen over the shoulder. He runs in from behind the camera as the
// door opens, and turns round and runs out the moment the player asks to leave.
const ME = { x: 0, z: 0.9, away: 3.9 };
const me = person(inside.scene, SETS[0], ME.x, ME.away, Math.PI);
let meRunner = new Runner(me, { x: ME.x, z: ME.away, facing: Math.PI });
// He is always inside this group. Usually it lies still in the world. While he comes out of a door it is fastened
// to the door, so he rides with it on its way back to the wall.
const carrier = new T.Group(); outside.scene.add(carrier); carrier.add(player.group);
function shift(r, dx, dz) {                                 // the same run, at another place
  r.x += dx; r.z += dz; if (r.target) { r.target.x += dx; r.target.z += dz; }
  for (const f of [r.feet.L, r.feet.R]) { f.x += dx; f.z += dz; f.from.x += dx; f.from.z += dz; }
  r.place();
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
  document.getElementById('help').textContent = `Tap the ground to run there. Tap any of the three doors to go in, and tap again to come out. Shown as an iPhone 15, ${gw} wide, each game pixel 3 x 3 on the phone.`;
}
addEventListener('resize', layout); layout();
for (const m of moves) m.prepare();                        // so that the first move does not stutter

// ---------------------------------------------------------------- taps
const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = new T.Vector3(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), v = new T.Vector3();
canvas.addEventListener('pointerdown', (e) => {
  if (active.state === 'inside') { comeOut(); return; }
  if (active.state !== 'outside' && !active.landed) return;   // (he can be sent about as soon as he is out of the door)
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  // a door? Its opening, a little generous, as it lies on the screen
  for (let i = doors.length - 1; i >= 0 && active.state === 'outside'; i--) {   // the nearest door first
    const d = doors[i], p = d.group.position;
    const a = v.set(p.x - 1.0, 0, p.z).project(outside.camera).clone(), b = v.set(p.x + 1.0, 2.6, p.z).project(outside.camera);
    if (ndc.x > a.x && ndc.x < b.x && ndc.y > a.y && ndc.y < b.y) {
      // the door sets off at the tap, he dashes for the doorway, and a gust of wind is left where he stood
      gust.play(runner.x, runner.z, p.x - runner.x, p.z - 0.4 - runner.z, outside.camera);
      // He runs for the door and straight on through its point, in one line, until he is past the edge of the screen.
      // He is drawn over everything on the way, and he is quick enough to be off the screen before the room has covered it.
      let dx = p.x - runner.x, dz = p.z - runner.z; const far = Math.hypot(dx, dz) || 1; dx /= far; dz /= far;
      let reach = far;
      for (; reach < far + 40; reach += 0.5) {
        v.set(runner.x + dx * reach, 0.9, runner.z + dz * reach).project(outside.camera);
        if (Math.abs(v.x) > 1.25 || Math.abs(v.y) > 1.25) break;
      }
      hurry = Math.max(1, reach / 3.2);
      heading = i; runner.dashTo(runner.x + dx * (reach + 2), runner.z + dz * (reach + 2)); active = moves[i]; active.enter();
      active.setOver(player.group);
      meRunner = new Runner(me, { x: ME.x, z: ME.away, facing: Math.PI }); meRunner.dashTo(ME.x, ME.z);   // and his copy runs into the room
      return;
    }
  }
  ray.setFromCamera(ndc, outside.camera);
  if (ray.ray.intersectPlane(floor, hit)) { heading = null; runner.goTo(Math.max(-5, Math.min(5, hit.x)), Math.max(WALL_Z + 0.6, Math.min(8, hit.z))); }
});
let emerging = false, coming = false, hurry = 1;
function comeOut() {
  heading = null; emerging = true;
  meRunner.dashTo(ME.x, ME.away);                          // his copy in the room turns round and leaves at once
  active.leave();
}
// On the way out he is never seen appearing. When the door is halfway back he is put behind the border of the door,
// fastened to it so he rides with it, already running. He is green-screened into it: drawn only inside the opening,
// over the picture of the room. So he is first seen coming out from behind the frame, and he runs out of it.
function emerge() {
  const door = active.door;
  door.body.add(carrier); carrier.position.copy(door.home).negate();
  runner = new Runner(player, { x: 1.15, z: -1.0, facing: -0.4 });
  runner.speed = 4; runner.goTo(0, 1.6);
  player.group.visible = true; active.setThrough(player.group);
  emerging = false; coming = true;
}
document.getElementById('slow').addEventListener('click', (e) => { slow = !slow; e.target.classList.toggle('on', slow); });

// ---------------------------------------------------------------- every frame
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * (slow ? 0.15 : 1); last = now;
  runner.update(dt * (heading !== null ? hurry : 1));
  if (active.state !== 'outside') meRunner.update(dt);
  if (heading !== null) {
    // Until he reaches the flying door he is drawn over everything. From the moment he is inside its opening on the
    // screen he is green-screened into it: drawn only inside the opening. So he runs into the door, and is gone as
    // he passes its border.
    if (active.state === 'entering' && active.over.object) {
      const door = active.door, w = door.openW / 2, h = door.openH / 2;
      door.portal.updateWorldMatrix(true, false);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const [cx, cy] of [[-w, -h], [w, -h], [w, h], [-w, h]]) {
        v.set(cx, cy, 0).applyMatrix4(door.portal.matrixWorld).project(outside.camera);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      v.set(runner.x, 0.9, runner.z).project(outside.camera);
      if (v.x > x0 && v.x < x1 && v.y > y0 && v.y < y1) { active.setOver(null); active.setThrough(player.group); }
    }
    if (active.state === 'inside') { player.group.visible = false; active.setOver(null); active.setThrough(null); }   // the room has covered everything
    if (active.state === 'inside') { heading = null; runner.stop(); }
  }
  if (emerging && active.state === 'leaving' && active.progress < 0.5) emerge();
  if (coming) {
    const door = active.door;
    if (active.landed && carrier.parent === door.body) { door.group.add(carrier); carrier.position.set(0, 0, 0); }   // the door is on its wall: so is he
    if (active.landed && runner.z >= 0.3 && active.through.object) active.setThrough(null);                          // he is through the doorway
    if (active.state === 'outside') {                                                                               // and back in the world
      active.setThrough(null);
      outside.scene.add(carrier); carrier.position.set(0, 0, 0); shift(runner, door.group.position.x, door.group.position.z);
      coming = false;
    }
  }
  gust.update(dt, outside.camera);
  active.update(dt);
  active.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__demo = { me, get meRunner() { return meRunner; }, gust, get runner() { return runner; }, player, moves, doors, outside, inside, renderer, get active() { return active; }, set active(m) { active = m; } };
