// The lobby, as far as it is built: the platform, with Klip the Ticket Inspector on it. Tap the ground and your
// traveller walks there. Swipe sideways and the camera pans along the platform. No train and no things on it yet.
import * as T from 'three';
import { makeTraveller, SETS } from '../traveller/traveller.js';
import { Runner } from '../traveller/run.js';
import { Ground, Walk, BODY } from '../models/viewer/walk.js';
import { makeInspector } from '../models/viewer/inspector/inspector.js';
import { InspectorAnim } from '../models/viewer/inspector/inspector-anim.js';
import { aimLobbyCamera, ACROSS } from './camera.js';
import { Pan } from './pan.js';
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
// ---------------------------------------------------------------- Klip, the Ticket Inspector
// He stands between the two doors of the train, his back to the track, and is his own idle self (the animation chat's
// approved animations). He is in the way like any other solid thing.
const KLIP = { x: 0, z: -2.6, r: 0.38 };
const klip = makeInspector(); klip.group.position.set(KLIP.x, 0, KLIP.z);
{ const s = new T.Mesh(new T.CircleGeometry(0.5, 14), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = 0.014; klip.group.add(s); }
scene.add(klip.group);
const klipAnim = new InspectorAnim(klip);

// he can go as far along the platform as the camera can rest
const walk = new Walk(new Ground([...platform.solids, KLIP], { ...platform.walk, x0: -ACROSS - 2.9, x1: ACROSS + 2.9 }), runner);
const pan = new Pan();
const mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' })); mark.rotation.x = -Math.PI / 2; mark.visible = false; scene.add(mark);

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let gw = 393, gh = 852, shape = 0; const view = { x: 0, z: 0 };
// the camera is moved by whole game pixels, so the picture does not shimmer while it pans
const aim = () => { const px = ACROSS / gw; view.x = Math.round(pan.x / px) * px; aimLobbyCamera(camera, gw / gh, view.x, view.z); };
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
  view.z = restZ(gw, gh); aim();
  help.textContent = desk ? `Shown as: ${SHAPES[shape][0]}, ${gw} wide, each game pixel 3 x 3 on the phone. Tap the ground to walk. Drag sideways to pan.` : '';
  document.querySelectorAll('#shapes button').forEach((b, i) => b.classList.toggle('on', i === shape));
}
const shapes = document.getElementById('shapes');
SHAPES.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { shape = i; layout(); }; shapes.appendChild(b); });
addEventListener('resize', layout); layout();

// ---------------------------------------------------------------- tap to walk, swipe to pan
// A finger that goes sideways more than a little is a swipe: the world follows it. Anything else is a tap.
let touch = null, show = null;
canvas.addEventListener('pointerdown', (e) => { touch = { id: e.pointerId, x: e.clientX, y: e.clientY, swipe: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id) return;
  const r = canvas.getBoundingClientRect(), m = ACROSS / r.width, dx = e.clientX - touch.x, dy = e.clientY - touch.y;
  if (!touch.swipe && !show && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { touch.swipe = true; touch.x = e.clientX; pan.grab(); }
  if (touch.swipe) {
    pan.drag(-(e.clientX - touch.x) * m);
    const dt = (e.timeStamp - touch.lastT) / 1000; if (dt > 0.008) { touch.speed = -(e.clientX - touch.lastX) * m / dt; touch.lastX = e.clientX; touch.lastT = e.timeStamp; }
  }
});
const lift = (e, tap) => {
  if (!touch || e.pointerId !== touch.id) return; const t = touch; touch = null;
  if (t.swipe) { pan.release(e.timeStamp - t.lastT < 120 ? t.speed : 0); return; }
  if (!tap) return;
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  if (!ray.ray.intersectPlane(floor, hit)) return;
  const g = walk.to(hit.x, hit.z); if (g) { mark.position.set(g.x, 0.02, g.z); mark.visible = true; }
};
canvas.addEventListener('pointerup', (e) => lift(e, true)); canvas.addEventListener('pointercancel', (e) => lift(e, false));

// ---------------------------------------------------------------- the camera goes by itself to something that happens
// Klip hands out a ticket. Wherever your camera is, it glides straight to him, stays while he does it, and glides back.
const klipButton = document.getElementById('klip');
klipButton.onclick = () => {
  if (show) return; if (touch && touch.swipe) { pan.release(0); touch = null; }
  show = { home: pan.rest, step: 'going', wait: 0 }; pan.goTo(KLIP.x); klipButton.classList.add('on');
};
function showing(dt) {
  if (!show) return;
  if (show.step === 'going' && !pan.moving) { klipAnim.play('handOut'); show.step = 'doing'; }
  else if (show.step === 'doing' && !klipAnim.busy && (show.wait += dt) > 0.4) { pan.goTo(show.home); show.step = 'back'; }
  else if (show.step === 'back' && !pan.moving) { show = null; klipButton.classList.remove('on'); }
}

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
  klipAnim.update(dt); showing(dt); pan.update(dt); aim();
  platform.update(dt);
  renderer.render(scene, camera); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// for the checks
window.__lobby = { platform, runner, walk, view, camera, pan, klip, klipAnim, walkEnd, wallAt, setShape: (i) => { shape = i; layout(); }, size: () => [gw, gh], where: (x, y, z) => { q.set(x, y, z).project(camera); return [(q.x + 1) / 2 * gw, (1 - q.y) / 2 * gh]; } };
