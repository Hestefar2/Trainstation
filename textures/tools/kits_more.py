# Builds all the kits but the ground kit: the five of kits.py with more pieces added to each, and two more
# (the train, and the things that stand about a station). Same way of painting, same palette.
# Usage: python3 kits_more.py <textures folder> [kit name ...]
import sys
import numpy as np
import kits
from kits import Kit, col, fill, patches, specks, band, tint, crack_line, gravel, stone_row, courses, worn, tnoise_wide
from ground import Layer, Stones, shade, pits, cracks, rows, stones_of, grass, grass_patch, tuft, puddle, PAL, rgb, mix, sd_box, S, ramp

DARK = PAL['Ink and paper'][0]          # the darkest colour there is: a very dark brown


# ---------------------------------------------------------------- tools for things (not ground)
def plate(L, x0, y0, x1, y1, rmp, r=1.0, e=1.0, out=True):
    """A flat thing with a dark edge, lit along its top and left and shaded along its bottom and right.
    rmp is a row of the palette: dark, shade, middle, light."""
    o = e if out else 0
    if out:
        band(L, x0, y0, x1, y1, rmp[0], 1, r)
    band(L, x0 + o, y0 + o, x1 - o, y1 - o, rmp[1], 1, max(r - o, 0.3))
    band(L, x0 + o, y0 + o, x1 - o - e, y1 - o - e, rmp[3], 1, max(r - o, 0.3))
    band(L, x0 + o + e, y0 + o + e, x1 - o - e, y1 - o - e, rmp[2], 1, max(r - o - e, 0.3))


def disc(L, x, y, r, rmp, e=1.0):
    L.dot(x, y, r, rmp[0]); L.dot(x, y, r - e, rmp[1]); L.dot(x - e * 0.5, y - e * 0.5, r - e * 1.5, rmp[3]); L.dot(x, y, r - e * 2, rmp[2])


def ring(L, x, y, r, w, c, strength=1.0):
    iy, ix, X, Y = L.win(x - r - w - 1, y - r - w - 1, x + r + w + 1, y + r + w + 1)
    L.paint_win(iy, ix, np.clip(0.5 - (np.abs(np.hypot(X - x, Y - y) - r) - w / 2) * S, 0, 1) * strength, col(c))


GLYPHS = {'1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'], '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
          '3': ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.']}


def glyph(L, ch, x, y, k, c):
    for j, row in enumerate(GLYPHS[ch]):
        for i, v in enumerate(row):
            if v == '#':
                band(L, x + i * k, y + j * k, x + (i + 1) * k, y + (j + 1) * k, c)


def overgrown(L, amount=0.62):
    """How mossy each point is, for a piece that must still fit against its clean twin on every side."""
    edge = np.minimum(np.minimum(L.X, L.w - L.X), np.minimum(L.Y, L.h - L.Y)) / 20
    return L.noise(11, 51) * 0.5 + np.clip(edge, 0, 1) * np.clip((L.noise(30, 52) - 0.42) * 3, 0, 1) * amount


def sprite(w, h, seed):
    return Layer(w, h, seed, wrap=(False, False))


# ---------------------------------------------------------------- 1. track and platform, more
def more_track(K):
    TB, RAIL, SL, CON, WHITE, EARTH, RED = PAL['Track bed'], PAL['Rail'], PAL['Sleeper'], PAL['Concrete'], PAL['White paint'], PAL['Earth'], PAL['Signal red']
    track = K.fn['track']
    RUST = [SL[0], EARTH[0], EARTH[1], EARTH[2]]
    weeds_in = lambda L: grass(L, (L.noise(14, 9) - 0.5) * 2.0, 0.8)
    K.save('track-along-boards', track(221, True, True), 24, 'the up and down track with planks laid in it, to walk across', 'up and down')
    K.save('track-across-overgrown', track(222, False, False, weeds_in, RUST), 24, 'a siding that is no longer used: rusty rails and grass in the gravel', 'sideways')
    K.save('track-along-overgrown', track(223, True, False, weeds_in, RUST), 24, 'a siding that is no longer used, running up and down', 'up and down')

    L = Layer(128, 128, 224)
    gravel(L, [RAIL[0], TB[0], TB[1], TB[2]])
    K.save('ballast-oily', L, 12, 'gravel darkened by oil and soot, where the engines stand')

    L = Layer(128, 128, 225)
    fill(L, TB[1])
    specks(L, 1500, [TB[0], TB[2], TB[0], TB[3], TB[2]], 0.45, 1.0, 0.8)
    gravel(L, TB, 0.12, 2.2, 3.6, see_through=True)
    K.save('cinder-path', L, 10, 'a path of cinders beside the track, for the railwaymen')

    for name, seed, left in (('gravel-edge-left', 226, True), ('gravel-edge-right', 227, False)):
        L = Layer(20, 128, seed, wrap=(False, True))
        gravel(L, TB, 1.2, see_through=True, dens=ramp(L.X if left else 20 - L.X, 2, 14))
        K.save(name, L, 12, f'the ragged {name[12:]} edge of a gravel bed', 'up and down')

    for name, seed, left in (('platform-edge-left', 228, True), ('platform-edge-right', 229, False)):
        L = Layer(20, 128, seed, wrap=(False, True))
        st = Stones(L)
        x_st, x_line = (6.5, 17) if left else (13.5, 3)
        p = L.rng.uniform(0, 20)
        while p < 128 + 20:
            bw = L.rng.uniform(24, 38)
            st.box(x_st, p + bw / 2, 12.2, bw - 1.3, 1.6)
            p += bw
        j, cs = stones_of('Pale stone')
        m = shade(L, st.D, st.ID, st.n, cs, None, rim=1.8, wob=0.8)
        row = np.abs(L.X - x_st) < 6.6
        L.a = np.where(row, 1.0, L.a)
        L.rgb = np.where((row & (m < 0.5))[..., None], rgb(j), L.rgb)
        L.paint((np.abs(L.X - x_line) < 2.1) & worn(L, 6, 3, 0.86), patches(L, [WHITE[2], WHITE[1], WHITE[3]], 7, 4, [0.6, 0.8]))
        K.save(name, L, 16, f'the edge of the platform when the track is to the {name[14:]} of it', 'up and down')

    L = Layer(128, 128, 205)                                           # the same slabs as platform-slabs, overgrown
    st = Stones(L)
    rows(L, st, [32, 32, 32, 32], 30, 50, 1.4, 1.6)
    j, cs = stones_of('Concrete')
    shade(L, st.D, st.ID, st.n, cs, j, rim=2.0, wob=1.0, moss=overgrown(L, 0.9))
    cracks(L, st.specs, 0.2, j, CON[3])
    pits(L, st.D, 60, j, CON[3])
    K.save('platform-slabs-mossy', L, 20, 'the same slabs with moss and grass in them; fits against platform-slabs on every side')

    L = Layer(128, 28, 230, wrap=(True, False))
    st = Stones(L)
    for r in range(4):
        for i in range(9):
            st.box(i * 16 + (8 if r % 2 else 0), r * 7 + 3.5, 16 - 1.1, 7 - 1.1, 0.7)
    a, b, c, d = PAL['Red brick']
    shade(L, st.D, st.ID, st.n, [b, c, c, d, b], PAL['Pale stone'][1], rim=1.2, light=0.07, dark=0.11, tone=0.03, wob=0.5, blotch=0.7, shadow=0.9)
    band(L, -2, 0, 130, 3, a, 0.5)
    K.save('platform-wall-brick', L, 12, 'the side of a brick platform, seen from the track', 'sideways')

    L = Layer(128, 8, 231, wrap=(True, False))
    fill(L, RAIL[0])
    band(L, -2, 1, 130, 7, RAIL[1]); band(L, -2, 1, 130, 2, RAIL[2])
    for x in np.arange(2, 128, 4):
        band(L, x, 2.5, x + 2, 6, DARK)
    K.save('drain-channel-across', L, 6, 'an iron grating across the platform, for rain water', 'sideways')

    L = Layer(64, 48, 232, wrap=(True, False))                         # three steps, going up away from the player
    v = L.Y % 16
    fill(L, CON[2])
    L.paint(v < 1.5, rgb(CON[1])); L.paint((v > 10.5) & (v < 12), rgb(CON[3])); L.paint(v >= 12, rgb(CON[0]))
    tint(L, 1 - 0.035 * (L.noise(7, 2) > 0.62))
    specks(L, 50, [CON[1], CON[3]], 0.4, 0.8, 0.5)
    K.save('platform-steps', L, 8, 'three concrete steps going up, away from the player', 'sideways')

    for ch in '123':
        L = sprite(20, 26, 233 + int(ch))
        glyph(L, ch, 2.5, 2.5, 3, WHITE[2])
        L.a = L.a * worn(L, 4, 3, 0.86)
        K.save(f'platform-number-{ch}', L, 4, f'the number {ch} painted on the platform', 'no')

    L = sprite(48, 32, 237)                                            # spare sleepers in a pile, from above
    for i in range(4):
        plate(L, 2 + L.rng.uniform(-1, 1), 2 + i * 7.2, 46 + L.rng.uniform(-1, 1), 9 + i * 7.2, SL, 0.8)
    for x in (12, 32):
        plate(L, x, 0.5, x + 7, 31.5, [SL[0], SL[2], SL[3], SL[3]], 0.8)
    K.save('sleeper-stack', L, 8, 'a pile of spare sleepers', 'no')

    L = sprite(48, 11, 238)
    plate(L, 1, 1.5, 47, 9.5, SL, 0.8)
    for i in range(6):
        x = L.rng.uniform(5, 36)
        L.stroke(x, L.rng.uniform(3.5, 7.5), x + L.rng.uniform(4, 9), L.rng.uniform(3.5, 7.5), 0.7, SL[0], 0.5)
    K.save('sleeper-single', L, 6, 'one old sleeper lying loose', 'no')

    L = sprite(72, 16, 239)
    for i in range(3):
        y = 2.5 + i * 4.5
        band(L, 2 + i * 2, y - 1.8, 68 + i * 1.5, y + 1.8, RUST[0], 1, 0.5); band(L, 2 + i * 2, y - 1.8, 68 + i * 1.5, y + 0.6, RUST[2], 1, 0.4); band(L, 2 + i * 2, y - 1.8, 68 + i * 1.5, y - 0.9, RUST[3], 1, 0.3)
    K.save('rail-stack', L, 6, 'spare rails, rusty, lying beside the track', 'no')

    L = sprite(52, 40, 240)                                            # a buffer stop, seen from the front
    for x in (7, 37):
        plate(L, x, 10, x + 8, 40, SL, 0.6)
    L.stroke(11, 38, 26, 18, 3.2, SL[0]); L.stroke(41, 38, 26, 18, 3.2, SL[0]); L.stroke(11, 38, 26, 18, 1.6, SL[2]); L.stroke(41, 38, 26, 18, 1.6, SL[2])
    band(L, 1, 6, 51, 18, RED[0], 1, 1.0)
    for i in range(6):
        band(L, 2 + i * 8, 7, 10 + i * 8, 17, RED[2] if i % 2 == 0 else WHITE[2])
    band(L, 2, 7, 50, 8.2, WHITE[3], 0.5)
    for x in (13, 39):
        disc(L, x, 12, 5.2, RAIL)
    K.save('buffer-stop', L, 12, 'the buffer stop at the end of a track, seen from the front', 'no')

    L = sprite(40, 26, 241)
    r = np.hypot((L.X - 20) / 20, (L.Y - 13) / 13)
    gravel(L, [DARK, RAIL[0], RAIL[0], RAIL[1]], 1.3, 2.6, 5, see_through=True, dens=1 - ramp(r, 0.25, 0.9))
    K.save('coal-spill', L, 6, 'spilt coal', 'no')

    L = sprite(34, 22, 242)
    d = (np.hypot((L.X - 17) / 14, (L.Y - 11) / 8) - 1) * 8 + (L.noise(7, 1) - 0.5) * 7
    L.paint(d < 0, rgb(TB[0])); L.paint(d < -2.5, rgb(RAIL[0])); L.paint((d < -3.5) & (L.noise(4, 2) > 0.6), rgb(RAIL[1]))
    K.save('oil-stain', L, 4, 'a stain of oil on the ground', 'no')


# ---------------------------------------------------------------- 2. streets, more
def more_street(K):
    ROAD, RAIL, WHITE, BASE, EARTH, CON, INK = PAL['Road'], PAL['Rail'], PAL['White paint'], PAL['Stone base'], PAL['Earth'], PAL['Concrete'], PAL['Ink and paper']
    paint_piece = K.fn['paint_piece']

    L = Layer(128, 128, 321)
    st = Stones(L)
    rows(L, st, [8] * 16, 8, 13, 1.2, 1.5)
    shade(L, st.D, st.ID, st.n, [ROAD[1], ROAD[2], ROAD[2], ROAD[3]], ROAD[0], rim=1.5, wob=0.9)
    K.save('road-cobbles', L, 12, 'an old road of dark setts')

    for name, seed, upright in (('tram-track-across', 322, False), ('tram-track-along', 323, True)):
        L = Layer(56 if upright else 128, 128 if upright else 56, seed, wrap=(not upright, upright))
        v = L.X if upright else L.Y
        for b in (5, 51):
            L.paint(np.abs(v - b) < 3.2, rgb(RAIL[0]))
            L.paint((np.abs(v - b) < 2.6) & (np.abs(v - b) > 0.7), rgb(RAIL[2]))
            L.paint((v - b > -2.6) & (v - b < -1.7), rgb(RAIL[3]))
        K.save(name, L, 6, 'tram rails, to lay on a road', 'sideways' if not upright else 'up and down')

    L = Layer(128, 128, 324)                                           # bricks in a basket weave
    st = Stones(L)
    for j in range(8):
        for i in range(8):
            for k in (0, 1):
                if (i + j) % 2 == 0:
                    st.box(i * 16 + 8, j * 16 + 4 + 8 * k, 16 - 1.1, 8 - 1.1, 1.2)
                else:
                    st.box(i * 16 + 4 + 8 * k, j * 16 + 8, 8 - 1.1, 16 - 1.1, 1.2)
    j_, cs = stones_of('Paving brick')
    shade(L, st.D, st.ID, st.n, cs, j_, rim=1.4, wob=0.8, moss=L.noise(12, 51) * 0.5)
    pits(L, st.D, 40, j_, PAL['Paving brick'][3])
    K.save('paving-basket', L, 16, 'a pavement of bricks laid in pairs')

    L = Layer(128, 128, 325)                                           # square pavement slabs
    st = Stones(L)
    for j in range(4):
        for i in range(4):
            st.box(i * 32 + 16, j * 32 + 16, 32 - 1.3, 32 - 1.3, 1.4)
    j_, cs = stones_of('Concrete')
    shade(L, st.D, st.ID, st.n, cs, j_, rim=2.0, wob=0.9, moss=L.noise(12, 51) * 0.52)
    cracks(L, st.specs, 0.2, j_, CON[3])
    pits(L, st.D, 50, j_, CON[3])
    K.save('paving-squares', L, 14, 'a pavement of square concrete slabs, one metre each')

    L = Layer(128, 128, 302)                                           # the herringbone of kits.py again, overgrown
    st = Stones(L)
    for j in range(16):
        for i in range(16):
            d = (i - j) % 4
            if d == 0:
                st.box(8 * i + 8, 8 * j + 4, 16 - 1.1, 8 - 1.1, 1.2)
            elif d == 3:
                st.box(8 * i + 4, 8 * j + 8, 8 - 1.1, 16 - 1.1, 1.2)
    j_, cs = stones_of('Paving brick')
    shade(L, st.D, st.ID, st.n, cs, j_, rim=1.4, wob=0.8, moss=overgrown(L))
    pits(L, st.D, 40, j_, PAL['Paving brick'][3])
    K.save('paving-herringbone-mossy', L, 20, 'the herringbone with moss and grass in it; fits against paving-herringbone on every side')

    L = Layer(128, 64, 326)
    fill(L, ROAD[2])
    specks(L, 420, [ROAD[1], ROAD[3], ROAD[1]], 0.35, 0.8, 0.7)
    K.save('cycle-track', L, 8, 'the smooth, lighter asphalt of a cycle track')

    L = sprite(46, 32, 327)
    band(L, 1, 1, 45, 31, ROAD[2], 1, 3); band(L, 2.2, 2.2, 43.8, 29.8, ROAD[0], 1, 2.4)
    specks(L, 40, [ROAD[1], ROAD[2]], 0.4, 0.8, 0.7, where=L.a > 0.5)
    K.save('road-patch', L, 6, 'a place where the road was mended', 'no')

    K.save('road-arrow', paint_piece(24, 54, 328, lambda L: ((np.abs(L.X - 12) < 3) & (L.Y > 20) & (L.Y < 52)) | ((L.Y > 3) & (L.Y < 22) & (np.abs(L.X - 12) < (L.Y - 3) * 0.55)), cell=4), 6, 'a white arrow painted on the road', 'no')
    K.save('stop-line-across', paint_piece(128, 8, 329, lambda L: (L.Y > 1) & (L.Y < 7), (True, False), 4, 0.9), 6, 'a thick white line across the road', 'sideways')
    K.save('stop-line-along', paint_piece(8, 128, 330, lambda L: (L.X > 1) & (L.X < 7), (False, True), 4, 0.9), 6, 'a thick white line along the road', 'up and down')

    L = sprite(24, 24, 331)
    plate(L, 0.5, 0.5, 23.5, 23.5, RAIL, 1.2)
    for gx in np.arange(5, 20, 3.5):
        for gy in np.arange(5, 20, 3.5):
            L.dot(gx + 0.5, gy + 0.5, 0.9, RAIL[0]); L.dot(gx, gy, 0.9, RAIL[3])
    band(L, 9, 2.6, 15, 4, DARK); band(L, 9, 20, 15, 21.4, DARK)
    K.save('manhole-square', L, 8, 'a square iron cover', 'no')

    L = sprite(14, 14, 332)
    disc(L, 7, 7, 6.4, RAIL)
    L.stroke(4, 7, 10, 7, 1.0, RAIL[0]); L.stroke(7, 4, 7, 10, 1.0, RAIL[0])
    K.save('coal-hole', L, 6, 'the small round cover of a coal cellar, in the pavement', 'no')

    L = sprite(48, 48, 333)                                            # the iron grate round a street tree
    plate(L, 0.5, 0.5, 47.5, 47.5, RAIL, 1.5)
    for i in range(10):
        for jy in range(10):
            x, y = 4.5 + i * 4, 4.5 + jy * 4
            if np.hypot(x + 1.2 - 24, y + 1.2 - 24) > 12.5:
                band(L, x, y, x + 2.4, y + 2.4, DARK)
    L.dot(24, 24, 10.5, RAIL[0]); L.dot(24, 24, 9.3, EARTH[1]); L.dot(22.5, 23, 4, EARTH[2], 0.8)
    K.save('tree-grate', L, 10, 'the iron grate round a tree in the pavement', 'no')

    K.save('puddle-road', puddle(334, 62, 38), 10, 'a big puddle', 'no')

    L = Layer(96, 24, 335, wrap=(False, False))
    streak = ((np.abs(L.Y - 6 - 2 * np.sin(L.X / 30)) < 2.2) | (np.abs(L.Y - 17 - 2 * np.sin(L.X / 30)) < 2.2)) & ((L.noise(3, 2) * 0.6 + L.noise(9, 3) * 0.4) * ramp(L.X, 0, 24) * (1 - ramp(L.X, 66, 96)) > 0.3)
    L.paint(streak, rgb(ROAD[0]))
    K.save('tyre-marks', L, 4, 'the marks of tyres on the road', 'no')

    L = sprite(32, 28, 336)                                            # a sun drawn in chalk
    ring(L, 16, 14, 5.5, 1.1, WHITE[3])
    for k in range(8):
        a = k * np.pi / 4
        L.stroke(16 + np.cos(a) * 8, 14 + np.sin(a) * 8, 16 + np.cos(a) * 12, 14 + np.sin(a) * 12, 1.0, WHITE[3])
    L.dot(14, 13, 0.8, WHITE[3]); L.dot(18, 13, 0.8, WHITE[3]); L.stroke(14, 16, 18, 16, 0.9, WHITE[3])
    L.a = L.a * worn(L, 4, 5, 0.9)
    K.save('chalk-sun', L, 4, 'a sun drawn in chalk on the pavement', 'no')

    L = sprite(26, 22, 337)                                            # a dropped newspaper
    for x, y, a_ in ((10.5, 11, -0.25), (15.5, 11.5, -0.18)):
        iy, ix, X, Y = L.win(0, 0, 26, 22)
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x + 0.6, y + 0.7, 11, 15, 0.5, a_) * S, 0, 1), rgb(PAL['Paving brick'][0]))
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x, y, 11, 15, 0.5, a_) * S, 0, 1), rgb(INK[2]))
    for y in (6, 8.5, 11, 13.5, 16):
        L.stroke(7, y + 1.2, 12, y, 0.8, RAIL[1], 0.8); L.stroke(14.5, y + 0.6, 19.5, y - 0.3, 0.8, RAIL[1], 0.8)
    band(L, 14.5, 4.5, 19, 8, RAIL[2])
    K.save('newspaper', L, 6, 'a dropped newspaper', 'no')

    for name, seed, upright in (('sand-edge-across', 338, False), ('sand-edge-along', 339, True)):
        L = Layer(10 if upright else 128, 128 if upright else 10, seed, wrap=(not upright, upright))
        v = L.X if upright else L.Y
        L.paint(v > 9.5 - 7 * L.noise(6, 1) - 2 * L.noise(2.5, 2), patches(L, [EARTH[2], EARTH[3]], 6, 3, [0.6]))
        specks(L, 40, [EARTH[1]], 0.4, 0.7, 0.7, where=L.a > 0.5)
        K.save(name, L, 6, 'sand and dust gathered along a kerb', 'sideways' if not upright else 'up and down')

    L = Layer(128, 6, 340, wrap=(True, False))
    for x in np.arange(4, 128, 8):
        L.dot(x + 0.5, 3.5, 2.2, RAIL[0]); L.dot(x, 3, 2.0, RAIL[2]); L.dot(x - 0.5, 2.5, 0.9, RAIL[3])
    K.save('crossing-studs-across', L, 6, 'a row of metal studs that marks a crossing', 'sideways')

    L = Layer(16, 16, 341, wrap=(False, False))
    st = Stones(L)
    for x, y in ((4, 4), (12, 4), (4, 12), (12, 12)):
        st.box(x, y, 8 - 1.2, 8 - 1.2, 1.5)
    j_, cs = stones_of('Setts')
    shade(L, st.D, st.ID, st.n, cs, j_, rim=1.5, wob=0.6)
    K.save('gutter-corner', L, 8, 'four setts where two gutters meet', 'no')


