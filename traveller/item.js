// A demo: what it looks like when a traveller gets an item.
// An item hovers over the floor as its icon (drawn at 2x, in whole game pixels, always facing the camera, as decided
// for icons in the world). Tap it and he runs there. When he reaches it he turns to the camera with one step and
// holds it up (the move `show`), the icon
// goes to his raised hand and stays over it, then he lets go, the icon drops into him at 1x and is gone, and it
// joins the row of things he has at the top. Then another item turns up somewhere else.
// The icon is never scaled by anything but a whole number, and it moves one real phone pixel at a time.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, SETS_2 } from './traveller.js';
import { Runner, RUN_FROM } from './run.js';
import { Mover } from './moves.js';

const ICONS = ['fedora', 'skeleton-key', 'camera', 'pocket-watch', 'umbrella', 'banknotes', 'magnifying-glass', 'passport', 'suitcase', 'newspaper', 'die', 'ticket'];
const FLOAT = 0.55, BOB = 0.035, PERIOD = 2.4;      // the hover of an icon in the world: metres up, metres up and down, seconds
const REACH = 0.45;                                 // metres: this near, he has it
const RISE = 0.3, HELD = 1.3, STOW = 0.35, GAP = 0.7;   // seconds: up to his hand, held up, put away, until the next one turns up
const TURN = 0.4;                                   // metres: the step he takes towards the camera as he gets it
const OVER_HAND = 3;                                // game pixels between his hand and the icon over it

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
const over = document.getElementById('o'), ctx = over.getContext('2d');

// ---------------------------------------------------------------- the floor and the light, as on the traveller page
const scene = new T.Scene(); scene.background = new T.Color(0xd9c7a3);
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
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(100, 100);
const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ map: tiles }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const shadowGeo = new T.CircleGeometry(0.24, 8);
const shade = (opacity) => { const m = new T.Mesh(shadowGeo, new T.MeshBasicMaterial({ color: 0, transparent: true, opacity, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.006; scene.add(m); return m; };
const hisShadow = shade(0.22), itemShadow = shade(0.22);

// ---------------------------------------------------------------- the traveller
const OUTFITS = [...SETS, ...SETS_2];
const SPEEDS = [RUN_FROM, 3.5, 3, 2.5];            // metres a second: the run picked for the game, and the slower runs (up to 2 he walks)
let speedAt = 0;
let outfit = 0, t = null, runner = null, mover = null;
function dress() {
  const at = runner ? { x: runner.x, z: runner.z, facing: runner.facing } : { x: 0, z: 1.2, facing: 0 };
  if (t) scene.remove(t.group);
  t = makeTraveller({ ...OUTFITS[outfit] }); scene.add(t.group);
  runner = new Runner(t, at); runner.speed = SPEEDS[speedAt]; mover = new Mover(t, runner);
}
dress();

// ---------------------------------------------------------------- the item
const SPAN_X = 2.1, NEAR_Z = 2.2, FAR_Z = -2.6;      // the part of the floor he and the items keep to
let iconAt = 0, img = null, set = 0;
const pictures = new Map();
function picture(name) {
  const key = `${name}-${set}`;
  if (!pictures.has(key)) { const im = new Image(); im.src = new URL(`./item-icons/${key}.png`, import.meta.url).href; pictures.set(key, im); }
  return pictures.get(key);
}
const item = { x: 0.9, z: -0.6, phase: 0, state: 'wait', clock: 0, from: null };
const got = [];
let spots = 11;
function nextItem() {
  iconAt = (iconAt + 1) % ICONS.length;
  for (let i = 0; i < 40; i++) {                      // somewhere he is not
    spots = (spots * 16807) % 2147483647; const x = (spots / 2147483647 * 2 - 1) * (SPAN_X - 0.3);
    spots = (spots * 16807) % 2147483647; const z = FAR_Z + 0.4 + (spots / 2147483647) * (NEAR_Z - FAR_Z - 0.8);
    item.x = x; item.z = z; if (Math.hypot(x - runner.x, z - runner.z) > 1.6) break;
  }
  item.state = 'wait'; item.clock = 0;
}

// ---------------------------------------------------------------- exact pixels: the world small, the icons over it at the phone's real pixels
let gw = 393, gh = 852, real = 3, near = false, slow = false;
const camera = new T.PerspectiveCamera(44, 0.46, 0.5, 120);
const view = { r: 10, pitch: 0.5 };
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7;
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); gh = Math.floor(ph / scale); }
  else { gw = 393; scale = Math.max(1, Math.floor(Math.min(pw / gw, ph / 852))); gh = Math.min(852, Math.floor(ph / scale)); }   // on a computer: the iPhone 15's picture, as large as fits in whole pixels
  renderer.setSize(gw, gh, false); real = scale;
  for (const c of [canvas, over]) { c.style.width = (gw * scale / dpr) + 'px'; c.style.height = (gh * scale / dpr) + 'px'; }
  over.width = gw * scale; over.height = gh * scale;
  camera.aspect = gw / gh;
  const d = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);      // the view of the lobby: 6.2 metres across the screen
  view.r = Math.hypot(d * 0.55 + 0.6, d * 0.85); view.pitch = Math.atan2(d * 0.55 + 0.6, d * 0.85);
  camera.updateProjectionMatrix();
  set = gw <= 375 ? 360 : gw <= 400 ? 390 : 414;     // the icon pictures of the phone's own set: 23, 25 or 27 pixels
}
addEventListener('resize', layout); layout();

