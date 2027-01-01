// Going through a door. The move Jonas picked: the door flies to the camera, opens, and its frame passes the edges
// of the screen. Here it is one unbroken movement:
//
//   the door sets off gently, gets up to speed, and keeps that speed until it is past the camera. It never waits;
//   on the way it slides to the middle of the screen and turns to face the camera;
//   its two leaves swing open towards you while it comes, and through the opening you see the room;
//   the room itself drifts a little closer and comes to rest just as the frame leaves the screen.
//
// Leaving is the same film backwards, so the door slows down into its place on the wall. Half a second each way.
//
// The door can be anywhere: on any wall, at any place on the screen, near or far. Where it starts from is worked
// out from the door and the camera on every frame of the move, so the camera may move while it plays.
//
// While it flies, the door is drawn in front of everything else outside: a roof or a figure that stands between the
// door and the camera does not hide it. (So hide the figure who goes in at the moment the move starts, and show the
// one who comes out when it is over.)
//
// How the room gets into the opening: every frame of the move, the room is drawn first into a picture of its own,
// the size of the screen. The sheet that fills the door's opening then shows that picture pixel for pixel, wherever
// the sheet happens to be on the screen. It works like a green screen. So the room is never squeezed into the
// door, and the last frame of the move is exactly the first frame of the room.
//
//   const t = new DoorTransition({ renderer, door, outside: { scene, camera }, inside: { scene, camera } });
//   t.setSize(width, height)      the size of the game picture in pixels. Call it again when that changes
//   t.prepare()                   once both scenes are built: gets everything ready, so the first move does not stutter
//   t.enter()  t.leave()          start the move. Each gives a promise that is kept when the move is over
//   t.update(seconds)             every frame
//   t.render()                    every frame, instead of renderer.render: draws outside, the move, or the room
//   t.state                       'outside', 'entering', 'inside' or 'leaving'
//   t.progress                    0 is outside, 1 is inside
//   t.duration = 0.5              seconds
//   t.push = 0.45                 how far back the room starts from, in metres. 0 keeps the room still
//
// Both cameras are perspective cameras. Nothing new is made from one frame to the next.
import * as T from '../traveller/vendor/three.module.js';

const clamp = (t) => Math.max(0, Math.min(1, t));
const between = (u, a, b) => clamp((u - a) / (b - a));
// from rest to rest, with no jolt at either end
const glide = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const swing = (t) => t * t * (3 - 2 * t);               // the same, but quicker off the mark
// from rest up to full speed by `a`, and then at that speed to the end
const setOff = (t, a) => (t < a ? (t * t) / (2 * a) : t - a / 2) / (1 - a / 2);
// at full speed from the start, and gently to rest
const settle = (t) => 1 - (1 - t) * (1 - t) * (1 - t);

// When each part of the move runs, as a share of the whole. They overlap on purpose.
const UP_TO_SPEED = 0.24;         // the door is at full speed after this much of the move
const CENTRE = [0, 0.6];          // it slides to the middle of the screen and turns to face the camera
const OPEN = [0.02, 0.62];        // the leaves swing open
const ROOM = [0.08, 1];           // the room drifts closer
const WIDE_OPEN = 1.75;           // the leaves, in radians: about 100 degrees
const PAST = 1.14;                // at the end the opening is this much larger than the screen
const FLYING = 31;                // the layer the door is on while it flies, so it can be drawn after everything else

