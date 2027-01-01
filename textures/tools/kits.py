# Paints five more kits of textures, in the same way and to the same standard as the ground kit of the square
# (ground.py), with every colour taken from palette/palette.json.
# Usage: python3 kits.py <textures folder> [kit name ...]
#
#   track      rails, sleepers, gravel and the platform            32 texture pixels to the metre
#   street     road, pavements, kerbs and road paint               32
#   buildings  walls, roofs, doors, windows                        32
#   inside     floors, walls and counters of the rooms             64 (the view inside is twice as close)
#   park       hedges, earth, gravel paths, water, fences, rocks   32
import json, os, sys
import numpy as np
from ground import Layer, Stones, shade, pits, cracks, rows, stones_of, grass, tuft, PAL, rgb, mix, sd_box, S, ramp


# ---------------------------------------------------------------- shared tools
class Kit:
    def __init__(self, root, name, ppm):
        self.dir, self.name, self.ppm, self.made = os.path.join(root, name), name, ppm, {}
        os.makedirs(self.dir, exist_ok=True)

    def save(self, name, L, colors, use, repeat='both ways'):
        im = L.finish(colors)
        if np.asarray(im)[..., 3].min() == 255:
            im = im.convert('RGB')
        im.save(f'{self.dir}/{name}.png')
        self.made[name] = dict(w=im.width, h=im.height, metres_wide=im.width / self.ppm, metres_tall=im.height / self.ppm, repeat=repeat, use=use)

    def close(self):
        json.dump({'texture_pixels_per_metre': self.ppm, 'textures': self.made}, open(f'{self.dir}/{self.name}.json', 'w'), indent=1)
        print(self.name, len(self.made), 'pieces')


def col(c):
    return rgb(c) if isinstance(c, str) else c


def fill(L, c):
    L.paint(np.ones((L.H, L.W)), col(c))


def patches(L, colors, cell, k, cuts):
    """A colour for every point from soft blotches: colors[0], and colors[i + 1] where the blotch value is above cuts[i]."""
    n = L.noise(cell, k)
    out = np.empty((L.H, L.W, 3))
    out[:] = col(colors[0])
    for cut, c in zip(cuts, colors[1:]):
        out[n > cut] = col(c)
    return out


def specks(L, n, colors, r0=0.4, r1=0.8, strength=0.7, where=None):
    for i in range(n):
        x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
        if where is not None and not where[int(y * S) % L.H, int(x * S) % L.W]:
            continue
        L.dot(x, y, L.rng.uniform(r0, r1), colors[L.rng.randint(len(colors))], strength)


def band(L, x0, y0, x1, y1, c, strength=1.0, r=0.01):
    iy, ix, X, Y = L.win(x0 - 1, y0 - 1, x1 + 1, y1 + 1)
    L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, r) * S, 0, 1) * strength, col(c))


def tint(L, factor):
    """Makes the painting lighter or darker, point by point."""
    L.rgb = np.clip(L.rgb * np.asarray(factor)[..., None], 0, 1)


def crack_line(L, x, y, length, dark, light, down=True):
    done = 0
    while done < length:
        step = L.rng.uniform(1.5, 3.5)
        nx, ny = (x + L.rng.uniform(-2.2, 2.2), y + step) if down else (x + step, y + L.rng.uniform(-2.2, 2.2))
        L.stroke(x + 0.6, y + 0.6, nx + 0.6, ny + 0.6, 0.8, light, 0.4)
        L.stroke(x, y, nx, ny, 0.9, dark, 0.8)
        x, y, done = nx, ny, done + step


def gravel(L, rmp, density=1.0, smin=2.8, smax=5.5, see_through=False, dens=None):
    """Loose stones. dens (0 to 1 for every point) thins them out, for a ragged edge."""
    st = Stones(L)
    for i in range(int(L.w * L.h / 13 * density)):
        x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
        if dens is not None and L.rng.rand() > dens[int(y * S) % L.H, int(x * S) % L.W]:
            continue
        s = L.rng.uniform(smin, smax)
        st.box(x, y, s, s * L.rng.uniform(0.65, 0.95), s * 0.38, L.rng.uniform(-1.5, 1.5))
    shade(L, st.D, st.ID, st.n, [rmp[1], rmp[2], rmp[2], rmp[3], rmp[1]], None if see_through else rmp[0],
          rim=1.1, light=0.1, dark=0.16, tone=0.04, wob=0.5, blotch=0.3, shadow=0.88)
    return st


def stone_row(rmp, length, thick, upright, smin, smax, seed, r=1.6, joint=None):
    """One row of long stones: a kerb, or the rim of something."""
    L = Layer(thick if upright else length, length if upright else thick, seed, wrap=(not upright, upright))
    st = Stones(L)
    p = L.rng.uniform(0, smin)
    while p < length + smin:
        bw = L.rng.uniform(smin, smax)
        st.box(*((thick / 2, p + bw / 2, thick - 0.8, bw - 1.2) if upright else (p + bw / 2, thick / 2, bw - 1.2, thick - 0.8)), r)
        p += bw
    shade(L, st.D, st.ID, st.n, [rmp[1], rmp[2], rmp[2], rmp[3]], joint or rmp[0], rim=1.6, wob=0.7)
    return L


def courses(L, st, upright, thicks, lmin, lmax, joint, r):
    """Rows of stones across the layer, or columns of them when upright."""
    length = L.h if upright else L.w
    q = 0
    for t in thicks:
        p = L.rng.uniform(0, lmax)
        end = p + length
        while p < end - 1:
            bw = min(L.rng.uniform(lmin, lmax), end - p)
            if end - p - bw < lmin * 0.6:
                bw = end - p
            st.box(*((q + t / 2, p + bw / 2, t - joint, bw - joint) if upright else (p + bw / 2, q + t / 2, bw - joint, t - joint)), r)
            p += bw
        q += t


def worn(L, cell=5, k=7, cut=0.66):
    """Rubs holes into paint: returns where the paint is still there."""
    return (L.noise(cell, k) < cut) & (L.noise(2.2, k + 1) < 0.8)


