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
