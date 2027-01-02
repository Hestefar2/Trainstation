// The page for the lobby things: each kind in its two variations beside a traveller, and two places to walk in.
// The whole page is one small picture 393 game pixels wide, as on an iPhone 15. Hard edges, nothing stretched.
import * as T from 'three';
import { makeTraveller, SETS, SETS_2 } from './traveller/traveller.js';
import { Runner } from './traveller/run.js';
import { makeThing } from '../lobby/lobby.js';
import { KINDS, makeSet } from './set.js';
import { makeTree, prepare, KINDS as TREES } from '../trees/trees.js';
import { makeUI, INK } from './ui.js';
import { Ground, Walk, covered, gap, BODY } from './walk.js';
import { lobbyCamera } from './camera.js';
import { measure, flicker } from '../hitbox.js';
import IMG from './images.js';

const screen = document.getElementById('screen'), g = screen.getContext('2d'), ui = makeUI(g);
let W = 393, H = 852, k = 3, viewH = 714, show = '', yaw = 0.5, blocked = false, before = 0, pan = 0;
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true }), tex = {};
await Promise.all(Object.entries(IMG).map(async ([n, src]) => { tex[n] = prepare(await new T.TextureLoader().loadAsync(src)); }));
const camera = new T.PerspectiveCamera(30, 0.5, 0.5, 120), rims = [];

function scene(color) {
  const s = new T.Scene(); s.background = new T.Color(color); s.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
  const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); s.add(sun); return s;
}
function sheet(s, name, w, h, [x, y, z], { flat = false, fit = false } = {}) {
  const i = tex[name].image, t = tex[name].clone(); if (!fit) t.repeat.set(w * 32 / i.width, h * 32 / i.height); t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5 })); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); s.add(m); return m;
}
const stuck = (s, name, x, y, z) => sheet(s, name, tex[name].image.width / 32, tex[name].image.height / 32, [x, y + tex[name].image.height / 64, z], { fit: true });
function person(s, i, x, z, a) {
  const t = makeTraveller({ ...[...SETS, ...SETS_2][i] }), sh = new T.Mesh(new T.CircleGeometry(BODY, 12), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.014; t.group.add(sh); t.group.position.set(x, 0, z); t.group.rotation.y = a; s.add(t.group); return t;
}
function rim(parent, s) {                 // the red line round the blocked ground
  const e = 0.05, mat = new T.MeshBasicMaterial({ color: '#CF4630' }), q = new T.Group(); q.position.set(s.x, 0.022, s.z);
  const add = (geo, x, z) => { const m = new T.Mesh(geo, mat); m.name = 'rim'; m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); q.add(m); };
  if (s.r) add(new T.RingGeometry(s.r, s.r + e, 40), 0, 0); else for (const a of [-1, 1]) { add(new T.PlaneGeometry(s.w + 2 * e, e), 0, a * (s.d + e) / 2); add(new T.PlaneGeometry(e, s.d), a * (s.w + e) / 2, 0); }
  q.visible = false; parent.add(q); rims.push(q);
}

// ---------------------------------------------------------------- two of a kind, side by side
const pair = scene('#CFC1A6'), things = {}; sheet(pair, 'setts-fan', 120, 120, [0, 0, 0], { flat: true });
for (const [kind, names] of Object.entries(KINDS)) things[kind] = names.map((n) => { const t = makeThing(n, tex); pair.add(t.group); rim(t.group, t.solid); return t; });
const friend = person(pair, 2, 0, 0, 0).group, half = (s) => (s.r ? s.r : Math.hypot(s.w, s.d) / 2);

// ---------------------------------------------------------------- two places to walk in
function makePlace(color, dress, put, start, people, edge) {
  const s = scene(color), list = [], far = [], extra = dress(s) || {};
  for (const [n, x, z, a = 0, size = 1] of put) {
    const tree = TREES.includes(n), t = tree ? makeTree(n, tex) : makeThing(n, tex, size), side = Math.round(a / (Math.PI / 2)) % 2 !== 0, S = t.solid;
    t.group.position.set(x, 0, z); t.group.rotation.y = a; t.group.scale.setScalar(size); s.add(t.group); if (size < 1) { t.group.getObjectByName('shadow').visible = false; far.push(t); continue; } rim(t.group, S);
    const c = Math.cos(a), d = Math.sin(a), ox = S.x * c + S.z * d, oz = -S.x * d + S.z * c;
    list.push({ t, height: t.height, name: n, solid: S.r ? { x: x + ox, z: z + oz, r: S.r } : { x: x + ox, z: z + oz, w: side ? S.d : S.w, d: side ? S.w : S.d } });
  }
  const others = people.map((p) => person(s, ...p).group), me = person(s, 2, 0, 0, 0), runner = new Runner(me, { x: start[0], z: start[1] }); runner.speed = 2.6;
  const solids = [...list.map((l) => l.solid), ...people.map(([, x, z]) => ({ x, z, r: BODY }))], mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' }));
  mark.rotation.x = -Math.PI / 2; mark.visible = false; s.add(mark);
  return { s, list, far, extra, others, me: me.group, runner, mark, walk: new Walk(new Ground(solids, edge), runner) };
}
const { places, start, title: TITLE, items: ITEMS, look = () => ({ z: 0 }), closeup } = makeSet({ T, tex, sheet, stuck, makePlace });
const close = closeup ? closeup({ T, tex, sheet, stuck, scene }) : null;
if (!show) show = start;