# ---------------------------------------------------------------- 1. track and platform
def kit_track(root):
    K = Kit(root, 'track', 32)
    TB, RAIL, SL, CON, PALE, WHITE, BASE = PAL['Track bed'], PAL['Rail'], PAL['Sleeper'], PAL['Concrete'], PAL['Pale stone'], PAL['White paint'], PAL['Stone base']

    L = Layer(128, 128, 201)
    gravel(L, TB)
    K.save('ballast', L, 16, 'the gravel bed beside and between tracks')

    def track(seed, upright, boards=False, before_rails=None, rail=None):
        """Rails, sleepers and gravel. The rails run left to right, or up and down when upright."""
        n_sl = 3 if boards else 6
        length = 64 if boards else 128
        L = Layer(96 if upright else length, length if upright else 96, seed, wrap=(not upright, upright))
        P = (lambda a0, b0, a1, b1: (b0, a0, b1, a1)) if upright else (lambda a0, b0, a1, b1: (a0, b0, a1, b1))   # a runs along the rails
        gravel(L, TB)
        st = Stones(L)
        centres = [(i + 0.5) * length / n_sl + L.rng.uniform(-0.6, 0.6) for i in range(n_sl)]
        for a in centres:
            x0, y0, x1, y1 = P(a - 4.1, 7 + L.rng.uniform(-1.5, 1.5), a + 4.1, 89 + L.rng.uniform(-1.5, 1.5))
            st.box((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 1.0)
        shade(L, st.D, st.ID, st.n, [SL[1], SL[2], SL[2], SL[1]], None, rim=1.3, light=0.1, dark=0.2, tone=0.05, wob=0.7, blotch=0.8)
        for a in centres:                                               # the grain of the wood
            for i in range(5):
                o, b = L.rng.uniform(-3, 3), L.rng.uniform(10, 80)
                L.stroke(*P(a + o, b, a + o, b + L.rng.uniform(4, 10)), 0.7, SL[0], 0.45)
        if boards:                                                      # planks to walk across on
            sb = Stones(L)
            for b0, b1 in ((6, 13.5), (13.5, 21), (29.5, 39), (39, 48), (48, 57), (57, 66.5), (75, 82.5), (82.5, 90)):
                x0, y0, x1, y1 = P(0.6, b0 + 0.4, 63.4, b1 - 0.4)
                sb.box((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0.8)
            shade(L, sb.D, sb.ID, sb.n, [SL[2], SL[3], SL[3], SL[2]], None, rim=1.2, light=0.08, dark=0.16, tone=0.04, wob=0.5, blotch=0.8)
            for i in range(26):
                a, b = L.rng.uniform(3, 50), L.rng.uniform(8, 88)
                L.stroke(*P(a, b, a + L.rng.uniform(5, 12), b), 0.7, SL[1], 0.4)
        if before_rails:
            before_rails(L)
        RAIL = rail or PAL['Rail']
        for b in (25, 71):
            for a in centres:                                           # the iron plate that holds the rail to the sleeper
                band(L, *P(a - 3.2, b - 4.5, a + 3.2, b + 4.5), RAIL[1])
                for db in (-3.3, 3.3):
                    x0, y0, x1, y1 = P(a - 0.1, b + db - 0.1, a + 0.1, b + db + 0.1)
                    L.dot((x0 + x1) / 2, (y0 + y1) / 2, 0.8, RAIL[0])
            band(L, *P(-2, b + 2.0, length + 2, b + 4.6), '#2E1C14', 0.3)                # the rail's shade
            band(L, *P(-2, b - 2.6, length + 2, b + 2.6), RAIL[0])                       # its foot
            band(L, *P(-2, b - 1.6, length + 2, b + 1.6), RAIL[2])                       # its head
            band(L, *P(-2, b - 1.6, length + 2, b - 0.5), RAIL[3])                       # the worn, shining top
        return L

    K.save('track-across', track(202, False), 24, 'a track whose rails run left to right, 3 metres deep', 'sideways')
    K.save('track-along', track(203, True), 24, 'a track whose rails run up and down, 3 metres wide', 'up and down')
    K.save('track-across-boards', track(204, False, True), 24, 'the same track with planks laid in it, to walk across', 'sideways')

    L = Layer(128, 128, 205)
    st = Stones(L)
    rows(L, st, [32, 32, 32, 32], 30, 50, 1.4, 1.6)
    j, cs = stones_of('Concrete')
    shade(L, st.D, st.ID, st.n, cs, j, rim=2.0, wob=1.0)
    cracks(L, st.specs, 0.2, j, CON[3])
    pits(L, st.D, 60, j, CON[3])
    K.save('platform-slabs', L, 16, 'the floor of the platform: big concrete slabs')

    def platform_edge(seed, top):
        """The edge of the platform: a row of pale stones, then the white line to stand behind."""
        L = Layer(128, 20, seed, wrap=(True, False))
        st = Stones(L)
        y_stones, y_line = (6.5, 17) if top else (13.5, 3)
        p = L.rng.uniform(0, 20)
        while p < 128 + 20:
            bw = L.rng.uniform(24, 38)
            st.box(p + bw / 2, y_stones, bw - 1.3, 12.2, 1.6)
            p += bw
        j, cs = stones_of('Pale stone')
        m = shade(L, st.D, st.ID, st.n, cs, None, rim=1.8, wob=0.8)
        L.a = np.where(np.abs(L.Y - y_stones) < 6.6, 1.0, L.a)          # joints between the stones, but nothing outside the row
        L.rgb = np.where(((np.abs(L.Y - y_stones) < 6.6) & (m < 0.5))[..., None], rgb(j), L.rgb)
        paint = (np.abs(L.Y - y_line) < 2.1) & worn(L, 6, 3, 0.86)
        L.paint(paint, patches(L, [WHITE[2], WHITE[1], WHITE[3]], 7, 4, [0.6, 0.8]))
        return L

    K.save('platform-edge-top', platform_edge(206, True), 16, 'the edge of the platform when the track is beyond it: edge stones, then the white line', 'sideways')
    K.save('platform-edge-bottom', platform_edge(207, False), 16, 'the edge of the platform when the track is in front of it', 'sideways')

    L = Layer(128, 28, 208, wrap=(True, False))
    st = Stones(L)
    courses(L, st, False, [14, 14], 22, 40, 1.3, 1.4)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[1]], BASE[0], rim=1.6, wob=0.8)
    band(L, -2, 0, 130, 3.2, BASE[0], 0.55)                              # the shade under the edge stones
    tint(L, 1 - 0.1 * (L.noise(9, 5) > 0.6) * (L.Y > 18))
    K.save('platform-wall', L, 12, 'the side of the platform, seen from the track', 'sideways')

    def gravel_edge(seed, top):
        L = Layer(128, 20, seed, wrap=(True, False))
        v = L.Y if top else 20 - L.Y
        gravel(L, TB, 1.2, see_through=True, dens=ramp(v, 2, 14))
        return L

    K.save('gravel-edge-top', gravel_edge(209, True), 12, 'the ragged far edge of a gravel bed, laid over the ground beside it', 'sideways')
    K.save('gravel-edge-bottom', gravel_edge(210, False), 12, 'the ragged near edge of a gravel bed', 'sideways')
    L = Layer(40, 24, 211, wrap=(False, False))
    r = np.hypot((L.X - 20) / 20, (L.Y - 12) / 12)
    gravel(L, TB, 0.9, see_through=True, dens=1 - ramp(r, 0.2, 0.85))
    K.save('gravel-spill', L, 12, 'a few stones that have rolled off the gravel bed', 'no')
    K.save('weeds-a', tuft(212, 18, 15, 8), 8, 'a weed between the sleepers', 'no')
    K.save('weeds-b', tuft(213, 24, 17, 11), 8, 'a wider weed', 'no')
    K.fn = dict(track=track)
    return K