MORE = {'track': more_track, 'street': more_street}
NEW = {}

# ---------------------------------------------------------------- 3. buildings, more
def glass(L, x0, y0, x1, y1, lean=0.0):
    """A pane: dark glass with the sky in it as two slanting streaks."""
    G = PAL['Glass']
    band(L, x0, y0, x1, y1, G[0]); band(L, x0 + 1, y0 + 1, x1, y1, G[1])
    iy, ix, X, Y = L.win(x0 + 1, y0 + 1, x1, y1)
    inside = (X > x0 + 1) & (X < x1) & (Y > y0 + 1) & (Y < y1)
    d = (X - x0) + (Y - y0) - ((x1 - x0) + (y1 - y0)) * (0.42 + lean)
    L.paint_win(iy, ix, inside & (np.abs(d) < (x1 - x0) * 0.13 + 1), rgb(G[2]))
    L.paint_win(iy, ix, inside & (np.abs(d + (x1 - x0) * 0.3 + 2) < 0.9), rgb(G[3]))


def more_buildings(K):
    GLASS, BASE, ROOF, WOOD, GREEN, BRASS, RED, WHITE, LEAF, RAIL = PAL['Glass'], PAL['Stone base'], PAL['Roof tile'], PAL['Wood'], PAL['Green paint'], PAL['Brass'], PAL['Signal red'], PAL['White paint'], PAL['Leaves'], PAL['Rail']
    CREAM, BRICK, FLOWER = PAL['Plaster cream'], PAL['Red brick'], PAL['Flowers, leaves']

    def bars(L, x0, y0, x1, y1, nx, ny, c=CREAM):
        for i in range(1, nx + 1):
            x = x0 + (x1 - x0) * i / (nx + 1)
            band(L, x - 1, y0, x + 1, y1, c[3]); band(L, x + 1, y0, x + 1.8, y1, c[0])
        for i in range(1, ny + 1):
            y = y0 + (y1 - y0) * i / (ny + 1)
            band(L, x0, y - 1, x1, y + 1, c[3]); band(L, x0, y + 1, x1, y + 1.8, c[0])

    def sill(L, x0, x1, y):
        band(L, x0, y, x1, y + 5, BASE[3], 1, 0.8); band(L, x0, y + 3.5, x1, y + 5.5, BASE[1], 1, 0.5)

    def flower_box(L, x0, x1, y, seed=0):
        band(L, x0, y, x1, y + 8, WOOD[0], 1, 0.8); band(L, x0 + 1, y + 1, x1 - 1, y + 7, WOOD[2], 1, 0.5); band(L, x0 + 1, y + 1, x1 - 1, y + 2.2, WOOD[3])
        for i in range(int((x1 - x0) * 1.1)):
            x = L.rng.uniform(x0 + 1, x1 - 1)
            L.dot(x, y - L.rng.uniform(-1, 4.5), L.rng.uniform(1.4, 2.4), LEAF[L.rng.randint(0, 3)])
        for i in range(int((x1 - x0) / 3.2)):
            x = x0 + 2.5 + i * 3.2 + L.rng.uniform(-0.8, 0.8)
            yy = y - L.rng.uniform(1, 5)
            L.dot(x, yy, 1.5, [RED[2], FLOWER[1], FLOWER[0]][(i + seed) % 3]); L.dot(x - 0.4, yy - 0.4, 0.6, [RED[3], WHITE[3], FLOWER[1]][(i + seed) % 3])

    L = sprite(44, 78, 421)                                            # a tall arched window
    arch = lambda inset: (np.abs(L.X - 22) < 20 - inset) & (L.Y < 72) & (L.Y > inset) & ((L.Y > 20) | (np.hypot(L.X - 22, L.Y - 20) < 20 - inset))
    L.paint(arch(0), rgb(BASE[1])); L.paint(arch(0) & (L.X + L.Y < 80) & ~arch(1.2), rgb(BASE[3])); L.paint(arch(1.2) & ~arch(4), rgb(BASE[2]))
    for a in np.arange(-1.45, 1.5, 0.29):                               # the stones of the arch
        L.stroke(22 + np.sin(a) * 16.5, 20 - np.cos(a) * 16.5, 22 + np.sin(a) * 19.5, 20 - np.cos(a) * 19.5, 0.8, BASE[0], 0.7)
    L.paint(arch(4), rgb(GLASS[0])); L.paint(arch(5), rgb(GLASS[1]))
    L.paint(arch(5) & (np.abs(L.X + L.Y - 62) < 6), rgb(GLASS[2])); L.paint(arch(5) & (np.abs(L.X + L.Y - 47) < 1.2), rgb(GLASS[3]))
    for x in (22,):
        L.paint(arch(4) & (np.abs(L.X - x) < 1.1), rgb(CREAM[3])); L.paint(arch(4) & (L.X - x >= 1.1) & (L.X - x < 1.9), rgb(CREAM[0]))
    for y in (20, 37, 54):
        L.paint(arch(4) & (np.abs(L.Y - y) < 1.1), rgb(CREAM[3])); L.paint(arch(4) & (L.Y - y >= 1.1) & (L.Y - y < 1.9), rgb(CREAM[0]))
    for a in (-0.78, 0.78):
        L.stroke(22, 20, 22 + np.sin(a) * 15.5, 20 - np.cos(a) * 15.5, 1.6, CREAM[3])
    sill(L, 0, 44, 72)
    K.save('window-arched', L, 14, 'a tall arched window, for the station', 'no')

    L = sprite(26, 26, 422)
    disc(L, 13, 13, 12.5, [BASE[0], BASE[1], BASE[2], BASE[3]], 1.2)
    L.dot(13, 13, 8.6, GLASS[0]); L.dot(13.4, 13.4, 8.0, GLASS[1])
    r = np.hypot(L.X - 13, L.Y - 13)
    L.paint((r < 8) & (np.abs(L.X + L.Y - 23) < 2.2), rgb(GLASS[2]))
    L.paint((r < 8.6) & ((np.abs(L.X - 13) < 0.9) | (np.abs(L.Y - 13) < 0.9)), rgb(CREAM[3]))
    K.save('window-round', L, 10, 'a small round window, for a gable', 'no')

    L = sprite(44, 64, 423)
    band(L, 4, 0, 40, 48, CREAM[1], 1, 1.0); band(L, 4, 0, 39, 47, CREAM[3], 1, 1.0)
    glass(L, 7, 3, 37, 45)
    inside = (L.X > 8) & (L.X < 37) & (L.Y > 4) & (L.Y < 45)
    L.paint(inside & (L.Y < 30) & (np.abs(L.X - 22.5) > 8 + (L.Y - 4) * 0.22), rgb(WHITE[2]))            # curtains, held back
    L.paint(inside & (L.Y < 30) & (np.abs(np.abs(L.X - 22.5) - (8 + (L.Y - 4) * 0.22)) < 0.8), rgb(WHITE[0]))
    bars(L, 7, 3, 37, 45, 1, 1)
    sill(L, 2, 42, 47)
    flower_box(L, 3, 41, 53)
    K.save('window-flower-box', L, 16, 'a window with curtains and a box of flowers', 'no')

    L = sprite(100, 66, 424)                                           # a shop window
    plate(L, 0, 0, 100, 62, GREEN, 1.0)
    glass(L, 4, 4, 96, 50, 0.05)
    inside = (L.X > 5) & (L.X < 96) & (L.Y > 5) & (L.Y < 50)
    L.paint(inside & (L.Y < 13 + 1.5 * np.sin(L.X * 0.7)), rgb(CREAM[2])); L.paint(inside & (L.Y < 13 + 1.5 * np.sin(L.X * 0.7)) & (L.Y > 11 + 1.5 * np.sin(L.X * 0.7)), rgb(CREAM[0]))
    band(L, 5, 42, 96, 50, WOOD[1]); band(L, 5, 42, 96, 43.5, WOOD[3])                                   # the shelf, and what is shown on it
    things = [(12, 6, WOOD[2]), (22, 9, CREAM[3]), (33, 7, RED[2]), (43, 10, BRASS[2]), (55, 6, CREAM[2]), (64, 9, GREEN[3]), (75, 7, WOOD[3]), (86, 8, BRASS[3])]
    for x, h_, c in things:
        band(L, x - 3.5, 42 - h_, x + 3.5, 42, c, 1, 1.2); band(L, x + 1.5, 42 - h_ + 1, x + 3.5, 42, DARK, 0.25)
    for x in (34, 66):
        band(L, x - 1.2, 4, x + 1.2, 50, GREEN[3]); band(L, x + 1.2, 4, x + 2, 50, GREEN[0])
    for x in np.arange(6, 94, 11):
        band(L, x, 53, x + 9, 59.5, GREEN[0], 1, 0.5); band(L, x + 1, 54, x + 9, 59.5, GREEN[3], 1, 0.5); band(L, x + 1, 54, x + 8, 58.5, GREEN[1], 1, 0.4)
    band(L, -1, 62, 101, 66, BASE[3], 1, 0.6); band(L, -1, 64.6, 101, 66, BASE[1])
    K.save('shop-window', L, 16, 'a shop window with things on show', 'no')

    L = sprite(34, 18, 425)
    plate(L, 0, 0, 34, 18, [BASE[0], BASE[1], BASE[2], BASE[3]], 1.0)
    band(L, 4, 4, 30, 15, GLASS[0]); band(L, 5, 5, 30, 15, GLASS[1])
    for x in np.arange(8, 29, 4.4):
        band(L, x - 0.9, 3.5, x + 0.9, 15.5, RAIL[1]); band(L, x - 0.9, 3.5, x - 0.2, 15.5, RAIL[2])
    K.save('cellar-window', L, 8, 'a low, barred cellar window at the foot of a wall', 'no')

    L = sprite(76, 92, 426)                                            # the big double door of the station
    band(L, 0, 0, 76, 88, BASE[1], 1, 1.5); band(L, 0, 0, 75, 87, BASE[3], 1, 1.5); band(L, 2, 2, 74, 88, BASE[2], 1, 1.0)
    band(L, 6, 6, 70, 88, GREEN[0])
    glass(L, 8, 8, 68, 20)                                              # the light over the door
    for x in (28, 48):
        band(L, x - 0.9, 8, x + 0.9, 20, GREEN[3])
    for x0 in (8, 39):
        band(L, x0, 23, x0 + 29, 88, GREEN[2]); band(L, x0, 23, x0 + 29, 24.2, GREEN[3]); band(L, x0 + 27.8, 23, x0 + 29, 88, GREEN[1])
        glass(L, x0 + 4, 28, x0 + 25, 52, 0.05)
        band(L, x0 + 13.6, 28, x0 + 15.4, 52, GREEN[3])
        for py0, py1 in ((57, 70), (74, 84)):
            band(L, x0 + 4, py0, x0 + 25, py1, GREEN[0], 1, 0.6); band(L, x0 + 5, py0 + 1, x0 + 25, py1, GREEN[3], 1, 0.6); band(L, x0 + 5, py0 + 1, x0 + 24, py1 - 1, GREEN[1], 1, 0.5)
    for x in (34.2, 41.8):
        band(L, x - 1, 50, x + 1, 62, BRASS[0], 1, 0.8); band(L, x - 1, 50, x + 0.4, 61, BRASS[2], 1, 0.6); band(L, x - 1, 50, x - 0.2, 56, BRASS[3])
    band(L, -1, 87, 77, 92, BASE[3], 1, 0.8); band(L, -1, 90.5, 77, 92, BASE[1], 1, 0.4)
    K.save('door-double', L, 16, 'the big double door of the station, with a light over it', 'no')

    L = sprite(44, 80, 427)
    band(L, 0, 0, 44, 76, WOOD[0], 1, 1.0); band(L, 1, 1, 43, 76, WOOD[2], 1, 0.8); band(L, 1, 1, 43, 2.4, WOOD[3])
    glass(L, 6, 6, 38, 58, 0.04)
    band(L, 15, 14, 29, 22, WHITE[1], 1, 0.8); band(L, 15, 14, 28.4, 21.4, WHITE[3], 1, 0.8); band(L, 17.5, 16.6, 26, 18.6, RED[2])    # the "open" sign
    L.stroke(18, 14, 22, 9, 0.7, WHITE[1]); L.stroke(26, 14, 22, 9, 0.7, WHITE[1])
    band(L, 6, 62, 38, 72, WOOD[0], 1, 0.6); band(L, 7, 63, 38, 72, WOOD[3], 1, 0.6); band(L, 7, 63, 37, 71, WOOD[1], 1, 0.5)
    band(L, 33.5, 34, 36.5, 48, BRASS[0], 1, 1.0); band(L, 33.5, 34, 35.8, 47.2, BRASS[2], 1, 0.8); band(L, 33.5, 34, 34.6, 40, BRASS[3])
    band(L, -1, 75, 45, 80, BASE[3], 1, 0.8); band(L, -1, 78.5, 45, 80, BASE[1], 1, 0.4)
    K.save('door-shop', L, 14, 'a shop door with a pane of glass', 'no')

    L = Layer(64, 48, 428)                                             # a slate roof
    st = Stones(L)
    for r in range(4):
        for i in range(5):
            st.box(i * 16 + (8 if r % 2 else 0) + L.rng.uniform(-0.3, 0.3), r * 12 + 6, 16 - 0.9, 12 - 0.4, 0.5)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[1], BASE[2]], BASE[0], rim=1.0, light=0.05, dark=0.1, tone=0.035, wob=0.3, blotch=0.8)
    L.paint(L.Y % 12 > 10.6, rgb(BASE[0])); L.paint(L.Y % 12 < 1.1, mix(rgb(BASE[3]), rgb(BASE[2]), 0.4))
    K.save('roof-slate', L, 10, 'a roof of grey slates')

    L = Layer(64, 11, 429, wrap=(True, False))
    st = Stones(L)
    for i in range(4):
        st.box(i * 16 + 8, 5.5, 15.0, 10.4, 3.0)
    L.paint((L.Y > 1.5) & (L.Y < 9.5), rgb(ROOF[0]))
    shade(L, st.D, st.ID, st.n, [ROOF[1], ROOF[2], ROOF[3], ROOF[2]], None, rim=2.0, light=0.12, dark=0.2, tone=0.04, wob=0.2, blotch=0.8)
    K.save('roof-ridge', L, 8, 'the row of round tiles along the top of a roof', 'sideways')

    L = Layer(9, 64, 430, wrap=(False, True))
    band(L, 1.5, -2, 7.5, 66, GREEN[0]); band(L, 2.3, -2, 6.7, 66, GREEN[2]); band(L, 2.3, -2, 3.6, 66, GREEN[3])
    band(L, 0, 28, 9, 33, GREEN[0], 1, 0.5); band(L, 0.8, 28.8, 8.2, 32.2, GREEN[1], 1, 0.4); band(L, 0.8, 28.8, 8.2, 29.8, GREEN[3])
    K.save('drainpipe', L, 6, 'a rain pipe down a wall', 'up and down')

    L = Layer(64, 8, 431, wrap=(True, False))
    fill(L, GREEN[2])
    L.paint(L.Y < 1.6, rgb(GREEN[3])); L.paint(L.Y > 4.6, rgb(GREEN[1])); L.paint(L.Y > 6.4, rgb(GREEN[0]))
    L.paint((L.X % 32 > 14) & (L.X % 32 < 17.5), rgb(GREEN[0]))
    K.save('eaves-gutter', L, 6, 'the gutter along the foot of a roof', 'sideways')

    L = sprite(30, 50, 432)                                            # a chimney
    st = Stones(L)
    for r in range(5):
        for i in range(-1, 3):
            st.box(3 + i * 12 + 6 + (6 if r % 2 else 0), 18 + r * 6.4 + 3.2, 12 - 1.0, 6.4 - 1.0, 0.6)
    st.D = np.where((L.X > 3) & (L.X < 27) & (L.Y > 18), st.D, 9.0)
    band(L, 3, 18, 27, 50, PAL['Pale stone'][1])
    shade(L, st.D, st.ID, st.n, [BRICK[1], BRICK[2], BRICK[2], BRICK[3], BRICK[1]], None, rim=1.1, light=0.07, dark=0.11, tone=0.03, wob=0.4, blotch=0.7)
    band(L, 21, 18, 27, 50, BRICK[0], 0.35)
    plate(L, 0.5, 12, 29.5, 19, [BASE[0], BASE[1], BASE[2], BASE[3]], 0.8)
    for x in (9.5, 20.5):
        band(L, x - 4, 1, x + 4, 12.5, ROOF[0], 1, 1.2); band(L, x - 3.2, 1.8, x + 3.2, 12.5, ROOF[2], 1, 1.0); band(L, x - 3.2, 1.8, x - 1, 12.5, ROOF[3], 1, 0.8)
        band(L, x - 4.6, 0.6, x + 4.6, 3.6, ROOF[0], 1, 1.0); band(L, x - 3.8, 1.2, x + 3.8, 3, ROOF[3], 1, 0.8)
    K.save('chimney', L, 14, 'a brick chimney with two pots', 'no')

    L = Layer(64, 36, 433, wrap=(True, False))                         # the awning again, in green
    cloth = (L.Y < 29) | (np.hypot((L.X % 8) - 4, L.Y - 29) < 4)
    stripe = (L.X % 16) < 8
    colr = np.where(stripe[..., None], rgb(GREEN[2]), rgb(WHITE[2]))
    colr = np.where((L.Y < 3)[..., None], np.where(stripe[..., None], rgb(GREEN[3]), rgb(WHITE[3])), colr)
    colr = np.where((L.Y > 26)[..., None], np.where(stripe[..., None], rgb(GREEN[1]), rgb(WHITE[0])), colr)
    L.paint(cloth, colr)
    tint(L, 1 - 0.04 * (L.noise(7, 2) > 0.6))
    K.save('awning-green', L, 8, 'a green striped awning', 'sideways')

    L = Layer(14, 64, 434, wrap=(False, True))                         # the corner stones of a house
    for i in range(4):
        w = 13.5 if i % 2 == 0 else 9.5
        plate(L, 0, i * 16 + 0.3, w, i * 16 + 15.7, [BASE[0], BASE[1], BASE[2], BASE[3]], 0.9)
    tint(L, 1 - 0.04 * (L.noise(5, 2) > 0.62))
    K.save('quoins', L, 8, 'the corner stones of a house, laid down the left edge of a wall', 'up and down')

    L = K.fn['plaster']('Plaster cream', 435)                           # a timber frame
    beam = (L.X < 6) | (L.Y < 6) | ((np.abs(L.X - L.Y) < 3.6) & (L.X > 6))
    L.paint(beam, rgb(WOOD[1]))
    L.paint((L.X < 1.2) | (L.Y < 1.2) | (beam & (np.abs(L.X - L.Y + 2.6) < 0.9) & (L.X > 7) & (L.Y > 7)), rgb(WOOD[2]))
    L.paint(((L.X > 4.9) & (L.X < 6) & (L.Y > 6)) | ((L.Y > 4.9) & (L.Y < 6) & (L.X > 6)) | ((np.abs(L.X - L.Y - 3.2) < 0.6) & (L.X > 9)), rgb(WOOD[0]))
    for i in range(26):
        if i % 2:
            x, y = L.rng.uniform(1.5, 4.5), L.rng.uniform(0, 64)
            L.stroke(x, y, x, y + L.rng.uniform(3, 8), 0.6, WOOD[0], 0.5)
        else:
            x, y = L.rng.uniform(0, 64), L.rng.uniform(1.5, 4.5)
            L.stroke(x, y, x + L.rng.uniform(3, 8), y, 0.6, WOOD[0], 0.5)
    K.save('timber-frame', L, 12, 'a plastered wall with a frame of dark beams, 2 metres to the square')

    K.save('boards-white', K.fn['boards']('White paint', 436, blotch=0.25), 8, 'white painted boards: a signal box, a summer house')

    L = sprite(96, 20, 437)
    plate(L, 0, 0, 96, 20, GREEN, 1.0)
    for x0, y0, x1, y1 in ((3, 3, 93, 4), (3, 16, 93, 17), (3, 3, 4, 17), (92, 3, 93, 17)):
        band(L, x0, y0, x1, y1, BRASS[2])
    K.save('sign-board', L, 8, 'the board over a shop, with a golden line; its name is written on it with the game\'s letters', 'no')

    L = sprite(18, 30, 438)                                            # a lamp on a wall
    L.stroke(1, 6, 10, 6, 1.6, RAIL[0]); L.stroke(2, 13, 9, 7, 1.2, RAIL[0]); L.stroke(10, 6, 10, 9, 1.4, RAIL[0])
    band(L, 5, 9, 15, 11.5, RAIL[0], 1, 0.6); band(L, 6, 11.5, 14, 23, BRASS[0]); band(L, 6.8, 11.5, 13.2, 22.2, BRASS[3]); band(L, 8.5, 13, 11.5, 20, WHITE[3], 1, 1.2)
    band(L, 9.5, 11.5, 10.5, 23, RAIL[0]); band(L, 5.4, 22.4, 14.6, 24.6, RAIL[0], 1, 0.6); band(L, 8.5, 24.6, 11.5, 26.4, RAIL[0], 1, 0.6)
    K.save('wall-lamp', L, 8, 'a lantern on an iron arm', 'no')

    L = sprite(44, 36, 439)                                            # plaster fallen off, and the bricks behind it
    d = (np.hypot((L.X - 22) / 19, (L.Y - 18) / 14) - 1) * 12 + (L.noise(8, 1) - 0.5) * 12 + (L.noise(3.5, 2) - 0.5) * 4
    st = Stones(L)
    for r in range(6):
        for i in range(-1, 4):
            st.box(i * 16 + 8 + (8 if r % 2 else 0), r * 8 + 4, 16 - 1.2, 8 - 1.2, 0.8)
    L.paint(d < 0, rgb(PAL['Pale stone'][1]))
    st.D = np.where(d < -1, st.D, 9.0)
    shade(L, st.D, st.ID, st.n, [BRICK[1], BRICK[2], BRICK[2], BRICK[3], BRICK[1]], None, rim=1.3, light=0.07, dark=0.11, tone=0.03, wob=0.5, blotch=0.7)
    L.paint((d < 0) & (d > -1.6) & ((L.noise(8, 1) > 0.5) | (L.Y < 18)), rgb(CREAM[0]))
    K.save('plaster-fallen', L, 14, 'a place where the plaster has fallen off a wall', 'no')

    L = Layer(64, 28, 440, wrap=(True, False))                         # an iron balcony rail
    L.paint((L.Y < 2.4) | (L.Y > 25.6), rgb(RAIL[0])); L.paint(L.Y < 1.1, rgb(RAIL[2]))
    L.paint((L.X % 8 > 3) & (L.X % 8 < 5) & (L.Y > 2), rgb(RAIL[0])); L.paint((L.X % 8 > 3) & (L.X % 8 < 3.8) & (L.Y > 2) & (L.Y < 25.6), rgb(RAIL[1]))
    for x in np.arange(8, 64, 16):
        ring(L, x, 14, 3.2, 1.3, RAIL[0])
    K.save('balcony-rail', L, 6, 'an iron rail for a balcony or an outside stair', 'sideways')

    L = sprite(40, 52, 441)
    plate(L, 0, 0, 40, 52, GREEN, 1.0)
    for y in np.arange(3.5, 47, 3):
        band(L, 3, y, 37, y + 1.5, GREEN[1]); band(L, 3, y + 1.5, 37, y + 2.1, GREEN[3], 0.8)
    band(L, 19.3, 2, 20.7, 50, GREEN[0])
    K.save('shutters-closed', L, 8, 'shutters closed over a window', 'no')


