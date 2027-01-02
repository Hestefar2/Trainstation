# The rural kit, and eight surfaces for the models of the lobby. Asked for by Jonas on 2 January 2027:
# "The feel of the lobby should be townish, but also rural. The view platform especially should feel like a rural
# but cozy town. Can you make some textures and models for this to be possible."
# Split agreed with the models chat: models are the things (tubs, churns, cottages, a windmill, hay heaps); textures
# are the ground and everything flat: a country platform, the verge along the track, hedge and fence faces, and a
# hillside of meadow and fields that rises behind the track so that no bare horizon shows.
# Same standard as the other kits: four times finer and averaged, palette rows only, light from the top left,
# ground calm and light, plants from the side stand, what hangs on a wall hangs off it.
# Usage: python3 kits_rural.py <textures folder>      (the lobby kit must be built already)
import sys
import numpy as np
from PIL import Image
from ground import Layer, Stones, shade, PAL, rgb, mix, S, ramp, grass
from kits import Kit, fill, patches, specks, band, tint, tnoise_wide
from kits_env import ragged, blob, edges, corners, planks, tuft
from kits_blend import Into, painter_of

GRASS, LEAF, EARTH, PALE, SETTS, WHITE, WOOD, SLEEP, EB, YB, EDGE, RED, ROSE, GLASS, GREEN, BRASS, BASE = (PAL[n] for n in (
    'Grass', 'Leaves', 'Earth', 'Pale stone', 'Setts', 'White paint', 'Wood', 'Sleeper', 'Engine black', 'Yellow brick', 'Edge stone',
    'Signal red', 'Plaster rose', 'Glass', 'Green paint', 'Brass', 'Stone base'))
FW, FY, FB = '#FFFFFF', '#F6D23A', '#8FB6F2'            # the flower colours of the palette
hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in c)
blend = lambda a, b, t: hexc(mix(rgb(a), rgb(b), t))


def flower(L, x, y, petal, heart, r=1.1):
    for ax, ay in ((-r * 1.25, 0), (r * 1.25, 0), (0, -r * 1.25), (0, r * 1.25)):
        L.dot(x + ax, y + ay, r, petal)
    L.dot(x, y, r * 0.8, heart)


def straw(L, rmp, n, lmin, lmax, slope=0.25, width=1.1):
    """Loose straws that lie mostly one way."""
    for i in range(n):
        x, y, ln = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h), L.rng.uniform(lmin, lmax)
        a = L.rng.uniform(-slope, slope)
        L.stroke(x, y, x + np.sin(a) * ln, y + np.cos(a) * ln, width, rmp[L.rng.randint(len(rmp))], 0.85)


