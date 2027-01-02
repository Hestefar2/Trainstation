// A page to look at the faces with: the sixteen faces close up, and below them the same sixteen travellers at the size
// they have in the station. All of them go through the moods together, a new one every two seconds, and blink.
// Nothing to press.
import * as T from './vendor/three.module.js';
import { makeTraveller, MOODS, PARTS } from './traveller.js';

const WHO = [
  { head: 'head_hair', face: 'face_freckles', top: 'top_coat', legs: 'legs_trousers' },
  { head: 'head_bob', face: 'face_lashes', top: 'top_blouse', legs: 'legs_skirt' },
  { head: 'head_fedora', face: 'face_moustache', top: 'top_suit', legs: 'legs_slacks' },
  { head: 'head_hair', face: 'face_round', top: 'top_sweater', legs: 'legs_checked' },
  { head: 'head_curls', face: 'face_cateye', top: 'top_sweater', legs: 'legs_capri' },
  { head: 'head_fedora', face: 'face_beard', top: 'top_coat', legs: 'legs_trousers' },
  { head: 'head_quiff', face: 'face_stubble', top: 'top_braces', legs: 'legs_checked' },
  { head: 'head_pillbox', face: 'face_eyeshadow', top: 'top_jacket', legs: 'legs_fullskirt' },
  { head: 'head_fedora', face: 'face_monocle', top: 'top_suit', legs: 'legs_trousers' },
  { head: 'head_quiff', face: 'face_goatee', top: 'top_sweater', legs: 'legs_slacks' },
  { head: 'head_hair', face: 'face_sideburns', top: 'top_braces', legs: 'legs_trousers' },
  { head: 'head_fedora', face: 'face_patch', top: 'top_coat', legs: 'legs_slacks' },
  { head: 'head_quiff', face: 'face_plaster', top: 'top_sweater', legs: 'legs_capri' },
  { head: 'head_curls', face: 'face_halfmoon', top: 'top_jacket', legs: 'legs_skirt' },
  { head: 'head_bob', face: 'face_liner', top: 'top_coat', legs: 'legs_fullskirt' },
  { head: 'head_pillbox', face: 'face_dimples', top: 'top_blouse', legs: 'legs_capri' },
];
const EACH = 2;                                  // seconds in each mood
const HEAD = 26, NAME = 13, GAP = 6, FOOT = 44;  // game pixels kept for words
const STATION = 393 / 6.2;                       // game pixels in a metre in the view of the station on an iPhone 15
const ROWS = 4;                                  // rows of close-ups, four to a row
const CLOSE = 3;                                 // the close-ups are this many times that size

const canvas = document.getElementById('c'), wrap = document.getElementById('wrap');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1); renderer.autoClear = false;
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const people = WHO.map((o) => { const t = makeTraveller({ ...o }); t.group.visible = false; scene.add(t.group); return { t, blinkIn: 1 + 3 * Math.random() }; });
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);

let gw = 393, gh = 852, cw = 98, ch = 104, bh = 120;
const labels = []; let moodLabel = null;
function label(cls, text) { const d = document.createElement('div'); d.className = cls; d.textContent = text; wrap.appendChild(d); labels.push(d); return d; }
function layout() {
  const dpr = window.devicePixelRatio || 1, pw = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  const desk = innerWidth / innerHeight > 0.7;
  let scale;
  if (!desk) { scale = Math.max(1, Math.floor(pw / 360)); gw = Math.floor(pw / scale); }
  else { gw = 393; scale = Math.max(1, Math.floor(Math.min(pw / gw, ph / 852))); }   // on a computer: the iPhone 15's picture, as large as fits in whole pixels
  cw = Math.floor(gw / 4);
  gh = HEAD + ROWS * (ch + NAME) + GAP + NAME + 2 * bh + FOOT;
  renderer.setSize(gw, gh, false);
  const k = scale / dpr;
  canvas.style.width = wrap.style.width = gw * k + 'px'; canvas.style.height = wrap.style.height = gh * k + 'px';
  for (const d of labels) d.remove(); labels.length = 0;
  const put = (d, x, y, w) => { d.style.left = x * k + 'px'; d.style.top = y * k + 'px'; if (w) d.style.width = w * k + 'px'; return d; };
  moodLabel = put(label('lab', ''), 0, 3, gw); moodLabel.id = 'mood';
  WHO.forEach((o, i) => put(label('lab name', PARTS[o.face].name), (i % 4) * cw, HEAD + (i >> 2) * (ch + NAME) + ch, cw));
  put(label('lab name', 'The same sixteen at the size they have in the station'), 0, HEAD + ROWS * (ch + NAME) + GAP, gw);
  const help = put(label('lab', 'All sixteen change mood together every two seconds, and blink. On an iPhone 15 each game pixel is 3 x 3 real pixels. The big faces are 3 times the size they have in the station.'), 4, gh - FOOT + 4, gw - 8); help.id = 'help';
}
layout(); addEventListener('resize', layout);

function show(t, vx, vy, w, h, perMetre, lookY) {            // (vy from the top)
  renderer.setViewport(vx, gh - vy - h, w, h); renderer.setScissor(vx, gh - vy - h, w, h);
  camera.left = -w / 2 / perMetre; camera.right = w / 2 / perMetre; camera.top = h / 2 / perMetre; camera.bottom = -h / 2 / perMetre; camera.updateProjectionMatrix();
  camera.position.set(0, lookY + 0.6, 20); camera.lookAt(0, lookY, 0);
  t.group.visible = true; renderer.render(scene, camera); t.group.visible = false;
}
let clock = 0, last = performance.now();
function step(dt) {
  clock += dt;
  const mood = MOODS[Math.floor(clock / EACH) % MOODS.length];
  if (moodLabel && moodLabel.textContent !== mood) moodLabel.textContent = mood;
  for (const p of people) {
    p.blinkIn -= dt; if (p.blinkIn < -0.12) p.blinkIn = 2 + 4 * Math.random();
    p.t.setFace(mood, p.blinkIn < 0);
  }
}
function draw() {
  renderer.setScissorTest(false); renderer.setClearColor(0xd9c7a3); renderer.clear(); renderer.setScissorTest(true);
  people.forEach((p, i) => show(p.t, (i % 4) * cw, HEAD + (i >> 2) * (ch + NAME), cw, ch, STATION * CLOSE, 1.44));
  const bw = Math.floor(gw / 8), by = HEAD + ROWS * (ch + NAME) + GAP + NAME;
  people.forEach((p, i) => show(p.t, (i % 8) * bw, by + (i >> 3) * bh, bw, bh, STATION, 0.93));
}
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__faces = { people, step, draw, size: () => ({ gw, gh, cw, ch }), at: (s) => { clock = s; } };
