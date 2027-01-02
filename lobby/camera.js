// The lobby camera Jonas chose ("Use 2."): the rulebook LOBBY.md, section 3b.
// It looks down 35 degrees from 45 metres away, through a long lens that shows 6.3 metres across on every phone.
// The camera never turns and never changes its lens. It only moves: (x, z) is the point on the ground in the middle of
// the screen. That is what makes the lobby one world that can be panned over without a seam.
export const ACROSS = 6.3, DOWN = 35 * Math.PI / 180, LENS = 8 * Math.PI / 180;
const half = Math.tan(LENS / 2);
export const DIST = ACROSS / 2 / half;                       // 45 metres
export function aimLobbyCamera(camera, aspect, x = 0, z = 0) {
  camera.aspect = aspect; camera.fov = 2 * Math.atan(half / aspect) * 180 / Math.PI; camera.near = DIST - 30; camera.far = DIST + 60;
  camera.position.set(x, DIST * Math.sin(DOWN), z + DIST * Math.cos(DOWN)); camera.lookAt(x, 0, z);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
// How many metres of ground one game pixel is, going up the screen, on a screen `width` game pixels wide.
export const groundPerPixel = (width) => ACROSS / width / Math.sin(DOWN);
