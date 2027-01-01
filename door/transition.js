// Going through a door. The move Jonas picked ("fly, open, pass", with the three parts running into each other):
//
//   1. FLY   the door comes off its wall and flies up to the camera, turning to face it;
//   2. OPEN  while it is still on its way, the leaf swings open towards you, and through the opening you see the room;
//   3. PASS  the casing rushes outwards past the edges of the screen, and only the room is left.
//
// Leaving is the same film backwards. The whole thing takes half a second.
//
// How the room gets into the opening: every frame of the move, the room is drawn first into a picture of its own,
// the size of the screen. The sheet that fills the door's opening then shows that picture pixel for pixel, wherever
// the sheet happens to be on the screen. It works like a green screen. So the room never moves or changes size
// while the door flies, and the last frame of the move is exactly the first frame of the room.
//
//   const t = new DoorTransition({ renderer, door, outside: { scene, camera }, inside: { scene, camera } });
//   t.setSize(width, height)      the size of the game picture in pixels. Call it again when that changes
//   t.enter()  t.leave()          start the move. Each gives a promise that is kept when the move is over
//   t.update(seconds)             every frame
//   t.render()                    every frame, instead of renderer.render: draws outside, the move, or the room
//   t.state                       'outside', 'entering', 'inside' or 'leaving'
//   t.progress                    0 is outside, 1 is inside
//   t.duration = 0.5              seconds
//
// Nothing new is made from one frame to the next.
import * as T from '../traveller/vendor/three.module.js';

const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => t * t * (3 - 2 * t), easeIn = (t) => t * t;
const lerp = (a, b, t) => a + (b - a) * t;

// When each part of the move runs, as a share of the whole. They overlap on purpose.
const FLY = [0, 0.45], OPEN = [0.3, 0.7], PASS = [0.7, 1];
const MID_SIZE = 0.6;             // how much of the screen's width the opening fills when the door has arrived
const WIDE_OPEN = 1.75;           // the leaf, in radians: about 100 degrees

export class DoorTransition {
  constructor({ renderer, door, outside, inside, duration = 0.5 }) {
    this.renderer = renderer; this.door = door; this.outside = outside; this.inside = inside;
    this.duration = duration; this.state = 'outside'; this.progress = 0;
    this.done = null;
    // the picture of the room. Half-float, so dark colours come out exactly as when the room is drawn directly
    this.picture = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false });
    this.sheet = new T.ShaderMaterial({
      uniforms: { map: { value: this.picture.texture }, size: { value: new T.Vector2(4, 4) } },
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform vec2 size; void main() { gl_FragColor = texture2D(map, gl_FragCoord.xy / size); \n#include <colorspace_fragment>\n }',
    });
    this.idleSheet = door.portal.material;
    // where the door starts from and where it is going, worked out once when a move starts
    this.from = { ndc: new T.Vector2(), depth: 1, turn: new T.Quaternion() };
    this.to = { turn: new T.Quaternion() };
    this.v = new T.Vector3(); this.q = new T.Quaternion(); this.m = new T.Matrix4(); this.size = new T.Vector2(4, 4);
  }

  setSize(w, h) { this.size.set(w, h); this.picture.setSize(w, h); this.sheet.uniforms.size.value.set(w, h); }

  enter() { return this.start('entering'); }
  leave() { return this.start('leaving'); }
  start(state) {
    if (this.state === 'entering' || this.state === 'leaving') return Promise.resolve(false);
    if ((state === 'entering') !== (this.state === 'outside')) return Promise.resolve(false);
    this.measure();
    this.state = state;
    this.door.portal.material = this.sheet;
    return new Promise((resolve) => { this.done = resolve; });
  }

  // Where the door sits on the screen while it is still on its wall, and how far from the camera.
  measure() {
    const { door, from, to, v } = this, cam = this.outside.camera;
    door.body.position.copy(door.home); door.body.quaternion.identity();
    door.group.updateWorldMatrix(true, true); cam.updateWorldMatrix(true, false);
    door.body.getWorldPosition(v); door.body.getWorldQuaternion(from.turn);
    v.applyMatrix4(cam.matrixWorldInverse);
    from.depth = -v.z;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tx = ty * cam.aspect;
    from.ndc.set(v.x / (from.depth * tx), v.y / (from.depth * ty));
    cam.getWorldQuaternion(to.turn);
    // The opening fills 60% of the width when the door arrives. At the end it is wider and taller than the screen.
    const cover = Math.max(1, (door.openW / door.openH) * (this.size.y / this.size.x));
    this.midDepth = door.openW / (MID_SIZE * 2 * tx);
    this.endDepth = door.openW / (cover * 1.14 * 2 * tx);
  }

  update(dt) {
    if (this.state !== 'entering' && this.state !== 'leaving') return;
    const step = dt / this.duration;
    this.progress = clamp(this.progress + (this.state === 'entering' ? step : -step));
    this.pose(this.progress);
    if (this.state === 'entering' && this.progress >= 1) this.finish('inside');
    else if (this.state === 'leaving' && this.progress <= 0) this.finish('outside');
  }
  finish(state) {
    const { door } = this;
    this.state = state;
    door.body.position.copy(door.home); door.body.quaternion.identity(); door.setOpen(0);
    door.portal.material = this.idleSheet;
    const done = this.done; this.done = null;
    if (done) done(true);
  }

  // Puts the door where it belongs at this point of the move. u = 0 on the wall, u = 1 past the camera.
  pose(u) {
    const { door, from, to, v, q, m } = this, cam = this.outside.camera;
    const fly = ease(clamp((u - FLY[0]) / (FLY[1] - FLY[0]))), open = ease(clamp((u - OPEN[0]) / (OPEN[1] - OPEN[0]))), pass = easeIn(clamp((u - PASS[0]) / (PASS[1] - PASS[0])));
    // Size on the screen goes as one over the distance, so it is one over the distance that is eased.
    const depth = 1 / lerp(lerp(1 / from.depth, 1 / this.midDepth, fly), 1 / this.endDepth, pass);
    const ty = Math.tan((cam.fov * Math.PI) / 360), tx = ty * cam.aspect;
    v.set(lerp(from.ndc.x, 0, fly) * depth * tx, lerp(from.ndc.y, 0, fly) * depth * ty, -depth).applyMatrix4(cam.matrixWorld);
    q.copy(from.turn).slerp(to.turn, fly);
    // from the world into the place the door group gives its children
    m.copy(door.group.matrixWorld).invert();
    door.body.position.copy(v).applyMatrix4(m);
    door.group.getWorldQuaternion(this.to.tmp || (this.to.tmp = new T.Quaternion()));
    door.body.quaternion.copy(this.to.tmp).invert().multiply(q);
    door.setOpen(open * WIDE_OPEN);
  }

  render() {
    const { renderer } = this;
    if (this.state === 'inside') { renderer.render(this.inside.scene, this.inside.camera); return; }
    if (this.state !== 'outside') {
      const target = renderer.getRenderTarget();
      renderer.setRenderTarget(this.picture);
      renderer.render(this.inside.scene, this.inside.camera);
      renderer.setRenderTarget(target);
    }
    renderer.render(this.outside.scene, this.outside.camera);
  }

  dispose() { this.picture.dispose(); this.sheet.dispose(); }
}
