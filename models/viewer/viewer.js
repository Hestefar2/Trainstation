// A page for the trees: each one alone to turn round, and all three in a place with travellers and a house.
// The whole page is one small picture 393 game pixels wide, as on an iPhone 15. Hard edges, nothing stretched.
import * as T from 'three';
import { makeTraveller, SETS, SETS_2 } from './traveller/traveller.js';
import { Runner } from './traveller/run.js';
import { FONT_DATA } from './traveller/fonts.js';
import { makeTree, hides, prepare, TEXTURES, KINDS } from '../trees/trees.js';
import IMG from './images.js';

const screen = document.getElementById('screen'), g = screen.getContext('2d');
let W = 393, H = 852, k = 3, viewH = 760;
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true });
const tex = {};
await Promise.all(Object.entries(IMG).map(async ([n, src]) => { tex[n] = prepare(await new T.TextureLoader().loadAsync(src)); }));

// ---------------------------------------------------------------- the places
const INK = '#3a2418', basic = (map, o = {}) => new T.MeshBasicMaterial({ map, ...o });
function tiled(name, rx, ry) { const t = tex[name].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; }
function light(s) {
  s.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
  const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); s.add(sun);
}
function ground(s, name, w, d, x, z, y = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), basic(tiled(name, w / 4, d / 4))); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); s.add(m); return m;
}
function person(s, i, x, z, yaw) {
  const t = makeTraveller({ ...[...SETS, ...SETS_2][i] }), sh = new T.Mesh(new T.CircleGeometry(0.24, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.014; sh.scale.set(1, 0.75, 1); t.group.add(sh);
  t.group.position.set(x, 0, z); t.group.rotation.y = yaw; s.add(t.group); return t.group;
}
// one tree alone, with a traveller beside it
const alone = new T.Scene(); alone.background = new T.Color('#B6DC80'); light(alone);
const lawn = ground(alone, 'grass', 160, 160, 0, 0);
const turning = new T.Group(); alone.add(turning);
const trees = Object.fromEntries(KINDS.map((n) => [n, makeTree(n, tex)]));
for (const n of KINDS) turning.add(trees[n].group);
const friend = person(turning, 2, 0, 0, 0);

// all three, seen exactly as the travellers are seen outside in the game
const place = new T.Scene(); place.background = new T.Color('#98CA66'); light(place);
ground(place, 'grass', 48, 48, 0, 0); ground(place, 'gravel-path', 2, 40, 0.1, 12, 0.006);
// what nobody can stand on: one circle a tree, straight from the model
const standing = [], SOLID = [], BODY = 0.2, rims = new T.Group(); rims.visible = false; place.add(rims);
for (const [n, x, z, yaw] of [['linden', 1.95, -2.4, 0.3], ['birch', -2.1, -2.9, 0.2], ['fir', -1.95, 0.2, 0.6], ['swept-birch', 2.0, 0.9, 2.9], ['young-fir', 2.15, 3.6, 0.4], ['bent-linden', -1.9, 3.3, 0.2]]) {
  const t = makeTree(n, tex); t.group.position.set(x, 0, z); t.group.rotation.y = yaw; place.add(t.group); standing.push(t); SOLID.push({ n, x, z, r: t.solid.r });
  const rim = new T.Mesh(new T.RingGeometry(t.solid.r, t.solid.r + 0.06, 40), new T.MeshBasicMaterial({ color: '#CF4630' })); rim.rotation.x = -Math.PI / 2; rim.position.set(x, 0.02, z); rims.add(rim);
}
{ // a plain box as a house, only to show the scale
  const wall = (name, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), basic(name.repeat ? name : name, { alphaTest: 0.5 })); m.position.set(x, y, z); place.add(m); return m; };
  wall(tiled('plaster-cream', 2.5, 1.5), 5, 3, 0.3, 1.5, -6); wall(tiled('stone-base', 1.25, 0.4), 5, 0.4, 0.3, 0.2, -5.98);
  wall(tex['door-brown'], 44 / 32, 78 / 32, 0.1, 39 / 32, -5.96); wall(tex['window-shutters'], 60 / 32, 54 / 32, 1.85, 1.7, -5.96); wall(tex['window-shutters'], 60 / 32, 54 / 32, -1.5, 1.7, -5.96);
  const roof = wall(tiled('roof-tiles', 2.8, 2), 5.6, 3, 0.3, 3.75, -6.75); roof.rotation.x = -0.95;
}
const other = person(place, 0, 0.5, -3.6, 0.2);
// tap the ground and the traveller goes there, round the trees and never onto a bed
const walker = makeTraveller({ ...SETS[2] }); place.add(walker.group);
{ const sh = new T.Mesh(new T.CircleGeometry(0.24, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.014; sh.scale.set(1, 0.75, 1); walker.group.add(sh); }
const runner = new Runner(walker, { x: 0.1, z: 1.9 }); runner.speed = 2.6; let goal = null;
const mark = new T.Mesh(new T.RingGeometry(0.1, 0.17, 10), new T.MeshBasicMaterial({ color: '#FFF6DC' })); mark.rotation.x = -Math.PI / 2; mark.visible = false; place.add(mark);
const keepOut = (p) => {                // the nearest place where there is room to stand
  p.x = Math.max(-2.9, Math.min(2.9, p.x)); p.z = Math.max(-5.6, Math.min(6, p.z));
  for (let i = 0; i < 6; i++) for (const c of SOLID) { if (Math.hypot(p.x - c.x, p.z - c.z) < 0.05) p.x = c.x - Math.sign(c.x) * 0.05; const d = Math.hypot(p.x - c.x, p.z - c.z), m = c.r + BODY; if (d < m) { p.x = c.x + (p.x - c.x) / d * m; p.z = c.z + (p.z - c.z) / d * m; } }
  return p;
};
// the way there: points round every bed, and the shortest line along them that touches no bed
const clear = (a, b) => SOLID.every((c) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.z - a.z) * dz) / l)); return Math.hypot(a.x + dx * t - c.x, a.z + dz * t - c.z) >= c.r + BODY - 0.015; });
const inside = (p) => Math.abs(p.x) <= 3.4 && p.z >= -5.6 && p.z <= 6.4;
const POSTS = SOLID.flatMap((c) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, r = (c.r + BODY + 0.01) / Math.cos(Math.PI / 14); return { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r }; })).filter((p) => inside(p) && clear(p, p));
let path = [];
function findPath(from, to) {
  if (clear(from, to)) return [to];
  const pts = [from, ...POSTS, to], cost = pts.map(() => 1e9), back = [], done = new Set(); cost[0] = 0;
  for (;;) {
    let i = -1; pts.forEach((_, j) => { if (!done.has(j) && cost[j] < 1e9 && (i < 0 || cost[j] < cost[i])) i = j; });
    if (i < 0) return [];
    if (i === pts.length - 1) { const out = []; for (let j = i; j > 0; j = back[j]) out.unshift(pts[j]); return out; }
    done.add(i); pts.forEach((q, j) => { const d = cost[i] + Math.hypot(q.x - pts[i].x, q.z - pts[i].z); if (d < cost[j] && clear(pts[i], q)) { cost[j] = d; back[j] = i; } });
  }
}
function setGoal(x, z) {
  goal = keepOut({ x, z }); path = findPath({ x: runner.x, z: runner.z }, goal);
  if (!path.length) goal = null; else { mark.position.set(goal.x, 0.02, goal.z); mark.visible = true; }
}
function steer() {                       // to the furthest point of the way that he can go straight to
  if (!goal) return;
  const at = { x: runner.x, z: runner.z };
  if (Math.hypot(goal.x - at.x, goal.z - at.z) < 0.08) { goal = null; mark.visible = false; return; }
  let i = path.length - 1; while (i > 0 && !clear(at, path[i])) i--;
  if (i === 0 && path.length > 1 && Math.hypot(path[0].x - at.x, path[0].z - at.z) < 0.25) i = 1;
  path.splice(0, i); runner.goTo(path[0].x, path[0].z);
}
const ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), spot = new T.Vector3();
function walkTo(x, y) {
  ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / viewH * 2), camera);
  if (ray.ray.intersectPlane(floor, spot)) setGoal(spot.x, spot.z);
}
let before = 0;
function walk(now) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now; steer(); runner.update(dt);
  for (const t of standing) t.thin(hides(t, walker.group.position, camera) || hides(t, other.position, camera));   // a tree with someone behind it turns into a net
  for (const c of SOLID) { const d = Math.hypot(runner.x - c.x, runner.z - c.z), m = c.r + BODY; if (d < m - 0.001) { const q = m / d; runner.x = c.x + (runner.x - c.x) * q; runner.z = c.z + (runner.z - c.z) * q; } }
}

