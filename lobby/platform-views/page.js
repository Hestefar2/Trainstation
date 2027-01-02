// A page for comparing camera views of the platform screen of the lobby, laid out as in the early screen plan:
// the train along the top, the platform's edge, the walking area, and the station's roof with the way out at the bottom.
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
const NAMES = [...TEXTURES, 'platform-slabs', 'platform-edge-top', 'carriage-door-maroon', 'carriage-roof', 'carriage-side-cream-top', 'carriage-side-maroon', 'carriage-window', 'brick-red', 'ballast', 'track-across', 'platform-wall', 'path-lane'];
await Promise.all(NAMES.map(async (n) => { tex[n] = prepare(await new T.TextureLoader().loadAsync(KIT + n + '.png')); }));

const scene = new T.Scene(); scene.background = new T.Color('#A9CBDC');
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);

// ---------------------------------------------------------------- the views
// Every view shows 6.3 metres of the platform across the middle of the screen, so a traveller there is the same size
// in all of them. `down` is how far the camera looks down from level, `lens` how wide it sees from side to side
// (0 is flat: no perspective at all).
const ACROSS = 6.3, REF = 393 / 852, EDGE = -3.95, LONG = 70;
const VIEWS = [
  { n: 2, name: 'Calm', down: 35, lens: 8, say: 'Looks down 35 degrees from far away through a long lens. Almost no perspective: lines run nearly straight and everyone is nearly the same size.' },
  { n: 3, name: 'Flat', down: 35, lens: 0, say: 'Looks down 35 degrees with no perspective at all. A metre is the same number of pixels everywhere on the screen, and every line on the ground is straight.' },
  { n: 4, name: 'High', down: 52, lens: 8, say: 'From higher up through a long lens. You see more of the tops of things and less of their fronts. The closest to the DS Zelda games.' },
];
// The early screen plan for the platform, in game pixels down an iPhone 15 (393 x 852).
const PLAN = { strip: 59, hud: 104, edge: 250, walk: 268, roof: 690, swipe: 818 };
const rad = (d) => d * Math.PI / 180;
function makeCamera(v, aspect, az) {
  let c; const p = rad(v.down), dir = new T.Vector3(0, Math.sin(p), Math.cos(p));
  if (v.lens) {
    // The lens is fixed from side to side, so the camera stands at the same place for every phone.
    const half = Math.tan(rad(v.lens) / 2), dist = ACROSS / 2 / half;
    c = new T.PerspectiveCamera(2 * Math.atan(half / aspect) * 180 / Math.PI, aspect, Math.max(1, dist - 30), dist + 60); c.position.set(0, 0, az).addScaledVector(dir, dist);
  } else { c = new T.OrthographicCamera(-ACROSS / 2, ACROSS / 2, ACROSS / 2 / aspect, -ACROSS / 2 / aspect, 1, 140); c.position.set(0, 0, az).addScaledVector(dir, 60); }
  c.lookAt(0, 0, az); c.updateProjectionMatrix(); c.updateMatrixWorld(); return c;
}
const q = new T.Vector3(), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
function onGround(c, x, y) { ray.setFromCamera(new T.Vector2(x, y), c); return ray.ray.intersectPlane(floor, hit) ? hit.clone() : null; }
const downScreen = (c, x, y, z) => (1 - q.set(x, y, z).project(c).y) / 2 * 852;      // how many pixels down an iPhone 15
function solve(f, lo, hi, want) { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < want) lo = m; else hi = m; } return (lo + hi) / 2; }

