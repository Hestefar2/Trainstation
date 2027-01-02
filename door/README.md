# The door

A wooden double door in a wooden frame, and the move that takes the player inside: the door flies to the
camera, its two leaves swing open, and the frame passes the edges of the screen. Half a second. Leaving is the
same move backwards.

Open `door/index.html` from a local web server to try it. There are three doors, at three places on the screen.
Tap the ground to run, tap a door to go in, tap again to come out. "Slow motion" plays the move at 0.15 speed.

## What is here

| File | What it is |
| --- | --- |
| `door.js` | The model. `makeDoor()` |
| `transition.js` | The move. `new DoorTransition({ ... })` |
| `demo.js`, `index.html` | A test page: a station front and two houses, and a ticket office behind the doors |

## The model

Built the same way as the travellers: every corner placed by hand, flat shading, one small painted picture
(128 x 128) with nearest-pixel sampling, no outlines, no smoothing. 154 triangles. The opening is 1.5 m wide and
2.1 m tall. Each leaf is painted pixel for pixel at 32 pixels to the metre (24 x 67): a slab with two sunk
panels, and a brass knob where the leaves meet. Colours come from the wood and brass rows in
`palette/palette.json`.

The door has two parts. The threshold belongs to the wall and stays where it is. Nothing else is left behind:
when the door flies off, the wall itself is seen where it was. The
frame with the two leaves on their hinges is `door.body`: that is the part that flies.

```js
import { makeDoor } from './door/door.js';

const door = makeDoor();
door.group.position.set(x, 0, wallZ);       // doorstep centre on the ground, wall plane at z = wallZ, facing +z
scene.add(door.group);
door.setOpen(angle);                        // 0 is shut. Both leaves swing outwards, towards whoever looks at it
```

## The move

```js
import { DoorTransition } from './door/transition.js';

const move = new DoorTransition({
  renderer, door,
  outside: { scene, camera },
  inside: { scene: roomScene, camera: roomCamera },
  duration: 0.5,
});
move.setSize(gameWidth, gameHeight);   // in game pixels. Call again when the screen changes
move.prepare();                        // once, when both scenes are built: the first move then does not stutter

await move.enter();    // resolves when the room fills the screen
await move.leave(landed);   // resolves when the door is shut again. `landed` is called when the door is back
                            // on its wall, still open: show the figure who comes out then, in the doorway

// every frame:
move.update(dt);
move.render();         // draws the outside, the room, or the move, whichever it is
```

`move.state` is `'outside'`, `'entering'`, `'inside'` or `'leaving'`.

### The door can be anywhere

The move works out where the door is on the screen from the door and the camera, on every frame. So the door
can be on any wall, at any place on the screen, near or far, and the camera may even move while the move plays.
Nothing about the place is written into the move.

While it flies, the door is drawn in front of everything else outside, so a roof or a figure between the door
and the camera does not hide it. Hide the figure who goes in when the move starts, and show the one who comes
out when it is over.

### How it moves

- It is one movement, not three in a row. The door starts from rest and gathers speed all the way, a little at
  first and most at the end, until it is past the camera. It never waits in the middle.
- It does not head straight for the middle of the screen. It runs on a curved track: it bows out to one side
  and sweeps into the middle in an arc.
- It has a small swing: it turns and leans a little into the curve as it goes, and is square to the camera by
  the time it reaches the middle. (`BOW`, `YAW` and `ROLL` at the top of `transition.js` set how much.)
- The leaves are already opening as the door sets off.
- The room drifts about half a metre closer while you go in, and comes to rest exactly as the frame leaves the
  screen. So the move ends softly, not with a cut. (`push`, in metres. 0 keeps the room still.)
- `prepare()` builds the shaders and loads the pictures beforehand, so none of that happens in the middle of
  the first move.
- Nothing is made new from one frame to the next while the move plays.

In the test page the move starts at the tap on the door. The figure dashes for the doorway while the door is
already on its way (`runner.dashTo` in `traveller/run.js`, 10 metres a second), and a gust of wind is left at
the spot he set off from (`sprites/gust/`, one of two kinds at random).

### On the way out

Leaving is the same film backwards, except that the leaves stay open. The door lands on its wall wide open with
the room still showing through it, so the figure is seen walking out of the room. The leaves swing shut behind
him half a second later. From the moment it lands the door is an ordinary thing in the world again, and he is
drawn in front of it. `move.landed` is true from the landing until the leaves have shut.

So that he is never seen appearing, the test page puts him behind the doorway, inside the house, while the door
is still flying back, already running. When the door has landed, `move.setThrough(figure)` green-screens him
into the door: he is drawn only inside the opening, over the picture of the room, until he has come through.
Then `move.setThrough(null)` lets him go. The renderer must be made with `{ stencil: true }` for this.

### How the room gets into the doorway

While the door moves, the room is drawn into a picture the size of the screen, and the sheet that fills the
door opening shows that picture pixel for pixel at the place where it is on screen. The door is a hole onto the
room, and the last frame of the move is the first frame of the room.

## Checked

In a simulated phone browser at 393 x 852, 360 x 640, 360 x 780 and 440 x 956 game pixels (each game pixel
3 x 3): the picture is the exact size, the move runs in and out from all three doors, and there are no errors.
The room seen through the door matches the room drawn directly. Not yet tried on a real phone.
