// A page for looking at the Traveller and his parts from every side.
// Like the game, the whole page is ONE small picture, about 360 pixels across: the travellers, the text and the
// buttons are all drawn into it. Every game pixel is an exact block of k x k real screen pixels, so nothing is
// stretched, smoothed or filtered. Hard edges.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, SETS_2, PARTS, SLOTS, FACES, randomOutfit, travellerMayWear } from './traveller.js';
import { FONT_DATA } from './fonts.js';

let W = 360, H = 780, k = 3, viewH = 400;
const screen = document.getElementById('screen');
const g = screen.getContext('2d');

// ---------------------------------------------------------------- the 3D picture (never shown directly)
// Two ways to draw edges. Hard: no smoothing, every edge is a plain stair-step. Soft: the graphics chip checks
// several points inside each pixel on the edge of a shape and blends them (the same "soft edges" as in the lobby test).
// Each needs its own renderer, because the choice is made when a renderer is created. The soft one is only made
// when it is first asked for.
const renderers = { hard: new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false }) };
let edges = 'soft', renderer = renderers.hard;
function setEdges(kind) {
  edges = kind;
  if (!renderers[kind]) renderers[kind] = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true });
  renderer = renderers[kind];
  renderer.setSize(W, viewH, false);
}
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 1, 80);

// floor: station tiles, drawn pixel by pixel
const tile = document.createElement('canvas'); tile.width = tile.height = 32;
const tg = tile.getContext('2d');
for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  const light = ((x >> 4) + (y >> 4)) % 2 === 0, n = Math.random() * 12 - 6;
  tg.fillStyle = `rgb(${(light ? [203, 186, 152] : [178, 153, 121]).map((v) => (v + n) | 0)})`; tg.fillRect(x, y, 1, 1);
}
const tiles = new T.CanvasTexture(tile);
tiles.colorSpace = T.SRGBColorSpace; tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false;
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(100, 100);
const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ map: tiles }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// three travellers side by side. Each one is an outfit: one part per slot.
const shadowGeo = new T.CircleGeometry(0.24, 8);
const shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
const row = new T.Group();
scene.add(row);
// what the page can show: sets 1 to 3, the same three wearing faces 4 to 6, and sets 4 to 6
const PAGES = { first: () => SETS.map((s) => ({ ...s })), faces: () => SETS.map((s, i) => ({ ...s, face: FACES[3 + i] })), second: () => SETS_2.map((s) => ({ ...s })) };
let outfits = PAGES.second(), which = 'second';
let shown = [], crowd = true;
function show() {
  row.clear();
  row.rotation.y = 0;
  if (crowd) {                      // sixty travellers with random outfits; travellers never mix female and male parts
    shown = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) {
      const t = makeTraveller(randomOutfit(true));
      const s = new T.Mesh(shadowGeo, shadowMat);
      s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
      t.group.add(s);
      t.group.position.set((c - 2.5) * 0.85 + (Math.random() - 0.5) * 0.4, 0, (r - 4.5) * 0.85 + (Math.random() - 0.5) * 0.4);
      t.group.rotation.y = (Math.random() - 0.5) * 2.4;
      row.add(t.group);
      shown.push(t);
    }
    return;
  }
  shown = outfits.map((outfit, i) => {
    const t = makeTraveller(outfit);
    const s = new T.Mesh(shadowGeo, shadowMat);
    s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
    t.group.add(s);
    t.group.position.x = (i - 1) * 0.66;
    row.add(t.group);
    return t;
  });
}

