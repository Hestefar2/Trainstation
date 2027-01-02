// The lobby, as far as it is built: the platform view. Tap the ground and your traveller walks there.
// No train, no things on the platform, and no panning between screens yet. The camera can already rest anywhere.
import * as T from 'three';
import { makeTraveller, SETS } from '../traveller/traveller.js';
import { Runner } from '../traveller/run.js';
import { Ground, Walk, BODY } from '../models/viewer/walk.js';
import { aimLobbyCamera } from './camera.js';
import { makePlatform, EDGE, EDGE_DOWN, ROOF_DOWN, SKY } from './platform.js';
import { makeTrainOutline } from './train.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const scene = new T.Scene(); scene.background = new T.Color(SKY);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const camera = new T.PerspectiveCamera();

// ---------------------------------------------------------------- where the camera rests
// The platform's edge is the same distance from the top on every phone, counted in the world's own size, so the
// horizon looks the same on all of them. A taller phone sees more at the bottom.
const q = new T.Vector3(), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
const down = (w, h, x, y, z) => (1 - q.set(x, y, z).project(camera).y) / 2 * h;
function solve(f, lo, hi, want) { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < want) lo = m; else hi = m; } return (lo + hi) / 2; }
const restZ = (w, h) => solve((z) => { aimLobbyCamera(camera, w / h, 0, z); return -down(w, h, 0, 0, EDGE); }, -10, 20, -EDGE_DOWN * w / 393);
// The station stands where the plan of the screen has its roof, measured on an iPhone 15.
const REF = [393, 852]; aimLobbyCamera(camera, REF[0] / REF[1], 0, restZ(...REF));
ray.setFromCamera(new T.Vector2(0, 1 - ROOF_DOWN / REF[1] * 2), camera); const walkEnd = ray.ray.intersectPlane(floor, hit).z;
const wallAt = solve((z) => down(...REF, 0, 2.5, z), walkEnd, walkEnd + 12, ROOF_DOWN);

const platform = await makePlatform(T, { walkEnd, wallAt }); scene.add(platform.group);
const outline = makeTrainOutline(T); outline.visible = false; platform.train.group.add(outline);

// ---------------------------------------------------------------- you
const you = makeTraveller(SETS[0]);
{ const s = new T.Mesh(new T.CircleGeometry(BODY, 12), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = 0.014; you.group.add(s); }
scene.add(you.group);
const runner = new Runner(you, { x: 0.4, z: 3.2, facing: Math.PI }); runner.speed = 4;
// for now he stays on the part of the platform that this screen shows
const walk = new Walk(new Ground(platform.solids, { ...platform.walk, x0: -2.9, x1: 2.9 }), runner);
const mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' })); mark.rotation.x = -Math.PI / 2; mark.visible = false; scene.add(mark);

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let gw = 393, gh = 852, shape = 0; const view = { x: 0, z: 0 };
const SHAPES = [['iPhone 15', 393, 852], ['Short phone', 360, 640], ['Large iPhone', 440, 956]];
const help = document.getElementById('help');
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { const [, w, h] = SHAPES[shape]; gw = w; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / h))); gh = Math.min(h, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false);
  canvas.style.width = (gw * scale / dpr) + 'px'; canvas.style.height = (gh * scale / dpr) + 'px';
  view.x = 0; view.z = restZ(gw, gh); aimLobbyCamera(camera, gw / gh, view.x, view.z);
  help.textContent = desk ? `Shown as: ${SHAPES[shape][0]}, ${gw} wide, each game pixel 3 x 3 on the phone. Tap the ground to walk.` : '';
  document.querySelectorAll('#shapes button').forEach((b, i) => b.classList.toggle('on', i === shape));
}
const shapes = document.getElementById('shapes');
SHAPES.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { shape = i; layout(); }; shapes.appendChild(b); });
addEventListener('resize', layout); layout();

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  if (!ray.ray.intersectPlane(floor, hit)) return;
  const g = walk.to(hit.x, hit.z); if (g) { mark.position.set(g.x, 0.02, g.z); mark.visible = true; }
});

// ---------------------------------------------------------------- the train's place, for trying it
const trainButton = document.getElementById('train'), outlineButton = document.getElementById('outline');
const LABEL = { away: 'Let a train arrive', arriving: 'A train is arriving', stopped: 'Let the train leave', leaving: 'The train is leaving' };
platform.train.onChange = (s) => { trainButton.textContent = LABEL[s]; };
trainButton.textContent = LABEL.away;
trainButton.onclick = () => { outline.visible = true; outlineButton.classList.add('on'); if (platform.train.state === 'away') platform.train.arrive(); else platform.train.leave(); };
outlineButton.onclick = () => { outline.visible = !outline.visible; outlineButton.classList.toggle('on', outline.visible); };

// ---------------------------------------------------------------- every frame
let before = 0;
function loop(now = 0) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now;
  walk.update(dt); if (!walk.goal) mark.visible = false;
  platform.update(dt);
  renderer.render(scene, camera); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// for the checks
window.__lobby = { platform, runner, walk, view, camera, walkEnd, wallAt, setShape: (i) => { shape = i; layout(); }, size: () => [gw, gh], where: (x, y, z) => { q.set(x, y, z).project(camera); return [(q.x + 1) / 2 * gw, (1 - q.y) / 2 * gh]; } };
