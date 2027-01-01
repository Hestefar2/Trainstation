// A small page for looking at the Traveller and his parts from every side.
import * as T from './vendor/three.module.js';
import { makeTraveller, SETS, PARTS, SLOTS, FACES, randomOutfit, travellerMayWear } from './traveller.js';

const canvas = document.getElementById('view');
const renderer = new T.WebGLRenderer({ canvas, antialias: false });
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 0.1, 100);
camera.position.set(0, 1.2, 7.4);
camera.lookAt(0, 0.8, 0);

// floor: station tiles, drawn pixel by pixel
const tile = document.createElement('canvas'); tile.width = tile.height = 32;
const tg = tile.getContext('2d');
for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  const light = ((x >> 4) + (y >> 4)) % 2 === 0, n = Math.random() * 12 - 6;
  tg.fillStyle = `rgb(${(light ? [203, 186, 152] : [178, 153, 121]).map((v) => (v + n) | 0)})`; tg.fillRect(x, y, 1, 1);
}
const tiles = new T.CanvasTexture(tile);
tiles.colorSpace = T.SRGBColorSpace; tiles.magFilter = tiles.minFilter = T.NearestFilter; tiles.generateMipmaps = false;
tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(20, 20);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshLambertMaterial({ map: tiles }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// three travellers side by side. Each one is an outfit: one part per slot.
const shadowGeo = new T.CircleGeometry(0.24, 8);
const shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
const row = new T.Group();
scene.add(row);
let outfits = SETS.map((s, i) => ({ ...s, face: FACES[3 + i] }));   // opens on the newest faces
let shown = [];
function show() {
  row.clear();
  shown = outfits.map((outfit, i) => {
    const t = makeTraveller(outfit);
    const s = new T.Mesh(shadowGeo, shadowMat);
    s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1);
    t.group.add(s);
    t.group.position.x = (i - 1) * 0.66;
    row.add(t.group);
    return t;
  });
  const names = document.getElementById('names');
  names.textContent = '';
  outfits.forEach((o) => {
    const col = document.createElement('div');
    const who = document.createElement('b');
    who.textContent = travellerMayWear(o) ? 'Traveller or player' : 'Player only';
    col.appendChild(who);
    for (const k of SLOTS) {
      const part = PARTS[o[k]], t = part.tags;
      const p = document.createElement('p');
      const n = document.createElement('span'); n.className = 'part'; n.textContent = part.name;
      const g = document.createElement('span'); g.className = 'g ' + t.gender; g.textContent = t.gender;
      const tg = document.createElement('span'); tg.className = 'tags'; tg.textContent = [...t.has, ...t.colors].join(', ');
      p.append(n, ' ', g, document.createElement('br'), tg);
      col.appendChild(p);
    }
    names.appendChild(col);
  });
  const tris = shown.map((t) => t.triangles);
  document.getElementById('facts').textContent = `${Math.min(...tris)} to ${Math.max(...tris)} triangles each`;
}
show();
// Travellers never mix female and male parts. Players can wear anything.
document.getElementById('mix').addEventListener('click', () => { outfits = [0, 1, 2].map(() => randomOutfit(true)); show(); });
document.getElementById('mixp').addEventListener('click', () => { outfits = [0, 1, 2].map(() => randomOutfit(false)); show(); });
document.getElementById('sets').addEventListener('click', () => { outfits = SETS.map((s) => ({ ...s })); show(); });
// the three sets again, wearing faces 4 to 6 (each on a body of a fitting gender)
document.getElementById('faces').addEventListener('click', () => { outfits = SETS.map((s, i) => ({ ...s, face: FACES[3 + i] })); show(); });

let yaw = -0.5, dragging = false, lastX = 0, pixels = true;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (dragging) { yaw += (e.clientX - lastX) * 0.012; lastX = e.clientX; } });
canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });
for (const b of document.querySelectorAll('[data-yaw]')) b.addEventListener('click', () => { yaw = +b.dataset.yaw; });
const pixelBtn = document.getElementById('pixels');
pixelBtn.addEventListener('click', () => { pixels = !pixels; pixelBtn.textContent = pixels ? 'Pixels: on' : 'Pixels: off'; resize(); });

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const iw = pixels ? 256 : Math.round(w * Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(iw, Math.round((iw * h) / w), false);
  canvas.style.imageRendering = pixels ? 'pixelated' : 'auto';
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function frame() {
  for (const t of shown) t.group.rotation.y = yaw;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
window.__viewer = { setYaw: (v) => { yaw = v; }, setMove() {} };