# ---------------------------------------------------------------- 2. streets
def kit_street(root):
    K = Kit(root, 'street', 32)
    ROAD, WHITE, BASE = PAL['Road'], PAL['White paint'], PAL['Stone base']

    L = Layer(128, 128, 301)
    fill(L, ROAD[1])
    specks(L, 900, [ROAD[2], ROAD[0], ROAD[2], ROAD[3]], 0.35, 0.8, 0.75)
    for i in range(3):                                                # places where the road was mended
        x, y, w, h = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(16, 30), L.rng.uniform(10, 18)
        band(L, x, y, x + w, y + h, ROAD[2], 0.8, 2.5)
        band(L, x + 1, y + 1, x + w - 1, y + h - 1, ROAD[0], 0.55, 2.0)
        specks(L, 0, [ROAD[3]])
    for i in range(5):
        crack_line(L, L.rng.uniform(5, 120), L.rng.uniform(5, 90), L.rng.uniform(10, 26), ROAD[0], ROAD[3], L.rng.rand() < 0.5)
    K.save('road', L, 12, 'the road: asphalt with mended places and cracks')

    L = Layer(128, 128, 302)                                           # bricks laid in a herringbone
    st = Stones(L)
    for j in range(16):
        for i in range(16):
            d = (i - j) % 4
            if d == 0:
                st.box(8 * i + 8, 8 * j + 4, 16 - 1.1, 8 - 1.1, 1.2)
            elif d == 3:
                st.box(8 * i + 4, 8 * j + 8, 8 - 1.1, 16 - 1.1, 1.2)
    j_, cs = stones_of('Paving brick')
    shade(L, st.D, st.ID, st.n, cs, j_, rim=1.4, wob=0.8, moss=L.noise(12, 51) * 0.5)
    pits(L, st.D, 40, j_, PAL['Paving brick'][3])
    K.save('paving-herringbone', L, 16, 'a pavement of bricks laid in a herringbone')

    K.save('kerb-across', stone_row(BASE, 128, 10, False, 28, 42, 303), 10, 'kerb stones along a road that runs left to right', 'sideways')
    K.save('kerb-along', stone_row(BASE, 128, 10, True, 28, 42, 304), 10, 'kerb stones along a road that runs up and down', 'up and down')
    K.save('kerb-corner', stone_row(BASE, 10, 10, False, 10, 10, 305), 8, 'one kerb stone for a corner', 'no')

    def gutter(seed, upright):
        L = Layer(16 if upright else 128, 128 if upright else 16, seed, wrap=(not upright, upright))
        st = Stones(L)
        courses(L, st, upright, [8, 8], 8, 13, 1.2, 1.5)
        j, cs = stones_of('Setts')
        shade(L, st.D, st.ID, st.n, cs, j, rim=1.5, wob=0.9)
        return L

    K.save('gutter-across', gutter(306, False), 12, 'two rows of setts between the kerb and the road', 'sideways')
    K.save('gutter-along', gutter(307, True), 12, 'two rows of setts between the kerb and the road', 'up and down')

    def paint_piece(w, h, seed, where, wrap=(False, False), cell=6, cut=0.9):
        """White road paint, worn through in places."""
        L = Layer(w, h, seed, wrap=wrap)
        L.paint(where(L) & worn(L, cell, 3, cut), patches(L, [WHITE[2], WHITE[1], WHITE[3]], 8, 4, [0.55, 0.8]))
        return L

    K.save('road-line-across', paint_piece(128, 5, 308, lambda L: (L.X % 128 < 76) & (np.abs(L.Y - 2.5) < 2.2), (True, False), 2.5, 0.93), 6, 'the white line down the middle of a road that runs left to right', 'sideways')
    K.save('road-line-along', paint_piece(5, 128, 309, lambda L: (L.Y % 128 < 76) & (np.abs(L.X - 2.5) < 2.2), (False, True), 2.5, 0.93), 6, 'the white line down the middle of a road that runs up and down', 'up and down')
    K.save('zebra-across', paint_piece(128, 96, 310, lambda L: (L.X % 32 > 3) & (L.X % 32 < 19) & (L.Y > 3) & (L.Y < 93), (True, False)), 6, 'a crossing over a road that runs left to right', 'sideways')
    K.save('zebra-along', paint_piece(96, 128, 311, lambda L: (L.Y % 32 > 3) & (L.Y % 32 < 19) & (L.X > 3) & (L.X < 93), (False, True)), 6, 'a crossing over a road that runs up and down', 'up and down')

    for name, seed, w, h, down in (('road-crack-a', 312, 24, 44, True), ('road-crack-b', 313, 48, 22, False)):
        L = Layer(w, h, seed, wrap=(False, False))
        crack_line(L, 12 if down else 3, 3 if down else 11, (h if down else w) - 8, ROAD[0], ROAD[3], down)
        crack_line(L, 12 if down else 20, 18 if down else 11, 12, ROAD[0], ROAD[3], not down)
        K.save(name, L, 4, 'a crack in the road', 'no')

    L = Layer(30, 62, 314, wrap=(False, False))                       # a hopscotch drawn in chalk
    def chalk(x0, y0, x1, y1):
        for a, b, c, d in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
            L.stroke(a, b, c, d, 1.0, WHITE[3])
    for i, (cx, cy) in enumerate(((15, 55), (15, 45), (9, 35), (21, 35), (15, 25), (9, 15), (21, 15), (15, 6))):
        chalk(cx - 5, cy - 5, cx + 5, cy + 5)
    L.a = L.a * (worn(L, 4, 5, 0.9))
    K.save('hopscotch', L, 4, 'a hopscotch drawn in chalk on the pavement', 'no')
    K.fn = dict(paint_piece=paint_piece)
    return K


