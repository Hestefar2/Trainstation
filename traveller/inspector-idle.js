// A page to look at the ticket inspector's idle with: close up, and below that at the size he has in the station
// beside a traveller. Both are seen through the lobby's camera (rulebooks/LOBBY.md, section 3b): it looks down 35
// degrees through a lens of 44 degrees, from 17.2 metres. The large one is that same picture made 3 times as large,
// so it has the same angle and the same perspective as the small one. Nothing to press.
import * as T from './vendor/three.module.js';
import { makeTraveller } from './traveller.js';
import { makeInspector } from '../inspector/inspector.js';
import { InspectorIdle } from './inspector-anim.js';

const CLOSE = 3;                                 // the close-up is this many times that size
const SCREEN = 852;                              // game pixels from top to bottom of the lobby on an iPhone 15
const HEAD = 20, TOP = 500, MID = 18, LOW = 200, FOOT = 52;   // game pixels, from the top down

const canvas = document.getElementById('c'), wrap = document.getElementById('wrap');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.autoClear = false;
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const tile = document.createElement('canvas'); tile.width = tile.height = 2;
{ const g = tile.getContext('2d'); g.fillStyle = '#c9b48c'; g.fillRect(0, 0, 2, 2); g.fillStyle = '#b39d76'; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1); }
const tiles = new T.CanvasTexture(tile); tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false; tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(100, 100); tiles.colorSpace = T.SRGBColorSpace;
const floor = new T.Mesh(new T.PlaneGeometry(100, 100), new T.MeshBasicMaterial({ map: tiles })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const camera = new T.PerspectiveCamera(44, 393 / SCREEN, 1, 90), P = new T.Vector3();

// two of him, each in its own place: one for the close-up and one beside a traveller
const make = (x, z) => { const him = makeInspector(); him.group.position.set(x, 0, z); scene.add(him.group); return new InspectorIdle(him); };
const near = make(-30, 0), far = make(-0.9, 0);
const beside = makeTraveller({ head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' });
beside.group.position.set(1.1, 0, 0); scene.add(beside.group);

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
  put(label('lab big', 'Idle'), 0, 2, gw);
  put(label('lab', 'At the size he has in the station, beside a traveller'), 0, HEAD + TOP + 3, gw);
  put(label('lab', 'Both are seen through the lobby camera: it looks down 35 degrees from 17.2 metres. On an iPhone 15 each game pixel is 3 x 3 real pixels. The large one is the same picture 3 times as large. Nothing to press.'), 4, HEAD + TOP + MID + LOW + 4, gw - 8).id = 'help';
}
layout(); addEventListener('resize', layout);

// a piece of the lobby's picture, `zoom` times as large, with the point `at` in its middle
function show(vx, vy, w, h, zoom, x, at) {             // (vy from the top. x: how far along the lobby the camera stands)
  renderer.setViewport(vx, gh - vy - h, w, h); renderer.setScissor(vx, gh - vy - h, w, h);
  camera.aspect = gw / SCREEN;
  const dist = 3.1 / (Math.tan(22 * Math.PI / 180) * camera.aspect);
  camera.position.set(x, dist * 0.55, dist * 0.85); camera.lookAt(x, -0.6, 0);
  camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  P.set(at[0], at[1], at[2]).project(camera);
  const px = (P.x * 0.5 + 0.5) * gw * zoom, py = (0.5 - P.y * 0.5) * SCREEN * zoom;
  camera.setViewOffset(gw * zoom, SCREEN * zoom, Math.round(px - w / 2), Math.round(py - h / 2), w, h);
  renderer.render(scene, camera);
}
function step(dt) { near.update(dt); far.update(dt); }
function draw() {
  renderer.setScissorTest(false); renderer.setClearColor(0xd9c7a3); renderer.clear(); renderer.setScissorTest(true);
  show(0, HEAD, gw, TOP, CLOSE, -30, [-30, 1.2, 0]);
  show(0, HEAD + TOP + MID, gw, LOW, 1, 0, [0, 1.15, 0]);
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__inspector = { near, far, step, draw, size: () => ({ gw, gh }) };
