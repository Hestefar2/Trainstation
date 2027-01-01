// Low resolution test. The whole screen is ONE small picture: the 3D travellers, the text and the buttons are all
// drawn into it, and the browser only stretches that picture to fill the phone. Nothing is drawn sharper than the rest.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, randomOutfit } from './traveller.js';

const WIDTHS = [160, 200, 256, 320];     // how many pixels across the whole screen is
let W = 256, H = 555;

const screen = document.getElementById('screen');
const g = screen.getContext('2d');

// ---------------------------------------------------------------- the 3D picture (never shown directly)
// Two ways to draw it. Hard: every edge is a stair-step. Soft: the graphics chip checks a few points inside each
// pixel on the outline of a shape and blends them (edge sampling, MSAA), like the Nintendo DS smooths its outlines.
// The textures stay blocky in both. Smoothing is fixed when a drawing surface is made, so there is one surface for each.
const hard = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false });
const softR = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true });
let look = 'line';             // 'hard', 'soft' or 'line'

// Outline: hard edges plus a thin dark line round every figure, like the edge line the Nintendo DS can draw.
// The world is drawn once into a hidden picture together with how far away each pixel is. One cheap extra pass
// then looks at each pixel's four neighbours: where a neighbour is clearly nearer than the surface the pixel lies on,
// a figure's silhouette runs there, and the pixel just outside it is painted dark. Flat surfaces such as the floor
// never trigger it, however steeply they are seen.
const target = new T.WebGLRenderTarget(256, 555, { depthTexture: new T.DepthTexture(256, 555) });
target.texture.minFilter = target.texture.magFilter = T.NearestFilter;
target.depthTexture.minFilter = target.depthTexture.magFilter = T.NearestFilter;
const lineMat = new T.ShaderMaterial({
  uniforms: { tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, texel: { value: new T.Vector2() },
    near: { value: 1 }, far: { value: 60 }, ink: { value: new T.Color(0x2a1c16) }, gap: { value: 0.05 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    precision highp float;
    uniform sampler2D tColor; uniform highp sampler2D tDepth; uniform vec2 texel; uniform float near, far, gap; uniform vec3 ink;
    varying vec2 vUv;
    float inv(vec2 uv) {                       // 1 / distance: it changes evenly across any flat surface
      float ndc = texture2D(tDepth, uv).x * 2.0 - 1.0;
      return (far + near - ndc * (far - near)) / (2.0 * near * far);
    }
    void main() {
      float c = inv(vUv), edge = 0.0;
      for (int i = 0; i < 4; i++) {
        vec2 d = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * texel;
        float n = inv(vUv + d), o = inv(vUv - d);
        if (n > 0.04) edge = max(edge, (n - (2.0 * c - o)) / (n * n));   // how many metres nearer the neighbour is than this surface (only within 25 m, so the far end of the floor gets no line)
      }
      gl_FragColor = vec4(edge > gap ? ink : texture2D(tColor, vUv).rgb, 1.0);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false,
});
const lineScene = new T.Scene();
lineScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), lineMat));
const lineCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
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

// ---------------------------------------------------------------- a pixel font, 5 x 7, drawn by hand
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
const FONT = {};
for (const [ch, rows] of Object.entries(FONT_SRC)) FONT[ch] = rows.split(' ').map((r) => [...r].map((p) => p === '#'));
const ADV = 6, LINE = 9;      // a letter is 5 wide plus 1 gap; a line is 7 tall plus 2 gap