export class DoorTransition {
  constructor({ renderer, door, outside, inside, duration = 0.5, push = 0.45 }) {
    this.renderer = renderer; this.door = door; this.outside = outside; this.inside = inside;
    this.duration = duration; this.push = push; this.state = 'outside'; this.progress = 0;
    this.done = null;
    // The picture of the room. Its colours are kept the way the screen keeps them, so that what is seen through
    // the door is, pixel for pixel, what is seen when the room is drawn directly.
    this.picture = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
    this.picture.texture.colorSpace = T.SRGBColorSpace;
    this.sheet = new T.ShaderMaterial({
      uniforms: { map: { value: this.picture.texture }, size: { value: new T.Vector2(4, 4) } },
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform vec2 size; void main() { gl_FragColor = texture2D(map, gl_FragCoord.xy / size); \n#include <colorspace_fragment>\n }',
    });
    this.idleSheet = door.portal.material;
    // where the door rests: its place on the screen, how far away it is, and which way it is turned
    this.rest = { x: 0, y: 0, depth: 1, turn: new T.Quaternion(), groupTurn: new T.Quaternion() };
    this.facing = new T.Quaternion();                 // turned to face the camera
    this.endDepth = 1;
    this.near = outside.camera.near;                  // the outside camera's own near distance, kept during a move
    this.roomHome = inside.camera.position.clone(); this.roomAhead = new T.Vector3();   // where the room's camera belongs
    this.parts = []; door.body.traverse((o) => this.parts.push(o));
    this.partLayers = this.parts.map((o) => o.layers.mask); this.camLayers = 0;
    this.v = new T.Vector3(); this.q = new T.Quaternion(); this.m = new T.Matrix4(); this.size = new T.Vector2(4, 4);
  }

  setSize(w, h) { this.size.set(w, h); this.picture.setSize(w, h); this.sheet.uniforms.size.value.set(w, h); }

  // Builds the shaders and loads the pictures both scenes need, so none of that happens in the middle of a move.
  // Call it once, when the scenes are built and setSize has been called.
  prepare() {
    const { renderer, door } = this, target = renderer.getRenderTarget();
    door.portal.material = this.sheet;
    renderer.compile(this.outside.scene, this.outside.camera);
    door.portal.material = this.idleSheet;
    renderer.compile(this.inside.scene, this.inside.camera);
    renderer.setRenderTarget(this.picture);
    renderer.render(this.inside.scene, this.inside.camera);
    renderer.setRenderTarget(target);
  }

  enter() { return this.start('entering'); }
  leave() { return this.start('leaving'); }
  start(state) {
    if (this.state === 'entering' || this.state === 'leaving') return Promise.resolve(false);
    if ((state === 'entering') !== (this.state === 'outside')) return Promise.resolve(false);
    const out = this.outside.camera, room = this.inside.camera;
    this.near = out.near;
    this.roomHome.copy(room.position); room.getWorldDirection(this.roomAhead);
    this.state = state;
    this.door.portal.material = this.sheet;
    // the door goes on a layer of its own, and the lights outside shine on that layer too
    this.camLayers = out.layers.mask;
    for (const o of this.parts) o.layers.set(FLYING);
    this.outside.scene.traverse((o) => { if (o.isLight) o.layers.enable(FLYING); });
    this.pose(this.progress);
    return new Promise((resolve) => { this.done = resolve; });
  }

  update(dt) {
    if (this.state !== 'entering' && this.state !== 'leaving') return;
    const step = dt / this.duration;
    this.progress = clamp(this.progress + (this.state === 'entering' ? step : -step));
    if (this.state === 'entering' && this.progress >= 1) this.finish('inside');
    else if (this.state === 'leaving' && this.progress <= 0) this.finish('outside');
    else this.pose(this.progress);
  }
  finish(state) {
    const { door } = this, out = this.outside.camera;
    this.state = state; this.progress = state === 'inside' ? 1 : 0;
    door.body.position.copy(door.home); door.body.quaternion.identity(); door.setOpen(0);
    door.portal.material = this.idleSheet;
    for (let i = 0; i < this.parts.length; i++) this.parts[i].layers.mask = this.partLayers[i];
    this.inside.camera.position.copy(this.roomHome);
    if (out.near !== this.near) { out.near = this.near; out.updateProjectionMatrix(); }
    const done = this.done; this.done = null;
    if (done) done(true);
  }

  // Where the door rests, seen by the outside camera as it is now, and how near it has to come.
  measure() {
    const { door, rest, v } = this, cam = this.outside.camera;
    door.group.updateWorldMatrix(true, false); cam.updateWorldMatrix(true, false);
    door.group.getWorldQuaternion(rest.groupTurn); rest.turn.copy(rest.groupTurn);
    cam.getWorldQuaternion(this.facing);
    v.copy(door.home).applyMatrix4(door.group.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
    const ty = Math.tan((cam.fov * Math.PI) / 360), tx = ty * cam.aspect;
    rest.depth = Math.max(1e-3, -v.z);
    rest.x = v.x / (rest.depth * tx); rest.y = v.y / (rest.depth * ty);
    // At the end the opening is wider and taller than the screen, whatever the shape of the screen.
    const cover = Math.max(1, (door.openW / door.openH) * (this.size.y / this.size.x));
    this.endDepth = door.openW / (cover * PAST * 2 * tx);
    // The open leaves reach out towards the camera: it has to see that near while the move plays.
    const near = Math.min(this.near, Math.max(0.05, (this.endDepth - door.reach) * 0.8));
    if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
    this.tx = tx; this.ty = ty;
  }

  // Puts the door, its leaves and the room where they belong at this point of the move.
  // u = 0: the door is shut on its wall. u = 1: it is past the camera.
  pose(u) {
    this.measure();
    const { door, rest, v, q, m } = this, cam = this.outside.camera;
    const slide = glide(between(u, CENTRE[0], CENTRE[1]));
    // Size on the screen goes as one over the distance. The distance shrinks by the same share every moment, so
    // the door grows evenly all the way: it does not seem to brake as it gets near.
    const depth = rest.depth * Math.pow(this.endDepth / rest.depth, setOff(u, UP_TO_SPEED));
    v.set(rest.x * (1 - slide) * depth * this.tx, rest.y * (1 - slide) * depth * this.ty, -depth).applyMatrix4(cam.matrixWorld);
    // from the world into the place the door group gives its children
    door.body.position.copy(v).applyMatrix4(m.copy(door.group.matrixWorld).invert());
    q.copy(rest.turn).slerp(this.facing, slide);
    door.body.quaternion.copy(rest.groupTurn).invert().multiply(q);
    door.setOpen(WIDE_OPEN * swing(between(u, OPEN[0], OPEN[1])));
    // the room: it starts a little further away, and is home when the move ends
    const back = this.push * (1 - settle(between(u, ROOM[0], ROOM[1])));
    this.inside.camera.position.copy(this.roomHome).addScaledVector(this.roomAhead, -back);
  }

  render() {
    const { renderer } = this;
    if (this.state === 'inside') { renderer.render(this.inside.scene, this.inside.camera); return; }
    const { scene, camera } = this.outside;
    if (this.state === 'outside') { renderer.render(scene, camera); return; }
    const target = renderer.getRenderTarget(), auto = renderer.autoClear;
    renderer.setRenderTarget(this.picture);
    renderer.render(this.inside.scene, this.inside.camera);
    renderer.setRenderTarget(target);
    camera.layers.mask = this.camLayers & ~(1 << FLYING);      // the world outside, without the door
    renderer.render(scene, camera);
    const sky = scene.background;                              // and the door, in front of all of it:
    scene.background = null; renderer.autoClear = false;       // nothing that is drawn already is wiped out,
    renderer.clearDepth();                                     // only how far away it was
    camera.layers.set(FLYING);
    renderer.render(scene, camera);
    scene.background = sky; renderer.autoClear = auto; camera.layers.mask = this.camLayers;
  }

  dispose() { this.picture.dispose(); this.sheet.dispose(); }
}
