// The gust of wind that is left behind when a traveller dashes off. It plays once (0.4 s) and is gone.
//
//   import { makeGust } from './sprites/gust/gust.js';
//   const gust = await makeGust(T, new URL('./sprites/gust/gust.png', import.meta.url).href);
//   scene.add(gust.mesh);
//   gust.play(x, z, dirX, dirZ, camera);   // at the moment he sets off: where he stands, and which way he runs
//   gust.update(dt, camera);               // every frame
//
// The sheet has 8 frames across, and two kinds of gust with 16 directions each down (see gust.json). One of the two
// kinds is picked at random each time. The sprite always faces the camera and is
// never turned: the row that fits the direction of the run on the screen is picked instead.
export const GUST = { frames: 8, directions: 16, kinds: 2, frameTime: 0.05, metres: 1.5, height: 0.6, behind: 0.2 };

export async function makeGust(T, url) {
  const map = await new T.TextureLoader().loadAsync(url);
  map.colorSpace = T.SRGBColorSpace; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false;
  const ROWS = GUST.kinds * GUST.directions; map.repeat.set(1 / GUST.frames, 1 / ROWS);
  const mesh = new T.Mesh(new T.PlaneGeometry(GUST.metres, GUST.metres),
    new T.MeshBasicMaterial({ map, alphaTest: 0.5, fog: false }));
  mesh.visible = false; mesh.renderOrder = 5;
  const a = new T.Vector3(), b = new T.Vector3();
  let time = 0, row = 0, kind = 0;
  function show() {
    const f = Math.min(GUST.frames - 1, Math.floor(time / GUST.frameTime));
    map.offset.set(f / GUST.frames, 1 - (kind * GUST.directions + row + 1) / ROWS);
  }
  return {
    mesh,
    get playing() { return mesh.visible; },
    play(x, z, dirX, dirZ, camera) {
      const n = Math.hypot(dirX, dirZ) || 1; dirX /= n; dirZ /= n;
      mesh.position.set(x - dirX * GUST.behind, GUST.height, z - dirZ * GUST.behind);
      // which way the run points on the screen
      a.set(x, GUST.height, z).project(camera); b.set(x + dirX * 0.5, GUST.height, z + dirZ * 0.5).project(camera);
      const angle = Math.atan2(b.y - a.y, (b.x - a.x) * camera.aspect);
      row = ((Math.round(angle / (2 * Math.PI / GUST.directions)) % GUST.directions) + GUST.directions) % GUST.directions;
      mesh.quaternion.copy(camera.quaternion);
      kind = Math.floor(Math.random() * GUST.kinds);      // one of the two kinds, so it is not the same every time
      time = 0; mesh.visible = true; show();
    },
    update(dt, camera) {
      if (!mesh.visible) return;
      time += dt;
      if (time >= GUST.frames * GUST.frameTime) { mesh.visible = false; return; }
      if (camera) mesh.quaternion.copy(camera.quaternion);
      show();
    },
  };
}
