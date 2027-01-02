# The Lost & Found kit: 34 pieces for the room where every round starts. Twice as close as the town (64 texture pixels
# to the metre), like the `inside` kit, whose floor boards, shelf, counter and skirting it is used together with.
# What Jonas has decided about the room: players claim forgotten bags there; shelves and piles of bags fill it, "less
# systematic", with "the feel of a lost and found"; whoever works there takes some of the screen; it closes after the
# start of the round. The bags are models and not in this kit. This kit is the room round them: walls, floor, racks,
# the lost things that are NOT bags (so nobody taps them), the counter and its shutter, signs and paper.
# Usage: python3 kits_lostfound.py <textures folder>
import sys
import numpy as np
from ground import Layer, Stones, shade, PAL, rgb, mix, S, ramp
from kits import Kit, col, fill, specks, band, tint, tnoise_wide
import kits_more
from kits_more import plate, ring, glyph, sprite, DARK
from kits_env import blob

kits_more.GLYPHS.update({'A': ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], 'B': ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
                         'C': ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.']})
hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in c)
half = lambda a, b, t=0.5: hexc(mix(rgb(a), rgb(b), t))


def poly(L, pts, c, strength=1.0):
    """Fills a shape given by its corners."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    iy, ix, X, Y = L.win(min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1)
    inside = np.zeros(np.broadcast(X, Y).shape, bool)
    for i in range(len(pts)):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
        if y0 != y1:
            inside ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
    L.paint_win(iy, ix, inside * strength, col(c))


def ell(L, x, y, rx, ry, c, strength=1.0):
    iy, ix, X, Y = L.win(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1)
    L.paint_win(iy, ix, np.clip((1 - np.hypot((X - x) / rx, (Y - y) / ry)) * min(rx, ry) * S + 0.5, 0, 1) * strength, col(c))


def arc(L, x, y, r, a0, a1, w, c, strength=1.0):
    """Part of a circle, from angle a0 to a1 (0 points right, a quarter turn points down)."""
    n = max(4, int(abs(a1 - a0) * r / 1.2))
    for i in range(n):
        t0, t1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
        L.stroke(x + r * np.cos(t0), y + r * np.sin(t0), x + r * np.cos(t1), y + r * np.sin(t1), w, c, strength)


def kit_lost_found(root):
    K = Kit(root, 'lost-found', 64)
    (CREAM, PG, GREEN, BRICK, WOOD, FB, CARPET, RAIL, BRASS, WHITE, INK, GLASS, MAROON, EARTH, RED, BROWN, NAVY, REDS, GREY, CLOTH, EB, SL, PALE) = (PAL[n] for n in (
        'Plaster cream', 'Plaster green', 'Green paint', 'Red brick', 'Wood', 'Floor boards', 'Carpet', 'Rail', 'Brass', 'White paint', 'Ink and paper', 'Glass',
        'Carriage maroon', 'Earth', 'Signal red', 'Coat browns', 'Navy and blue', 'Reds', 'Greys and teal', 'Light cloth', 'Engine black', 'Sleeper', 'Pale stone'))

    # ================================================================ walls
    def bricks(L, rmp, joint, tone=0.012):
        st = Stones(L)
        for j in range(L.h // 8 + 1):
            for i in range(L.w // 16 + 2):
                st.box(i * 16 + (8 if j % 2 else 0), j * 8 + 4, 15.0, 7.0, 0.8)
        return shade(L, st.D, st.ID, st.n, rmp, joint, rim=1.6, light=0.05, dark=0.07, tone=tone, wob=0.35, blotch=0.3, shadow=0.95)

    L = Layer(64, 64, 1301)                                            # brick painted cream: the upper wall of a store room
    bricks(L, [CREAM[2], CREAM[2], CREAM[3], CREAM[2], half(CREAM[1], CREAM[2])], CREAM[0])
    specks(L, 50, [CREAM[1], CREAM[3]], 0.4, 0.7, 0.5)
    K.save('brick-painted-cream', L, 8, 'brickwork painted cream: the upper part of the walls of the store room')

    L = Layer(64, 80, 1302, wrap=(True, False))                        # the lower wall, painted green, with a dark line on top
    n = L.noise(18, 1) * 0.7 + L.noise(7, 2) * 0.3
    fill(L, np.where((n > 0.68)[..., None], rgb(half(PG[2], PG[3])), np.where((n < 0.24)[..., None], rgb(half(PG[2], PG[1])), rgb(PG[2]))))
    band(L, -2, 0, 66, 6, GREEN[1]); band(L, -2, 0, 66, 1.4, GREEN[3]); band(L, -2, 4.7, 66, 6, GREEN[0])
    for i in range(16):                                                # scuffs low down, where bags and trolleys have rubbed
        x, y = L.rng.uniform(0, 64), L.rng.uniform(50, 78)
        L.stroke(x, y, x + L.rng.uniform(3, 10), y + L.rng.uniform(-1, 1), 1.0, PG[0], 0.7)
    for i in range(6):                                                 # chips: the cream under the green
        L.dot(L.rng.uniform(0, 64), L.rng.uniform(44, 78), L.rng.uniform(0.7, 1.4), CREAM[2], 0.95)
    K.save('wall-dado-green', L, 10, 'the lower part of the walls, painted green, 1.25 m tall, with a dark line along its top and scuffs near the floor', 'sideways')

    L = Layer(64, 64, 1303)                                            # narrow upright boards painted green
    v = L.X % 8
    fill(L, rgb(GREEN[3]))                                             # a big calm surface, so the light end of the row
    L.paint((v > 5.0) & (v < 6.0), rgb(half(GREEN[2], GREEN[3]))); L.paint(v > 6.0, rgb(GREEN[2])); L.paint(v > 7.0, rgb(GREEN[1]))
    tint(L, 1 + 0.03 * np.sin(np.floor(L.X / 8) * 2.4 + 1))
    for i in range(46):
        x, y = L.rng.randint(0, 8) * 8 + L.rng.uniform(1.0, 4.4), L.rng.uniform(0, 64)
        L.stroke(x, y, x, y + L.rng.uniform(4, 12), 0.8, GREEN[2], 0.3)
    K.save('matchboard-green', L, 8, 'narrow upright boards painted green: the front of the counter, a partition, the door of a cupboard')

    L = sprite(44, 40, 1304)                                           # where the paint has flaked off and the brick shows
    m = blob(L, 3, 0.6)
    red = Layer(44, 40, 1305, wrap=(False, False))
    bricks(red, [BRICK[1], BRICK[2], BRICK[2], BRICK[3]], PALE[0], 0.03)
    colr = red.rgb.copy()
    colr[m & ~np.roll(np.roll(m, 3, 0), 3, 1)] = rgb(CREAM[0])         # the edge of the paint shades the brick at the top left
    L.paint(m, colr)
    L.paint(~m & np.roll(np.roll(m, -3, 0), -3, 1), rgb(CREAM[3]))     # and is lit at the bottom right
    K.save('paint-flaked', L, 10, 'a patch where the paint has flaked off and the red brick shows: to lay on the painted brick, its left side a whole number of 16 pixels from the wall\'s, its top of 8', 'no')

    L = sprite(84, 46, 1306)                                           # a high window with iron bars
    plate(L, 0, 0, 84, 40, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 1.0, 1.2)
    band(L, 5, 5, 79, 35, GLASS[1]); band(L, 6, 6, 79, 35, GLASS[3])
    d = tnoise_wide(L, 22, 8, 3)
    L.paint((L.X > 6) & (L.X < 79) & (L.Y > 6) & (L.Y < 35) & (d > 0.55), rgb(half(GLASS[3], WHITE[1], 0.55)))       # dust on the glass
    L.paint((L.X > 6) & (L.X < 79) & (L.Y > 6) & (L.Y < 35) & (d < 0.25), rgb(GLASS[2]))
    band(L, 41, 5, 43, 35, WHITE[1]); band(L, 41, 5, 42, 35, WHITE[3])                                                # the post between its two panes
    for x in np.arange(10, 78, 8.5):                                   # the bars
        band(L, x, 3.5, x + 2.4, 36.5, RAIL[0]); band(L, x, 3.5, x + 1.0, 36.5, RAIL[1])
    band(L, -2, 40, 86, 44, WHITE[2], 1, 0.8); band(L, -2, 40, 86, 41.3, WHITE[3]); band(L, 0, 44, 84, 46, WHITE[0], 1, 0.5)      # the sill
    K.save('window-high-barred', L, 12, 'a high window with iron bars and dusty glass: daylight for the store room', 'no')

    # ================================================================ floor
    L = Layer(128, 64, 1307)                                           # old boards that run from side to side
    st = Stones(L)
    nails, knots = [], []
    for i in range(4):
        p = L.rng.uniform(0, 128)
        for ln in ([0.55, 0.45], [0.3, 0.7], [0.62, 0.38], [0.45, 0.55])[i]:
            ln *= 128
            st.box(p + ln / 2, i * 16 + 8, ln - 1.1, 14.9, 0.5)
            nails += [(e, i * 16 + o) for e in (p + 2.4, p + ln - 2.4) for o in (4.5, 11.5)]
            knots.append((p + ln * L.rng.uniform(0.25, 0.75), i * 16 + L.rng.uniform(5, 11)))
            p += ln
    shade(L, st.D, st.ID, st.n, [FB[1], FB[2], FB[2], FB[3], FB[1]], FB[0], rim=1.4, light=0.06, dark=0.1, tone=0.03, wob=0.5, blotch=0.5, shadow=0.9)
    for i in range(120):                                               # the grain
        k, q = L.rng.randint(0, 4) * 16 + L.rng.uniform(2, 14), L.rng.uniform(0, 128)
        L.stroke(q, k, q + L.rng.uniform(6, 20), k + L.rng.uniform(-0.4, 0.4), 0.7, [FB[0], FB[1], FB[3]][i % 3], 0.4)
    for x, y in knots[::2]:
        ell(L, x, y, 2.4, 1.6, FB[0], 0.8); ell(L, x, y, 1.2, 0.8, SL[2], 0.8)
    for x, y in nails:
        L.dot(x, y, 0.8, SL[1], 0.9)
    K.save('floor-boards-across', L, 12, 'the old floor of the Lost & Found: boards that run from side to side, with knots and nails')

    L = Layer(48, 128, 1308, wrap=(False, True))                       # where many feet have scuffed the boards pale
    for i in range(60):
        x = int(24 + L.rng.normal(0, 7)) + 0.5
        if 4 < x < 44:
            y, ln = L.rng.uniform(0, 128), L.rng.uniform(3, 9)
            L.stroke(x, y, x + L.rng.choice([-1, 0, 0, 1]), y + ln, 1.0, FB[3], 1.0)
    for i in range(7):                                                 # heel marks
        x, y = 24 + L.rng.normal(0, 7), L.rng.uniform(0, 128)
        arc(L, x, y, 2.4, 0.2, 2.9, 1.1, FB[0])
    K.save('floor-scuffs-along', L, 4, 'pale scuffs and heel marks, to lay over the boards where people walk: from the door to the counter', 'up and down')

    L = Layer(40, 128, 1309, wrap=(False, True))                       # the marks of the luggage trolley
    for x0 in (9.5, 30.5):
        y = 0.0
        while y < 128:
            ln = L.rng.uniform(14, 40)
            xw = x0 + 1.2 * np.sin(y / 128 * 6.2832)
            L.stroke(xw, y, x0 + 1.2 * np.sin((y + ln) / 128 * 6.2832), min(y + ln, 128), 1.8, SL[3], 0.6)
            L.stroke(xw + 0.5, y + 1, x0 + 0.5 + 1.2 * np.sin((y + ln) / 128 * 6.2832), min(y + ln, 128) - 1, 0.8, SL[2], 0.5)
            y += ln + L.rng.uniform(1, 5)
    K.save('trolley-marks-along', L, 4, 'the two dark lines the wheels of the luggage trolley have left: from the door to the racks', 'up and down')

    L = sprite(92, 58, 1310)                                           # a rug worn thin
    for x in np.arange(3, 90, 3):                                      # the fringe at its two short ends, some of it gone
        if L.rng.rand() < 0.8:
            band(L, x, 0, x + 1.5, 4, CARPET[3]); band(L, x, 54, x + 1.5, 58, CARPET[3])
    band(L, 1, 3, 91, 55, CARPET[0], 1, 1.0); band(L, 2.2, 4.2, 89.8, 53.8, CARPET[1], 1, 0.6)
    band(L, 6, 8, 86, 50, CARPET[3]); band(L, 7.5, 9.5, 84.5, 48.5, CARPET[2])
    for cx in (24, 46, 68):                                            # three diamonds
        poly(L, [(cx, 16), (cx + 10, 29), (cx, 42), (cx - 10, 29)], CARPET[0]); poly(L, [(cx, 19.5), (cx + 7.2, 29), (cx, 38.5), (cx - 7.2, 29)], CARPET[3])
        poly(L, [(cx, 24), (cx + 3.6, 29), (cx, 34), (cx - 3.6, 29)], CARPET[1])
    tint(L, 1 + 0.025 * np.where((L.Y.astype(int) % 2) == 0, 1, -1))
    thin = (L.noise(8, 4) * 0.6 + L.noise(4, 5) * 0.4 + 0.2 * np.exp(-(((L.X - 46) / 24) ** 2 + ((L.Y - 29) / 10) ** 2))) > 0.74       # worn through in the middle
    there = L.a > 0.5
    L.paint(thin & there & (L.Y > 5) & (L.Y < 53), np.where(((L.X.astype(int) + L.Y.astype(int)) % 2 == 0)[..., None], rgb(EARTH[2]), rgb(EARTH[3])))
    K.save('rug-threadbare', L, 10, 'a rug worn through in the middle, its fringe half gone: it lies in front of the counter, a little above the floor', 'no')

    # ================================================================ racks
    L = Layer(8, 64, 1311, wrap=(False, True))                         # the post of a wooden rack
    fill(L, rgb(WOOD[2])); L.paint(L.X < 1.0, rgb(WOOD[0])); L.paint((L.X >= 1.0) & (L.X < 2.2), rgb(WOOD[3])); L.paint(L.X > 5.6, rgb(WOOD[1])); L.paint(L.X > 7.0, rgb(WOOD[0]))
    for y in (10, 42):
        L.stroke(3.6, y, 3.8, y + 9, 0.8, WOOD[1], 0.6)
    L.dot(4, 30, 1.0, WOOD[0]); L.dot(4, 62, 1.0, WOOD[0])
    K.save('rack-post', L, 6, 'the upright post of a wooden rack; the shelves go between two posts', 'up and down')

    L = Layer(128, 20, 1312, wrap=(True, False))                       # a shelf with holders for labels on its edge
    fill(L, np.where((tnoise_wide(L, 42, 3, 2) > 0.6)[..., None], rgb(WOOD[2]), rgb(WOOD[1])))
    for i in range(22):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(1.5, 8.5)
        L.stroke(x, y, x + L.rng.uniform(8, 20), y, 0.8, WOOD[0], 0.4)
    band(L, -2, 10, 130, 18, WOOD[2]); band(L, -2, 10, 130, 11.4, WOOD[3]); band(L, -2, 18, 130, 20, WOOD[0])
    for i, x in enumerate((9, 41, 75, 106)):
        band(L, x, 11.6, x + 13, 17.4, BRASS[0], 1, 0.5); band(L, x + 0.9, 12.4, x + 12.1, 16.6, BRASS[2], 1, 0.4)
        if i != 2:                                                     # a paper label with something written on it
            band(L, x + 1.8, 13.1, x + 11.2, 16.0, INK[2]); L.stroke(x + 3, 14.6, x + 5 + L.rng.uniform(2, 5), 14.6, 0.8, INK[1], 0.75)
        else:                                                          # this one has lost its label
            band(L, x + 1.8, 13.1, x + 11.2, 16.0, WOOD[0])
    K.save('rack-shelf-labelled', L, 12, 'a shelf of the rack seen from the front and a little from above, with brass label holders on its edge', 'sideways')

    L = Layer(64, 64, 1313, wrap=(True, False))                        # the back of a bay: dark boards in the shade of the shelf above
    fill(L, rgb(half(WOOD[0], WOOD[1], 0.55)))
    L.paint(L.Y < 20, rgb(WOOD[0])); L.paint(L.Y < 9, rgb(half(DARK, WOOD[0])))
    L.paint(L.X % 16 < 1.0, rgb(half(DARK, WOOD[0], 0.3)))
    for i in range(28):
        x, y = L.rng.randint(0, 4) * 16 + L.rng.uniform(3, 14), L.rng.uniform(20, 58)
        L.stroke(x, y, x, y + L.rng.uniform(3, 9), 0.8, WOOD[0], 0.5)
    K.save('rack-inside', L, 6, 'the back of one bay of the rack: dark boards, darkest under the shelf above, so that what stands in the bay shows clearly; a metre tall, cut at its foot for a lower bay', 'sideways')

    L = Layer(6, 64, 1314, wrap=(False, True))                         # the post of an iron rack: angle iron with slots
    fill(L, rgb(RAIL[1])); L.paint(L.X < 1.0, rgb(RAIL[2])); L.paint(L.X > 5.0, rgb(RAIL[0]))
    for y in np.arange(2, 64, 8):
        band(L, 2.2, y, 3.8, y + 3.4, DARK, 1, 0.6)
    K.save('rack-iron-post', L, 5, 'the upright of an iron rack: angle iron with slots', 'up and down')

    L = Layer(128, 12, 1315, wrap=(True, False))                       # its thin shelf
    fill(L, rgb(RAIL[1])); L.paint(L.Y < 6.5, rgb(half(RAIL[1], RAIL[2])))
    L.paint((L.Y > 5.6) & (L.Y < 7.0), rgb(RAIL[3])); L.paint(L.Y > 10.4, rgb(RAIL[0]))
    L.paint((L.Y < 5.6) & (tnoise_wide(L, 30, 2.5, 4) > 0.66), rgb(RAIL[2]))
    for x in (3.5, 67.5):
        L.dot(x, 8.8, 1.1, RAIL[0]); L.dot(x - 0.3, 8.5, 0.5, RAIL[3])
    K.save('rack-iron-shelf', L, 6, 'the thin steel shelf of the iron rack, seen from the front and a little from above', 'sideways')

    L = Layer(32, 32, 1316)                                            # the wire of a locked cage
    d1, d2 = (L.X + L.Y) % 8, (L.X - L.Y) % 8
    w1, w2 = np.minimum(d1, 8 - d1) < 0.62, np.minimum(d2, 8 - d2) < 0.62
    L.paint(w1, rgb(RAIL[1])); L.paint(w2, rgb(RAIL[2])); L.paint(w1 & w2, rgb(RAIL[3]))
    K.save('cage-mesh', L, 4, 'the wire of the locked cage for things of value: one sees through it; it hangs a little in front of what is behind')

    for i, ch in enumerate('ABC'):                                     # the enamel plates that name the bays
        L = sprite(18, 18, 1317 + i)
        plate(L, 0, 0, 18, 18, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]], 1.0)
        for x0, y0, x1, y1 in ((0, 0, 18, 1.2), (0, 16.8, 18, 18), (0, 0, 1.2, 18), (16.8, 0, 18, 18)):
            band(L, x0, y0, x1, y1, GREEN[1])
        glyph(L, ch, 4, 2, 2, GREEN[0])
        K.save(f'bay-plate-{ch.lower()}', L, 6, f'the enamel plate of bay {ch}, on the post or the shelf of a rack', 'no')

    # ================================================================ the lost things that are not bags: they stand on the shelves
    def umbrella(L, bx, by, ln, lean, row, handle, kind=0):
        """A rolled umbrella standing on its tip: (bx, by) is the tip, ln its length, lean how far its top is to the right.
        row: its dark, its cloth, its light and the band that keeps it rolled."""
        tx, ty = bx + lean, by - ln
        at = lambda t, o=0.0: (tx + (bx - tx) * t + o, ty + (by - ty) * t)
        L.stroke(*at(0.88), *at(1.0), 1.6, RAIL[2])                                            # the tip
        poly(L, [at(0.15, -3.3), at(0.15, 3.3), at(0.5, 3.1), at(0.9, 1.3), at(0.9, -1.3), at(0.5, -3.1)], row[1])      # the rolled cloth, thick above and thin below
        poly(L, [at(0.15, -3.3), at(0.15, -1.2), at(0.5, -1.1), at(0.9, -0.4), at(0.9, -1.3), at(0.5, -3.1)], row[2])
        poly(L, [at(0.15, 1.9), at(0.15, 3.3), at(0.5, 3.1), at(0.9, 1.3), at(0.9, 0.7), at(0.5, 1.8)], row[0])
        poly(L, [at(0.3, -3.6), at(0.3, 3.6), at(0.34, 3.6), at(0.34, -3.6)], row[3])                               # the band
        L.stroke(*at(0.0), *at(0.16), 2.2, handle[1])                                         # the handle: straight, then a crook or a knob
        if kind == 0:
            arc(L, tx + 2.8, ty, 2.8, np.pi, 2 * np.pi, 2.2, handle[1]); L.stroke(tx + 5.6, ty, tx + 5.6, ty + 2.5, 2.2, handle[1])
            arc(L, tx + 2.8, ty, 3.2, np.pi, 1.6 * np.pi, 0.8, handle[2])
        else:
            L.dot(tx, ty, 2.4, handle[1]); L.dot(tx - 0.6, ty - 0.6, 1.0, handle[3])

    def stick(L, bx, by, ln, lean, row):
        tx, ty = bx + lean, by - ln
        L.stroke(tx, ty, bx, by, 1.8, row[1]); L.stroke(tx - 0.5, ty, bx - 0.5, by - 2, 0.7, row[2])
        arc(L, tx + 2.4, ty, 2.4, np.pi, 2 * np.pi, 1.8, row[1]); L.stroke(tx + 4.8, ty, tx + 4.8, ty + 2, 1.8, row[1])
        L.stroke(bx, by - 2.2, bx, by, 1.6, RAIL[2])

    L = Layer(64, 62, 1320, wrap=(True, False))
    black = [EB[0], EB[2], EB[3], CLOTH[1]]
    for bx, ln, lean, row, hd, kind in ((5, 52, 1.5, black, WOOD, 0), (14.5, 46, -1.0, [NAVY[0], NAVY[2], NAVY[3], CLOTH[2]], BRASS, 1), (31, 55, 1.0, [MAROON[0], MAROON[2], MAROON[3], BRASS[2]], WOOD, 0),
                                       (40.5, 48, -1.5, black, BROWN, 0), (55, 51, 1.0, [GREEN[0], GREEN[2], GREEN[3], CLOTH[1]], WOOD, 0)):
        umbrella(L, bx, 61.5, ln, lean, row, hd, kind)
    stick(L, 22.5, 61.5, 50, 1.0, WOOD); stick(L, 48, 61.5, 45, 1.5, BROWN)
    K.save('lost-umbrellas', L, 40, 'rolled umbrellas and walking sticks standing in a bay: lost things that are not bags; they stand a little in front of the back of the bay', 'sideways')

    def bowler(L, x, y, row):                                          # (x, y): the middle of where the hat sits
        ell(L, x, y - 5.2, 6.0, 5.6, row[1]); ell(L, x - 1.4, y - 6.4, 3.6, 3.4, row[2], 0.9)
        band(L, x - 9.5, y - 2.4, x + 9.5, y, row[1], 1, 1.2); band(L, x - 9.5, y - 2.4, x + 9.5, y - 1.3, row[2], 1, 0.6)
        band(L, x - 6, y - 4.2, x + 6, y - 2.4, row[0])

    def trilby(L, x, y, row, bandc):
        poly(L, [(x - 6.5, y - 2.2), (x - 5.6, y - 9.6), (x - 1.2, y - 10.8), (x, y - 9.4), (x + 1.4, y - 10.8), (x + 5.6, y - 9.6), (x + 6.5, y - 2.2)], row[2])
        poly(L, [(x + 1.4, y - 10.8), (x + 5.6, y - 9.6), (x + 6.5, y - 2.2), (x + 2.6, y - 2.2)], row[1])
        band(L, x - 6.5, y - 5, x + 6.5, y - 2.2, bandc)
        poly(L, [(x - 11, y - 1.6), (x - 9, y - 3), (x + 9, y - 3), (x + 11, y - 1.6), (x + 9.5, y), (x - 9.5, y)], row[1]); band(L, x - 9, y - 3, x + 9, y - 2, row[3], 0.9)

    def boater(L, x, y):
        band(L, x - 5.4, y - 10, x + 5.4, y - 2, CLOTH[2], 1, 0.6); band(L, x - 5.4, y - 10, x + 5.4, y - 8.8, CLOTH[3], 1, 0.4); band(L, x + 3.6, y - 8.8, x + 5.4, y - 2, CLOTH[1])
        band(L, x - 5.4, y - 5.6, x + 5.4, y - 2.4, NAVY[1]); band(L, x - 5.4, y - 4.5, x + 5.4, y - 3.6, REDS[2])
        band(L, x - 11, y - 2.4, x + 11, y, CLOTH[2], 1, 0.8); band(L, x - 11, y - 2.4, x + 11, y - 1.4, CLOTH[3], 1, 0.5); band(L, x - 10, y - 0.8, x + 10, y, CLOTH[0], 0.6)

    def cap(L, x, y, row):                                             # a flat cap: dark, cloth, light
        ell(L, x - 1, y - 3.4, 7.8, 3.6, row[1]); ell(L, x - 2.6, y - 4.6, 4.6, 1.7, row[2], 0.85)
        band(L, x - 8.8, y - 3.2, x + 6.8, y, row[1], 1, 1.0); band(L, x - 8.8, y - 1.2, x + 6.8, y, row[0], 1, 0.6)
        poly(L, [(x + 3.5, y - 2.6), (x + 11.5, y - 1.6), (x + 11.5, y), (x + 3, y)], row[0]); L.dot(x - 1, y - 6.6, 0.9, row[0])

    def lady(L, x, y, row, trim):
        ell(L, x, y - 3.4, 5.6, 3.6, row[2]); ell(L, x - 1.5, y - 4.4, 3.0, 1.8, row[3], 0.7)
        band(L, x - 8.5, y - 1.8, x + 8.5, y, row[1], 1, 0.9); band(L, x - 5.8, y - 3.2, x + 5.8, y - 1.8, trim[2])
        L.stroke(x + 4, y - 3, x + 8.5, y - 10.5, 1.6, trim[3]); L.stroke(x + 4.6, y - 3, x + 9.4, y - 9.6, 0.9, trim[1])              # a feather

    L = Layer(128, 28, 1321, wrap=(True, False))
    bowler(L, 12, 27.5, EB); trilby(L, 34, 27.5, BROWN, BROWN[0]); boater(L, 57, 27.5); cap(L, 79, 27.5, [GREY[0], GREY[1], GREY[3]])
    lady(L, 99, 27.5, MAROON, CLOTH); bowler(L, 116, 27.5, EB); trilby(L, 116, 17.5, [GREY[0], GREY[1], GREY[3], CLOTH[1]], GREY[2])                                # the last two are stacked
    K.save('lost-hats', L, 40, 'a row of lost hats on a shelf: bowlers, trilbies, a straw boater, a cap, a lady\'s hat', 'sideways')

    def parcel(L, x0, y1, w, h, row, string=True, tag=False):          # (x0, y1): its bottom left
        band(L, x0, y1 - h, x0 + w, y1, row[0], 1, 0.6); band(L, x0 + 0.8, y1 - h + 0.8, x0 + w - 0.8, y1 - 0.8, row[1], 1, 0.4)
        band(L, x0 + 0.8, y1 - h + 0.8, x0 + w - 2.2, y1 - 2.2, row[2], 1, 0.4); band(L, x0 + 0.8, y1 - h + 0.8, x0 + w - 2.2, y1 - h + 2, row[3], 0.9)
        if string:
            band(L, x0 + w * 0.42, y1 - h + 0.8, x0 + w * 0.42 + 1, y1 - 0.8, INK[2]); band(L, x0 + 0.8, y1 - h * 0.5, x0 + w - 0.8, y1 - h * 0.5 + 1, INK[2])
            L.dot(x0 + w * 0.42 + 0.5, y1 - h * 0.5 + 0.5, 1.3, INK[3])
        if tag:
            poly(L, [(x0 + w - 9, y1 - h + 4), (x0 + w - 3, y1 - h + 4), (x0 + w - 3, y1 - h + 9.5), (x0 + w - 9, y1 - h + 9.5)], INK[3]); band(L, x0 + w - 8, y1 - h + 6.2, x0 + w - 4.4, y1 - h + 7.1, REDS[2])

    L = Layer(128, 36, 1322, wrap=(True, False))
    parcel(L, 3, 36, 26, 16, EARTH, tag=True); parcel(L, 7, 20, 17, 9, PALE); parcel(L, 33, 36, 19, 22, PALE, tag=True)
    band(L, 55, 29, 88, 36, EARTH[0], 1, 3.4); band(L, 56, 30, 87, 35, EARTH[2], 1, 2.4); band(L, 56, 30, 87, 31.6, EARTH[3], 0.9, 1.0)          # a long roll
    for x in (62, 80):
        band(L, x, 29.4, x + 1, 35.6, INK[2])
    parcel(L, 60, 29, 20, 11, EARTH); parcel(L, 92, 36, 15, 13, PALE, string=False); parcel(L, 109, 36, 17, 19, EARTH, tag=True)
    band(L, 93, 14.5, 106, 23, RAIL[0], 1, 0.8); band(L, 94, 15.5, 105, 22, half(RAIL[1], RAIL[2]), 1, 0.5); band(L, 94, 15.5, 105, 16.8, RAIL[3]); band(L, 93, 17.8, 106, 18.8, RAIL[0], 0.8)      # a biscuit tin
    K.save('lost-parcels', L, 32, 'parcels in brown paper tied with string, a long roll and a tin, some with a tag: lost things that are not bags', 'sideways')

    def shoe(L, x, y, row, boot=0.0, heel=0.0, flip=False):            # (x, y): the back of its sole; it points right unless flipped
        s = -1 if flip else 1
        P = lambda dx, dy: (x + s * dx, y + dy)
        top = -6 - boot
        poly(L, [P(0, 0), P(0.4, top), P(5.2, top), P(6.4, -4.6), P(12.5, -3.6), P(16, -1.6), P(16, 0)], row[1])
        poly(L, [P(0.4, top), P(5.2, top), P(5.6, top + 1.4), P(0.6, top + 1.4)], row[3])
        L.stroke(*P(7.5, -3.9), *P(14.6, -1.9), 0.9, row[2])
        band(L, min(P(0, 0)[0], P(16, 0)[0]), y - 1.1, max(P(0, 0)[0], P(16, 0)[0]), y, row[0])
        if heel:
            band(L, min(P(0, 0)[0], P(3.4, 0)[0]), y - heel, max(P(0, 0)[0], P(3.4, 0)[0]), y, row[0])

    L = Layer(128, 22, 1323, wrap=(True, False))
    shoe(L, 3, 21.5, BROWN); shoe(L, 24, 21.5, EB, boot=9); shoe(L, 60, 21.5, REDS, heel=3.0, flip=True); shoe(L, 66, 21.5, GREEN, boot=12)
    shoe(L, 87, 21.5, BROWN, boot=3); shoe(L, 124, 21.5, NAVY, heel=2.0, flip=True)
    K.save('lost-shoes', L, 40, 'single shoes and boots in a row: nobody loses a pair', 'sideways')

    L = Layer(128, 36, 1324, wrap=(True, False))                       # toys
    T = [hexc(rgb(c)) for c in (BROWN[2], BROWN[3], BROWN[1])]                                   # a teddy bear, sitting
    ell(L, 14, 27, 7.5, 8, T[0]); ell(L, 14, 14.5, 6, 5.6, T[0]); L.dot(8.6, 10, 2.4, T[0]); L.dot(19.4, 10, 2.4, T[0]); L.dot(8.6, 10, 1.1, T[2]); L.dot(19.4, 10, 1.1, T[2])
    ell(L, 14, 16.4, 3.2, 2.4, T[1]); L.dot(11.6, 13.2, 0.8, DARK); L.dot(16.4, 13.2, 0.8, DARK); L.dot(14, 15.6, 0.9, DARK)
    ell(L, 6.5, 24, 2.6, 4.4, T[0]); ell(L, 21.5, 24, 2.6, 4.4, T[0]); ell(L, 8.5, 33, 4, 2.8, T[0]); ell(L, 19.5, 33, 4, 2.8, T[0]); L.dot(8.5, 33.2, 1.5, T[1]); L.dot(19.5, 33.2, 1.5, T[1])
    ell(L, 12.5, 26, 3.4, 4.2, T[1], 0.55)
    band(L, 31, 24, 55, 31, RED[1], 1, 1.0); band(L, 32, 25, 54, 28, RED[2], 1, 0.6); band(L, 44, 16, 55, 25, RED[1], 1, 1.0); band(L, 45, 17, 54, 24, RED[2], 1, 0.6)     # a tin engine
    band(L, 47, 18.6, 52, 22.6, GLASS[1]); band(L, 34.5, 18, 38, 24.5, EB[0], 1, 0.6); band(L, 33.5, 17, 39, 19, EB[1], 1, 0.6); L.dot(41, 23, 1.6, BRASS[2])
    for x in (36, 43.5, 51):
        L.dot(x, 32.6, 3.3, EB[0]); L.dot(x, 32.6, 1.5, BRASS[2])
    band(L, 31, 29.6, 55, 30.6, EB[1])
    L.dot(68, 29.5, 6.4, WHITE[1]); L.dot(67, 28.5, 5.2, WHITE[3])                                 # a ball with a stripe
    iy, ix, X, Y = L.win(61, 23, 75, 36)
    L.paint_win(iy, ix, (np.hypot(X - 68, Y - 29.5) < 6.2) & (np.abs(Y - 29.5 - (X - 68) * 0.25) < 1.7), rgb(NAVY[3]))
    poly(L, [(84, 33), (103, 33), (100, 36), (87, 36)], WOOD[1]); band(L, 84, 33, 103, 34, WOOD[3]); band(L, 92.6, 12, 93.8, 33, WOOD[2])      # a toy boat
    poly(L, [(94.6, 13), (94.6, 31), (104.5, 31)], WHITE[3]); poly(L, [(91.6, 17), (91.6, 31), (85, 31)], WHITE[2]); poly(L, [(93.2, 10), (97, 11.2), (93.2, 12.4)], RED[2])
    D_ = [hexc(rgb(c)) for c in (NAVY[2], NAVY[3], CLOTH[2])]                                      # a rag doll
    poly(L, [(116, 21), (121, 21), (124.5, 34), (112.5, 34)], D_[0]); poly(L, [(116, 21), (118.2, 21), (116.4, 34), (112.5, 34)], D_[1])
    L.dot(118.5, 16.5, 4.2, PAL['Skin and hair'][3]); arc(L, 118.5, 16.5, 4.3, np.pi * 0.95, np.pi * 2.05, 2.0, REDS[2]); L.dot(117, 16.4, 0.7, DARK); L.dot(120, 16.4, 0.7, DARK)
    L.stroke(115.6, 23, 112, 28.5, 1.8, D_[2]); L.stroke(121.4, 23, 125, 28.5, 1.8, D_[2]); band(L, 114.5, 34, 117, 36, DARK); band(L, 120, 34, 122.5, 36, DARK)
    K.save('lost-toys', L, 48, 'lost toys on a shelf: a teddy bear, a tin engine, a ball, a toy boat and a rag doll', 'sideways')

    L = Layer(128, 20, 1325, wrap=(True, False))                       # small things
    for x, flip in ((1.0, False), (11.0, True)):                                                 # a pair of leather gloves, lying flat
        band(L, x, 11, x + 8.6, 20, BROWN[1], 1, 1.2); band(L, x + 0.8, 11.8, x + 7.8, 19.2, BROWN[2], 1, 0.8); band(L, x, 17.6, x + 8.6, 18.6, BROWN[0])
        for k in range(4):
            band(L, x + 0.1 + k * 2.2, 5.5 - [0.0, 1.2, 0.8, -0.8][k if not flip else 3 - k], x + 1.8 + k * 2.2, 12, BROWN[2], 1, 0.8)
        tx = x + 8.6 if not flip else x
        L.stroke(tx, 13, tx + (2.2 if not flip else -2.2), 9.6, 1.8, BROWN[2])
    band(L, 24, 15.5, 44, 20, NAVY[0], 1, 0.5); band(L, 25, 16.3, 43, 19.2, NAVY[2], 1, 0.3); band(L, 25, 18.4, 43, 19.2, INK[3])               # three books lying
    band(L, 25, 11, 42, 15.5, MAROON[0], 1, 0.5); band(L, 26, 11.8, 41, 14.7, MAROON[2], 1, 0.3); band(L, 26, 13.9, 41, 14.7, INK[3])
    band(L, 26.5, 7.5, 40, 11, GREEN[0], 1, 0.5); band(L, 27.5, 8.3, 39, 10.2, GREEN[2], 1, 0.3)
    ring(L, 53, 16, 2.6, 0.9, BRASS[2]); ring(L, 60, 16, 2.6, 0.9, BRASS[2]); band(L, 55.4, 15.4, 57.6, 16.3, BRASS[2]); L.stroke(50.5, 15.4, 48.5, 13.5, 0.8, BRASS[1]); L.stroke(62.5, 15.4, 64.5, 13.5, 0.8, BRASS[1])      # spectacles
    band(L, 70, 6, 77, 20, RAIL[0], 1, 1.0); band(L, 70.9, 6.9, 76.1, 19.1, GREY[2], 1, 0.6); band(L, 70.9, 6.9, 72.4, 19.1, half(GREY[2], GREY[3])); band(L, 70.4, 3, 76.6, 7, RAIL[2], 1, 1.0); band(L, 70.4, 3, 76.6, 4.2, RAIL[3], 1, 0.6)     # a flask
    band(L, 84, 11, 98, 20, EB[0], 1, 0.8); band(L, 85, 12, 97, 19, EB[1], 1, 0.5); L.dot(91, 15.5, 2.8, BRASS[1]); L.dot(91, 15.5, 1.6, GLASS[1]); L.dot(90.5, 15, 0.6, GLASS[3]); band(L, 86, 9.4, 90, 11.4, EB[1], 1, 0.5)     # a box camera
    L.dot(107, 15.5, 4.0, BRASS[1]); L.dot(107, 15.5, 3.0, WHITE[3]); L.stroke(107, 15.5, 107, 13.4, 0.8, DARK); L.stroke(107, 15.5, 108.6, 16.2, 0.8, DARK); L.dot(107, 10.6, 1.1, BRASS[2])      # a watch and its chain
    for k in range(6):
        L.dot(111.5 + k * 1.9, 18.6 - 0.9 * np.sin(k * 1.1), 0.8, BRASS[2])
    L.dot(123.5, 18.4, 1.5, WOOD[1])                                                               # a pipe
    K.save('lost-small-things', L, 48, 'small lost things in a row: gloves, books, spectacles, a flask, a camera, a watch', 'sideways')

    L = Layer(64, 62, 1326, wrap=(True, False))                        # sports things, leaning in a bay
    ell(L, 10, 12, 6.6, 9.4, WOOD[2]); ell(L, 10, 12, 5.2, 8.0, CLOTH[2])                                               # a tennis racket
    iy, ix, X, Y = L.win(3, 2, 17, 22)
    L.paint_win(iy, ix, (np.hypot((X - 10) / 5.2, (Y - 12) / 8.0) < 1) & ((X.astype(int) % 2 == 0) | (Y.astype(int) % 2 == 0)), rgb(CLOTH[1]))
    band(L, 8.8, 20.5, 11.2, 50, WOOD[2], 1, 0.6); band(L, 8.8, 20.5, 9.6, 50, WOOD[3]); band(L, 8.4, 50, 11.6, 61.5, BROWN[1], 1, 0.6); band(L, 8.4, 53, 11.6, 54, BROWN[0]); band(L, 8.4, 57, 11.6, 58, BROWN[0])
    band(L, 20, 6, 22.6, 24, BROWN[1], 1, 0.8); band(L, 19, 23, 26, 61.5, FB[1], 1, 1.2); band(L, 19.8, 24, 22, 60.5, FB[3], 1, 0.8); band(L, 24.4, 24, 26, 61.5, FB[0], 0.8, 0.8)      # a cricket bat
    L.stroke(34, 2, 31.5, 61.5, 1.5, WOOD[1]); L.stroke(33.6, 2, 31.1, 40, 0.7, WOOD[3])                               # a fishing rod and its reel
    for y in (8, 20, 32):
        L.dot(34 - (y - 2) * 0.042 + 0.9, y, 0.9, BRASS[2])
    L.dot(34.2, 50, 2.6, RAIL[1]); L.dot(33.8, 49.6, 1.2, RAIL[3]); band(L, 30.6, 52, 33, 61.5, BROWN[0], 1, 0.6)
    L.stroke(43, 3, 44.5, 52, 2.0, WOOD[2]); L.stroke(42.5, 3, 44, 52, 0.8, WOOD[3]); arc(L, 49.5, 52, 5, np.pi, np.pi / 2, 2.2, WOOD[2]); L.stroke(49.5, 57, 54, 57, 2.2, WOOD[2])        # a hockey stick
    band(L, 42.2, 3, 44.4, 14, GREY[0], 1, 0.6)
    ring(L, 56, 9, 6.0, 1.2, BRASS[1])                                                                                  # a butterfly net
    iy, ix, X, Y = L.win(49, 8, 63, 26)
    net = (np.abs(X - 56) < 6.2 - (Y - 9) * 0.32) & (Y > 9) & (Y < 25) & ((X.astype(int) + Y.astype(int)) % 2 == 0)
    L.paint_win(iy, ix, net, rgb(WHITE[2]))
    L.stroke(56, 15, 57.5, 61.5, 1.5, FB[1]); L.stroke(55.6, 15, 57.1, 61.5, 0.7, FB[3])
    K.save('lost-sports', L, 40, 'lost sports things leaning in a bay: a tennis racket, a cricket bat, a fishing rod, a hockey stick and a butterfly net', 'sideways')

    def coat(L, x, y, w, ln, row, collar=None, belt=False):            # (x, y): the hook it hangs from; w its width at the shoulders
        h = w / 2
        poly(L, [(x - 3, y + 3), (x + 3, y + 3), (x + h, y + 7.5), (x + h + 2.6, y + ln * 0.62), (x + h, y + ln * 0.62), (x + h - 0.4, y + ln), (x - h + 0.4, y + ln), (x - h, y + ln * 0.62),
                 (x - h - 2.6, y + ln * 0.62), (x - h, y + 7.5)], row[1])
        poly(L, [(x - 2.6, y + 4), (x - 0.6, y + 4), (x - 0.6, y + ln - 1), (x - h + 1.6, y + ln - 1), (x - h + 1.2, y + 9)], row[2])                      # the lit half
        L.stroke(x, y + 5, x, y + ln - 1, 0.9, row[0]); L.stroke(x + h - 1.4, y + 10, x + h - 0.6, y + ln * 0.6, 0.9, row[0]); L.stroke(x - h + 1.4, y + 10, x - h + 0.6, y + ln * 0.6, 0.9, row[0])
        for k in range(3):
            L.dot(x + 1.8, y + ln * (0.3 + 0.16 * k), 0.8, row[3])
        c = collar or row
        poly(L, [(x - 3.6, y + 2.6), (x, y + 6.5), (x - 1, y + 12), (x - 5.6, y + 7)], c[3] if collar else c[2]); poly(L, [(x + 3.6, y + 2.6), (x, y + 6.5), (x + 1, y + 12), (x + 5.6, y + 7)], c[2] if collar else c[1])
        if belt:
            band(L, x - h + 0.6, y + ln * 0.5, x + h - 0.6, y + ln * 0.5 + 2, row[0]); band(L, x - 1.6, y + ln * 0.5 - 0.5, x + 1.6, y + ln * 0.5 + 2.5, BRASS[2])
        arc(L, x, y - 0.5, 2.2, np.pi * 0.9, np.pi * 2.3, 0.9, RAIL[1])                                                                                   # the hook of its hanger

    L = Layer(128, 90, 1327, wrap=(True, False))
    band(L, -2, 2, 130, 4.6, RAIL[1]); band(L, -2, 2, 130, 3, RAIL[3])                                                 # the rail
    for x in (4, 68):
        band(L, x, 0, x + 3, 6, RAIL[0], 1, 0.6)
    coat(L, 18, 4, 26, 74, BROWN, belt=False); coat(L, 50, 4, 24, 80, [hexc(rgb(c)) for c in (GREY[1], half(GREY[1], GREY[3]), GREY[3], CLOTH[1])], belt=True)
    coat(L, 84, 4, 25, 66, MAROON, collar=BROWN); coat(L, 112, 4, 22, 50, NAVY, collar=None)
    for k in range(9):                                                                                                 # a striped scarf on a hook
        band(L, 64.5, 6 + k * 6, 69.5, 12 + k * 6, [NAVY[2], CLOTH[2]][k % 2])
    band(L, 64.5, 6, 65.6, 60, NAVY[1], 0.5)
    for x in (65, 66.6, 68.2):
        band(L, x, 60, x + 0.9, 63.5, CLOTH[2])
    K.save('lost-coats', L, 40, 'lost coats and a scarf hanging from a rail: it hangs off the wall, with its shadow on the wall behind', 'sideways')

    # ================================================================ the counter and the hatch
    L = sprite(56, 26, 1330)                                           # the flap of the counter, seen from above and in front like the counter top
    band(L, 0, 0, 56, 26, WOOD[0]); band(L, 1.2, 1.2, 54.8, 24.8, WOOD[2]); band(L, 1.2, 1.2, 54.8, 2.4, WOOD[3])
    L.paint((L.X > 1.2) & (L.X < 54.8) & (L.Y > 2.4) & (L.Y < 24.8) & (tnoise_wide(L, 30, 3, 5) > 0.6), rgb(WOOD[3]))
    for i in range(12):
        x, y = L.rng.uniform(4, 40), L.rng.uniform(5, 22)
        L.stroke(x, y, x + L.rng.uniform(5, 12), y, 0.8, WOOD[1], 0.5)
    for x in (8, 41):                                                  # two brass hinges at the back
        band(L, x, 0, x + 7, 4.4, BRASS[0], 1, 0.6); band(L, x + 0.8, 0.6, x + 6.2, 3.6, BRASS[2], 1, 0.4); L.dot(x + 2, 2.2, 0.6, BRASS[0]); L.dot(x + 5, 2.2, 0.6, BRASS[0])
    ring(L, 28, 20, 2.6, 1.0, BRASS[2]); L.dot(28, 17.4, 1.0, BRASS[0])                                                 # the ring to lift it by
    K.save('counter-flap', L, 10, 'the flap in the counter that lifts to let the attendant through: it lies on the counter top', 'no')

    L = Layer(64, 64, 1331)                                            # the shutter that is pulled down when the Lost & Found is closed
    v = L.Y % 8
    fill(L, rgb(GREEN[2])); L.paint(v < 1.2, rgb(GREEN[3])); L.paint((v > 5.4) & (v < 7.0), rgb(GREEN[1])); L.paint(v >= 7.0, rgb(GREEN[0]))
    tint(L, 1 + 0.03 * np.sin(np.floor(L.Y / 8) * 1.9))
    for i in range(7):                                                 # where the paint is rubbed off the laths
        x, j = L.rng.uniform(0, 64), L.rng.randint(0, 8)
        L.stroke(x, j * 8 + 3.2, x + L.rng.uniform(2, 6), j * 8 + 3.2, 1.0, WOOD[2], 0.9)
    K.save('shutter-slats', L, 8, 'the green shutter of laths that closes the hatch: the Lost & Found closes after the start of the round')

    L = Layer(64, 56, 1332, wrap=(True, False))                        # a brass grille over the hatch
    for x in np.arange(3, 64, 8):
        band(L, x, 2, x + 2.2, 56, BRASS[1]); band(L, x, 2, x + 1.0, 56, BRASS[3])
        ring(L, x + 5.1, 12.5, 2.4, 0.9, BRASS[2])
    for y in (4, 19, 49):
        band(L, -2, y, 66, y + 2.2, BRASS[1]); band(L, -2, y, 66, y + 1.0, BRASS[2])
    K.save('grille-brass', L, 6, 'a brass grille for over the hatch: bars with a row of rings at the top; one sees through it', 'sideways')

    L = sprite(50, 32, 1333)                                           # the ledger, open on the counter
    band(L, 0, 2, 50, 32, MAROON[0], 1, 1.0); band(L, 0.8, 2.8, 49.2, 31.2, MAROON[2], 1, 0.8)
    band(L, 2.4, 0.6, 24.6, 29.4, INK[2], 1, 0.6); band(L, 25.4, 0.6, 47.6, 29.4, INK[3], 1, 0.6)
    band(L, 24, 0.6, 26, 29.4, WHITE[0]); band(L, 2.4, 27.8, 47.6, 29.4, WHITE[0], 0.8)
    for xs in (4.4, 27.4):
        band(L, xs + 3, 2.4, xs + 3.8, 27, REDS[3], 0.8)                                                               # the red margin line
        for y in np.arange(4.5, 27, 3):
            band(L, xs, y + 1.4, xs + 18, y + 2.0, NAVY[3], 0.45)                                                       # ruled lines
            if L.rng.rand() < 0.75 and (xs < 20 or y < 15):
                L.stroke(xs + 4.6, y + 0.4, xs + 5 + L.rng.uniform(4, 12), y + 0.4, 0.9, INK[1], 0.7)                   # what is written in it
    L.stroke(30, 24, 45, 15, 1.4, DARK); L.stroke(44.5, 15.3, 47, 13.8, 1.0, BRASS[2])                                  # the pen
    band(L, 12, 29, 13.4, 32, RED[2])                                                                                   # the ribbon that marks the place
    K.save('ledger-open', L, 24, 'the ledger where every lost thing is written down, open on the counter with a pen on it', 'no')

    # ================================================================ signs and paper
    L = sprite(128, 28, 1334)                                          # the face of the sign over the door or the hatch
    plate(L, 0, 0, 128, 28, MAROON, 2.0, 1.2)
    for x0, y0, x1, y1 in ((4, 4, 124, 5.2), (4, 22.8, 124, 24), (4, 4, 5.2, 24), (122.8, 4, 124, 24)):
        band(L, x0, y0, x1, y1, WHITE[2])
    for x in (2.4, 125.6):
        L.dot(x, 14, 1.0, BRASS[2])
    K.save('sign-face-lost-found', L, 8, 'the face of the enamel sign of the Lost & Found, maroon with a cream line; the name is written on it with the game\'s letters', 'no')

    L = sprite(46, 38, 1335)                                           # a card hanging on a string
    L.stroke(23, 2, 6, 15, 0.9, INK[2]); L.stroke(23, 2, 40, 15, 0.9, INK[2]); L.dot(23, 2, 1.4, BRASS[2])
    band(L, 2, 14, 44, 37, WHITE[0], 1, 0.8); band(L, 2.8, 14.8, 43.2, 36.2, INK[3], 1, 0.5); band(L, 2.8, 33.8, 43.2, 36.2, WHITE[1], 0.7)
    for x0, y0, x1, y1 in ((5, 17, 41, 18), (5, 33, 41, 34), (5, 17, 6, 34), (40, 17, 41, 34)):
        band(L, x0, y0, x1, y1, RED[2])
    L.dot(6, 15.6, 0.8, DARK); L.dot(40, 15.6, 0.8, DARK)
    K.save('card-hanging', L, 8, 'a card on a string, for the hatch: the game writes CLOSED on it; it hangs off the shutter, with a shadow', 'no')

    L = sprite(36, 48, 1336)                                           # a printed notice
    band(L, 0, 1, 36, 48, WHITE[0], 1, 0.5); band(L, 0.8, 1.8, 35.2, 47.2, INK[2], 1, 0.3)
    band(L, 5, 6, 31, 9.4, INK[1]); band(L, 9, 11.5, 27, 12.6, INK[1], 0.8)
    for i, y in enumerate(np.arange(16.5, 39, 3)):
        band(L, 4.5, y, [31, 29, 31, 24, 31, 30, 27, 18][i], y + 1.0, INK[1], 0.6)
    ring(L, 26, 40, 4.2, 1.0, REDS[2], 0.9); band(L, 23.4, 39.5, 28.6, 40.5, REDS[2], 0.9)                              # the stamp of the station
    poly(L, [(30, 48), (36, 42), (36, 48)], WHITE[0]); poly(L, [(30.6, 47.4), (35.4, 42.6), (31.4, 43.4)], INK[3])      # a corner that curls
    L.dot(4, 4.2, 1.1, BRASS[2]); L.dot(32, 4.2, 1.1, BRASS[2])
    K.save('notice-printed', L, 10, 'a printed notice with the station\'s stamp, pinned to the wall: the rules for claiming', 'no')

    L = sprite(66, 42, 1337)                                           # the board of numbered tags
    plate(L, 0, 0, 66, 42, WOOD, 0.8, 1.0)
    gone = {2, 7, 9}
    for n_, (i, j) in enumerate((i, j) for j in range(2) for i in range(6)):
        x, y = 7 + i * 10.4, 7 + j * 18
        L.dot(x, y, 1.2, BRASS[1]); L.dot(x - 0.3, y - 0.3, 0.5, BRASS[3])
        if n_ in gone:
            continue
        c = REDS[3] if n_ in (4, 10) else INK[3]
        L.stroke(x, y, x, y + 3, 0.8, INK[2])
        poly(L, [(x - 1.6, y + 3), (x + 1.6, y + 3), (x + 3.2, y + 5), (x + 3.2, y + 13.5), (x - 3.2, y + 13.5), (x - 3.2, y + 5)], WHITE[0])
        poly(L, [(x - 1.2, y + 3.8), (x + 1.2, y + 3.8), (x + 2.4, y + 5.4), (x + 2.4, y + 12.7), (x - 2.4, y + 12.7), (x - 2.4, y + 5.4)], c)
        L.dot(x, y + 5.2, 0.6, DARK); band(L, x - 1.4, y + 8, x + 1.4, y + 8.9, INK[1], 0.7); band(L, x - 1.4, y + 10.2, x + 0.6, y + 11.1, INK[1], 0.7)
    K.save('tags-board', L, 24, 'the board of numbered tags: one half of a tag goes on the lost thing, the other hangs here; three hooks are empty, two tags are red', 'no')
    K.close()


if __name__ == '__main__':
    kit_lost_found(sys.argv[1])
