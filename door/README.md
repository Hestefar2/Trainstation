# The door

A building's door, and the move that takes the player inside: the door flies to the camera, swings open, and
the frame passes the edges of the screen. Half a second, with the three parts overlapping. Leaving is the same
move backwards.

Open `door/index.html` from a local web server to try it. Tap the ground to run, tap a door to go in, tap again
to come out. "Slow motion" plays the move at 0.15 speed.

## What is here

| File | What it is |
| --- | --- |
| `door.js` | The model. `makeDoor({ style })` |
| `transition.js` | The move. `new DoorTransition({ ... })` |
| `demo.js`, `index.html` | A test page: a station front with two doors, and a ticket office behind them |

## The model

Built the same way as the travellers: every corner placed by hand, flat shading, one small painted picture
(64 x 128) per style with nearest-pixel sampling, no outlines, no smoothing. 123 triangles.

What gives it its look:

- The stone surround leans: it is wider at the foot than at the top, and the lintel has a low peak. No line is
  exactly upright, so it reads as built by hand.
- The knob is one big six-cornered brass knob, far too large for a real door. It is the part you see when the
  door is 30 pixels tall.
- The leaf is painted pixel for pixel at 32 pixels to the metre (30 x 67), with the light from the top left, like
  the wall textures it sits in.
- Colours come from the rows in `palette/palette.json` (wood, green, stone, glass, brass). No black, no grey.

The door has two parts. The stone surround, the step and the dark doorway belong to the wall and stay where
they are. The wooden casing with the leaf on its hinge is `door.body`: that is the part that flies.

```js
import { makeDoor, STYLES } from './door/door.js';

const door = makeDoor({ style: 'wood' });   // 'wood' (glass panes, letter slot) or 'green' (solid, brass kick plate)
door.group.position.set(x, 0, wallZ);       // doorstep centre on the ground, wall plane at z = wallZ, facing +z
scene.add(door.group);
door.setOpen(angle);                        // 0 is shut. The hinge is on the left, and the leaf swings outwards
```

A new style is one more entry in `STYLES`: its colours, and whether it has glass, a letter slot or a kick plate.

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

await move.enter();    // resolves when the room fills the screen
await move.leave();    // resolves when the door is shut again

// every frame:
move.update(dt);
move.render();         // draws the outside, the room, or the move, whichever it is
```

`move.state` is `'outside'`, `'entering'`, `'inside'` or `'leaving'`.

How the room gets into the doorway: while the door moves, the room is drawn into a picture the size of the
screen, and the sheet that fills the door opening shows that picture pixel for pixel at the place where it is
on screen. So the room does not slide or scale inside the door. The door is a hole onto the room as it will be
when the move ends, and the last frame of the move is exactly the first frame of the room.

The timing, as shares of the half second (in `transition.js`):

| Part | From | To |
| --- | --- | --- |
| The door flies to the middle of the screen | 0 | 0.45 |
| The leaf swings open | 0.3 | 0.7 |
| The casing passes the edges of the screen | 0.7 | 1 |

Nothing is made new from one frame to the next while the move plays.

## Checked

In a simulated phone browser at 393 x 852, 360 x 640, 360 x 780 and 440 x 956 game pixels (each game pixel
3 x 3): the picture is the exact size, the move runs in and out, and there are no errors. Not yet tried on a
real phone. The room picture uses a half-float render target, which the simulated browser supports; an iPhone
has still to confirm it.
