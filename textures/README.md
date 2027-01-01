# Textures for the lobby

Small painted pictures that are laid on the ground, the walls and the furniture of the lobby, in the style of the
Zelda games on the DS, fitted to a 1950s station town. `all-textures.png` shows every one.

- `outside/` is for the screens outside: the platform, the station square and the streets.
- `inside/` is for the rooms: the ticket office and the Lost & Found.
- `textures.json` says how big each picture is and how many metres it covers.

## Scale

Outside, 16 texture pixels are one metre. Inside, where the view is twice as close, 32 texture pixels are one metre.
So a pixel of a texture is about as big on the screen inside as outside: about 2 game pixels, which is 6 x 6 real
pixels on an iPhone 15 (one game pixel is 3 x 3 real pixels there). That is the chunky look of a DS game.

This rests on figures that are about 60 game pixels tall outside and about 120 inside. If the lobby ends up with other
sizes, change `OUT` and `IN` at the top of `tools/make_textures.py` and build again.

## How they are painted

Each texture is painted on a grid four times finer, and then every 4 x 4 block is averaged into one pixel. That gives
the in-between shades along the edges of stones, planks and lines. Then the picture is brought down to 10 to 16
colours. Light comes from the top left in every texture. Ground textures have big simple shapes, because the ground
is seen at a slant. Every texture can be laid side by side with itself; the notes in `textures.json` say which ones
should only repeat sideways.

## How to use them

Show them with nearest-pixel sampling, no smoothing and no smaller copies (mipmaps), and repeat them by the metres in
`textures.json`.

## Build again

    python3 tools/make_textures.py .
    python3 tools/sheet.py . <a .ttf font> all-textures.png

Needs Python with Pillow and numpy.

## The ground kit for the station square (`ground/`)

A second, more detailed round, made only for the floor of the square. `ground/all-pieces.png` shows every piece and
`ground/ground.json` lists them.

- Stone fields that repeat: `setts-fan` (setts laid in scales), `setts-fan-mossy` (the same stones overgrown; it fits
  against `setts-fan` on every side), `setts-rows`, `slabs`, and `grass`.
- A path: `path-lane` (2 metres wide), with `border-across`, `border-along` and `border-corner` to edge it in yellow
  stones.
- Lawn edges that are laid over the stones: `grass-edge-*` for the four sides and `grass-corner-*` for the corners.
- Natural details to scatter: grass patches, tufts, flowers, leaves, pebbles, loose stones, a puddle, and an iron
  cover and a drain.

Scale: 32 texture pixels are one metre. The view is the one of the traveller test with 60 travellers, where a
traveller in the middle of the screen is about 90 game pixels tall and a texture pixel is about 2 game pixels wide
(6 real pixels on an iPhone 15).

Every colour comes from `palette/palette.json`, so the floor stays calmer than the travellers.

Pieces that lie on top of others have pixels that are either there or not there. They are laid pixel for pixel, never
scaled or turned, so the light stays at the top left.

`ground/square-floor.png` is the whole floor of the square put together from the kit by `tools/square_floor.py`.
`tools/square-view.js` is the try-out scene behind the pictures (it needs the traveller code beside it).

    python3 tools/ground.py ground
    python3 tools/square_floor.py ground ground/square-floor.png
    python3 tools/ground_sheet.py ground <a .ttf font> ground/all-pieces.png