MORE['buildings'] = more_buildings


# ---------------------------------------------------------------- 4. inside the rooms, more
def more_inside(K):
    TILE, BOARD, CARPET, WOOD, INK, EARTH, WHITE, BRASS, GREEN, RED = PAL['Floor tile'], PAL['Floor boards'], PAL['Carpet'], PAL['Wood'], PAL['Ink and paper'], PAL['Earth'], PAL['White paint'], PAL['Brass'], PAL['Green paint'], PAL['Signal red']
    GLASS, WATER, BLUE, ROOF, NAVY, GRASS, RAIL = PAL['Glass'], PAL['Water'], PAL['Plaster blue'], PAL['Roof tile'], PAL['Navy and blue'], PAL['Grass'], PAL['Rail']
    JOINT = PAL['Paving brick'][0]

    L = Layer(64, 64, 521)                                             # floor tiles laid cornerwise
    fill(L, JOINT)
    for cs, spots in (([TILE[2], TILE[3], TILE[2]], [(i * 32, j * 32) for i in range(3) for j in range(3)]), ([TILE[0], TILE[1], TILE[1]], [(i * 32 + 16, j * 32 + 16) for i in range(2) for j in range(2)])):
        st = Stones(L)
        for x, y in spots:
            st.box(x, y, 21.8, 21.8, 0.8, np.pi / 4)
        shade(L, st.D, st.ID, st.n, cs, None, rim=2.0, light=0.05, dark=0.08, tone=0.015, wob=0.3, blotch=0.22)
    K.save('floor-tiles-cornerwise', L, 16, 'floor tiles laid cornerwise, for a hall')

    L = Layer(64, 64, 522)                                             # parquet
    st = Stones(L)
    for j in range(8):
        for i in range(8):
            d = (i - j) % 4
            if d == 0:
                st.box(8 * i + 8, 8 * j + 4, 16 - 0.8, 8 - 0.8, 0.5)
            elif d == 3:
                st.box(8 * i + 4, 8 * j + 8, 8 - 0.8, 16 - 0.8, 0.5)
    shade(L, st.D, st.ID, st.n, [BOARD[1], BOARD[2], BOARD[2], BOARD[3], BOARD[2]], BOARD[0], rim=1.0, light=0.05, dark=0.08, tone=0.03, wob=0.2, blotch=0.25, shadow=0.93)
    K.save('floor-parquet', L, 12, 'a parquet floor, for the better rooms')

    L = Layer(128, 128, 523)
    st = Stones(L)
    rows(L, st, [44, 40, 44], 36, 62, 1.8, 1.8)
    j, cs = stones_of('Pale stone')
    shade(L, st.D, st.ID, st.n, cs, j, rim=2.4, wob=1.0)
    cracks(L, st.specs, 0.25, j, PAL['Pale stone'][3])
    pits(L, st.D, 70, j, PAL['Pale stone'][3])
    K.save('floor-flagstones', L, 16, 'a floor of big stone flags, for a store room or a cellar')

    L = sprite(112, 72, 524)                                           # a rug
    for x in np.arange(4.5, 108, 3):                                   # its fringe
        band(L, x, 0, x + 1.4, 72, WHITE[1])
    band(L, 2, 3, 110, 69, CARPET[0], 1, 1.0); band(L, 3.5, 4.5, 108.5, 67.5, CARPET[2], 1, 0.6)
    band(L, 8, 9, 104, 63, CARPET[0]); band(L, 9.5, 10.5, 102.5, 61.5, CARPET[3])
    band(L, 14, 15, 98, 57, CARPET[1])
    dia = np.abs(L.X - 56) / 38 + np.abs(L.Y - 36) / 18
    L.paint(dia < 1, rgb(CARPET[0])); L.paint(dia < 0.9, rgb(CARPET[3])); L.paint(dia < 0.62, rgb(CARPET[2])); L.paint(dia < 0.3, rgb(CARPET[0]))
    for x, y in ((20, 21), (92, 21), (20, 51), (92, 51)):
        L.dot(x, y, 3.2, CARPET[3]); L.dot(x, y, 1.6, CARPET[0])
    tint(L, 1 + 0.025 * np.where((L.Y.astype(int) % 2) == 0, 1, -1))
    K.save('rug', L, 10, 'a rug with a fringe', 'no')

    L = Layer(64, 64, 525)                                             # a second wallpaper, blue
    fill(L, BLUE[2])
    L.paint(L.X % 16 < 1.4, rgb(BLUE[1]))
    for i in range(4):
        for jy in range(4):
            x, y = i * 16 + 8, jy * 16 + (8 if i % 2 else 16)
            d = np.abs(((L.X - x + 32) % 64) - 32) + np.abs(((L.Y - y + 32) % 64) - 32)
            L.paint(d < 3.6, rgb(BLUE[3])); L.paint(d < 1.6, rgb(BLUE[0]))
    K.save('wallpaper-blue', L, 8, 'a blue wallpaper with small diamonds')

    L = Layer(64, 64, 526)                                             # glazed wall tiles
    st = Stones(L)
    for r in range(4):
        for i in range(5):
            st.box(i * 16 + (8 if r % 2 else 0), r * 16 + 8, 15.0, 15.0, 1.2)
    shade(L, st.D, st.ID, st.n, [WHITE[1], WHITE[2], WHITE[2], WHITE[2]], WHITE[0], rim=2.2, light=0.05, dark=0.07, tone=0.012, wob=0.2, blotch=0.15)
    for r in range(4):
        for i in range(5):
            x, y = i * 16 + (8 if r % 2 else 0) - 5, r * 16 + 3.2
            L.stroke(x, y, x + 5, y, 1.0, WHITE[3], 0.9)
    K.save('wall-tiles', L, 8, 'white glazed tiles, for the lower part of a wall')

    L = Layer(64, 10, 527, wrap=(True, False))
    st = Stones(L)
    for i in range(4):
        st.box(i * 16 + 8, 5, 15.0, 9.0, 1.0)
    fill(L, WHITE[0])
    shade(L, st.D, st.ID, st.n, [GREEN[2], GREEN[3], GREEN[2]], None, rim=1.8, light=0.08, dark=0.1, tone=0.015, wob=0.2, blotch=0.2)
    K.save('wall-tiles-border', L, 6, 'a row of green tiles, to end the white tiles with', 'sideways')

    L = Layer(64, 8, 528, wrap=(True, False))
    fill(L, WOOD[2])
    L.paint(L.Y < 1.5, rgb(WOOD[3])); L.paint((L.Y > 3.4) & (L.Y < 4.6), rgb(WOOD[1])); L.paint(L.Y > 6.4, rgb(WOOD[0]))
    K.save('dado-rail', L, 5, 'a wooden rail along a wall at the height of the hand', 'sideways')

    L = Layer(64, 14, 529, wrap=(True, False))
    fill(L, WHITE[2])
    L.paint(L.Y < 2.5, rgb(WHITE[3])); L.paint((L.Y > 9) & (L.Y < 11.5), rgb(WHITE[1])); L.paint(L.Y > 12.4, rgb(WHITE[0]))
    L.paint((L.X % 8 < 4.5) & (L.Y > 4) & (L.Y < 8.5), rgb(WHITE[3])); L.paint((L.X % 8 >= 4.5) & (L.X % 8 < 5.6) & (L.Y > 4) & (L.Y < 8.5), rgb(WHITE[0]))
    K.save('cornice', L, 5, 'the moulding where the wall meets the ceiling', 'sideways')

    L = sprite(104, 124, 530)                                          # the window the tickets are sold through
    plate(L, 0, 12, 104, 116, WOOD, 1.2, 1.2)
    plate(L, 22, 0, 82, 15, [BRASS[0], BRASS[1], BRASS[2], BRASS[3]], 1.0)
    band(L, 10, 22, 94, 100, WOOD[0]); band(L, 11.5, 23.5, 94, 100, DARK); band(L, 11.5, 23.5, 94, 40, mix(rgb(DARK), rgb(WOOD[0]), 0.5))
    band(L, 11.5, 60, 94, 100, WOOD[0], 0.55)
    for x in np.arange(16, 92, 7.2):                                   # the brass bars, with an opening to speak through
        band(L, x, 23.5, x + 2.2, 84, BRASS[1]); band(L, x, 23.5, x + 1.0, 84, BRASS[3])
    for y in (44, 64):
        band(L, 11.5, y, 94, y + 2.2, BRASS[1]); band(L, 11.5, y, 94, y + 1.0, BRASS[2])
    L.dot(52, 58, 9.5, BRASS[1]); L.dot(52, 58, 7.5, DARK); ring(L, 52, 58, 8.5, 1.2, BRASS[3], 0.9)
    band(L, 34, 84, 70, 100, DARK, 1, 2.0); band(L, 30, 98, 74, 101, BRASS[2], 1, 1.0)         # where the money and the ticket pass
    band(L, 4, 100, 100, 108, WOOD[3], 1, 1.0); band(L, 4, 105.5, 100, 108, WOOD[1], 1, 0.6)
    band(L, 0, 116, 104, 124, WOOD[0], 1, 0.8); band(L, 1.2, 116, 102.8, 122.8, WOOD[1], 1, 0.6)
    K.save('ticket-window', L, 16, 'the window the tickets are sold through, with brass bars and a brass plate for its name', 'no')

    L = Layer(64, 64, 531)                                             # pigeonholes
    fill(L, WOOD[2])
    things = [0, 1, 2, 0, 3, 1, 0, 2, 1, 3, 0, 0, 2, 0, 1, 3]
    for n_, (i, jy) in enumerate((i, jy) for jy in range(4) for i in range(4)):
        x, y = i * 16, jy * 16
        band(L, x + 1.5, y + 1.5, x + 15, y + 14.5, DARK); band(L, x + 2.6, y + 2.8, x + 15, y + 14.5, WOOD[0])
        band(L, x + 1.5, y + 13.4, x + 15, y + 14.6, WOOD[3])
        t = things[n_]
        if t == 1:                                                     # letters
            for k in range(3):
                band(L, x + 4 + k * 2.6, y + 6 - k, x + 6.2 + k * 2.6, y + 13.4, [INK[3], INK[2], WHITE[1]][k])
        elif t == 2:                                                   # a parcel with string
            band(L, x + 4, y + 7, x + 13, y + 13.4, EARTH[1], 1, 0.5); band(L, x + 4, y + 7, x + 12.2, y + 8.4, EARTH[3]); band(L, x + 8, y + 7, x + 9, y + 13.4, INK[2])
        elif t == 3:                                                   # a key on a tag
            L.dot(x + 6, y + 9.5, 1.8, BRASS[2]); band(L, x + 7, y + 9, x + 12, y + 10.2, BRASS[2]); band(L, x + 10.4, y + 10, x + 11.4, y + 12, BRASS[1])
    K.save('pigeonholes', L, 14, 'pigeonholes with letters, parcels and keys, for behind a counter')

    L = Layer(64, 64, 532)                                             # drawers
    fill(L, WOOD[0])
    for i in range(2):
        for jy in range(4):
            x, y = i * 32, jy * 16
            band(L, x + 0.8, y + 0.8, x + 31.2, y + 15.2, WOOD[3], 1, 0.6); band(L, x + 2, y + 2, x + 31.2, y + 15.2, WOOD[1], 1, 0.6); band(L, x + 2, y + 2, x + 30, y + 14, WOOD[2], 1, 0.5)
            band(L, x + 11, y + 3.6, x + 21, y + 7.6, BRASS[1]); band(L, x + 12, y + 4.4, x + 20, y + 6.8, INK[2])
            band(L, x + 12.5, y + 10, x + 19.5, y + 12.2, BRASS[0], 1, 1.0); band(L, x + 12.5, y + 10, x + 19.5, y + 11.2, BRASS[3], 1, 0.6)
    K.save('drawers', L, 12, 'a chest of small drawers with brass handles and labels')

    L = Layer(128, 50, 533, wrap=(True, False))                        # books on a shelf
    fill(L, WOOD[0])
    L.paint(L.Y < 6, rgb(DARK))
    x = 0.0
    rows_ = [ROOF, GREEN, NAVY, WOOD, CARPET, EARTH, PAL['Reds'], PAL['Greys and teal']]
    while x < 127:
        w = min(L.rng.uniform(5, 10), 128 - x)
        if w < 4:
            break
        top = L.rng.uniform(5, 15)
        c = rows_[L.rng.randint(len(rows_))]
        band(L, x, top, x + w, 42, c[0]); band(L, x + 0.6, top + 0.6, x + w - 0.8, 42, c[2]); band(L, x + 0.6, top + 0.6, x + 1.6, 42, c[3])
        if w > 6.5:
            band(L, x + 1.6, top + 5, x + w - 1.6, top + 7, BRASS[2]); band(L, x + 1.6, top + 9, x + w - 1.6, top + 9.8, BRASS[2])
        else:
            band(L, x + 1.6, 34, x + w - 1.6, 36, WHITE[2])
        x += w
    L.paint(L.Y > 42, rgb(WOOD[2])); L.paint((L.Y > 42) & (L.Y < 43.6), rgb(WOOD[3])); L.paint(L.Y > 48, rgb(WOOD[0]))
    K.save('bookshelf', L, 20, 'a row of books on its shelf', 'sideways')

    L = sprite(70, 136, 534)                                           # a door, seen from inside
    band(L, 0, 0, 70, 136, WOOD[0], 1, 1.0); band(L, 1.2, 1.2, 68.8, 136, WOOD[2], 1, 0.8); band(L, 1.2, 1.2, 68.8, 3, WOOD[3])
    band(L, 6, 6, 64, 136, WHITE[0]); band(L, 7, 7, 63, 136, WHITE[2])
    for x0, y0, x1, y1 in ((12, 12, 33, 60), (37, 12, 58, 60), (12, 70, 33, 126), (37, 70, 58, 126)):
        band(L, x0, y0, x1, y1, WHITE[0], 1, 0.8); band(L, x0 + 1.2, y0 + 1.2, x1, y1, WHITE[3], 1, 0.8); band(L, x0 + 1.2, y0 + 1.2, x1 - 1.2, y1 - 1.2, WHITE[1], 1, 0.6)
        band(L, x0 + 4.5, y0 + 4.5, x1 - 4.5, y1 - 4.5, WHITE[3], 1, 0.8); band(L, x0 + 5.7, y0 + 5.7, x1 - 4.5, y1 - 4.5, WHITE[0], 1, 0.8); band(L, x0 + 5.7, y0 + 5.7, x1 - 5.7, y1 - 5.7, WHITE[2], 1, 0.6)
    disc(L, 57.5, 66, 3.4, [BRASS[0], BRASS[1], BRASS[2], BRASS[3]], 0.9)
    K.save('door', L, 12, 'a white panelled door in its wooden frame', 'no')

    L = sprite(80, 92, 535)                                            # a window, with the daylight in it
    plate(L, 4, 0, 76, 80, WOOD, 1.2, 1.2)
    band(L, 9, 5, 71, 75, WOOD[0]); band(L, 10.2, 6.2, 71, 75, WATER[3])
    inside = (L.X > 10.2) & (L.X < 71) & (L.Y > 6.2) & (L.Y < 75)
    L.paint(inside & (L.Y > 52 + 4 * np.sin(L.X * 0.12)), rgb(PAL['Leaves'][3])); L.paint(inside & (L.Y > 62 + 3 * np.sin(L.X * 0.2 + 1)), rgb(PAL['Leaves'][2]))
    L.paint(inside & (np.hypot((L.X - 30) / 12, (L.Y - 22) / 4) < 1), rgb(WHITE[3])); L.paint(inside & (np.hypot((L.X - 52) / 9, (L.Y - 34) / 3) < 1), rgb(WHITE[3]))
    band(L, 38.6, 5, 41.4, 75, WOOD[2]); band(L, 41.4, 5, 42.4, 75, WOOD[0]); band(L, 9, 38.6, 71, 41.4, WOOD[2]); band(L, 9, 41.4, 71, 42.4, WOOD[0])
    for side in (0, 1):                                                # curtains
        cx = 10.2 if side == 0 else 71
        w = 9 + (L.Y - 6) * 0.05 + 1.5 * np.sin(L.Y * 0.35)
        m = inside & (np.abs(L.X - cx) < w)
        L.paint(m, rgb(WHITE[2])); L.paint(m & (np.abs(np.abs(L.X - cx) - w * 0.5) < 0.8), rgb(WHITE[0])); L.paint(m & (np.abs(L.X - cx) > w - 1.2), rgb(WHITE[0]))
    band(L, 0, 80, 80, 87, WOOD[3], 1, 1.0); band(L, 0, 85, 80, 87.5, WOOD[1], 1, 0.6); band(L, 4, 87.5, 76, 92, WOOD[0])
    K.save('window', L, 16, 'a window seen from inside, with daylight and curtains', 'no')

    L = Layer(32, 96, 536, wrap=(True, False))                         # a curtain
    fold = np.sin(L.X * np.pi / 8 + 0.6 * np.sin(L.Y * 0.05))
    colr = np.where((fold > 0.55)[..., None], rgb(ROOF[3]), np.where((fold > -0.2)[..., None], rgb(ROOF[2]), np.where((fold > -0.75)[..., None], rgb(ROOF[1]), rgb(ROOF[0]))))
    L.paint(L.Y < 92 + 2.5 * fold, colr)
    L.paint((L.Y > 84 + 2.5 * fold) & (L.Y < 86.5 + 2.5 * fold), rgb(BRASS[2]))
    L.paint(L.Y < 5, rgb(BRASS[1])); L.paint(L.Y < 2.2, rgb(BRASS[3])); L.paint((L.Y > 5) & (L.Y < 6.5), rgb(ROOF[0]))
    K.save('curtain', L, 8, 'a heavy red curtain on a brass rod', 'sideways')

    L = sprite(76, 52, 537)                                            # a radiator
    for x in np.arange(3, 72, 7):
        band(L, x, 2, x + 6.4, 46, WHITE[0], 1, 2.5); band(L, x + 0.8, 2.8, x + 5.6, 45.2, WHITE[2], 1, 2.0); band(L, x + 0.8, 2.8, x + 2.6, 45.2, WHITE[3], 1, 1.2); band(L, x + 4.4, 6, x + 5.6, 44, WHITE[1], 1, 0.6)
    for x in (6, 64):
        band(L, x, 46, x + 5, 52, WHITE[0], 1, 0.6); band(L, x + 0.8, 46, x + 4.2, 51.2, WHITE[1], 1, 0.5)
    disc(L, 3.6, 40, 3.2, [BRASS[0], BRASS[1], BRASS[2], BRASS[3]], 0.8)
    K.save('radiator', L, 8, 'a radiator under a window', 'no')

    L = sprite(34, 34, 538)                                            # a clock
    disc(L, 17, 17, 16.5, WOOD, 1.2)
    L.dot(17, 17, 12.5, WOOD[0]); L.dot(17, 17, 11.5, WHITE[3]); L.dot(18, 18, 10.5, WHITE[2], 0.0)
    for k in range(12):
        a = k * np.pi / 6
        L.dot(17 + np.sin(a) * 9.3, 17 - np.cos(a) * 9.3, 1.0 if k % 3 == 0 else 0.6, INK[0])
    L.stroke(17, 17, 17 + 5.5, 17 - 3.2, 1.5, INK[0]); L.stroke(17, 17, 17 - 2.2, 17 - 8, 1.1, INK[0]); L.dot(17, 17, 1.4, BRASS[1])
    K.save('wall-clock', L, 10, 'a clock in a wooden case', 'no')

    L = sprite(50, 40, 539)                                            # a picture in a frame
    plate(L, 0, 0, 50, 40, [BRASS[0], BRASS[1], BRASS[2], BRASS[3]], 1.0, 1.2)
    band(L, 5, 5, 45, 35, BRASS[0]); band(L, 6, 6, 45, 35, WATER[3])
    inside = (L.X > 6) & (L.X < 45) & (L.Y > 6) & (L.Y < 35)
    L.paint(inside & (L.Y > 24 - 9 * np.exp(-((L.X - 30) / 9) ** 2)), rgb(PAL['Stone base'][2])); L.paint(inside & (L.Y > 30 - 10 * np.exp(-((L.X - 30) / 5) ** 2)) & (L.Y < 19), rgb(WHITE[3]))
    L.paint(inside & (L.Y > 25 + 2 * np.sin(L.X * 0.3)), rgb(GRASS[1])); L.paint(inside & (L.Y > 30 + 1.5 * np.sin(L.X * 0.25 + 2)), rgb(GRASS[0]))
    L.dot(14, 13, 2.6, BRASS[3])
    K.save('picture', L, 12, 'a painting of a mountain in a gilt frame', 'no')

    L = sprite(60, 78, 540)                                            # the timetable
    plate(L, 0, 0, 60, 78, WOOD, 1.0, 1.2)
    band(L, 4.5, 4.5, 55.5, 73.5, INK[2]); band(L, 4.5, 4.5, 55.5, 13, NAVY[1]); band(L, 14, 7.4, 46, 10, INK[3])
    band(L, 29.4, 15, 30.6, 72, INK[0], 0.55)
    for y in np.arange(17, 71, 4.4):
        for x0 in (7.5, 33):
            band(L, x0, y, x0 + 6, y + 1.5, RED[1], 0.9); band(L, x0 + 8, y, x0 + 8 + L.rng.uniform(6, 12), y + 1.5, INK[0], 0.75)
    K.save('timetable', L, 10, 'the timetable in its frame', 'no')

    L = sprite(80, 54, 541)                                            # a board with notices pinned to it
    plate(L, 0, 0, 80, 54, WOOD, 1.0, 1.2)
    band(L, 4.5, 4.5, 75.5, 49.5, EARTH[1]); L.paint((L.X > 4.5) & (L.X < 75.5) & (L.Y > 4.5) & (L.Y < 49.5) & (L.noise(2.5, 3) > 0.6), rgb(EARTH[2]))
    for x, y, w, h, a_, c in ((18, 18, 18, 22, 0.06, INK[3]), (40, 15, 14, 12, -0.1, WHITE[3]), (60, 24, 18, 26, 0.04, INK[2]), (38, 36, 20, 14, 0.08, PAL['Plaster rose'][3]), (16, 40, 12, 9, -0.12, PAL['Plaster blue'][3])):
        iy, ix, X, Y = L.win(x - 16, y - 16, x + 16, y + 16)
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x + 1, y + 1, w, h, 0.4, a_) * S, 0, 1), rgb(EARTH[0]))
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x, y, w, h, 0.4, a_) * S, 0, 1), rgb(c))
        for k in range(int(h / 3.6) - 1):
            L.stroke(x - w * 0.32, y - h * 0.26 + k * 3.4, x + w * 0.32 - (k % 2) * 3, y - h * 0.26 + k * 3.4 + a_ * w * 0.6, 0.8, INK[0], 0.55)
        L.dot(x, y - h / 2 + 2, 1.3, RED[2]); L.dot(x - 0.3, y - h / 2 + 1.7, 0.5, RED[3])
    K.save('notice-board', L, 16, 'a board with notices pinned to it', 'no')

    L = Layer(64, 22, 542, wrap=(True, False))                         # hooks for coats
    L.paint((L.Y > 1) & (L.Y < 11), rgb(WOOD[0])); L.paint((L.Y > 2) & (L.Y < 10), rgb(WOOD[2])); L.paint((L.Y > 2) & (L.Y < 3.4), rgb(WOOD[3]))
    for x in (16, 48):
        L.dot(x, 6, 2.2, BRASS[0]); L.dot(x, 6, 1.5, BRASS[2])
        L.stroke(x, 6, x, 16, 2.0, BRASS[0]); L.stroke(x, 16, x + 4, 18, 2.0, BRASS[0]); L.stroke(x + 4, 18, x + 5, 14, 2.0, BRASS[0])
        L.stroke(x, 6, x, 16, 0.9, BRASS[2]); L.stroke(x, 16, x + 4, 18, 0.9, BRASS[2]); L.stroke(x + 4, 18, x + 5, 14, 0.9, BRASS[3])
    K.save('coat-hooks', L, 8, 'a rail of brass hooks for coats and hats', 'sideways')

    L = sprite(36, 50, 543)                                            # a mirror
    oval = lambda k: np.hypot((L.X - 18) / (17.5 - k), (L.Y - 25) / (24.5 - k)) < 1
    L.paint(oval(0), rgb(BRASS[0])); L.paint(oval(1), rgb(BRASS[2])); L.paint(oval(1) & (L.X + L.Y < 36), rgb(BRASS[3])); L.paint(oval(3.4), rgb(BRASS[0])); L.paint(oval(4.4), rgb(GLASS[3]))
    L.paint(oval(4.4) & (np.abs(L.X + L.Y - 36) < 4), rgb(WATER[3])); L.paint(oval(4.4) & (np.abs(L.X + L.Y - 47) < 1.2), rgb(WATER[3])); L.paint(oval(4.4) & (L.Y > 36 + 0.3 * (L.X - 18)), rgb(GLASS[2]))
    K.save('mirror', L, 8, 'a mirror in a gilt frame', 'no')

    L = Layer(64, 64, 544)                                             # a wooden stair going up, away from the player
    v = L.Y % 16
    fill(L, BOARD[2])
    L.paint(tnoise_wide(L, 30, 3, 4) > 0.64, rgb(BOARD[3]))
    L.paint(v < 5, rgb(BOARD[0])); L.paint((v >= 0.8) & (v < 5), rgb(BOARD[1])); L.paint((v >= 5) & (v < 6.6), rgb(BOARD[3]))
    L.paint(v > 15.2, rgb(BOARD[1]))
    for i in range(20):
        x, y = L.rng.uniform(0, 64), L.rng.randint(0, 4) * 16 + L.rng.uniform(8, 14)
        L.stroke(x, y, x + L.rng.uniform(6, 14), y, 0.7, BOARD[1], 0.4)
    K.save('stairs', L, 8, 'a wooden stair going up, away from the player; each step a quarter of a metre')


