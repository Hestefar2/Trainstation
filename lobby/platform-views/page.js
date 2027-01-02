// A page for comparing camera views of the platform screen of the lobby.
// The platform is ONE world in metres. Every phone looks at it with the same camera, from the same place, and sees
// the same width of it. A taller phone sees more at the top and the bottom. Nothing is stretched, and a player or a
// traveller stands at the same spot in the world whichever phone looks at him.
// The things are from the MODELS chat, the textures from TEXTURES, the travellers from TRAVELERS/ANIMATION.
import * as T from 'three';
import { makeTraveller, SETS, SETS_2, randomOutfit } from '../traveller/traveller.js';
import { Runner } from '../traveller/run.js';
import { makeThing, TEXTURES } from '../models/lobby/lobby.js';
import { prepare } from '../models/trees/trees.js';
import { Ground, Walk, covered, BODY } from '../models/viewer/walk.js';

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const KIT = new URL('../textures/', import.meta.url).href, tex = {};
const NAMES = [...TEXTURES, 'platform-slabs', 'platform-edge-top', 'carriage-door-maroon', 'carriage-roof', 'carriage-side-cream-top', 'carriage-side-maroon', 'carriage-window', 'brick-red', 'ballast', 'track-across', 'platform-wall'];
await Promise.all(NAMES.map(async (n) => { tex[n] = prepare(await new T.TextureLoader().loadAsync(KIT + n + '.png')); }));

const scene = new T.Scene(); scene.background = new T.Color('#A9CBDC');
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
// Everything stands in `world`. One of the views tilts the whole world back, and does it here.
const world = new T.Group(); world.matrixAutoUpdate = false; scene.add(world);

// ---------------------------------------------------------------- the place
const EDGE = -3.95, LONG = 70;                       // where the platform ends at the track, and how long everything is
function sheet(name, w, h, [x, y, z], { flat = false, fit = false } = {}) {       // textures keep 32 pixels to the metre
  const i = tex[name].image, t = tex[name].clone(); if (!fit) t.repeat.set(w * 32 / i.width, h * 32 / i.height); t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 })); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); world.add(m); return m;
}
const stuck = (name, x, y, z) => sheet(name, tex[name].image.width / 32, tex[name].image.height / 32, [x, y + tex[name].image.height / 64, z], { fit: true });
{
  sheet('platform-slabs', LONG, 28, [0, 0, EDGE + 14], { flat: true });
  const e = tex['platform-edge-top'].image.height / 32; sheet('platform-edge-top', LONG, e, [0, 0.004, EDGE + e / 2], { flat: true });
  // the track bed, the far platform and the wall behind it
  sheet('ballast', LONG, 5, [0, -0.35, EDGE - 2.5], { flat: true }); sheet('track-across', LONG, 3, [0, -0.34, -5.8], { flat: true });
  sheet('platform-wall', LONG, 0.35, [0, -0.175, EDGE - 5]); sheet('platform-slabs', LONG, 4, [0, 0, EDGE - 7], { flat: true });
  sheet('brick-red', LONG, 8, [0, 4, EDGE - 9]);
  // the train: a side, a roof that is round over the top, and a window or a door every 2.2 metres
  sheet('carriage-side-maroon', LONG, 84 / 32, [0, 84 / 64 - 0.35, -4.5]); sheet('carriage-side-cream-top', LONG, 40 / 32, [0, 2.28 - 0.63, -4.49]);
  for (let i = -15; i <= 15; i++) stuck(i % 3 ? 'carriage-window' : 'carriage-door-maroon', i * 2.2, i % 3 ? 1.15 : -0.3, -4.47);
  const roof = tex['carriage-roof'].clone(); roof.repeat.set(LONG * 32 / 64, 1); roof.needsUpdate = true;
  const N = 6, p = [], u = [], ix = [];
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI, z = -5.8 + Math.cos(a) * 1.36, y = 2.26 + Math.sin(a) * 0.62; p.push(-LONG / 2, y, z, LONG / 2, y, z); u.push(0, i / N * 2.2, 1, i / N * 2.2); }
  for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  world.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: roof })));
}
// the things on the platform, where the MODELS chat put them, and one more lamp
const PUT = [['drum-clock', 2.1, -1.5], ['house-clock', -1.65, 4.3], ['park-bench', -1.7, -1.5], ['trolley', -1.5, 1.1], ['pile', 1.7, 1.2], ['easel', 1.45, 4.3], ['lantern', -2.7, -2.9], ['lantern', 2.75, 6.6]];
const things = PUT.map(([n, x, z]) => { const t = makeThing(n, tex), S = t.solid; t.group.position.set(x, 0, z); world.add(t.group); return { t, height: t.height, solid: S.r ? { x: x + S.x, z: z + S.z, r: S.r } : { x: x + S.x, z: z + S.z, w: S.w, d: S.d } }; });

