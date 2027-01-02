// A page for the trees: each one alone to turn round, and all three in a place with travellers and a house.
// The whole page is one small picture 393 game pixels wide, as on an iPhone 15. Hard edges, nothing stretched.
import * as T from 'three';
import { makeTraveller, SETS, SETS_2 } from './traveller/traveller.js';
import { FONT_DATA } from './traveller/fonts.js';
import { makeTree, prepare, TEXTURES, KINDS } from '../trees/trees.js';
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
for (const [n, x, z, yaw] of [['linden', 2.0, 1.5, 0.3], ['young-fir', -1.8, 4.0, 0.6], ['birch', -2.0, -0.6, 0]]) {
  const t = makeTree(n, tex).group; t.position.set(x, 0, z); t.rotation.y = yaw; place.add(t);
}
{ // a plain box as a house, only to show the scale
  const wall = (name, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), basic(name.repeat ? name : name, { alphaTest: 0.5 })); m.position.set(x, y, z); place.add(m); return m; };
  wall(tiled('plaster-cream', 2.5, 1.5), 5, 3, 0.3, 1.5, -6); wall(tiled('stone-base', 1.25, 0.4), 5, 0.4, 0.3, 0.2, -5.98);
  wall(tex['door-brown'], 44 / 32, 78 / 32, 0.1, 39 / 32, -5.96); wall(tex['window-shutters'], 60 / 32, 54 / 32, 1.85, 1.7, -5.96); wall(tex['window-shutters'], 60 / 32, 54 / 32, -1.5, 1.7, -5.96);
  const roof = wall(tiled('roof-tiles', 2.8, 2), 5.6, 3, 0.3, 3.75, -6.75); roof.rotation.x = -0.95;
}
person(place, 2, 0.5, 3.0, -0.3); person(place, 0, -0.5, 0.7, 0.5); person(place, 1, -0.15, -1.6, 0.4); person(place, 3, 0.55, 5.0, -0.4);

