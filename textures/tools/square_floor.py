# Lays the ground kit out as the floor of the station square, the way the game would: whole pieces, pixel for pixel,
# never scaled or turned. Usage: python3 square_floor.py <kit folder> <output png>
# The floor is 24 metres wide and 40 metres deep, 32 pixels to the metre. x runs to the right and z towards the
# player; the middle of the screen in the traveller test is x 0, z 0.
import sys
import numpy as np
from PIL import Image

kit, out_file = sys.argv[1:3]
P, X0, Z0, X1, Z1 = 32, -12, -30, 12, 10
floor = Image.new('RGB', ((X1 - X0) * P, (Z1 - Z0) * P))
rng = np.random.RandomState(5)
pieces = {}
px = lambda x: int(round((x - X0) * P))
pz = lambda z: int(round((z - Z0) * P))


def piece(name):
    if name not in pieces:
        pieces[name] = Image.open(f'{kit}/{name}.png').convert('RGBA')
    return pieces[name]


def tile(name, x0, z0, x1, z1, in_pixels=False):
    """Fills a rectangle with a piece. Big pieces repeat from the corner of the world, so neighbours always fit.
    A strip (a lane, a border, an edge) starts at the side of the rectangle across its width."""
    t = piece(name)
    a, b, c, d = (x0, z0, x1, z1) if in_pixels else (px(x0), pz(z0), px(x1), pz(z1))
    patch = Image.new('RGBA', (c - a, d - b))
    for ty in range(b - b % t.height if t.height >= 128 else b, d, t.height):
        for tx in range(a - a % t.width if t.width >= 128 else a, c, t.width):
            patch.paste(t, (tx - a, ty - b))
    floor.paste(patch, (a, b), patch)


def stamp(name, x, z):
    t = piece(name)
    floor.paste(t, (px(x) - t.width // 2, pz(z) - t.height // 2), t)


def lawn(x0, z0, x1, z1):
    a, b, c, d = px(x0), pz(z0), px(x1), pz(z1)
    tile('grass-edge-top', a, b - 20, c, b + 8, True)
    tile('grass-edge-bottom', a, d - 8, c, d + 20, True)
    tile('grass-edge-left', a - 20, b, a + 8, d, True)
    tile('grass-edge-right', c - 8, b, c + 20, d, True)
    for name, x, y in (('top-left', a - 20, b - 20), ('top-right', c - 8, b - 20), ('bottom-left', a - 20, d - 8), ('bottom-right', c - 8, d - 8)):
        t = piece('grass-corner-' + name)
        floor.paste(t, (x, y), t)


def scatter(names, n, x0, z0, x1, z1):
    for i in range(n):
        stamp(names[rng.randint(len(names))], rng.uniform(x0, x1), rng.uniform(z0, z1))


B = 9 / P                                          # the width of a border row, in metres
# ---- the stones
tile('setts-fan', X0, Z0, X1, Z1)
for x, z in ((-4, -8), (-4, -4), (-4, 0), (0, -4), (4, -8), (-8, -12)):
    tile('setts-fan-mossy', x, z, x + 4, z + 4)
tile('slabs', X0, Z0, X1, -9)
tile('setts-rows', X0, 4.5, X1, Z1)
tile('path-lane', -1, -9, 1, 4.5)
for x0, x1 in ((X0, -1 - B), (1 + B, X1)):
    tile('border-across', x0, 4.5 - B, x1, 4.5)
    tile('border-across', x0, -9, x1, -9 + B)
for x in (-1 - B, 1):
    tile('border-along', x, -9 + B, x + B, 4.5 - B)
    stamp('border-corner', x + B / 2, 4.5 - B / 2)
    stamp('border-corner', x + B / 2, -9 + B / 2)
# ---- the lawns, with their ragged edges
# A lawn is a few rectangles put together, so its outline has steps in it.
lawns = [(X0, -7.6, -2.9, 3.2), (3.4, -6.5, X1, 2.6)]
steps = lawns + [(-3.3, -6.3, -2.3, -2.8), (-3.3, 0.3, -2.5, 2.3), (2.7, -4.7, 3.8, -1.2), (2.9, 0.5, 3.8, 1.9), (-9, -8.3, -5, -7.2), (6, 2.2, 9.5, 3.3)]
for l in steps:
    tile('grass', *l)
for l in steps:
    lawn(*l)
for x0, z0, x1, z1 in steps:                       # an edge of one rectangle must not show inside another
    tile('grass', px(x0) + 8, pz(z0) + 8, px(x1) - 8, pz(z1) - 8, True)
# ---- natural details
for x0, z0, x1, z1 in lawns:
    inner = x1 if x0 == X0 else x0                 # the side of the lawn that faces the path
    sign = -1 if x0 == X0 else 1
    scatter(['loose-setts'], 5, inner + sign * 0.5, z0 + 0.5, inner + sign * 0.9, z1 - 0.5)
    scatter(['grass-patch-small', 'grass-patch-large', 'grass-patch-small'], 9, inner - sign * 0.5, z0 - 0.8, inner - sign * 1.5, z1 + 0.8)
    scatter(['flowers-white', 'flowers-yellow', 'flowers-blue', 'flowers-white'], 16, inner + sign * 0.6, z0 + 0.4, inner + sign * 6, z1 - 0.4)
    scatter(['flowers-white', 'flowers-yellow', 'flowers-blue', 'flowers-white'], 10, inner + sign * 0.3, z0 + 0.4, inner + sign * 1.6, z1 - 0.4)
    scatter(['tuft-a', 'tuft-b', 'tuft-c'], 18, inner - sign * 0.3, z0, inner + sign * 0.8, z1)
    scatter(['tuft-a', 'tuft-b', 'tuft-c'], 14, inner + sign * 0.7, z0 + 0.3, inner + sign * 7, z1 - 0.3)
    scatter(['pebbles'], 3, inner - sign * 0.2, z0, inner - sign * 0.9, z1)
scatter(['grass-patch-small'], 5, -6, 4.8, 6, 9.5)
# leaves gather at the edges, not where people walk
scatter(['leaves-b', 'leaves-c'], 4, -4, 4.8, 4, 9)
scatter(['leaves-a', 'leaves-b', 'leaves-c'], 6, -2.9, -8, -1.6, 4)
scatter(['leaves-a', 'leaves-b', 'leaves-c'], 6, 1.6, -8, 3.2, 4)
scatter(['pebbles'], 5, -4, -8, 4, 9)
scatter(['tuft-b'], 4, -3, -9.2, 3, -8.8)
stamp('puddle', -1.2, 6.3)
stamp('manhole', 1.4, 5.8)
scatter(['tuft-a', 'tuft-b'], 5, -2.4, -8, -1.4, 4)
scatter(['tuft-a', 'tuft-b'], 5, 1.4, -8, 2.4, 4)
stamp('manhole', 2.4, -5.2)
stamp('drain', 1.7, 4.75)
stamp('loose-slabs', -3.4, 4.1)
floor.save(out_file)
print(floor.size)