function aim() {
  camera.clearViewOffset(); if (show === 'klip') { close.aim(camera, W, viewH, pan); return; }
  if (places[show]) lobbyCamera(camera, W / viewH, { ...look(W, viewH, up * up * (3 - 2 * up)), x: pan });
  else {
    const two = things[show], r = two.map((t) => half(t.solid)), total = r[0] * 2 + r[1] * 2 + 0.3, tall = Math.max(two[0].height, two[1].height), far = two[0].far && tall > 2, stacked = total > 3.2 && !far;
    for (const [n, q] of Object.entries(things)) for (const t of q) t.group.visible = n === show;
    // wide things stand one behind the other, narrow ones side by side
    if (stacked) { const [back, front] = two[0].height > two[1].height ? two : [two[1], two[0]]; back.group.position.set(0.35, 0, -1.9); front.group.position.set(0.35, 0, 1.6); friend.position.set(-Math.max(...two.map((t) => (t.solid.r || t.solid.w / 2))) - 0.1, 0, 1.9); }
    else { two[0].group.position.set(-total / 2 + r[0] + (far ? 0.1 : 0.3), 0, 0); two[1].group.position.set(total / 2 - r[1] + (far ? 0.6 : 0.3), 0, 0); if (far) friend.position.set(0.3, 0, 2.3); else friend.position.set(-total / 2 - 0.05, 0, 0.2); }
    const wide = stacked ? 3.6 : total + (far ? 1.9 : 1.3); lobbyCamera(camera, W / viewH, { y: stacked ? 0.5 : tall * 0.45, wide: Math.max(wide, (stacked ? 5.4 : tall + 2) * W / viewH) });
  }
}
let buttons = [], up = 0, lifted = false;         // lifted: the camera glides up to the horizon and stays there
function press(id) { if (id === 'train') { for (const p of Object.values(places)) p.extra.train.there = !p.extra.train.there; } else if (id === 'blocked') { blocked = !blocked; for (const q of rims) q.visible = blocked; } else if (id === 'horizon') { lifted = show !== 'platform' || !lifted; show = 'platform'; } else { show = id; lifted = false; yaw = 0.5; pan = 0; try { history.replaceState(null, '', '#' + id); } catch { /* fine without */ } } aim(); }
const onPhone = matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) <= 500;
function resize() {
  const vw = document.documentElement.clientWidth || 393, vh = document.documentElement.clientHeight || 852, dpr = devicePixelRatio || 1, rw = Math.floor(vw * dpr + 0.01), rh = Math.floor(vh * dpr + 0.01);
  if (onPhone) { k = Math.max(1, Math.floor(rw / 360)); W = Math.floor(rw / k); H = Math.floor(rh / k); } else { k = Math.max(1, Math.floor(Math.min(rw / 393, rh / 600))); W = Math.min(393, Math.floor(rw / k)); H = Math.min(852, Math.floor(rh / k)); }
  const snap = (v) => Math.round(v * dpr) / dpr; Object.assign(screen.style, { width: W * k / dpr + 'px', height: H * k / dpr + 'px', left: snap((vw - W * k / dpr) / 2) + 'px', top: snap((vh - H * k / dpr) / 2) + 'px' });
  screen.width = W; screen.height = H; viewH = H - 138; renderer.setPixelRatio(1); renderer.setSize(W, viewH, false); aim();
}
addEventListener('resize', resize);
const ray = new T.Raycaster(), floor = new T.Plane(V3(0, 1, 0), 0), spot = V3(0, 0, 0);
function V3(x, y, z) { return new T.Vector3(x, y, z); }
function tap(x, y) { const p = places[show]; if (!p) return; ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / viewH * 2), camera); if (ray.ray.intersectPlane(floor, spot)) { const q = p.walk.to(spot.x, spot.z); if (q) { p.mark.position.set(q.x, 0.02, q.z); p.mark.visible = true; } } }
let drag = null; const at = (e) => { const r = screen.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
screen.addEventListener('pointerdown', (e) => { drag = { p: at(e), last: e.clientX, moved: 0 }; try { screen.setPointerCapture(e.pointerId); } catch { /* already over */ } });
screen.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d); const o = show === 'klip' ? close : places[show]; if (!o) yaw += d * 0.011; else if (o.pan && drag.moved > 6) { const r = screen.getBoundingClientRect(); pan = Math.max(-o.pan, Math.min(o.pan, pan - d / r.width * (show === 'klip' ? 1.95 : 6.3))); aim(); } });
screen.addEventListener('pointerup', () => { if (drag && drag.moved < 6) { const [x, y] = drag.p; if (y < viewH) tap(x, y); else for (const b of buttons) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) press(b.id); } drag = null; });
screen.addEventListener('pointercancel', () => { drag = null; });
addEventListener('keydown', (e) => { const i = '123456789'.indexOf(e.key); if (i >= 0) press(ITEMS.flat()[i][1]); if (e.key === 'ArrowLeft') yaw -= 0.15; if (e.key === 'ArrowRight') yaw += 0.15; });
addEventListener('hashchange', () => { const n = location.hash.slice(1); if (things[n] || places[n] || (close && n === 'klip')) { show = n; aim(); } });
{ const n = location.hash.slice(1); if (things[n] || places[n] || (close && n === 'klip')) show = n; }

