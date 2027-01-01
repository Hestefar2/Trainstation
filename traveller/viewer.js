// A small page for looking at the Traveller model from every side.
import * as T from './vendor/three.module.js';
import { makeTraveller, ATLAS } from './traveller.js';

const canvas = document.getElementById('view');
const renderer = new T.WebGLRenderer({ canvas, antialias: false });
const scene = new T.Scene();
scene.background = new T.Color(0xd9c7a3);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(-4, 5, 5);
scene.add(sun);
const camera = new T.PerspectiveCamera(30, 0.5, 0.1, 100);
camera.position.set(0, 0.95, 3.5);
camera.lookAt(0, 0.62, 0);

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

const hero = makeTraveller();
const shadow = new T.Mesh(new T.CircleGeometry(0.27, 8), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.006; shadow.scale.set(1, 0.75, 1);
hero.group.add(shadow);
scene.add(hero.group);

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

const tex = document.getElementById('texture');
tex.width = tex.height = ATLAS;
tex.getContext('2d').drawImage(hero.canvas, 0, 0);
document.getElementById('facts').textContent = `${hero.triangles} triangles, one ${ATLAS} x ${ATLAS} texture`;

function frame() {
  hero.group.rotation.y = yaw;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
window.__viewer = { setYaw: (v) => { yaw = v; }, setMove() {} };
