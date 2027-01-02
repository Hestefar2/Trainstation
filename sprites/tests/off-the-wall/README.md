# Pieces that hang on a wall: off the wall, with a shadow

A rule, decided by Jonas (2 January 2027). A piece that hangs on a wall is not laid flat on the wall. It gets its
own sheet a little in front of the wall, and a dark copy of itself lies on the wall as its shadow. That makes a flat
picture look 3D: the shadow always shows, and the piece slides a little against the wall when the view moves.

Which pieces: ivy, rain pipes, sign boards, awnings, shutters, lamps, and anything else that in real life sticks out
from the wall. Windows, doors, posters and paint are part of the wall: they stay flat, 3 cm in front of it (only so
the two surfaces do not flicker), and have no shadow.

How, step by step:

1. Make the piece as one flat sheet with its texture, as always: nearest-pixel sampling, pixels either there or not
   there (`alphaTest: 0.5`), never turned or scaled.
2. Place it `off` metres in front of the wall. Thin things close, bushy things further: rain pipe 0.10, sign board
   0.12, ivy 0.15. Keep it between 0.08 and 0.20.
3. Make the shadow: a second sheet of the same size with the same texture, colour `#2E1C14` (the dark brown of
   the palette, never black), 30 % opacity, `alphaTest: 0.15`, `depthWrite: false`.
4. Place the shadow 0.035 m in front of the wall, and move it `0.6 x off` to the right and `0.8 x off` down. The
   light comes from the top left everywhere in the game, so the shadow always falls to the bottom right.
5. Draw the shadow before the piece (`renderOrder` 1 for the shadow, 2 for the piece).

In three.js, for a wall at z = 0 that faces +z:

```js
const piece = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, alphaTest: 0.5 }));
const shadow = new T.Mesh(piece.geometry, new T.MeshBasicMaterial({
  map, color: 0x2E1C14, transparent: true, opacity: 0.3, alphaTest: 0.15, depthWrite: false }));
piece.position.set(x, y, off);                               piece.renderOrder = 2;
shadow.position.set(x + 0.6 * off, y - 0.8 * off, 0.035);    shadow.renderOrder = 1;
```

On an iPhone 15 a piece 15 cm off the wall has its shadow about 5 game pixels to the right and 7 down in the
middle of the screen, which is 15 and 21 real pixels.

The page that shows it is `sprites/tests/off-the-wall/` on branch `claude/project-thread-7ng8yp`
(https://claude.ai/artifact/SptDAFmBXsZTyBiPyaYuYr): drag to turn the view, and switch the effect and the shadows
on and off.

