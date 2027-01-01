# Textures

Small painted pictures that the game lays on the ground, the walls and the furniture, in the style of the Zelda
games on the DS, fitted to a 1950s station town. There are six kits, one folder each. Every folder has its pieces,
a `.json` that lists them (size, metres covered, which way each repeats, what it is for) and `all-pieces.png`.

| Kit | For | Pieces | Texture pixels to the metre |
| --- | --- | --- | --- |
| `ground` | the floor of the station square: setts, a path, grass and its edges, natural details | 34 | 32 |
| `track` | rails, sleepers, gravel, the platform and its edge | 13 | 32 |
| `street` | road, pavement, kerbs, gutters, road paint | 14 | 32 |
| `buildings` | walls, roof, boards, windows, doors, awning, ivy | 17 | 32 |
| `inside` | floors, carpet, wallpaper, panelling, counter, shelves | 14 | 64 |
| `park` | hedge, bushes, earth, gravel path, flower bed, water, fence, rocks | 14 | 32 |

## Scale and view

Outside, the view is the one of the traveller test with sixty: from above the near end, looking down at about 35
degrees, a traveller in the middle about 90 game pixels tall. There one metre is about 60 game pixels, so at 32
texture pixels to the metre a texture pixel is about 2 game pixels wide, which is 6 real pixels on an iPhone 15.
Inside, the view is taken to be twice as close, so those textures have 64 texture pixels to the metre and their
pixels come out the same size on the screen. The inside view is not decided yet; if it changes, change the number at
the top of `kit_inside` in `tools/kits.py` and build again.

## The standard

- Every colour comes from `palette/palette.json`. A surface is painted from the row of its own material, so ground
  that people walk on stays light and calm and the travellers stand out on it.
- Every stone, brick and board is its own: its own shape, one of the steps of its row, a lit side at the top left and
  a shaded side at the bottom right, stains, and here and there a crack or a pit.
- Everything is painted four times finer and every 4 x 4 block is averaged into one pixel. That gives the in-between
  shades along the edges, with no filter. Then each picture is brought down to a few colours.
- Pieces that lie on top of others (edges, paint, tufts, windows ...) have pixels that are either there or not there.
- Pieces are laid pixel for pixel, never scaled or turned, so the light stays at the top left. That is why edges and
  strips come in an "across" and an "along" version.

## Use

Show them with nearest-pixel sampling, no smoothing and no smaller copies (mipmaps), and repeat them by the metres in
the `.json`. `ground/square-floor.png` is the floor of the square put together from the ground kit.

## Build again

    python3 tools/ground.py ground
    python3 tools/square_floor.py ground ground/square-floor.png
    python3 tools/kits.py .
    python3 tools/sheet.py <kit folder> <a .ttf font> <kit folder>/all-pieces.png

`tools/views.py` puts pieces together into four try-out scenes and `tools/view.js` shows one with travellers on it
(it needs three.js and the traveller code beside it). The pictures in `pictures/` were made that way.

Needs Python with Pillow and numpy.
