// A page to look at the ticket inspector's animations as host with: six of him, each doing one of them over and
// over. All are seen through the lobby's camera (rulebooks/LOBBY.md, section 3b): it looks down 35 degrees through a
// lens of 44 degrees, from 17.2 metres. Each picture is a piece of the lobby's own picture made larger, so it has the
// same angle and perspective as the lobby. Nothing to press.
import * as T from './vendor/three.module.js';
import { makeInspector } from '../inspector/inspector.js';
import { InspectorAnim } from './inspector-anim.js';

const ZOOM = 1.5;                                // each picture is the lobby's picture this many times as large
const SCREEN = 852;                              // game pixels from top to bottom of the lobby on an iPhone 15
const HEAD = 4, NAME = 15, CELL = 236, FOOT = 50;   // game pixels
const SHOWS = ['Idle', 'Walk', 'Talk', 'Punch a ticket', 'Hand out a ticket', 'Point the way'];

const canvas = document.getElementById('c'), wrap = document.getElementById('wrap');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.autoClear = false;
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const tile = document.createElement('canvas'); tile.width = tile.height = 2;
{ const g = tile.getContext('2d'); g.fillStyle = '#c9b48c'; g.fillRect(0, 0, 2, 2); g.fillStyle = '#b39d76'; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1); }
const tiles = new T.CanvasTexture(tile); tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false; tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(400, 400); tiles.colorSpace = T.SRGBColorSpace;
const floor = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshBasicMaterial({ map: tiles })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const camera = new T.PerspectiveCamera(44, 393 / SCREEN, 1, 90), P = new T.Vector3();

// six of him, forty metres apart, so each picture holds one
const all = SHOWS.map((name, i) => { const him = makeInspector(); scene.add(him.group); const anim = new InspectorAnim(him, { x: (i - 3) * 40, z: 0 }); return { name, anim, wait: 0.6 + 0.3 * i, side: -1 }; });
const AHEAD = Math.atan2(1, 2);                  // the walker comes towards the viewer and a little to the side
all[1].anim.facing = AHEAD; all[1].anim.place(); all[1].home = all[1].anim.x;
all[0].anim.acts = true; for (const a of all.slice(2)) a.anim.acts = false;

let gw = 393, gh = HEAD + 3 * (NAME + CELL) + FOOT;
const labels = [];
function label(cls, text) { const d = document.createElement('div'); d.className = cls; d.textContent = text; wrap.appendChild(d); labels.push(d); return d; }
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7;
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); }
  else { gw = 393; scale = Math.max(1, Math.floor(Math.min(pw / gw, ph / 852))); }   // on a computer: the iPhone 15's picture, as large as fits in whole pixels
  renderer.setSize(gw, gh, false);
  const k = scale / dpr;
  canvas.style.width = wrap.style.width = gw * k + 'px'; canvas.style.height = wrap.style.height = gh * k + 'px';
  for (const d of labels) d.remove(); labels.length = 0;
  const put = (d, x, y, w) => { d.style.left = x * k + 'px'; d.style.top = y * k + 'px'; if (w) d.style.width = w * k + 'px'; return d; };
  const half = Math.floor(gw / 2);
  SHOWS.forEach((name, i) => put(label('lab big', name), (i % 2) * half, HEAD + (i >> 1) * (NAME + CELL) - 1, i % 2 ? gw - half : half));
  put(label('lab', 'All six are seen through the lobby camera: it looks down 35 degrees from 17.2 metres. On an iPhone 15 each game pixel is 3 x 3 real pixels. Each picture is the lobby\'s picture 1.5 times as large. Nothing to press.'), 4, gh - FOOT + 4, gw - 8).id = 'help';
}
layout(); addEventListener('resize', layout);

// a piece of the lobby's picture, ZOOM times as large, with the point `at` in its middle
function show(vx, vy, w, h, at) {                       // (vy from the top)
  renderer.setViewport(vx, gh - vy - h, w, h); renderer.setScissor(vx, gh - vy - h, w, h);
  camera.aspect = gw / SCREEN;
  const dist = 3.1 / (Math.tan(22 * Math.PI / 180) * camera.aspect);
  camera.position.set(at[0], dist * 0.55, at[2] + dist * 0.85); camera.lookAt(at[0], -0.6, at[2]);
  camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  P.set(at[0], at[1], at[2]).project(camera);
  const px = (P.x * 0.5 + 0.5) * gw * ZOOM, py = (0.5 - P.y * 0.5) * SCREEN * ZOOM;
  camera.setViewOffset(gw * ZOOM, SCREEN * ZOOM, Math.round(px - w / 2), Math.round(py - h / 2), w, h);
  renderer.render(scene, camera);
}
function step(dt) {
  const [idle, walk, talk, punch, hand, point] = all;
  idle.anim.update(dt);
  // the walk: on and on (moved back along the same tiles by whole tiles, which cannot be seen)
  walk.anim.goTo(walk.anim.x + 10, walk.anim.z + 20); walk.anim.update(dt);
  if (walk.anim.x > walk.home + 2) { walk.anim.x -= 2; walk.anim.z -= 4; walk.anim.place(); }
  // the talk: he speaks for a while and is quiet for a moment
  talk.wait -= dt; if (talk.wait < 0) { talk.on = !talk.on; talk.anim.talk(talk.on); talk.wait = talk.on ? 6 : 1.5; }
  talk.anim.update(dt);
  // the three things he does: again after a short wait. He points to one side and then to the other.
  for (const [a, name] of [[punch, 'punch'], [hand, 'handOut'], [point, 'point']]) {
    if (!a.anim.busy) { a.wait -= dt; if (a.wait < 0) { a.side = -a.side; a.anim.play(name, a.side); a.wait = 1.1; } }
    a.anim.update(dt);
  }
}
function draw() {
  renderer.setScissorTest(false); renderer.setClearColor(0xd9c7a3); renderer.clear(); renderer.setScissorTest(true);
  const half = Math.floor(gw / 2);
  all.forEach((a, i) => show((i % 2) * half, HEAD + (i >> 1) * (NAME + CELL) + NAME, i % 2 ? gw - half : half, CELL, [a.anim.x, 1.22, a.anim.z]));
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__inspector = { all, step, draw, size: () => ({ gw, gh }) };
