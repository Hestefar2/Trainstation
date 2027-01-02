// A page to compare with: the walk, the run and the sprint, each at 2, 3, 4 and 5 metres a second, all twelve
// at once and with nothing to press. Every traveller goes straight ahead for ever and his own camera goes with
// him, so he stays in the middle of his square and the floor moves under him at his speed.
// A green frame is around what the game plays at that speed: the walk up to 2, the run up to 3.5, the sprint from 3.5.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS_2 } from './traveller.js';
import { Runner } from './run.js';

const WAYS = [['walk', 'Walk'], ['run', 'Run'], ['sprint', 'Sprint (new)']], SPEEDS = [2, 3, 4, 5];
const inGame = (way, speed) => (way === 'walk' ? speed <= 2 : way === 'run' ? speed > 2 && speed < 3.5 : speed >= 3.5);
const HEAD = 18, FOOT = 34;                      // game pixels kept for the words above and below the squares
const ACROSS = 2.3;                              // metres across one square

const canvas = document.getElementById('c'), wrap = document.getElementById('wrap');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.autoClear = false;

const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const tile = document.createElement('canvas'); tile.width = tile.height = 32;
const tg = tile.getContext('2d');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  const light = ((x >> 4) + (y >> 4)) % 2 === 0, n = rnd() * 12 - 6;
  tg.fillStyle = `rgb(${(light ? [203, 186, 152] : [178, 153, 121]).map((v) => (v + n) | 0)})`; tg.fillRect(x, y, 1, 1);
}
const tiles = new T.CanvasTexture(tile);
tiles.colorSpace = T.SRGBColorSpace; tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false;
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(20, 20);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshLambertMaterial({ map: tiles }));   // a tile is one metre
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const shadow = new T.Mesh(new T.CircleGeometry(0.24, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.006; scene.add(shadow);

// the twelve of them, in the same clothes (braces and checked trousers: the legs and the arms are easy to see)
const cells = [];
WAYS.forEach(([way], row) => SPEEDS.forEach((speed, col) => {
  const t = makeTraveller({ ...SETS_2[0] }); t.group.visible = false; scene.add(t.group);
  const runner = new Runner(t, { x: 0, z: 0, facing: Math.PI / 2 });
  runner.only = way; runner.speed = speed; runner.goTo(1e7, 0);
  cells.push({ t, runner, way, speed, row, col });
}));

const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
const DIR = new T.Vector3(Math.sin(0.5), 0.26, Math.cos(0.5)).normalize();      // seen from the side, a little from the front and from above
let gw = 393, gh = 852, cw = 98, ch = 200, real = 3;
const labels = [];
function label(cls, text) { const d = document.createElement('div'); d.className = cls; d.textContent = text; wrap.appendChild(d); labels.push(d); return d; }
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7;
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { gw = 393; scale = Math.max(1, Math.floor(Math.min(pw / gw, ph / 852))); gh = Math.min(852, Math.floor(ph / scale)); }   // on a computer: the iPhone 15's picture, as large as fits in whole pixels
  real = scale; cw = Math.floor(gw / SPEEDS.length); ch = Math.min(Math.floor((gh - HEAD - FOOT) / WAYS.length), Math.round(cw * 2.1));
  gh = HEAD + ch * WAYS.length + FOOT;
  renderer.setSize(gw, gh, false);
  const k = scale / dpr;                         // CSS pixels in a game pixel
  canvas.style.width = wrap.style.width = gw * k + 'px'; canvas.style.height = wrap.style.height = gh * k + 'px';
  const half = ACROSS / 2; camera.left = -half; camera.right = half; camera.top = half * ch / cw; camera.bottom = -half * ch / cw; camera.updateProjectionMatrix();
  for (const d of labels) d.remove(); labels.length = 0;
  const put = (d, x, y, w, h) => { d.style.left = x * k + 'px'; d.style.top = y * k + 'px'; if (w) d.style.width = w * k + 'px'; if (h) d.style.height = h * k + 'px'; };
  SPEEDS.forEach((s, col) => put(label('lab col', s + ' m/s'), col * cw, 3, cw));
  WAYS.forEach(([way, name], row) => {
    put(label('lab row', name), 4, HEAD + row * ch + 4);
    SPEEDS.forEach((s, col) => { if (inGame(way, s)) put(label('game', ''), col * cw, HEAD + row * ch, cw, ch); });
  });
  const help = label('lab', ''); help.id = 'help'; help.style.whiteSpace = 'normal';
  help.textContent = 'Green frame: what the game plays at that speed. On an iPhone 15 each game pixel is 3 x 3 real pixels.';
  put(help, 4, HEAD + WAYS.length * ch + 4, gw - 8);
}
layout(); addEventListener('resize', layout);

let last = performance.now();
function step(dt) { for (const c of cells) { c.runner.advance(dt); c.runner.place(); } }
function draw() {
  renderer.setScissorTest(false); renderer.setClearColor(0xd9c7a3); renderer.clear();
  renderer.setScissorTest(true);
  for (const c of cells) {
    const x = c.runner.x, z = c.runner.z, vx = c.col * cw, vy = gh - HEAD - (c.row + 1) * ch;      // (a viewport is counted from the bottom)
    renderer.setViewport(vx, vy, cw, ch); renderer.setScissor(vx, vy, cw, ch);
    floor.position.set(Math.round(x / 2) * 2, 0, 0); shadow.position.x = x; shadow.position.z = z;   // (the floor's picture repeats every 2 metres)
    camera.position.set(x + DIR.x * 20, 0.82 + DIR.y * 20, z + DIR.z * 20); camera.lookAt(x, 0.82, z);
    c.t.group.visible = true; renderer.render(scene, camera); c.t.group.visible = false;
  }
}
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__speeds = { cells, step, draw, size: () => ({ gw, gh, cw, ch, real }) };