const camera = new T.PerspectiveCamera(30, 0.5, 0.5, 120);
let show = location.hash.slice(1) || 'all', yaw = 0.4, blocked = false, swing = 0;
const VIEWS = [...KINDS, 'place', 'all']; if (!VIEWS.includes(show)) show = 'all';
const own = KINDS.map((n) => { const r = trees[n].solid.r, q = new T.Mesh(new T.RingGeometry(r, r + 0.06, 40), new T.MeshBasicMaterial({ color: '#CF4630' })); q.rotation.x = -Math.PI / 2; q.position.y = 0.02; q.visible = false; trees[n].group.add(q); return q; });
function aim() {
  camera.aspect = W / viewH;
  if (show === 'place') {                // the view of the traveller test with sixty
    camera.fov = (2 * Math.atan(Math.tan((22 * Math.PI) / 180) * viewH / H) * 180) / Math.PI; const d = 3.1 / (Math.tan((22 * Math.PI) / 180) * (W / H));
    const a = swing; camera.position.set(Math.sin(a) * d * 0.85, d * 0.55, Math.cos(a) * d * 0.85); camera.lookAt(0, -0.6, 0);
  } else if (show === 'all') {           // two of each, side by side
    camera.fov = 30; const tan = Math.tan((15 * Math.PI) / 180), d = 6.6 / camera.aspect / (2 * tan);
    camera.position.set(0, 0.6 + d * 0.55, d * 0.84); camera.lookAt(0, 0.6, 0);
    KINDS.forEach((n, i) => { trees[n].group.visible = true; trees[n].group.position.set(i % 2 ? 1.5 : -1.5, 0, -4.1 + (i >> 1) * 4.0); });
    friend.position.set(0, 0, 4.6);
  } else {
    for (const n of KINDS) trees[n].group.position.set(0, 0, 0);
    camera.fov = 30; const t = trees[show], tan = Math.tan((15 * Math.PI) / 180), span = Math.max((t.width + 1.9) / camera.aspect, t.height + 2.4), d = span / (2 * tan);
    camera.position.set(0, t.height * 0.47 + d * 0.42, d * 0.91); camera.lookAt(0, t.height * 0.47, 0);
    for (const n of KINDS) trees[n].group.visible = n === show;
    friend.position.set(-t.width / 2 - 0.24, 0, 0.3);
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

// ---------------------------------------------------------------- the game font and plain buttons
const FONTS = {};
for (const [key, f] of Object.entries(FONT_DATA)) {
  const keys = Object.keys(f.glyphs), strip = document.createElement('canvas');
  strip.width = keys.reduce((n, ch) => n + f.glyphs[ch][3] + 1, 1); strip.height = Math.max(1, ...keys.map((ch) => f.glyphs[ch][4]));
  const c = strip.getContext('2d'); c.fillStyle = '#fff'; const map = {}; let x = 0;
  for (const ch of keys) {
    const [adv, gx, gy, w, h, rows] = f.glyphs[ch];
    if (h) rows.split(',').forEach((r, ri) => [...r].forEach((d, col) => { if (+d) { c.globalAlpha = +d / 3; c.fillRect(x + col, ri, 1, 1); } }));
    map[ch] = { adv, gx, gy, w, h, sx: x }; x += w + 1;
  }
  FONTS[key] = { cap: f.cap, height: f.height, map, strip, tints: {} };
}
function text(str, x, y, color, size) {
  const f = FONTS[size];
  if (!f.tints[color]) { const c = document.createElement('canvas'); c.width = f.strip.width; c.height = f.strip.height; const q = c.getContext('2d'); q.drawImage(f.strip, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); f.tints[color] = c; }
  for (const ch of String(str)) { const m = f.map[ch] || f.map['?']; if (m.w && m.h) g.drawImage(f.tints[color], m.sx, 0, m.w, m.h, x + m.gx, y + m.gy, m.w, m.h); x += m.adv; }
}
const wide = (str, size) => [...String(str)].reduce((n, ch) => n + (FONTS[size].map[ch] || FONTS[size].map['?']).adv, 0);
let buttons = [];
const ITEMS = [[['Fir', 'fir'], ['Young fir', 'young-fir'], ['Linden', 'linden']], [['Bent linden', 'bent-linden'], ['Birch', 'birch'], ['Swept birch', 'swept-birch']], [['All six', 'all'], ['Walk', 'place'], ['Show blocked', 'black']]];
function bar() {
  buttons = []; const h = 38;
  ITEMS.forEach((row, r) => row.forEach(([label, id], i) => {
    const full = W - 12 - 4 * (row.length - 1), w = i < row.length - 1 ? Math.floor(full / row.length) : full - Math.floor(full / row.length) * (row.length - 1);
    const x = 6 + i * (Math.floor(full / row.length) + 4), y = viewH + 7 + r * (h + 4);
    const on = id === 'black' ? blocked : show === id;
    g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = on ? '#CF4630' : '#D9A93A'; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
    g.fillStyle = on ? '#7E1F1E' : '#A87A22'; g.fillRect(x + 3, y + h - 5, w - 6, 3);
    text(label, x + Math.round((w - wide(label, 'small')) / 2), y + Math.round((h - 3 - FONTS.small.cap) / 2), on ? '#FFF6DC' : INK, 'small');
    buttons.push({ x, y, w, h, id });
  }));
}
function press(id) { if (id === 'black') { blocked = !blocked; rims.visible = blocked; for (const q of own) q.visible = blocked; } else { show = id; history.replaceState(null, '', '#' + id); } aim(); }

const onPhone = matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) <= 500;
function resize() {
  const vw = document.documentElement.clientWidth || 393, vh = document.documentElement.clientHeight || 852, dpr = devicePixelRatio || 1;
  const rw = Math.floor(vw * dpr + 0.01), rh = Math.floor(vh * dpr + 0.01);
  if (onPhone) { k = Math.max(1, Math.floor(rw / 360)); W = Math.floor(rw / k); H = Math.floor(rh / k); }
  else { k = Math.max(1, Math.floor(Math.min(rw / 393, rh / 600))); W = Math.min(393, Math.floor(rw / k)); H = Math.min(852, Math.floor(rh / k)); }
  const snap = (v) => Math.round(v * dpr) / dpr; Object.assign(screen.style, { width: W * k / dpr + 'px', height: H * k / dpr + 'px', left: snap((vw - W * k / dpr) / 2) + 'px', top: snap((vh - H * k / dpr) / 2) + 'px' });
  screen.width = W; screen.height = H; viewH = H - 138; renderer.setPixelRatio(1); renderer.setSize(W, viewH, false); aim();
}
addEventListener('resize', resize);
let drag = null; const at = (e) => { const r = screen.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
screen.addEventListener('pointerdown', (e) => { drag = { p: at(e), last: e.clientX, moved: 0 }; try { screen.setPointerCapture(e.pointerId); } catch { /* already over */ } });
screen.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d); if (show === 'place') { swing = Math.max(-0.5, Math.min(0.5, swing - d * 0.004)); aim(); } else yaw += d * 0.011; });
screen.addEventListener('pointerup', () => { if (drag && drag.moved < 6 && show === 'place' && drag.p[1] < viewH) walkTo(...drag.p); else if (drag && drag.moved < 6) for (const b of buttons) if (drag.p[0] >= b.x && drag.p[0] < b.x + b.w && drag.p[1] >= b.y && drag.p[1] < b.y + b.h) press(b.id); drag = null; });
screen.addEventListener('pointercancel', () => { drag = null; });
addEventListener('keydown', (e) => { const i = '123456789'.indexOf(e.key); if (i >= 0) press(ITEMS.flat()[i][1]); if (e.key === 'ArrowLeft') yaw -= 0.15; if (e.key === 'ArrowRight') yaw += 0.15; });
addEventListener('hashchange', () => { const n = location.hash.slice(1); if (VIEWS.includes(n)) { show = n; aim(); } });