// ---------------------------------------------------------------- one platform for each view
// The plan is a plan of the screen. So each view gets its own platform, as deep as it takes to fill the plan's
// walking area on an iPhone 15 in that view. People and things stand where the plan has them.
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shadowGeo = new T.CircleGeometry(BODY, 12), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
const K = 393 / 923;            // the plan's picture is 923 wide
const P_TRAVELLERS = [[165, 975], [141, 1140], [470, 1085], [646, 1065], [681, 1160], [690, 940], [141, 1305], [211, 1445], [587, 1470], [399, 1585], [775, 1350], [660, 1560]];
const P_THINGS = [['drum-clock', 825, 1035], ['park-bench', 458, 1215], ['lantern', 70, 735], ['lantern', 860, 1575], ['pile', 150, 1585]];
const P_ME = [493, 1395], P_OTHER = [282, 1090];
function build(v) {
  const world = new T.Group(); scene.add(world);
  // the camera aims so that, on an iPhone 15, the platform's edge is where the plan has it
  v.az = solve((az) => -downScreen(makeCamera(v, REF, az), 0, 0, EDGE), -6, 14, -PLAN.edge);
  const ref = makeCamera(v, REF, v.az), at = (px, py) => onGround(ref, px / 393 * 2 - 1, 1 - py / 852 * 2);
  const z0 = at(196, PLAN.walk).z, z1 = at(196, PLAN.roof).z;                       // the walking area, from the train to the roof
  const H = 2.5, zb = solve((z) => downScreen(ref, 0, H, z), z1, z1 + 12, PLAN.roof); // the station's wall: its top is where the plan's roof begins
  function sheet(name, w, h, [x, y, z], { flat = false, fit = false } = {}) {       // textures keep 32 pixels to the metre
    const i = tex[name].image, t = tex[name].clone(); if (!fit) t.repeat.set(w * 32 / i.width, h * 32 / i.height); t.needsUpdate = true;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 })); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); world.add(m); return m;
  }
  const stuck = (name, x, y, z) => sheet(name, tex[name].image.width / 32, tex[name].image.height / 32, [x, y + tex[name].image.height / 64, z], { fit: true });
  sheet('platform-slabs', LONG, 44, [0, 0, EDGE + 22], { flat: true });
  const e = tex['platform-edge-top'].image.height / 32; sheet('platform-edge-top', LONG, e, [0, 0.004, EDGE + e / 2], { flat: true });
  // the track bed, the far platform and the wall behind it
  sheet('ballast', LONG, 5, [0, -0.35, EDGE - 2.5], { flat: true }); sheet('track-across', LONG, 3, [0, -0.34, -5.8], { flat: true });
  sheet('platform-wall', LONG, 0.35, [0, -0.175, EDGE - 5]); sheet('platform-slabs', LONG, 4, [0, 0, EDGE - 7], { flat: true });
  sheet('brick-red', LONG, 8, [0, 4, EDGE - 9]);
  // the train: two carriages that meet in the middle of the screen, each with its door where the plan has one
  for (const side of [-1, 1]) {
    const L = 24, cx = side * (L / 2 + 0.14);
    sheet('carriage-side-maroon', L, 84 / 32, [cx, 84 / 64 - 0.35, -4.5]); sheet('carriage-side-cream-top', L, 40 / 32, [cx, 2.28 - 0.63, -4.49]);
    stuck('carriage-door-maroon', side * 1.55, -0.3, -4.47); for (const x of [3.55, 5.5, 7.45]) stuck('carriage-window', side * x, 1.15, -4.47);
    const end = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ color: '#5a2a26' })); end.rotation.y = -side * Math.PI / 2; end.position.set(side * 0.14, 0.95, -5.8); world.add(end);
    const roof = tex['carriage-roof'].clone(); roof.repeat.set(L * 32 / 64, 1); roof.needsUpdate = true;
    const N = 6, p = [], u = [], ix = [];
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI, z = -5.8 + Math.cos(a) * 1.36, y = 2.26 + Math.sin(a) * 0.62; p.push(cx - L / 2, y, z, cx + L / 2, y, z); u.push(0, i / N * 2.2, 1, i / N * 2.2); }
    for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    world.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: roof })));
  }
  // the station at the bottom: we look over its roof. The way out to the square is a lane through it, under an arch.
  const GAP = 1.15, RISE = Math.tan(rad(8)), DEEP = 16, slope = Math.atan(RISE), len = DEEP / Math.cos(slope);
  for (const side of [-1, 1]) {
    const w = LONG / 2 - GAP, r = sheet('roof-tiles', w, len, [side * (GAP + w / 2), H + DEEP * RISE / 2, zb + DEEP / 2], {}); r.rotation.x = -Math.PI / 2 - slope;
    const wall = sheet('brick-red', DEEP, H + 0.4, [side * GAP, (H + 0.4) / 2, zb + DEEP / 2]); wall.rotation.y = -side * Math.PI / 2;
  }
  sheet('path-lane', 2, DEEP + 3, [0, 0.006, zb - 3 + (DEEP + 3) / 2], { flat: true });
  const arch = sheet('stone-carved', GAP * 2 + 0.5, 1.2, [0, H + 0.2, zb + 0.6], { flat: true }); arch.rotation.x = -Math.PI / 2 - slope;
  sheet('stone-carved', GAP * 2 + 0.5, 0.5, [0, H - 0.05, zb + 1.2]).rotation.y = Math.PI;
  sheet('stone-carved', GAP * 2 + 0.5, 0.5, [0, H - 0.05, zb + 1.2]);

  // things and people, where the plan has them
  const clamp = (p) => ({ x: Math.max(-2.55, Math.min(2.55, p.x)), z: Math.max(z0 + 0.5, Math.min(z1 - 0.3, p.z)) });
  const things = P_THINGS.map(([n, px, py]) => { const t = makeThing(n, tex), S = t.solid, { x, z } = clamp(at(px * K, py * K)); t.group.position.set(x, 0, z); world.add(t.group); return { t, height: t.height, solid: S.r ? { x: x + S.x, z: z + S.z, r: S.r } : { x: x + S.x, z: z + S.z, w: S.w, d: S.d } }; });
  function person(outfit, x, z, yaw) {
    const t = makeTraveller(outfit), s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.014; t.group.add(s);
    t.group.position.set(x, 0, z); t.group.rotation.y = yaw; world.add(t.group); return t;
  }
  seed = 11;
  const stand = P_TRAVELLERS.map(([px, py]) => clamp(at(px * K, py * K))), standing = stand.map(({ x, z }, i) => person(i < 2 && SETS_2[i] ? SETS_2[i] : randomOutfit(true, rnd), x, z, rnd() * 6.28).group);
  const block = (side) => ({ x: side * (GAP + 2.5), z: z1 + 10, w: 5, d: 20 });
  const area = { x0: -2.9, x1: 2.9, z0, z1: zb + 2.5 }, solids = [...things.map((l) => l.solid), ...stand.map(({ x, z }) => ({ x, z, r: BODY })), block(-1), block(1)], ground = new Ground(solids, area);
  function player(outfit, [px, py], speed) { const { x, z } = clamp(at(px * K, py * K)), t = person(outfit, x, z, Math.PI), runner = new Runner(t, { x, z, facing: Math.PI }); runner.speed = speed; return { t, runner, walk: new Walk(ground, runner), wait: 2 }; }
  const me = player(SETS[0], P_ME, 4), others = [player(SETS[1] || randomOutfit(false, rnd), P_OTHER, 2.6)];
  const mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' })); mark.rotation.x = -Math.PI / 2; mark.visible = false; world.add(mark);
  const clock = new Date(); for (const l of things) l.t.setTime?.(clock.getHours(), clock.getMinutes());
  return { world, things, standing, me, others, mark, z0, z1, zb, area };
}
for (const v of VIEWS) v.w = build(v);

