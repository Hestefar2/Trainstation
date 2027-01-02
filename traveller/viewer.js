// A page for looking at the Traveller and his parts from every side, for watching him run (tap the floor and he
// runs there), and for watching every move he has for the minigames.
// Like the game, the whole page is ONE small picture, about 360 pixels across: the travellers, the text and the
// buttons are all drawn into it. Every game pixel is an exact block of k x k real screen pixels, so nothing is
// stretched, smoothed or filtered. Hard edges.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, SETS_2, PARTS, SLOTS, FACES, randomOutfit, travellerMayWear } from './traveller.js';
import { Runner, WALK_SPEED, WALK_LIMIT, RUN_FROM, DASH } from './run.js';
import { Mover, MOVES, GROUPS } from './moves.js';
import { FONT_DATA } from './fonts.js';

let W = 360, H = 780, k = 3, viewH = 400;
const screen = document.getElementById('screen');
const g = screen.getContext('2d');

// ---------------------------------------------------------------- the 3D picture (never shown directly)
// Hard edges: no smoothing of any kind. Every edge is a plain stair-step, and that is the look of the game.
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false });
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 1, 120);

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
let outfits = PAGES.first(), which = 'first';
let shown = [], crowd = false;
// the run: one traveller on the floor. Tap the floor and he goes there, at the speed picked with Slower and
// Faster. Up to WALK_LIMIT he walks, above it he runs.
const RUN_SETS = [...SETS, ...SETS_2];
const SPEEDS = [0.3, 0.5, 0.75, WALK_SPEED, 1.5, WALK_LIMIT, 2.5, 3, 3.5, RUN_FROM, 5, 6];   // metres a second
let running = false, runner = null, runIndex = 0, slow = false, runFar = false, dashOn = false, speedAt = SPEEDS.indexOf(RUN_FROM);
const faster = (by) => { speedAt = Math.max(0, Math.min(SPEEDS.length - 1, speedAt + by)); if (runner) runner.speed = SPEEDS[speedAt]; };
// the moves: one traveller and the list of everything he can do. He can do them standing, walking or running
// (then he goes round in a ring, and the picture goes with him).
const GROUP_NAMES = Object.keys(GROUPS), PACES = ['Stands', 'Walks', 'Runs'], RING = 6;   // (the ring is wide, so he goes nearly straight)
let moving = false, mover = null, mover0 = null, moveGroup = GROUP_NAMES[0], moveName = null, mirrored = false, pace = 0;
let camTurn = null, camX = 0, camZ = 0;                  // the picture goes with him: the way he faces, and how far the middle of him is from his feet
function playMove(name) {
  moveName = name; moveGroup = MOVES[name].group;
  if (mover) mover.play(name, { mirror: mirrored });
}
function setPace(to) {
  pace = to;
  if (!runner) return;
  if (pace === 0) runner.stop(); else runner.speed = pace === 1 ? WALK_SPEED : RUN_FROM;
}
const marker = new T.Mesh(new T.RingGeometry(0.11, 0.17, 12), new T.MeshBasicMaterial({ color: 0xb8432f }));   // where he is going
marker.rotation.x = -Math.PI / 2; marker.position.y = 0.008; marker.visible = false;
scene.add(marker);
function show() {
  row.clear();
  row.rotation.y = 0;
  marker.visible = false;
  if (running || moving) {
    const t = makeTraveller({ ...RUN_SETS[runIndex] });
    const s = new T.Mesh(shadowGeo, shadowMat);
    s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
    t.group.add(s);
    const old = runner;                                    // a new traveller carries on from where the last one was
    runner = new Runner(t, old ? { x: old.x, z: old.z, facing: old.facing } : {});
    runner.speed = SPEEDS[speedAt];
    if (old && old.target) runner.goTo(old.target.x, old.target.z);
    row.add(t.group);
    shown = [t];
    mover = null;
    if (moving) {                                          // and with the move he was doing
      const was = mover0 && !mover0.still ? moveName : null;
      mover = mover0 = new Mover(t, runner);
      setPace(pace);
      if (was) mover.play(was, { mirror: mirrored });
    }
    return;
  }
  runner = null; mover = mover0 = null;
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
// `on`: true is chosen (red), false is not (brass), null is a button that has nothing to do just now (pale)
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
// a phone: a touch screen with a narrow short side. Anything else counts as a computer.
const onPhone = window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) <= 500;
const BTN = FONTS.medium.cap + 14;
// the list of moves: small buttons, five to a row, with room for the biggest group
const MOVE_BTN = FONTS.small.cap + 18, MOVE_COLS = 5, MOVE_ROWS = Math.ceil(Math.max(...Object.values(GROUPS).map((l) => l.length)) / MOVE_COLS);
const movesH = () => 6 + (MOVE_BTN + 4) + MOVE_ROWS * (MOVE_BTN + 3) + 3 + 2 * (BTN + 4);
let moveSpan = 2.75;                                     // metres of him and the air above him, from the bottom of the picture to the top
function resize() {
  // The picture is never squeezed or stretched: every game pixel is an exact block of k x k real pixels.
  const vw = document.documentElement.clientWidth || window.innerWidth || 390, vh = document.documentElement.clientHeight || window.innerHeight || 844;
  const dpr = window.devicePixelRatio || 1;
  const rw = Math.floor(vw * dpr + 0.01), rh = Math.floor(vh * dpr + 0.01);   // the window in real screen pixels
  if (onPhone) {
    // On a phone the picture fills the width: the phone's real pixel width divided by a whole number, near 360.
    k = Math.max(1, Math.round(rw / 360));
    W = Math.floor(rw / k); H = Math.floor(rh / k);
  } else {
    // On a computer the page shows the picture of the phone it is made for, 360 game pixels wide, and never the
    // computer window's own size. It is enlarged by a whole number if the window has room for that.
    k = Math.max(1, Math.floor(Math.min(rw / 360, rh / 780)));
    W = Math.min(360, Math.floor(rw / k)); H = Math.min(780, Math.floor(rh / k));
  }
  const cw = (W * k) / dpr, ch = (H * k) / dpr;          // any leftover real pixels become black
  const snap = (v) => Math.round(v * dpr) / dpr;         // keep the box on whole real pixels
  screen.style.width = cw + 'px'; screen.style.height = ch + 'px';
  screen.style.left = snap((vw - cw) / 2) + 'px'; screen.style.top = snap((vh - ch) / 2) + 'px';
  screen.width = W; screen.height = H;
  measure();
  // the travellers get what the list and the buttons leave. The crowd has no list and one row of buttons,
  // the run has two rows.
  viewH = moving ? H - movesH() : running ? H - (2 * (BTN + 4) + 6) : crowd ? H - (BTN + 4 + 6) : H - (listH + 4 * (BTN + 4) + 8);
  renderer.setSize(W, viewH, false);
  camera.aspect = W / viewH;
  if (moving) {                          // look at him from a little above: the frame puts the camera where he is
    camera.fov = 30; moveSpan = Math.max(2.6, 1.9 / camera.aspect); camera.updateProjectionMatrix();   // (room for his highest jump under the text, and for his arms held out)
    return;
  }
  if (running) {                         // look down on the floor he runs on
    camera.fov = 26; camera.updateProjectionMatrix();   // from far off, so he is nearly the same size all over the floor
    const across = runFar ? 7 : 3.2;     // metres of floor from side to side, where he starts
    const d = across / (2 * Math.tan((13 * Math.PI) / 180) * camera.aspect), pitch = 0.7;
    camera.position.set(0, 0.75 + d * Math.sin(pitch), d * Math.cos(pitch));
    camera.lookAt(0, 0.75, 0);
    camera.updateMatrixWorld();
    // if the picture got smaller, he comes back to where he can be seen
    const to = runner && (runner.target || (inView(runner.x, runner.z) ? null : { x: runner.x, z: runner.z }));
    if (to) { const p = keepInView(to.x, to.z); runner.goTo(p.x, p.z); marker.position.set(p.x, 0.008, p.z); }
    return;
  }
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

// ---------------------------------------------------------------- the run: from a touch to a spot on the floor
const P3 = new T.Vector3();
// where on the screen (in game pixels of the 3D picture) a point in the world is drawn
const drawnAt = (x, y, z) => { P3.set(x, y, z).project(camera); return [(P3.x + 1) * 0.5 * W, (1 - P3.y) * 0.5 * viewH]; };
// is a traveller standing at this spot on the floor wholly in the picture, clear of the text at the top?
function inView(x, z) {
  const [lx] = drawnAt(x - 0.45, 0.9, z), [rx] = drawnAt(x + 0.45, 0.9, z), [, top] = drawnAt(x, 2, z), [, bottom] = drawnAt(x, 0, z + 0.3);
  return lx >= 0 && rx <= W && top >= 3 * LINE + FONTS.medium.height + 14 && bottom <= viewH - 2;
}
// the nearest spot towards (x, z) that he can stand on and still be seen
function keepInView(x, z) {
  if (inView(x, z) || !inView(0, 0)) return { x, z };      // (a picture too small to hold him at all: let him go anywhere)
  let lo = 0, hi = 1;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (inView(x * m, z * m)) lo = m; else hi = m; }
  return { x: x * lo, z: z * lo };
}
// send him to the spot on the floor under a touch
function sendTo(px, py) {
  P3.set((px / W) * 2 - 1, 1 - (py / viewH) * 2, 0.5).unproject(camera).sub(camera.position);
  if (P3.y >= -1e-6) return;                               // not on the floor
  const far = -camera.position.y / P3.y;
  const p = keepInView(camera.position.x + P3.x * far, camera.position.z + P3.z * far);
  if (dashOn) runner.dashTo(p.x, p.z); else runner.goTo(p.x, p.z);
  marker.position.set(p.x, 0.008, p.z);
}