MORE['inside'] = more_inside


# ---------------------------------------------------------------- 5. park and garden, more
def more_park(K):
    LEAF, EARTH, PALE, WATER, WHITE, BASE, WOOD, GRASS, RED, BRICK, RAIL = PAL['Leaves'], PAL['Earth'], PAL['Pale stone'], PAL['Water'], PAL['White paint'], PAL['Stone base'], PAL['Wood'], PAL['Grass'], PAL['Signal red'], PAL['Red brick'], PAL['Rail']
    FLOWER, ROSE, BRASS, ROOF, GREEN = PAL['Flowers, leaves'], PAL['Plaster rose'], PAL['Brass'], PAL['Roof tile'], PAL['Green paint']
    foliage = K.fn['foliage']

    L = Layer(128, 128, 621)                                           # long grass
    grass(L, np.full((L.H, L.W), 2.0), 0.3)
    for i in range(520):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        h_ = L.rng.uniform(4, 8)
        lean = L.rng.uniform(-2.5, 2.5)
        L.stroke(x, y, x + lean * 0.4, y - h_ * 0.6, 1.3, GRASS[0], 0.9); L.stroke(x + lean * 0.4, y - h_ * 0.6, x + lean, y - h_, 1.0, [GRASS[3], GRASS[2], GRASS[3], LEAF[3]][i % 4])
    K.save('grass-long', L, 10, 'long grass, for the corners nobody mows')

    L = sprite(40, 32, 622)                                            # clover
    r = np.hypot((L.X - 20) / 20, (L.Y - 16) / 16)
    for i in range(150):
        x, y = L.rng.uniform(3, 37), L.rng.uniform(3, 29)
        if L.rng.rand() < 1.2 - r[int(y * S), int(x * S)] * 1.3:
            for a in (0.5, 2.6, 4.7):
                L.dot(x + np.cos(a) * 1.3, y + np.sin(a) * 1.3, 1.25, LEAF[1 + i % 2])
            L.dot(x, y, 0.5, LEAF[0])
    for i in range(7):
        x, y = L.rng.uniform(8, 32), L.rng.uniform(7, 25)
        L.dot(x, y, 1.7, WHITE[1]); L.dot(x - 0.4, y - 0.4, 1.0, FLOWER[0])
    K.save('clover', L, 8, 'a patch of clover in flower', 'no')

    for name, seed, w, h in (('tree-crown-a', 623, 88, 84), ('tree-crown-b', 624, 60, 58)):
        L = sprite(w, h, seed)
        lumps = [(w / 2, h / 2, 0.8)] + [(w / 2 + np.cos(a) * w * 0.27, h / 2 + np.sin(a) * h * 0.27, L.rng.uniform(0.42, 0.55)) for a in np.arange(0.3, 6.28, 0.9)]
        r = np.min([np.hypot((L.X - x) / (w / 2 * k), (L.Y - y) / (h / 2 * k)) for x, y, k in lumps], axis=0)
        L.paint(r < 0.93, rgb(LEAF[0]))
        foliage(L, 1 - ramp(r, 0.7, 1.0), int(w * h / 5))
        tint(L, 1 + 0.07 * (1 - ramp((L.X / w + L.Y / h), 0.45, 0.8)) - 0.13 * ramp((L.X / w + L.Y / h), 1.1, 1.6))
        K.save(name, L, 12, 'the crown of a tree, seen from above and in front', 'no')

    L = Layer(32, 64, 625)                                             # the bark of a tree
    n = tnoise_wide(L, 4.5, 26, 3)
    x_ = L.X + 2.2 * np.sin(L.Y * 2 * np.pi / 64 * 2 + L.X * 0.4)
    ridge = (x_ % 6.4) / 6.4
    fill(L, np.where((ridge < 0.16)[..., None], rgb(WOOD[0]), np.where((ridge > 0.75)[..., None] & (n > 0.4)[..., None], rgb(WOOD[2]), rgb(WOOD[1]))))
    for i in range(16):
        x, y = L.rng.uniform(0, 32), L.rng.uniform(0, 64)
        L.stroke(x, y, x + L.rng.uniform(-0.8, 0.8), y + L.rng.uniform(3, 7), 1.0, WOOD[0], 0.7)
    tint(L, 1 + 0.06 * (L.X < 6) - 0.1 * (L.X > 24))
    K.save('bark', L, 8, 'the trunk of a tree, one metre wide', 'up and down')

    L = Layer(64, 64, 626)                                             # tulips in rows
    fill(L, patches(L, [EARTH[1], EARTH[0]], 9, 1, [0.6]))
    for r_ in range(4):
        for i in range(8):
            x, y = i * 8 + 4 + L.rng.uniform(-1, 1), r_ * 16 + 10 + L.rng.uniform(-1, 1)
            L.stroke(x, y, x, y - 6, 1.1, LEAF[1]); L.stroke(x, y, x - 2.6, y - 3.5, 1.4, LEAF[2]); L.stroke(x, y, x + 2.6, y - 4, 1.4, LEAF[1])
            c = [(RED[2], RED[3]), (FLOWER[1], WHITE[3])][r_ % 2]
            band(L, x - 1.7, y - 9.6, x + 1.7, y - 5.6, c[0], 1, 1.4); L.dot(x - 0.6, y - 8.4, 0.8, c[1])
    K.save('flower-bed-tulips', L, 14, 'a bed of tulips planted in rows')

    L = sprite(44, 40, 627)                                            # a rose bush
    r = np.hypot((L.X - 22) / 22, (L.Y - 20) / 20)
    L.paint(r < 0.78, rgb(LEAF[0]))
    foliage(L, 1 - ramp(r, 0.55, 0.95), 350)
    tint(L, 1 - 0.1 * ramp((L.X / 44 + L.Y / 40), 1.1, 1.7))
    for i in range(11):
        a, d = L.rng.uniform(0, 6.28), np.sqrt(L.rng.uniform(0.03, 0.5))
        x, y = 22 + np.cos(a) * d * 20, 20 + np.sin(a) * d * 18
        c = [(RED[1], RED[2], RED[3]), (ROSE[0], ROSE[2], WHITE[3])][i % 3 == 0]
        L.dot(x, y, 2.5, c[0]); L.dot(x - 0.3, y - 0.3, 1.9, c[1]); L.dot(x - 0.7, y - 0.8, 0.8, c[2])
    K.save('rose-bush', L, 12, 'a rose bush in flower', 'no')

    L = sprite(34, 100, 628)                                           # stepping stones
    st = Stones(L)
    for i, (x, y) in enumerate(((14, 14), (20, 38), (13, 62), (19, 86))):
        st.box(x, y, L.rng.uniform(19, 23), L.rng.uniform(15, 18), 6.5, L.rng.uniform(-0.3, 0.3))
    L.paint(np.clip(0.5 - (np.roll(np.roll(st.D, S * 1, 0), S * 1, 1) - 0.6) * S, 0, 1), rgb(GRASS[0]))
    shade(L, st.D, st.ID, st.n, [PALE[1], PALE[2], PALE[3]], None, rim=2.6, light=0.08, dark=0.14, wob=1.2, blotch=0.5, moss=L.noise(8, 4) * 0.55)
    K.save('stepping-stones', L, 10, 'four stepping stones, to lay across a lawn', 'no')

    K.save('brick-edging-across', stone_row(BRICK, 128, 7, False, 8, 8, 629, 1.0), 8, 'bricks set on end along a flower bed', 'sideways')
    K.save('brick-edging-along', stone_row(BRICK, 128, 7, True, 8, 8, 630, 1.0), 8, 'bricks set on end along a flower bed', 'up and down')

    for n_, side in enumerate(('top', 'bottom', 'left', 'right')):
        flat = side in ('top', 'bottom')
        L = Layer(128 if flat else 18, 18 if flat else 128, 631 + n_, wrap=(flat, not flat))
        v = {'top': L.Y, 'bottom': 18 - L.Y, 'left': L.X, 'right': 18 - L.X}[side]
        m = v + (L.noise(7, 1) - 0.5) * 9 + (L.noise(3, 2) - 0.5) * 3 > 9
        L.paint(m, rgb(PALE[2]))
        specks(L, 170, [PALE[1], PALE[3], PALE[1], PALE[3], PALE[0]], 0.45, 1.0, 0.8, where=m)
        st = Stones(L)
        for i in range(90):
            x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
            if L.rng.rand() < ramp({'top': y, 'bottom': 18 - y, 'left': x, 'right': 18 - x}[side], 0, 12) * 0.8:
                s = L.rng.uniform(2.0, 3.6)
                st.box(x, y, s, s * 0.8, s * 0.4, L.rng.uniform(-1, 1))
        shade(L, st.D, st.ID, st.n, [PALE[1], PALE[3], PALE[2]], None, rim=1.0, light=0.08, dark=0.14, wob=0.4, blotch=0.2)
        K.save(f'gravel-path-edge-{side}', L, 10, f'the ragged {side} edge of a gravel path, laid over the grass beside it', 'sideways' if flat else 'up and down')

    for name, seed, upright in (('pond-rim-across', 635, False), ('pond-rim-along', 636, True)):
        L = Layer(12 if upright else 128, 128 if upright else 12, seed, wrap=(not upright, upright))
        st = Stones(L)
        p = L.rng.uniform(0, 8)
        while p < 128 + 6:
            bw = L.rng.uniform(9, 17)
            t = L.rng.uniform(8.5, 11.5)
            st.box(*((6, p + bw / 2, t, bw - 0.6) if upright else (p + bw / 2, 6, bw - 0.6, t)), 3.6, L.rng.uniform(-0.12, 0.12))
            p += bw
        shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[3], BASE[2]], None, rim=2.4, light=0.12, dark=0.2, wob=0.9, blotch=0.7, moss=L.noise(9, 4) * 0.6)
        K.save(name, L, 12, 'rough stones round a pond', 'sideways' if not upright else 'up and down')

    L = sprite(32, 50, 637)                                            # reeds
    for i in range(16):
        x = L.rng.uniform(5, 27)
        lean = L.rng.uniform(-5, 5)
        top = L.rng.uniform(4, 22)
        L.stroke(x, 49, x + lean * 0.4, (49 + top) / 2, 1.8, LEAF[0]); L.stroke(x + lean * 0.4, (49 + top) / 2, x + lean, top, 1.3, LEAF[0])
        L.stroke(x, 49, x + lean * 0.4, (49 + top) / 2, 1.0, LEAF[1 + i % 2]); L.stroke(x + lean * 0.4, (49 + top) / 2, x + lean, top, 0.8, LEAF[2 + i % 2])
        if i % 4 == 0:
            band(L, x + lean - 1.5, top - 1, x + lean + 1.5, top + 8, WOOD[0], 1, 1.4); band(L, x + lean - 1.5, top - 1, x + lean + 0.5, top + 7, WOOD[1], 1, 1.0)
    K.save('reeds', L, 8, 'reeds, for the edge of the pond', 'no')

    L = Layer(64, 46, 638, wrap=(True, False))                         # an iron park fence
    for y in (10, 38):
        L.paint((L.Y > y) & (L.Y < y + 3), rgb(GREEN[0])); L.paint((L.Y > y) & (L.Y < y + 1.1), rgb(GREEN[2]))
    for i in range(8):
        x = i * 8 + 4
        band(L, x - 1.1, 5, x + 1.1, 46, GREEN[0]); band(L, x - 1.1, 5, x - 0.2, 46, GREEN[2])
        iy, ix, X, Y = L.win(x - 3, -1, x + 3, 7)
        L.paint_win(iy, ix, np.clip(0.5 - ((np.abs(X - x) + (6 - Y) * 0.45) - 2.4) * S, 0, 1) * (Y < 6), rgb(GREEN[1]))
    K.save('fence-iron', L, 6, 'a green iron park fence, seen from the front', 'sideways')

    L = sprite(24, 18, 639)                                            # toadstools
    for x, y, k in ((8, 10, 1.0), (16.5, 12, 0.75), (12.5, 14.5, 0.5)):
        band(L, x - 1.3 * k, y, x + 1.3 * k, y + 5 * k, WHITE[1], 1, 0.8); band(L, x - 1.3 * k, y, x, y + 5 * k, WHITE[3], 1, 0.6)
        iy, ix, X, Y = L.win(x - 7, y - 7, x + 7, y + 2)
        cap = (np.hypot((X - x) / (5.2 * k), (Y - y) / (4.6 * k)) < 1) & (Y < y + 0.6)
        L.paint_win(iy, ix, cap, rgb(RED[1])); L.paint_win(iy, ix, cap & (np.hypot((X - x + 0.6) / (4.4 * k), (Y - y + 0.3) / (3.8 * k)) < 1) & (Y < y - 0.4), rgb(RED[2]))
        for dx, dy in ((-2.4, -1.4), (0.6, -2.8), (2.6, -1.0)):
            L.dot(x + dx * k, y + dy * k, 0.75 * k + 0.2, WHITE[3])
    K.save('toadstools', L, 8, 'three red toadstools', 'no')

    L = sprite(44, 18, 640)                                            # a fallen branch
    L.stroke(3, 12, 20, 9, 2.6, WOOD[0]); L.stroke(20, 9, 41, 11, 2.0, WOOD[0]); L.stroke(20, 9, 30, 3, 1.6, WOOD[0]); L.stroke(12, 10.5, 16, 15.5, 1.4, WOOD[0])
    L.stroke(3, 11.6, 20, 8.6, 1.3, WOOD[2]); L.stroke(20, 8.6, 41, 10.6, 1.0, WOOD[2]); L.stroke(20, 8.6, 30, 2.8, 0.8, WOOD[1])
    for x, y in ((31, 2.5), (35, 4.5), (40, 9), (17, 15.5)):
        L.dot(x, y, 2.0, LEAF[1]); L.dot(x - 0.5, y - 0.5, 1.0, LEAF[3])
    K.save('branch', L, 8, 'a fallen branch', 'no')

    L = sprite(28, 18, 641)                                            # a molehill
    d = np.hypot((L.X - 14) / 12.5, (L.Y - 11) / 6.5) + (L.noise(4, 1) - 0.5) * 0.3
    L.paint(d < 1, rgb(EARTH[0])); L.paint((d < 0.92) & (L.Y < 14.5), rgb(EARTH[1])); L.paint(np.hypot((L.X - 12) / 8, (L.Y - 8.5) / 3.5) < 1, rgb(EARTH[2]))
    specks(L, 26, [EARTH[0], EARTH[3]], 0.5, 0.9, 0.8, where=d < 0.85)
    K.save('molehill', L, 6, 'a molehill', 'no')

    L = Layer(64, 64, 642)                                             # a kitchen garden
    fill(L, patches(L, [EARTH[1], EARTH[2]], 9, 1, [0.6]))
    v = L.Y % 32
    L.paint(v > 26, rgb(EARTH[0])); L.paint((v > 24.5) & (v <= 26), rgb(EARTH[3]))
    specks(L, 70, [EARTH[0], EARTH[3]], 0.4, 0.8, 0.6)
    for r_ in range(2):
        for i in range(4):
            x, y = i * 16 + 8 + L.rng.uniform(-1, 1), r_ * 32 + 12 + L.rng.uniform(-1, 1)
            L.dot(x + 0.8, y + 1.0, 6.4, EARTH[0])
            for a in np.arange(0, 6.28, 1.05):
                L.dot(x + np.cos(a) * 3.4, y + np.sin(a) * 3.0, 3.0, LEAF[0]); L.dot(x + np.cos(a) * 3.2, y + np.sin(a) * 2.8 - 0.3, 2.4, LEAF[1 + int(a * 2) % 2])
            L.dot(x, y - 0.3, 2.8, LEAF[2]); L.dot(x - 0.6, y - 0.9, 1.4, LEAF[3])
    K.save('cabbage-rows', L, 14, 'a kitchen garden with cabbages in rows')

    L = Layer(128, 128, 643)                                           # sand
    n = tnoise_wide(L, 30, 6, 3)
    fill(L, np.where((n > 0.62)[..., None], rgb(EARTH[3]), mix(rgb(EARTH[3]), rgb(EARTH[2]), 0.5)))
    L.paint(n < 0.24, rgb(EARTH[2]))
    specks(L, 520, [EARTH[2], PAL['Plaster cream'][2], EARTH[2]], 0.4, 0.8, 0.7)
    K.save('sand', L, 8, 'sand, for a sandpit or a beach')

    L = sprite(44, 32, 644)                                            # a heap of fallen leaves
    r = np.hypot((L.X - 22) / 21, (L.Y - 17) / 14)
    cols = [FLOWER[3], BRASS[1], ROOF[2], BRASS[2], EARTH[1], FLOWER[3], ROOF[1]]
    L.paint(r + (L.noise(5, 1) - 0.5) * 0.3 < 0.72, rgb(EARTH[0]))
    for i in range(420):
        x, y = L.rng.uniform(2, 42), L.rng.uniform(3, 30)
        if L.rng.rand() < 1.5 - r[int(y * S), int(x * S)] * 1.6:
            a = L.rng.uniform(0, 3.14)
            c = cols[L.rng.randint(len(cols))]
            L.stroke(x - np.cos(a) * 2 + 0.5, y - np.sin(a) * 2 + 0.6, x + np.cos(a) * 2 + 0.5, y + np.sin(a) * 2 + 0.6, 2.4, EARTH[0])
            L.stroke(x - np.cos(a) * 2, y - np.sin(a) * 2, x + np.cos(a) * 2, y + np.sin(a) * 2, 2.2, c)
    K.save('leaf-pile', L, 12, 'a heap of raked autumn leaves', 'no')

    L = Layer(64, 64, 645)                                             # daisies, to lay over a lawn
    for i in range(16):
        x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 64)
        for ax, ay in ((-1.4, 0), (1.4, 0), (0, -1.4), (0, 1.4)):
            L.dot(x + ax, y + ay, 1.1, FLOWER[0])
        L.dot(x, y, 0.9, FLOWER[1])
    K.save('daisies', L, 4, 'daisies, to lay over a lawn')

    L = sprite(32, 30, 646)                                            # a bird bath
    oval = lambda k: np.hypot((L.X - 16) / (15.5 - k), (L.Y - 13) / (11 - k * 0.8)) < 1
    band(L, 11, 18, 21, 30, BASE[0], 1, 1.5); band(L, 12, 18, 20, 29, BASE[2], 1, 1.2); band(L, 12, 18, 15, 29, BASE[3], 1, 1.0)
    L.paint(np.hypot((L.X - 16) / 15.5, (L.Y - 15) / 11) < 1, rgb(BASE[0]))
    L.paint(oval(0), rgb(BASE[1])); L.paint(oval(1.2), rgb(BASE[3])); L.paint(oval(3.2), rgb(BASE[0])); L.paint(oval(4.2), rgb(WATER[1]))
    L.paint(oval(4.2) & (L.Y < 11), rgb(WATER[0])); L.stroke(12, 15, 18, 15, 1.0, WATER[3]); L.stroke(17, 17.5, 21, 17.5, 1.0, WATER[3])
    K.save('bird-bath', L, 10, 'a stone bird bath', 'no')

    L = Layer(32, 32, 647)                                             # a trellis
    d1, d2 = (L.X + L.Y) % 16, (L.X - L.Y) % 16
    L.paint(d2 < 3.2, rgb(WHITE[0])); L.paint(d2 < 2.2, rgb(WHITE[1]))
    L.paint(d1 < 3.2, rgb(WHITE[0])); L.paint(d1 < 2.2, rgb(WHITE[2])); L.paint(d1 < 0.9, rgb(WHITE[3]))
    K.save('trellis', L, 6, 'a white trellis, for plants to climb; see-through')


