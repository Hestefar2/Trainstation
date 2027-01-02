// Draws one traveller, as he is posed now, from several sides next to each other in one canvas.
import * as T from '../vendor/three.module.js';
export function look(t, { yaws = [0, -1.57, 3.14, 1.57], y0 = -0.05, y1 = 1.85, w = 400, h = 560, tilt = 0.1, mark = null, floor = true } = {}) {
  const canvas = document.createElement('canvas'); document.body.style.margin = '0'; document.body.appendChild(canvas);
  const r = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w * yaws.length, h, false); r.setScissorTest(true);
  const scene = new T.Scene(); scene.background = new T.Color(0xd9c7a3);
  scene.add(new T.HemisphereLight(0xffffff, 0xa88f70, 1.9));
  const sun = new T.DirectionalLight(0xfff1d6, 2.2); scene.add(sun);
  if (floor) { const f = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshBasicMaterial({ color: 0xb8a078 })); f.rotation.x = -Math.PI / 2; scene.add(f); }
  scene.add(t.group);
  if (mark) { const m = new T.Mesh(new T.SphereGeometry(0.012, 6, 4), new T.MeshBasicMaterial({ color: 0xff00ff, depthTest: false })); m.position.set(mark[0], mark[1], mark[2]); m.renderOrder = 9; scene.add(m); }
  const hh = (y1 - y0) / 2, hw = (hh * w) / h, cam = new T.OrthographicCamera(-hw, hw, hh, -hh, 0.1, 50);
  const at = t.group.position, f = t.group.rotation.y, mid = (y0 + y1) / 2;
  yaws.forEach((yaw, i) => {
    const a = f + yaw;                                   // yaw 0: from in front of him.  -1.57: from his right.  1.57: from his left.  3.14: from behind
    cam.position.set(at.x + 8 * Math.sin(a) * Math.cos(tilt), mid + 8 * Math.sin(tilt), at.z + 8 * Math.cos(a) * Math.cos(tilt)); cam.lookAt(at.x, mid, at.z);
    sun.position.set(cam.position.x - 4 * Math.cos(a), cam.position.y + 5, cam.position.z + 4 * Math.sin(a));
    r.setViewport(i * w, 0, w, h); r.setScissor(i * w, 0, w, h); r.render(scene, cam);
  });
  return canvas;
}