# ---------------------------------------------------------------- 3. buildings
def kit_buildings(root):
    K = Kit(root, 'buildings', 32)
    GLASS, BASE, ROOF, WOOD, GREEN, BRASS, RED, WHITE, LEAF = PAL['Glass'], PAL['Stone base'], PAL['Roof tile'], PAL['Wood'], PAL['Green paint'], PAL['Brass'], PAL['Signal red'], PAL['White paint'], PAL['Leaves']
    CREAM = PAL['Plaster cream']

    def brick(name, mortar, seed):
        L = Layer(128, 128, seed)
        st = Stones(L)
        for r in range(16):
            for i in range(8):
                w = 16
                st.box(i * 16 + 8 + (8 if r % 2 else 0) + L.rng.uniform(-0.3, 0.3), r * 8 + 4, w - 1.2, 8 - 1.2, 0.8)
        a, b, c, d = PAL[name]
        shade(L, st.D, st.ID, st.n, [b, c, c, c, d, c, b, a], mortar, rim=1.3, light=0.07, dark=0.11, tone=0.03, wob=0.6, blotch=0.7, shadow=0.9)
        tint(L, 1 - 0.05 * (L.noise(24, 61) > 0.62) + 0.03 * (L.noise(30, 62) > 0.7))      # weather: darker and lighter reaches of wall
        pits(L, st.D, 40, a, d)
        return L

    K.save('brick-red', brick('Red brick', PAL['Pale stone'][1], 401), 16, 'the walls of the station')
    K.save('brick-yellow', brick('Yellow brick', PAL['Pale stone'][3], 402), 16, 'walls of houses and the cafe')

    def plaster(name, seed):
        a, b, c, d = PAL[name]
        L = Layer(64, 64, seed)
        fill(L, patches(L, [c, d], 18, 1, [0.66]))
        for i in range(26):                                            # the marks of the trowel
            x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 64)
            band(L, x, y, x + L.rng.uniform(3, 8), y + L.rng.uniform(0.9, 1.5), [b, d][i % 2], 0.55, 0.5)
        specks(L, 30, [b, a], 0.4, 0.8, 0.5)
        crack_line(L, L.rng.uniform(10, 50), L.rng.uniform(4, 30), L.rng.uniform(10, 18), a, d)
        return L

    for i, name in enumerate(('cream', 'rose', 'green', 'blue')):
        K.save(f'plaster-{name}', plaster(f'Plaster {name}', 403 + i), 8, 'a painted house wall')

    L = Layer(128, 32, 407)
    st = Stones(L)
    courses(L, st, False, [16, 16], 26, 44, 1.4, 1.5)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[3]], BASE[0], rim=1.8, wob=0.9, moss=L.noise(14, 51) * 0.52)
    pits(L, st.D, 30, BASE[0], BASE[3])
    K.save('stone-base', L, 12, 'the stone foot of a wall, one metre tall')

    L = Layer(64, 48, 408)                                             # roof tiles: each row lies over the one below it
    rows_ = [(r, 48 - 12 * (r + 1)) for r in range(4)] + [(0, 36)]
    for n, (r, top) in enumerate(rows_):
        for shadow in (True, False):
            st = Stones(L)
            for i in range(4):
                st.box(i * 16 + 8 + (8 if r % 2 else 0), top + 8 + (1.6 if shadow else 0), 15.0, 17.5, 5.0)
            if n == len(rows_) - 1:
                st.D = np.where(L.Y > 6, 9.0, st.D)                   # only the part of the bottom row that hangs over the top of the picture
            if shadow:
                L.paint(np.clip(0.5 - st.D * S, 0, 1), rgb(ROOF[0]))
            else:
                shade(L, st.D, st.ID, st.n, [ROOF[1], ROOF[2], ROOF[2], ROOF[3], ROOF[2]], None, rim=2.2, light=0.1, dark=0.18, tone=0.04, wob=0.5, blotch=0.8)
    K.save('roof-tiles', L, 12, 'a tiled roof')

    def boards(name, seed, w=64, h=64, bw=16, across=False, blotch=0.8):
        a, b, c, d = PAL[name]
        L = Layer(w, h, seed)
        n = (h if across else w) // bw
        v = L.Y if across else L.X
        st = Stones(L)
        st.ID = np.floor(v / bw).astype(int) + 1                       # boards with no ends: they run right through the picture
        st.D = np.abs(v % bw - bw / 2) - (bw - 1.0) / 2
        st.n = n + 1
        shade(L, st.D, st.ID, st.n, [b, c, c, b], a, rim=1.3, light=0.08, dark=0.14, tone=0.035, wob=0.3, blotch=blotch, shadow=0.9)
        for i in range(int(w * h / 110)):                              # the grain
            if across:
                x, y = L.rng.uniform(0, w), L.rng.randint(0, n) * bw + L.rng.uniform(2, bw - 2)
                L.stroke(x, y, x + L.rng.uniform(4, 12), y, 0.7, [a, d][i % 3 == 0], 0.35)
            else:
                x, y = L.rng.randint(0, n) * bw + L.rng.uniform(2, bw - 2), L.rng.uniform(0, h)
                L.stroke(x, y, x, y + L.rng.uniform(4, 12), 0.7, [a, d][i % 3 == 0], 0.35)
        return L

    K.save('boards-green', boards('Green paint', 409), 10, 'painted boards: the kiosk, sheds, shutters')
    K.save('boards-brown', boards('Wood', 410), 10, 'bare boards: fences, sheds')

    L = Layer(64, 10, 411, wrap=(True, False))
    fill(L, CREAM[2])
    band(L, -2, 0, 66, 2.2, CREAM[3]); band(L, -2, 6.5, 66, 8.5, CREAM[1]); band(L, -2, 8.5, 66, 10, CREAM[0])
    for x in range(0, 64, 8):
        band(L, x + 1, 3.2, x + 5, 6.5, CREAM[3]); band(L, x + 5, 3.2, x + 6, 6.5, CREAM[0])
    K.save('cornice', L, 6, 'a moulding under the roof, or between two floors', 'sideways')

    def window(seed, shutters):
        w = 60 if shutters else 36
        L = Layer(w, 54, seed, wrap=(False, False))
        x0 = (w - 36) / 2
        band(L, x0, 0, x0 + 36, 48, CREAM[1], 1, 1.0)                  # the frame
        band(L, x0, 0, x0 + 35, 47, CREAM[3], 1, 1.0)
        band(L, x0 + 3, 3, x0 + 33, 45, GLASS[0])
        band(L, x0 + 4, 4, x0 + 33, 45, GLASS[1])
        gx, gy = L.X - x0, L.Y
        inside = (gx > 4) & (gx < 33) & (gy > 4) & (gy < 45)
        L.paint(inside & (np.abs(gx + gy - 34) < 5), rgb(GLASS[2]))    # the sky in the glass
        L.paint(inside & (np.abs(gx + gy - 22) < 1.5), rgb(GLASS[3]))
        L.paint(inside & (gy < 11 + 2.2 * np.sin(gx * 0.8)), rgb(CREAM[1]))                      # a curtain behind it
        L.paint(inside & (gy < 11 + 2.2 * np.sin(gx * 0.8)) & (gy > 8.8 + 2.2 * np.sin(gx * 0.8)), rgb(CREAM[0]))
        band(L, x0 + 17, 3, x0 + 19, 45, CREAM[3]); band(L, x0 + 19, 3, x0 + 19.8, 45, CREAM[0])      # the bars
        band(L, x0 + 3, 17, x0 + 33, 19, CREAM[3]); band(L, x0 + 3, 19, x0 + 33, 19.8, CREAM[0])
        band(L, x0 - 2, 47, x0 + 38, 52, BASE[3], 1, 0.8); band(L, x0 - 2, 50.5, x0 + 38, 52.5, BASE[1], 1, 0.5)   # the sill
        if shutters:
            for sx in (0.5, x0 + 36.5):
                band(L, sx, 1, sx + 11, 47, GREEN[0], 1, 0.6)
                band(L, sx + 0.8, 1.8, sx + 10.2, 46.2, GREEN[2], 1, 0.6)
                for y in np.arange(4, 45, 3):
                    band(L, sx + 2, y, sx + 9, y + 1.4, GREEN[1]); band(L, sx + 2, y + 1.4, sx + 9, y + 2, GREEN[3], 0.8)
        return L

    K.save('window', window(412, False), 12, 'a window, to lay on a wall', 'no')
    K.save('window-shutters', window(413, True), 14, 'a window with shutters', 'no')

    def door(seed, name):
        a, b, c, d = PAL[name]
        L = Layer(44, 78, seed, wrap=(False, False))
        band(L, 0, 0, 44, 74, BASE[1], 1, 1.5)                          # the stone surround
        band(L, 0, 0, 43, 73, BASE[3], 1, 1.5)
        band(L, 5, 5, 39, 74, a)
        band(L, 6, 6, 38, 74, c)
        for px0, py0, px1, py1, glass in ((9, 9, 21, 30, True), (23, 9, 35, 30, True), (9, 34, 21, 52, False), (23, 34, 35, 52, False), (9, 56, 35, 70, False)):
            band(L, px0, py0, px1, py1, a, 1, 0.6)                      # sunk panels: dark at the top left, light at the bottom right
            band(L, px0 + 1, py0 + 1, px1, py1, d, 1, 0.6)
            band(L, px0 + 1, py0 + 1, px1 - 1, py1 - 1, GLASS[1] if glass else b, 1, 0.5)
            if glass:
                gx, gy = L.X - px0, L.Y - py0
                L.paint((gx > 1) & (gx < px1 - px0 - 1) & (gy > 1) & (gy < py1 - py0 - 1) & (np.abs(gx + gy - 14) < 2.2), rgb(GLASS[2]))
        L.dot(33.5, 44, 1.5, BRASS[2]); L.dot(33.2, 43.7, 0.7, BRASS[3])
        band(L, -1, 73, 45, 78, BASE[3], 1, 0.8); band(L, -1, 76.5, 45, 78, BASE[1], 1, 0.4)       # the step
        return L

    K.save('door-green', door(414, 'Green paint'), 14, 'a painted door with its stone surround and step', 'no')
    K.save('door-brown', door(415, 'Wood'), 14, 'a wooden door', 'no')

    L = Layer(64, 36, 416, wrap=(True, False))                         # an awning: striped cloth with a scalloped edge
    cloth = (L.Y < 29) | (np.hypot((L.X % 8) - 4, L.Y - 29) < 4)
    stripe = (L.X % 16) < 8
    colr = np.where(stripe[..., None], rgb(RED[2]), rgb(WHITE[2]))
    colr = np.where((L.Y < 3)[..., None], np.where(stripe[..., None], rgb(RED[3]), rgb(WHITE[3])), colr)
    colr = np.where((L.Y > 26)[..., None], np.where(stripe[..., None], rgb(RED[1]), rgb(WHITE[0])), colr)
    L.paint(cloth, colr)
    tint(L, 1 - 0.04 * (L.noise(7, 2) > 0.6))
    K.save('awning-red', L, 8, 'a striped awning over a shop or the kiosk', 'sideways')

    L = Layer(48, 64, 417, wrap=(False, False))                        # ivy hanging down a wall
    st = Stones(L)
    dens = (1 - ramp(L.Y, 8, 60)) * (1 - ramp(np.abs(L.X - 24 + (L.noise(20, 1) - 0.5) * 20), 6, 22))
    for i in range(420):
        x, y = L.rng.uniform(2, 46), L.rng.uniform(2, 62)
        if L.rng.rand() < dens[int(y * S), int(x * S)]:
            s = L.rng.uniform(3.2, 5.2)
            st.box(x, y, s, s * 0.85, s * 0.4, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [LEAF[1], LEAF[2], LEAF[2], LEAF[3], LEAF[0]], None, rim=1.2, light=0.12, dark=0.22, tone=0.04, wob=0.5, blotch=0.4)
    K.save('ivy', L, 10, 'ivy growing down a wall', 'no')
    K.fn = dict(brick=brick, plaster=plaster, boards=boards, window=window, door=door)
    return K