MORE['park'] = more_park


# ---------------------------------------------------------------- 6. the train
def round_rows(L, y0, y1, rmp, where=True):
    """A round thing lying on its side (a boiler, a roof, a tank): light high up, dark underneath."""
    t = (L.Y - y0) / (y1 - y0)
    inside = (t >= 0) & (t < 1) & where
    for a, b, c in ((0, 0.07, rmp[1]), (0.07, 0.17, rmp[2]), (0.17, 0.32, rmp[3]), (0.32, 0.64, rmp[2]), (0.64, 0.9, rmp[1]), (0.9, 1.01, rmp[0])):
        L.paint(inside & (t >= a) & (t < b), rgb(c))


def wheel(L, x, y, r, spoke, n=8):
    RAIL, EB = PAL['Rail'], PAL['Engine black']
    L.dot(x, y, r, EB[0]); L.dot(x, y, r - 0.9, RAIL[2]); L.dot(x - 0.5, y - 0.5, r - 1.6, RAIL[3], 0.0)
    L.dot(x, y, r - 2.2, EB[0]); L.dot(x, y, r - 3.0, EB[1])
    for k in range(n):
        a = k * 2 * np.pi / n + 0.2
        L.stroke(x, y, x + np.cos(a) * (r - 2.6), y + np.sin(a) * (r - 2.6), max(1.2, r * 0.13), spoke[1])
        L.stroke(x - 0.3, y - 0.3, x + np.cos(a) * (r - 3.2) - 0.3, y + np.sin(a) * (r - 3.2) - 0.3, max(0.6, r * 0.05), spoke[2])
    L.dot(x, y, max(1.8, r * 0.26), EB[0]); L.dot(x, y, max(1.2, r * 0.18), spoke[2]); L.dot(x - 0.4, y - 0.4, max(0.5, r * 0.07), spoke[3])