// ---------------------------------------------------------------- the game font: three fixed sizes
// Letters are copied pixel for pixel into the picture, never scaled, smoothed or filtered. The in-between shades on
// the curves are part of the font itself.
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
function wrap(str, width, size) {
  const lines = []; let line = '';
  for (const word of str.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (textWidth(next, size) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- stand-in panels and buttons, drawn from flat blocks
const INK = '#3a2418', PAPER = '#f3e6c4', PAPER_DARK = '#cdb787', BRASS = '#d9a441', RED = '#b8432f', SOFT = '#7a6450';
const GENDER = { female: '#c2527c', male: '#3f6a96', any: '#9a8a78' };
function panel(x, y, w, h, fill = PAPER) {
  g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = fill; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
  g.fillStyle = PAPER_DARK; g.fillRect(x + 4, y + h - 4, w - 8, 1);
}
let buttons = [];
function button(label, x, y, w, h, on, action) {
  g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = on ? RED : BRASS; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
  g.fillStyle = on ? '#8a2c1e' : '#a87627'; g.fillRect(x + 3, y + h - 5, w - 6, 3);
  text(label, x + Math.round((w - textWidth(label, 'medium')) / 2), y + Math.round((h - 3 - FONTS.medium.cap) / 2), on ? '#fff6e0' : INK, 'medium');
  buttons.push({ x, y, w, h, action, label });
}
function buttonRow(y, h, items) {                       // buttons of equal width across the page
  const gap = 4, w = Math.floor((W - 8 - gap * (items.length - 1)) / items.length);
  items.forEach(([label, on, action], i) => button(label, 4 + i * (w + gap), y, i === items.length - 1 ? W - 8 - i * (w + gap) : w, h, on, action));
}

// ---------------------------------------------------------------- the list of parts and their tags
// One column per traveller. Each slot gets the same room in every column (room for its longest part), so the page
// does not jump when the outfits are mixed.
const LINE = FONTS.small.height + 1, PAD = 7;
const tagsOf = (part) => [...part.tags.has, ...part.tags.colors].join(', ');
let colW = 110, slotRoom = {}, listH = 200;
function measure() {
  colW = Math.floor((W - 8 - 2 * PAD) / 3);
  const inner = colW - 6;
  listH = 2 * PAD + LINE + 3;                             // who may wear it
  for (const slot of SLOTS) {
    let names = 1, tags = 1;
    for (const part of Object.values(PARTS)) if (part.slot === slot) {
      names = Math.max(names, wrap(part.name, inner - 10, 'small').length);
      tags = Math.max(tags, wrap(tagsOf(part), inner, 'small').length);
    }
    slotRoom[slot] = { names, tags };
    listH += (names + tags) * LINE + 4;
  }
  listH += LINE + 2;                                      // the key to the colours
}
function drawList(y) {
  panel(4, y, W - 8, listH);
  const inner = colW - 6;
  outfits.forEach((o, i) => {
    const x = 4 + PAD + i * colW; let ty = y + PAD;
    const ok = travellerMayWear(o);
    text(ok ? 'Traveller or player' : 'Player only', x, ty, ok ? SOFT : RED, 'small');
    ty += LINE + 3;
    for (const slot of SLOTS) {
      const part = PARTS[o[slot]];
      g.fillStyle = GENDER[part.tags.gender]; g.fillRect(x, ty + 1, 7, 7);
      wrap(part.name, inner - 10, 'small').forEach((l, n) => text(l, x + 10, ty + n * LINE, INK, 'small'));
      ty += slotRoom[slot].names * LINE;
      wrap(tagsOf(part), inner, 'small').forEach((l, n) => text(l, x, ty + n * LINE, SOFT, 'small'));
      ty += slotRoom[slot].tags * LINE + 4;
    }
  });
  let kx = 4 + PAD; const ky = y + listH - PAD - LINE + 2;
  for (const [name, color] of Object.entries(GENDER)) {
    g.fillStyle = color; g.fillRect(kx, ky + 1, 7, 7);
    text(name, kx + 10, ky, INK, 'small');
    kx += 10 + textWidth(name, 'small') + 12;
  }
}

// ---------------------------------------------------------------- size
let far = false;
const BTN = FONTS.medium.cap + 14;
function resize() {
  // The picture is never squeezed: its pixels are always square. In a window that is not phone shaped (a computer,
  // a phone on its side) it keeps a phone's shape, with black at the sides.
  const vw = document.documentElement.clientWidth || window.innerWidth || 390, vh = document.documentElement.clientHeight || window.innerHeight || 844;
  const dpr = window.devicePixelRatio || 1;
  let ratio = vh / vw;
  if (ratio < 16 / 9) ratio = 19.5 / 9;
  if (ratio > 22 / 9) ratio = 22 / 9;
  let cw = Math.min(vw, vh / ratio), ch = cw * ratio;   // the box on the screen, in the browser's own units
  const pw = Math.floor(cw * dpr + 0.01), ph = Math.floor(ch * dpr + 0.01);   // the box in real screen pixels
  k = Math.max(1, Math.round(pw / 360));                 // whole number of real pixels per game pixel
  W = Math.floor(pw / k); H = Math.floor(ph / k);
  cw = (W * k) / dpr; ch = (H * k) / dpr;                // any leftover real pixels become a hairline of black
  const snap = (v) => Math.round(v * dpr) / dpr;         // keep the box on whole real pixels
  screen.style.width = cw + 'px'; screen.style.height = ch + 'px';
  screen.style.left = snap((vw - cw) / 2) + 'px'; screen.style.top = snap((vh - ch) / 2) + 'px';
  screen.width = W; screen.height = H;
  measure();
  // the travellers get what the list and the buttons leave. The crowd has no list and two rows of buttons.
  viewH = crowd ? H - (2 * (BTN + 4) + 6) : H - (listH + 4 * (BTN + 4) + 8);
  renderer.setSize(W, viewH, false);
  camera.aspect = W / viewH;
  if (crowd) {                           // look down on the crowd from above the near end
    camera.fov = 44; camera.updateProjectionMatrix();
    const d = 2.9 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
    camera.position.set(0, d * 0.55, d * 0.85);
    camera.lookAt(0, 0.5, -1.1);
    return;
  }
  camera.fov = 30; camera.updateProjectionMatrix();
  // near: the three fill the view, below the title. far: as small as a traveller is in a full station.
  const tan = Math.tan((15 * Math.PI) / 180);
  const span = Math.max(2.4 / camera.aspect, 1.9 / (0.93 - 50 / viewH)) * (far ? 2.6 : 1);   // metres seen from top to bottom
  const dist = span / (2 * tan), look = far ? 0.9 : 0.43 * span;
  camera.position.set(0, look + dist * 0.1, dist);
  camera.lookAt(0, look, 0);
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(document.documentElement);

// ---------------------------------------------------------------- touch: drag turns them, a tap presses a drawn button
let yaw = -0.5, drag = null;
const toScreen = (e) => { const r = screen.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
screen.addEventListener('pointerdown', (e) => { const [x, y] = toScreen(e); drag = { x, y, moved: 0, last: e.clientX }; screen.setPointerCapture(e.pointerId); });
screen.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d); if (drag.y < viewH) yaw += d * 0.012; });
screen.addEventListener('pointerup', () => {
  if (drag && drag.moved < 6) for (const b of buttons) if (drag.x >= b.x && drag.x < b.x + b.w && drag.y >= b.y && drag.y < b.y + b.h) { b.action(); break; }
  drag = null;
});
screen.addEventListener('pointercancel', () => { drag = null; });

// ---------------------------------------------------------------- one frame
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.02;
function frame() {
  if (crowd) row.rotation.y = yaw + 0.5; else for (const t of shown) t.group.rotation.y = yaw;
  renderer.render(scene, camera);
  g.imageSmoothingEnabled = false;
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  g.drawImage(renderer.domElement, 0, 0);
  buttons = [];

  outlined('The traveller and his parts', 7, 8, '#ffffff', INK, 'medium');
  const tris = shown.map((t) => t.triangles);
  text(crowd ? 'Sixty travellers. Drag sideways to turn them.' : `${Math.min(...tris)} to ${Math.max(...tris)} triangles each. Drag sideways to turn them.`, 7, 12 + FONTS.medium.height, INK, 'small');
  text(`${W} x ${H}, each pixel is ${k} x ${k} real pixels, ${edges} edges`, 7, 12 + FONTS.medium.height + LINE, INK, 'small');

  g.fillStyle = INK; g.fillRect(0, viewH, W, 2);
  let y = viewH + 6;
  if (crowd) {
    buttonRow(y, BTN, [['New crowd', false, () => { show(); }], ['Back to the three', false, () => { crowd = false; show(); resize(); }]]);
    y += BTN + 4;
  } else {
    drawList(viewH + 4);
    y = viewH + 4 + listH + 4;
    buttonRow(y, BTN, [['Front', near(yaw, 0), () => { yaw = 0; }], ['Turned', near(yaw, -0.6), () => { yaw = -0.6; }], ['Side', near(yaw, -1.5708), () => { yaw = -1.5708; }], ['Back', near(yaw, 3.1416), () => { yaw = 3.1416; }]]);
    y += BTN + 4;
    // Travellers never mix female and male parts. Players can wear anything.
    buttonRow(y, BTN, [['Mix as travellers', which === 'mix', () => { outfits = [0, 1, 2].map(() => randomOutfit(true)); which = 'mix'; show(); }],
      ['Mix as players', which === 'mixp', () => { outfits = [0, 1, 2].map(() => randomOutfit(false)); which = 'mixp'; show(); }]]);
    y += BTN + 4;
    const page = (label, key) => [label, which === key, () => { outfits = PAGES[key](); which = key; show(); }];
    buttonRow(y, BTN, [page('Sets 1-3', 'first'), page('Faces 4-6', 'faces'), page('Sets 4-6', 'second'), ['Far', far, () => { far = !far; resize(); }]]);
    y += BTN + 4;
  }
  const last = [['Hard edges', edges === 'hard', () => setEdges('hard')], ['Soft edges', edges === 'soft', () => setEdges('soft')]];
  if (!crowd) last.unshift(['Crowd', false, () => { crowd = true; show(); resize(); }]);
  buttonRow(y, BTN, last);
  requestAnimationFrame(frame);
}
setEdges(edges);
show();
resize();
requestAnimationFrame(frame);
window.__viewer = { setEdges, setCrowd: (on) => { crowd = on; show(); resize(); }, setOutfits: (list) => { outfits = list; which = 'mix'; show(); }, setYaw: (v) => { yaw = v; }, setFar: (v) => { far = v; resize(); }, press: (label) => { const all = buttons; for (const b of all) if (b.label === label) b.action(); } };