const camera = new T.PerspectiveCamera(30, 0.5, 0.5, 120);
let show = location.hash.slice(1) || 'all', yaw = 0.4, black = false, swing = 0;
const VIEWS = [...KINDS, 'place', 'all']; if (!VIEWS.includes(show)) show = 'all';
const BLACK = new T.Color('#1c130e'), kept = new Map();
function setBlack(on) {
  turning.traverse((o) => { if (!o.isMesh) return; if (o.material.transparent) { o.visible = !on; return; }
    if (!kept.has(o)) { kept.set(o, o.material); } const own = kept.get(o);
    o.material = on ? new T.MeshBasicMaterial({ color: BLACK, map: own.alphaTest ? own.map : null, alphaTest: own.alphaTest, side: T.DoubleSide }) : own;
    if (on && own.alphaTest) o.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n diffuseColor.rgb = diffuse;'); }; });
  lawn.visible = !on; alone.background = new T.Color(on ? '#F0E7CD' : '#B6DC80');
}
function aim() {
  camera.aspect = W / viewH;
  if (show === 'place') {                // the view of the traveller test with sixty
    camera.fov = (2 * Math.atan(Math.tan((22 * Math.PI) / 180) * viewH / H) * 180) / Math.PI; const d = 3.1 / (Math.tan((22 * Math.PI) / 180) * (W / H));
    const a = swing; camera.position.set(Math.sin(a) * d * 0.85, d * 0.55, Math.cos(a) * d * 0.85); camera.lookAt(0, -0.6, 0);
  } else if (show === 'all') {           // the five side by side in two rows
    camera.fov = 30; const tan = Math.tan((15 * Math.PI) / 180), d = 9.6 / camera.aspect / (2 * tan);
    camera.position.set(0, 1.4 + d * 0.42, d * 0.91); camera.lookAt(0, 1.4, 0);
    for (const [n, x, z] of [['linden', -2.3, -4.2], ['bent-linden', 2.3, -4.0], ['fir', -3.0, 2.4], ['birch', 0.25, 3.0], ['young-fir', 3.1, 3.0]]) { trees[n].group.visible = true; trees[n].group.position.set(x, 0, z); }
    friend.position.set(-1.35, 0, 4.6);
  } else {
    for (const n of KINDS) trees[n].group.position.set(0, 0, 0);
    camera.fov = 30; const t = trees[show], tan = Math.tan((15 * Math.PI) / 180), span = Math.max((t.width + 1.9) / camera.aspect, t.height + 2.4), d = span / (2 * tan);
    camera.position.set(0, t.height * 0.47 + d * 0.42, d * 0.91); camera.lookAt(0, t.height * 0.47, 0);
    for (const n of KINDS) trees[n].group.visible = n === show;
    friend.position.set(-t.width / 2 - 0.1, 0, 0.9);
  }
  camera.updateProjectionMatrix();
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
const ITEMS = [[['Fir', 'fir'], ['Young fir', 'young-fir'], ['Birch', 'birch']], [['Linden', 'linden'], ['Bent linden', 'bent-linden']], [['All', 'all'], ['In a place', 'place'], ['Black', 'black']]];
function bar() {
  buttons = []; const h = 38;
  ITEMS.forEach((row, r) => row.forEach(([label, id], i) => {
    const full = W - 12 - 4 * (row.length - 1), w = i < row.length - 1 ? Math.floor(full / row.length) : full - Math.floor(full / row.length) * (row.length - 1);
    const x = 6 + i * (Math.floor(full / row.length) + 4), y = viewH + 7 + r * (h + 4);
    const on = id === 'black' ? black && show !== 'place' : show === id;
    g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = on ? '#CF4630' : '#D9A93A'; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
    g.fillStyle = on ? '#7E1F1E' : '#A87A22'; g.fillRect(x + 3, y + h - 5, w - 6, 3);
    text(label, x + Math.round((w - wide(label, 'small')) / 2), y + Math.round((h - 3 - FONTS.small.cap) / 2), on ? '#FFF6DC' : INK, 'small');
    buttons.push({ x, y, w, h, id });
  }));
}
function press(id) { if (id === 'black') { if (show === 'place') return; black = !black; setBlack(black); } else { show = id; history.replaceState(null, '', '#' + id); } aim(); }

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
screen.addEventListener('pointerup', () => { if (drag && drag.moved < 6) for (const b of buttons) if (drag.p[0] >= b.x && drag.p[0] < b.x + b.w && drag.p[1] >= b.y && drag.p[1] < b.y + b.h) press(b.id); drag = null; });
screen.addEventListener('pointercancel', () => { drag = null; });
addEventListener('keydown', (e) => { const i = '12345678'.indexOf(e.key); if (i >= 0) press(ITEMS.flat()[i][1]); if (e.key === 'ArrowLeft') yaw -= 0.15; if (e.key === 'ArrowRight') yaw += 0.15; });
addEventListener('hashchange', () => { const n = location.hash.slice(1); if (VIEWS.includes(n)) { show = n; aim(); } });

function frame() {
  for (const n of KINDS) trees[n].group.rotation.y = yaw;
  renderer.render(show === 'place' ? place : alone, camera);
  g.imageSmoothingEnabled = false; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.drawImage(renderer.domElement, 0, 0);
  const t = trees[show], name = { fir: 'The fir', 'young-fir': 'The young fir', linden: 'The linden', 'bent-linden': 'The bent linden', birch: 'The birch', place: 'In a place', all: 'All five' }[show];
  g.fillStyle = '#FFF6DC'; g.fillRect(0, 0, W, 44 + FONTS.medium.height - 16); g.fillStyle = INK; g.fillRect(0, 44 + FONTS.medium.height - 16, W, 2);
  text(name, 10, 7, INK, 'medium');
  text(t ? `${(t.height / 1.65).toFixed(1)} travellers tall, ${t.triangles} triangles. Drag to turn.` : show === 'all' ? 'Side by side with a traveller. Drag to turn.' : 'As big as in the game. Drag to look round.', 10, 11 + FONTS.medium.cap + 6, '#6B4A2F', 'small');
  g.fillStyle = INK; g.fillRect(0, viewH, W, H - viewH); bar();
  requestAnimationFrame(frame);
}
resize(); requestAnimationFrame(frame);
window.__view = { press, friend: friend.children.length, place, yaw: (v) => { yaw = v; }, trees };