def kit_train(K):
    GREEN, WOOD, MAROON, EB, RAIL, BRASS, RED, WHITE, CREAM, BASE, INK, SL = PAL['Green paint'], PAL['Wood'], PAL['Carriage maroon'], PAL['Engine black'], PAL['Rail'], PAL['Brass'], PAL['Signal red'], PAL['White paint'], PAL['Plaster cream'], PAL['Stone base'], PAL['Ink and paper'], PAL['Sleeper']
    BR = [BRASS[0], BRASS[1], BRASS[2], BRASS[3]]
    liveries = (('green', GREEN), ('maroon', MAROON), ('teak', WOOD))

    for n_, (name, C) in enumerate(liveries):                          # the side of a carriage, below and between the windows
        L = Layer(64, 84, 701 + n_, wrap=(True, False))
        fill(L, C[2])
        L.paint(L.Y < 3, rgb(C[3])); L.paint(L.Y > 78, rgb(C[1])); L.paint(L.Y > 81.5, rgb(C[0]))
        if name == 'teak':                                             # upright boards, with a bead between them
            L.paint(tnoise_wide(L, 5, 30, 3) > 0.62, mix(rgb(C[2]), rgb(C[3]), 0.4))
            L.paint(L.Y > 78, rgb(C[1])); L.paint(L.Y > 81.5, rgb(C[0]))
            for i in range(40):
                x, y = L.rng.uniform(0, 64), L.rng.uniform(4, 70)
                L.stroke(x, y, x, y + L.rng.uniform(4, 10), 0.7, C[1], 0.5)
            L.paint((L.X % 16 < 1.1), rgb(C[0])); L.paint((L.X % 16 >= 1.1) & (L.X % 16 < 2.1), rgb(C[3]))
        else:
            L.paint((L.X % 32 < 1.0) & (L.Y > 3) & (L.Y < 78), rgb(C[1])); L.paint((L.X % 32 >= 1.0) & (L.X % 32 < 2.0) & (L.Y > 3) & (L.Y < 78), rgb(C[3]))
            for x in (16, 48):                                         # a sunk panel under the waist, between the joints
                band(L, x - 11, 56, x + 11, 74, C[1], 1, 0.8); band(L, x - 10, 57, x + 11, 74, C[3], 1, 0.8); band(L, x - 10, 57, x + 10, 73, C[2], 1, 0.6)
        for y in (46, 50.5):                                           # the golden lines along the waist
            L.paint((L.Y > y) & (L.Y < y + 1.3), rgb(BRASS[2]))
        L.paint((L.Y > 43) & (L.Y < 44.2), rgb(C[1]))
        K.save(f'carriage-side-{name}', L, 10, f'the side of a {name} carriage, a little over two and a half metres tall; windows and doors are laid on it', 'sideways')

    L = Layer(64, 40, 704, wrap=(True, False))                         # cream above the waist, for a carriage in two colours
    fill(L, CREAM[2])
    L.paint(L.Y < 3, rgb(CREAM[3])); L.paint(L.Y > 37.5, rgb(CREAM[0]))
    L.paint((L.X % 32 < 1.0), rgb(CREAM[1]))
    K.save('carriage-side-cream-top', L, 6, 'cream paint for the upper half of a carriage in two colours, laid over the side', 'sideways')

    def window(w, h, seed, kind):
        L = sprite(w, h, seed)
        band(L, 0, 0, w, h, WOOD[0], 1, 3.0); band(L, 1, 1, w - 1, h - 1, WOOD[2], 1, 2.4); band(L, 1, 1, w - 2, h - 2, WOOD[3], 1, 2.4); band(L, 2.2, 2.2, w - 2, h - 2, WOOD[2], 1, 2.0)
        band(L, 3.4, 3.4, w - 3.4, h - 3.4, PAL['Glass'][0], 1, 1.6)
        if kind == 'frosted':
            band(L, 4.4, 4.4, w - 3.4, h - 3.4, WHITE[1], 1, 1.2); band(L, 4.4, 4.4, w - 3.4, h * 0.45, WHITE[2], 1, 1.2)
            band(L, 4.4, h * 0.3, w - 3.4, h * 0.3 + 1.2, WOOD[1])
            return L
        glass(L, 3.4, 3.4, w - 3.4, h - 3.4, 0.04)
        inside = (L.X > 4.4) & (L.X < w - 3.4) & (L.Y > 4.4) & (L.Y < h - 3.4)
        if kind == 'blind':
            L.paint(inside & (L.Y < h * 0.45), rgb(CREAM[1])); L.paint(inside & (L.Y < h * 0.45) & (L.Y > h * 0.45 - 1.4), rgb(CREAM[0])); L.dot(w / 2, h * 0.45 + 1.6, 1.0, BRASS[2])
        else:
            for cx in (4.4, w - 3.4):                                  # curtains, held back
                m = inside & (np.abs(L.X - cx) < 5.5 - (L.Y - 4) * 0.12)
                L.paint(m, rgb(MAROON[2])); L.paint(m & (np.abs(L.X - cx) > 4.2 - (L.Y - 4) * 0.12), rgb(MAROON[0]))
        band(L, 3.4, 3.4, w - 3.4, 6.4, WOOD[0], 0.0)
        return L

    K.save('carriage-window', window(38, 32, 705, 'curtains'), 12, 'a carriage window with curtains', 'no')
    K.save('carriage-window-wide', window(58, 32, 706, 'curtains'), 12, 'a wide carriage window, for the dining car', 'no')
    K.save('carriage-window-blind', window(38, 32, 707, 'blind'), 12, 'a carriage window with its blind half down', 'no')
    K.save('carriage-window-small', window(20, 32, 708, 'frosted'), 8, 'the small frosted window at the end of a carriage', 'no')

    for n_, (name, C) in enumerate(liveries):
        L = sprite(30, 86, 709 + n_)
        band(L, 0, 0, 30, 84, C[0], 1, 1.2); band(L, 1, 1, 29, 83, C[2], 1, 1.0); band(L, 1, 1, 28, 82, C[3], 1, 1.0); band(L, 2.2, 2.2, 28, 82, C[2], 1, 0.8)
        band(L, 5, 6, 25, 36, WOOD[0], 1, 2.0); band(L, 6, 7, 24, 35, WOOD[2], 1, 1.6)
        glass(L, 7.2, 8.2, 22.8, 33.8, 0.04)
        band(L, 7.2, 18, 22.8, 19.6, WOOD[2])
        band(L, 5, 44, 25, 78, C[0], 1, 1.0); band(L, 6, 45, 25, 78, C[3], 1, 1.0); band(L, 6, 45, 24, 77, C[1], 1, 0.8)
        for y in (46, 50.5):
            band(L, 2.2, y, 28, y + 1.3, BRASS[2])
        band(L, 21.5, 38, 26, 41, BR[0], 1, 1.0); band(L, 21.5, 38, 25.2, 40.2, BR[2], 1, 0.8); L.dot(22.4, 38.8, 0.7, BR[3])       # the handle
        band(L, 2.6, 30, 4.4, 58, BR[0], 1, 0.9); band(L, 2.6, 30, 3.6, 57, BR[3], 1, 0.5)                                       # the rail to hold on to
        band(L, -1, 83.6, 31, 86, SL[2], 1, 0.5); band(L, -1, 85, 31, 86, SL[0])
        K.save(f'carriage-door-{name}', L, 14, f'the door of a {name} carriage, with its brass handle and rail', 'no')

    L = Layer(64, 44, 712, wrap=(True, False))                         # the roof of a carriage
    round_rows(L, 0, 44, BASE)
    tint(L, 1 - 0.03 * (L.noise(9, 3) > 0.62))
    L.paint((L.X % 32 < 1.1), rgb(BASE[0])); L.paint((L.X % 32 >= 1.1) & (L.X % 32 < 2.1) & (L.Y < 36), rgb(BASE[3]))
    K.save('carriage-roof', L, 8, 'the rounded roof of a carriage, seen from the platform side', 'sideways')

    L = sprite(16, 12, 713)
    band(L, 1, 5, 15, 11.5, EB[0], 1, 2.0); band(L, 2, 3, 14, 10, BASE[1], 1, 2.6); band(L, 3, 3.6, 11, 6, BASE[3], 1, 1.2); band(L, 5.5, 0.5, 10.5, 4, BASE[0], 1, 1.0); band(L, 6.2, 1, 9.8, 3.4, BASE[2], 1, 0.8)
    K.save('roof-vent', L, 6, 'a vent on the roof of a carriage', 'no')

    L = sprite(50, 86, 714)                                            # the end of a carriage, with the bellows to the next one
    band(L, 0, 0, 50, 84, GREEN[0], 1, 3.0); band(L, 1, 1, 49, 83, GREEN[2], 1, 2.4); band(L, 1, 1, 12, 83, GREEN[3], 1, 2.0); band(L, 2.4, 2.4, 49, 83, GREEN[2], 1, 2.0); band(L, 40, 2, 49, 83, GREEN[1], 1, 1.5)
    band(L, 11, 10, 39, 84, EB[0], 1, 2.0)
    for x in np.arange(12.5, 38, 3.2):
        band(L, x, 11.5, x + 1.8, 84, EB[2 if int(x) % 2 else 1])
    band(L, 17, 18, 33, 84, EB[0]); band(L, 18.2, 19.2, 33, 84, WOOD[1]); glass(L, 20, 24, 31, 42); band(L, 28.6, 52, 31.4, 55, BR[2], 1, 0.8)
    band(L, 2, 84, 48, 86, EB[0])
    K.save('carriage-end', L, 12, 'the end of a green carriage, with the bellows and the door through to the next one', 'no')

    L = Layer(128, 18, 715, wrap=(True, False))                        # what hangs under the floor of a carriage
    L.paint(L.Y < 5, rgb(EB[1])); L.paint(L.Y < 1.2, rgb(EB[3])); L.paint((L.Y >= 4) & (L.Y < 5), rgb(EB[0]))
    band(L, 40, 5, 88, 15, EB[0], 1, 0.8); band(L, 41, 5, 87, 14, EB[1], 1, 0.6); band(L, 41, 5, 87, 6.4, EB[2])
    for x in (52, 64, 76):
        band(L, x - 0.6, 6.4, x + 0.6, 14, EB[0])
    L.stroke(0, 5, 24, 15, 1.6, EB[1]); L.stroke(24, 15, 40, 15, 1.6, EB[1]); L.stroke(88, 15, 104, 15, 1.6, EB[1]); L.stroke(104, 15, 128, 5, 1.6, EB[1])
    band(L, 23, 5, 25, 15, EB[2]); band(L, 103, 5, 105, 15, EB[2])
    K.save('underframe', L, 8, 'the frame, the rods and the battery box under a carriage', 'sideways')

    L = sprite(88, 26, 716)                                            # a bogie: two wheels in their frame
    for x in (18, 70):
        wheel(L, x, 14, 11.5, EB, 0)
    band(L, 4, 8, 84, 14, EB[0], 1, 2.0); band(L, 5, 9, 83, 13, EB[2], 1, 1.4); band(L, 5, 9, 83, 10.2, EB[3], 1, 0.6)
    for x in (18, 70):
        band(L, x - 5, 10, x + 5, 19, EB[0], 1, 1.0); band(L, x - 4, 11, x + 4, 18, EB[1], 1, 0.8); L.dot(x, 14.5, 2.0, RAIL[2]); L.dot(x - 0.4, 14.1, 0.8, RAIL[3])
    for k in range(5):                                                 # the spring between them
        band(L, 34 + k * 0.9, 13.5 + k * 1.3, 54 - k * 0.9, 14.6 + k * 1.3, EB[2 if k % 2 == 0 else 0])
    K.save('bogie', L, 10, 'the two wheels at each end of a carriage, in their frame', 'no')

    L = sprite(24, 24, 717)
    wheel(L, 12, 12, 11.5, EB, 0)
    L.dot(12, 12, 4, EB[0]); L.dot(12, 12, 3, RAIL[2]); L.dot(11.5, 11.5, 1.2, RAIL[3])
    K.save('wheel', L, 8, 'one plain wheel, for a wagon', 'no')

    L = sprite(18, 14, 718)
    band(L, 0, 4, 9, 10, EB[0], 1, 0.8); band(L, 0, 5, 9, 9, EB[2]); band(L, 0, 5, 9, 6.2, EB[3])
    band(L, 9, 0.5, 14, 13.5, EB[0], 1, 2.0); band(L, 10, 1.5, 13, 12.5, RAIL[2], 1, 1.4); band(L, 10, 1.5, 11.4, 12.5, RAIL[3], 1, 0.8)
    K.save('buffer', L, 6, 'a buffer, seen from the side; it points right', 'no')

    L = sprite(28, 14, 719)
    band(L, 0, 3, 7, 9, EB[0], 1, 0.8); band(L, 0, 4, 6, 8, EB[2])
    L.stroke(6, 6, 11, 6, 2.4, EB[0]); ring(L, 13, 8, 3.0, 1.5, EB[1]); ring(L, 18, 8.5, 3.0, 1.5, EB[2]); ring(L, 23, 8, 3.0, 1.5, EB[1])
    K.save('coupling', L, 6, 'the hook and chain between two carriages', 'no')

    L = Layer(64, 6, 720, wrap=(True, False))
    fill(L, SL[2]); L.paint(L.Y < 1.5, rgb(SL[3])); L.paint(L.Y > 4.4, rgb(SL[0])); L.paint((L.X % 32 > 14) & (L.X % 32 < 17) & (L.Y > 1.5), rgb(EB[1]))
    K.save('step-board', L, 6, 'the long wooden step along a carriage', 'sideways')

    for ch in '123':
        L = sprite(12, 16, 720 + int(ch))
        glyph(L, ch, 1.5, 1.5, 2, BRASS[0]); glyph(L, ch, 0.8, 0.8, 2, BRASS[3])
        K.save(f'class-number-{ch}', L, 4, f'a golden {ch}, for the door of a carriage of that class', 'no')

    L = sprite(60, 12, 724)
    plate(L, 0, 0, 60, 12, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 0.6)
    K.save('destination-board', L, 6, 'the white board on the side of a carriage that says where it goes; the name is written with the game\'s letters', 'no')

    L = sprite(12, 16, 725)
    band(L, 4, 0, 8, 4, EB[0], 1, 1.0); band(L, 1, 3, 11, 15, EB[0], 1, 1.4); band(L, 2, 4, 10, 14, RED[0], 1, 1.0)
    L.dot(6, 9, 3.6, RED[1]); L.dot(6, 9, 2.8, RED[2]); L.dot(5.2, 8.2, 1.2, RED[3])
    K.save('tail-lamp', L, 6, 'the red lamp at the back of the train', 'no')

    # --- the locomotive
    for n_, (name, C) in enumerate((('green', GREEN), ('black', EB))):
        L = Layer(64, 56, 726 + n_, wrap=(True, False))
        round_rows(L, 0, 56, C)
        round_rows(L, 0, 56, BR, (L.X % 64 > 29) & (L.X % 64 < 33.5))
        L.paint((L.X % 64 >= 33.5) & (L.X % 64 < 34.5), rgb(C[0]))
        for x in (6, 58):
            for y in np.arange(5, 54, 6):
                L.dot(x + 0.4, y + 0.4, 0.8, C[0]); L.dot(x, y, 0.7, C[3])
        K.save(f'engine-boiler-{name}', L, 10, f'the boiler of a {name} engine, with a brass band every two metres', 'sideways')

        L = sprite(60, 78, 728 + n_)                                   # the cab
        band(L, 0, 0, 60, 9, EB[0], 1, 3.0); band(L, 1, 1, 59, 8, EB[2], 1, 2.4); band(L, 1, 1, 59, 3, EB[3], 1, 1.5)
        band(L, 3, 8, 57, 78, C[0], 1, 1.0); band(L, 4, 9, 56, 77, C[2], 1, 0.8); band(L, 4, 9, 55, 76, C[3], 1, 0.8); band(L, 5.2, 10.2, 55, 76, C[2], 1, 0.6)
        band(L, 12, 14, 48, 40, BR[1], 1, 5.0); band(L, 13.4, 15.4, 46.6, 38.6, DARK, 1, 4.0); band(L, 13.4, 24, 46.6, 38.6, EB[1], 1, 3.0); band(L, 13.4, 34, 46.6, 38.6, EB[0], 1, 2.0)
        for x0, y0, x1, y1 in ((8, 46, 52, 47.2), (8, 70, 52, 71.2), (8, 46, 9.2, 71.2), (50.8, 46, 52, 71.2)):
            band(L, x0, y0, x1, y1, BRASS[2])
        plate(L, 20, 52, 40, 64, BR, 1.2); band(L, 22.4, 54.4, 37.6, 61.6, RED[1]); band(L, 25, 57, 35, 59, BR[3])
        K.save(f'engine-cab-{name}', L, 14, f'the cab of a {name} engine, with its brass number plate', 'no')

        L = Layer(64, 48, 730 + n_, wrap=(True, False))                # the tender
        fill(L, C[2])
        L.paint(L.Y < 2.5, rgb(C[3])); L.paint(L.Y > 44, rgb(C[1])); L.paint(L.Y > 46.5, rgb(C[0]))
        for y in (8, 38):
            L.paint((L.Y > y) & (L.Y < y + 1.2) & (L.X % 64 > 5) & (L.X % 64 < 59), rgb(BRASS[2]))
        L.paint((L.Y > 8) & (L.Y < 39.2) & ((np.abs(L.X % 64 - 5.6) < 0.6) | (np.abs(L.X % 64 - 58.4) < 0.6)), rgb(BRASS[2]))
        for x in np.arange(2, 64, 6):
            L.dot(x + 0.4, 4.9, 0.8, C[0]); L.dot(x, 4.5, 0.7, C[3]); L.dot(x + 0.4, 42.4, 0.8, C[0]); L.dot(x, 42, 0.7, C[3])
        K.save(f'tender-side-{name}', L, 10, f'the side of the tender of a {name} engine', 'sideways')

    L = sprite(48, 48, 732)
    wheel(L, 24, 24, 23.5, RED, 10)
    K.save('engine-wheel', L, 12, 'a big driving wheel with red spokes, a metre and a half across', 'no')
    L = sprite(26, 26, 733)
    wheel(L, 13, 13, 12.5, RED, 8)
    K.save('engine-wheel-small', L, 10, 'a small engine wheel with red spokes', 'no')

    L = sprite(112, 12, 734)                                           # the rod that joins the driving wheels
    band(L, 4, 3.5, 108, 8.5, EB[0], 1, 1.5); band(L, 5, 4.4, 107, 7.6, RAIL[2], 1, 1.0); band(L, 5, 4.4, 107, 5.4, RAIL[3], 1, 0.5)
    for x in (6, 56, 106):
        L.dot(x, 6, 5.6, EB[0]); L.dot(x, 6, 4.6, RAIL[2]); L.dot(x - 0.6, 5.4, 2.6, RAIL[3]); L.dot(x, 6, 1.8, EB[1])
    K.save('connecting-rod', L, 8, 'the steel rod that joins the driving wheels', 'no')

    L = sprite(24, 34, 735)
    band(L, 5, 6, 19, 34, EB[0], 1, 1.0); band(L, 6, 6, 18, 34, EB[1]); band(L, 7, 6, 11, 34, EB[3]); band(L, 11, 6, 14, 34, EB[2])
    band(L, 2, 0.5, 22, 8, EB[0], 1, 2.5); band(L, 3, 1.5, 21, 7, BR[1], 1, 2.0); band(L, 4, 1.5, 12, 4, BR[3], 1, 1.2)
    band(L, 2.5, 29, 21.5, 34, EB[0], 1, 1.0); band(L, 3.5, 30, 20.5, 34, EB[2], 1, 0.6)
    K.save('engine-chimney', L, 10, 'the chimney of the engine, with a brass rim', 'no')

    L = sprite(28, 24, 736)
    dome = (np.hypot((L.X - 14) / 12, (L.Y - 14) / 13) < 1) & (L.Y < 20)
    L.paint(dome | ((np.abs(L.X - 14) < 13.5) & (L.Y >= 19) & (L.Y < 24)), rgb(BR[0]))
    L.paint((np.hypot((L.X - 14) / 11, (L.Y - 14) / 12) < 1) & (L.Y < 20), rgb(BR[2])); L.paint((np.hypot((L.X - 10.5) / 5, (L.Y - 9) / 6) < 1), rgb(BR[3])); L.paint((np.hypot((L.X - 14) / 11, (L.Y - 14) / 12) < 1) & (L.X > 19) & (L.Y < 20), rgb(BR[1]))
    band(L, 1.5, 20, 26.5, 23, BR[1]); band(L, 1.5, 20, 26.5, 21, BR[3])
    K.save('engine-dome', L, 8, 'the brass dome on top of the boiler', 'no')

    L = sprite(64, 64, 737)                                            # the round front of the boiler
    disc(L, 32, 32, 31.5, EB, 1.4)
    ring(L, 32, 32, 26, 1.6, EB[3], 0.9); L.dot(33, 33, 24.5, EB[0]); L.dot(32, 32, 24, EB[1]); L.dot(29, 29, 16, EB[2], 0.9)
    for y in (22, 42):
        band(L, 4, y - 1.6, 34, y + 1.6, EB[0], 1, 1.0); band(L, 4, y - 1.6, 33, y + 0.4, EB[3], 1, 0.8)
    disc(L, 32, 32, 4.5, BR, 1.0); L.stroke(32, 32, 41, 41, 2.2, BR[0]); L.stroke(32, 32, 40.5, 40.5, 1.1, BR[3]); L.stroke(32, 32, 26, 42, 2.2, BR[0]); L.stroke(32, 32, 26.4, 41.4, 1.1, BR[2])
    for k in range(16):
        a = k * np.pi / 8
        L.dot(32 + np.cos(a) * 28.8, 32 + np.sin(a) * 28.8, 0.8, EB[3])
    K.save('engine-front', L, 10, 'the round door at the front of the boiler', 'no')

    L = sprite(84, 22, 738)                                            # the red beam across the front, with the buffers
    plate(L, 0, 5, 84, 19, RED, 0.8)
    for x in (14, 70):
        L.dot(x, 12, 9.4, EB[0]); L.dot(x, 12, 8.4, RAIL[2]); L.dot(x - 1.4, 10.6, 4.6, RAIL[3]); L.dot(x, 12, 2.2, EB[1])
    band(L, 38, 9, 46, 15, EB[0], 1, 1.0); L.stroke(42, 12, 42, 21, 2.2, EB[0]); ring(L, 42, 19, 2.2, 1.3, EB[2])
    band(L, 24, 8, 31, 9.2, WHITE[2]); band(L, 53, 8, 60, 9.2, WHITE[2])
    K.save('buffer-beam', L, 10, 'the red beam across the front of the engine, with its two buffers and the hook', 'no')

    L = sprite(14, 18, 739)
    band(L, 5, 0, 9, 4, EB[0], 1, 1.0); band(L, 1, 3, 13, 15, EB[0], 1, 1.4); band(L, 2, 4, 12, 14, EB[2], 1, 1.0); band(L, 3.5, 15, 10.5, 18, EB[0])
    L.dot(7, 9, 4.0, BR[1]); L.dot(7, 9, 3.0, BRASS[3]); L.dot(6.2, 8.2, 1.4, WHITE[3])
    K.save('engine-lamp', L, 8, 'the lamp at the front of the engine', 'no')

    L = sprite(10, 16, 740)
    band(L, 3.5, 6, 6.5, 16, BR[0]); band(L, 3.5, 6, 5, 16, BR[2]); band(L, 1.5, 0.5, 8.5, 7, BR[0], 1, 2.0); band(L, 2.3, 1.3, 7.7, 6.2, BR[2], 1, 1.5); band(L, 2.6, 1.6, 5, 4, BR[3], 1, 1.0)
    K.save('engine-whistle', L, 6, 'the brass whistle', 'no')

    L = Layer(64, 64, 741)                                             # coal
    gravel(L, [EB[0], EB[0], EB[1], EB[2]], 1.0, 5, 9)
    for i in range(26):
        x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 64)
        L.stroke(x, y, x + L.rng.uniform(1.5, 3), y - L.rng.uniform(0, 1.5), 0.9, EB[3], 0.9)
    K.save('coal', L, 8, 'the coal in the tender, or in a coal wagon')

    for name, seed, w, h in (('steam-a', 742, 46, 38), ('steam-b', 743, 30, 26)):
        L = sprite(w, h, seed)
        lumps = [(w / 2, h * 0.58, 0.62)] + [(w / 2 + np.cos(a) * w * 0.26, h * 0.55 + np.sin(a) * h * 0.24, L.rng.uniform(0.36, 0.5)) for a in np.arange(0.4, 6.28, 1.05)]
        r = np.min([np.hypot((L.X - x) / (w / 2 * k), (L.Y - y) / (h / 2 * k)) for x, y, k in lumps], axis=0)
        r2 = np.min([np.hypot((L.X - x + 1.5) / (w / 2 * k), (L.Y - y + 2) / (h / 2 * k)) for x, y, k in lumps], axis=0)
        L.paint(r < 1, rgb(WHITE[0])); L.paint((r < 1) & (r2 < 0.98), rgb(WHITE[2])); L.paint((r2 < 0.66), rgb(WHITE[3]))
        K.save(name, L, 4, 'a puff of steam', 'no')

    # --- goods wagons
    L = Layer(64, 48, 744, wrap=(True, False))                         # the boarded side of a goods wagon
    v = L.Y % 8
    fill(L, np.where((tnoise_wide(L, 24, 3, 3) > 0.62)[..., None], rgb(SL[3]), rgb(SL[2])))
    L.paint(v < 1.0, rgb(SL[0])); L.paint((v >= 1.0) & (v < 2.0), rgb(SL[3]))
    for i in range(34):
        x, y = L.rng.uniform(0, 64), L.rng.randint(0, 6) * 8 + L.rng.uniform(3, 7)
        L.stroke(x, y, x + L.rng.uniform(5, 12), y, 0.7, SL[1], 0.5)
    for x in (2, 34):
        L.paint((L.X >= x) & (L.X < x + 4.5), rgb(EB[1])); L.paint((L.X >= x) & (L.X < x + 1.1), rgb(EB[3])); L.paint((L.X >= x + 3.6) & (L.X < x + 4.5), rgb(EB[0]))
        for y in np.arange(4, 48, 8):
            L.dot(x + 2.3, y + 0.5, 0.8, EB[3])
    K.save('wagon-boards', L, 10, 'the boarded side of a goods wagon, with its iron straps', 'sideways')

    L = sprite(56, 50, 745)                                            # its sliding door
    band(L, 0, 0, 56, 50, EB[0], 1, 0.8)
    band(L, 1.2, 1.2, 54.8, 48.8, SL[2])
    for y in np.arange(1.2, 48, 8):
        band(L, 1.2, y, 54.8, y + 1.0, SL[0]); band(L, 1.2, y + 1.0, 54.8, y + 2.0, SL[3])
    L.stroke(4, 46, 52, 4, 4.6, EB[0]); L.stroke(4, 46, 52, 4, 3.0, EB[1]); L.stroke(4, 45, 52, 3, 1.0, EB[3])
    for x0, y0, x1, y1 in ((1.2, 1.2, 54.8, 5), (1.2, 45, 54.8, 48.8), (1.2, 1.2, 5, 48.8), (51, 1.2, 54.8, 48.8)):
        band(L, x0, y0, x1, y1, EB[1]); band(L, x0, y0, x1 if y1 - y0 < 5 else x0 + 1, y0 + 1 if y1 - y0 < 5 else y1, EB[3])
    band(L, 44, 22, 50, 29, EB[0], 1, 1.0); band(L, 45, 23, 49, 28, RAIL[2], 1, 0.8)
    K.save('wagon-door', L, 10, 'the sliding door of a goods wagon', 'no')

    L = Layer(64, 44, 746, wrap=(True, False))                         # a tank wagon
    round_rows(L, 0, 44, EB)
    round_rows(L, 0, 44, [EB[1], EB[2], EB[3], RAIL[2]], (L.X % 32 > 14) & (L.X % 32 < 17.5))
    for x in np.arange(3, 64, 6):
        L.dot(x, 40, 0.7, EB[3])
    K.save('tank-wagon', L, 8, 'the round tank of an oil wagon', 'sideways')

    L = Layer(64, 32, 747, wrap=(True, False))                         # the deck of a flat wagon
    v = L.X % 8
    fill(L, np.where((tnoise_wide(L, 4, 12, 3) > 0.6)[..., None], rgb(SL[3]), rgb(SL[2])))
    L.paint(v < 1.0, rgb(SL[0]))
    L.paint(L.Y < 2.5, rgb(EB[1])); L.paint(L.Y < 1, rgb(EB[3])); L.paint(L.Y > 29, rgb(EB[1])); L.paint(L.Y > 31, rgb(EB[0]))
    K.save('flat-wagon-deck', L, 10, 'the planked deck of a flat wagon, seen from above', 'sideways')

    L = Layer(64, 48, 748, wrap=(True, False))                         # a tarpaulin roped over a load
    n = tnoise_wide(L, 16, 10, 3)
    fold = np.sin(L.X * np.pi / 16 + 2.2 * n) + (L.Y - 24) / 40
    fill(L, np.where((fold > 0.5)[..., None], rgb(GREEN[2]), np.where((fold > -0.5)[..., None], rgb(GREEN[1]), rgb(GREEN[0]))))
    L.paint(L.Y < 3, rgb(GREEN[3])); L.paint(L.Y > 45, rgb(GREEN[0]))
    for k in (0, 32):
        d = np.abs(((L.X - k - L.Y * 0.35) % 64) - 6)
        L.paint(d < 0.8, rgb(CREAM[1])); d = np.abs(((L.X - k + L.Y * 0.35) % 64) - 22); L.paint(d < 0.8, rgb(CREAM[0]))
    K.save('tarpaulin', L, 8, 'a green tarpaulin roped over the load of a wagon', 'sideways')


NEW['train'] = kit_train