const P = new T.Vector3(), Q = new T.Vector3();
function aim() {                                    // far: the lobby's view of the whole floor. near: half as far, and it goes with him
  const r = near ? view.r * 0.5 : view.r, cx = near ? runner.x : 0, cz = near ? runner.z : -0.2, cy = near ? 0.7 : 0.4;
  camera.position.set(cx, cy + r * Math.sin(view.pitch), cz + r * Math.cos(view.pitch)); camera.lookAt(cx, cy, cz); camera.updateMatrixWorld();
}
// where a point of the world is in the picture, in game pixels (not rounded)
const seen = (x, y, z) => { P.set(x, y, z).project(camera); return { x: (P.x + 1) / 2 * gw, y: (1 - P.y) / 2 * gh }; };

// ---------------------------------------------------------------- taps
canvas.addEventListener('pointerdown', (e) => {
  if (item.state === 'rise' || item.state === 'held') return;           // he is busy holding it up
  const r = canvas.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * gw, py = (e.clientY - r.top) / r.height * gh;
  let x, z;
  const size = (picture(ICONS[iconAt]).width || 25) * 2, at = seen(item.x, FLOAT, item.z);
  if (item.state === 'wait' && Math.abs(px - at.x) <= size / 2 + 6 && Math.abs(py - at.y) <= size / 2 + 6) { x = item.x; z = item.z; }   // a tap on the icon sends him to it
  else {
    P.set(px / gw * 2 - 1, 1 - py / gh * 2, 0.5).unproject(camera).sub(camera.position);
    if (P.y >= -1e-6) return;
    const far = -camera.position.y / P.y; x = camera.position.x + P.x * far; z = camera.position.z + P.z * far;
  }
  runner.goTo(Math.max(-SPAN_X, Math.min(SPAN_X, x)), Math.max(FAR_Z, Math.min(NEAR_Z, z)));
});
const btn = (id, fn) => { const b = document.getElementById(id); b.addEventListener('click', () => fn(b)); };
btn('near', (b) => { near = !near; b.classList.toggle('on', near); });
btn('slow', (b) => { slow = !slow; b.classList.toggle('on', slow); });
btn('speed', (b) => { speedAt = (speedAt + 1) % SPEEDS.length; runner.speed = SPEEDS[speedAt]; b.textContent = `Speed: ${SPEEDS[speedAt].toFixed(1)}`; });
btn('next', () => { if (item.state === 'wait' || item.state === 'gap') { outfit = (outfit + 1) % OUTFITS.length; dress(); } });

