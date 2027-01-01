// A small page for looking at the Traveller: turn him, play his animations, and see a crowd.
import * as T from './vendor/three.module.js';
import { makeTraveller, ANIMATIONS, ATLAS } from './traveller.js';

const canvas = document.getElementById('view');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xb59a7a, 2.1));
const sun = new T.DirectionalLight(0xfff1d6, 1.9);
sun.position.set(-3, 6, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 0.1, 100);

// floor: station tiles, drawn pixel by pixel
function tiles() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const light = ((x >> 4) + (y >> 4)) % 2 === 0, n = Math.random() * 14 - 7;
    const base = light ? [203, 186, 152] : [176, 150, 118];
    g.fillStyle = `rgb(${base.map((v) => (v + n) | 0)})`; g.fillRect(x, y, 1, 1);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(20, 20);
  return t;
}
const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshLambertMaterial({ map: tiles() }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const shadowGeo = new T.CircleGeometry(0.26, 10);
const shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });
function withShadow(tr) {
  const s = new T.Mesh(shadowGeo, shadowMat);
  s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.8, 1);
  tr.group.add(s);
  return tr;
}

// a bench for the sitting pose
const bench = new T.Mesh(new T.BoxGeometry(0.9, 0.22, 0.34), new T.MeshLambertMaterial({ color: 0x7a4a2c, flatShading: true }));
bench.position.set(0, 0.11, -0.13);
bench.visible = false;

// ---- one traveller
const hero = withShadow(makeTraveller());
hero.group.add(bench);
hero.group.rotation.y = -0.45;
scene.add(hero.group);

// ---- the crowd: 60 copies, to check that a full station runs smoothly
const crowd = [];
const crowdGroup = new T.Group();
crowdGroup.visible = false;
scene.add(crowdGroup);
function buildCrowd() {
  const moves = ['idle', 'idle', 'walk', 'wave', 'cheer', 'give', 'run', 'jump'];
  for (let i = 0; i < 60; i++) {
    const t = withShadow(makeTraveller());
    const col = i % 6, row = (i / 6) | 0;
    t.group.position.set((col - 2.5) * 0.85 + (Math.random() - 0.5) * 0.3, 0, -row * 0.95 + (Math.random() - 0.5) * 0.3);
    t.group.rotation.y = (Math.random() - 0.5) * 2.2;
    t.play(moves[(Math.random() * moves.length) | 0], 0);
    t.mixer.setTime(Math.random() * 3);
    crowdGroup.add(t.group);
    crowd.push(t);
  }
}

// ---- controls
let mode = 'one', current = 'idle';
const bar = document.getElementById('moves');
const label = (s) => s[0].toUpperCase() + s.slice(1);
for (const name of ANIMATIONS) {
  const b = document.createElement('button');
  b.textContent = name === 'give' ? 'Hand over' : label(name);
  b.dataset.move = name;
  b.addEventListener('click', () => setMove(name));
  bar.appendChild(b);
}
function setMove(name) {
  current = name;
  hero.play(name);
  bench.visible = name === 'sit';
  for (const b of bar.children) b.classList.toggle('on', b.dataset.move === name);
}
const crowdBtn = document.getElementById('crowd');
crowdBtn.addEventListener('click', () => {
  mode = mode === 'one' ? 'crowd' : 'one';
  if (mode === 'crowd' && !crowd.length) buildCrowd();
  crowdGroup.visible = mode === 'crowd';
  hero.group.visible = mode === 'one';
  bar.style.visibility = mode === 'one' ? 'visible' : 'hidden';
  crowdBtn.textContent = mode === 'one' ? 'Show a crowd of 60' : 'Back to one traveller';
  place();
});
const pixelBtn = document.getElementById('pixels');
let pixels = true;
pixelBtn.addEventListener('click', () => { pixels = !pixels; pixelBtn.textContent = pixels ? 'Pixels: on' : 'Pixels: off'; resize(); });

let dragging = false, lastX = 0, yaw = -0.45, crowdYaw = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const d = (e.clientX - lastX) * 0.012; lastX = e.clientX;
  if (mode === 'one') yaw += d; else crowdYaw += d * 0.4;
});
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });

function place() {
  if (mode === 'one') { camera.position.set(0, 1.0, 3.7); camera.lookAt(0, 0.68, 0); }
  else { camera.position.set(0, 8.5, 11.5); camera.lookAt(0, 0.2, -4.0); }
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const iw = pixels ? 256 : Math.round(w * Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(iw, Math.round((iw * h) / w), false);
  canvas.style.imageRendering = pixels ? 'pixelated' : 'auto';
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize(); place(); setMove('idle');

// the painted texture, shown as it is, so the pixel art can be judged on its own
const tex = document.getElementById('texture');
tex.width = tex.height = ATLAS;
tex.getContext('2d').drawImage(hero.canvas, 0, 0);
document.getElementById('facts').textContent =
  `${hero.triangles} triangles, one ${ATLAS} x ${ATLAS} texture, 16 bones`;

const clock = new T.Clock(), fps = document.getElementById('fps');
let frames = 0, since = 0;
function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  if (mode === 'one') { hero.mixer.update(dt); hero.group.rotation.y = yaw; }
  else { for (const t of crowd) t.mixer.update(dt); crowdGroup.rotation.y = crowdYaw; }
  renderer.render(scene, camera);
  frames++; since += dt;
  if (since >= 0.5) { fps.textContent = `${Math.round(frames / since)} frames per second`; frames = 0; since = 0; }
  requestAnimationFrame(frame);
}
frame();
window.__viewer = { setMove, hero, setYaw: (v) => { yaw = v; } };