# ---------------------------------------------------------------- 4. inside the rooms
def kit_inside(root):
    K = Kit(root, 'inside', 64)
    TILE, BOARD, CARPET, PAPER, WOOD, INK, EARTH = PAL['Floor tile'], PAL['Floor boards'], PAL['Carpet'], PAL['Wallpaper'], PAL['Wood'], PAL['Ink and paper'], PAL['Earth']
    JOINT = PAL['Paving brick'][0]

    L = Layer(64, 64, 501)                                             # floor tiles: cream and rose in a chequer
    fill(L, JOINT)
    for parity, cs, speck in ((0, [TILE[2], TILE[3], TILE[2]], [TILE[1], TILE[3], TILE[0]]), (1, [TILE[0], TILE[1], TILE[1]], [TILE[2], TILE[0], JOINT])):
        st = Stones(L)
        for j in range(2):
            for i in range(2):
                if (i + j) % 2 == parity:
                    st.box(i * 32 + 16, j * 32 + 16, 31, 31, 1.0)
        m = shade(L, st.D, st.ID, st.n, cs, None, rim=2.0, light=0.05, dark=0.08, tone=0.015, wob=0.4, blotch=0.22)
        specks(L, 90, speck, 0.5, 1.1, 0.6, where=m > 0.9)
    K.save('floor-tiles', L, 16, 'the floor of the ticket office: tiles half a metre wide')

    def boards(name, seed, w, h, bw, lengths, across=False, joint=None, grain=1.0):
        """Boards with ends: each row of boards is cut at different places."""
        a, b, c, d = PAL[name]
        L = Layer(w, h, seed)
        st = Stones(L)
        n = (h if across else w) // bw
        run = w if across else h
        for i in range(n):
            p = L.rng.uniform(0, run)
            for ln in lengths[i % len(lengths)]:
                ln = ln * run
                st.box(*((p + ln / 2, i * bw + bw / 2, ln - 0.9, bw - 0.9) if across else (i * bw + bw / 2, p + ln / 2, bw - 0.9, ln - 0.9)), 0.6)
                for e in (p + 2.2, p + ln - 2.2):                       # two nails at each end
                    for o in (bw * 0.28, bw * 0.72):
                        st.specs.append(('nail',) + ((e, i * bw + o) if across else (i * bw + o, e)))
                p += ln
        nails = [s_[1:] for s_ in st.specs if s_[0] == 'nail']
        shade(L, st.D, st.ID, st.n, [b, c, c, d, c], joint or a, rim=1.4, light=0.06, dark=0.1, tone=0.025, wob=0.35, blotch=0.25, shadow=0.92)
        for i in range(int(w * h / 90 * grain)):
            k = L.rng.randint(0, n) * bw + L.rng.uniform(2, bw - 2)
            q = L.rng.uniform(0, run)
            ln = L.rng.uniform(5, 16)
            L.stroke(*((q, k, q + ln, k) if across else (k, q, k, q + ln)), 0.7, [a, b, d][i % 3], 0.4)
        for x, y in nails:
            L.dot(x, y, 0.75, a, 0.9)
        return L

    K.save('floor-boards', boards('Floor boards', 502, 64, 128, 16, [[0.6, 0.4], [0.35, 0.65], [0.5, 0.5], [0.7, 0.3]]), 12, 'a floor of boards that run away from the player')

    L = Layer(64, 64, 503)                                             # carpet: a quiet diamond pattern
    fill(L, CARPET[1])
    for cx in (0, 32, 64):
        for cy in (0, 32, 64):
            for k in range(4):
                a, b = [(0, -14), (14, 0), (0, 14), (-14, 0)][k], [(14, 0), (0, 14), (-14, 0), (0, -14)][k]
                if -16 < cx < 80 and -16 < cy < 80:
                    L.stroke(cx + a[0], cy + a[1], cx + b[0], cy + b[1], 1.5, CARPET[3], 0.9)
    for cx, cy in ((0, 0), (32, 32), (16, 16), (48, 48), (48, 16), (16, 48), (32, 0), (0, 32)):
        L.dot(cx, cy, 2.6, CARPET[3]); L.dot(cx, cy, 1.3, CARPET[0])
    tint(L, 1 + 0.025 * np.where((L.Y.astype(int) % 2) == 0, 1, -1))   # the weave
    K.save('carpet', L, 10, 'a carpet or a runner')

    def carpet_edge(seed, upright):
        L = Layer(6 if upright else 64, 64 if upright else 6, seed, wrap=(not upright, upright))
        v = L.X if upright else L.Y
        fill(L, CARPET[0])
        L.paint((v > 1.5) & (v < 3), rgb(CARPET[3]))
        L.paint(v > 4.5, rgb(CARPET[2]))
        return L

    K.save('carpet-edge-across', carpet_edge(504, False), 4, 'the woven edge of a carpet', 'sideways')
    K.save('carpet-edge-along', carpet_edge(505, True), 4, 'the woven edge of a carpet', 'up and down')

    L = Layer(64, 64, 506)                                             # wallpaper: stripes and a small flower
    fill(L, PAPER[2])
    for x0 in (4, 36):
        L.paint((L.X > x0) & (L.X < x0 + 12), rgb(PAPER[1]))
        L.paint(((L.X > x0 - 0.2) & (L.X < x0 + 1.2)) | ((L.X > x0 + 10.8) & (L.X < x0 + 12.2)), rgb(PAPER[0]))
    for x, y0 in ((26, 8), (58, 24)):
        for y in (y0, y0 + 32):
            L.stroke(x, y + 2, x, y + 9, 1.0, PAPER[0])
            L.stroke(x, y + 6, x - 3, y + 4, 1.0, PAPER[0]); L.stroke(x, y + 6, x + 3, y + 4, 1.0, PAPER[0])
            for ax, ay in ((-2, 0), (2, 0), (0, -2), (0, 2)):
                L.dot(x + ax, y + ay, 1.5, PAL['Plaster rose'][1])
            L.dot(x, y, 1.1, PAL['Plaster rose'][3])
    K.save('wallpaper', L, 10, 'the upper part of the walls; one metre wide')

    def panel(seed, w, h, rail):
        """Wooden panelling: a frame with a sunk field and a raised middle. rail adds the moulding along the top."""
        L = Layer(w, h, seed)
        top = 16 if rail else 0
        fill(L, WOOD[0])
        band(L, 0.6, top + 0.6, w - 0.6, h - 0.6, WOOD[2], 1, 0.8)
        band(L, 0.6, top + 0.6, w - 1.6, h - 1.6, WOOD[3], 1, 0.8)      # light along the top and left of the frame
        band(L, 1.8, top + 1.8, w - 1.6, h - 1.6, WOOD[2], 1, 0.6)
        band(L, 9, top + 9, w - 9, h - 9, WOOD[3], 1, 1.0)              # the sunk field: dark at its top left, light at its bottom right
        band(L, 9, top + 9, w - 10.5, h - 10.5, WOOD[0], 1, 1.0)
        band(L, 10.5, top + 10.5, w - 10.5, h - 10.5, WOOD[1], 1, 0.8)
        band(L, 15, top + 15, w - 15, h - 15, WOOD[1], 1, 1.0)          # the raised middle
        band(L, 15, top + 15, w - 16.4, h - 16.4, WOOD[3], 1, 1.0)
        band(L, 16.4, top + 16.4, w - 16.4, h - 16.4, WOOD[2], 1, 0.8)
        for i in range(int(w * h / 150)):
            x, y = L.rng.uniform(18, w - 19), L.rng.uniform(top + 18, h - 28)
            L.stroke(x, y, x + L.rng.uniform(-0.6, 0.6), y + L.rng.uniform(5, 12), 0.8, [WOOD[1], WOOD[3]][i % 2], 0.4)
        if rail:
            band(L, -2, 0, w + 2, 16, WOOD[0])
            band(L, -2, 1, w + 2, 8, WOOD[2]); band(L, -2, 1, w + 2, 3, WOOD[3])
            band(L, -2, 9.5, w + 2, 15, WOOD[1]); band(L, -2, 9.5, w + 2, 11, WOOD[2])
        return L

    K.save('wall-panelling', panel(507, 64, 96, True), 12, 'the lower part of the walls, a metre and a half tall', 'sideways')
    K.save('counter-front', panel(508, 64, 64, False), 12, 'the front of a counter, one metre tall')

    L = Layer(128, 32, 509, wrap=(True, False))                        # the top of a counter, seen from above and in front
    fill(L, np.where((tnoise_wide(L, 42, 3.5, 2) > 0.62)[..., None], rgb(WOOD[3]), rgb(WOOD[2])))
    for i in range(40):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(4, 24)
        L.stroke(x, y, x + L.rng.uniform(8, 24), y + L.rng.uniform(-0.5, 0.5), 0.8, [WOOD[1], WOOD[3]][i % 3 == 0], 0.45)
    band(L, -2, 0, 130, 2.5, WOOD[3]); band(L, -2, 24, 130, 26, WOOD[3]); band(L, -2, 26, 130, 32, WOOD[1]); band(L, -2, 30.5, 130, 32, WOOD[0])
    K.save('counter-top', L, 10, 'the top of a counter; the player side is at the bottom', 'sideways')

    L = Layer(128, 24, 510, wrap=(True, False))
    fill(L, np.where((tnoise_wide(L, 42, 3.5, 2) > 0.62)[..., None], rgb(WOOD[2]), rgb(WOOD[1])))
    for i in range(26):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(2, 14)
        L.stroke(x, y, x + L.rng.uniform(8, 20), y, 0.8, WOOD[0], 0.4)
    band(L, -2, 15, 130, 22, WOOD[2]); band(L, -2, 15, 130, 16.6, WOOD[3]); band(L, -2, 22, 130, 24, WOOD[0])
    K.save('shelf-board', L, 10, 'a shelf seen from the front and a little from above', 'sideways')

    L = boards('Wood', 511, 64, 64, 16, [[1.0]], joint=WOOD[0])
    K.save('wall-boards', L, 10, 'dark boards on a wall, behind the shelves')

    L = Layer(64, 12, 512, wrap=(True, False))
    fill(L, WOOD[1]); band(L, -2, 0, 66, 1.6, WOOD[3]); band(L, -2, 1.6, 66, 3.4, WOOD[2]); band(L, -2, 10.4, 66, 12, WOOD[0])
    K.save('skirting', L, 6, 'the board along the foot of a wall', 'sideways')

    L = Layer(56, 32, 513, wrap=(False, False))                        # a door mat
    band(L, 1, 1, 55, 31, EARTH[0], 1, 2.0); band(L, 2.5, 2.5, 53.5, 29.5, EARTH[2], 1, 1.5)
    for y in np.arange(5, 28, 3):
        band(L, 5, y, 51, y + 1.4, EARTH[1])
    band(L, 5, 5, 6.6, 27.4, EARTH[3]); band(L, 49.4, 5, 51, 27.4, EARTH[3])
    K.save('door-mat', L, 6, 'a mat inside the door', 'no')

    L = Layer(40, 30, 514, wrap=(False, False))                        # tickets and slips of paper dropped on the floor
    for x, y, a_, w, h in ((11, 10, 0.4, 14, 8), (27, 19, -0.5, 13, 7), (24, 8, 1.2, 9, 5)):
        iy, ix, X, Y = L.win(x - 10, y - 10, x + 10, y + 10)
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x + 0.7, y + 0.7, w, h, 0.5, a_) * S, 0, 1), rgb(PAL['Paving brick'][0]))
        L.paint_win(iy, ix, np.clip(0.5 - sd_box(X, Y, x, y, w, h, 0.5, a_) * S, 0, 1), rgb(INK[2]))
        c_, s_ = np.cos(a_), np.sin(a_)
        for o in (-1.5, 1):
            L.stroke(x - c_ * w * 0.3 - s_ * o, y - s_ * w * 0.3 + c_ * o, x + c_ * w * 0.3 - s_ * o, y + s_ * w * 0.3 + c_ * o, 0.8, PAL['Signal red'][2] if o < 0 else PAL['Earth'][1], 0.8)
    K.save('papers', L, 8, 'tickets and slips of paper on the floor', 'no')
    K.fn = dict(boards=boards, panel=panel)
    return K


