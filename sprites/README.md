# Sprites

Small animated pictures that play on top of the world: effects such as a gust of wind. Made like the textures
(`textures/README.md`): painted four times finer, every 4 x 4 block averaged into one pixel for the in-between
shades, brought down to a few colours from `palette/palette.json`, and a pixel is either there or not there. Never
vector, never smoothed. 32 sprite pixels to the metre, like the world outside, so on an iPhone 15 a sprite pixel is
about 2 game pixels, 6 real pixels, for a figure in the middle of the screen.

A sprite always faces the camera and is never turned in the game, so its pixels stay upright and the shade stays at
the bottom right. When a sprite has a direction, the sheet has one row per direction.

## `gust/`: the gust of wind for the dash to a door

Left behind at the spot the traveller dashes off from when a door is tapped. A few thin, wiggly bands of wind shoot out
along his run, thin out and are gone. There are two kinds, and one is picked at random each time. The colours are
close to the ground's, so it blends in: it is seen often, and should not draw the eye.

- `gust.png`: 8 frames across, 2 kinds x 16 directions down, each frame 48 x 48 (1.5 m square). Colours: the
  White paint row.
- 8 frames of 50 ms: 0.4 seconds, played once, starting at the tap. The dash is over within half a second.
- It stays where he started, 0.2 m behind him and centred 0.6 m up. It does not follow him.
- On an iPhone 15 it is about 90 game pixels across in the middle of the screen, the height of a traveller.
- `gust.json` says the same for a program, and `gust.js` plays it in three.js (how to call it is at its top).

Build again:

    python3 tools/gust.py gust

Needs Python with Pillow and numpy.

## `tests/off-the-wall/`: pieces held off a wall, with a shadow

A rule since 2 January 2027: what hangs on a wall (ivy, a rain pipe, a sign board ...) sits 10 to 15 cm in front of
it with a dark copy of itself on the wall as its shadow. The guide is `tests/off-the-wall/README.md`, and the page
in that folder shows it.