// ---------------------------------------------------------------- exact pixels
// One game pixel is a whole block of real pixels: 3 x 3 on most phones. Nothing is stretched or smoothed.
let view = 1, camera = new T.PerspectiveCamera(), gw = 393, gh = 852, showPlan = false, shape = 0;
const SHAPES = [['iPhone 15', 393, 852], ['Short phone', 360, 640], ['Large iPhone', 440, 956]];
const help = document.getElementById('help'), say = document.getElementById('say'), over = document.getElementById('over'), g2 = over.getContext('2d');
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7; document.body.classList.toggle('desk', desk);
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { const [, w, h] = SHAPES[shape]; gw = w; const room = ph - Math.round(16 * dpr); scale = Math.max(1, Math.floor(Math.min(pw / gw, room / h))); gh = Math.min(h, Math.floor(room / scale)); }
  renderer.setSize(gw, gh, false); over.width = gw; over.height = gh;
  for (const c of [canvas, over]) { c.style.width = (gw * scale / dpr) + 'px'; c.style.height = (gh * scale / dpr) + 'px'; }
  aim();
  help.textContent = desk ? `Shown as: ${SHAPES[shape][0]}, ${gw} wide, each game pixel 3 x 3 on the phone. Tap the ground to walk.` : '';
}
// Where a line of the plan is on this phone. The world is the same on every phone and its middle is the middle of the
// screen, so a line keeps its place in the world: counted from the middle, in the world's own size.
const line = (py) => Math.round(gh / 2 + (py - 426) * gw / 393);
function drawOver() {
  g2.clearRect(0, 0, gw, gh); g2.textBaseline = 'middle'; g2.font = '11px system-ui, sans-serif';
  const top = gh >= 800 ? Math.round(59 * gw / 393) : 24, box = (x, w, text) => { g2.fillStyle = '#FFF6DC'; g2.fillRect(x, top + 5, w, 30); g2.strokeStyle = '#3a2418'; g2.lineWidth = 2; g2.strokeRect(x + 1, top + 6, w - 2, 28); g2.fillStyle = '#3a2418'; g2.textAlign = 'center'; g2.fillText(text, x + w / 2, top + 21); };
  box(12, 96, 'Time 0:45'); box(gw - 132, 120, '$10   Tickets 0');
  if (!showPlan) return;
  const w = VIEWS[view].w, zone = (y0, y1, color, text) => { g2.fillStyle = color; g2.fillRect(0, y0, gw, y1 - y0); g2.fillStyle = '#1b1008'; g2.textAlign = 'left'; g2.fillText(text, 8, Math.min(gh - 8, Math.max(8, y0 + 11))); };
  zone(0, top, 'rgba(120,120,125,.75)', "The phone's own strip"); zone(top, line(PLAN.hud), 'rgba(150,190,235,.5)', '');
  zone(line(PLAN.hud), line(PLAN.edge), 'rgba(120,45,45,.45)', 'Train: tap a door to board'); zone(line(PLAN.edge), line(PLAN.walk), 'rgba(235,200,60,.6)', "The platform's edge");
  zone(line(PLAN.walk), line(PLAN.roof), 'rgba(170,215,140,.45)', 'Walking area'); zone(line(PLAN.roof), gh - 34, 'rgba(215,175,145,.5)', 'Roof of the station: picture only');
  zone(gh - 34, gh, 'rgba(120,120,125,.75)', "The phone's swipe bar");
  const a = where(-1.15, 0, w.zb), b = where(1.15, 0, w.zb); g2.fillStyle = 'rgba(235,110,95,.6)'; g2.fillRect(a[0], line(PLAN.roof), b[0] - a[0], gh - 34 - line(PLAN.roof)); g2.fillStyle = '#1b1008'; g2.textAlign = 'center'; g2.fillText('EXIT to the square', gw / 2, line(PLAN.roof) + 30);
}
function where(x, y, z) { q.set(x, y, z).project(camera); return [(q.x + 1) / 2 * gw, (1 - q.y) / 2 * gh]; }
function aim() {
  const v = VIEWS[view]; camera = makeCamera(v, gw / gh, v.az);
  VIEWS.forEach((o, i) => { o.w.world.visible = i === view; });
  say.textContent = v.say; drawOver();
  document.querySelectorAll('#views button').forEach((b, i) => b.classList.toggle('on', i === view));
  document.querySelectorAll('#shapes button').forEach((b, i) => b.classList.toggle('on', i === shape));
  document.getElementById('plan').classList.toggle('on', showPlan);
}
const views = document.getElementById('views'), shapes = document.getElementById('shapes');
VIEWS.forEach((v, i) => { const b = document.createElement('button'); b.textContent = `${v.n}. ${v.name}`; b.onclick = () => { view = i; aim(); }; views.appendChild(b); });
SHAPES.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { shape = i; layout(); }; shapes.appendChild(b); });
document.getElementById('plan').onclick = () => { showPlan = !showPlan; aim(); };
addEventListener('resize', layout); layout();
addEventListener('keydown', (e) => { const i = '234'.indexOf(e.key); if (i >= 0) { view = i; aim(); } });

