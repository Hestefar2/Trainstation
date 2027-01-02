// A page for looking at the Ticket Inspector from every side, beside a traveller, and for holding him against
// his Form: his ten moods, his plain black shape, and how big he is in a full station.
// Like the game, the whole page is ONE small picture, about 360 pixels across. Every game pixel is an exact block
// of k x k real screen pixels, so nothing is stretched, smoothed or filtered. Hard edges.
import * as T from '../traveller/vendor/three.module.js';
import { makeTraveller, SETS } from '../traveller/traveller.js';
import { FONT_DATA } from '../traveller/fonts.js';
import { makeInspector, MOODS } from './inspector.js';
import { FORM, HEIGHT } from './form.js';

let W = 360, H = 780, k = 3, viewH = 400;
const screen = document.getElementById('screen');
const g = screen.getContext('2d');

// ---------------------------------------------------------------- the 3D picture (never shown directly)
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true });
const scene = new T.Scene();
const PAPER_SKY = new T.Color(0xd9c7a3);
scene.background = PAPER_SKY;
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 1, 120);

// floor: station tiles, drawn pixel by pixel
const tile = document.createElement('canvas'); tile.width = tile.height = 32;
const tg = tile.getContext('2d');
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  const light = ((x >> 4) + (y >> 4)) % 2 === 0, n = rnd() * 12 - 6;
  tg.fillStyle = `rgb(${(light ? [203, 186, 152] : [178, 153, 121]).map((v) => (v + n) | 0)})`; tg.fillRect(x, y, 1, 1);
}
const tiles = new T.CanvasTexture(tile);
tiles.colorSpace = T.SRGBColorSpace; tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false;
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(100, 100);
const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ map: tiles }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// the inspector, and a traveller to hold him against: the one with the fedora and the moustache
const inspector = makeInspector();
const traveller = makeTraveller({ ...SETS[2] });
const shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
const shadows = [];
for (const [o, r] of [[inspector.group, 0.38], [traveller.group, 0.24]]) {
  const s = new T.Mesh(new T.CircleGeometry(r, 8), shadowMat);
  s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
  o.add(s); scene.add(o); shadows.push(s);
}
// the plain black shape: everything of them in one flat black
const BLACK = new T.MeshBasicMaterial({ color: 0x101010, side: T.DoubleSide });
const own = new Map(), cuts = new Map();
function setBlack(on) {
  for (const root of [inspector.group, traveller.group]) root.traverse((o) => {
    if (!o.isMesh || shadows.includes(o)) return;
    if (o.material.transparent) { o.visible = !on; return; }   // a shadow is not part of the shape
    if (o.material.alphaTest) { if (!own.has(o)) { own.set(o, o.material); const b = o.material.clone(); b.color.set(0x000000); b.emissive.set(0x101010); cuts.set(o, b); } o.material = on ? cuts.get(o) : own.get(o); return; }   // a sheet with holes keeps its holes
    if (!own.has(o)) own.set(o, o.material);
    o.material = on ? BLACK : own.get(o);
  });
  for (const s of shadows) s.visible = !on;
  floor.visible = !on;
  scene.background = on ? new T.Color(0xf3e6c4) : PAPER_SKY;
}

let yaw = -0.5, black = false, beside = true, view = 'near', above = true;   // above: seen from above, as the game sees him
const ABOVE = 34.6;   // degrees: the lobby camera, rulebooks/LOBBY.md section 3b
const rise = () => (above ? Math.tan((ABOVE * Math.PI) / 180) : 0.1);   // view: 'near', 'far' (as small as in a full station), 'head'
function place() {
  traveller.group.visible = beside && view !== 'head';
  inspector.group.position.x = traveller.group.visible ? -0.45 : 0;
  traveller.group.position.x = 1.0;
}

