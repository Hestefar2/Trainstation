// The lobby camera Jonas chose ("Use 2."): LOBBY.md, section 3b. 35 degrees down, 45 metres away, a long lens that shows 6.3 metres across on every phone.
const WIDE = 6.3, half = Math.tan(8 * Math.PI / 180 / 2), DIST = WIDE / 2 / half, DOWN = 35 * Math.PI / 180;
// x, y and z: the point in the middle of the picture. wide: how many metres across. Less than 6.3 is the same view from the same place, only enlarged.
export function lobbyCamera(camera, aspect, { x = 0, y = 0, z = 0, wide = WIDE } = {}) {
  camera.aspect = aspect; camera.fov = 2 * Math.atan(half * wide / WIDE / aspect) * 180 / Math.PI; camera.near = DIST - 30; camera.far = DIST + 60;
  camera.position.set(x, y + DIST * Math.sin(DOWN), z + DIST * Math.cos(DOWN)); camera.lookAt(x, y, z); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