canvas.addEventListener('pointerdown', (e) => {
  const w = VIEWS[view].w, r = canvas.getBoundingClientRect(), p = onGround(camera, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (!p) return;
  const g = w.me.walk.to(p.x, p.z); if (g) { w.mark.position.set(g.x, 0.02, g.z); w.mark.visible = true; }
});

// ---------------------------------------------------------------- every frame
let before = 0;
function step(w, dt, now) {
  w.me.walk.update(dt); if (!w.me.walk.goal) w.mark.visible = false;
  for (const o of w.others) {
    o.walk.update(dt);
    if (!o.walk.goal) { o.wait -= dt; if (o.wait <= 0) { o.wait = 1 + rnd() * 3; o.walk.to(w.area.x0 + rnd() * 5.8, w.z0 + 0.5 + rnd() * (w.z1 - w.z0 - 1)); } }
  }
  const people = [w.me.t.group, ...w.others.map((o) => o.t.group), ...w.standing];
  for (const l of w.things) { l.t.thin(people.some((g) => covered(l.solid, l.height, g.position, camera.position))); l.t.tick?.(now / 1000); }
}
function loop(now = 0) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now;
  step(VIEWS[view].w, dt, now); renderer.render(scene, camera); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// for the checks
window.__platform = { VIEWS, SHAPES, PLAN, setView: (i) => { view = i; aim(); }, setShape: (i) => { shape = i; layout(); }, setPlan: (on) => { showPlan = on; aim(); }, where, size: () => [gw, gh], line };