# ---------------------------------------------------------------- 7. the things that stand about a station
def kit_station(K):
    GREEN, WOOD, EB, RAIL, BRASS, RED, WHITE, CREAM, BASE, INK, SL, EARTH, LEAF, WATER, GLASS, MAROON = PAL['Green paint'], PAL['Wood'], PAL['Engine black'], PAL['Rail'], PAL['Brass'], PAL['Signal red'], PAL['White paint'], PAL['Plaster cream'], PAL['Stone base'], PAL['Ink and paper'], PAL['Sleeper'], PAL['Earth'], PAL['Leaves'], PAL['Water'], PAL['Glass'], PAL['Carriage maroon']
    FLOWER, GRASS, ROSE = PAL['Flowers, leaves'], PAL['Grass'], PAL['Plaster rose']
    BR = [BRASS[0], BRASS[1], BRASS[2], BRASS[3]]
    STEEL = [RAIL[0], RAIL[1], RAIL[2], RAIL[3]]

    def post(L, x, y0, y1, C, w=2.0):
        band(L, x - w / 2 - 0.6, y0, x + w / 2 + 0.6, y1, C[0]); band(L, x - w / 2, y0, x + w / 2, y1, C[2]); band(L, x - w / 2, y0, x - w / 2 + max(0.7, w * 0.35), y1, C[3])

    L = sprite(64, 34, 801)                                            # a bench
    for x in (7, 57):
        post(L, x, 2, 33, EB, 2.2)
        band(L, x - 3.5, 31, x + 3.5, 34, EB[0], 1, 0.8)
    for y in (2, 7, 12):
        band(L, 2, y, 62, y + 4.2, WOOD[0], 1, 0.8); band(L, 2.8, y + 0.7, 61.2, y + 3.5, WOOD[2], 1, 0.5); band(L, 2.8, y + 0.7, 61.2, y + 1.7, WOOD[3], 1, 0.4)
    band(L, 1, 19, 63, 24.5, WOOD[0], 1, 1.0); band(L, 1.8, 19.8, 62.2, 23.6, WOOD[2], 1, 0.8); band(L, 1.8, 19.8, 62.2, 21, WOOD[3], 1, 0.5)
    for x in (2, 58):
        band(L, x, 14, x + 4, 16.4, EB[0], 1, 0.8); band(L, x, 14, x + 4, 15, EB[3], 1, 0.5)
    K.save('bench', L, 10, 'a platform bench, seen from the front', 'no')

    L = Layer(64, 18, 802, wrap=(True, False))                         # its seat from above
    v = L.Y % 6
    fill(L, np.where((tnoise_wide(L, 26, 2.5, 3) > 0.62)[..., None], rgb(WOOD[3]), rgb(WOOD[2])))
    L.paint(v < 1.0, rgb(WOOD[0])); L.paint(v > 5.0, rgb(WOOD[1]))
    K.save('bench-slats', L, 8, 'the slats of a bench seat, seen from above', 'sideways')

    L = sprite(26, 124, 803)                                           # a lamp post
    post(L, 13, 30, 118, GREEN, 3.0)
    band(L, 8, 110, 18, 124, GREEN[0], 1, 1.5); band(L, 9, 111, 17, 124, GREEN[2], 1, 1.0); band(L, 9, 111, 11.5, 124, GREEN[3], 1, 0.8); band(L, 6, 120, 20, 124, GREEN[0], 1, 1.0); band(L, 7, 121, 19, 123.2, GREEN[1])
    band(L, 10, 58, 16, 61, GREEN[0], 1, 1.0); band(L, 10.6, 58.6, 15.4, 60.4, GREEN[3], 1, 0.6)
    L.stroke(13, 34, 4, 31, 1.4, GREEN[0]); L.stroke(13, 34, 22, 31, 1.4, GREEN[0])
    lamp = (np.abs(L.X - 13) < 4.5 + (30 - L.Y) * 0.22) & (L.Y > 10) & (L.Y < 30)
    L.paint((np.abs(L.X - 13) < 5.6 + (30 - L.Y) * 0.22) & (L.Y > 9) & (L.Y < 31), rgb(GREEN[0])); L.paint(lamp, rgb(BRASS[3])); L.paint(lamp & (np.abs(L.X - 13) < 2.4) & (L.Y > 14) & (L.Y < 27), rgb(WHITE[3]))
    L.paint(lamp & (np.abs(L.X - 13) < 0.6), rgb(GREEN[0]))
    roof = (np.abs(L.X - 13) < (L.Y - 2) * 1.35) & (L.Y > 3) & (L.Y <= 10)
    L.paint(roof, rgb(GREEN[0])); L.paint(roof & (np.abs(L.X - 13) < (L.Y - 3.4) * 1.2) & (L.Y < 9.2), rgb(GREEN[2])); L.paint(roof & (L.X < 13) & (np.abs(L.X - 13) < (L.Y - 3.4) * 1.2) & (L.Y < 9.2), rgb(GREEN[3]))
    L.dot(13, 2.6, 1.6, GREEN[0])
    K.save('lamp-post', L, 10, 'a gas lamp on its post, nearly four metres tall', 'no')

    L = sprite(112, 28, 804)                                           # the board with the name of the station
    plate(L, 0, 0, 112, 28, GREEN, 1.5)
    for x0, y0, x1, y1 in ((4, 4, 108, 5.4), (4, 22.6, 108, 24), (4, 4, 5.4, 24), (106.6, 4, 108, 24)):
        band(L, x0, y0, x1, y1, WHITE[2])
    K.save('station-sign', L, 8, 'the board with the name of the station; the name is written on it with the game\'s letters', 'no')

    L = Layer(8, 64, 805, wrap=(False, True))
    post(L, 4, -2, 66, GREEN, 3.4)
    K.save('sign-post', L, 6, 'a green iron post, for signs and for the canopy', 'up and down')

    for ch in '123':
        L = sprite(26, 34, 805 + int(ch))
        for x in (6, 20):
            L.stroke(x, 0, x, 9, 1.0, EB[1])
        plate(L, 0, 8, 26, 34, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 1.0)
        band(L, 0, 8, 26, 9.4, GREEN[1]); band(L, 0, 32.6, 26, 34, GREEN[1]); band(L, 0, 8, 1.4, 34, GREEN[1]); band(L, 24.6, 8, 26, 34, GREEN[1])
        glyph(L, ch, 8, 14, 2, GREEN[0])
        K.save(f'platform-sign-{ch}', L, 8, f'the hanging sign of platform {ch}', 'no')

    for name, seed, flip in (('sign-arrow-left', 809, True), ('sign-arrow-right', 810, False)):
        L = sprite(46, 16, seed)
        plate(L, 0, 0, 46, 16, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 1.0)
        gx = 46 - L.X if flip else L.X
        L.paint(((gx > 8) & (gx < 30) & (np.abs(L.Y - 8) < 1.8)) | ((gx >= 28) & (gx < 38) & (np.abs(L.Y - 8) < (38 - gx) * 0.55)), rgb(GREEN[1]))
        K.save(name, L, 6, 'a sign with an arrow, to show the way', 'no')

    L = sprite(44, 50, 811)                                            # the station clock
    band(L, 19, 0, 25, 8, EB[0], 1, 1.0); band(L, 20, 0, 22, 8, EB[2])
    disc(L, 22, 28, 21.5, EB, 1.4)
    L.dot(22, 28, 17.4, EB[0]); L.dot(22, 28, 16.4, WHITE[3]); L.dot(23, 29, 15.4, WHITE[2], 0.0)
    for k in range(12):
        a = k * np.pi / 6
        if k % 3 == 0:
            L.stroke(22 + np.sin(a) * 11.5, 28 - np.cos(a) * 11.5, 22 + np.sin(a) * 14.6, 28 - np.cos(a) * 14.6, 1.6, INK[0])
        else:
            L.dot(22 + np.sin(a) * 13.6, 28 - np.cos(a) * 13.6, 0.8, INK[0])
    L.stroke(22, 28, 22 + 7.5, 28 - 4.4, 2.0, INK[0]); L.stroke(22, 28, 22 - 3.2, 28 - 11.5, 1.4, INK[0]); L.dot(22, 28, 1.8, BR[1])
    K.save('clock', L, 10, 'the station clock, hanging from the canopy', 'no')

    L = sprite(54, 76, 812)                                            # the timetable on its stand
    for x in (8, 46):
        post(L, x, 50, 76, GREEN, 2.0)
    plate(L, 0, 0, 54, 56, GREEN, 1.0, 1.2)
    band(L, 4.5, 4.5, 49.5, 51.5, INK[2]); band(L, 4.5, 4.5, 49.5, 11, GREEN[1]); band(L, 13, 6.6, 41, 8.8, INK[3])
    band(L, 26.5, 13, 27.5, 50, INK[0], 0.5)
    for y in np.arange(14.5, 49, 4.2):
        for x0 in (7, 30):
            band(L, x0, y, x0 + 5, y + 1.4, RED[1], 0.9); band(L, x0 + 7, y, x0 + 7 + L.rng.uniform(5, 10), y + 1.4, INK[0], 0.75)
    K.save('timetable', L, 12, 'the timetable on its stand', 'no')

    def poster(seed, kind):
        L = sprite(36, 50, seed)
        plate(L, 0, 0, 36, 50, WOOD, 0.8)
        band(L, 3, 3, 33, 47, INK[3]); band(L, 4, 4, 32, 36, WATER[3])
        box = (L.X > 4) & (L.X < 32) & (L.Y > 4) & (L.Y < 36)
        if kind == 'sea':
            L.paint(box & (L.Y > 20), rgb(WATER[1])); L.paint(box & (L.Y > 20) & (L.Y < 21.2), rgb(WATER[2])); L.paint(box & (L.Y > 28 + 1.5 * np.sin(L.X * 0.4)), rgb(EARTH[3]))
            L.dot(25, 11, 3.6, BRASS[3]); L.stroke(9, 24, 14, 24, 0.9, WATER[3]); L.stroke(18, 26, 24, 26, 0.9, WATER[3])
            L.paint(box & (np.hypot(L.X - 13, (L.Y - 30) * 1.6) < 6.5) & (L.Y < 30), rgb(RED[2])); L.paint(box & (np.abs(L.X - 13) < 1.0) & (L.Y < 30) & (L.Y > 25.8), rgb(WHITE[3])); L.stroke(13, 30, 13, 35, 0.9, WOOD[0])
        elif kind == 'mountain':
            peak = 30 - 22 * np.clip(1 - np.abs(L.X - 19) / 13, 0, 1) - 8 * np.clip(1 - np.abs(L.X - 8) / 8, 0, 1)
            L.paint(box & (L.Y > peak), rgb(BASE[2])); L.paint(box & (L.Y > peak) & (L.Y < peak + 5) & (np.abs(L.X - 19) < 6), rgb(WHITE[3])); L.paint(box & (L.Y > peak) & (L.X > 19 + (L.Y - 8) * 0.25), rgb(BASE[1]))
            L.paint(box & (L.Y > 27 + 2 * np.sin(L.X * 0.35)), rgb(GRASS[1])); L.paint(box & (L.Y > 31 + 1.5 * np.sin(L.X * 0.3 + 2)), rgb(GRASS[0]))
            band(L, 9, 27, 14, 31, RED[2]); L.stroke(8.4, 27.2, 11.5, 24.6, 1.2, MAROON[1]); L.stroke(11.5, 24.6, 14.6, 27.2, 1.2, MAROON[1])
        else:
            L.paint(box & (L.Y > 26), rgb(GRASS[1])); L.paint(box & (L.Y > 31.5), rgb(EARTH[2])); band(L, 4, 30.6, 32, 31.6, RAIL[1])
            band(L, 9, 19, 24, 28, GREEN[0], 1, 1.0); band(L, 10, 20, 23.4, 27.4, GREEN[2], 1, 0.8); band(L, 20, 14, 28, 28, GREEN[0], 1, 0.8); band(L, 21, 15, 27.4, 27.4, GREEN[2], 1, 0.6); band(L, 22.5, 17, 26, 21, GLASS[1])
            band(L, 11, 14.5, 14, 20, EB[0]); L.dot(12.5, 10, 3.2, WHITE[3]); L.dot(16.5, 7.5, 2.4, WHITE[3]); band(L, 15.5, 19, 16.8, 28, BRASS[2])
            for x in (13, 19, 25):
                L.dot(x, 29, 2.4, EB[0]); L.dot(x, 29, 1.2, RED[2])
        band(L, 4, 37.5, 32, 46, [MAROON[1], GREEN[1], PAL['Navy and blue'][1]][seed % 3]); band(L, 8, 40, 28, 41.6, INK[3]); band(L, 12, 43, 24, 44.2, INK[2], 0.8)
        return L

    K.save('poster-seaside', poster(813, 'sea'), 14, 'a travel poster: the seaside', 'no')
    K.save('poster-mountains', poster(814, 'mountain'), 14, 'a travel poster: the mountains', 'no')
    K.save('poster-train', poster(815, 'train'), 14, 'a poster of the railway', 'no')

    def case(L, x0, y0, x1, y1, C, straps=True):
        band(L, (x0 + x1) / 2 - 4, y0 - 3.4, (x0 + x1) / 2 + 4, y0 + 1, C[0], 1, 1.4); band(L, (x0 + x1) / 2 - 2.6, y0 - 2.1, (x0 + x1) / 2 + 2.6, y0 + 1, C[0], 0.0)
        plate(L, x0, y0, x1, y1, C, 1.6)
        band(L, x0 + 1, (y0 + y1) / 2 - 0.5, x1 - 1, (y0 + y1) / 2 + 0.5, C[1])
        if straps:
            for x in (x0 + (x1 - x0) * 0.25, x0 + (x1 - x0) * 0.75):
                band(L, x - 1.3, y0 + 0.8, x + 1.3, y1 - 0.8, WOOD[0]); band(L, x - 0.8, y0 + 0.8, x + 0.4, y1 - 0.8, WOOD[1]); L.dot(x, (y0 + y1) / 2, 0.9, BRASS[3])
        else:
            for x in (x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.7):
                band(L, x - 1.2, (y0 + y1) / 2 - 2.2, x + 1.2, (y0 + y1) / 2 + 0.6, BRASS[2]); L.dot(x - 0.3, (y0 + y1) / 2 - 1.4, 0.5, BRASS[3])
        for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
            sx, sy = (1 if x == x0 else -1), (1 if y == y0 else -1)
            band(L, min(x, x + sx * 3.4), min(y, y + sy * 3.4), max(x, x + sx * 3.4), max(y, y + sy * 3.4), BRASS[1], 1, 1.2)
            L.dot(x + sx * 1.6, y + sy * 1.6, 0.6, BRASS[3])

    L = sprite(30, 24, 816); case(L, 1, 4, 29, 23, WOOD)
    K.save('suitcase-brown', L, 10, 'a brown leather suitcase with straps', 'no')
    L = sprite(26, 21, 817); case(L, 1, 4, 25, 20, GREEN, False)
    K.save('suitcase-green', L, 10, 'a green suitcase', 'no')
    L = sprite(22, 19, 818); case(L, 1, 4, 21, 18, MAROON, False)
    K.save('suitcase-maroon', L, 10, 'a small maroon suitcase', 'no')

    L = sprite(44, 30, 819)                                            # a trunk
    plate(L, 1, 2, 43, 29, SL, 1.6)
    band(L, 1, 10, 43, 11.2, SL[0])
    for x in (8, 22, 36):
        band(L, x - 2, 2.5, x + 2, 28.5, WOOD[0]); band(L, x - 1.4, 2.5, x + 1.4, 28.5, WOOD[2]); band(L, x - 1.4, 2.5, x - 0.4, 28.5, WOOD[3])
    band(L, 19.5, 8.5, 24.5, 14, BR[0], 1, 0.8); band(L, 20.2, 9.2, 23.8, 13.2, BR[2], 1, 0.6); L.dot(22, 11.6, 0.8, BR[0])
    for x, y in ((1, 2), (39.6, 2), (1, 25.6), (39.6, 25.6)):
        band(L, x, y, x + 3.4, y + 3.4, BR[1], 1, 1.2)
    K.save('trunk', L, 12, 'a big travelling trunk', 'no')

    L = sprite(20, 20, 820)                                            # a hat box
    band(L, 9, 0.5, 11, 4, ROSE[0]); ring(L, 10, 2.8, 2.2, 1.0, ROSE[0])
    band(L, 1, 6, 19, 19.5, CREAM[0], 1, 2.0); band(L, 2, 7, 18, 18.5, CREAM[2], 1, 1.5); band(L, 2, 7, 6, 18.5, CREAM[3], 1, 1.2)
    band(L, 0.4, 4, 19.6, 9, CREAM[0], 1, 1.6); band(L, 1.2, 4.8, 18.8, 8.2, CREAM[3], 1, 1.2)
    band(L, 8.8, 4.8, 11.2, 18.5, ROSE[1]); band(L, 8.8, 4.8, 9.6, 18.5, ROSE[3])
    K.save('hat-box', L, 8, 'a hat box with a ribbon', 'no')

    L = sprite(22, 26, 821)                                            # a sack
    sack = (np.hypot((L.X - 11) / 9.5, (L.Y - 16) / 9.5) < 1) | ((np.abs(L.X - 11) < 3.2 + (L.Y - 6) * 0.3) & (L.Y > 3) & (L.Y < 12))
    sack_in = (np.hypot((L.X - 11) / 8.5, (L.Y - 16) / 8.5) < 1) | ((np.abs(L.X - 11) < 2.2 + (L.Y - 6) * 0.3) & (L.Y > 4) & (L.Y < 12))
    L.paint(sack, rgb(EARTH[0])); L.paint(sack_in, rgb(EARTH[2])); L.paint(sack_in & (L.X + L.Y < 24), rgb(EARTH[3])); L.paint(sack_in & (L.X + L.Y > 33), rgb(EARTH[1]))
    band(L, 7.5, 7.4, 14.5, 9, WOOD[0]); L.stroke(9, 15, 8, 21, 0.8, EARTH[1], 0.8); L.stroke(14, 14, 15, 20, 0.8, EARTH[1], 0.8)
    K.save('sack', L, 8, 'a sack of mail or of potatoes', 'no')

    L = sprite(30, 28, 822)                                            # a crate
    plate(L, 0.5, 0.5, 29.5, 27.5, WOOD, 0.6)
    for y in (7.2, 14, 20.8):
        band(L, 1.5, y - 0.5, 28.5, y + 0.5, WOOD[0])
    L.stroke(4, 24, 26, 4, 4.2, WOOD[0]); L.stroke(4, 24, 26, 4, 2.8, WOOD[3])
    for x0, y0, x1, y1 in ((0.5, 0.5, 29.5, 4.5), (0.5, 23.5, 29.5, 27.5), (0.5, 0.5, 4.5, 27.5), (25.5, 0.5, 29.5, 27.5)):
        band(L, x0, y0, x1, y1, WOOD[0]); band(L, x0 + 0.7, y0 + 0.7, x1 - 0.7, y1 - 0.7, WOOD[3]); band(L, x0 + 1.5, y0 + 1.5, x1 - 0.7, y1 - 0.7, WOOD[2])
    for x, y in ((2.5, 2.5), (27.5, 2.5), (2.5, 25.5), (27.5, 25.5)):
        L.dot(x, y, 0.7, WOOD[0])
    K.save('crate', L, 8, 'a wooden crate', 'no')

    L = sprite(26, 32, 823)                                            # a barrel
    bulge = 11.5 - 2.5 * ((L.Y - 16) / 15) ** 2
    body = (np.abs(L.X - 13) < bulge) & (L.Y > 1) & (L.Y < 31)
    L.paint((np.abs(L.X - 13) < bulge + 1) & (L.Y > 0.4) & (L.Y < 31.6), rgb(WOOD[0])); L.paint(body, rgb(WOOD[2]))
    L.paint(body & (L.X - 13 < -bulge * 0.45), rgb(WOOD[3])); L.paint(body & (L.X - 13 > bulge * 0.5), rgb(WOOD[1]))
    for k in (-0.62, -0.2, 0.25, 0.68):
        L.paint(body & (np.abs(L.X - 13 - bulge * k) < 0.5), rgb(WOOD[0]))
    for y in (5, 11, 21, 27):
        L.paint((np.abs(L.X - 13) < bulge + 1) & (np.abs(L.Y - y) < 1.4), rgb(EB[1])); L.paint((np.abs(L.X - 13) < bulge + 1) & (L.X < 9) & (np.abs(L.Y - y + 0.5) < 0.6), rgb(EB[3]))
    K.save('barrel', L, 10, 'a barrel', 'no')

    L = sprite(18, 28, 824)                                            # a milk churn
    w_ = np.where(L.Y < 8, 4.2, np.where(L.Y < 12, 4.2 + (L.Y - 8) * 0.9, 7.8))
    body = (np.abs(L.X - 9) < w_) & (L.Y > 2) & (L.Y < 27)
    L.paint((np.abs(L.X - 9) < w_ + 1) & (L.Y > 1.2) & (L.Y < 27.8), rgb(STEEL[0])); L.paint(body, rgb(STEEL[2])); L.paint(body & (L.X - 9 < -w_ * 0.35), rgb(STEEL[3])); L.paint(body & (L.X - 9 > w_ * 0.45), rgb(STEEL[1]))
    band(L, 3.4, 0.6, 14.6, 3.6, STEEL[0], 1, 1.0); band(L, 4.2, 1.2, 13.8, 3, STEEL[3], 1, 0.6)
    L.paint(body & (np.abs(L.Y - 14) < 0.6), rgb(STEEL[1])); L.paint(body & (np.abs(L.Y - 24) < 0.6), rgb(STEEL[1]))
    K.save('milk-churn', L, 8, 'a milk churn waiting for the morning train', 'no')

    L = sprite(72, 44, 825)                                            # a luggage trolley
    post(L, 64, 2, 30, GREEN, 2.0); L.stroke(64, 3, 70, 3, 2.2, GREEN[0]); L.stroke(64, 18, 58, 30, 1.6, GREEN[0])
    post(L, 4, 14, 30, GREEN, 2.0)
    band(L, 1, 28, 67, 34, GREEN[0], 1, 1.0); band(L, 2, 29, 66, 33, WOOD[2], 1, 0.6); band(L, 2, 29, 66, 30.2, WOOD[3])
    for x in (14, 52):
        ring(L, x, 37, 5.2, 1.8, EB[0]); ring(L, x, 37, 5.2, 0.8, RAIL[2])
        for a in np.arange(0, 3.14, 0.785):
            L.stroke(x - np.cos(a) * 4.6, 37 - np.sin(a) * 4.6, x + np.cos(a) * 4.6, 37 + np.sin(a) * 4.6, 0.8, GREEN[1])
        L.dot(x, 37, 1.5, GREEN[3])
    K.save('luggage-trolley', L, 10, 'the porter\'s trolley, empty', 'no')

    L = sprite(50, 46, 826)                                            # a pile of luggage
    plate(L, 2, 24, 48, 45, SL, 1.6)
    for x in (10, 25, 40):
        band(L, x - 1.6, 24.5, x + 1.6, 44.5, WOOD[0]); band(L, x - 1.1, 24.5, x + 0.5, 44.5, WOOD[2])
    case(L, 5, 11, 31, 25, WOOD)
    case(L, 28, 14, 46, 25, GREEN, False)
    case(L, 11, 3, 27, 12, MAROON, False)
    K.save('luggage-pile', L, 16, 'a pile of luggage waiting on the platform', 'no')

    L = sprite(24, 50, 827)                                            # a post box
    band(L, 2, 44, 22, 50, EB[0], 1, 1.0); band(L, 3, 45, 21, 49, EB[2], 1, 0.6)
    band(L, 3, 6, 21, 45, RED[0], 1, 1.0); band(L, 4, 6, 20, 45, RED[2]); band(L, 4, 6, 8, 45, RED[3]); band(L, 16, 6, 20, 45, RED[1])
    dome = (np.hypot((L.X - 12) / 10.5, (L.Y - 8) / 7.5) < 1) & (L.Y < 8.5)
    L.paint(dome, rgb(RED[0])); L.paint((np.hypot((L.X - 12) / 9.5, (L.Y - 8) / 6.5) < 1) & (L.Y < 8), rgb(RED[2])); L.paint((np.hypot((L.X - 9) / 4, (L.Y - 5) / 2.4) < 1), rgb(RED[3]))
    band(L, 2, 8, 22, 10.4, RED[0], 1, 0.8)
    band(L, 6, 14, 18, 17, DARK, 1, 0.8); band(L, 7, 21, 17, 29, WHITE[1], 1, 0.6); band(L, 7, 21, 16.4, 28.4, WHITE[3], 1, 0.6)
    for y in (23, 25, 27):
        band(L, 8.5, y, 15, y + 0.8, INK[0], 0.6)
    K.save('post-box', L, 10, 'a red post box', 'no')

    L = sprite(20, 26, 828)                                            # a waste bin
    w_ = 6.5 + (26 - L.Y) * 0.1
    body = (np.abs(L.X - 10) < w_) & (L.Y > 4) & (L.Y < 25)
    L.paint((np.abs(L.X - 10) < w_ + 1) & (L.Y > 3) & (L.Y < 26), rgb(GREEN[0])); L.paint(body, rgb(GREEN[1]))
    L.paint(body & ((L.X + L.Y) % 4 < 1.2), rgb(GREEN[3])); L.paint(body & ((L.X - L.Y) % 4 < 1.0), rgb(GREEN[2]))
    band(L, 0.6, 2, 19.4, 5.4, GREEN[0], 1, 1.2); band(L, 1.4, 2.7, 18.6, 4.6, GREEN[3], 1, 0.8)
    K.save('waste-bin', L, 8, 'a wire waste bin', 'no')

    def blooms(L, x0, x1, y, n, spread=6):
        for i in range(n * 3):
            x = L.rng.uniform(x0, x1)
            L.dot(x, y - L.rng.uniform(-1.5, spread), L.rng.uniform(1.8, 3.0), LEAF[L.rng.randint(0, 3)])
        for i in range(n):
            x, yy = L.rng.uniform(x0 + 1, x1 - 1), y - L.rng.uniform(0, spread)
            c = [(RED[2], RED[3]), (FLOWER[1], WHITE[3]), (FLOWER[0], FLOWER[1]), (ROSE[1], ROSE[3])][i % 4]
            L.dot(x, yy, 1.7, c[0]); L.dot(x - 0.4, yy - 0.4, 0.7, c[1])

    L = sprite(34, 34, 829)                                            # a tub of flowers
    w_ = 13.5 - (L.Y - 16) * 0.14
    body = (np.abs(L.X - 17) < w_) & (L.Y > 16) & (L.Y < 33)
    L.paint((np.abs(L.X - 17) < w_ + 1) & (L.Y > 15) & (L.Y < 34), rgb(WOOD[0])); L.paint(body, rgb(WOOD[2])); L.paint(body & (L.X < 10), rgb(WOOD[3])); L.paint(body & (L.X > 25), rgb(WOOD[1]))
    for x in (11, 17, 23):
        L.paint(body & (np.abs(L.X - x) < 0.5), rgb(WOOD[0]))
    for y in (19, 29):
        L.paint((np.abs(L.X - 17) < w_ + 1) & (np.abs(L.Y - y) < 1.2), rgb(EB[1]))
    blooms(L, 5, 29, 14, 12, 8)
    K.save('flower-tub', L, 14, 'half a barrel planted with flowers', 'no')

    L = sprite(30, 40, 830)                                            # a hanging basket
    for x in (7, 23):
        L.stroke(15, 0, x, 20, 0.9, EB[1])
    L.stroke(15, 0, 15, 20, 0.9, EB[1])
    bowl = (np.hypot((L.X - 15) / 11, (L.Y - 20) / 10) < 1) & (L.Y > 20)
    L.paint((np.hypot((L.X - 15) / 12, (L.Y - 20) / 11) < 1) & (L.Y > 19.5), rgb(EARTH[0])); L.paint(bowl, rgb(EARTH[1])); L.paint(bowl & ((L.X + L.Y) % 3 < 1), rgb(EARTH[2]))
    blooms(L, 4, 26, 20, 12, 7)
    for x in (4, 9, 22, 27):
        ln = L.rng.uniform(8, 15)
        L.stroke(x, 21, x + L.rng.uniform(-2, 2), 21 + ln, 1.4, LEAF[1]); L.dot(x, 21 + ln, 1.6, LEAF[2]); L.dot(x + 0.6, 21 + ln * 0.5, 1.6, LEAF[3])
    K.save('hanging-basket', L, 14, 'a basket of flowers hanging from the canopy', 'no')

    L = sprite(64, 40, 831)                                            # a bicycle
    for x in (13, 51):
        ring(L, x, 27, 11, 2.0, EB[0]); ring(L, x, 27, 11, 0.8, EB[2])
        for a in np.arange(0, 3.14, 0.52):
            L.stroke(x - np.cos(a) * 10, 27 - np.sin(a) * 10, x + np.cos(a) * 10, 27 + np.sin(a) * 10, 0.5, RAIL[2], 0.7)
        L.dot(x, 27, 1.4, RAIL[3])
    frame = ((13, 27, 28, 27), (28, 27, 22, 11), (22, 11, 45, 12), (45, 12, 28, 27), (45, 12, 51, 27), (22, 11, 13, 27), (45, 12, 44, 6), (22, 11, 21, 7))
    for x0, y0, x1, y1 in frame:
        L.stroke(x0, y0, x1, y1, 2.4, GREEN[0])
    for x0, y0, x1, y1 in frame:
        L.stroke(x0, y0 - 0.2, x1, y1 - 0.2, 1.1, GREEN[2])
    band(L, 16, 4.6, 25, 7.6, WOOD[0], 1, 1.4); band(L, 16.8, 5.2, 24, 6.6, WOOD[2], 1, 0.8)
    L.stroke(44, 6, 49, 4.4, 1.8, EB[0]); L.stroke(44, 6, 40, 5, 1.8, EB[0]); L.dot(28, 27, 2.6, EB[0]); L.dot(28, 27, 1.5, RAIL[2])
    L.stroke(28, 27, 31.5, 31, 1.2, EB[0]); band(L, 30, 30.6, 34, 32, EB[0])
    K.save('bicycle', L, 12, 'a bicycle leaning on its stand', 'no')

    L = sprite(44, 124, 832)                                           # a signal
    post(L, 12, 10, 120, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 3.4)
    band(L, 9.4, 96, 14.6, 120, EB[0]); band(L, 10, 96, 14, 120, EB[1]); band(L, 10, 96, 11.2, 120, EB[3])
    band(L, 6, 118, 18, 124, EB[0], 1, 1.0); band(L, 7, 119, 17, 123.2, EB[2], 1, 0.6)
    iy, ix, X, Y = L.win(0, 0, 44, 40)
    d = sd_box(X, Y, 26, 14, 30, 7, 0.8, -0.5)
    L.paint_win(iy, ix, np.clip(0.5 - d * S, 0, 1), rgb(RED[0])); L.paint_win(iy, ix, np.clip(0.5 - (d + 0.9) * S, 0, 1), rgb(RED[2]))
    d2 = sd_box(X, Y, 33, 10.2, 3.2, 7, 0.1, -0.5)
    L.paint_win(iy, ix, np.clip(0.5 - (d2 + 0.6) * S, 0, 1) * (d < -0.9), rgb(WHITE[3]))
    disc(L, 9.5, 22.5, 4.4, EB, 0.9); L.dot(9.5, 22.5, 2.4, RED[2]); L.dot(9, 22, 0.9, RED[3])
    disc(L, 6.5, 29.5, 4.0, EB, 0.9); L.dot(6.5, 29.5, 2.1, GREEN[3]); L.dot(6, 29, 0.8, WHITE[3])
    L.dot(12, 21, 2.2, EB[0]); L.dot(12, 8.6, 2.4, EB[0]); L.dot(12, 6.2, 1.4, EB[1])
    for y in np.arange(44, 118, 7):                                    # the ladder
        band(L, 18, y, 24, y + 1.0, EB[1])
    band(L, 17.4, 40, 18.6, 120, EB[1]); band(L, 23.4, 40, 24.6, 120, EB[1])
    K.save('signal', L, 12, 'a signal with its red arm up, its lamps and its ladder', 'no')

    L = sprite(120, 36, 833)                                           # the gate of a level crossing
    for y in (4, 14, 24):
        band(L, 6, y, 118, y + 4.4, WHITE[0], 1, 0.6); band(L, 6, y + 0.6, 118, y + 3.8, WHITE[2], 1, 0.4); band(L, 6, y + 0.6, 118, y + 1.6, WHITE[3], 1, 0.3)
    L.stroke(8, 27, 116, 5, 2.6, WHITE[0]); L.stroke(8, 26.6, 116, 4.6, 1.5, WHITE[2])
    for x in (4, 116):
        post(L, x, 1, 34, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 4.0)
    disc(L, 60, 16, 10, [RED[0], RED[1], RED[2], RED[3]], 1.2); L.dot(60, 16, 6.8, RED[2])
    K.save('crossing-gate', L, 10, 'the white gate of a level crossing, with its red disc', 'no')

    L = Layer(64, 32, 834, wrap=(True, False))                         # a white rail fence with crossed braces
    d1 = np.abs(((L.X + (L.Y - 6) * 1.32) % 32) - 16); d2 = np.abs(((L.X - (L.Y - 6) * 1.32) % 32) - 16)
    between = (L.Y > 6) & (L.Y < 28)
    L.paint(between & (d1 < 1.5), rgb(WHITE[1])); L.paint(between & (d2 < 1.5), rgb(WHITE[2])); L.paint(between & (d2 < 0.5), rgb(WHITE[3]))
    for y in (4, 26):
        L.paint((L.Y > y) & (L.Y < y + 3.6), rgb(WHITE[2])); L.paint((L.Y > y) & (L.Y < y + 1), rgb(WHITE[3])); L.paint((L.Y > y + 2.8) & (L.Y < y + 3.6), rgb(WHITE[0]))
    L.paint((L.X % 32 < 4.2) & (L.Y > 1), rgb(WHITE[2])); L.paint((L.X % 32 < 1.1) & (L.Y > 1), rgb(WHITE[3])); L.paint((L.X % 32 > 3.2) & (L.X % 32 < 4.2) & (L.Y > 1), rgb(WHITE[0]))
    K.save('platform-fence', L, 6, 'the white fence at the back of the platform', 'sideways')

    L = Layer(64, 64, 835)                                             # the glass roof over the platform
    fill(L, GLASS[3])
    L.paint(np.abs(((L.X + L.Y * 0.6) % 64) - 20) < 5, rgb(WATER[3])); L.paint(np.abs(((L.X + L.Y * 0.6) % 64) - 34) < 1.2, rgb(WATER[3]))
    L.paint((L.X % 16 < 2.4), rgb(GREEN[1])); L.paint((L.X % 16 < 0.9), rgb(GREEN[3])); L.paint((L.X % 16 >= 2.4) & (L.X % 16 < 3.4), rgb(GLASS[2]))
    L.paint((L.Y % 64 < 4), rgb(GREEN[1])); L.paint((L.Y % 64 < 1.2), rgb(GREEN[3])); L.paint((L.Y % 64 >= 4) & (L.Y % 64 < 5.2), rgb(GLASS[2]))
    K.save('canopy-glass', L, 8, 'the glass roof over the platform, with its green iron bars')

    L = sprite(20, 120, 836)                                           # a column of the canopy
    post(L, 10, 16, 108, GREEN, 4.4)
    for y in (30, 96):
        band(L, 6, y, 14, y + 2.6, GREEN[0], 1, 0.8); band(L, 6.6, y + 0.5, 13.4, y + 1.6, GREEN[3], 1, 0.5)
    band(L, 4, 106, 16, 120, GREEN[0], 1, 1.2); band(L, 5, 107, 15, 120, GREEN[2], 1, 0.8); band(L, 5, 107, 8, 120, GREEN[3], 1, 0.6); band(L, 2.5, 116, 17.5, 120, GREEN[0], 1, 0.8); band(L, 3.4, 116.8, 16.6, 119.2, GREEN[1])
    cap = (np.abs(L.X - 10) < 3 + (18 - L.Y) * 0.45) & (L.Y > 4) & (L.Y < 18)
    L.paint((np.abs(L.X - 10) < 4 + (18 - L.Y) * 0.45) & (L.Y > 3) & (L.Y < 18.6), rgb(GREEN[0])); L.paint(cap, rgb(GREEN[2])); L.paint(cap & (L.X < 8), rgb(GREEN[3]))
    band(L, 0.5, 0, 19.5, 4.6, GREEN[0], 1, 0.8); band(L, 1.3, 0.8, 18.7, 3.6, BRASS[2], 1, 0.5); band(L, 1.3, 0.8, 18.7, 1.8, BRASS[3], 1, 0.4)
    K.save('canopy-column', L, 8, 'a cast iron column that holds the canopy up', 'no')

    L = Layer(64, 20, 837, wrap=(True, False))                         # the wooden edge of the canopy
    tooth = 12 + 7 * np.abs(((L.X % 8) - 4) / 4)
    L.paint(L.Y < 20 - (tooth - 12), rgb(CREAM[0]))
    L.paint(L.Y < 19 - (tooth - 12), rgb(CREAM[2])); L.paint((L.X % 8 < 1.0) & (L.Y > 6), rgb(CREAM[0])); L.paint((L.X % 8 >= 1.0) & (L.X % 8 < 2.0) & (L.Y > 6) & (L.Y < 19 - (tooth - 12)), rgb(CREAM[3]))
    L.paint(L.Y < 6, rgb(GREEN[1])); L.paint(L.Y < 1.4, rgb(GREEN[3])); L.paint((L.Y > 4.8) & (L.Y < 6), rgb(GREEN[0]))
    for x in np.arange(4, 64, 8):
        L.dot(x + 0.5, 10, 1.3, CREAM[0])
    K.save('canopy-valance', L, 8, 'the toothed wooden edge that hangs from the canopy', 'sideways')

    L = Layer(64, 18, 838, wrap=(True, False))                         # bunting
    sag = 2 + 3.5 * np.sin((L.X % 64) * np.pi / 64)
    cols_ = [RED[2], FLOWER[1], PAL['Navy and blue'][2], WHITE[3]]
    for i in range(8):
        cx = i * 8 + 4
        m = (np.abs(L.X - cx) < 3.4 - (L.Y - sag) * 0.34) & (L.Y > sag) & (np.abs(L.X - cx) < 4)
        L.paint(m, rgb(cols_[i % 4])); L.paint(m & (L.X - cx > 1.0 - (L.Y - sag) * 0.1), mix(rgb(cols_[i % 4]), rgb(DARK), 0.18))
    L.paint(np.abs(L.Y - sag) < 0.6, rgb(WHITE[1]))
    K.save('bunting', L, 8, 'a string of little flags, for a feast day', 'sideways')

    L = sprite(20, 28, 839)                                            # the station bell
    L.stroke(0, 3, 12, 3, 1.8, EB[0]); L.stroke(2, 11, 9, 4, 1.2, EB[0]); L.stroke(12, 3, 12, 7, 1.4, EB[0])
    bell = (np.abs(L.X - 12) < 2.5 + (L.Y - 7) * 0.42 + 2.2 * (L.Y > 19)) & (L.Y > 7) & (L.Y < 22)
    L.paint((np.abs(L.X - 12) < 3.5 + (L.Y - 7) * 0.42 + 2.2 * (L.Y > 19)) & (L.Y > 6) & (L.Y < 23), rgb(BR[0])); L.paint(bell, rgb(BR[2])); L.paint(bell & (L.X < 10.5), rgb(BR[3])); L.paint(bell & (L.X > 15), rgb(BR[1]))
    L.dot(12, 24, 1.8, BR[0]); L.dot(11.6, 23.6, 0.9, BR[2])
    K.save('station-bell', L, 8, 'the brass bell that is rung when a train is due', 'no')

    L = sprite(24, 18, 840)                                            # a loudspeaker
    horn = (np.abs(L.Y - 9) < 2 + (L.X - 6) * 0.42) & (L.X > 5) & (L.X < 21)
    L.paint((np.abs(L.Y - 9) < 3 + (L.X - 6) * 0.42) & (L.X > 4) & (L.X < 22), rgb(STEEL[0])); L.paint(horn, rgb(STEEL[2])); L.paint(horn & (L.Y < 8), rgb(STEEL[3])); L.paint(horn & (L.Y > 12), rgb(STEEL[1]))
    L.paint((np.hypot((L.X - 21) / 2.2, (L.Y - 9) / 8.4) < 1), rgb(STEEL[0])); L.paint((np.hypot((L.X - 21) / 1.3, (L.Y - 9) / 7.2) < 1), rgb(EB[0]))
    band(L, 0, 6.5, 6, 11.5, STEEL[0], 1, 1.0); band(L, 0.8, 7.3, 5.2, 10.7, STEEL[1], 1, 0.6)
    K.save('loudspeaker', L, 8, 'the loudspeaker that calls out the trains', 'no')

    L = sprite(18, 22, 841)                                            # a fire bucket
    ring(L, 9, 6, 5.5, 1.1, EB[1])
    w_ = 7.2 - (L.Y - 7) * 0.16
    body = (np.abs(L.X - 9) < w_) & (L.Y > 7) & (L.Y < 21)
    L.paint((np.abs(L.X - 9) < w_ + 1) & (L.Y > 6) & (L.Y < 22), rgb(RED[0])); L.paint(body, rgb(RED[2])); L.paint(body & (L.X < 5.5), rgb(RED[3])); L.paint(body & (L.X > 12.5), rgb(RED[1]))
    band(L, 0.8, 6, 17.2, 8.6, RED[0], 1, 1.0); band(L, 1.6, 6.6, 16.4, 7.8, RED[3], 1, 0.6)
    band(L, 5.5, 12, 12.5, 16, WHITE[3], 1, 0.5)
    K.save('fire-bucket', L, 8, 'a red fire bucket', 'no')

    L = sprite(46, 50, 842)                                            # the newspaper rack of the kiosk
    plate(L, 0, 0, 46, 50, GREEN, 0.8)
    covers = [WHITE[3], INK[2], ROSE[2], WHITE[2], PAL['Plaster blue'][2], INK[3], BRASS[3], WHITE[3], PAL['Plaster green'][2]]
    for r_ in range(3):
        y = 3 + r_ * 15.5
        band(L, 2.5, y, 43.5, y + 13.5, GREEN[0])
        for i in range(3):
            x = 4 + i * 13.2
            c = covers[r_ * 3 + i]
            band(L, x, y + 1, x + 11.4, y + 12.5, c); band(L, x, y + 1, x + 11.4, y + 4, [RED[2], INK[0], PAL['Navy and blue'][1]][(i + r_) % 3]); band(L, x + 2, y + 2, x + 9, y + 3, WHITE[3])
            for k in range(3):
                band(L, x + 1.5, y + 5.6 + k * 2.2, x + 9.8 - k, y + 6.4 + k * 2.2, INK[0], 0.55)
        band(L, 2.5, y + 10.5, 43.5, y + 12, GREEN[2]); band(L, 2.5, y + 12, 43.5, y + 13.5, GREEN[1])
    K.save('newspaper-rack', L, 16, 'the rack of papers and magazines on the kiosk', 'no')

    L = sprite(24, 50, 843)                                            # a chocolate machine
    plate(L, 1, 0, 23, 46, MAROON, 1.0, 1.2)
    band(L, 4, 46, 8, 50, EB[0]); band(L, 16, 46, 20, 50, EB[0])
    band(L, 5, 4, 19, 12, WHITE[1], 1, 0.6); band(L, 5, 4, 18.4, 11.4, WHITE[3], 1, 0.6); band(L, 7, 6.4, 17, 7.6, MAROON[1]); band(L, 8.5, 9, 15.5, 9.9, INK[0], 0.6)
    glass(L, 5, 15, 19, 28)
    for x in (7, 11.2, 15.4):
        band(L, x, 19, x + 2.6, 27, [WOOD[1], BRASS[2], WOOD[2]][int(x) % 3])
    band(L, 8, 31.5, 16, 33.5, BR[1]); band(L, 10.5, 32, 13.5, 33, DARK); disc(L, 18, 36.5, 2.2, BR, 0.7)
    band(L, 6, 38, 18, 43, DARK, 1, 0.8); band(L, 6, 42, 18, 43.4, BR[2])
    K.save('chocolate-machine', L, 12, 'a machine that sells bars of chocolate', 'no')

    L = sprite(40, 124, 844)                                           # a telegraph pole
    post(L, 20, 4, 124, SL, 3.4)
    for y in (12, 24):
        band(L, 2, y, 38, y + 3.6, SL[0], 1, 0.6); band(L, 2.6, y + 0.6, 37.4, y + 3, SL[2], 1, 0.4); band(L, 2.6, y + 0.6, 37.4, y + 1.4, SL[3], 1, 0.3)
        for x in (5, 12, 28, 35):
            band(L, x - 1.3, y - 4.4, x + 1.3, y, WHITE[0], 1, 1.0); band(L, x - 1.3, y - 4.4, x + 0.4, y - 0.6, WHITE[3], 1, 0.8)
    L.stroke(20, 34, 9, 27.4, 1.2, SL[0]); L.stroke(20, 34, 31, 27.4, 1.2, SL[0])
    K.save('telegraph-pole', L, 10, 'a telegraph pole; the wires are drawn by the game', 'no')

    L = sprite(16, 12, 845)                                            # a pigeon
    body = np.hypot((L.X - 7.5) / 5.2, (L.Y - 6.5) / 3.4) < 1
    L.paint(np.hypot((L.X - 7.5) / 6, (L.Y - 6.5) / 4.2) < 1, rgb(BASE[0])); L.paint(body, rgb(BASE[2])); L.paint(body & (L.Y < 5.6), rgb(BASE[3]))
    L.stroke(5, 6, 10, 7.4, 1.2, BASE[0], 0.8)
    L.dot(12.4, 3.6, 2.4, BASE[0]); L.dot(12.4, 3.6, 1.7, BASE[1]); L.dot(11.6, 5.4, 1.0, GREEN[3]); band(L, 14.2, 3.4, 16, 4.4, BRASS[2]); L.dot(12.9, 3.1, 0.45, DARK)
    L.stroke(1, 6.4, 4, 7, 1.6, BASE[0]); L.stroke(6.6, 10, 6.6, 12, 0.7, RED[1]); L.stroke(8.8, 10, 8.8, 12, 0.7, RED[1])
    K.save('pigeon', L, 8, 'a pigeon', 'no')


NEW['station'] = kit_station


if __name__ == '__main__':
    root = sys.argv[1]
    for name in sys.argv[2:] or list(kits.KITS) + list(NEW):
        K = kits.KITS[name](root) if name in kits.KITS else Kit(root, name, 32)
        (MORE.get(name) or NEW[name])(K)
        K.close()
