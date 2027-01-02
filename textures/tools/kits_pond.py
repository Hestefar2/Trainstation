# The park pond in layers, like the sea of the beach and the water of the oasis (suggestion 5 of the texture catalogue,
# asked for by Jonas on 2 January 2027). Before, the pond was the one flat picture `water`. Now it is three layers:
# the bottom seen through the water, a sheet of deeper water over it with ragged edges, and glints on top that may drift.
# The pieces are added to the park kit, which must be built already.
# Usage: python3 kits_pond.py <textures folder>
import sys
import numpy as np
from ground import Layer, PAL, rgb, mix, ramp
from kits import fill, specks, tnoise_wide
from kits_env import ripples, ragged, blob
from kits_desert2 import pick
from kits_blend import Into

WATER, BASE, LEAF, WHITE, GLASS = PAL['Water'], PAL['Stone base'], PAL['Leaves'], PAL['White paint'], PAL['Glass']
hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in c)
blend = lambda a, b, t: hexc(mix(rgb(a), rgb(b), t))
shp = lambda L: (L.H, L.W)
SHADE = blend(WATER[0], GLASS[2], 0.6)                 # the shaded rim of the deeper water


def deep(L, k=0):
    n = tnoise_wide(L, 34, 9, 3 + k)
    return pick([n < 0.3, n > 0.62], [blend(WATER[0], WATER[1], 0.45), WATER[0], WATER[1]], shp(L))      # clearly darker than the shallows, or the depth does not read on a phone


def sheet(L, m, solid=None):
    """The sheet of deeper water where m holds: its top left rim lit, its bottom right rim shaded. The rims follow
    `solid`, the sheet without the gaps at its inner side, so that no rim is drawn where a piece joins the next."""
    solid = m if solid is None else solid
    d = 3
    pad = np.pad(solid, ((d, d), (0, 0)), mode='wrap' if L.wrap[1] else 'edge')
    pad = np.pad(pad, ((0, 0), (d, d)), mode='wrap' if L.wrap[0] else 'edge')
    H, W = solid.shape
    c = deep(L)
    c[solid & ~pad[0:H, 0:W]] = rgb(WATER[2])
    c[solid & ~pad[2 * d:2 * d + H, 2 * d:2 * d + W]] = rgb(SHADE)
    L.paint(m, c)


def pond(K):
    L = Layer(128, 128, 2101)                                          # 1. the bottom, seen through clear shallow water
    n = tnoise_wide(L, 26, 10, 3)
    fill(L, pick([n < 0.28, n > 0.62], [WATER[2], blend(WATER[1], WATER[2], 0.5), WATER[3]], shp(L)))
    ripples(L, 12, WATER[3], blend(WATER[1], WATER[2], 0.5), 6, strength=0.5, cut=0.6)
    for i in range(16):                                                # pebbles on the bottom, and a little weed
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(1.6, 3.2)
        L.dot(x + 0.8, y + 0.9, r_, WATER[1], 0.9)
        L.dot(x, y, r_, [blend(BASE[2], WATER[2], 0.45), blend(BASE[1], WATER[1], 0.45), blend(LEAF[1], WATER[1], 0.5)][i % 3])
        L.dot(x - 0.5, y - 0.5, r_ * 0.45, blend(BASE[3], WATER[3], 0.5), 0.8)
    L.paint((L.noise(9, 6) * 0.6 + L.noise(4, 7) * 0.4) > 0.74, mix(rgb(WATER[1]), rgb(LEAF[2]), 0.3))
    specks(L, 180, [WATER[1], WATER[3]], 0.4, 0.8, 0.6)
    K.save('pond-bed', L, 10, 'pond layer 1, the lowest: the bottom seen through clear water, with pebbles and a little weed')

    L = Layer(128, 128, 2102)
    fill(L, deep(L))
    K.save('pond-mid', L, 8, 'pond layer 2: the deeper water, over the bed from half a metre out')
    for i, side in enumerate(('top', 'bottom', 'left', 'right')):      # its four ragged edges
        flat = side in ('top', 'bottom')
        L = Layer(128 if flat else 32, 32 if flat else 128, 2103 + i, wrap=(flat, not flat))
        sheet(L, ragged(L, side, inner=19, far=32, k=1 + i), ragged(L, side, inner=19, far=96, k=1 + i))
        K.save(f'pond-mid-edge-{side}', L, 10, f'the ragged {side} edge of that sheet of water, laid over the bed, so the bed shows through its gaps', 'sideways' if flat else 'up and down')
    for i, which in enumerate(('tl', 'tr', 'bl', 'br')):              # and its four round corners
        L = Layer(32, 32, 2110 + i, wrap=(False, False))
        u = 32 - np.hypot(L.X - (L.w if which[1] == 'l' else 0), L.Y - (L.h if which[0] == 't' else 0))
        wob = (L.noise(4, 5 + i) - 0.5) * 0.8 + (L.noise(9, 6 + i) - 0.5) * 0.5
        sheet(L, (ramp(u, 3, 19) * (1 - 0.8 * ramp(u, 26, 32)) * 1.05 + wob) > 0.5, (ramp(u, 3, 19) * 1.05 + wob) > 0.5)
        long = {'tl': 'top left', 'tr': 'top right', 'bl': 'bottom left', 'br': 'bottom right'}[which]
        K.save(f'pond-mid-corner-{which}', L, 10, f'the ragged {long} corner of that sheet of water, where two of its edges meet', 'no')
    for i in range(2):
        L = Layer(34 + 18 * i, 22 + 8 * i, 2120 + i, wrap=(False, False))
        sheet(L, blob(L, 3))
        K.save(f'pond-mid-pool-{"ab"[i]}', L, 8, 'a loose pool of that sheet, to lay ahead of its edge', 'no')

    L = Layer(128, 128, 2130)                                          # 3. the top: glints
    for i in range(24):
        x, y, ln = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(2, 6)
        L.stroke(x, y, x + ln, y, 1.0, WHITE[3])
        if i % 3 == 0:
            L.stroke(x + 1.5, y + 1.6, x + ln - 0.5, y + 1.6, 0.8, WATER[3])
    K.save('pond-glints', L, 4, 'pond layer 3, the top: glints on the surface; it may drift')


if __name__ == '__main__':
    K = Into(sys.argv[1], 'park')
    pond(K)
    for n in list(K.info['textures']):
        if n.startswith('pond-bed') or n.startswith('pond-mid') or n == 'pond-glints':
            K.info['textures'][n].pop('blending', None)                 # these are water layers, not blending pieces of a ground
    K.close()
