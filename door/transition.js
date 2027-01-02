// Going through a door. The move Jonas picked: the door flies to the camera, opens, and its frame passes the edges
// of the screen. Here it is one unbroken movement:
//
//   the door starts from rest and gathers speed all the way, a little at first and most at the end, until it is
//       past the camera. It never waits;
//   it does not head straight for the middle of the screen. It runs on a curved track: it bows out to one side
//       and sweeps into the middle in an arc, and as it goes it turns and leans a little into the curve, like
//       something swung round on an arm. By the time it is in the middle it faces the camera squarely;
//   its two leaves swing open towards you while it comes, and through the opening you see the room;
//   the room itself drifts a little closer and comes to rest just as the frame leaves the screen.
//
// Leaving is the same film backwards, so the door slows down into its place on the wall. Half a second each way.
// Only the leaves differ: on the way out they stay open. The door lands on its wall wide open, with the room
// still showing through it, so whoever comes out is seen walking out of the room. Then the leaves swing shut
// behind him, and only then is the move over (another half second, in which he can already be sent about).
//
// The door can be anywhere: on any wall, at any place on the screen, near or far. Where it starts from is worked
// out from the door and the camera on every frame of the move, so the camera may move while it plays.
//
// While it flies, the door is drawn in front of everything else outside: a roof or a figure that stands between the
// door and the camera does not hide it. (So hide the figure who goes in before the door covers him.) Once it has
// landed on the way out it is an ordinary thing in the world again, and a figure in front of it is drawn in front.
//
// How the room gets into the opening: every frame of the move, the room is drawn first into a picture of its own,
// the size of the screen. The sheet that fills the door's opening then shows that picture pixel for pixel, wherever
// the sheet happens to be on the screen. It works like a green screen. So the room is never squeezed into the
// door, and the last frame of the move is exactly the first frame of the room.
//
//   const t = new DoorTransition({ renderer, door, outside: { scene, camera }, inside: { scene, camera } });
//   t.setSize(width, height)      the size of the game picture in pixels. Call it again when that changes
//   t.prepare()                   once both scenes are built: gets everything ready, so the first move does not stutter
//   t.enter()  t.leave(landed)    start the move. Each gives a promise that is kept when the move is over.
//                                 `landed`, if given, is called when the door is back on its wall, still open:
//                                 that is the moment to show the figure who comes out, in the doorway
//   t.landed                      true from that moment until the leaves have shut
//   t.setThrough(object)          while the door moves or is landed: this figure is "green-screened" into the
//                                 door. He is drawn only inside the opening, on top of the picture of the room,
//                                 wherever he really stands, so he is part of what is seen in the door. He may be
//                                 a child of door.body, and then he rides with the door. setThrough(null) lets
//                                 him go when he has come through: then he is in the world again.
//   t.setOver(object)             while the door flies: this figure is drawn over the flying door, not under it.
//                                 setOver(null) lets him go.
//                                 (The renderer must be made with { stencil: true } for this.)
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
const swing = (t) => t * t * (3 - 2 * t);
// from rest, gathering speed all the way: the speed grows evenly at first and levels off at the end
const gather = (t) => (t * t * (3 - t)) / 2;
// at full speed from the start, and gently to rest
const settle = (t) => 1 - (1 - t) * (1 - t) * (1 - t);

// When each part of the move runs, as a share of the whole. They overlap on purpose.
const CENTRE = [0, 0.74];         // it travels along its track to the middle of the screen, and turns to face the camera
const BOW = 0.42;                 // how far the track bows out to the side, as a share of how far the door has to go
const BOW_LEAST = 0.16;           // and at least this much, as a share of half the screen's width: a door in the middle swings too
const YAW = 0.13, ROLL = 0.04;    // how much it turns and leans into the curve (radians, for half a screen's width in one move)
const SHAKE = 0.07, SHAKE_FOR = 0.3, SHAKES = 3;   // on the way in the door shakes as it is tapped: this far (radians), for this share of the move, this many times
const MOST = 0.26;                // and the most it ever turns (radians)
const OPEN = [0, 0.36];           // the leaves swing open
const ROOM = [0.08, 1];           // the room drifts closer
const WIDE_OPEN = 1.75;           // the leaves, in radians: about 100 degrees
const STAY_OPEN = 0.3, SHUT = 0.3;    // on the way out: seconds the landed door stays open, and seconds the leaves take to shut
const PAST = 1.14;                // at the end the opening is this much larger than the screen
const UP = new T.Vector3(0, 1, 0), AHEAD = new T.Vector3(0, 0, 1);
const OVER = 29;                  // the layer of a figure who is drawn over the flying door
const THROUGH = 30;               // the layer of a figure who is seen only inside the opening
const FLYING = 31;                // the layer the door is on while it flies, so it can be drawn after everything else