def rural(root):
    K = Kit(root, 'rural', 32)

    # ================================================================ A. the hillside and the fields
    L = Layer(128, 128, 2201)                                          # a meadow: grass with small flowers, calm
    grass(L, np.full((L.H, L.W), 2.0), 0.4)
    for i in range(46):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        c = [FW, FY, FW, FY, FB, RED[3]][i % 6]
        if i % 3:
            L.dot(x, y, 1.0, c); L.dot(x + 1.6, y + 0.8, 0.8, c)
        else:
            flower(L, x, y, c, FY if c != FY else BRASS[1], 0.9)
    K.save('meadow', L, 14, 'a meadow: grass with small flowers. The hillside behind the track, a village green')

    L = Layer(128, 128, 2202)                                          # a field of ripe wheat, seen from above: rows of ears
    n = tnoise_wide(L, 40, 12, 2)
    fill(L, np.where((n > 0.6)[..., None], rgb(YB[3]), np.where((n < 0.28)[..., None], rgb(blend(YB[2], YB[1], 0.5)), rgb(YB[2]))))
    v = (L.Y + (L.noise(30, 4) - 0.5) * 3) % 8
    L.paint((v > 6.2) & (L.noise(5, 5) > 0.25), mix(L.rgb, rgb(YB[1])[None, None, :], 0.55))     # the shade between two rows
    for i in range(520):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        L.stroke(x, y, x + L.rng.uniform(-0.5, 0.5), y - L.rng.uniform(1.6, 2.6), 0.9, [EDGE[3], YB[3], YB[1]][i % 3], 0.8)
    K.save('wheat-field', L, 10, 'a field of ripe wheat, seen from above. Nobody walks in it: a field on the hillside')

    L = Layer(128, 128, 2203)                                          # a mown hay field: pale stripes, and the cut hay in rows
    stripe = ((L.Y + (L.noise(40, 2) - 0.5) * 4) // 16) % 2 > 0
    pale = blend(GRASS[3], YB[3], 0.35)
    fill(L, np.where(stripe[..., None], rgb(pale), rgb(GRASS[3])))
    L.paint(L.noise(11, 3) > 0.72, rgb(blend(GRASS[2], GRASS[3], 0.5)))
    for i in range(240):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        L.stroke(x, y, x + L.rng.uniform(-0.8, 0.8), y - L.rng.uniform(1.4, 2.4), 0.9, [GRASS[2], pale][i % 2], 0.7)
    for row in range(4):                                               # windrows: the cut hay lies in rows to dry
        y0 = row * 32 + 22
        for i in range(90):
            x = L.rng.uniform(0, 128)
            y = y0 + (L.noise(30, 6)[int(y0 * S) % L.H, int(x * S) % L.W] - 0.5) * 5 + L.rng.uniform(-1.6, 1.6)
            L.stroke(x, y, x + L.rng.uniform(2, 5), y + L.rng.uniform(-0.8, 0.8), 1.2, [YB[2], YB[3], EDGE[2]][i % 3], 0.9)
    K.save('hay-field', L, 12, 'a mown hay field: pale stripes, and the cut hay lying in rows to dry')

    L = Layer(128, 128, 2204)                                          # a ploughed field: furrows with a lit ridge and a shaded side
    v = (L.Y + (L.noise(34, 2) - 0.5) * 3.5) % 8
    c = np.where((v < 2.2)[..., None], rgb(EARTH[3]), np.where((v < 5.2)[..., None], rgb(EARTH[2]), rgb(EARTH[1])))
    c = np.where(((v > 6.9) & (L.noise(6, 3) > 0.3))[..., None], rgb(EARTH[0]), c)
    fill(L, c)
    specks(L, 260, [EARTH[1], EARTH[3], EARTH[0]], 0.5, 1.0, 0.6)
    K.save('ploughed-field', L, 10, 'a ploughed field: brown furrows')

    for name, upright in (('lane-across', False), ('lane-along', True)):      # a country lane: two ruts, grass between them
        L = Layer(48 if upright else 128, 128 if upright else 48, 2205 + upright, wrap=(not upright, upright))
        v = (L.X if upright else L.Y) + (L.noise(40, 1) - 0.5) * 4
        there = (v > 5 + (L.noise(5, 2) - 0.5) * 5) & (v < 43 + (L.noise(5, 3) - 0.5) * 5)
        L.paint(there, np.where((L.noise(12, 4) > 0.6)[..., None], rgb(EARTH[3]), rgb(EARTH[2])))
        for a, b in ((10, 18), (30, 38)):                              # the ruts
            L.paint(there & (v > a) & (v < b) & (L.noise(7, 5) > 0.22), rgb(EARTH[1]))
            L.paint(there & (v > b - 1.4) & (v < b) & (L.noise(7, 5) > 0.3), rgb(EARTH[0]))
        mid = (np.abs(v - 24) < 3.2 + (L.noise(6, 6) - 0.5) * 5) & (L.noise(9, 7) > 0.3)
        L.paint(mid, np.where((L.noise(8, 8) > 0.55)[..., None], rgb(GRASS[2]), rgb(GRASS[1])))
        specks(L, 90, [EARTH[0], EARTH[3]], 0.5, 0.9, 0.6, where=there & ~mid)
        K.save(name, L, 10, 'a country lane laid over grass or a field: two ruts and grass between them', 'up and down' if upright else 'sideways')

    # ================================================================ B. a country platform
    L = Layer(128, 128, 2210)                                          # rammed gravel: light and calm, people walk here
    fill(L, patches(L, [SETTS[3], blend(SETTS[3], SETTS[2], 0.5)], 26, 1, [0.6]))         # half a step between the blotches: calm
    specks(L, 900, [SETTS[2], SETTS[3], SETTS[3]], 0.45, 0.9, 0.5)
    st = Stones(L)
    for i in range(110):
        s = L.rng.uniform(2.0, 3.4)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s, s * 0.8, s * 0.4, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [SETTS[2], SETTS[3], SETTS[2]], None, rim=1.0, light=0.05, dark=0.07, wob=0.4, blotch=0.2)
    K.save('platform-gravel', L, 10, 'the floor of a country platform: rammed gravel, light and calm')

    L = Layer(128, 20, 2211, wrap=(True, False))                       # its edge at the track: a timber beam with a worn white line
    band(L, -2, 0, 130, 9, SLEEP[2]); band(L, -2, 0, 130, 1.6, SLEEP[3]); band(L, -2, 7.6, 130, 9, SLEEP[0])
    for x in (0, 43, 86):                                              # where two beams meet, and a bolt
        band(L, x - 0.6, 0, x + 0.6, 9, SLEEP[0]); L.dot(x + 5, 4.5, 1.2, EB[1]); L.dot(x + 4.7, 4.2, 0.5, EB[3])
    for i in range(60):
        x = L.rng.uniform(0, 128); L.stroke(x, L.rng.uniform(2, 7), x + L.rng.uniform(3, 9), L.rng.uniform(2, 7), 0.7, SLEEP[1], 0.5)
    band(L, -2, 11.5, 130, 15.5, WHITE[2]); band(L, -2, 11.5, 130, 12.3, WHITE[3])
    L.paint((L.noise(5, 3) > 0.66) & (L.Y > 11.5) & (L.Y < 15.5), rgb(SETTS[2]))            # the paint is worn
    L.a = L.a * ((L.Y < 9) | ((L.Y > 11.5) & (L.Y < 15.5)))
    K.save('platform-edge-timber-top', L, 10, 'the edge of a country platform at the track: a timber beam, and a worn white line behind it. Laid on the platform floor', 'sideways')

    L = Layer(128, 28, 2212, wrap=(True, False))                       # the face of the platform: old sleepers on end
    for i in range(16):
        x = i * 8
        c = [SLEEP[1], SLEEP[2], SLEEP[1], SLEEP[2], SLEEP[3]][L.rng.randint(5)]
        top = L.rng.uniform(0, 1.2)
        band(L, x + 0.4, top, x + 7.6, 29, c, 1, 0.5); band(L, x + 0.4, top, x + 1.6, 29, blend(c, SLEEP[3], 0.5)); band(L, x + 6.4, top, x + 7.6, 29, SLEEP[0])
        for k in range(3):
            xx = x + L.rng.uniform(2, 6); y = L.rng.uniform(3, 20); L.stroke(xx, y, xx, y + L.rng.uniform(3, 7), 0.7, SLEEP[0], 0.5)
    tint(L, 1 - 0.14 * ramp(L.Y, 16, 28))
    K.save('platform-wall-sleepers', L, 10, 'the face of a country platform towards the track: old sleepers standing on end', 'sideways')

    # ================================================================ C. what stands along the track and the fields (painted from the side: it stands)
    L = Layer(128, 30, 2220, wrap=(True, False))                       # wheat at the edge of the field
    for i in range(120):
        x = L.rng.uniform(0, 128); h = L.rng.uniform(17, 26); lean = L.rng.uniform(-2.5, 2.5)
        L.stroke(x, 30, x + lean * 0.5, 30 - h * 0.6, 1.0, YB[1]); L.stroke(x + lean * 0.5, 30 - h * 0.6, x + lean, 30 - h, 0.9, YB[2])
        for k in range(4):                                             # the ear
            L.dot(x + lean + (k % 2 - 0.5) * 1.1, 30 - h + k * 1.3 - 2.6, 1.0, [YB[3], EDGE[3]][k % 2])
    K.save('wheat-edge', L, 8, 'wheat seen from the side: stands at the near edge of a wheat field', 'sideways')

    L = Layer(128, 24, 2221, wrap=(True, False))                       # a verge of tall grass with seed heads and a few flowers
    for i in range(170):
        x = L.rng.uniform(0, 128); h = L.rng.uniform(8, 20); lean = L.rng.uniform(-3, 3)
        c = [GRASS[0], GRASS[1], GRASS[1], GRASS[2], LEAF[1]][i % 5]
        L.stroke(x, 24, x + lean * 0.5, 24 - h * 0.6, 1.3, c); L.stroke(x + lean * 0.5, 24 - h * 0.6, x + lean, 24 - h, 0.9, GRASS[2] if i % 2 else c)
        if i % 9 == 0:
            L.dot(x + lean, 24 - h, 1.1, EDGE[2]); L.dot(x + lean + 0.5, 24 - h + 1.6, 0.9, EDGE[1])
        if i % 14 == 3:
            L.dot(x + lean, 24 - h, 1.2, [FW, FY, RED[3]][i % 3])
    K.save('verge-tall', L, 10, 'a verge of tall grass seen from the side: stands along the track, a fence or a lane', 'sideways')

    L = Layer(128, 46, 2222, wrap=(True, False))                       # a hedgerow: a ragged top, blossom and berries
    top = 7 + (L.noise(18, 1) - 0.5) * 9 + (L.noise(6, 2) - 0.5) * 5
    st = Stones(L)
    for i in range(int(128 * 46 / 9)):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 46)
        s = L.rng.uniform(3.5, 6.0)
        st.box(x, y, s, s * 0.85, s * 0.42, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [LEAF[1], LEAF[2], LEAF[2], LEAF[3], LEAF[1]], LEAF[0], rim=1.3, light=0.12, dark=0.22, tone=0.04, wob=0.5, blotch=0.5, shadow=0.85)
    tint(L, 1 + 0.07 * (L.Y < top + 6) - 0.14 * ramp(L.Y, 28, 46))
    band(L, -2, 43, 130, 46, LEAF[0], 0.7)
    for i in range(34):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(10, 40)
        if i % 3 == 0:
            L.dot(x, y, 1.0, RED[2]); L.dot(x + 1.8, y + 1.0, 0.9, RED[3])           # hips and berries
        else:
            flower(L, x, y, FW, FY, 0.8)                                            # hawthorn and bramble blossom
    L.a = L.a * (L.Y > top)
    K.save('hedgerow-front', L, 14, 'a country hedgerow seen from the front: a ragged top, blossom and berries. Stands along a field or a lane', 'sideways')

    def post_rail(L, gate):
        grey = [blend(SLEEP[2], BASE[2], 0.45), blend(SLEEP[3], BASE[2], 0.45), blend(SLEEP[3], BASE[3], 0.5)]      # weathered wood
        if gate:                                                       # five bars, a brace, hung between two posts
            for y in (9, 14, 19, 24, 29):
                band(L, 6, y, 58, y + 2.4, grey[1]); band(L, 6, y, 58, y + 0.8, grey[2])
            L.stroke(8, 30, 56, 10, 2.0, grey[0]); band(L, 30.5, 9, 33, 31.4, grey[1])
            posts = (1.5, 57.5)
        else:
            for y in (11, 22):                                         # two split rails, a little crooked
                L.stroke(-2, y + 1.2, 66, y + 1.2, 3.0, grey[1]); L.stroke(-2, y + 0.3, 66, y + 0.3, 1.0, grey[2]); L.stroke(-2, y + 2.4, 66, y + 2.4, 0.8, grey[0], 0.8)
            posts = (29.5,)
        for x in posts:
            band(L, x, 4, x + 5, 37, grey[1], 1, 0.6); band(L, x, 4, x + 1.3, 37, grey[2]); band(L, x + 3.8, 4, x + 5, 37, grey[0]); band(L, x, 4, x + 5, 5.2, grey[2])

    L = Layer(64, 36, 2223, wrap=(True, False)); post_rail(L, False)
    K.save('fence-post-rail', L, 8, 'a post and rail fence of weathered wood, seen from the front: round a field or along the track', 'sideways')
    L = Layer(64, 36, 2224, wrap=(False, False)); post_rail(L, True)
    K.save('fence-gate', L, 8, 'a five-bar field gate, one length of the post and rail fence; it stays shut', 'no')

    for name, seed, petal, heart in (('poppies', 2225, RED[2], EB[0]), ('cornflowers', 2226, FB, PAL['Navy and blue'][3]), ('cow-parsley', 2227, FW, WHITE[1])):
        tall = name == 'cow-parsley'
        L = tuft([GRASS[0], GRASS[1], GRASS[2], GRASS[3]], seed, 22, 24 if tall else 20, 9)
        for i in range(5):
            x, y = 4 + i * 3.6 + L.rng.uniform(-1, 1), L.rng.uniform(3, 9)
            L.stroke(x, y, 11 + (x - 11) * 0.3, L.h - 4, 0.8, LEAF[1])
            if tall:                                                   # a flat head of many small white flowers
                for k in range(5):
                    L.dot(x + (k - 2) * 1.1, y + abs(k - 2) * 0.4, 0.8, petal)
            else:
                L.dot(x, y, 1.9, petal); L.dot(x - 0.5, y - 0.5, 0.9, RED[3] if name == 'poppies' else FW, 0.7); L.dot(x, y + 0.2, 0.6, heart)
        K.save(name, L, 10, f'{name.replace("-", " ")} in the grass, painted from the side: they stand at a verge or at the edge of a field', 'no')

    # ================================================================ D. walls of a country town
    L = Layer(48, 64, 2230, wrap=(False, False))                       # climbing roses: they hang off the wall, like the ivy
    stems = [(24, 64, 18, 36, 8, 12), (24, 64, 30, 30, 40, 8), (18, 36, 26, 14, 24, 2)]
    for x0, y0, x1, y1, x2, y2 in stems:
        L.stroke(x0, y0, x1, y1, 1.6, WOOD[1]); L.stroke(x1, y1, x2, y2, 1.3, WOOD[1])
    dens = blob(L, 2, 0.8)
    for i in range(150):
        x, y = L.rng.uniform(1, 47), L.rng.uniform(1, 58)
        if dens[int(y * S), int(x * S)]:
            L.dot(x + 0.5, y + 0.6, 2.2, LEAF[0]); L.dot(x, y, 2.1, [LEAF[1], LEAF[2], LEAF[2], LEAF[3]][i % 4])
    for i in range(26):
        x, y = L.rng.uniform(4, 44), L.rng.uniform(3, 52)
        if dens[int(y * S), int(x * S)]:
            c = [RED[2], ROSE[2], RED[3], ROSE[3]][i % 4]
            L.dot(x + 0.5, y + 0.6, 2.3, LEAF[0]); L.dot(x, y, 2.2, c); L.dot(x - 0.6, y - 0.6, 1.0, ROSE[3] if i % 2 else RED[3]); L.dot(x + 0.5, y + 0.5, 0.7, RED[1])
    K.save('roses-climbing', L, 14, 'climbing roses on a wall. They hang 0.1 to 0.15 m off the wall, with a shadow, like the ivy', 'no')

    L = Layer(64, 14, 2231, wrap=(True, False))                        # the valance of a station canopy: white boards cut to points
    for i in range(8):
        x = i * 8
        band(L, x + 0.3, 0, x + 7.7, 9, WHITE[2]); band(L, x + 0.3, 0, x + 1.3, 9, WHITE[3]); band(L, x + 6.8, 0, x + 7.7, 9, WHITE[0])
        iy, ix, X, Y = L.win(x, 8, x + 8, 14)
        L.paint_win(iy, ix, np.clip(0.5 - (np.abs(X - x - 4) * 1.25 + (Y - 9) - 4.6) * S, 0, 1) * (Y >= 8.5), rgb(WHITE[2]))
        L.dot(x + 4, 8.2, 1.0, WHITE[0])                                # the round hole in each board
    band(L, -2, 0, 66, 1.4, WHITE[3])
    K.save('canopy-valance', L, 6, 'the valance under the edge of a station canopy: white boards cut to points. Hangs 0.1 m in front of what is behind it', 'sideways')

    L = Layer(64, 64, 2232)                                            # a whitewashed wall: rough, with the brick showing faintly
    fill(L, patches(L, [WHITE[2], WHITE[3]], 18, 1, [0.55]))
    rowy = (L.Y % 8 < 0.9) & (L.noise(6, 2) > 0.62)
    L.paint(rowy, rgb(WHITE[1]))
    specks(L, 120, [WHITE[1], WHITE[3]], 0.5, 1.0, 0.5)
    K.save('wall-whitewash', L, 8, 'a whitewashed wall of a cottage or a barn: rough, the courses showing faintly')

    L = Layer(64, 16, 2233, wrap=(True, False))                        # its tarred foot
    fill(L, patches(L, [EB[1], EB[2]], 12, 1, [0.6]))
    band(L, -2, 0, 66, 1.4, EB[3]); band(L, -2, 14.4, 66, 16, EB[0])
    specks(L, 50, [EB[0], EB[3]], 0.5, 0.9, 0.5)
    K.save('wall-tar-foot', L, 6, 'the black tarred foot of a whitewashed wall, half a metre high', 'sideways')

    L = planks([EB[0], EB[1], EB[2], EB[3]], 2234, 64, 64, 8, blotch=0.5, knots=3)
    K.save('barn-boards-tarred', L, 8, 'the black tarred boards of a barn or a shed')

    # ================================================================ F. the curated view to the north: background only, out of the players' reach
    SKY = '#BFD9E6'
    haze = lambda c, t: blend(c, SKY, t)
    L = Layer(256, 96, 2240, wrap=(True, False))                       # far hills with a patchwork of fields; sky shows over them
    tw = 6.28318 / 256
    ridges = [(30 + 9 * np.sin(L.X * tw * 2 + 1.0) + 4 * np.sin(L.X * tw * 5 + 0.3), 0.5),       # the far ridge, hazy
              (48 + 8 * np.sin(L.X * tw * 3 + 2.2) + 3 * np.sin(L.X * tw * 7 + 1.1), 0.3),
              (70 + 6 * np.sin(L.X * tw * 2 + 4.0) + 3 * np.sin(L.X * tw * 6 + 0.7), 0.12)]     # the near slope
    for k, (top, hz) in enumerate(ridges):
        m = L.Y > top
        u = L.X + (L.Y - top) * (0.9 - k * 0.5)                        # the fields slant with the slope
        cell = np.floor(u / (26 + 8 * k)).astype(int) + np.floor((L.Y - top) / (15 + 5 * k)).astype(int) * 3
        kinds = [GRASS[2], YB[2], GRASS[3], EARTH[2], GRASS[1], blend(GRASS[3], YB[3], 0.4), GRASS[2]]
        colr = np.zeros(L.rgb.shape)
        for i, c in enumerate(kinds):
            colr[(cell + k * 2) % len(kinds) == i] = rgb(haze(c, hz))
        L.paint(m, colr)
        line = (np.abs(u % (26 + 8 * k)) < 1.3) | (np.abs((L.Y - top) % (15 + 5 * k)) < 1.1)       # hedges between the fields
        L.paint(m & line & (L.Y > top + 2), rgb(haze(LEAF[1], hz)))
        L.paint(m & (L.Y < top + 1.6), rgb(haze(GRASS[3], hz)))                                   # the lit crest
        for i in range(10 + 6 * k):                                    # single trees and small woods on the hedges
            x = (i * 256 / (10 + 6 * k) + 7 * k) % 256
            y = float(top[0, int(x * S) % L.W]) + 6 + (i * 37 % (12 + 6 * k))
            r = 2.2 + k * 0.8
            L.dot(x + 0.8, y + 0.8, r, haze(LEAF[0], hz)); L.dot(x, y, r, haze(LEAF[1], hz)); L.dot(x - r * 0.3, y - r * 0.3, r * 0.5, haze(LEAF[2], hz))
    L.stroke(150, 96, 168, 84, 2.2, haze(EARTH[3], 0.12)); L.stroke(168, 84, 160, 74, 1.8, haze(EARTH[3], 0.12))      # a lane goes up the near slope
    K.save('far-hills', L, 24, 'far hills with a patchwork of fields, the sky showing over them. Stands as a flat band behind everything, 3 m tall', 'sideways')

    L = Layer(128, 40, 2241, wrap=(True, False))                       # a far line of trees
    for i in range(30):
        x = i * 128 / 30 + L.rng.uniform(-1.5, 1.5)
        poplar = i in (4, 13, 15, 24)
        r = L.rng.uniform(6, 10); y = 40 - r * 1.1 - L.rng.uniform(0, 9)
        c = [haze(LEAF[0], 0.25), haze(LEAF[1], 0.25), haze(LEAF[2], 0.25)]
        if poplar:
            t0 = L.rng.uniform(2, 9)
            for yy in np.arange(t0 + 3, 40, 2.0):
                w = 3.6 * min(1, (yy - t0) / 10)
                L.dot(x + 0.7, yy + 0.5, w, c[0]); L.dot(x, yy, w, c[1]); L.dot(x - w * 0.35, yy - 0.5, w * 0.45, c[2])
        else:
            L.dot(x + 1, y + 1, r, c[0]); L.dot(x, y, r, c[1]); L.dot(x - r * 0.3, y - r * 0.35, r * 0.55, c[2])
    band(L, -2, 34, 130, 41, haze(LEAF[0], 0.25))
    K.save('far-treeline', L, 8, 'a far line of trees, with a poplar here and there. Stands as a flat band in front of the far hills', 'sideways')

    L = Layer(96, 44, 2242, wrap=(False, False))                       # a far village: roofs among trees, a small church tower
    hz = 0.2
    CREAM, ROOF = PAL['Plaster cream'], PAL['Roof tile']
    for x, w, h, wall in ((8, 16, 9, CREAM[1]), (27, 13, 8, WHITE[2]), (58, 18, 9, CREAM[2]), (78, 12, 8, WHITE[1])):
        y = 40 - h
        band(L, x, y, x + w, 40, haze(wall, hz)); band(L, x + w - 2, y, x + w, 40, haze(BASE[2], hz))
        iy, ix, X, Y = L.win(x - 2, y - 8, x + w + 2, y + 1)
        L.paint_win(iy, ix, np.clip(0.5 - (np.abs(X - x - w / 2) * (7 / (w / 2 + 1.5)) + (y - Y) - 7) * S, 0, 1) * (Y <= y + 0.5), rgb(haze(ROOF[2], hz)))
        for k in range(2):
            band(L, x + 3 + k * (w - 9), y + 3, x + 6 + k * (w - 9), y + 6, haze(GLASS[2], hz))
    band(L, 44, 12, 51, 40, haze(WHITE[2], hz)); band(L, 49.4, 12, 51, 40, haze(BASE[2], hz))                       # the church tower
    iy, ix, X, Y = L.win(42, 0, 53, 13)
    L.paint_win(iy, ix, np.clip(0.5 - (np.abs(X - 47.5) * 2.6 + (12 - Y) - 11) * S, 0, 1) * (Y <= 12.5), rgb(haze(ROOF[1], hz)))
    band(L, 46.4, 17, 48.6, 21, haze(GLASS[1], hz))
    for i in range(16):
        x = 3 + i * 6 + L.rng.uniform(-1.5, 1.5); r = L.rng.uniform(2.4, 3.8) + 1.6 * (i % 5 == 0); y = 42.5 - r * 0.7
        if 42 < x < 53:
            continue
        L.dot(x + 0.8, y + 0.8, r, haze(LEAF[0], hz)); L.dot(x, y, r, haze(LEAF[1], hz)); L.dot(x - r * 0.3, y - r * 0.3, r * 0.5, haze(LEAF[2], hz))
    K.save('far-village', L, 16, 'a far village, kept small: roofs among trees and a church tower. Stands in front of the far hills', 'no')

    # ---- a flat, open horizon. Jonas, 2 January 2027, on the platform of the models chat: "I want the horizon to have
    # more openess to it, and flatter." Shown at half size there, so one texture pixel is about one game pixel.
    WATER = PAL['Water']
    L = Layer(512, 40, 2250, wrap=(True, False))                       # very flat farmland going away to the horizon
    top = 2.5 + 1.2 * np.sin(L.X * 6.28318 / 512 * 2 + 0.6) + 0.6 * np.sin(L.X * 6.28318 / 512 * 5 + 2.0)       # almost a straight line
    rowsy = [(40, 28, 0.0), (28, 19, 0.12), (19, 12.5, 0.26), (12.5, 8, 0.4), (8, 5, 0.52), (5, 0, 0.62)]      # bands of fields: thinner and hazier upwards
    kinds = [GRASS[2], YB[2], blend(GRASS[3], YB[3], 0.35), GRASS[1], EARTH[2], GRASS[3], YB[3], GRASS[2]]
    for r, (y1, y0, hz) in enumerate(rowsy):
        wide = [96, 128, 64, 128, 256, 512][r]                         # each divides 512, so the strip repeats
        cell = np.floor((L.X + r * 37 + (L.Y - y0) * 1.5) % 512 / wide).astype(int)
        colr = np.zeros(L.rgb.shape)
        for i in range(512 // wide + 1):
            colr[cell == i] = rgb(haze(kinds[(i * 3 + r * 2) % len(kinds)], hz))
        m = (L.Y >= y0) & (L.Y < y1) & (L.Y > top)
        L.paint(m, colr)
        L.paint(m & (L.Y < y0 + (1.2 if r < 3 else 0.7)), rgb(haze(LEAF[1], hz)))                       # a hedge line as a thin streak
        edge = ((L.X + r * 37 + (L.Y - y0) * 1.5) % wide) < (1.2 if r < 3 else 0.8)
        L.paint(m & edge, rgb(haze(LEAF[1], hz)))
        for i in range([9, 8, 7, 6, 4, 0][r]):                         # a few tiny clumps of trees on the hedge lines
            x = (i * 512 / max(1, [9, 8, 7, 6, 4, 1][r]) + r * 53) % 512; rr = [3.2, 2.6, 2.0, 1.5, 1.1, 1][r]
            L.dot(x + 0.6, y0 + 0.3, rr, haze(LEAF[0], hz)); L.dot(x, y0 - 0.2, rr, haze(LEAF[1], hz)); L.dot(x - rr * 0.3, y0 - 0.2 - rr * 0.3, rr * 0.5, haze(LEAF[2], hz))
    L.a = L.a * (L.Y > top - 0.2)
    K.save('far-plain', L, 24, 'very flat farmland going away to the horizon: long thin fields that get thinner and hazier upwards. Its top is almost a straight line, clear above', 'sideways')

    L = Layer(512, 14, 2251, wrap=(True, False))                       # one very low, long, pale rise behind the plain
    top = 7 - 4.5 * np.sin(L.X * 6.28318 / 512 + 1.0) ** 2 - 1.2 * np.sin(L.X * 6.28318 / 512 * 3 + 0.4)
    far = haze(blend(LEAF[2], WATER[1], 0.5), 0.55)
    L.paint(L.Y > top, rgb(far)); L.paint((L.Y > top) & (L.Y < top + 1.2), rgb(haze(far, 0.3)))
    K.save('far-rise', L, 4, 'one very low, long, pale blue-green rise, to stand behind the far plain. Clear above', 'sideways')

    L = Layer(512, 96, 2252, wrap=(True, False))                       # a calm open sky: a little deeper blue upwards, long flat clouds near the foot
    deep = blend(SKY, WATER[1], 0.55)
    step = np.clip(np.floor((96 - L.Y) / 96 * 5 + (L.noise(60, 1) - 0.5) * 0.5), 0, 4) / 4      # five flat bands, not a smooth fade: it is pixel art
    fill(L, mix(rgb(SKY)[None, None, :], rgb(deep)[None, None, :], step[..., None]))
    n = tnoise_wide(L, 120, 7, 3) * 0.7 + tnoise_wide(L, 48, 5, 4) * 0.3
    low = ramp(L.Y, 40, 62) * (1 - ramp(L.Y, 84, 94))
    cloud = n * low > 0.5
    L.paint(cloud, rgb(blend(WHITE[3], SKY, 0.25)))
    under = cloud & ~np.roll(cloud, -3 * S // 4 * 2, 0)
    L.paint(under, rgb(blend(WHITE[3], SKY, 0.6)))
    K.save('sky-open', L, 12, 'a calm open sky: the sky colour #BFD9E6 at the foot, a little deeper blue upwards, a few long flat soft clouds near the foot', 'sideways')

    # a tall sky, for when the lobby's camera glides north until the level line is in the middle of the phone (rule C2b of
    # the Form: the horizon must hold up when seen from the lobby, for events). Its lowest 96 rows are `sky-open` itself.
    L = Layer(512, 480, 2253, wrap=(True, False))
    top_c = blend(WATER[1], WATER[0], 0.35)
    step = np.clip(np.floor((480 - L.Y) / 480 * 8 + (L.noise(90, 1) - 0.5) * 0.5), 0, 7) / 7       # eight flat bands upwards
    step[L.Y < 6] = 1.0                                                # the top rows are one flat colour
    fill(L, mix(rgb(deep)[None, None, :], rgb(top_c)[None, None, :], step[..., None]))
    for cx, cy, rx, ry, k in ((70, 400, 95, 20, 1), (330, 330, 120, 26, 2), (180, 235, 80, 17, 3), (455, 160, 100, 20, 4), (250, 90, 70, 14, 5)):      # a few large soft clouds, each at another height
        for dx in (-512, 0, 512):
            d = np.hypot((L.X - cx - dx) / rx, (L.Y - cy) / ry)
            body = (1 - d) + (tnoise_wide(L, 46, 9, 10 + k) - 0.5) * 0.9 + (tnoise_wide(L, 18, 5, 20 + k) - 0.5) * 0.35
            flat = body * (1 - 0.6 * ramp(L.Y, cy + ry * 0.25, cy + ry * 0.7))                      # a flat foot
            m = flat > 0.22
            L.paint(m, rgb(blend(WHITE[3], SKY, 0.25)))
            L.paint(m & ((flat < 0.4) & (L.Y > cy)), rgb(blend(WHITE[3], SKY, 0.6)))               # its shaded underside
    im_top = L.finish(20).convert('RGB')
    low = Image.open(f'{K.dir}/sky-open.png').convert('RGB')
    whole = Image.new('RGB', (512, 576)); whole.paste(im_top, (0, 0)); whole.paste(low, (0, 480))
    whole.save(f'{K.dir}/sky-tall.png')
    K.made['sky-tall'] = dict(w=512, h=576, metres_wide=16.0, metres_tall=18.0, repeat='sideways', background_only=True,
                              use='BACKGROUND ONLY: a tall sky for a view with the level line in the middle of the phone. Its lowest 96 rows are `sky-open`; above, deeper blue in flat bands and a few large soft clouds. Its top row is one flat colour, to go on with above it')
    print('sky-tall top row', '#%02X%02X%02X' % whole.getpixel((0, 0)), len(set(whole.crop((0, 0, 512, 1)).getdata())), 'colour(s)')

    # ================================================================ G. wild nature for the platform's horizon, in three depths
    # Jonas, 2 January 2027: "this is also too many farms, i dont want any farms, i want nature." From draft 1 of the Form
    # for the platform's horizon: nature only and wild, nothing in rows or lines, no path; near drawn in full, the middle
    # simpler, the far only soft shapes and bands of colour, each calmer and paler than the one in front; quieter than the
    # platform; no pattern that shows within one screen (so these tiles are 256 wide, 8 metres, more than a screen); it
    # ends in sky in one level line.
    dry = blend(GRASS[3], YB[3], 0.3)

    def wild(seed, hz, blades, tussocks, flowers, name, use):
        """One depth of the wild meadow: the same land, with less drawn and more haze the further away it is."""
        L = Layer(256, 128, seed)
        h = lambda c: haze(c, hz)
        if blades:
            grass(L, np.full((L.H, L.W), 2.0), blades)
            if hz:
                L.rgb = mix(L.rgb, rgb(SKY)[None, None, :], hz)
        else:
            fill(L, h(GRASS[2]))
        n = tnoise_wide(L, 80, 34, 2) * 0.6 + tnoise_wide(L, 34, 16, 3) * 0.4          # large uneven patches, half a step apart: soft
        L.paint(n > 0.64, mix(L.rgb, rgb(h(GRASS[3]))[None, None, :], 0.55 if blades else 1.0))
        L.paint(n < 0.32, mix(L.rgb, rgb(h(blend(GRASS[1], GRASS[2], 0.6)))[None, None, :], 0.55 if blades else 1.0))
        L.paint((tnoise_wide(L, 60, 20, 5) > 0.72) & (L.noise(9, 6) > 0.3), mix(L.rgb, rgb(h(dry))[None, None, :], 0.5))       # drier grass, in drifts
        for i in range(tussocks):                                      # tussocks, strewn, never along a line
            x, y = L.rng.uniform(0, 256), L.rng.uniform(0, 128)
            if blades:
                L.dot(x, y + 0.6, 2.2, h(GRASS[0]), 0.7)
                for k in range(5):
                    a = (k - 2) * 0.42 + L.rng.uniform(-0.12, 0.12); ln = L.rng.uniform(3.5, 6)
                    L.stroke(x, y, x + np.sin(a) * ln, y - np.cos(a) * ln, 1.1, h([GRASS[1], GRASS[2], GRASS[3]][k % 3]))
            else:
                L.dot(x, y, L.rng.uniform(1.0, 1.7), h(blend(GRASS[1], GRASS[2], 0.5)), 0.8); L.dot(x - 0.5, y - 0.8, 0.8, h(GRASS[3]), 0.8)
        drift = tnoise_wide(L, 70, 18, 8)
        done = 0
        while done < flowers:                                          # flowers in loose drifts
            x, y = L.rng.uniform(0, 256), L.rng.uniform(0, 128)
            if drift[int(y * S) % L.H, int(x * S) % L.W] < 0.58:
                continue
            done += 1
            L.dot(x, y, 0.9 if blades else 0.8, h([FW, blend(FY, FW, 0.45), FW, blend(FY, FW, 0.45), FB][done % 5] if blades else [FW, blend(FY, FW, 0.5)][done % 2]), 0.95 if blades else 0.8)
        K.save(name, L, 16 if blades else 8, use)

    wild(2260, 0.06, 0.28, 44, 60, 'wild-meadow-near', 'wild meadow, near: uneven grass in large soft patches, tussocks and drifts of flowers. Softer than `meadow`. 8 m wide, so no repeat shows within one screen')
    wild(2261, 0.2, 0, 34, 110, 'wild-meadow-mid', 'wild meadow, middle: calmer and paler, soft patches and drifts of pale yellow and white flowers')
    wild(2267, 0.34, 0, 0, 0, 'wild-meadow-far', 'wild meadow, far: calmer and paler again; it meets the foot of `wild-plain` in colour')

    L = Layer(256, 16, 2268, wrap=(True, False))                       # an uneven low edge of soft grass, to hide the line between two depths
    top = 8 + (L.noise(20, 1) - 0.5) * 9 + (L.noise(6, 2) - 0.5) * 5
    L.paint(L.Y > top, np.where((L.noise(12, 3) > 0.55)[..., None], rgb(haze(GRASS[3], 0.1)), rgb(haze(GRASS[2], 0.1))))
    for i in range(150):
        x = L.rng.uniform(0, 256); t0 = float(top[0, int(x * S) % L.W]); ln = L.rng.uniform(2, 5.5)
        L.stroke(x, t0 + 2, x + L.rng.uniform(-1.5, 1.5), t0 + 2 - ln, 1.0, haze([GRASS[1], GRASS[2], GRASS[3]][i % 3], 0.1))
    K.save('wild-grass-edge', L, 8, 'an uneven, low edge of soft grass, clear above: stands where two depths of the wild meadow meet, to hide the line', 'sideways')

    def shrub(L, x, y, r, cols, flat=1.0):
        L.dot(x + r * 0.25, y + r * 0.3 * flat, r, cols[0]); L.dot(x, y, r, cols[1]); L.dot(x - r * 0.3, y - r * 0.32 * flat, r * 0.55, cols[2])

    for name, seed, w, h, blossom in (('wild-bush-a', 2262, 44, 32, FW), ('wild-bush-b', 2263, 34, 24, None)):      # near: bushes, painted from the side
        L = Layer(w, h, seed, wrap=(False, False))
        for i in range(int(w * 0.7)):
            x = L.rng.uniform(5, w - 5); top = h * 0.25 + (abs(x - w / 2) / (w / 2)) ** 2 * h * 0.5
            y = L.rng.uniform(top, h - 4); r = L.rng.uniform(2.6, 4.4)
            shrub(L, x, y, r, [LEAF[0], LEAF[1], LEAF[2]] if i % 3 else [LEAF[1], LEAF[2], LEAF[3]])
        for i in range(int(w * 0.3)):
            x = L.rng.uniform(6, w - 6); y = L.rng.uniform(h * 0.3, h - 8)
            if blossom and L.a[int(y * S), int(x * S)] > 0.5:
                L.dot(x, y, 0.9, blend(blossom, FY, 0.15))
        band(L, 4, h - 3, w - 4, h, LEAF[0], 0.8, 1.2)
        K.save(name, L, 12, 'a wild bush, painted from the side: it stands in the wild grass', 'no')

    L = Layer(34, 22, 2264, wrap=(False, False))                       # stones half sunk in the grass: part of the ground
    for x, y, rx, ry in ((10, 12, 7, 4.5), (23, 9, 6, 4), (22, 16, 4.5, 3)):
        iy, ix, X, Y = L.win(x - rx - 2, y - ry - 2, x + rx + 2, y + ry + 2)
        d = np.hypot((X - x) / rx, (Y - y) / ry)
        L.paint_win(iy, ix, np.clip((1 - d) * 6 + 0.5, 0, 1), rgb(BASE[2]))
        d2 = np.hypot((X - x + rx * 0.25) / (rx * 0.6), (Y - y + ry * 0.3) / (ry * 0.55))
        L.paint_win(iy, ix, np.clip((1 - d2) * 6 + 0.5, 0, 1), rgb(BASE[3]))
        L.paint_win(iy, ix, np.clip((1 - d) * 6 + 0.5, 0, 1) * (Y > y + ry * 0.45), rgb(BASE[1]))
        for k in range(4):                                             # grass grows up against them
            gx = x - rx + k * rx * 0.6 + L.rng.uniform(-1, 1)
            L.stroke(gx, y + ry + 1, gx + L.rng.uniform(-1, 1), y + ry - 2.5, 1.0, GRASS[1 + k % 2])
    K.save('stones-wild', L, 10, 'a few stones half sunk in the grass: part of the ground, walked over', 'no')

    L = Layer(512, 40, 2266, wrap=(True, False))                       # far: only soft shapes and bands of colour, ending in one level line
    tw = 6.28318 / 512
    bands = [(0.34, GRASS[2]), (0.42, blend(GRASS[2], GRASS[3], 0.6)), (0.52, blend(LEAF[2], WATER[1], 0.35)), (0.6, blend(GRASS[3], WATER[2], 0.4)), (0.68, blend(LEAF[2], WATER[1], 0.6))]
    edges_y = [40, 27, 18, 11, 6.5, 3]
    for i, (hz, c) in enumerate(bands):
        y1 = edges_y[i] + (2.2 - i * 0.4) * np.sin(L.X * tw * (2 + i) + i * 1.7) + (1.2 - i * 0.2) * np.sin(L.X * tw * (5 + 2 * i) + i)
        L.paint((L.Y > 3) & (L.Y <= (y1 if i else 41)), rgb(haze(c, hz)))
    for i in range(30):                                                # long uneven drifts of paler grass and of flowers
        t = L.rng.rand() ** 1.3; y = 38 - t * 31; x = L.rng.uniform(0, 512)
        rx = (34 - 20 * t) * L.rng.uniform(0.6, 1.5); ry = max(0.7, 2.0 - 1.5 * t)
        iy, ix, X, Y = L.win(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1)
        c = [blend(GRASS[3], YB[3], 0.3), blend(FY, FW, 0.5), GRASS[3], FW][i % 4]
        L.paint_win(iy, ix, np.clip((1 - np.hypot((X - x) / rx, (Y - y) / ry)) * 5 + 0.5, 0, 1) * 0.55, rgb(haze(c, 0.4 + 0.25 * t)))
    for i in range(9):                                                 # a few tiny soft trees, far apart
        t = L.rng.uniform(0.15, 0.8); y = 37 - t * 30; x = (i * 57 + L.rng.uniform(0, 40)) % 512; r = 3.6 - 2.6 * t
        L.dot(x + r * 0.3, y + r * 0.3, r, haze(LEAF[1], 0.4 + 0.25 * t)); L.dot(x, y, r, haze(LEAF[2], 0.4 + 0.25 * t))
    L.a = L.a * (L.Y > 3)
    K.save('wild-plain', L, 16, 'far wild land: soft bands of colour, long drifts of grass and flowers and a few tiny soft trees, paler upwards, ending in sky in one level line. Clear above. Stands behind everything', 'sideways')

    # ---- two surfaces for low terrain built of a few large tilted planes (asked for by the models chat, after Jonas: "have some
    # polygons, low count, but cleverly used, to make some terrain"). No painted light or shade: each plane gets its own light.
    L = Layer(128, 128, 2270)                                          # the grass of wild-meadow-near on a slope: large calm patches, no upright tufts
    g0 = haze(GRASS[2], 0.06)
    fill(L, g0)
    n = L.noise(44, 1) * 0.6 + L.noise(20, 2) * 0.4
    L.paint(n > 0.62, rgb(haze(blend(GRASS[2], GRASS[3], 0.55), 0.06)))
    L.paint(n < 0.34, rgb(haze(blend(GRASS[1], GRASS[2], 0.6), 0.06)))
    L.paint((L.noise(30, 5) > 0.74) & (L.noise(8, 6) > 0.3), rgb(haze(blend(GRASS[3], dry, 0.5), 0.06)))
    specks(L, 140, [haze(GRASS[3], 0.06), haze(blend(GRASS[1], GRASS[2], 0.5), 0.06)], 0.5, 0.9, 0.55)
    for i in range(14):
        L.dot(L.rng.uniform(0, 128), L.rng.uniform(0, 128), 0.8, [FW, blend(FY, FW, 0.45)][i % 2], 0.9)
    K.save('wild-slope', L, 8, 'the grass of the wild meadow for a tilted plane: large calm patches, no upright tufts, no painted light. For low terrain built of a few planes')

    CS = PAL['Carved stone']
    L = Layer(64, 64, 2271)                                            # pale warm grey rock: large flat patches, a few cracks, no light or shade
    r0 = blend(BASE[2], CS[2], 0.5)
    fill(L, r0)
    n = L.noise(26, 1) * 0.65 + L.noise(11, 2) * 0.35
    L.paint(n > 0.62, rgb(blend(BASE[3], CS[2], 0.5)))
    L.paint(n < 0.33, rgb(blend(BASE[2], CS[1], 0.5)))
    for x0, y0, steps in ((8, 4, 9), (44, 30, 8), (20, 44, 6)):        # cracks that wander
        x, y = x0, y0
        for k in range(steps):
            nx, ny = x + L.rng.uniform(-2.5, 3.5), y + L.rng.uniform(2.5, 4.5)
            L.stroke(x, y, nx, ny, 0.9, blend(BASE[1], BASE[0], 0.5), 0.9); x, y = nx, ny
    specks(L, 60, [blend(BASE[2], CS[1], 0.5), CS[3]], 0.4, 0.8, 0.5)
    K.save('rock-plane', L, 8, 'pale warm grey rock for a tilted plane: large flat patches and a few cracks, no painted light or shade. Goes with `rock-mossy`')

    # ================================================================ E. every soft ground here blends into its neighbour
    for i, (name, what, over) in enumerate((('meadow', 'the meadow', 'a field, a lane or a platform beside it'), ('wheat-field', 'the wheat field', 'the meadow or a lane beside it'),
                                            ('hay-field', 'the hay field', 'the meadow or a field beside it'), ('ploughed-field', 'the ploughed field', 'the meadow or a field beside it'),
                                            ('platform-gravel', 'the gravel of the platform', 'grass or earth beside it'))):
        p = painter_of(Image.open(f'{root}/rural/{name}.png'))
        edges(K, name, p, 4000 + i * 20, what, over)
        corners(K, name, p, 4010 + i * 20, what, over)
    K.close()


def for_models(root):
    """The ten surfaces the models chat asked for, with its names and sizes, into the lobby kit."""
    K = Into(root, 'lobby')

    def thatch(L, rows=True):
        fill(L, patches(L, [EDGE[1], EDGE[2]], 14, 1, [0.58]))
        if rows:                                                       # the layers of a thatched roof
            v = (L.Y + (L.noise(20, 2) - 0.5) * 2.5) % 16
            L.paint(v > 14.2, rgb(EDGE[0])); L.paint(v < 1.6, rgb(EDGE[3]))
        straw(L, [EDGE[0], EDGE[2], EDGE[3], EDGE[3]], int(L.w * L.h / 9), 4, 10, 0.18)

    L = Layer(64, 64, 2301); thatch(L)
    K.save('thatch', L, 10, 'a straw thatch roof in layers, for a cottage')
    L = Layer(64, 24, 2302, wrap=(True, False)); thatch(L, False)
    low = 24 - L.Y + (L.noise(3, 3) - 0.5) * 9 + (L.noise(7, 4) - 0.5) * 6
    L.a = L.a * ((low > 4.5) & ~((L.noise(4, 6) > 0.74) & (L.Y > 9)))
    band(L, -2, 0, 66, 2, EDGE[3], 0.8)
    L.a = L.a * ((low > 4.5) & ~((L.noise(4, 6) > 0.74) & (L.Y > 9)))
    K.save('thatch-hem', L, 10, 'the lower edge of a thatch roof: ragged, with gaps', 'sideways')

    L = Layer(64, 64, 2303)                                            # hay: loose, every way, lighter than thatch
    fill(L, patches(L, [YB[2], YB[3]], 12, 1, [0.55]))
    L.paint(L.noise(7, 2) > 0.76, rgb(YB[1]))
    straw(L, [YB[1], YB[3], EDGE[3], YB[2]], 520, 3, 8, 1.5)
    K.save('hay', L, 10, 'loose hay, for a heap or a bale')

    L = Layer(24, 96, 2304, wrap=(False, False))                       # the sail of a windmill: a lattice with holes
    grey = [blend(SLEEP[2], BASE[2], 0.45), blend(SLEEP[3], BASE[2], 0.45), blend(SLEEP[3], BASE[3], 0.5)]
    band(L, 2, 0, 5.5, 96, grey[1]); band(L, 2, 0, 3.1, 96, grey[2]); band(L, 4.6, 0, 5.5, 96, grey[0])        # the stock
    band(L, 20.5, 6, 22.5, 96, grey[1]); band(L, 12, 6, 13.6, 96, grey[1], 0.9)
    for y in range(6, 96, 9):
        band(L, 4, y, 22.5, y + 2, grey[1]); band(L, 4, y, 22.5, y + 0.7, grey[2])
    K.save('mill-sail', L, 6, 'one sail of a windmill: a wooden lattice with holes, the stock at its left', 'no')

    for name, seed, cols in (('flower-mound-red', 2305, [RED[2], RED[3], ROSE[2]]), ('flower-mound-yellow', 2306, [FY, BRASS[2], FW])):
        L = Layer(64, 32, seed, wrap=(True, False))
        low = 32 - L.Y + (L.noise(4, 3) - 0.5) * 12 + (L.noise(9, 4) - 0.5) * 7
        for i in range(300):
            x, y = L.rng.uniform(0, 64), L.rng.uniform(1, 30)
            L.dot(x + 0.5, y + 0.6, 2.2, LEAF[0]); L.dot(x, y, 2.1, [LEAF[1], LEAF[2], LEAF[2], LEAF[3]][i % 4])
        for i in range(34):
            x, y = L.rng.uniform(0, 64), L.rng.uniform(3, 24)
            c = cols[i % 3]
            L.dot(x + 0.5, y + 0.6, 2.2, LEAF[0]); L.dot(x, y, 2.1, c); L.dot(x - 0.6, y - 0.6, 0.9, FW if c != FW else FY, 0.8)
        L.a = L.a * (low > 6)
        K.save(name, L, 12, 'a mound of leaves and blossoms with a ragged lower edge, for a flower tub or a window box', 'sideways')

    for name, seed, cols in (('flower-top-red', 2311, [RED[2], RED[3], ROSE[2]]), ('flower-top-yellow', 2312, [FY, BRASS[2], FW])):
        L = Layer(32, 32, seed)                                        # a heap of flowers seen from above: mostly blossoms, leaves between
        fill(L, patches(L, [LEAF[1], LEAF[2]], 6, 1, [0.55]))
        specks(L, 40, [LEAF[0], LEAF[3]], 0.8, 1.3, 0.8)
        pts = [(gx * 4.6 + (gy % 2) * 2.3 + L.rng.uniform(-0.7, 0.7), gy * 4.0 + L.rng.uniform(-0.7, 0.7)) for gy in range(8) for gx in range(7)]
        for i, (x, y) in enumerate(pts):
            c = cols[L.rng.randint(3)]
            L.dot(x + 0.5, y + 0.6, 2.0, LEAF[0]); L.dot(x, y, 1.9, c); L.dot(x - 0.5, y - 0.5, 0.8, FW if c != FW else FY, 0.8); L.dot(x + 0.3, y + 0.3, 0.5, RED[1] if 'red' in name else BRASS[1], 0.7)
        K.save(name, L, 12, 'a heap of flowers seen from above: mostly blossoms, leaves between. The crown of a flower tub')

    L = Layer(28, 52, 2307, wrap=(False, False))                       # a cottage door: green boards, a small window, a stone step
    band(L, 0, 0, 28, 52, WHITE[1]); band(L, 2, 2, 26, 49, GREEN[1])
    for x in (2, 8, 14, 20):
        band(L, x, 2, x + 5.4, 49, GREEN[2]); band(L, x, 2, x + 1, 49, GREEN[3]); band(L, x + 4.6, 2, x + 6, 49, GREEN[0])
    band(L, 9, 7, 19, 17, GLASS[1]); band(L, 10, 8, 18, 16, GLASS[2]); L.stroke(10.5, 15, 15, 8.5, 1.0, GLASS[3]); band(L, 13.6, 8, 14.4, 16, GREEN[0]); band(L, 10, 11.6, 18, 12.4, GREEN[0])
    band(L, 2, 22, 26, 24, GREEN[0]); band(L, 2, 40, 26, 42, GREEN[0])
    L.dot(22.5, 30, 1.4, BRASS[2]); L.dot(22.2, 29.7, 0.6, BRASS[3])
    band(L, 0, 49, 28, 52, BASE[2]); band(L, 0, 49, 28, 50, BASE[3])
    K.save('cottage-door', L, 12, 'the door of a cottage: green boards, a small window, a stone step', 'no')

    L = Layer(28, 28, 2308, wrap=(False, False))                       # a cottage window with a flower box
    band(L, 1, 1, 27, 21, WHITE[2]); band(L, 1, 1, 27, 2, WHITE[3]); band(L, 3, 3, 25, 19, GLASS[1])
    for x0, x1 in ((3, 13.4), (14.6, 25)):
        band(L, x0, 3, x1, 10.4, GLASS[2]); band(L, x0, 11.6, x1, 19, GLASS[2])
    L.stroke(5, 9, 10, 4, 1.0, GLASS[3]); L.stroke(16.5, 17.5, 21, 13, 1.0, GLASS[3])
    band(L, 13.4, 3, 14.6, 19, WHITE[2]); band(L, 3, 10.4, 25, 11.6, WHITE[2])
    band(L, 0, 21, 28, 27.5, WOOD[2]); band(L, 0, 21, 28, 22, WOOD[3]); band(L, 0, 26.4, 28, 27.5, WOOD[0])
    for i in range(16):
        x = 1.5 + i * 1.7 + L.rng.uniform(-0.4, 0.4); y = L.rng.uniform(17.5, 21)
        L.dot(x, y + 0.8, 1.5, LEAF[1 + i % 2])
    for i in range(8):
        x = 2.5 + i * 3.3; y = L.rng.uniform(17, 19.5)
        L.dot(x, y, 1.3, [RED[2], FY, RED[3], FW][i % 4]); L.dot(x - 0.3, y - 0.3, 0.5, FW if i % 4 != 3 else FY)
    K.save('cottage-window', L, 12, 'a cottage window with a white frame and a flower box', 'no')
    for n in ('thatch', 'thatch-hem', 'hay', 'mill-sail', 'flower-mound-red', 'flower-mound-yellow', 'cottage-door', 'cottage-window', 'flower-top-red', 'flower-top-yellow'):
        K.info['textures'][n].pop('blending', None)
    K.close()
    print('lobby', len(K.info['textures']), 'pieces')


if __name__ == '__main__':
    if 'models' not in sys.argv[2:]:
        rural(sys.argv[1])
    for_models(sys.argv[1])