// ---------------------------------------------------------------- the people
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shadowGeo = new T.CircleGeometry(BODY, 12), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
function person(outfit, x, z, yaw) {
  const t = makeTraveller(outfit), s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.014; t.group.add(s);
  t.group.position.set(x, 0, z); t.group.rotation.y = yaw; world.add(t.group); return t;
}
const WALKABLE = { x0: -3, x1: 3, z0: -3.3, z1: 7.4 };
// travellers who stand still, as the ones you buy tickets of
const STAND = [[0.5, -2.9, 0.4], [-0.2, -0.3, 2.6], [2.4, 3.0, -0.6], [-2.5, 2.8, 0.9], [0.8, 5.9, 3.0], [-0.9, 6.9, 0.3], [2.6, -0.1, -1.2]];
const standing = STAND.map(([x, z, a], i) => person(i < 2 ? SETS_2[i] || randomOutfit(true, rnd) : randomOutfit(true, rnd), x, z, a).group);
const solids = [...things.map((l) => l.solid), ...STAND.map(([x, z]) => ({ x, z, r: BODY }))], ground = new Ground(solids, WALKABLE);
// you, and two other players who walk about by themselves
function player(outfit, x, z, speed) { const t = person(outfit, x, z, Math.PI), runner = new Runner(t, { x, z, facing: Math.PI }); runner.speed = speed; return { t, runner, walk: new Walk(ground, runner), wait: 0 }; }
const me = player(SETS[0], 0.1, 2.6, 4), others = [player(SETS[1] || randomOutfit(false, rnd), 1.0, 0.4, 2.6), player(SETS[2] || randomOutfit(false, rnd), -0.8, 3.3, 2.6)];
const mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' })); mark.rotation.x = -Math.PI / 2; mark.visible = false; world.add(mark);

