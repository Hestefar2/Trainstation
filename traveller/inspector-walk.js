// A page to look at the ticket inspector's two animations with: his idle and his walk, close up, and below them
// the inspector at the size he has in the station, walking to and fro beside a traveller. Nothing to press.
import * as T from './vendor/three.module.js';
import { makeTraveller } from './traveller.js';
import { makeInspector } from '../inspector/inspector.js';
import { InspectorWalker } from './inspector-anim.js';

const STATION = 393 / 6.2;                       // game pixels in a metre in the view of the station on an iPhone 15
const CLOSE = 2;                                 // the close-ups are this many times that size
const HEAD = 20, TOP = 340, MID = 18, LOW = 200, FOOT = 52;   // game pixels, from the top down

const canvas = document.getElementById('c'), wrap = document.getElementById('wrap');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.autoClear = false;
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
// a floor of tiles half a metre across, so it can be seen that his feet do not slide
const tile = document.createElement('canvas'); tile.width = tile.height = 2;
{ const g = tile.getContext('2d'); g.fillStyle = '#c9b48c'; g.fillRect(0, 0, 2, 2); g.fillStyle = '#b39d76'; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1); }
const tiles = new T.CanvasTexture(tile); tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false; tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(100, 100); tiles.colorSpace = T.SRGBColorSpace;
const floor = new T.Mesh(new T.PlaneGeometry(100, 100), new T.MeshBasicMaterial({ map: tiles })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);

// three of him, each in its own place far from the others: one stands, one walks on and on, one walks to and fro
const make = (x, z) => { const him = makeInspector(); scene.add(him.group); return new InspectorWalker(him, { x, z }); };
const idle = make(-30, 0), walk = make(0, 30), fro = make(-1.6, 0);
const beside = makeTraveller({ head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' });
beside.group.position.set(2.45, 0, 0.1); scene.add(beside.group);
const AHEAD = Math.atan2(1, 2);                 // he walks towards the viewer and a little to the side
walk.facing = AHEAD; walk.place();
fro.facing = Math.PI / 2; fro.place();
let froWait = 2, froTo = 1;

let gw = 393, gh = HEAD + TOP + MID + LOW + FOOT;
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
  put(label('lab big', 'Idle'), 0, 2, half); put(label('lab big', 'Walk'), half, 2, gw - half);
  put(label('lab', 'At the size he has in the station, beside a traveller'), 0, HEAD + TOP + 3, gw);
  put(label('lab', 'He walks to one side, stands, turns and walks back. He walks at about 0.6 metres a second. On an iPhone 15 each game pixel is 3 x 3 real pixels. The two above are 2 times the size he has in the station. Nothing to press.'), 4, HEAD + TOP + MID + LOW + 4, gw - 8).id = 'help';
}
layout(); addEventListener('resize', layout);

function show(vx, vy, w, h, perMetre, at, from) {            // (vy from the top)
  renderer.setViewport(vx, gh - vy - h, w, h); renderer.setScissor(vx, gh - vy - h, w, h);
  camera.left = -w / 2 / perMetre; camera.right = w / 2 / perMetre; camera.top = h / 2 / perMetre; camera.bottom = -h / 2 / perMetre; camera.updateProjectionMatrix();
  camera.position.set(at[0] + from[0], at[1] + from[1], at[2] + from[2]); camera.lookAt(at[0], at[1], at[2]);
  renderer.render(scene, camera);
}
function step(dt) {
  idle.update(dt);
  walk.goTo(walk.x + 10, walk.z + 20); walk.update(dt);
  if (walk.x > 5) { walk.x -= 5; walk.z -= 10; walk.place(); }   // (back along the same tiles by whole tiles: it cannot be seen)
  if (fro.still && !fro.target) { froWait -= dt; if (froWait < 0) { froWait = 3.5; fro.goTo(1.4 * froTo, 0); froTo = -froTo; } }
  fro.update(dt);
}
function draw() {
  renderer.setScissorTest(false); renderer.setClearColor(0xd9c7a3); renderer.clear(); renderer.setScissorTest(true);
  const half = Math.floor(gw / 2), look = 1.32, from = [6, 5, 16];
  show(0, HEAD, half, TOP, STATION * CLOSE, [idle.x, look, idle.z], from);
  show(half, HEAD, gw - half, TOP, STATION * CLOSE, [walk.x, look, walk.z], from);
  show(0, HEAD + TOP + MID, gw, LOW, STATION, [0, 1.25, 0], [0, 6, 16]);
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__inspector = { idle, walk, fro, step, draw, size: () => ({ gw, gh }) };
