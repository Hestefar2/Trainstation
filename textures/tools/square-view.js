// The try-out scene behind the square floor pictures. It needs three.js and the traveller code beside it, and
// ground/square-floor.png as floor.png; it is kept as a record of the camera and the scale, not as part of the game.
// The floor of the square under the 60 travellers, seen exactly as in the traveller test (lowres.js, "Sixty").
let _s = 11; Math.random = () => { _s = (_s * 16807) % 2147483647; return _s / 2147483647; };
import * as T from './vendor/three.module.js';
import { makeTraveller, randomOutfit } from './traveller.js';
const q = new URLSearchParams(location.search), W = +q.get('w') || 393, H = +q.get('h') || 852, crowd = q.get('crowd') !== '0';
const renderer = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
const scene = new T.Scene(); scene.background = new T.Color(0x9cc3dd);
scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
const sun = new T.DirectionalLight(0xfff1d6, 2.2); sun.position.set(-4, 5, 5); scene.add(sun);
const camera = new T.PerspectiveCamera(44, W / H, 1, 90);
const dist = 3.1 / (Math.tan((22 * Math.PI) / 180) * camera.aspect);
camera.position.set(0, dist * 0.55, dist * 0.85); camera.lookAt(0, -0.6, 0);
const tex = await new T.TextureLoader().loadAsync('floor.png?' + Date.now());
tex.colorSpace = T.SRGBColorSpace; tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false;
const floor = new T.Mesh(new T.PlaneGeometry(24, 40), new T.MeshBasicMaterial({ map: tex }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -10); scene.add(floor);
const shadowGeo = new T.CircleGeometry(0.24, 8), shadowMat = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false });
if (crowd) for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) {
  const t = makeTraveller(randomOutfit(true));
  const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.y = 0.006; s.scale.set(1, 0.75, 1); t.group.add(s);
  t.group.position.set((c - 2.5) * 0.85 + (Math.random() - 0.5) * 0.4, 0, (r - 4.5) * 0.85 + (Math.random() - 0.5) * 0.4);
  t.group.rotation.y = (Math.random() - 0.5) * 2.4; scene.add(t.group);
}
renderer.render(scene, camera);
window.png = renderer.domElement.toDataURL('image/png'); window.done = true;
