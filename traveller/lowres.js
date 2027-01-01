// Low resolution test. The whole screen is ONE small picture: the 3D travellers, the text and the buttons are all
// drawn into it, and the browser only stretches that picture to fill the phone. Nothing is drawn sharper than the rest.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, randomOutfit } from './traveller.js';
import { FONT_DATA } from './fonts.js';

const W = 320;                            // the game is 320 pixels across; the height follows the phone's shape
let H = 693;

// `low` is the game's picture: 320 pixels across, and everything is drawn into it.
// `screen` is what the phone shows. A phone's width is almost never an exact multiple of 320, so if the small picture
// is simply stretched, some of its pixels come out wider than others and thin letters turn lumpy.
// "Even" fixes that: the picture is first enlarged by a whole number (every pixel becomes an exact square of k x k),
// and only the small remaining step down to the screen is smoothed. Every pixel then looks the same size.
const screen = document.getElementById('screen');
const sg = screen.getContext('2d');
const low = document.createElement('canvas');
const g = low.getContext('2d');
let even = true, k = 1;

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

// ---------------------------------------------------------------- pixel fonts
// Every font is plain pixel data. Letters are copied pixel for pixel into the picture, never scaled or smoothed.
const FONT_SRC = {
  A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.', C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.', E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .###.', H: '#...# #...# #...# ##### #...# #...# #...#', I: '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..', K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# #.#.# #..## #...# #...# #...#', O: '.###. #...# #...# #...# #...# #...# .###.',
  P: '####. #...# #...# ####. #.... #.... #....', Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..', U: '#...# #...# #...# #...# #...# #...# .###.',
  V: '#...# #...# #...# #...# .#.#. .#.#. ..#..', W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
  0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.', 2: '.###. #...# ....# ...#. ..#.. .#... #####',
  3: '####. ....# ....# .###. ....# ....# ####.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. ..#.. ..#.. ..#..', 8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ....# .###.',
  a: '..... ..... .###. ....# .#### #...# .####', b: '#.... #.... ####. #...# #...# #...# ####.', c: '..... ..... .###. #.... #.... #...# .###.',
  d: '....# ....# .#### #...# #...# #...# .####', e: '..... ..... .###. #...# ##### #.... .###.', f: '..##. .#..# .#... ###.. .#... .#... .#...',
  g: '..... .#### #...# #...# .#### ....# .###.', h: '#.... #.... ####. #...# #...# #...# #...#', i: '..#.. ..... .##.. ..#.. ..#.. ..#.. .###.',
  j: '...#. ..... ..##. ...#. ...#. #..#. .##..', k: '#.... #.... #..#. #.#.. ##... #.#.. #..#.', l: '.##.. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
  m: '..... ..... ##.#. #.#.# #.#.# #...# #...#', n: '..... ..... ####. #...# #...# #...# #...#', o: '..... ..... .###. #...# #...# #...# .###.',
  p: '..... ####. #...# #...# ####. #.... #....', q: '..... .#### #...# #...# .#### ....# ....#', r: '..... ..... #.##. ##..# #.... #.... #....',
  s: '..... ..... .#### #.... .###. ....# ####.', t: '.#... .#... ###.. .#... .#... .#..# ..##.', u: '..... ..... #...# #...# #...# #..## .##.#',
  v: '..... ..... #...# #...# #...# .#.#. ..#..', w: '..... ..... #...# #...# #.#.# #.#.# .#.#.', x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
  y: '..... #...# #...# #...# .#### ....# .###.', z: '..... ..... ##### ...#. ..#.. .#... #####',
  '.': '..... ..... ..... ..... ..... .##.. .##..', ',': '..... ..... ..... ..... .##.. ..#.. .#...', '!': '..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..',
  '?': '.###. #...# ....# ...#. ..#.. ..... ..#..', "'": '..#.. ..#.. ..... ..... ..... ..... .....', ':': '..... .##.. .##.. ..... .##.. .##.. .....',
  '-': '..... ..... ..... ##### ..... ..... .....', '$': '..#.. .#### #.#.. .###. ..#.# ####. ..#..', '/': '....# ....# ...#. ..#.. .#... #.... #....',
  '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....', ' ': '..... ..... ..... ..... ..... ..... .....',
};
const FONTS = {};
// Every font exists twice: "hard", where a pixel is either on or off, and "with shades", where the stair-steps of
// slanted and curved strokes get a fainter pixel in the corner, the way the fonts on a Nintendo DS are drawn.
// The shades are worked out once, here, when the font is loaded. Drawing text costs the same either way.
let shades = true;
function withShades(rows, w, h) {
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && rows[y][x] >= 0.5;
  return rows.map((row, y) => row.map((v, x) => {
    if (on(x, y)) return 1;
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      // a stair-step: lit to the side and lit above or below, but not lit diagonally (that would be a square inner corner, which stays sharp)
      if (on(x + dx, y) && on(x, y + dy) && !on(x + dx, y + dy)) return 0.42;
    }
    return 0;
  }));
}
function addFont(key, name, cap, height, glyphs) {      // glyphs: { char: [advance, x, y, width, height, rows] }, a row holds a strength from 0 to 1 per pixel
  // strips with every letter side by side, white on clear, so a letter can be stamped in any colour
  const keys = Object.keys(glyphs);
  const binary = keys.every((k) => glyphs[k][5].every((row) => row.every((v) => +v === 0 || +v === 1)));
  const make = (soft) => {
    const strip = document.createElement('canvas');
    strip.width = keys.reduce((n, k) => n + glyphs[k][3] + 1, 1); strip.height = Math.max(1, ...keys.map((k) => glyphs[k][4]));
    const c = strip.getContext('2d'); c.fillStyle = '#fff';
    let x = 0;
    for (const k of keys) {
      const [, , , w, h, rows] = glyphs[k];
      const px = soft ? (binary ? withShades(rows, w, h) : rows) : rows.map((row) => row.map((v) => (+v >= 0.5 ? 1 : 0)));
      px.forEach((row, r) => row.forEach((v, col) => { if (+v) { c.globalAlpha = +v; c.fillRect(x + col, r, 1, 1); } }));
      x += w + 1;
    }
    return strip;
  };
  const map = {}; let x = 0;
  for (const k of keys) { const [adv, gx, gy, w, h] = glyphs[k]; map[k] = { adv, gx, gy, w, h, sx: x }; x += w + 1; }
  FONTS[key] = { name, cap, height, map, strip: make(true), stripHard: make(false), tints: {} };
}
for (const [key, f] of Object.entries(FONT_DATA)) {
  const glyphs = {};
  for (const [ch, [adv, gx, gy, w, h, hex]] of Object.entries(f.glyphs)) {
    const rows = !h ? [] : f.shades ? hex.split(',').map((r) => [...r].map((d) => +d / 3))
      : hex.split(',').map((r) => { const bits = parseInt(r, 16); return Array.from({ length: w }, (_, i) => ((bits >> (w - 1 - i)) & 1) === 1); });
    glyphs[ch] = [adv, gx, gy, w, h, rows];
  }
  addFont(key, f.name, f.cap, f.height, glyphs);
}
{ // the 5 x 7 font I drew by hand for the first test, at single and double size
  for (const scale of [1, 2]) {
    const glyphs = {};
    for (const [ch, rows] of Object.entries(FONT_SRC)) {
      const grid = rows.split(' ').map((r) => [...r].map((p) => p === '#'));
      const big = []; for (const row of grid) for (let i = 0; i < scale; i++) big.push(row.flatMap((p) => Array(scale).fill(p)));
      glyphs[ch] = [6 * scale, 0, 0, 5 * scale, 7 * scale, big];
    }
    addFont(scale === 1 ? 'hand' : 'hand2', 'Hand-drawn 5 x 7', 7 * scale, 8 * scale, glyphs);
  }
}
function tinted(font, color) {
  const id = color + (shades ? ' soft' : ' hard');
  if (!font.tints[id]) {
    const src = shades ? font.strip : font.stripHard;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const cg = c.getContext('2d');
    cg.drawImage(src, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = color; cg.fillRect(0, 0, c.width, c.height);
    font.tints[id] = c;
  }
  return font.tints[id];
}
// y is the top of a capital letter
function text(str, x, y, color, key) {
  const font = FONTS[key], src = tinted(font, color);
  for (const ch of String(str)) {
    const m = font.map[ch] || font.map['?'];
    if (m.w && m.h) g.drawImage(src, m.sx, 0, m.w, m.h, x + m.gx, y + m.gy, m.w, m.h);
    x += m.adv;
  }
}
// white letters with a dark line round them, like the labels on the buttons in the reference pictures
function outlined(str, x, y, color, edge, key) {
  for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2], [-1, 2], [1, 2]]) text(str, x + dx, y + dy, edge, key);
  text(str, x, y, color, key);
}
const textWidth = (str, key) => [...String(str)].reduce((n, ch) => n + (FONTS[key].map[ch] || FONTS[key].map['?']).adv, 0);
function wrap(str, width, key) {
  const lines = []; let line = '';
  for (const word of str.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (textWidth(next, key) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// The choices to compare: a font for running text and a font for headings and buttons.
const CHOICES = [
  { body: 'round12', head: 'round14b', note: 'Round letters drawn with shades from the start, the way DS text is made.' },
  { body: 'dot16', head: 'pixelify16', note: 'Thin and round. Closest to the text in your two pictures.' },
  { body: 'pixelify12', head: 'pixelify16', note: 'Round and playful, and smaller, so more fits on a line.' },
  { body: 'vt323', head: 'jersey15', note: 'Like an old typewriter or a ticket machine.' },
  { body: 'micro15', head: 'jersey20', note: 'Tall and narrow. Fits the most letters on a line.' },
  { body: 'press8', head: 'press8', note: 'Wide arcade letters. Very few fit on a line.' },
  { body: 'hand', head: 'hand2', note: 'The one from the first test.' },
];
let choice = 0;

// ---------------------------------------------------------------- stand-in panels and buttons, drawn from flat blocks
// (the real game gets handmade pictures here; these only show the fonts in place)
const INK = '#3a2418', PAPER = '#f3e6c4', PAPER_DARK = '#cdb787', BRASS = '#d9a441', RED = '#b8432f', EDGE = '#3a2418';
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
  const key = CHOICES[choice].head;
  outlined(label, x + Math.round((w - textWidth(label, key)) / 2), y + Math.round((h - 3 - FONTS[key].cap) / 2), '#ffffff', EDGE, key);
  buttons.push({ x, y, w, h, action });
}

// ---------------------------------------------------------------- size: fixed width, height follows the phone's shape
function resize() {
  // The picture is never squeezed: its pixels are always square. On a phone held upright it fills the screen.
  // In a window that is not phone shaped (a computer, a phone on its side) it keeps a phone's shape, with black at the sides.
  const vw = document.documentElement.clientWidth || window.innerWidth || 390, vh = document.documentElement.clientHeight || window.innerHeight || 844;
  let ratio = vh / vw;                                   // how tall the window is for its width
  if (ratio < 16 / 9) ratio = 19.5 / 9;                  // too wide: show a 19.5:9 phone shape
  if (ratio > 22 / 9) ratio = 22 / 9;                    // too tall: stop at the tallest phone shape
  const cw = Math.min(vw, vh / ratio), ch = cw * ratio;
  screen.style.width = cw + 'px'; screen.style.height = ch + 'px';
  screen.style.left = (vw - cw) / 2 + 'px'; screen.style.top = (vh - ch) / 2 + 'px';
  H = Math.round((W * ch) / cw);
  low.width = W; low.height = H;
  k = even ? Math.max(1, Math.min(6, Math.ceil((cw * (window.devicePixelRatio || 1)) / W - 0.001))) : 1;
  screen.width = W * k; screen.height = H * k;
  screen.style.imageRendering = even ? 'auto' : 'pixelated';
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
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
new ResizeObserver(resize).observe(document.documentElement);   // also when the page's frame changes size without a window resize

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
  const { body, head, note } = CHOICES[choice];
  const B = FONTS[body], Hd = FONTS[head], step = B.height + 3, pad = 9;

  // top: title and a counter, in the heading font with a dark line round it
  outlined('Tickets east', 6, 7, '#ffffff', EDGE, head);
  const score = '3';
  outlined(score, W - 7 - textWidth(score, head), 7, '#ffd75a', EDGE, head);
  text(`${W}x${H} ${fps} fps`, 6, 11 + Hd.height, INK, 'hand');

  // bottom, from the bottom up: two rows of buttons, a box about the font, a speech box with a name tag
  const btnH = Hd.cap + 13;
  const half = Math.floor((W - 8 - 4) / 2);
  const y2 = H - btnH - 5, y1 = y2 - btnH - 4;
  const q = Math.floor((W - 8 - 12) / 4);
  button('Three', 4, y2, q, btnH, count === 3, () => { count = 3; build(); resize(); });
  button('Sixty', 4 + q + 4, y2, q, btnH, count === 60, () => { count = 60; build(); resize(); });
  button('Even', 4 + 2 * (q + 4), y2, q, btnH, even, () => { even = !even; resize(); });
  button('Shades', 4 + 3 * (q + 4), y2, q, btnH, shades, () => { shades = !shades; });
  button('Last font', 4, y1, half, btnH, false, () => { choice = (choice + CHOICES.length - 1) % CHOICES.length; });
  button('Next font', 4 + half + 4, y1, half, btnH, false, () => { choice = (choice + 1) % CHOICES.length; });

  const info = [`Font ${choice + 1} of ${CHOICES.length}: ${B.name}`, ...wrap(note, W - 8 - 2 * pad, body), 'Ticket $20   0123456789'];
  const infoH = 2 * pad + info.length * step - 3, infoY = y1 - infoH - 5;
  panel(4, infoY, W - 8, infoH);
  info.forEach((l, i) => text(l, 4 + pad, infoY + pad + i * step, i === 0 ? RED : INK, body));

  const speech = wrap("The traveller you're looking for wears a hat and has a red nose. Don't ask me how I know!", W - 8 - 2 * pad, body);
  const spH = 2 * pad + speech.length * step - 3, spY = infoY - spH - 5;
  panel(4, spY, W - 8, spH, '#fffaf0');
  speech.forEach((l, i) => text(l, 4 + pad, spY + pad + i * step, INK, body));
  const who = 'Ticket clerk', tagW = textWidth(who, body) + 14, tagH = B.height + 8;
  panel(10, spY - tagH + 3, tagW, tagH, BRASS);
  text(who, 17, spY - tagH + 3 + Math.round((tagH - B.cap) / 2) - 1, INK, body);

  sg.imageSmoothingEnabled = false;
  sg.drawImage(low, 0, 0, W * k, H * k);
  requestAnimationFrame(frame);
}
build();
resize();
requestAnimationFrame(frame);
window.__lowres = { setYaw: (v) => { yaw = v; }, setCount: (n) => { count = n; build(); resize(); }, setFont: (i) => { choice = i; }, setEven: (v) => { even = v; resize(); }, setShades: (v) => { shades = v; } };
