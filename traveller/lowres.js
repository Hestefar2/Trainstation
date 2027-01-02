// Low resolution test. The whole screen is ONE small picture: the 3D travellers, the text and the buttons are all
// drawn into it. Nothing is drawn sharper than the rest, and nothing is smoothed.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, randomOutfit } from './traveller.js';
import { FONT_DATA } from './fonts.js';

// Two ways to fit the picture to the phone:
//   exact: every game pixel is an exact block of k x k real screen pixels. Nothing is stretched, so letters stay clean.
//          The width of the picture then follows the phone: its real pixel width divided by a whole number, near 360.
//   320:   the picture is always 320 across and is stretched to fit. The width of a phone is almost never an exact
//          multiple of 320, so some pixels come out wider than others and thin letters break up.
let exact = true, W = 360, H = 780, k = 3;

const screen = document.getElementById('screen');
const g = screen.getContext('2d');

// ---------------------------------------------------------------- the 3D picture (never shown directly)
// Hard edges: no smoothing and no outline. Every edge is a plain stair-step, and that is the look of the game.
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false });
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 1, 60);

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

const shadowGeo = new T.CircleGeometry(0.24, 8);
const shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
// Either the three sets side by side, or a crowd of 60 travellers with random outfits (travellers never mix
// female and male parts). No animations: they only stand.
const stage = new T.Group();
scene.add(stage);
let count = 3, travellers = [];
function place(outfit, x, z, yaw) {
  const t = makeTraveller(outfit);
  const s = new T.Mesh(shadowGeo, shadowMat);
  s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
  t.group.add(s);
  t.group.position.set(x, 0, z);
  t.group.rotation.y = yaw;
  stage.add(t.group);
  return t;
}
function build() {
  stage.clear();
  stage.rotation.y = 0;
  if (count === 3) travellers = SETS.map((outfit, i) => place(outfit, (i - 1) * 0.66, 0, 0));
  else {
    travellers = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) {
      travellers.push(place(randomOutfit(true), (c - 2.5) * 0.85 + (Math.random() - 0.5) * 0.4, (r - 4.5) * 0.85 + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 2.4));
    }
  }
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
    if (h) rows.split(',').forEach((row, r) => [...row].forEach((d, col) => { if (+d) { c.globalAlpha = +d / 3; c.fillRect(x + col, r, 1, 1); } }));
    map[ch] = { adv, gx, gy, w, h, sx: x };
    x += w + 1;
  }
  FONTS[key] = { cap: f.cap, height: f.height, step: f.height + Math.round(f.cap / 3), map, strip, tints: {} };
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
// light letters with a dark line round them, for titles
function outlined(str, x, y, color, edge, size) {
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
// (the real game gets handmade pictures of a set size here; these only show the font in place)
const INK = '#3a2418', PAPER = '#f3e6c4', PAPER_DARK = '#cdb787', BRASS = '#d9a441', RED = '#b8432f';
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
  buttons.push({ x, y, w, h, action });
}

// ---------------------------------------------------------------- size
function resize() {
  // The picture is never squeezed: its pixels are always square. In a window that is not phone shaped (a computer,
  // a phone on its side) it keeps a phone's shape, with black at the sides.
  const vw = document.documentElement.clientWidth || window.innerWidth || 390, vh = document.documentElement.clientHeight || window.innerHeight || 844;
  const dpr = window.devicePixelRatio || 1;
  let ratio = vh / vw;
  if (ratio < 16 / 9) ratio = 19.5 / 9;
  if (ratio > 22 / 9) ratio = 22 / 9;
  let cw = Math.min(vw, vh / ratio), ch = cw * ratio;   // the box on the screen, in the browser's own units
  if (exact) {
    const pw = Math.floor(cw * dpr + 0.01), ph = Math.floor(ch * dpr + 0.01);   // the box in real screen pixels
    k = Math.max(1, Math.round(pw / 360));               // whole number of real pixels per game pixel
    W = Math.floor(pw / k); H = Math.floor(ph / k);
    cw = (W * k) / dpr; ch = (H * k) / dpr;              // any leftover real pixels become a hairline of black
  } else {
    W = 320; H = Math.round((W * ch) / cw); k = 0;
  }
  const snap = (v) => Math.round(v * dpr) / dpr;         // keep the box on whole real pixels
  screen.style.width = cw + 'px'; screen.style.height = ch + 'px';
  screen.style.left = snap((vw - cw) / 2) + 'px'; screen.style.top = snap((vh - ch) / 2) + 'px';
  screen.width = W; screen.height = H;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  if (count === 3) {                       // frame the three travellers in the upper part, above the text box
    camera.fov = 30; camera.updateProjectionMatrix();
    const dist = 1.25 / (Math.tan((15 * Math.PI) / 180) * camera.aspect);
    camera.position.set(0, 1.5, dist);
    camera.lookAt(0, 0.95 - dist * 0.05, 0);
  } else {                                 // look down on the crowd from above the near end
    camera.fov = 44; camera.updateProjectionMatrix();
    const dist = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
    camera.position.set(0, dist * 0.55, dist * 0.85);
    camera.lookAt(0, -0.6, 0);
  }
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(document.documentElement);

// ---------------------------------------------------------------- touch: drag turns them, a tap presses a drawn button
let yaw = -0.5, drag = null;
const toScreen = (e) => { const r = screen.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
screen.addEventListener('pointerdown', (e) => { const [x, y] = toScreen(e); drag = { x, y, moved: 0, last: e.clientX }; screen.setPointerCapture(e.pointerId); });
screen.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d); yaw += d * 0.012; });
screen.addEventListener('pointerup', () => {
  if (drag && drag.moved < 6) for (const b of buttons) if (drag.x >= b.x && drag.x < b.x + b.w && drag.y >= b.y && drag.y < b.y + b.h) b.action();
  drag = null;
});
screen.addEventListener('pointercancel', () => { drag = null; });