# ---------------------------------------------------------------- 5. park and garden
def kit_park(root):
    K = Kit(root, 'park', 32)
    LEAF, EARTH, PALE, WATER, WHITE, BASE, WOOD, GRASS, RED = PAL['Leaves'], PAL['Earth'], PAL['Pale stone'], PAL['Water'], PAL['White paint'], PAL['Stone base'], PAL['Wood'], PAL['Grass'], PAL['Signal red']

    def foliage(L, dens=None, n=None):
        st = Stones(L)
        for i in range(n or int(L.w * L.h / 9)):
            x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
            if dens is not None and L.rng.rand() > dens[int(y * S) % L.H, int(x * S) % L.W]:
                continue
            s = L.rng.uniform(3.5, 6.0)
            st.box(x, y, s, s * 0.85, s * 0.42, L.rng.uniform(-1, 1))
        shade(L, st.D, st.ID, st.n, [LEAF[1], LEAF[2], LEAF[2], LEAF[3], LEAF[1]], LEAF[0] if dens is None else None,
              rim=1.3, light=0.12, dark=0.22, tone=0.04, wob=0.5, blotch=0.5, shadow=0.85)
        return st

    L = Layer(128, 128, 601)
    foliage(L)
    K.save('leaves', L, 12, 'the top of a hedge or the crown of a tree')

    L = Layer(128, 40, 602, wrap=(True, False))
    foliage(L)
    tint(L, 1 + 0.07 * (L.Y < 7) - 0.12 * ramp(L.Y, 24, 40))
    band(L, -2, 37, 130, 40, LEAF[0], 0.7)
    K.save('hedge-front', L, 12, 'the side of a hedge, seen from the front', 'sideways')

    for name, seed, w, h in (('bush-a', 603, 44, 38), ('bush-b', 604, 30, 26)):
        L = Layer(w, h, seed, wrap=(False, False))
        r = np.hypot((L.X - w / 2) / (w / 2), (L.Y - h / 2) / (h / 2))
        L.paint(r < 0.78, rgb(LEAF[0]))
        foliage(L, 1 - ramp(r, 0.55, 0.95), int(w * h / 5))
        tint(L, 1 - 0.1 * ramp((L.X / w + L.Y / h), 1.1, 1.7))
        K.save(name, L, 10, 'a bush', 'no')

    L = Layer(128, 128, 605)                                           # bare earth
    fill(L, patches(L, [EARTH[1], EARTH[2]], 12, 1, [0.64]))
    L.paint(L.noise(7, 2) > 0.78, rgb(EARTH[0]))
    st = Stones(L)
    for i in range(260):
        s = L.rng.uniform(2.5, 5)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s, s * 0.8, s * 0.4, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [EARTH[1], EARTH[2], EARTH[2], EARTH[3]], None, rim=1.2, light=0.08, dark=0.14, tone=0.03, wob=0.5, blotch=0.3)
    specks(L, 160, [EARTH[0], EARTH[3]], 0.4, 0.8, 0.6)
    K.save('earth', L, 12, 'bare soil: flower beds, under trees')

    L = Layer(128, 128, 606)                                           # a path of fine gravel
    fill(L, PALE[2])
    specks(L, 1500, [PALE[1], PALE[3], PALE[1], PALE[3], PALE[0]], 0.45, 1.0, 0.8)
    st = Stones(L)
    for i in range(240):
        s = L.rng.uniform(2.0, 3.8)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s, s * 0.8, s * 0.4, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [PALE[1], PALE[3], PALE[2]], None, rim=1.0, light=0.08, dark=0.14, wob=0.4, blotch=0.2)
    K.save('gravel-path', L, 12, 'a park path of fine pale gravel')

    L = Layer(64, 64, 607)                                             # a bed full of flowers
    fill(L, patches(L, [EARTH[1], EARTH[0]], 9, 1, [0.6]))
    spots = [(L.rng.uniform(0, 64), L.rng.uniform(0, 64)) for i in range(70)]
    for x, y in spots:
        for dx in (-2.4, 2.4):
            L.stroke(x, y + 1.5, x + dx, y + L.rng.uniform(-0.6, 1.0), 1.5, LEAF[1 + (int(x) % 2)])
    for i, (x, y) in enumerate(spots):
        petal, heart = [(RED[2], '#F6D23A'), ('#F6D23A', PAL['Brass'][1]), ('#FFFFFF', '#F6D23A'), (RED[3], '#FFFFFF')][i % 4]
        for ax, ay in ((-1.5, 0), (1.5, 0), (0, -1.5), (0, 1.5)):
            L.dot(x + ax, y + ay, 1.2, petal)
        L.dot(x, y, 0.95, heart)
    K.save('flower-bed', L, 14, 'a bed full of flowers')

    L = Layer(128, 128, 608)                                           # water with small ripples
    n = tnoise_wide(L, 26, 5, 3)
    colr = np.where((n > 0.6)[..., None], rgb(WATER[2]), np.where((n < 0.27)[..., None], rgb(WATER[0]), rgb(WATER[1])))
    fill(L, colr)
    for i in range(46):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        L.stroke(x, y, x + L.rng.uniform(3, 8), y, 1.0, WATER[3], 0.9)
    K.save('water', L, 8, 'the water of a pond or a fountain')

    L = Layer(64, 44, 609, wrap=(True, False))                         # a white picket fence
    for i in range(6):
        x = i * 64 / 6 + 2
        for y, c in ((14, WHITE[1]), (30, WHITE[1])):                  # the two rails behind the pickets
            band(L, x - 3, y, x + 9, y + 3.5, c); band(L, x - 3, y + 3.5, x + 9, y + 4.5, WHITE[0])
    for i in range(6):
        x = i * 64 / 6 + 2
        band(L, x, 5, x + 6.4, 44, WHITE[2], 1, 0.4)
        band(L, x + 4.8, 5, x + 6.4, 44, WHITE[0], 1, 0.3)
        band(L, x, 5, x + 1.2, 44, WHITE[3], 1, 0.3)
        iy, ix, X, Y = L.win(x - 1, -1, x + 8, 7)
        L.paint_win(iy, ix, np.clip(0.5 - ((np.abs(X - x - 3.2) + (5.5 - Y) * 0.8) - 3.2) * S, 0, 1) * (Y < 5.5), rgb(WHITE[2]))
    K.save('fence-picket', L, 6, 'a white picket fence, seen from the front', 'sideways')

    for name, seed, w, h in (('rock-a', 610, 34, 26), ('rock-b', 611, 22, 18)):
        L = Layer(w, h, seed, wrap=(False, False))
        st = Stones(L)
        st.box(w / 2, h / 2 + 1, w - 6, h - 7, min(w, h) * 0.32, L.rng.uniform(-0.25, 0.25))
        if w > 30:
            st.box(w * 0.72, h * 0.7, w * 0.36, h * 0.4, 4, 0.3)
        moss = ramp(1 - (L.X / w + L.Y / h) / 2, 0.45, 0.75) * 0.5 + L.noise(8, 4) * 0.6
        shade(L, st.D, st.ID, st.n, [BASE[2], BASE[3], BASE[2]], None, rim=4.0, light=0.16, dark=0.3, wob=1.6, blotch=1.0, moss=moss)
        K.save(name, L, 10, 'a rock with moss on it', 'no')

    L = Layer(52, 22, 612, wrap=(False, False))                        # a fallen log
    band(L, 3, 4, 46, 19, WOOD[0], 1, 6)
    band(L, 3.8, 4.8, 45.2, 18.2, WOOD[1], 1, 5.5)
    band(L, 5, 5, 44, 10, WOOD[2], 0.9, 2.5)
    for i in range(9):
        x = L.rng.uniform(8, 38)
        L.stroke(x, L.rng.uniform(7, 16), x + L.rng.uniform(3, 8), L.rng.uniform(7, 16), 0.8, WOOD[0], 0.6)
    L.dot(44, 11.5, 6.6, WOOD[1]); L.dot(44, 11.5, 5.4, WOOD[3]); L.dot(44, 11.5, 3.2, WOOD[2]); L.dot(44, 11.5, 1.3, WOOD[3])
    K.save('log', L, 8, 'a fallen log', 'no')

    L = Layer(26, 22, 613, wrap=(False, False))                        # a tree stump
    L.dot(13, 12.5, 9.6, WOOD[0]); L.dot(13, 11, 9.2, WOOD[1]); L.dot(13, 10.4, 7.8, WOOD[3]); L.dot(13, 10.4, 5.4, WOOD[2]); L.dot(13, 10.4, 3.2, WOOD[3]); L.dot(13, 10.4, 1.2, WOOD[2])
    K.save('stump', L, 8, 'a tree stump', 'no')

    L = Layer(30, 24, 614, wrap=(False, False))                        # lily pads
    for x, y, r in ((9, 9, 6.2), (20, 15, 5.4), (21, 5.5, 3.4)):
        L.dot(x + 0.6, y + 0.8, r, WATER[0])
        L.dot(x, y, r, LEAF[2]); L.dot(x - 1, y - 1, r * 0.55, LEAF[3], 0.9)
        L.stroke(x, y, x + r, y + r * 0.5, 1.4, WATER[1])
    for ax, ay in ((-1.6, 0), (1.6, 0), (0, -1.6), (0, 1.6)):
        L.dot(9 + ax, 9 + ay, 1.3, '#FFFFFF')
    L.dot(9, 9, 1.0, '#F6D23A')
    K.save('lily-pads', L, 8, 'lily pads for the pond', 'no')
    K.fn = dict(foliage=foliage)
    return K


def tnoise_wide(L, cell_x, cell_y, k):
    """Blotches that are wider than they are tall, for ripples."""
    from ground import tnoise
    cx, cy = max(1, round(L.w / cell_x)), max(1, round(L.h / cell_y))
    r = np.random.RandomState(L.seed * 31 + k).rand(cy, cx)
    fx, fy = (np.arange(L.W) + 0.5) / L.W * cx, (np.arange(L.H) + 0.5) / L.H * cy
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    x0, y0, x1, y1 = x0 % cx, y0 % cy, (x0 + 1) % cx, (y0 + 1) % cy
    top = r[np.ix_(y0, x0)] * (1 - tx)[None, :] + r[np.ix_(y0, x1)] * tx[None, :]
    bot = r[np.ix_(y1, x0)] * (1 - tx)[None, :] + r[np.ix_(y1, x1)] * tx[None, :]
    return top * (1 - ty)[:, None] + bot * ty[:, None]


KITS = {'track': kit_track, 'street': kit_street, 'buildings': kit_buildings, 'inside': kit_inside, 'park': kit_park}

if __name__ == '__main__':
    for name in sys.argv[2:] or KITS:
        KITS[name](sys.argv[1]).close()