// ---------------------------------------------------------------- touch: drag turns them, a tap presses a drawn button
let yaw = -0.5, drag = null;
const toScreen = (e) => { const r = screen.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
screen.addEventListener('pointerdown', (e) => {
  const [x, y] = toScreen(e); drag = { x, y, moved: 0, last: e.clientX };
  try { screen.setPointerCapture(e.pointerId); } catch (err) { /* (a touch that is already over) */ }
  if (running && y < viewH) sendTo(x, y);                  // the run: he sets off the moment the floor is touched
});
screen.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const d = e.clientX - drag.last; drag.last = e.clientX; drag.moved += Math.abs(d);
  if (drag.y >= viewH) return;
  if (running) { const [x, y] = toScreen(e); if (y < viewH && !dashOn) sendTo(x, y); }   // and follows a finger that is dragged about (a dash is one touch)
  else yaw += d * 0.012;                                   // (the moves: the picture goes round him)
});
screen.addEventListener('pointerup', () => {
  if (drag && drag.moved < 6) for (const b of buttons) if (drag.x >= b.x && drag.x < b.x + b.w && drag.y >= b.y && drag.y < b.y + b.h) { b.action(); break; }
  drag = null;
});
screen.addEventListener('pointercancel', () => { drag = null; });

// ---------------------------------------------------------------- one frame
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.02;
let lastFrame = 0;
function frame(now) {
  const dt = lastFrame ? Math.min(0.25, Math.max(0, (now - lastFrame) / 1000)) : 0;
  lastFrame = now;
  if (moving) {
    const step = slow ? dt / 4 : dt;
    if (pace > 0) {                                        // round the ring: always on towards a spot a little further round it
      const at = Math.atan2(runner.z, runner.x) + 0.7;
      runner.goTo(RING * Math.cos(at), RING * Math.sin(at));
    }
    runner.update(step); mover.update(step);
    // The camera stays with him, a little above, and keeps the same side of him in view while he goes round
    // the ring. A drag takes it round him.
    const him = shown[0].group, ease = 1 - Math.exp(-dt * 4);
    if (camTurn === null) camTurn = runner.facing;
    camTurn += Math.atan2(Math.sin(runner.facing - camTurn), Math.cos(runner.facing - camTurn)) * ease;
    // and when the middle of him goes far from his feet (he falls on his back), the picture goes after it
    him.updateMatrixWorld(true);
    shown[0].bones.hips.getWorldPosition(P3);
    const ox = P3.x - him.position.x, oz = P3.z - him.position.z, off = Math.hypot(ox, oz), beyond = off > 0.15 ? 1 - 0.15 / off : 0;
    camX += (ox * beyond - camX) * ease; camZ += (oz * beyond - camZ) * ease;
    const cx = him.position.x + camX, cz = him.position.z + camZ, round = camTurn - yaw;
    const dist = moveSpan / (2 * Math.tan((15 * Math.PI) / 180)), look = moveSpan / 2 - 0.2, tilt = 0.14;
    camera.position.set(cx + dist * Math.sin(round) * Math.cos(tilt), look + dist * Math.sin(tilt), cz + dist * Math.cos(round) * Math.cos(tilt));
    camera.lookAt(cx, look, cz);
  } else if (running) { runner.update(slow ? dt / 4 : dt); marker.visible = runner.target !== null; }
  else if (crowd) row.rotation.y = yaw + 0.5; else for (const t of shown) t.group.rotation.y = yaw;
  renderer.render(scene, camera);
  g.imageSmoothingEnabled = false;
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  g.drawImage(renderer.domElement, 0, 0);
  buttons = [];

  outlined('The traveller and his parts', 7, 8, '#ffffff', INK, 'medium');
  const tris = shown.map((t) => t.triangles);
  if (!moving) text(running ? (dashOn ? `Traveller ${runIndex + 1} of ${RUN_SETS.length}. He dashes at ${(RUN_FROM * DASH).toFixed(1)} metres a second.` : `Traveller ${runIndex + 1} of ${RUN_SETS.length}. He ${SPEEDS[speedAt] <= WALK_LIMIT ? 'walks' : 'runs'} at ${SPEEDS[speedAt].toFixed(1)} metres a second.`) : crowd ? 'Sixty travellers. Drag sideways to turn them.' : `${Math.min(...tris)} to ${Math.max(...tris)} triangles each. Drag sideways to turn them.`, 7, 12 + FONTS.medium.height, INK, 'small');
  let textY = 12 + FONTS.medium.height + LINE;
  if (moving) {                                            // the moves: what the chosen one is, over the line above
    const m = moveName ? MOVES[moveName] : null, top = 12 + FONTS.medium.height;
    text(m ? `${m.name}: ${m.what}.` : 'Pick a move below. Drag sideways to go round him.', 7, top, INK, 'small');
    text(`${m ? (!m.loop ? 'It plays once.' : m.loop[1] > m.loop[0] ? 'It repeats until you let go.' : 'He stays like that until you let go.') : `${Object.keys(MOVES).length} moves.`} Traveller ${runIndex + 1} of ${RUN_SETS.length}.`, 7, textY, INK, 'small');
    textY += LINE;
  }
  text(onPhone ? `${W} x ${H}, each pixel is ${k} x ${k} real pixels` : 'As on a phone: 360 wide, each pixel 3 x 3 real pixels', 7, textY, INK, 'small');

  g.fillStyle = INK; g.fillRect(0, viewH, W, 2);
  let y = viewH + 6;
  if (moving) {
    buttonRow(y, MOVE_BTN, GROUP_NAMES.map((name) => [name, name === moveGroup, () => { moveGroup = name; }]), 'small', 3);
    y += MOVE_BTN + 4;
    const gap = 3, w = Math.floor((W - 8 - gap * (MOVE_COLS - 1)) / MOVE_COLS);
    GROUPS[moveGroup].forEach((name, i) => {
      const c = i % MOVE_COLS, r = Math.floor(i / MOVE_COLS);
      button(name, 4 + c * (w + gap), y + r * (MOVE_BTN + gap), c === MOVE_COLS - 1 ? W - 8 - c * (w + gap) : w, MOVE_BTN, name === moveName, () => { playMove(name); }, 'small');
    });
    y += MOVE_ROWS * (MOVE_BTN + gap) + 3;
    const m = moveName ? MOVES[moveName] : null, held = !!(m && m.loop && mover && !mover.still && !mover.ending && !mover.released);
    buttonRow(y, BTN, [['Next', false, () => { runIndex = (runIndex + 1) % RUN_SETS.length; show(); }], ['Mirror', mirrored, () => { mirrored = !mirrored; if (moveName) playMove(moveName); }],
      ['Slow', slow, () => { slow = !slow; }], ['Let go', held ? false : null, () => { if (mover) mover.release(); }]]);
    y += BTN + 4;
    buttonRow(y, BTN, [[PACES[pace], pace > 0, () => { setPace((pace + 1) % PACES.length); }], ['Again', moveName ? false : null, () => { if (moveName) playMove(moveName); }],
      ['Back', false, () => { moving = false; pace = 0; show(); resize(); }]]);
  } else if (running) {
    buttonRow(y, BTN, [['Next', false, () => { runIndex = (runIndex + 1) % RUN_SETS.length; show(); }], ['Slow', slow, () => { slow = !slow; }], ['Far', runFar, () => { runFar = !runFar; resize(); }], ['Dash', dashOn, () => { dashOn = !dashOn; }]]);
    y += BTN + 4;
    buttonRow(y, BTN, [['Slower', false, () => { faster(-1); }], ['Faster', false, () => { faster(1); }], ['Stop', false, () => { runner.stop(); }], ['Back', false, () => { running = false; show(); resize(); }]]);
  } else if (crowd) {
    buttonRow(y, BTN, [['New crowd', false, () => { show(); }], ['Back to the three', false, () => { crowd = false; show(); resize(); }]]);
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
    buttonRow(y, BTN, [page('Sets 1-3', 'first'), page('Faces 4-6', 'faces'), page('Sets 4-6', 'second')]);
    y += BTN + 4;
    buttonRow(y, BTN, [['Far', far, () => { far = !far; resize(); }], ['Crowd', false, () => { crowd = true; show(); resize(); }], ['Run', false, () => { running = true; show(); resize(); }],
      ['Moves', false, () => { moving = true; show(); resize(); }]]);
  }
  requestAnimationFrame(frame);
}
show();
resize();
requestAnimationFrame(frame);
window.__buttons = () => buttons.map((b) => ({ label: b.label, x: b.x, y: b.y, w: b.w, h: b.h }));
window.__viewer = { setRun: (on, index = runIndex) => { running = on; moving = false; crowd = false; runIndex = index; show(); resize(); },
  setMoves: (on, index = runIndex) => { moving = on; running = false; crowd = false; runIndex = index; show(); resize(); }, play: (name) => playMove(name), mover: () => mover, setPace, textWidth, run: () => runner, setSpeed: (v) => { speedAt = SPEEDS.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(SPEEDS[best] - v) ? i : best), 0); faster(0); }, setWalk: (on) => { speedAt = SPEEDS.indexOf(on ? WALK_SPEED : RUN_FROM); faster(0); }, drawnAt, setCrowd: (on) => { crowd = on; running = false; show(); resize(); }, setOutfits: (list) => { outfits = list; which = 'mix'; show(); }, setYaw: (v) => { yaw = v; }, setFar: (v) => { far = v; resize(); }, setDash: (on) => { dashOn = on; }, press: (label) => { const all = buttons; for (const b of all) if (b.label === label) b.action(); } };