// ---------------------------------------------------------------- one frame
let fps = 0, frames = 0, since = performance.now();
function frame(now) {
  frames++;
  if (now - since >= 500) { fps = Math.round((frames * 1000) / (now - since)); frames = 0; since = now; }
  if (count === 3) for (const t of travellers) t.group.rotation.y = yaw; else stage.rotation.y = yaw + 0.5;
  renderer.render(scene, camera);
  g.imageSmoothingEnabled = false;
  g.drawImage(renderer.domElement, 0, 0);
  buttons = [];
  const S = FONTS.small, M = FONTS.medium, L = FONTS.large, pad = 9, inner = W - 8 - 2 * pad;

  // top: a title in the large size, and the facts about the picture in the small size
  outlined('Tickets east', 7, 8, '#ffffff', INK, 'large');
  outlined('3', W - 8 - textWidth('3', 'large'), 8, '#ffd75a', INK, 'large');
  text(exact ? `${W} x ${H}, each pixel is ${k} x ${k} real pixels, ${fps} fps` : `${W} x ${H}, stretched to fit, ${fps} fps`, 7, 14 + L.height, INK, 'small');

  // bottom, from the bottom up: buttons, the three sizes, a speech box with a name tag
  const btnH = M.cap + 14, third = Math.floor((W - 8 - 8) / 3), by = H - btnH - 5;
  button('Three', 4, by, third, btnH, count === 3, () => { count = 3; build(); resize(); });
  button('Sixty', 4 + third + 4, by, third, btnH, count === 60, () => { count = 60; build(); resize(); });
  button('Exact', 4 + 2 * (third + 4), by, third, btnH, exact, () => { exact = !exact; resize(); });

  const sizesH = 2 * pad + L.step + M.step + S.step - 3, sizesY = by - sizesH - 5;
  panel(4, sizesY, W - 8, sizesH);
  text('Large: Ticket $20', 4 + pad, sizesY + pad, RED, 'large');
  text('Medium: the text people read.', 4 + pad, sizesY + pad + L.step, INK, 'medium');
  text('Small: for labels and little notes. 0123456789', 4 + pad, sizesY + pad + L.step + M.step, INK, 'small');

  const speech = wrap("The traveller you're looking for wears a hat and has a red nose. Don't ask me how I know!", inner, 'medium');
  const spH = 2 * pad + speech.length * M.step - 4, spY = sizesY - spH - 5;
  panel(4, spY, W - 8, spH, '#fffaf0');
  speech.forEach((l, i) => text(l, 4 + pad, spY + pad + i * M.step, INK, 'medium'));
  const who = 'Ticket clerk', tagW = textWidth(who, 'small') + 14, tagH = S.height + 9;
  panel(10, spY - tagH + 3, tagW, tagH, BRASS);
  text(who, 17, spY - tagH + 3 + Math.round((tagH - S.cap) / 2) - 1, INK, 'small');

  requestAnimationFrame(frame);
}
build();
resize();
requestAnimationFrame(frame);
window.__lowres = { setYaw: (v) => { yaw = v; }, setCount: (n) => { count = n; build(); resize(); }, setExact: (v) => { exact = v; resize(); } };