// ---------------------------------------------------------------- the game font: three fixed sizes
const FONTS = {};
for (const [key, f] of Object.entries(FONT_DATA)) {
  const keys = Object.keys(f.glyphs);
  const strip = document.createElement('canvas');      // every letter side by side, white on clear
  strip.width = keys.reduce((n, ch) => n + f.glyphs[ch][3] + 1, 1); strip.height = Math.max(1, ...keys.map((ch) => f.glyphs[ch][4]));
  const c = strip.getContext('2d'); c.fillStyle = '#fff';
  const map = {}; let x = 0;
  for (const ch of keys) {
    const [adv, gx, gy, w, h, rows] = f.glyphs[ch];
    if (h) rows.split(',').forEach((r, ri) => [...r].forEach((d, col) => { if (+d) { c.globalAlpha = +d / 3; c.fillRect(x + col, ri, 1, 1); } }));
    map[ch] = { adv, gx, gy, w, h, sx: x };
    x += w + 1;
  }
  FONTS[key] = { cap: f.cap, height: f.height, map, strip, tints: {} };
}
function tinted(font, color) {                          // the strip stamped in one colour, made once per colour
  if (!font.tints[color]) {
    const c = document.createElement('canvas'); c.width = font.strip.width; c.height = font.strip.height;
    const cg = c.getContext('2d');
    cg.drawImage(font.strip, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = color; cg.fillRect(0, 0, c.width, c.height);
    font.tints[color] = c;
  }
  return font.tints[color];
}
// y is the top of a capital letter. size is 'small', 'medium' or 'large'.
function text(str, x, y, color, size) {
  const font = FONTS[size], src = tinted(font, color);
  for (const ch of String(str)) {
    const m = font.map[ch] || font.map['?'];
    if (m.w && m.h) g.drawImage(src, m.sx, 0, m.w, m.h, x + m.gx, y + m.gy, m.w, m.h);
    x += m.adv;
  }
}
function outlined(str, x, y, color, edge, size) {       // light letters with a dark line round them
  for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2], [1, 2]]) text(str, x + dx, y + dy, edge, size);
  text(str, x, y, color, size);
}
const textWidth = (str, size) => [...String(str)].reduce((n, ch) => n + (FONTS[size].map[ch] || FONTS[size].map['?']).adv, 0);

// ---------------------------------------------------------------- stand-in buttons, drawn from flat blocks
const INK = '#3a2418', PAPER_DARK = '#cdb787', BRASS = '#d9a441', RED = '#b8432f', SOFT = '#7a6450';
let buttons = [];
function button(label, x, y, w, h, on, action, size = 'medium') {
  const idle = on === null;
  g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = on ? RED : idle ? PAPER_DARK : BRASS; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
  g.fillStyle = on ? '#8a2c1e' : idle ? '#a8946a' : '#a87627'; g.fillRect(x + 3, y + h - 5, w - 6, 3);
  text(label, x + Math.round((w - textWidth(label, size)) / 2), y + Math.round((h - 3 - FONTS[size].cap) / 2), on ? '#fff6e0' : idle ? SOFT : INK, size);
  buttons.push({ x, y, w, h, action, label });
}
function buttonRow(y, h, items, size = 'medium', gap = 4) {   // buttons of equal width across the page
  const w = Math.floor((W - 8 - gap * (items.length - 1)) / items.length);
  items.forEach(([label, on, action], i) => button(label, 4 + i * (w + gap), y, i === items.length - 1 ? W - 8 - i * (w + gap) : w, h, on, action, size));
}
const LINE = FONTS.small.height + 1, BTN = FONTS.medium.cap + 14;

const onPhone = window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) <= 500;
function resize() {
  // The picture is never squeezed or stretched: every game pixel is an exact block of k x k real pixels.
  const vw = document.documentElement.clientWidth || window.innerWidth || 390, vh = document.documentElement.clientHeight || window.innerHeight || 844;
  const dpr = window.devicePixelRatio || 1;
  const rw = Math.floor(vw * dpr + 0.01), rh = Math.floor(vh * dpr + 0.01);   // the window in real screen pixels
  if (onPhone) {
    k = Math.max(1, Math.round(rw / 360));
    W = Math.floor(rw / k); H = Math.floor(rh / k);
  } else {
    // On a computer the page shows the picture of the phone it is made for, 360 game pixels wide.
    k = Math.max(1, Math.floor(Math.min(rw / 360, rh / 780)));
    W = Math.min(360, Math.floor(rw / k)); H = Math.min(780, Math.floor(rh / k));
  }
  const cw = (W * k) / dpr, ch = (H * k) / dpr;
  const snap = (v) => Math.round(v * dpr) / dpr;
  screen.style.width = cw + 'px'; screen.style.height = ch + 'px';
  screen.style.left = snap((vw - cw) / 2) + 'px'; screen.style.top = snap((vh - ch) / 2) + 'px';
  screen.width = W; screen.height = H;
  viewH = H - (4 * (BTN + 4) + 6);
  renderer.setSize(W, viewH, false);
  camera.aspect = W / viewH;
  camera.fov = 30; camera.updateProjectionMatrix();
  place();
  const tan = Math.tan((15 * Math.PI) / 180), top = 1 - (4 * LINE + FONTS.medium.height + 16) / viewH;   // the share of the height under the text
  if (view === 'head') {                 // his head and shoulders
    const span = Math.max(1.45 / camera.aspect, 1.25 / top), dist = span / (2 * tan), look = 1.98 + span * (1 - top) / 2;
    camera.position.set(0, look + dist * (above ? rise() : 0.08), dist); camera.lookAt(0, look, 0);
    return;
  }
  if (above && view === 'far') {        // the lobby camera itself (rulebooks/LOBBY.md, section 3b): 6.3 metres of ground across the middle of the screen
    camera.fov = 44; camera.updateProjectionMatrix();
    const d = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
    camera.position.set(0, d * 0.55, d * 0.85); camera.lookAt(0, -0.6, 0);
    return;
  }
  // near: they fill the view, below the text. far: as small as a traveller is in a full station.
  const across = traveller.group.visible ? 2.75 : 1.75;
  const span = Math.max(across / camera.aspect, (HEIGHT + 0.25) / top) * (view === 'far' ? 2.6 : 1);   // metres seen from top to bottom
  const dist = span / (2 * tan), look = HEIGHT / 2 + (view === 'far' ? 0 : span * (1 - top) / 2 - 0.1);   // the middle of him in the middle of the room under the text
  camera.position.set(0, look + dist * rise(), dist);
  camera.lookAt(0, look, 0);
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(document.documentElement);

// ---------------------------------------------------------------- touch: drag turns them, a tap presses a drawn button
let drag = null;
const toScreen = (e) => { const r = screen.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
screen.addEventListener('pointerdown', (e) => {
  const [x, y] = toScreen(e); drag = { x, y, moved: 0, last: e.clientX };
  try { screen.setPointerCapture(e.pointerId); } catch (err) { /* (a touch that is already over) */ }
});
screen.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d);
  if (drag.y < viewH) yaw += d * 0.012;
});
screen.addEventListener('pointerup', () => {
  if (drag && drag.moved < 6) for (const b of buttons) if (drag.x >= b.x && drag.x < b.x + b.w && drag.y >= b.y && drag.y < b.y + b.h) { b.action(); break; }
  drag = null;
});
screen.addEventListener('pointercancel', () => { drag = null; });

