# The second batch of the desert kit: 70 more pieces, painted into the same folder as the first batch by kit_desert
# in kits_env.py. Same standard: four times finer and averaged, palette rows only, light from the top left, overlay
# pieces with pixels there or not there. Only surfaces: ground of several kinds, walls and roofs, flat things that lie
# on the ground or hang on a wall, and plants painted from the side (those stand). No models.
import numpy as np
from ground import Layer, Stones, shade, pits, rows, flowers, PAL, rgb, mix, S, ramp
from kits import fill, patches, specks, band, crack_line, gravel, stone_row, tnoise_wide
from kits_env import ripples, ragged, blob, thick, edges, corners, planks, tuft, cloth, voronoi

hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in c)
blend = lambda a, b, t: hexc(mix(rgb(a), rgb(b), t))
DARK = '#2E1C14'


def pick(mask_list, colors, shape):
    """colors[0] everywhere, then colors[i + 1] where mask_list[i] holds (later ones win)."""
    out = np.empty(shape + (3,))
    out[:] = rgb(colors[0])
    for m, c in zip(mask_list, colors[1:]):
        out[m] = rgb(c)
    return out


def sandy(L, rmp, k=0):
    n = tnoise_wide(L, 34, 10, 3 + k)
    return np.where((n > 0.62)[..., None], rgb(rmp[3]), np.where((n < 0.28)[..., None], rgb(rmp[1]), rgb(rmp[2])))


def hashed(a, b):
    h = np.sin(a * 12.9898 + b * 78.233) * 43758.5453
    return h - np.floor(h)


def plates(L, n, joint, seed):
    """Cuts the layer into n plates with joints of one even width: for every point how far it is inside its plate, and which plate."""
    r = np.random.RandomState(seed)
    px, py = r.uniform(0, L.w, n), r.uniform(0, L.h, n)
    d1 = np.full((L.H, L.W), 1e9); d2 = d1.copy(); i1 = np.zeros((L.H, L.W), int); i2 = i1.copy()
    for i in range(n):
        dx = np.abs(L.X - px[i]); dx = np.minimum(dx, L.w - dx)
        dy = np.abs(L.Y - py[i]); dy = np.minimum(dy, L.h - dy)
        d = np.hypot(dx, dy)
        near = d < d1
        second = ~near & (d < d2)
        d2 = np.where(near, d1, np.where(second, d, d2)); i2 = np.where(near, i1, np.where(second, i, i2))
        d1 = np.where(near, d, d1); i1 = np.where(near, i, i1)
    ex = np.abs(px[i1] - px[i2]); ex = np.minimum(ex, L.w - ex)
    ey = np.abs(py[i1] - py[i2]); ey = np.minimum(ey, L.h - ey)
    return joint / 2 - (d2 ** 2 - d1 ** 2) / (2 * np.maximum(np.hypot(ex, ey), 1e-6)), i1 + 1