function text(str, x, y, color, scale = 1) {
  g.fillStyle = color;
  for (const ch of String(str)) {
    const glyph = FONT[ch] || FONT['?'];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (glyph[r][c]) g.fillRect(x + c * scale, y + r * scale, scale, scale);
    x += ADV * scale;
  }
}
const textWidth = (str, scale = 1) => String(str).length * ADV * scale - scale;
function wrap(str, width) {
  const lines = []; let line = '';
  for (const word of str.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (textWidth(next) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- stand-in panels and buttons, drawn from flat blocks
// (the real game gets handmade pictures here; these only test how a drawn UI looks at this resolution)
const INK = '#2b1d16', PAPER = '#ead9b0', PAPER_DARK = '#c9b381', BRASS = '#c9973f', RED = '#a8342b';
function panel(x, y, w, h, fill = PAPER) {
  g.fillStyle = INK; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = PAPER_DARK; g.fillRect(x + 2, y + h - 3, w - 4, 1); g.fillRect(x + w - 3, y + 2, 1, h - 4);
  g.fillStyle = '#fff6dc'; g.fillRect(x + 2, y + 2, w - 4, 1);
}
let buttons = [];
function button(label, x, y, w, h, on, action) {
  g.fillStyle = INK; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = on ? RED : BRASS; g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = on ? '#7a211b' : '#94692a'; g.fillRect(x + 1, y + h - 3, w - 2, 2);
  g.fillStyle = on ? '#cf5a4c' : '#e9c06a'; g.fillRect(x + 2, y + 1, w - 4, 1);
  text(label, x + Math.round((w - textWidth(label)) / 2), y + Math.round((h - 9) / 2), on ? '#fff6dc' : INK);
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
  screen.width = W; screen.height = H;
  hard.setSize(W, H, false); softR.setSize(W, H, false);
  target.setSize(W, H); lineMat.uniforms.texel.value.set(1 / W, 1 / H);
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
  const renderer = look === 'soft' ? softR : hard;
  if (look === 'line') {
    hard.setRenderTarget(target); hard.render(scene, camera);
    hard.setRenderTarget(null); hard.render(lineScene, lineCam);
  } else renderer.render(scene, camera);
  g.imageSmoothingEnabled = false;
  g.drawImage(renderer.domElement, 0, 0);
  buttons = [];

  // top: title plate
  panel(3, 3, W - 6, 27);
  text('TRAINSTATION', 8, 8, RED, W >= 200 ? 2 : 1);
  const size = `${W}x${H}`;
  text(size, W - 8 - textWidth(size), 7, INK);
  const f = `${fps} fps`;
  text(f, W - 8 - textWidth(f), 17, INK);

  // bottom: a text box, the crowd buttons and the resolution buttons
  const lines = count === 3 ? [
    ...wrap('The traveller you are looking for wears a hat and has a red nose.', W - 20),
    '',
    ...wrap('Drag to turn them. The numbers set how many pixels the screen is across.', W - 20),
  ] : wrap('60 travellers, each in a random outfit. Drag to turn the crowd.', W - 20);
  const boxH = 18 + lines.length * LINE, btnH = 19, boxY = H - boxH - 3 * btnH - 15;
  panel(3, boxY, W - 6, boxH);
  const head = count === 3 ? 'CLUE' : 'CROWD';
  text(head, 9, boxY + 6, RED);
  g.fillStyle = PAPER_DARK; g.fillRect(9 + textWidth(head) + 4, boxY + 9, W - 24 - textWidth(head), 1);
  lines.forEach((l, i) => text(l, 9, boxY + 17 + i * LINE, INK));
  const half = Math.floor((W - 6 - 3) / 2);
  [3, 60].forEach((n, i) => button(W >= 200 ? `${n} travellers` : String(n), 3 + i * (half + 3), H - 3 * btnH - 10, half, btnH, n === count, () => { count = n; build(); resize(); }));
  const third = Math.floor((W - 6 - 2 * 3) / 3);
  ['hard', 'soft', 'line'].forEach((v, i) => button(v === 'line' ? (W >= 200 ? 'outline' : 'line') : v, 3 + i * (third + 3), H - 2 * btnH - 7, third, btnH, v === look, () => { look = v; }));
  const bw = Math.floor((W - 6 - 3 * 3) / 4);
  WIDTHS.forEach((w, i) => button(String(w), 3 + i * (bw + 3), H - btnH - 4, bw, btnH, w === W, () => { W = w; resize(); }));

  requestAnimationFrame(frame);
}
build();
resize();
requestAnimationFrame(frame);
window.__lowres = { setWidth: (w) => { W = w; resize(); }, setYaw: (v) => { yaw = v; }, setCount: (n) => { count = n; build(); resize(); }, setLook: (v) => { look = v; } };