// ---------------------------------------------------------------- the views
// Every view shows 6.3 metres of the platform across the middle of the screen, so a traveller there is the same size
// in all of them. `down` is how far the camera looks down from level, `lens` how wide it sees from side to side
// (0 is flat: no perspective at all). `tilt` is the room method: the camera looks straight down and everything is
// tilted back, so many metres for each metre of height.
const ACROSS = 6.3, REF = 393 / 852, EDGE_AT = 0.3;   // on an iPhone 15 the platform's edge is 30% down the screen
const VIEWS = [
  { name: 'Today', down: 34.6, lens: 21.1, say: 'The lobby camera as it is now. Looks down 35 degrees, with perspective. Things near the bottom are larger, and lines on the ground run together towards the top.' },
  { name: 'Calm', down: 35, lens: 8, say: 'The same angle seen from far away through a long lens. Almost no perspective left: lines run nearly straight and everyone is nearly the same size.' },
  { name: 'Flat', down: 35, lens: 0, say: 'The same angle with no perspective at all. A metre is the same number of pixels everywhere on the screen, and every line on the ground is straight.' },
  { name: 'High', down: 52, lens: 8, say: 'From higher up through a long lens. You see more of the tops of things and less of their fronts, and not as far along the platform.' },
  { name: 'Room', down: 90, lens: 12, tilt: 0.8, say: 'The method from the room test: the camera looks straight down and everything is tilted back. The ground is not squeezed at all, and lines on it are straight.' },
  { name: 'Low', down: 24, lens: 19, say: 'Lower and closer to the ground, with perspective. The train and the fronts of things are large, and you see far along the ground.' },
];
let view = 0, camera = new T.PerspectiveCamera(), gw = 393, gh = 852, showFrame = false, shape = 0;
const rad = (d) => d * Math.PI / 180;
function makeCamera(v, aspect, az) {
  let c; const p = rad(v.down), dir = new T.Vector3(0, Math.sin(p), Math.cos(p));
  if (v.lens) {
    // The lens is fixed from side to side, so the camera stands at the same place for every phone.
    const half = Math.tan(rad(v.lens) / 2), dist = ACROSS / 2 / half;
    c = new T.PerspectiveCamera(2 * Math.atan(half / aspect) * 180 / Math.PI, aspect, Math.max(1, dist - 30), dist + 60); c.position.set(0, 0, az).addScaledVector(dir, dist);
  } else { c = new T.OrthographicCamera(-ACROSS / 2, ACROSS / 2, ACROSS / 2 / aspect, -ACROSS / 2 / aspect, 1, 140); c.position.set(0, 0, az).addScaledVector(dir, 60); }
  if (v.down > 89) c.up.set(0, 0, -1);
  c.lookAt(0, 0, az); c.updateProjectionMatrix(); c.updateMatrixWorld(); return c;
}
// where the camera aims: found once for each view, on the iPhone 15's shape, so that the platform's edge is 30% down
const q = new T.Vector3();
for (const v of VIEWS) {
  let lo = -6, hi = 14;
  for (let i = 0; i < 40; i++) { const az = (lo + hi) / 2, c = makeCamera(v, REF, az); q.set(0, 0, EDGE).project(c); if ((1 - q.y) / 2 < EDGE_AT) hi = az; else lo = az; }
  v.az = (lo + hi) / 2;
}
// the part of the ground that a short phone (360 x 640) sees too: what every phone sees
const ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
function onGround(c, x, y) { ray.setFromCamera(new T.Vector2(x, y), c); return ray.ray.intersectPlane(floor, hit) ? hit.clone() : null; }
const frame = new T.Group(); world.add(frame);
function drawFrame() {
  frame.clear(); const c = makeCamera(VIEWS[view], 360 / 640, VIEWS[view].az), a = onGround(c, -1, -1), b = onGround(c, -1, 1); if (!a) return;
  const z1 = a.z, z0 = Math.max(b ? b.z : -99, EDGE), half = Math.min(Math.abs(a.x), b ? Math.abs(b.x) : 99), e = 0.07, mat = new T.MeshBasicMaterial({ color: '#F2C53D' });
  const bar = (w, d, x, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); frame.add(m); };
  bar(half * 2, e, 0, z0 + e / 2); bar(half * 2, e, 0, z1 - e / 2); bar(e, z1 - z0, -half + e / 2, (z0 + z1) / 2); bar(e, z1 - z0, half - e / 2, (z0 + z1) / 2);
  frame.visible = showFrame; frame.userData = { half, z0, z1 };
}

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
const SHAPES = [['iPhone 15', 393, 852], ['Short phone', 360, 640], ['Large iPhone', 440, 956]];
const help = document.getElementById('help'), say = document.getElementById('say');
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { const [, w, h] = SHAPES[shape]; gw = w; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / h))); gh = Math.min(h, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false);
  canvas.style.width = (gw * scale / dpr) + 'px'; canvas.style.height = (gh * scale / dpr) + 'px';
  aim();
  help.textContent = desk ? `Shown as: ${SHAPES[shape][0]}, ${gw} wide, each game pixel 3 x 3 on the phone. Tap the ground to walk.` : '';
}
function aim() {
  const v = VIEWS[view]; camera = makeCamera(v, gw / gh, v.az);
  const k = v.tilt || 0; world.matrix.set(1, 0, 0, 0, 0, 1, 0, 0, 0, -k, 1, 0, 0, 0, 0, 1); world.matrixWorldNeedsUpdate = true;
  drawFrame(); say.textContent = v.say;
  document.querySelectorAll('#views button').forEach((b, i) => b.classList.toggle('on', i === view));
  document.querySelectorAll('#shapes button').forEach((b, i) => b.classList.toggle('on', i === shape));
  document.getElementById('frame').classList.toggle('on', showFrame);
}
const views = document.getElementById('views'), shapes = document.getElementById('shapes');
VIEWS.forEach((v, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}. ${v.name}`; b.onclick = () => { view = i; aim(); }; views.appendChild(b); });
SHAPES.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { shape = i; layout(); }; shapes.appendChild(b); });
document.getElementById('frame').onclick = () => { showFrame = !showFrame; aim(); };
addEventListener('resize', layout); layout();
addEventListener('keydown', (e) => { const i = '123456'.indexOf(e.key); if (i >= 0) { view = i; aim(); } });

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect(), p = onGround(camera, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (!p) return;
  const g = me.walk.to(p.x, p.z); if (g) { mark.position.set(g.x, 0.02, g.z); mark.visible = true; }
});

// ---------------------------------------------------------------- every frame
let before = 0;
function eye() { const v = VIEWS[view]; return v.tilt ? new T.Vector3(me.runner.x, 10, me.runner.z + 10 * v.tilt) : camera.position; }
function step(dt, now) {
  me.walk.update(dt); if (!me.walk.goal) mark.visible = false;
  for (const o of others) {
    o.walk.update(dt);
    if (!o.walk.goal) { o.wait -= dt; if (o.wait <= 0) { o.wait = 1 + rnd() * 3; o.walk.to(WALKABLE.x0 + rnd() * 6, WALKABLE.z0 + rnd() * (WALKABLE.z1 - WALKABLE.z0)); } }
  }
  const at = eye(), people = [me.t.group, ...others.map((o) => o.t.group), ...standing];
  for (const l of things) { l.t.thin(people.some((g) => covered(l.solid, l.height, g.position, at))); l.t.tick?.(now / 1000); }
}
function loop(now = 0) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now;
  step(dt, now); renderer.render(scene, camera); requestAnimationFrame(loop);
}
const clock = new Date(); for (const l of things) l.t.setTime?.(clock.getHours(), clock.getMinutes());
requestAnimationFrame(loop);

// for the checks
window.__platform = { VIEWS, SHAPES, me, others, standing, things, world, setView: (i) => { view = i; aim(); }, setShape: (i) => { shape = i; layout(); }, setFrame: (on) => { showFrame = on; aim(); },
  where: (x, y, z) => { q.set(x, y, z).applyMatrix4(world.matrix).project(camera); return [(q.x + 1) / 2 * gw, (1 - q.y) / 2 * gh]; }, size: () => [gw, gh], frame: () => frame.userData };