// ---------------------------------------------------------------- every frame
const ease = (u) => u * u * (3 - 2 * u);
function hand() {                                   // the higher of his hands, in the world
  t.group.updateMatrixWorld(true);
  P.setFromMatrixPosition(t.bones.handR.matrixWorld); Q.setFromMatrixPosition(t.bones.handL.matrixWorld);
  return P.y >= Q.y ? P : Q;
}
let clock = 0, last = performance.now();
function step(dt) {
  clock += dt; item.clock += dt;
  runner.update(dt); mover.update(dt);
  hisShadow.position.x = runner.x; hisShadow.position.z = runner.z;
  if (item.state === 'wait' && Math.hypot(item.x - runner.x, item.z - runner.z) < REACH) {
    // he has it: he stops, and then takes one step towards the camera, so that he holds it up facing whoever is looking
    runner.stop(); mover.play('show'); item.state = 'rise'; item.clock = 0; item.turned = false;
  } else if (item.state === 'rise' && !runner.moving && !item.turned) {
    item.turned = true;
    if (Math.abs(Math.atan2(Math.sin(runner.facing), Math.cos(runner.facing))) > 0.5) runner.goTo(runner.x, runner.z + TURN);   // (not if he faces the camera already)
  } else if (item.state === 'rise' && item.clock >= RISE && item.turned && !runner.moving) { item.state = 'held'; item.clock = 0; }
  else if (item.state === 'held' && item.clock >= HELD) { mover.release(); item.state = 'stow'; item.clock = 0; item.from = null; }
  else if (item.state === 'stow' && item.clock >= STOW) { got.push(ICONS[iconAt]); if (got.length > 12) got.shift(); item.state = 'gap'; item.clock = 0; }
  else if (item.state === 'gap' && item.clock >= GAP) nextItem();
}
function draw() {
  aim();
  const im = picture(ICONS[iconAt]), w = im.width || 25;
  itemShadow.visible = item.state === 'wait';
  let icon = null;                                  // [left, top, size] in real pixels
  if (item.state === 'wait') {
    const lift = Math.sin((clock / PERIOD) * Math.PI * 2);
    itemShadow.position.x = item.x; itemShadow.position.z = item.z; itemShadow.scale.setScalar(1 - 0.1 * lift); itemShadow.material.opacity = 0.22 - 0.05 * lift;
    const a = seen(item.x, FLOAT, item.z), left = Math.round(a.x - w), top = Math.round(a.y - w);     // its resting spot, in whole game pixels
    const b = seen(item.x, FLOAT + BOB, item.z), rise = (a.y - b.y) * lift;
    icon = [left * real, top * real - Math.round(rise * real), w * 2 * real];
    item.rest = [icon[0], icon[1]];
  } else if (item.state === 'rise' || item.state === 'held') {
    const h = hand(), a = seen(h.x, h.y, h.z);
    const to = [Math.round((a.x - w) * real), Math.round((a.y - OVER_HAND - w * 2) * real)];        // over his hand, in real pixels
    if (item.state === 'rise') { const u = ease(Math.min(1, item.clock / RISE)), f = item.rest || to; icon = [Math.round(f[0] + (to[0] - f[0]) * u), Math.round(f[1] + (to[1] - f[1]) * u), w * 2 * real]; }
    else icon = [to[0], to[1], w * 2 * real];
    item.last = [icon[0], icon[1]];
  } else if (item.state === 'stow') {
    const u = ease(Math.min(1, item.clock / STOW)), k = u < 0.5 ? 2 : 1;                          // 2x, then 1x: never a size in between
    t.group.updateMatrixWorld(true); P.setFromMatrixPosition(t.bones.chest.matrixWorld);
    const a = seen(P.x, P.y, P.z), f = item.last, mid = [f[0] + w * real, f[1] + w * real];         // the middle of the icon goes from where it was to his chest
    const cx = mid[0] + (a.x * real - mid[0]) * u, cy = mid[1] + (a.y * real - mid[1]) * u;
    icon = [Math.round(cx - w * k * real / 2), Math.round(cy - w * k * real / 2), w * k * real];
  }
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, over.width, over.height); ctx.imageSmoothingEnabled = false;
  if (icon && im.complete && im.naturalWidth) ctx.drawImage(im, icon[0], icon[1], icon[2], icon[2]);
  got.forEach((name, i) => { const g = picture(name); if (g.complete && g.naturalWidth) ctx.drawImage(g, (4 + i * (g.width + 2)) * real, 4 * real, g.width * real, g.width * real); });   // what he has, at 1x
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  step(slow ? dt / 4 : dt); draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// for trying it without a person: go to the item, and step by hand
window.__item = { item, got, get runner() { return runner; }, get mover() { return mover; }, step, draw, goToItem: () => runner.goTo(item.x, item.z), get size() { return [gw, gh, real, set]; } };