export class DoorTransition {
  constructor({ renderer, door, outside, inside, duration = 0.5, push = 0.45 }) {
    this.renderer = renderer; this.door = door; this.outside = outside; this.inside = inside;
    this.duration = duration; this.push = push; this.state = 'outside'; this.progress = 0;
    this.done = null; this.whenLanded = null;
    this.through = { object: null, parts: [], layers: [], mats: [], layer: THROUGH }; this.over = { object: null, parts: [], layers: [], mats: [], layer: OVER };
    this.landed = false; this.since = 0;              // on the way out: is the door back on its wall, and for how long
    // The picture of the room. Its colours are kept the way the screen keeps them, so that what is seen through
    // the door is, pixel for pixel, what is seen when the room is drawn directly.
    this.picture = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
    this.picture.texture.colorSpace = T.SRGBColorSpace;
    this.sheet = new T.ShaderMaterial({
      uniforms: { map: { value: this.picture.texture }, size: { value: new T.Vector2(4, 4) } },
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // (where the sheet is seen it leaves a mark, and a figure coming through is drawn only where the mark is)
      stencilWrite: true, stencilRef: 1, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp,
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
    this.v = new T.Vector3(); this.q = new T.Quaternion(); this.spin = new T.Quaternion(); this.m = new T.Matrix4(); this.size = new T.Vector2(4, 4);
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

  setThrough(object) { this.mark(this.through, object); }
  setOver(object) { this.mark(this.over, object); }
  mark(slot, object) {
    for (let i = 0; i < slot.parts.length; i++) slot.parts[i].layers.mask = slot.layers[i];
    slot.parts.length = slot.layers.length = slot.mats.length = 0;
    slot.object = object || null;
    if (!object) return;
    object.traverse((o) => {
      slot.parts.push(o); slot.layers.push(o.layers.mask); o.layers.set(slot.layer);
      if (o.material && !slot.mats.includes(o.material)) slot.mats.push(o.material);
    });
  }
  // One more round of drawing for the figures of a slot: over everything that is drawn already. clipped: only
  // where the sheet in the opening is seen.
  drawOver(slot, clipped) {
    if (!slot.object) return;
    const { renderer } = this, { scene, camera } = this.outside;
    const sky = scene.background, mask = camera.layers.mask, auto = renderer.autoClear;
    if (clipped) for (const mat of slot.mats) { mat.stencilWrite = true; mat.stencilRef = 1; mat.stencilFunc = T.EqualStencilFunc; }
    scene.background = null; renderer.autoClear = false; renderer.clearDepth();
    camera.layers.set(slot.layer);
    renderer.render(scene, camera);
    scene.background = sky; renderer.autoClear = auto; camera.layers.mask = mask;
    if (clipped) for (const mat of slot.mats) { mat.stencilWrite = false; mat.stencilFunc = T.AlwaysStencilFunc; }
  }
  enter() { return this.start('entering'); }
  leave(landed = null) { const p = this.start('leaving'); if (this.state === 'leaving' && !this.landed) this.whenLanded = landed; return p; }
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
    this.outside.scene.traverse((o) => { if (o.isLight) { o.layers.enable(FLYING); o.layers.enable(THROUGH); o.layers.enable(OVER); } });
    this.pose(this.progress);
    return new Promise((resolve) => { this.done = resolve; });
  }

  update(dt) {
    if (this.state !== 'entering' && this.state !== 'leaving') return;
    const step = dt / this.duration;
    this.progress = clamp(this.progress + (this.state === 'entering' ? step : -step));
    if (this.landed) {
      // back on its wall: the leaves stay open for a moment, then swing shut
      this.since += dt;
      this.door.setOpen(WIDE_OPEN * (1 - swing(between(this.since, STAY_OPEN, STAY_OPEN + SHUT))));
      if (this.since >= STAY_OPEN + SHUT) this.finish('outside');
    } else if (this.state === 'entering' && this.progress >= 1) this.finish('inside');
    else if (this.state === 'leaving' && this.progress <= 0) this.land();
    else this.pose(this.progress);
  }
  // On the way out the door is back on its wall, wide open. From here on it is drawn as part of the world.
  land() {
    const { door } = this, out = this.outside.camera;
    this.pose(0);
    door.body.position.copy(door.home); door.body.quaternion.identity(); door.setOpen(WIDE_OPEN);
    for (let i = 0; i < this.parts.length; i++) this.parts[i].layers.mask = this.partLayers[i];
    if (out.near !== this.near) { out.near = this.near; out.updateProjectionMatrix(); }
    this.landed = true; this.since = 0;
    const call = this.whenLanded; this.whenLanded = null;
    if (call) call();
  }
  finish(state) {
    const { door } = this, out = this.outside.camera;
    this.state = state; this.progress = state === 'inside' ? 1 : 0; this.landed = false;
    if (this.through.object) this.setThrough(null);
    if (this.over.object) this.setOver(null);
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
    const t = between(u, CENTRE[0], CENTRE[1]), slide = swing(t), rate = (6 * t * (1 - t)) / (CENTRE[1] - CENTRE[0]);
    // Size on the screen goes as one over the distance. It is the share by which the distance shrinks that
    // gathers speed, so the door grows smoothly all the way and does not seem to brake as it gets near.
    const depth = rest.depth * Math.pow(this.endDepth / rest.depth, gather(u));
    // The track, on the screen (in the camera's own measure, where 1 is as far to the side as the door is away).
    // Straight would be from where the door rests to the middle. The track bows out from that line, to the side
    // the door is already on, so the door sweeps into the middle sideways.
    const x0 = rest.x * this.tx, y0 = rest.y * this.ty, far = Math.hypot(x0, y0);
    let nx = far > 1e-5 ? y0 / far : 1, ny = far > 1e-5 ? -x0 / far : 0;
    if (nx * x0 < 0 || (Math.abs(nx * x0) < 1e-6 && ny > 0)) { nx = -nx; ny = -ny; }
    const bow = Math.max(BOW * far, BOW_LEAST * this.tx), out = 2 * slide * (1 - slide) * bow;
    v.set((x0 * (1 - slide) + nx * out) * depth, (y0 * (1 - slide) + ny * out) * depth, -depth).applyMatrix4(cam.matrixWorld);
    // from the world into the place the door group gives its children
    door.body.position.copy(v).applyMatrix4(m.copy(door.group.matrixWorld).invert());
    // The swing: it turns towards the way it is going across the screen, and leans into it, by as much as it is
    // going that way. So it swings out as it sets off along the curve and swings back as it comes to the middle.
    const across = ((-x0 + 2 * (1 - 2 * slide) * bow * nx) * rate) / this.tx;
    const yaw = Math.max(-MOST, Math.min(MOST, across * YAW));
    const k = between(u, 0, SHAKE_FOR), shake = this.state === 'entering' ? SHAKE * Math.sin(2 * Math.PI * SHAKES * k) * (1 - k) * (1 - k) : 0;
    q.copy(rest.turn).slerp(this.facing, slide);
    q.multiply(this.spin.setFromAxisAngle(UP, yaw)).multiply(this.spin.setFromAxisAngle(AHEAD, -yaw * (ROLL / YAW) + shake));
    door.body.quaternion.copy(rest.groupTurn).invert().multiply(q);
    door.setOpen(WIDE_OPEN * (this.state === 'leaving' ? 1 : swing(between(u, OPEN[0], OPEN[1]))));   // on the way out they stay open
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
    if (this.landed) {                                         // back on its wall: the door is part of the world
      renderer.render(scene, camera);
      this.drawOver(this.through, true);
      return;
    }
    camera.layers.mask = this.camLayers & ~(1 << FLYING);      // the world outside, without the door
    renderer.render(scene, camera);
    const sky = scene.background;                              // and the door, in front of all of it:
    scene.background = null; renderer.autoClear = false;       // nothing that is drawn already is wiped out,
    renderer.clearDepth();                                     // only how far away it was
    camera.layers.set(FLYING);
    renderer.render(scene, camera);
    scene.background = sky; renderer.autoClear = auto; camera.layers.mask = this.camLayers;
    this.drawOver(this.over, false);
    this.drawOver(this.through, true);
  }

  dispose() { this.picture.dispose(); this.sheet.dispose(); }
}