function frame(now = 0) {
  if (show === 'place') walk(now); else before = now;
  for (const n of KINDS) trees[n].group.rotation.y = yaw;
  renderer.render(show === 'place' ? place : alone, camera);
  g.imageSmoothingEnabled = false; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.drawImage(renderer.domElement, 0, 0);
  const t = trees[show], name = { fir: 'The fir', 'young-fir': 'The young fir', linden: 'The linden', 'bent-linden': 'The bent linden', birch: 'The birch', 'swept-birch': 'The swept birch', place: 'Walk', all: 'Two of each' }[show];
  g.fillStyle = '#FFF6DC'; g.fillRect(0, 0, W, 44 + FONTS.medium.height - 16); g.fillStyle = INK; g.fillRect(0, 44 + FONTS.medium.height - 16, W, 2);
  text(name, 10, 7, INK, 'medium');
  text(t ? `${(t.height / 1.65).toFixed(1)} travellers tall, ${t.triangles} triangles. Drag to turn.` : show === 'all' ? 'Nobody can stand in the shadow. Drag to turn.' : 'Tap the ground: he goes round the shadows.', 10, 11 + FONTS.medium.cap + 6, '#6B4A2F', 'small');
  g.fillStyle = INK; g.fillRect(0, viewH, W, H - viewH); bar();
  requestAnimationFrame(frame);
}
resize(); requestAnimationFrame(frame);
// for trees/check.mjs: how far leaves and wood go past the solid circle, and how much of a traveller right behind a tree is seen
function check() {
  const out = {}; show = 'place'; aim();
  for (const n of KINDS) {
    const t = makeTree(n, tex), s = new T.Scene(), w = makeTraveller({ ...SETS[2] }); light(s); s.background = new T.Color(0x000000); let past = -9;
    for (const m of t.group.children) { if (m.name === 'shadow') continue; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) past = Math.max(past, Math.hypot(a.getX(i), a.getZ(i)) - t.solid.r); }
    s.add(t.group, w.group); const gl = renderer.getContext(), px = new Uint8Array(W * viewH * 4); let least = 1;
    const seen = () => { renderer.render(s, camera); gl.readPixels(0, 0, W, viewH, gl.RGBA, gl.UNSIGNED_BYTE, px); let c = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i + 1] < 60 && px[i + 2] > 200) c++; return c; };
    w.group.traverse((o) => { if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: 0xff00ff }); });
    for (let j = 0; j < 8; j++) { t.group.rotation.y = j * Math.PI / 4; w.group.position.set(0, 0, -(t.solid.r + BODY)); t.group.visible = false; const all = seen(); t.group.visible = true; s.updateMatrixWorld(); if (!hides(t, w.group.position, camera)) least = -1; t.thin(true); least = Math.min(least, seen() / all); t.thin(false); }
    out[n] = `past the edge ${past.toFixed(3)} m, seen behind it at least ${Math.round(least * 100)} %`;
  }
  return out;
}
function tryWalk(x, z) {
  setGoal(x, z); if (!goal) return 'NO WAY'; const to = { ...goal }; let low = 9, secs = 0, now = before;
  while (goal && secs < 20) { now += 33; secs += 0.033; walk(now); for (const c of SOLID) low = Math.min(low, Math.hypot(runner.x - c.x, runner.z - c.z) - c.r); }
  return `${goal ? 'NOT THERE' : 'there'} after ${secs.toFixed(1)} s, never closer to a shadow than ${low.toFixed(2)} m, ${Math.hypot(runner.x - to.x, runner.z - to.z).toFixed(2)} m off`;
}
window.__view = { check, tryWalk, press, place, runner, SOLID, walkTo, camera, keepOut, go: setGoal, busy: () => !!goal, yaw: (v) => { yaw = v; }, trees };