function step(p, dt) {
  p.extra.tick?.(dt);
  p.walk.update(dt); if (!p.walk.goal) p.mark.visible = false;
  for (const l of p.list) l.t.thin([p.me, ...p.others].some((o) => covered(l.solid, l.height, o.position, camera.position)));
}
function frame(now = 0) {
  const dt = Math.min(0.1, (now - before) / 1000), p = places[show]; before = now; const clock = new Date();
  for (const t of p ? [...p.list.map((l) => l.t), ...p.far] : things[show] || []) { t.tick?.(now / 1000); t.setTime?.(clock.getHours(), clock.getMinutes()); if (!p) t.group.rotation.y = yaw; }
  if (p) step(p, dt);
  if (up !== +lifted) { up = Math.max(0, Math.min(1, up + (lifted ? dt : -dt) / 1.6)); aim(); }
  if (show === 'klip') close.tick(dt);
  renderer.render(show === 'klip' ? close.s : p ? p.s : pair, camera);
  g.imageSmoothingEnabled = false; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.drawImage(renderer.domElement, 0, 0);
  const bar = 28 + ui.FONTS.medium.height; g.fillStyle = '#FFF6DC'; g.fillRect(0, 0, W, bar); g.fillStyle = INK; g.fillRect(0, bar, W, 2);
  ui.text(lifted ? 'Horizon' : TITLE[show], 10, 7, INK, 'medium'); ui.text(show === 'klip' ? 'A close-up at the platform. Swipe to move along it.' : lifted ? 'The camera is lifted, for events. Swipe to look along it.' : p ? p.pan ? 'Tap the ground to walk. Swipe to look along the track.' : 'Tap the ground: he goes round the shadows.' : (things[show][0].far ? 'Seen from far away in the game. Drag to turn.' : 'Nobody can stand in the shadow. Drag to turn.'), 10, 17 + ui.FONTS.medium.cap, '#6B4A2F', 'small');
  buttons = []; ITEMS.forEach((row, r) => row.forEach(([label, id], i) => { const w = Math.floor((W - 8 - 4 * row.length) / row.length), x = 6 + i * (w + 4), y = viewH + 7 + r * 42; ui.button(label, x, y, w, 38, id === 'blocked' ? blocked : id === 'train' ? places[show]?.extra.train.there : id === 'horizon' ? lifted : show === id && !lifted); buttons.push({ x, y, w, h: 38, id }); }));
  requestAnimationFrame(frame);
}
resize(); requestAnimationFrame(frame);

// ---------------------------------------------------------------- for lobby/check.mjs
function check() {
  const c = (v) => (v * 100).toFixed(0).padStart(3), row = (t, foot) => { const q = measure(t.group, t.solid, foot); return `${t.triangles || ''} triangles, hitbox to model: least ${c(q.least)}, mean ${c(q.mean)}, most ${c(q.most)} cm, widest part past it ${(q.past * 100).toFixed(1)} cm${t.far ? '  (far)' : q.past > 0.001 || q.least < (foot ? -1 : 0.045) || q.most > (foot ? 0.4 : 0.13) ? '  <<<' : ''}`; };
  const bad = [...Object.values(things).flat(), ...TREES.map((n) => ({ ...makeTree(n, tex), name: n }))].flatMap((t) => flicker(t.group).map((f) => `${t.name} FLICKERS: ${f.join(', ')}`));
  return [...bad, ...Object.values(things).flat().map((t) => t.name.padEnd(16) + row(t)), ...TREES.map((n) => n.padEnd(16) + row(makeTree(n, tex), 99))].join('\n');
}
function tryWalk(name, x, z) {
  const p = places[name]; show = name; aim(); const q = p.walk.to(x, z); if (!q) return 'NO WAY'; let low = 9, secs = 0;
  while (p.walk.goal && secs < 20) { secs += 0.033; step(p, 0.033); for (const s of p.walk.g.solids) low = Math.min(low, gap(p.runner, s)); }
  return `${p.walk.goal ? 'NOT THERE' : 'there'} in ${secs.toFixed(1)} s, nearest to a shadow ${low.toFixed(2)} m`;
}
window.__view = { press, check, tryWalk, yaw: (v) => { yaw = v; }, pan: (v) => { pan = v; aim(); }, places, close };