def batch2(K, strata, sand_ground, sand_over):
    before = set(K.made)
    (SAND, ROCK, ADOBE, CACT, DRY, WHITE, LOG, RAIL, RED, NAVY, BRASS, SEA, GRASS, LEAF, EARTH, BASE, EDGE, PALE, ROOF, ORANGE, GREEN, BLACK, WETS, CREAM, GLASS,
     OASIS, OBED, PG) = (PAL[n] for n in (
        'Desert sand', 'Red rock', 'Adobe', 'Cactus', 'Dry grass', 'White paint', 'Sleeper', 'Rail', 'Signal red', 'Button navy', 'Brass', 'Sea', 'Grass', 'Leaves',
        'Earth', 'Stone base', 'Edge stone', 'Pale stone', 'Roof tile', 'Button orange', 'Button green', 'Engine black', 'Wet sand', 'Plaster cream', 'Glass',
        'Oasis water', 'Oasis bed', 'Plaster green'))
    shp = lambda L: (L.H, L.W)

    # ================================================================ A. the ground: several kinds, each for a place
    L = Layer(128, 128, 950)                                           # hard pale earth, baked and finely cracked
    fill(L, patches(L, [ADOBE[2], blend(ADOBE[2], ADOBE[3], 0.6), blend(ADOBE[2], ADOBE[1], 0.5)], 18, 1, [0.6, 0.86]))
    D, _ = plates(L, 26, 1.1, 950)
    there = L.noise(12, 3) > 0.3
    L.paint((np.roll(np.roll(D, 3, 0), 3, 1) > 0) & there, rgb(ADOBE[3]))
    L.paint((D > 0) & there, rgb(WETS[0]))
    specks(L, 320, [ADOBE[0], ADOBE[3], SAND[1]], 0.4, 0.8, 0.6)
    K.save('hardpan', L, 10, 'hard baked earth with fine cracks: a village square, a yard')

    L = Layer(128, 128, 951)                                           # a salt flat: a crust in plates with raised ridges
    fill(L, patches(L, [WHITE[2], WHITE[1], PALE[3]], 14, 1, [0.55, 0.8]))
    D, _ = plates(L, 30, 2.4, 951)
    ridge = (D + (L.noise(5, 2) - 0.5) * 1.2) > 0
    L.paint(np.roll(np.roll(ridge, 3, 0), 3, 1), rgb(PALE[0]))
    L.paint(ridge, rgb(WHITE[3]))
    specks(L, 200, [WHITE[3], PALE[1]], 0.4, 0.8, 0.7)
    K.save('salt-flat', L, 10, 'a salt flat: a white crust in plates, with raised ridges between them')

    L = Layer(128, 128, 952)                                           # a dry river bed: pebbles in bands, sand between
    fill(L, sandy(L, SAND, 5))
    gravel(L, [WETS[0], BASE[2], PALE[1], PALE[2]], 0.9, 3.0, 8.0, see_through=True, dens=np.clip(tnoise_wide(L, 44, 10, 7) * 2.0 - 0.45, 0, 1))
    specks(L, 300, [SAND[0], SAND[3], BASE[2]], 0.4, 0.8, 0.6)
    K.save('dry-wash', L, 14, 'a dry river bed: bands of rounded pebbles with sand between')

    L = Layer(128, 128, 953)                                           # scrub: sand with stubble and small stones
    fill(L, sandy(L, SAND, 6))
    st = Stones(L)
    for i in range(46):
        s_ = L.rng.uniform(2.2, 4.5)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s_, s_ * 0.75, s_ * 0.35, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [ROCK[2], ROCK[3], ADOBE[1]], None, rim=1.1, light=0.1, dark=0.18, wob=0.4, blotch=0.3)
    grow = tnoise_wide(L, 30, 14, 9)
    for i in range(420):                                               # stubble: small dry clumps, thicker in places
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        if L.rng.rand() > grow[int(y * S) % L.H, int(x * S) % L.W] * 1.5 - 0.25:
            continue
        L.dot(x + 0.4, y + 0.5, 1.0, SAND[0], 0.8)
        for dx in (-1.1, 0.2, 1.3):
            L.stroke(x, y, x + dx, y - L.rng.uniform(1.4, 2.6), 0.8, [DRY[1], DRY[2], DRY[3]][L.rng.randint(3)])
    K.save('scrub-ground', L, 14, 'sand with dry stubble and small stones: the open country away from the dunes')

    RS = [ROCK[2], ROCK[3], blend(ROCK[3], SAND[2], 0.5), blend(ROCK[3], SAND[3], 0.7)]       # red sand, under the red rock

    def red_over(L, m):
        thick(L, m, sandy(L, RS), RS[3], RS[0], 2)
        specks(L, int(L.w * L.h / 26), [RS[1], RS[3]], 0.4, 0.8, 0.7, where=m)

    L = Layer(128, 128, 954)
    fill(L, sandy(L, RS))
    ripples(L, 32, RS[3], RS[1], 5, strength=0.35, cut=0.8)
    specks(L, 500, [RS[1], RS[3], RS[0]], 0.4, 0.8, 0.7)
    K.save('red-sand', L, 8, 'red sand: the ground under the red cliffs')
    edges(K, 'red-sand', red_over, 955, 'the red sand', 'the pale sand or the rock beside it')
    corners(K, 'red-sand', red_over, 1955, 'the red sand', 'the pale sand or the rock beside it')

    L = Layer(128, 128, 960)                                           # a path many feet and hooves have trodden
    fill(L, sandy(L, [EARTH[2], ADOBE[0], ADOBE[1], ADOBE[2]], 4))
    for i in range(70):
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(1.8, 3.2)
        L.dot(x + 0.8, y + 0.8, r_, ADOBE[3], 0.6); L.dot(x, y, r_, EARTH[2], 0.8); L.dot(x + 0.3, y + 0.4, r_ * 0.5, EARTH[1], 0.6)
    specks(L, 420, [EARTH[1], ADOBE[3], ADOBE[0]], 0.4, 0.9, 0.6)
    K.save('trodden-path', L, 10, 'a trodden earth path, darker than the sand: the way between the houses, to the water')

    def flags(seed, drifted):                                          # a path of big sandstone flags
        L = Layer(64, 64, seed)
        D, ident = plates(L, 10, 1.8, 961)
        shade(L, D, ident, 11, [EDGE[1], EDGE[2], EDGE[2], EDGE[3], PALE[1]], WETS[0], rim=2.0, light=0.09, dark=0.15, tone=0.04, wob=1.2, blotch=0.7)
        pits(L, D, 10, EDGE[0], EDGE[3])
        for i in range(2):
            crack_line(L, L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(8, 16), WETS[0], EDGE[3], down=i == 0)
        if drifted:
            m = (L.noise(14, 4) * 0.6 + L.noise(5, 5) * 0.4) > 0.55
            thick(L, m, sandy(L, SAND), SAND[3], SAND[0], 2)
            specks(L, 80, [SAND[1], SAND[3]], 0.4, 0.8, 0.7, where=m)
        return L

    K.save('flagstones-sandstone', flags(961, False), 12, 'a path of big sandstone flags: the way to a door, a ruin, the platform of a halt')
    K.save('flagstones-sandy', flags(962, True), 14, 'the same flags with sand blown over them')

    L = Layer(64, 64, 963)
    st = Stones(L)
    for gy in range(9):
        for gx in range(8):
            w_ = L.rng.uniform(6.2, 7.6)
            st.box(gx * 8 + (4 if gy % 2 else 0) + L.rng.uniform(-0.8, 0.8), gy * 64 / 9 + 3.5 + L.rng.uniform(-0.6, 0.6), w_, L.rng.uniform(5.6, 6.6), 2.8, L.rng.uniform(-0.4, 0.4))
    shade(L, st.D, st.ID, st.n, [BASE[2], PALE[1], PALE[2], BASE[3], EDGE[2]], WETS[0], rim=2.0, light=0.12, dark=0.2, tone=0.05, wob=0.8, blotch=0.4)
    K.save('cobbles-river', L, 12, 'round river cobbles set in earth: a yard, the floor round a well')

    L = Layer(64, 64, 964)                                             # an old mosaic floor, with pieces missing
    tx, ty = np.floor(L.X / 2) * 2 + 1, np.floor(L.Y / 2) * 2 + 1
    u, v = tx % 32 - 16, ty % 32 - 16
    d = np.abs(u) + np.abs(v)
    colr = pick([d < 14, d < 10, d < 7, d < 3, (np.abs(u) > 13) | (np.abs(v) > 13)], [WHITE[2], SEA[1], WHITE[2], ROCK[2], BRASS[2], ROCK[1]], shp(L))
    colr = np.clip(colr * (0.93 + 0.14 * hashed(tx, ty))[..., None], 0, 1)
    colr[(L.X % 2 < 0.3) | (L.Y % 2 < 0.3)] = rgb(WETS[1])
    fill(L, colr)
    thick(L, (L.noise(9, 4) * 0.6 + L.noise(4, 5) * 0.4) > 0.64, patches(L, [ADOBE[1], ADOBE[2], ADOBE[0]], 6, 7, [0.5, 0.8]), WETS[0], ADOBE[3], 2)
    K.save('mosaic-worn', L, 16, 'the worn mosaic floor of a ruin, with pieces missing')

    L = Layer(64, 64, 965)                                             # the flat mud roof of a house, seen from above
    fill(L, patches(L, [ADOBE[1], blend(ADOBE[1], ADOBE[2], 0.6), blend(ADOBE[1], ADOBE[0], 0.6)], 12, 1, [0.55, 0.85]))
    for i in range(3):
        crack_line(L, L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(10, 24), WETS[0], ADOBE[3], down=i % 2 == 0)
    for i in range(90):
        x, y, a = L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(0, 3.14)
        L.stroke(x, y, x + np.cos(a) * 2.6, y + np.sin(a) * 2.6, 0.6, [DRY[2], WETS[0]][i % 2], 0.6)
    K.save('adobe-roof', L, 10, 'the flat mud roof of a house, seen from above')

    L = Layer(64, 64, 966)                                             # a watered field: furrows with sprouts
    f = (L.Y + (L.noise(20, 1) - 0.5) * 1.5) % 8
    fill(L, pick([f < 5, f < 2.5, f < 0.9], [EARTH[0], EARTH[1], EARTH[2], EARTH[3]], shp(L)))
    specks(L, 120, [EARTH[0], EARTH[3]], 0.4, 0.8, 0.6)
    for r_ in range(8):
        for x in np.arange(2, 64, 5.3):
            xx, yy = x + L.rng.uniform(-0.8, 0.8), r_ * 8 + 2.6
            L.stroke(xx, yy, xx - 1.6, yy - 2.4, 1.0, LEAF[2]); L.stroke(xx, yy, xx + 1.6, yy - 2.6, 1.0, LEAF[3])
    K.save('field-furrows', L, 12, 'a watered field: furrows running left to right, with sprouts')

    MUD = [LOG[2], EARTH[0], EARTH[1], EARTH[2]]                       # damp mud, where the water has been

    def mud_ground(L, k=0):
        return sandy(L, [MUD[0], blend(MUD[1], MUD[0], 0.4), MUD[1], blend(MUD[1], MUD[2], 0.5)], k)

    def mud_over(L, m):
        thick(L, m, mud_ground(L), MUD[3], MUD[0], 2)

    L = Layer(128, 128, 967)
    fill(L, mud_ground(L))
    for i in range(40):                                                # dents of hooves
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(1.6, 2.8)
        L.dot(x + 0.8, y + 0.8, r_, MUD[3], 0.6); L.dot(x, y, r_, MUD[0], 0.85)
    for i in range(6):                                                 # puddles left in it
        x, y, w_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(7, 13)
        iy, ix, X, Y = L.win(x - w_, y - w_, x + w_, y + w_)
        d = (np.hypot((X - x) / w_, (Y - y) / (w_ * 0.55)) - 1) * w_ * 0.55
        L.paint_win(iy, ix, np.clip(0.5 - (d - 0.9) * S, 0, 1), rgb(MUD[0]))
        L.paint_win(iy, ix, np.clip(0.5 - d * S, 0, 1), rgb(OASIS[1]))
        L.paint_win(iy, ix, np.clip(0.5 - (d + 1.6) * S, 0, 1) * (X + Y > x + y - 1), rgb(OASIS[2]))
        L.stroke(x - w_ * 0.3, y - w_ * 0.12, x + w_ * 0.1, y - w_ * 0.12, 0.8, OASIS[3])
    K.save('mud-damp', L, 12, 'dark damp mud with puddles: the shore of the oasis')
    edges(K, 'mud-damp', mud_over, 968, 'the damp mud', 'the sand or the grass beside it')
    corners(K, 'mud-damp', mud_over, 1968, 'the damp mud', 'the sand or the grass beside it')

    for name, across in (('dune-crest-across', True), ('dune-crest-along', False)):      # the crest of a dune: lit side, sharp edge, shaded side
        L = Layer(128 if across else 30, 30 if across else 128, 969 + across, wrap=(across, not across))
        v = (L.Y if across else L.X) + (L.noise(40, 1) - 0.5) * 5
        m = (v > 3 + (L.noise(6, 3) - 0.5) * 3) & (v < 21 + (L.noise(7, 2) - 0.5) * 10)
        L.paint(m, pick([v > 6.5, v > 14], [SAND[3], SAND[0], SAND[1]], shp(L)))
        K.save(name, L, 6, 'the crest of a dune, laid on the sand: a lit strip, a sharp edge, the shaded side fading out', 'sideways' if across else 'up and down')

    # ================================================================ B. the oasis: water in layers, like the sea of the beach
    L = Layer(128, 128, 971)                                           # 1. the bottom, seen through green water
    n = tnoise_wide(L, 26, 10, 3)
    fill(L, pick([n < 0.28, n > 0.62], [OBED[2], OBED[1], OBED[3]], shp(L)))
    ripples(L, 12, OBED[3], OBED[1], 6, strength=0.5, cut=0.6)
    for i in range(14):
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(1.6, 3.4)
        L.dot(x + 0.8, y + 0.9, r_, OBED[0], 0.9); L.dot(x, y, r_, [OASIS[1], OASIS[0], LEAF[0]][i % 3]); L.dot(x - 0.5, y - 0.5, r_ * 0.45, OBED[1], 0.8)
    L.paint((L.noise(9, 6) * 0.6 + L.noise(4, 7) * 0.4) > 0.72, mix(rgb(OBED[0]), rgb(LEAF[0]), 0.4))
    specks(L, 220, [OBED[0], OBED[3]], 0.4, 0.8, 0.7)
    K.save('oasis-bed', L, 10, 'oasis layer 1, the lowest: the bottom seen through green water')

    def owater(L, k=0):
        n = tnoise_wide(L, 34, 9, 3 + k)
        return pick([n < 0.3, n > 0.62], [OASIS[1], OASIS[0], OASIS[2]], shp(L))

    def osheet(L, m, solid=None):
        """The sheet of deeper water where m holds: its top left rim lit, its bottom right rim shaded. The rims follow
        `solid`, the sheet without the gaps at its inner side, so that no rim is drawn where a piece joins the next."""
        solid = m if solid is None else solid
        d = 3
        pad = np.pad(solid, ((d, d), (0, 0)), mode='wrap' if L.wrap[1] else 'edge')
        pad = np.pad(pad, ((0, 0), (d, d)), mode='wrap' if L.wrap[0] else 'edge')
        H, W = solid.shape
        colr = owater(L)
        colr[solid & ~pad[0:H, 0:W]] = rgb(OASIS[3])
        colr[solid & ~pad[2 * d:2 * d + H, 2 * d:2 * d + W]] = rgb(OASIS[0])
        L.paint(m, colr)

    L = Layer(128, 128, 972)
    fill(L, owater(L))
    K.save('oasis-mid', L, 8, 'oasis layer 2: the deeper green water, over the bed from a metre or two out')
    for i, side in enumerate(('top', 'bottom', 'left', 'right')):      # its four ragged edges
        flat = side in ('top', 'bottom')
        L = Layer(128 if flat else 32, 32 if flat else 128, 973 + i, wrap=(flat, not flat))
        osheet(L, ragged(L, side, inner=19, far=32, k=1 + i), ragged(L, side, inner=19, far=96, k=1 + i))
        K.save(f'oasis-mid-edge-{side}', L, 10, f'the ragged {side} edge of that sheet of water, laid over the bed, so the bed shows through its gaps', 'sideways' if flat else 'up and down')
    for i, which in enumerate(('tl', 'tr', 'bl', 'br')):              # and its four round corners
        L = Layer(32, 32, 1973 + i, wrap=(False, False))
        u = 32 - np.hypot(L.X - (L.w if which[1] == 'l' else 0), L.Y - (L.h if which[0] == 't' else 0))
        wob = (L.noise(4, 5 + i) - 0.5) * 0.8 + (L.noise(9, 6 + i) - 0.5) * 0.5
        osheet(L, (ramp(u, 3, 19) * (1 - 0.8 * ramp(u, 26, 32)) * 1.05 + wob) > 0.5, (ramp(u, 3, 19) * 1.05 + wob) > 0.5)
        long = {'tl': 'top left', 'tr': 'top right', 'bl': 'bottom left', 'br': 'bottom right'}[which]
        K.save(f'oasis-mid-corner-{which}', L, 10, f'the ragged {long} corner of that sheet of water, where two of its edges meet', 'no')
    for i in range(2):
        L = Layer(34 + 18 * i, 22 + 8 * i, 977 + i, wrap=(False, False))
        osheet(L, blob(L, 3))
        K.save(f'oasis-mid-pool-{"ab"[i]}', L, 8, 'a loose pool of that sheet, to lay ahead of its edge', 'no')
    L = Layer(128, 128, 979)
    for i in range(26):
        x, y, ln = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(2, 6)
        L.stroke(x, y, x + ln, y, 1.0, WHITE[3])
        if i % 3 == 0:
            L.stroke(x + 1.5, y + 1.6, x + ln - 0.5, y + 1.6, 0.8, OASIS[3])
    K.save('oasis-glints', L, 4, 'oasis layer 3, the top: glints on the surface; it may drift')

    for name, upright in (('water-channel-across', False), ('water-channel-along', True)):      # a stone-lined channel that brings the water
        L = Layer(18 if upright else 64, 64 if upright else 18, 980 + upright, wrap=(not upright, upright))
        v = L.X if upright else L.Y
        L.paint((v > 4) & (v < 14), pick([L.noise(8, 1) > 0.6, v < 6.6], [OASIS[1], OASIS[2], OASIS[0]], shp(L)))
        for i in range(5):
            p, q, ln = L.rng.uniform(0, 64), L.rng.uniform(8, 12), L.rng.uniform(3, 6)
            L.stroke(*((q, p, q, p + ln) if upright else (p, q, p + ln, q)), 0.9, OASIS[3])
        st = Stones(L)
        for c in (2.4, 15.6):
            p = L.rng.uniform(-6, 0)
            while p < 64:
                bw = L.rng.uniform(7, 12)
                st.box(*((c, p + bw / 2, 4.6, bw - 1.0) if upright else (p + bw / 2, c, bw - 1.0, 4.6)), 1.4)
                p += bw
        shade(L, st.D, st.ID, st.n, [EDGE[1], EDGE[2], EDGE[3]], None, rim=1.4, light=0.1, dark=0.18, wob=0.5, blotch=0.4)
        K.save(name, L, 10, 'a narrow stone-lined water channel' + (', running up and down' if upright else ''), 'up and down' if upright else 'sideways')

    K.save('edging-sandstone-across', stone_row(EDGE, 64, 10, False, 8, 14, 982), 8, 'a row of sandstone kerb stones: round a bed, a well, the water; it lies raised, with a shadow', 'sideways')
    K.save('edging-sandstone-along', stone_row(EDGE, 64, 10, True, 8, 14, 983), 8, 'the same row running up and down', 'up and down')

    # ================================================================ C. walls, roofs and other built surfaces
    def blocks(seed, worn_):
        L = Layer(64, 64, seed)
        st = Stones(L)
        rows(L, st, [16] * 4, 20, 32, 2.2 if worn_ else 1.2, 2.6 if worn_ else 1.0)
        shade(L, st.D, st.ID, st.n, [EDGE[1], EDGE[2], EDGE[2], EDGE[3]], DRY[0] if worn_ else WETS[0], rim=2.4 if worn_ else 1.6, light=0.09, dark=0.16,
              tone=0.04, wob=1.6 if worn_ else 0.5, blotch=0.7)
        pits(L, st.D, 18 if worn_ else 8, EDGE[0], EDGE[3])
        if worn_:                                                      # hollows the wind has eaten out
            thick(L, (L.noise(8, 4) * 0.6 + L.noise(3.5, 5) * 0.4) > 0.68, rgb(EDGE[0]), WETS[0], EDGE[3], 3)
            for i in range(3):
                crack_line(L, L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(10, 22), WETS[0], EDGE[3])
        else:                                                          # the marks of the chisel
            for i in range(46):
                x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 64)
                L.stroke(x, y, x + 1.8, y - 1.8, 0.6, EDGE[3], 0.4)
        return L

    K.save('sandstone-blocks', blocks(984, False), 12, 'a wall of cut sandstone blocks: a halt, a well house, a temple')
    K.save('sandstone-blocks-worn', blocks(985, True), 14, 'the same wall after a thousand years of wind: a ruin')

    L = Layer(64, 16, 986, wrap=(True, False))                         # a carved band along a sandstone wall
    fill(L, patches(L, [EDGE[2], EDGE[3], EDGE[1]], 10, 1, [0.6, 0.85]))
    band(L, -2, 0, 66, 1.2, EDGE[3]); band(L, -2, 1.2, 66, 2.2, EDGE[0], 0.8); band(L, -2, 13.8, 66, 14.8, EDGE[0], 0.8); band(L, -2, 14.8, 66, 16, EDGE[1])
    z = 8 + (np.abs(L.X % 16 - 8) - 4) * 0.9
    L.paint(np.abs(L.Y - z - 1.1) < 0.8, rgb(EDGE[3])); L.paint(np.abs(L.Y - z) < 0.9, rgb(WETS[0]))
    for x in range(0, 64, 8):
        y = 11.2 if x % 16 == 0 else 4.8
        L.dot(x + 0.5, y + 0.5, 1.2, EDGE[3]); L.dot(x, y, 1.2, WETS[0])
    K.save('sandstone-frieze', L, 8, 'a carved band along a sandstone wall, half a metre tall', 'sideways')

    L = Layer(32, 64, 987)                                             # the shaft of a column, with flutes
    f = L.X % 4
    colr = pick([f < 2.4, f < 1, f >= 3.3], [EDGE[1], EDGE[2], EDGE[3], WETS[0]], shp(L))
    fill(L, np.clip(colr * (1 + 0.05 * ((L.noise(12, 1) > 0.6).astype(float) - (L.noise(9, 2) > 0.7)))[..., None], 0, 1))
    for y in (16, 48):
        band(L, -2, y - 0.6, 34, y + 0.6, WETS[0], 0.9); band(L, -2, y + 0.6, 34, y + 1.6, EDGE[3], 0.7)
    for i in range(7):
        L.dot(L.rng.uniform(0, 32), L.rng.uniform(0, 64), L.rng.uniform(0.8, 1.6), EDGE[0], 0.8)
    K.save('column-fluted', L, 8, 'the shaft of a sandstone column with flutes: goes all the way round, for when there is a model of one')

    L = strata(988, 128, 128, (True, True))                            # a second cliff, so two cliffs side by side are not the same
    for i in range(6):
        crack_line(L, L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(30, 60), ROCK[0], ROCK[3])
    thick(L, (L.noise(16, 7) * 0.6 + L.noise(6, 8) * 0.4) > 0.72, rgb(ROCK[1]), ROCK[0], ROCK[3], 3)       # where blocks have fallen out
    K.save('red-rock-b', L, 12, 'the face of a red cliff, a second kind, with upright joints and fallen blocks')

    L = Layer(128, 30, 989, wrap=(True, False))                        # rubble at the foot of a cliff
    gravel(L, ROCK, 1.1, 4, 10, see_through=True, dens=np.clip(ramp(30 - L.Y, 0, 22) * 1.15, 0, 1))
    K.save('rock-rubble-across', L, 10, 'rubble fallen at the foot of a cliff that is beyond it: thick at the top, thinning out towards the front; it lies raised, with a shadow', 'sideways')

    L = Layer(128, 128, 990)                                           # a whitewashed mud wall
    fill(L, patches(L, [WHITE[2], blend(WHITE[2], WHITE[3], 0.6), blend(WHITE[2], WHITE[1], 0.5)], 16, 1, [0.55, 0.82]))
    for i in range(120):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        L.stroke(x, y, x + L.rng.uniform(3, 8), y + L.rng.uniform(-0.6, 0.6), 0.8, [WHITE[3], WHITE[1]][i % 2], 0.4)
    for i in range(5):
        crack_line(L, L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(10, 26), WHITE[0], WHITE[3])
    thick(L, (L.noise(9, 4) * 0.6 + L.noise(4, 5) * 0.4) > 0.8, rgb(ADOBE[2]), WHITE[0], WHITE[3], 2)
    K.save('adobe-wall-white', L, 10, 'a whitewashed mud wall, with the mud showing where the wash has flaked')

    L = Layer(128, 128, 991)                                           # a mud wall where the plaster has fallen: the bricks show
    fill(L, patches(L, [ADOBE[2], blend(ADOBE[2], ADOBE[3], 0.6), blend(ADOBE[2], ADOBE[1], 0.6)], 16, 1, [0.55, 0.8]))
    for i in range(200):
        x, y, a = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(0, 3.14)
        L.stroke(x, y, x + np.cos(a) * 2.6, y + np.sin(a) * 2.6, 0.6, [DRY[2], ADOBE[0]][i % 2], 0.6)
    by = np.floor(L.Y / 8)
    ox = L.X + 8 * (by % 2)
    h = hashed(np.floor(ox / 16), by)
    bc = pick([h < 0.66, h < 0.33, (L.Y % 8 < 1.1) | (ox % 16 < 1.1)], [ADOBE[0], ROCK[3], ADOBE[1], WETS[0]], shp(L))
    thick(L, (L.noise(20, 5) * 0.6 + L.noise(7, 6) * 0.4) > 0.6, bc, WETS[0], ADOBE[3], 3)
    K.save('adobe-wall-worn', L, 14, 'a mud wall where the plaster has fallen off in patches and the bricks show')

    L = Layer(128, 24, 992, wrap=(True, False))                        # sand blown against the foot of a wall
    sand_over(L, L.Y > 10 + (L.noise(30, 1) - 0.5) * 14 + (L.noise(6, 2) - 0.5) * 3)
    K.save('sand-drift-wall', L, 8, 'sand blown against the foot of a wall; laid over the lowest 70 cm of the wall', 'sideways')

    L = Layer(64, 12, 993, wrap=(True, False))                         # a painted band along a wall
    there = L.noise(5, 1) < 0.9
    L.paint((L.Y > 1) & (L.Y < 11) & there, pick([(L.Y < 2.6) | (L.Y > 9.4), np.abs(L.X % 8 - 4) + np.abs(L.Y - 6) < 2.2], [SEA[1], BRASS[2], WHITE[3]], shp(L)))
    K.save('wall-band-painted', L, 6, 'a painted band, blue with ochre lines, a little worn; laid along a wall', 'sideways')

    L = Layer(64, 48, 994)                                             # a roof of half-round clay tiles
    f, cm = L.X % 8, np.floor(L.X / 8)
    ty = L.Y + 8 * (cm % 2) - 2.2 * (1 - ((f - 4) / 4) ** 2)           # the end of a tile is round: lowest in the middle
    yy, rw = ty % 16, np.floor(ty / 16)
    colr = pick([f >= 0.9, f >= 2.0, f >= 3.5, f >= 5.8, f >= 7.2], [ROOF[0], ROOF[2], ROOF[3], ROOF[2], ROOF[1], ROOF[0]], shp(L))
    colr = np.clip(colr * (0.92 + 0.16 * hashed(cm, rw))[..., None], 0, 1)
    colr[(yy > 14.6) & (f >= 0.9) & (f < 7.2)] = rgb(ROOF[3])           # the lit lip of the tile end
    colr[(yy < 1.5) & (f >= 0.9) & (f < 7.2)] = rgb(ROOF[0])            # and the shadow it throws on the next tile
    fill(L, colr)
    K.save('roof-barrel-tiles', L, 10, 'a roof of half-round clay tiles, in rows running down the roof')

    def thatch(L, rows_):                                              # rows of dry palm leaves, each row over the one below
        for r_ in reversed(range(rows_)):
            y0 = r_ * 8
            for i in range(int(L.w * 0.75)):
                x = L.rng.uniform(0, L.w)
                L.stroke(x, y0 - 1 + L.rng.uniform(0, 3), x + L.rng.uniform(-1.2, 1.2), y0 + 8, 1.2, [DRY[1], DRY[2], DRY[2], DRY[3]][L.rng.randint(4)])
            band(L, -2, y0, L.w + 2, y0 + 1.1, DRY[0], 0.85)

    L = Layer(64, 64, 995)
    fill(L, DRY[1])
    thatch(L, 8)
    K.save('palm-thatch', L, 8, 'a roof thatched with dry palm leaves: a shade roof, a market stall')
    L = Layer(64, 22, 996, wrap=(True, False))                         # its hem hangs over the edge
    band(L, -2, 0, 66, 7, DRY[1])
    for i in range(70):
        x, ln = L.rng.uniform(0, 64), L.rng.uniform(3, 13)
        L.stroke(x, 3, x + L.rng.uniform(-1.5, 1.5), 7 + ln, 1.2, [DRY[0], DRY[1], DRY[2], DRY[2], DRY[3]][L.rng.randint(5)])
    band(L, -2, 0, 66, 1.2, DRY[0], 0.8)
    K.save('palm-thatch-hem', L, 8, 'the ragged hem of a palm thatch; hangs in front of the wall', 'sideways')

    L = Layer(64, 64, 997)                                             # tent cloth
    s = np.floor(L.X / 8) % 2
    colr = pick([s == 1, (s == 1) & ((L.X % 8 < 0.9) | (L.X % 8 > 7.1))], [WHITE[2], ROCK[2], ROCK[1]], shp(L))
    fo = L.noise(12, 1)
    fill(L, np.clip(colr * (1 + 0.06 * ((fo > 0.6).astype(float) - (fo < 0.35)))[..., None], 0, 1))
    K.save('tent-cloth-striped', L, 8, 'striped tent cloth, clay red and white: for when there is a model of a tent or a stall')
    L = Layer(64, 64, 998)
    fill(L, patches(L, [CREAM[2], blend(CREAM[2], CREAM[3], 0.6), blend(CREAM[2], CREAM[1], 0.5)], 14, 1, [0.55, 0.82]))
    for x in (15.5, 47.5):                                             # seams, sewn twice
        band(L, x, -2, x + 0.8, 66, CREAM[0])
        for y in np.arange(1, 64, 4):
            band(L, x - 1.8, y, x - 1.0, y + 2, CREAM[0], 0.8); band(L, x + 1.8, y, x + 2.6, y + 2, CREAM[0], 0.8)
    specks(L, 90, [CREAM[0], WETS[2]], 0.4, 0.9, 0.5)
    K.save('tent-cloth-plain', L, 8, 'plain canvas with sewn seams: a tent, a sail over a yard')

    L = Layer(64, 64, 999)                                             # the riveted iron of a water tank, rusty
    fill(L, patches(L, [RAIL[1], blend(RAIL[1], RAIL[2], 0.4), blend(RAIL[1], RAIL[0], 0.5)], 12, 1, [0.55, 0.82]))
    for i in range(30):                                                # rust runs down
        x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 64)
        L.stroke(x, y, x + L.rng.uniform(-0.5, 0.5), y + L.rng.uniform(6, 22), 1.6, [ROCK[0], ROCK[1]][i % 2], 0.75)
    L.paint((L.noise(7, 5) * 0.6 + L.noise(3, 6) * 0.4) > 0.72, rgb(ROCK[0]))
    for c in (16, 48):
        band(L, c - 0.5, -2, c + 0.5, 66, RAIL[0]); band(L, c + 0.5, -2, c + 1.3, 66, RAIL[2], 0.7)
        band(L, -2, c - 0.5, 66, c + 0.5, RAIL[0]); band(L, -2, c + 0.5, 66, c + 1.3, RAIL[2], 0.7)
        for t in np.arange(4, 64, 8):
            for px, py in ((c - 3, t), (c + 3.6, t), (t, c - 3), (t, c + 3.6)):
                L.dot(px + 0.5, py + 0.6, 1.0, RAIL[0]); L.dot(px, py, 0.95, RAIL[2])
    K.save('tank-iron-rusty', L, 12, 'riveted iron plates with rust: the water tank of a desert halt')

    L = planks([WETS[0], PALE[0], PALE[1], PALE[2]], 1000, 64, 64, 16, across=True, blotch=0.9, knots=4)
    for r_ in range(4):
        for x in (7, 39):
            L.dot(x + (r_ % 2) * 16, r_ * 16 + 4, 0.8, RAIL[0]); L.dot(x + (r_ % 2) * 16, r_ * 16 + 12, 0.8, RAIL[0])
    K.save('boards-sunbleached', L, 10, 'boards bleached by the sun, running left to right: the platform of a halt, a porch, a shed')

    # ---- doors, windows and what else is part of a wall (these stay flat on it)
    L = Layer(44, 78, 1001, wrap=(False, False))                       # a painted door under a beam
    band(L, 0, 4, 44, 74, LOG[0], 1, 0.8); band(L, 0.8, 4.8, 43, 74, LOG[2], 1, 0.8); band(L, 3.5, 8, 40.5, 74, LOG[0])
    for i in range(2):
        x0 = 4.5 + i * 18
        band(L, x0, 9, x0 + 17, 74, SEA[1]); band(L, x0, 9, x0 + 1, 74, SEA[2]); band(L, x0 + 16, 9, x0 + 17, 74, SEA[0])
        for y0, y1 in ((13, 37), (42, 69)):
            band(L, x0 + 3, y0, x0 + 14, y1, SEA[0]); band(L, x0 + 4, y0 + 1, x0 + 14, y1, SEA[1]); band(L, x0 + 4, y1 - 1, x0 + 14, y1, SEA[2], 0.8)
    L.paint((L.Y > 62) & (L.Y < 74) & (L.X > 4.5) & (L.X < 39.5) & (L.noise(3, 3) > 0.62), rgb(LOG[2]))      # the paint is worn at the foot
    L.dot(19.6, 41, 1.7, BRASS[1]); L.dot(19.2, 40.6, 0.8, BRASS[3]); L.dot(24.6, 41, 1.7, BRASS[1]); L.dot(24.2, 40.6, 0.8, BRASS[3])
    band(L, -1, 0, 45, 5.6, LOG[1], 1, 0.6); band(L, -1, 0, 45, 1.3, LOG[3], 1, 0.4); band(L, -1, 4.6, 45, 5.6, LOG[0], 1, 0.3)
    band(L, -1, 73, 45, 78, ROCK[3], 1, 0.8); band(L, -1, 76.5, 45, 78, ROCK[1], 1, 0.4)
    K.save('adobe-door-blue', L, 16, 'a door painted sea blue, under a wooden beam', 'no')

    # a doorway with a curtain, in two layers: the opening is part of the wall, the curtain hangs in front of it
    L = Layer(40, 76, 1002, wrap=(False, False))
    band(L, 0, 0, 40, 72, ADOBE[1], 1, 1.5); band(L, 0, 0, 39, 71, ADOBE[3], 1, 1.5); band(L, 4, 4, 36, 72, DARK)
    band(L, 4, 4, 7, 72, blend(DARK, ADOBE[0], 0.45), 1, 0.5); band(L, 4, 4, 36, 7, blend(DARK, ADOBE[0], 0.3), 1, 0.5)      # the thickness of the wall, lit from the left
    L.paint((L.Y > 58) & (L.Y < 72) & (L.X > 7) & (L.X < 36) & (L.X - 7 < (L.Y - 58) * 1.6), rgb(blend(DARK, ADOBE[1], 0.35)))     # daylight falls in over the floor
    band(L, -1, 71, 41, 76, ROCK[3], 1, 0.8); band(L, -1, 74.5, 41, 76, ROCK[1], 1, 0.4)
    K.save('doorway-open', L, 12, 'an open doorway: the thick wall round it, the dark room, daylight on its floor, the step. Flat, part of the wall', 'no')

    L = Layer(36, 64, 1003, wrap=(False, False))                       # the curtain: two halves on a pole, parted towards the foot
    gap = np.clip((L.Y - 12) * 0.13, 0, 6.5) + 0.6 * np.sin(L.Y * 0.35)
    left = L.X < 18
    sway = np.where(left, -1, 1) * gap * np.clip(1 - np.abs(L.X - 18) / 16, 0, 1)      # the cloth is pulled away from the middle
    hem = 60 + 1.6 * np.sin(L.X * 0.8) - 0.25 * gap
    cur = (L.X > 2) & (L.X < 34) & (L.Y > 4) & (L.Y < hem) & (np.abs(L.X - 18) > gap)
    u = L.X - sway
    idx = np.floor((u - 2 + 1.0 * np.sin(L.Y * 0.16)) / 5.33).astype(int) % 3
    colr = np.array([rgb(c) for c in (RED[2], BRASS[2], WHITE[2])])[idx]
    fold = np.sin(u * 1.18 + 0.5 * np.sin(L.Y * 0.09))
    colr = np.clip(colr * (1 + 0.13 * ((fold > 0.35).astype(float) - 1.3 * (fold < -0.45)))[..., None], 0, 1)
    colr[cur & (np.abs(L.X - 18) < gap + 1.2) & (L.Y > 12)] = rgb(RED[1])               # the inner hems
    colr[cur & (L.Y > hem - 1.4)] = rgb(RED[0])
    L.paint(cur, colr)
    for x in np.arange(3, 34, 2.0):                                    # a fringe
        if abs(x - 18) > 7.2:
            L.dot(x, 60.6 + 1.6 * np.sin(x * 0.8) - 1.5, 0.55, BRASS[1])
    band(L, 0, 2.2, 36, 4.4, LOG[1]); band(L, 0, 2.2, 36, 3.0, LOG[3]); L.dot(0.9, 3.3, 1.2, LOG[0]); L.dot(35.1, 3.3, 1.2, LOG[0])
    for x in np.arange(4, 33, 4.0):
        L.dot(x, 3.3, 0.9, BRASS[2])                                   # rings
    K.save('curtain-striped', L, 16, 'a striped curtain in two halves on a pole, parted towards the foot: it hangs 0.12 m in front of `doorway-open`, so the dark room shows between the halves and its shadow falls in the opening', 'no')

    # a window with painted shutters, in two layers: the window is part of the wall, the shutters hang in front of it
    L = Layer(34, 46, 1003, wrap=(False, False))
    x0 = 2
    band(L, x0, 2, x0 + 30, 40, LOG[0], 1, 0.8); band(L, x0, 2, x0 + 29, 39, LOG[3], 1, 0.8)
    band(L, x0 + 3, 5, x0 + 27, 37, GLASS[0]); band(L, x0 + 4, 6, x0 + 27, 37, GLASS[1])
    L.stroke(x0 + 7, 30, x0 + 19, 9, 2.0, GLASS[2]); L.stroke(x0 + 12, 31, x0 + 22, 14, 0.9, GLASS[3])
    band(L, x0 + 14.2, 5, x0 + 15.8, 37, LOG[3]); band(L, x0 + 15.8, 5, x0 + 16.5, 37, LOG[0]); band(L, x0 + 3, 20.2, x0 + 27, 21.6, LOG[3])
    band(L, x0 - 2, 39, x0 + 32, 43.6, ROCK[2], 1, 0.8); band(L, x0 - 2, 39, x0 + 32, 40.3, ROCK[3]); band(L, x0 - 2, 42.4, x0 + 32, 43.8, ROCK[0], 1, 0.4)
    K.save('adobe-window-glazed', L, 16, 'a glazed window in a wooden frame with a stone sill. Flat, part of the wall; `shutters-blue` hang beside it', 'no')

    L = Layer(56, 38, 1005, wrap=(False, False))                       # the pair of shutters, folded back against the wall
    for sx in (0.6, 43.9):
        band(L, sx, 1, sx + 11.5, 37, SEA[0], 1, 0.6); band(L, sx + 0.8, 1.8, sx + 10.7, 36.2, SEA[1], 1, 0.5)
        for y in np.arange(4, 34, 3):
            band(L, sx + 2, y, sx + 9.5, y + 1, SEA[0]); band(L, sx + 2, y + 1, sx + 9.5, y + 1.7, SEA[2], 0.8)
        hx = sx + 11.0 if sx < 20 else sx - 0.6                        # iron hinges on the side of the window
        for y in (6, 31):
            band(L, hx, y, hx + 1.2, y + 2.4, LOG[0])
    K.save('shutters-blue', L, 12, 'a pair of sea blue shutters folded back, with nothing between them: they hang 0.08 m off the wall, one on each side of `adobe-window-glazed`, with their shadow on the wall', 'no')

    # an arched window with a lattice, in two layers: the opening is part of the wall, the lattice stands in it, in front of the dark
    L = Layer(36, 50, 1004, wrap=(False, False))
    outer = (np.hypot(L.X - 18, L.Y - 17) < 15) | ((np.abs(L.X - 18) < 15) & (L.Y > 17) & (L.Y < 44))
    inner = (np.hypot(L.X - 18, L.Y - 17) < 11) | ((np.abs(L.X - 18) < 11) & (L.Y > 17) & (L.Y < 42))
    L.paint(outer, np.where((L.X + L.Y < 46)[..., None], rgb(ADOBE[3]), rgb(ADOBE[1])))
    L.paint(inner, rgb(DARK))
    L.paint(inner & ~np.roll(np.roll(inner, 10, 0), 10, 1), rgb(blend(DARK, ADOBE[0], 0.45)))      # the thickness of the wall, seen at the top and the left
    L.paint(inner & (L.Y > 34) & (L.X - 7 < (L.Y - 34) * 1.5), rgb(blend(DARK, ADOBE[1], 0.3)))    # a little daylight on the inner sill
    band(L, 2, 43, 34, 47.6, ROCK[2], 1, 0.8); band(L, 2, 43, 34, 44.3, ROCK[3]); band(L, 2, 46.4, 34, 47.8, ROCK[0], 1, 0.4)
    K.save('adobe-window-arched', L, 12, 'an arched opening in a thick wall, dark inside, with a stone sill. Flat, part of the wall; `lattice-arched` stands in it', 'no')

    L = Layer(24, 34, 1006, wrap=(False, False))                       # the lattice alone
    inner = (np.hypot(L.X - 12, L.Y - 12) < 11) | ((np.abs(L.X - 12) < 11) & (L.Y > 12) & (L.Y < 33))
    a, b = (L.X + L.Y) % 6, (L.X - L.Y) % 6
    L.paint(inner & (b < 1.6), rgb(LOG[1])); L.paint(inner & (a < 1.6), rgb(LOG[2])); L.paint(inner & (a < 0.6), rgb(LOG[3]))
    rimm = inner & ~((np.hypot(L.X - 12, L.Y - 12) < 9.6) | ((np.abs(L.X - 12) < 9.6) & (L.Y > 12) & (L.Y < 31.6)))
    L.paint(rimm, rgb(LOG[1])); L.paint(rimm & (L.X + L.Y < 26), rgb(LOG[3]))
    K.save('lattice-arched', L, 8, 'a wooden lattice for `adobe-window-arched`, open between its laths: it stands 0.06 m in front of the dark opening, so the room moves behind it when the view turns', 'no')

    L = Layer(24, 30, 1005, wrap=(False, False))                       # a niche with a lamp
    arch = (np.hypot(L.X - 12, L.Y - 11) < 9) | ((np.abs(L.X - 12) < 9) & (L.Y > 11) & (L.Y < 26))
    L.paint(arch, np.where((np.hypot(L.X - 12, L.Y - 17) < 5.5)[..., None], rgb(ADOBE[2]), rgb(ADOBE[0])))
    L.paint(arch & ~np.roll(np.roll(arch, 5, 0), 5, 1), rgb(WETS[0]))
    band(L, 3, 25, 21, 27.2, ADOBE[3], 1, 0.4)
    L.dot(12, 22, 3.2, ROCK[1]); L.dot(11.3, 21.2, 1.5, ROCK[3]); band(L, 10.6, 18, 13.4, 19.4, ROCK[0])
    L.dot(12, 16.4, 1.3, BRASS[3]); L.dot(12, 15.5, 0.7, WHITE[3])
    K.save('wall-niche', L, 12, 'a small arched niche in a mud wall, with a burning oil lamp', 'no')

    # ================================================================ D. what hangs on a wall (off the wall, with a shadow)
    def awning(a, b, seed):
        L = Layer(64, 36, seed, wrap=(True, False))
        s = np.floor(L.X / 8).astype(int) % 2
        m = L.Y < 28 + 6.5 * np.sqrt(np.clip(1 - ((L.X % 8 - 4) / 4) ** 2, 0, 1))
        A = np.array([rgb(c) for c in a]); B = np.array([rgb(c) for c in b])
        lvl = np.where(L.Y < 1.6, 1, np.where((L.Y > 26.6) & (L.Y < 27.8), 0, np.where(L.Y >= 27.8, 1, 2)))
        colr = np.where((s == 0)[..., None], A[lvl], B[lvl])
        fo = L.noise(14, 1)
        L.paint(m, np.clip(colr * (1 + 0.04 * ((fo > 0.62).astype(float) - (fo < 0.34)))[..., None], 0, 1))
        return L

    K.save('awning-ochre', awning(BRASS[:3], WHITE[:3], 1006), 8, 'a striped awning, ochre and white, over a window or a stall; hangs in front of the wall', 'sideways')
    K.save('awning-blue', awning(NAVY[:3], WHITE[:3], 1007), 8, 'a striped awning, blue and white; hangs in front of the wall', 'sideways')

    L = Layer(28, 46, 1008, wrap=(False, False))                       # strings of peppers and gourds, hung up to dry
    for sx, ln, kind in ((6, 36, 'c'), (14, 40, 'c'), (22, 30, 'g')):
        L.stroke(sx, 3, sx, 3 + ln, 0.7, DRY[1])
        y = 6.0
        while y < ln:
            if kind == 'c':
                for side in (-1, 1):
                    ex, ey = sx + side * L.rng.uniform(2.2, 3.4), y + L.rng.uniform(2.5, 4)
                    L.stroke(sx, y, ex, ey, 1.8, [RED[1], RED[2], RED[2]][L.rng.randint(3)]); L.stroke(sx - 0.3, y, ex - 0.4, ey - 0.6, 0.6, RED[3], 0.9)
                y += L.rng.uniform(2.2, 3)
            else:
                gx = sx + L.rng.uniform(-1.4, 1.4)
                L.dot(gx + 0.5, y + 0.6, 2.2, BRASS[1]); L.dot(gx, y, 2.1, BRASS[2]); L.dot(gx - 0.6, y - 0.6, 0.9, BRASS[3])
                y += 3.7
    band(L, 1, 1, 27, 3.4, LOG[1], 1, 0.5); band(L, 1, 1, 27, 1.9, LOG[3])
    K.save('chilli-strings', L, 10, 'strings of red peppers and yellow gourds hung up to dry; hangs in front of the wall', 'no')

    L = Layer(32, 32, 1009)                                            # a wooden lattice
    a, b = (L.X + L.Y) % 8, (L.X - L.Y) % 8
    L.paint(b < 2.0, pick([b < 0.7], [LOG[1], LOG[2]], shp(L)))
    L.paint(a < 2.0, pick([a < 0.7, a > 1.5], [LOG[2], LOG[3], LOG[0]], shp(L)))
    K.save('lattice-screen', L, 6, 'a wooden lattice: a screen in front of a window or between two posts; stands off the wall')

    # ================================================================ E. what lies on the ground (raised a little, with a shadow)
    def rug_blue(L):
        u, v = L.X % 12 - 6, (L.Y + 3) % 12 - 6
        d = np.abs(u) + np.abs(v)
        edge = (L.X < 4) | (L.X > L.w - 4) | (L.Y < 7) | (L.Y > L.h - 7)
        line = (np.abs(L.X - 4.6) < 0.6) | (np.abs(L.X - L.w + 4.6) < 0.6) | (np.abs(L.Y - 7.6) < 0.6) | (np.abs(L.Y - L.h + 7.6) < 0.6)
        return pick([d < 5, d < 3.4, d < 1.6, edge, line], [NAVY[2], WHITE[2], RED[2], BRASS[2], RED[1], BRASS[2]], shp(L))

    def rug_green(L):
        i = np.floor(L.Y / 5).astype(int) % 6
        colr = np.array([rgb(c) for c in (GREEN[2], BRASS[2], GREEN[1], WHITE[2], ORANGE[2], WHITE[2])])[i]
        zig = np.abs(L.Y % 5 - 2.5 - (np.abs(L.X % 6 - 3) - 1.5) * 0.8) < 0.7
        colr[zig & ((i == 3) | (i == 5))] = rgb(DARK)
        return colr

    def weave(L):
        colr = pick([(np.floor(L.X / 4) + np.floor(L.Y / 4)) % 2 == 0, (L.X % 4 < 0.7) | (L.Y % 4 < 0.7)], [DRY[2], DRY[3], DRY[1]], shp(L))
        colr[(L.X < 2.6) | (L.X > L.w - 2.6) | (L.Y < 2.6) | (L.Y > L.h - 2.6)] = rgb(DRY[0])
        return colr

    K.save('woven-rug-blue', cloth(36, 66, 1010, rug_blue, WHITE[2], 0.04), 12, 'a woven rug, blue with diamonds; it lies on the ground or hangs on a wall', 'no')
    K.save('woven-rug-green', cloth(34, 60, 1011, rug_green, WHITE[3], 0.04), 12, 'a woven rug in green and ochre stripes; it lies on the ground or hangs on a wall', 'no')
    K.save('reed-mat', cloth(40, 64, 1012, weave, None, 0.03, '#8A6E3A'), 8, 'a mat plaited of palm leaves; it lies on the ground', 'no')
    K.save('saddle-blanket', cloth(30, 34, 1013, lambda L: np.array([rgb(c) for c in (RED[2], WHITE[3], NAVY[2], WHITE[3], BRASS[2], DARK)])[np.floor(L.Y / 3.2).astype(int) % 6],
                                   WHITE[2], 0.05), 10, 'a small striped blanket; it lies on the ground or over something', 'no')

    L = Layer(40, 72, 1014, wrap=(False, False))                       # stepping stones of sandstone
    st = Stones(L)
    for cx, cy, w_ in ((17, 12, 22), (24, 36, 24), (16, 60, 21)):
        st.box(cx, cy, w_, w_ * 0.72, w_ * 0.3, L.rng.uniform(-0.3, 0.3))
    shade(L, st.D, st.ID, st.n, [EDGE[1], EDGE[2], EDGE[3]], None, rim=2.2, light=0.1, dark=0.2, tone=0.04, wob=1.0, blotch=0.5)
    specks(L, 60, [SAND[2], SAND[3]], 0.4, 0.9, 0.8, where=st.D < -1)
    K.save('stepping-stones-desert', L, 10, 'three stepping stones of sandstone; they lie raised, with a shadow', 'no')

    L = Layer(40, 40, 1015, wrap=(False, False))                       # the ring of a camp fire, burnt out
    L.dot(20, 20, 11, BLACK[1])
    for i in range(40):
        a, r_ = L.rng.uniform(0, 6.28), 9.5 * np.sqrt(L.rng.rand())
        L.dot(20 + np.cos(a) * r_, 20 + np.sin(a) * r_, L.rng.uniform(0.8, 2.0), [BLACK[2], BASE[1], BLACK[0], BASE[3], WHITE[1]][i % 5], 0.9)
    for a in (0.3, 1.5, 2.5):
        L.stroke(20 - np.cos(a) * 7, 20 - np.sin(a) * 7, 20 + np.cos(a) * 7, 20 + np.sin(a) * 7, 2.2, BLACK[0]); L.stroke(20 - np.cos(a) * 6, 19.5 - np.sin(a) * 6, 20 + np.cos(a) * 2, 19.5 + np.sin(a) * 2, 0.7, BASE[1])
    for x, y, c in ((19, 21, RED[2]), (22, 19, ORANGE[2]), (20.5, 18.2, BRASS[3])):
        L.dot(x, y, 0.8, c)
    st = Stones(L)
    for i in range(9):
        a = i * 6.28318 / 9 + L.rng.uniform(-0.08, 0.08)
        st.box(20 + np.cos(a) * 14.5, 20 + np.sin(a) * 14.5, L.rng.uniform(7, 8.5), L.rng.uniform(5, 6), 2.4, a + 1.57)
    shade(L, st.D, st.ID, st.n, [PALE[0], PALE[1], PALE[2], EDGE[2]], None, rim=1.8, light=0.12, dark=0.22, wob=0.5, blotch=0.4)
    K.save('campfire-ring', L, 12, 'a burnt-out camp fire: ash and charred wood in a ring of stones', 'no')

    L = Layer(28, 24, 1016, wrap=(False, False))                       # the skull of a cow
    for ox, oy, c in ((0.9, 1.0, [SAND[0]] * 3), (0, 0, [WHITE[1], WHITE[2], WHITE[3]])):
        for sgn in (-1, 1):
            L.stroke(14 + ox + sgn * 4, 9 + oy, 14 + ox + sgn * 9, 6.5 + oy, 2.0, c[0]); L.stroke(14 + ox + sgn * 9, 6.5 + oy, 14 + ox + sgn * 11.5, 2.5 + oy, 1.4, c[0])
        band(L, 9.5 + ox, 6 + oy, 18.5 + ox, 14 + oy, c[1], 1, 3.2); band(L, 11.2 + ox, 12 + oy, 16.8 + ox, 21 + oy, c[1], 1, 2.2)
    band(L, 10.4, 6.6, 15, 9, WHITE[3], 1, 1.5)
    for x in (11.3, 16.7):
        L.dot(x, 11.2, 1.5, LOG[1])
    for x in (13, 15):
        L.dot(x, 18.6, 0.8, LOG[1])
    K.save('skull', L, 8, 'the skull of a cow, bleached by the sun', 'no')

    L = Layer(20, 64, 1017, wrap=(False, True))                        # the prints of shod hooves
    for i in range(4):
        x, y = 10 + (3.4 if i % 2 else -3.4), i * 16 + 8
        for a in np.arange(-2.2, 2.21, 0.3):
            L.dot(x + np.sin(a) * 2.6 + 0.8, y - np.cos(a) * 3.0 + 0.8, 0.8, SAND[3], 0.9)
        for a in np.arange(-2.2, 2.21, 0.3):
            L.dot(x + np.sin(a) * 2.6, y - np.cos(a) * 3.0, 1.0, SAND[0])
    K.save('hoof-prints-along', L, 4, 'a trail of hoof prints in the sand, running up and down', 'up and down')

    L = Layer(16, 128, 1018, wrap=(False, True))                       # the track of a snake that moves sideways
    for y in np.arange(2, 128, 8):
        L.stroke(3.6, y + 0.9, 12.6, y + 4.9, 1.3, SAND[3], 0.9); L.stroke(3, y, 12, y + 4, 1.5, SAND[1]); L.stroke(3, y, 5, y - 1.3, 1.3, SAND[1])
    K.save('snake-track-along', L, 4, 'the track of a snake in the sand: a row of slanted marks, running up and down', 'up and down')

    L = Layer(56, 128, 1019, wrap=(False, True))                       # the tracks of a lorry
    for x0 in (5, 39):
        u = L.X - x0 - (L.noise(40, 1) - 0.5) * 3
        inb = (u > 0) & (u < 12) & (L.noise(7, 3) < 0.9)
        L.paint(inb, pick([((L.Y + np.abs(u - 6)) % 5) < 1.7], [SAND[1], SAND[0]], shp(L)))
        L.paint((u > 12) & (u < 13.2) & (L.noise(5, 2) > 0.3), rgb(SAND[3]))
    K.save('tyre-tracks-along', L, 6, 'the tracks of a lorry in the sand, running up and down', 'up and down')

    def track(upright, seed):                                          # a railway through the desert, half under the sand
        L = Layer(96 if upright else 128, 128 if upright else 96, seed, wrap=(not upright, upright))
        u, v = (L.Y, L.X) if upright else (L.X, L.Y)
        ground = sand_ground(L, 8)
        fill(L, ground)
        p = 128 / 6
        fu, idx = (u + 4) % p, np.floor((u + 4) / p)
        on = (v > 10) & (v < 86)
        L.paint((fu >= 8) & (fu < 9.3) & on, rgb(SAND[0]))
        L.paint((fu < 8) & on, pick([hashed(idx, idx * 0 + 3) > 0.5, fu < 1, fu > 7], [LOG[1], LOG[2], LOG[3], LOG[0]], shp(L)))
        drift = (L.noise(16, 5) * 0.6 + L.noise(5, 6) * 0.4) > 0.55      # sand blown over the sleepers
        L.paint(drift & (fu < 9.3) & on, ground)
        L.paint(drift & ~np.roll(np.roll(drift, 3, 0), 3, 1) & (fu < 8) & on, rgb(SAND[3]))
        for rv in (24, 72):
            d = v - rv
            L.paint((fu < 8) & (np.abs(d) < 3.8), rgb(RAIL[0]))
            L.paint((d > 2.2) & (d < 3.6), rgb(SAND[0]))
            L.paint(np.abs(d) < 2.2, pick([d < -1.0, d > 1.2], [RAIL[1], RAIL[3], RAIL[0]], shp(L)))
        specks(L, 70, [ROCK[1], ROCK[2]], 0.4, 0.8, 0.7, where=(np.abs(v - 24) < 6) | (np.abs(v - 72) < 6))
        return L

    K.save('track-across-sandy', track(False, 1020), 14, 'a railway track through the desert, half under the sand, running left to right; same size as track-across', 'sideways')
    K.save('track-along-sandy', track(True, 1021), 14, 'the same track running up and down', 'up and down')

    K.save('flowers-desert-red', flowers(1022, RED[3], BRASS[3]), 6, 'red desert flowers, after rain', 'no')
    K.save('flowers-desert-orange', flowers(1023, ORANGE[3], RED[1]), 6, 'orange desert flowers', 'no')

    # ================================================================ F. plants and fences painted from the side: they stand
    L = Layer(30, 22, 1030, wrap=(False, False))                       # a grey-green sage bush
    TEAL = PAL['Greys and teal'][2]
    for i in range(5):
        a = (i / 4 - 0.5) * 1.8
        L.stroke(15, 20, 15 + np.sin(a) * 7, 20 - np.cos(a) * 7, 1.2, LOG[2])
    for x, y, r_ in sorted([(lambda x: (x, 19 - L.rng.uniform(0.1, 1) * 15 * np.sqrt(max(0.05, 1 - ((x - 15) / 12.5) ** 2)), L.rng.uniform(2, 3.2)))(L.rng.uniform(3.5, 26.5)) for i in range(34)],
                           key=lambda c: -c[1]):
        L.dot(x, y + 0.9, r_, TEAL); L.dot(x, y, r_ - 0.3, PG[i % 2]); L.dot(x, y - r_ * 0.4, r_ * 0.55, PG[2 + (int(x) % 2)])
    K.save('sage-bush', L, 8, 'a grey-green sage bush; it stands', 'no')

    def reeds(seed, w, h, n, heads):
        L = Layer(w, h, seed, wrap=(False, False))
        bx, by = w / 2, h - 2
        L.dot(bx, by, 3.2, CACT[0])
        for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
            a, ln = (i / (n - 1) - 0.5) * 0.9 + L.rng.uniform(-0.08, 0.08), (h - 5) * L.rng.uniform(0.6, 1.0)
            x0 = bx + (i / (n - 1) - 0.5) * w * 0.4
            tx, ty = x0 + np.sin(a) * ln, by - np.cos(a) * ln
            L.stroke(x0, by, tx, ty, 1.7, CACT[1]); L.stroke(x0 - 0.4, by, tx - 0.4, ty, 0.7, CACT[3])
            if i % 3 == heads:                                         # a brown head near the top
                L.stroke(x0 + np.sin(a) * ln * 0.68, by - np.cos(a) * ln * 0.68, x0 + np.sin(a) * ln * 0.93, by - np.cos(a) * ln * 0.93, 2.6, LOG[1])
                L.stroke(x0 + np.sin(a) * ln * 0.7 - 0.5, by - np.cos(a) * ln * 0.7, x0 + np.sin(a) * ln * 0.9 - 0.5, by - np.cos(a) * ln * 0.9, 0.8, LOG[3])
        return L

    K.save('reeds-a', reeds(1031, 20, 38, 8, 1), 8, 'reeds with brown heads, at the water; they stand', 'no')
    K.save('reeds-b', reeds(1032, 26, 32, 11, 0), 8, 'a wider clump of reeds; they stand', 'no')

    L = Layer(24, 22, 1033, wrap=(False, False))                       # a tumbleweed
    for i in range(70):
        a1, r1 = L.rng.uniform(0, 6.28), 9 * np.sqrt(L.rng.rand())
        x, y = 12 + np.cos(a1) * r1, 11.5 + np.sin(a1) * r1 * 0.92
        a2, ln = L.rng.uniform(0, 6.28), L.rng.uniform(3, 7)
        x2, y2 = x + np.cos(a2) * ln, y + np.sin(a2) * ln
        if np.hypot(x2 - 12, (y2 - 11.5) / 0.92) < 9:
            L.stroke(x, y, x2, y2, 0.9, [LOG[2], DRY[1], DRY[2], DRY[3]][i % 4])
    for a in np.arange(0, 6.28, 0.5):
        L.stroke(12 + np.cos(a) * 9, 11.5 + np.sin(a) * 8.3, 12 + np.cos(a + 0.42) * 9, 11.5 + np.sin(a + 0.42) * 8.3, 0.9, DRY[1] if np.sin(a) > 0 else DRY[3])
    K.save('tumbleweed', L, 8, 'a tumbleweed: a ball of dry twigs; it stands', 'no')

    L = tuft(CACT, 1034, 22, 18, 7)                                    # a low plant in bloom
    for x, y in ((6, 6.5), (11.5, 3.6), (16.5, 6.8)):
        L.stroke(11, 15, x, y + 1, 0.8, CACT[1]); L.dot(x + 0.4, y + 0.5, 2.0, RED[1]); L.dot(x, y, 1.9, RED[3]); L.dot(x, y, 0.8, BRASS[3])
    K.save('desert-bloom', L, 10, 'a low desert plant with red blooms; it stands', 'no')

    L = Layer(64, 36, 1035, wrap=(True, False))                        # posts with two ropes
    for ry in (10, 20):
        for x in np.arange(14, 78, 0.5):
            y = ry + 4 * np.sin(3.14159 * ((x - 14) % 32) / 32)
            L.dot(x, y + 0.8, 0.8, DRY[0]); L.dot(x, y, 0.8, DRY[2 + (int(x * 2) % 5 == 0)])
    for x in (14, 46):
        band(L, x - 2.5, 4, x + 2.5, 36, LOG[0], 1, 0.8); band(L, x - 2.5, 4, x + 1.7, 36, LOG[2], 1, 0.8); band(L, x - 2.5, 4, x - 1.3, 36, LOG[3])
    K.save('fence-posts-rope', L, 8, 'a fence of posts and two ropes, seen from the front; it stands', 'sideways')

    L = Layer(64, 40, 1036, wrap=(True, False))                        # a fence of reeds bound together
    for i in range(32):
        x, top, c = i * 2 + 0.2, L.rng.uniform(2, 7), [DRY[1], DRY[2], DRY[2], DRY[3]][L.rng.randint(4)]
        band(L, x, top, x + 2.1, 40, DRY[0]); band(L, x, top, x + 1.6, 40, c)
        if L.rng.rand() < 0.5:
            y = L.rng.uniform(top + 3, 38)
            band(L, x, y, x + 1.6, y + 0.8, DRY[0], 0.7)
    for y in (12, 30):
        band(L, -2, y, 66, y + 1.7, LOG[1]); band(L, -2, y, 66, y + 0.6, LOG[3], 0.8)
    K.save('fence-reed', L, 8, 'a fence of reeds bound with cord, seen from the front; it stands', 'sideways')

    L = Layer(34, 26, 1037, wrap=(False, False))                       # an agave: a fan of thick pointed leaves
    bx, by, n = 17, 23.5, 7
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
        a = (i / (n - 1) - 0.5) * 2.7 + L.rng.uniform(-0.06, 0.06)
        ln = 16 * (1 - 0.25 * abs(i / (n - 1) - 0.5) * 2) * L.rng.uniform(0.92, 1)
        sx, mx, my, tx, ty = bx + np.sin(a) * 2, bx + np.sin(a) * ln * 0.5, by - np.cos(a) * ln * 0.5, bx + np.sin(a) * ln, by - np.cos(a) * ln
        L.stroke(sx, by, mx, my, 5.0, CACT[0]); L.stroke(mx, my, tx, ty, 3.0, CACT[0])
        L.stroke(sx, by, mx, my, 3.4, CACT[2 if i % 2 else 1]); L.stroke(mx, my, tx, ty, 1.6, CACT[2 if i % 2 else 1])
        L.stroke(sx - 0.5, by - 0.5, mx - 0.5, my, 1.0, CACT[3]); L.dot(tx, ty, 0.8, LOG[0])
    K.save('agave', L, 8, 'an agave: a fan of thick pointed leaves; it stands', 'no')

    # ================================================================ edges for the grounds that ended in a straight line
    def hard_over(L, m):                                               # the baked earth laps over a road, a tiled floor, a row of flags
        m = np.asarray(m) > 0.5
        thick(L, m, patches(L, [ADOBE[2], blend(ADOBE[2], ADOBE[3], 0.6), blend(ADOBE[2], ADOBE[1], 0.5)], 18, 1, [0.6, 0.86]), ADOBE[3], ADOBE[1], 2)
        specks(L, int(L.w * L.h / 30), [ADOBE[0], ADOBE[3], SAND[1]], 0.4, 0.8, 0.6, where=m)

    edges(K, 'hardpan', hard_over, 1980, 'the hard baked earth', 'a road, a tiled floor or flagstones beside it')
    corners(K, 'hardpan', hard_over, 1990, 'the hard baked earth', 'a road, a tiled floor or flagstones beside it')

    def cracked_over(L, m):                                            # the cracked mud ends in whole plates, never in a cut one
        m = np.asarray(m) > 0.5
        px, py = (0 if L.wrap[0] else 16), (0 if L.wrap[1] else 16)    # plates are cut on a bigger sheet, so none is cut by the side of the piece
        T = Layer(L.w + 2 * px, L.h + 2 * py, 7, wrap=L.wrap)
        M = np.pad(m, ((py * S, py * S), (px * S, px * S)), mode='edge')
        n = max(5, int(T.w * T.h / 356))
        D, ident = voronoi(T, n, 2.2, 903 + L.w * 3 + L.h)
        whole = np.zeros(M.shape, bool)
        for i in range(1, n + 1):
            sel = ident == i
            if sel.any() and M[sel].mean() > 0.3:
                whole |= sel
        shade(T, D, ident, n + 1, [ROCK[2], ROCK[3], ROCK[3], ADOBE[2], ROCK[2]], ROCK[0], rim=2.4, light=0.09, dark=0.16, tone=0.04, wob=1.6, blotch=0.6, shadow=0.88)
        cut = (slice(py * S, py * S + L.H), slice(px * S, px * S + L.W))
        L.paint(whole[cut], T.rgb[cut])

    edges(K, 'cracked-earth', cracked_over, 2000, 'the cracked mud: whole plates', 'the sand or the earth beside it')
    corners(K, 'cracked-earth', cracked_over, 2010, 'the cracked mud: whole plates', 'the sand or the earth beside it')

    for n in K.made:
        if n not in before:
            K.made[n]['batch'] = 2