// ---------------------------------------------------------------- one frame
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.02;
const P3 = new T.Vector3();
const drawnY = (y) => { P3.set(inspector.group.position.x, y, 0).project(camera); return (1 - P3.y) * 0.5 * viewH; };
function frame() {
  inspector.group.rotation.y = yaw; traveller.group.rotation.y = yaw;
  renderer.render(scene, camera);
  g.imageSmoothingEnabled = false;
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  g.drawImage(renderer.domElement, 0, 0);
  buttons = [];

  outlined('The ticket inspector', 7, 8, '#ffffff', INK, 'medium');
  let y = 12 + FONTS.medium.height;
  text(`Form draft ${FORM.draft}. ${inspector.triangles} triangles. Drag sideways to turn him.`, 7, y, INK, 'small'); y += LINE;
  text(traveller.group.visible ? `He is ${Math.round(FORM.tall * 100)}% of the traveller beside him (${traveller.triangles} triangles).` : `He is ${Math.round(FORM.tall * 100)}% of a traveller.`, 7, y, INK, 'small'); y += LINE;
  text(`Here he is ${Math.round(drawnY(0) - drawnY(HEIGHT))} pixels tall.`, 7, y, INK, 'small'); y += LINE;
  text(onPhone ? `${W} x ${H}, each pixel is ${k} x ${k} real pixels` : 'As on a phone: 360 wide, each pixel 3 x 3 real pixels', 7, y, INK, 'small');

  g.fillStyle = INK; g.fillRect(0, viewH, W, 2);
  y = viewH + 6;
  buttonRow(y, BTN, [['Front', near(yaw, 0), () => { yaw = 0; }], ['Turned', near(yaw, -0.6), () => { yaw = -0.6; }], ['Side', near(yaw, -1.5708), () => { yaw = -1.5708; }], ['Back', near(yaw, 3.1416), () => { yaw = 3.1416; }]]);
  y += BTN + 4;
  for (const row of [MOODS.slice(0, 5), MOODS.slice(5)]) { buttonRow(y, BTN, row.map((m) => [m[0].toUpperCase() + m.slice(1), inspector.mood === m, () => inspector.setMood(m)]), 'small'); y += BTN + 4; }
  buttonRow(y, BTN, [['Black', black, () => { black = !black; setBlack(black); }], ['Traveller', beside && view !== 'head' ? true : view === 'head' ? null : false, () => { beside = !beside; resize(); }],
    ['Above', above, () => { above = !above; resize(); }], ['Far', view === 'far', () => { view = view === 'far' ? 'near' : 'far'; resize(); }], ['Head', view === 'head', () => { view = view === 'head' ? 'near' : 'head'; resize(); }]]);
  requestAnimationFrame(frame);
}
resize();
requestAnimationFrame(frame);
// for the checks
window.__viewer = { inspector, traveller, setYaw: (v) => { yaw = v; }, setView: (v) => { view = v; resize(); }, setBlack: (on) => { black = on; setBlack(on); }, setBeside: (on) => { beside = on; resize(); }, setAbove: (on) => { above = on; resize(); }, setMood: (m) => inspector.setMood(m), size: () => ({ W, H, k, viewH }),
  drawnTall: () => drawnY(0) - drawnY(HEIGHT), press: (label) => { for (const b of buttons) if (b.label === label) b.action(); } };
