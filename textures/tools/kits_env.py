# Paints the kits for the places the minigames are in: snow (with a wooden lodge), a beach and a desert. Painted in
# the same way and to the same standard as the other kits (ground.py, kits.py): four times finer and averaged, a
# few colours from palette/palette.json, light from the top left, overlay pieces with pixels there or not there.
# Only surfaces of the place: ground, walls, roofs, and flat things that lie on the ground or hang on a wall. Whole
# things such as a sun umbrella or a cactus are models and get their textures when the model is made.
# Usage: python3 kits_env.py <textures folder> [snow] [beach] [desert]
import sys
import numpy as np
from ground import Layer, Stones, shade, pits, rows, PAL, rgb, mix, sd_box, S, ramp
from kits import Kit, col, fill, patches, specks, band, tint, crack_line, courses, tnoise_wide


# ---------------------------------------------------------------- shared tools
def ripples(L, period, light, dark, warp=7.0, k=5, strength=0.6, cut=0.62):
    """Wind or water ripples that run left to right: a light crest and a dark trough, bent by soft blotches."""
    r = np.sin((L.Y + (L.noise(22, k) - 0.5) * warp * 2 + (L.noise(9, k + 1) - 0.5) * warp) * 6.28318 / period)
    gap = L.noise(14, k + 2) > 0.3                                     # ripples die out here and there
    L.paint((r > cut) & gap, mix(L.rgb, col(light)[None, None, :], strength))
    L.paint((r < -cut - 0.1) & gap, mix(L.rgb, col(dark)[None, None, :], strength))


def ragged(L, side, inner=15, outer=3, far=28, k=1):
    """Where an edge piece is there: solid at its inner side, breaking up towards its outer side."""
    size = L.h if side in ('top', 'bottom') else L.w
    v = {'top': L.Y, 'bottom': size - L.Y, 'left': L.X, 'right': size - L.X}[side]
    dens = ramp(v, outer, inner) * (1 - 0.8 * ramp(v, far - 6, far))
    return (dens * 1.05 + (L.noise(4, k) - 0.5) * 0.8 + (L.noise(9, k + 1) - 0.5) * 0.5) > 0.5


def blob(L, k=1, fill_share=0.62):
    """A round patch with a ragged rim, for a piece that lies on its own."""
    r = np.hypot((L.X - L.w / 2) / (L.w / 2), (L.Y - L.h / 2) / (L.h / 2))
    return ((1 - ramp(r, fill_share * 0.4, fill_share * 2.1)) * 1.05 + (L.noise(4, k) - 0.5) * 0.7 + (L.noise(8, k + 1) - 0.5) * 0.4) > 0.5


def thick(L, mask, base, lit, shaded, depth=4):
    """Paints a layer that has some thickness: its top left rim is lit and its bottom right rim is shaded."""
    colr = np.array(np.broadcast_to(base, (L.H, L.W, 3)), float)
    colr[mask & ~np.roll(np.roll(mask, depth, 0), depth, 1)] = col(lit)
    colr[mask & ~np.roll(np.roll(mask, -depth, 0), -depth, 1)] = col(shaded)
    L.paint(mask, colr)


def edges(K, name, painter, seed, what, over, size=28):
    """The four ragged edges of a ground, to lay over the ground beside it."""
    for i, side in enumerate(('top', 'bottom', 'left', 'right')):
        flat = side in ('top', 'bottom')
        L = Layer(128 if flat else size, size if flat else 128, seed + i, wrap=(flat, not flat))
        painter(L, ragged(L, side, inner=15 if size <= 28 else size * 0.6, far=size, k=1 + i))
        K.save(f'{name}-edge-{side}', L, 10, f'the ragged {side} edge of {what}, laid over {over}', 'sideways' if flat else 'up and down')


def corners(K, name, painter, seed, what, over, size=28):
    """The four ragged corners that go with those edges, for a patch that ends on all sides: each is a quarter round."""
    for i, which in enumerate(('tl', 'tr', 'bl', 'br')):
        L = Layer(size, size, seed + i, wrap=(False, False))
        u = size - np.hypot(L.X - (L.w if which[1] == 'l' else 0), L.Y - (L.h if which[0] == 't' else 0))      # how far in from the round outer side
        dens = ramp(u, 3, 15 if size <= 28 else size * 0.6) * (1 - 0.8 * ramp(u, size - 6, size))
        painter(L, (dens * 1.05 + (L.noise(4, 5 + i) - 0.5) * 0.8 + (L.noise(9, 6 + i) - 0.5) * 0.5) > 0.5)
        long = {'tl': 'top left', 'tr': 'top right', 'bl': 'bottom left', 'br': 'bottom right'}[which]
        K.save(f'{name}-corner-{which}', L, 10, f'the ragged {long} corner of {what}, where two of its edges meet, laid over {over}', 'no')


def planks(rmp, seed, w=64, h=64, bw=16, across=False, blotch=0.8, knots=0, wrap=(True, True)):
    """Boards with no ends, side by side: each its own tone, grain, and here and there a knot."""
    a, b, c, d = rmp
    L = Layer(w, h, seed, wrap=wrap)
    n = (h if across else w) // bw
    v = L.Y if across else L.X
    st = Stones(L)
    st.ID = np.floor(v / bw).astype(int) + 1
    st.D = np.abs(v % bw - bw / 2) - (bw - 1.0) / 2
    st.n = n + 1
    shade(L, st.D, st.ID, st.n, [b, c, c, b], a, rim=1.3, light=0.08, dark=0.14, tone=0.04, wob=0.3, blotch=blotch, shadow=0.9)
    for i in range(int(w * h / 100)):
        if across:
            x, y = L.rng.uniform(0, w), L.rng.randint(0, n) * bw + L.rng.uniform(2, bw - 2)
            L.stroke(x, y, x + L.rng.uniform(4, 12), y, 0.7, [a, d][i % 3 == 0], 0.35)
        else:
            x, y = L.rng.randint(0, n) * bw + L.rng.uniform(2, bw - 2), L.rng.uniform(0, h)
            L.stroke(x, y, x, y + L.rng.uniform(4, 12), 0.7, [a, d][i % 3 == 0], 0.35)
    for i in range(knots):
        x, y = L.rng.uniform(3, w - 3), L.rng.uniform(3, h - 3)
        L.dot(x, y, 1.7, a, 0.8); L.dot(x - 0.3, y - 0.3, 0.8, b, 0.9)
    return L


def tuft(rmp, seed, w=20, h=18, n=11, lean=0.0):
    """A tuft of long blades painted from the side. It stands up on the ground."""
    L = Layer(w, h, seed, wrap=(False, False))
    bx, by = w / 2, h - 2.5
    L.dot(bx, by - 0.5, 3.0, rmp[0])
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
        a = (i / (n - 1) - 0.5) * 2.0 + L.rng.uniform(-0.1, 0.1) + lean
        ln = (h - 6) * (1 - 0.35 * abs(i / (n - 1) - 0.5) * 2) * L.rng.uniform(0.85, 1.0)
        tx, ty = bx + np.sin(a) * ln, by - np.cos(a) * ln
        mx, my = bx + np.sin(a) * ln * 0.55, by - np.cos(a) * ln * 0.55
        L.stroke(bx + np.sin(a) * 1.5, by, mx, my, 2.2, rmp[1])
        L.stroke(mx, my, tx, ty, 1.5, rmp[1])
        L.stroke(bx + np.sin(a) * 1.5 - 0.5, by - 1, mx - 0.5, my, 1.1, rmp[2])
        L.stroke(mx - 0.4, my, tx, ty, 0.9, rmp[3])
    return L


def bush(rmp, seed, w=26, h=22, n=9):
    """A dry bush of bare twigs, painted from the side. It stands up on the ground."""
    L = Layer(w, h, seed, wrap=(False, False))
    bx, by = w / 2, h - 2

    def twig(x, y, a, ln, wd, depth):
        x1, y1 = x + np.sin(a) * ln, y - np.cos(a) * ln
        L.stroke(x, y, x1, y1, wd, rmp[0 if depth == 0 else 1])
        L.stroke(x - 0.4, y - 0.2, x1 - 0.4, y1 - 0.2, wd * 0.45, rmp[2 if depth == 0 else 3], 0.9)
        if depth < 2:
            for s in (-1, 1):
                twig(x1, y1, a + s * L.rng.uniform(0.35, 0.8), ln * L.rng.uniform(0.55, 0.75), max(0.9, wd * 0.7), depth + 1)
    for i in range(n):
        twig(bx + L.rng.uniform(-1.5, 1.5), by, (i / (n - 1) - 0.5) * 2.2 + L.rng.uniform(-0.15, 0.15), (h - 8) * L.rng.uniform(0.4, 0.55), 1.6, 0)
    return L


def prints(rmp, seed, w=20, h=64, step=16, long=9.0, wide=4.2):
    """A trail of footprints that runs up and down."""
    L = Layer(w, h, seed, wrap=(False, True))
    for i in range(h // step):
        x, y = w / 2 + (3.6 if i % 2 else -3.6), i * step + step / 2
        for cy, rr, ln in ((y - 1.2, wide, long * 0.62), (y + long * 0.42, wide * 0.8, long * 0.3)):     # sole and heel
            iy, ix, X, Y = L.win(x - 5, cy - 6, x + 5, cy + 6)
            d = sd_box(X, Y, x, cy, rr, ln, rr * 0.48)
            L.paint_win(iy, ix, np.clip(0.5 - d * S, 0, 1), col(rmp[0]))
            L.paint_win(iy, ix, np.clip(0.5 - (d + 0.9) * S, 0, 1) * (X + Y > x + cy - 0.5), col(rmp[1]))
    return L


def cloth(w, h, seed, pattern, fringe, fold=0.05, shade_col='#6A7A8A'):
    """A towel or a rug lying on the ground. pattern(L) gives the colour of every point of the cloth."""
    L = Layer(w, h, seed, wrap=(False, False))
    f = 3 if fringe is not None else 1
    wob = (L.noise(9, 1) - 0.5) * 1.6
    d = sd_box(L.X + wob, L.Y + (L.noise(11, 2) - 0.5) * 1.2, w / 2, h / 2, w - 2, h - 2 * f, 0.8)
    body = d < 0
    colr = pattern(L)
    fo = L.noise(10, 3)                                                # soft folds: a lit side and a shaded side
    colr = np.clip(colr * (1 + fold * ((fo > 0.6).astype(float) - (fo < 0.34)))[..., None], 0, 1)
    colr = np.where(((d > -1.1) & (L.X + L.Y > (w + h) / 2))[..., None], mix(colr, rgb(shade_col)[None, None, :], 0.28), colr)
    L.paint(body, colr)
    if fringe is not None:
        for x in np.arange(2.0, w - 1.5, 2.0):
            for y0, y1 in ((f + 0.3, 0.6), (h - f - 0.3, h - 0.6)):
                L.stroke(x + wob[int(y0 * S) % L.H, int(x * S) % L.W], y0, x + L.rng.uniform(-0.5, 0.5), y1, 0.9, fringe)
    return L


def voronoi(L, n, joint, seed):
    """Cuts the layer into n ragged plates: for every point how far it is inside its plate, and which plate."""
    r = np.random.RandomState(seed)
    px, py = r.uniform(0, L.w, n), r.uniform(0, L.h, n)
    d1, d2, ident = np.full((L.H, L.W), 1e9), np.full((L.H, L.W), 1e9), np.zeros((L.H, L.W), int)
    for i in range(n):
        dx = np.abs(L.X - px[i]); dx = np.minimum(dx, L.w - dx)
        dy = np.abs(L.Y - py[i]); dy = np.minimum(dy, L.h - dy)
        d = np.hypot(dx, dy)
        nearer = d < d1
        d2 = np.where(nearer, d1, np.minimum(d2, d))
        ident[nearer] = i + 1
        d1 = np.where(nearer, d, d1)
    return joint / 2 - (d2 - d1) / 2, ident


def log_end(L, x, y, r, rmp, rings=2):
    """The sawn end of a log: bark round it, rings, a crack."""
    L.dot(x + 0.5, y + 0.6, r + 0.4, rmp[0])
    L.dot(x, y, r, rmp[1])
    L.dot(x - 0.2, y - 0.2, r - 1.1, rmp[3])
    for i in range(rings):
        rr = (r - 1.6) * (i + 1) / (rings + 0.6)
        for a in np.arange(0, 6.28, 0.5 / max(rr, 0.6)):
            L.dot(x + np.cos(a) * rr, y + np.sin(a) * rr, 0.42, rmp[2], 0.8)
    a = L.rng.uniform(0, 6.28)
    L.stroke(x, y, x + np.cos(a) * (r - 1.8), y + np.sin(a) * (r - 1.8), 0.7, rmp[1], 0.8)
    L.dot(x, y, 0.7, rmp[1])


def snow_cap(L, SNOW, y0, y1, x0=None, x1=None, k=6, lumps=1.4):
    """Snow lying on top of something, between y0 and y1 (its underside is wavy and shaded)."""
    wav = (L.noise(6, k) - 0.5) * 2 * lumps
    m = (L.Y > y0 - 0.2 + wav * 0.3) & (L.Y < y1 + wav)
    if x0 is not None:
        m &= (L.X > x0) & (L.X < x1)
    colr = np.array(np.broadcast_to(rgb(SNOW[2]), (L.H, L.W, 3)), float)
    colr[L.Y < y0 + (y1 - y0) * 0.45 + wav * 0.5] = rgb(SNOW[3])
    colr[m & ~np.roll(m, -4, 0)] = rgb(SNOW[0])                        # the shaded underside
    L.paint(m, colr)


# ---------------------------------------------------------------- 1. snow, with a wooden lodge
def kit_snow(root):
    K = Kit(root, 'snow', 32)
    SNOW, ICE, LOG, BASE, RAIL, EARTH, GRASS, DRY, GLASS, BRASS, RED, LEAF = (PAL[n] for n in (
        'Snow', 'Ice', 'Log', 'Stone base', 'Rail', 'Earth', 'Grass', 'Dry grass', 'Glass', 'Brass', 'Signal red', 'Leaves'))

    def snow_ground(L, k=0):
        small = min(L.w, L.h) < 64                                     # a small piece gets smaller drifts
        n = L.noise(9 if small else 26, 1 + k)
        colr = np.where((n > 0.6)[..., None], rgb(SNOW[3]), np.where((n < 0.3)[..., None], mix(rgb(SNOW[2]), rgb(SNOW[1]), 0.5), rgb(SNOW[2])))
        return np.where(((L.noise(5 if small else 9, 2 + k) > 0.7) & (n < 0.55))[..., None], rgb(SNOW[1]), colr)      # soft hollows

    def snow_field(L, k=0):                                            # calm: long soft drifts, no blotches
        n = tnoise_wide(L, 38, 12, 1 + k)
        return np.where((n > 0.6)[..., None], rgb(SNOW[3]), np.where((n < 0.26)[..., None], mix(rgb(SNOW[2]), rgb(SNOW[1]), 0.4), rgb(SNOW[2])))

    L = Layer(128, 128, 701)
    fill(L, snow_field(L))
    ripples(L, 64, SNOW[3], mix(rgb(SNOW[2]), rgb(SNOW[1]), 0.5), 5, strength=0.5, cut=0.86)
    specks(L, 160, [SNOW[3], SNOW[3], SNOW[1]], 0.4, 0.7, 0.8)
    K.save('snow', L, 8, 'fresh snow, calm: the plain ground of the snow place')

    L = Layer(128, 128, 750)                                           # deep snow nobody has walked in: the wind has combed it
    fill(L, snow_field(L, 3))
    ripples(L, 128 / 9, SNOW[3], SNOW[1], 8, strength=0.7, cut=0.5)
    specks(L, 200, [SNOW[3], SNOW[1]], 0.4, 0.7, 0.8)
    K.save('snow-deep', L, 8, 'deep untouched snow with wind drifts: the fields away from the paths')

    L = Layer(128, 128, 702)                                           # snow that many feet have pressed flat
    fill(L, patches(L, [SNOW[2], SNOW[1], mix(rgb(SNOW[1]), rgb(SNOW[0]), 0.5)], 10, 1, [0.5, 0.74]))
    st = Stones(L)
    for i in range(210):
        s_ = L.rng.uniform(3, 6)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s_, s_ * 0.6, s_ * 0.28, L.rng.uniform(-0.6, 0.6))
    shade(L, st.D, st.ID, st.n, [SNOW[1], SNOW[2], SNOW[2]], None, rim=1.1, light=0.05, dark=0.08, tone=0.01, hue=0.004, wob=0.5, blotch=0.15)
    specks(L, 240, [SNOW[0], SNOW[3]], 0.4, 0.8, 0.6)
    K.save('snow-packed', L, 8, 'trodden snow: a path, a yard, a ski run')

    L = Layer(128, 128, 703)                                           # the ice of a frozen lake
    n = tnoise_wide(L, 30, 12, 3)
    fill(L, np.where((n > 0.62)[..., None], rgb(ICE[2]), np.where((n < 0.28)[..., None], rgb(ICE[0]), rgb(ICE[1]))))
    for i in range(7):
        crack_line(L, L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(18, 50), ICE[3], ICE[0], down=i % 2 == 0)
    for i in range(34):                                                # scratches from skates
        x, y, a = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(-0.5, 0.5)
        ln = L.rng.uniform(5, 14)
        L.stroke(x, y, x + np.cos(a) * ln, y + np.sin(a) * ln, 0.8, ICE[3], 0.7)
    L.paint((L.noise(5, 7) > 0.8), rgb(SNOW[2]))                       # snow blown over it
    K.save('ice', L, 10, 'the ice of a frozen lake or a skating rink')

    L = Layer(128, 128, 704)                                           # thawing: earth and old grass come through
    fill(L, patches(L, [EARTH[1], EARTH[2], EARTH[0]], 9, 1, [0.5, 0.8]))
    for i in range(170):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        for dx in (-1.6, 0, 1.6):
            L.stroke(x, y, x + dx + L.rng.uniform(-0.5, 0.5), y - L.rng.uniform(2.4, 4.2), 1.0, [DRY[1], DRY[2], GRASS[0]][i % 3])
    thick(L, (L.noise(13, 4) * 0.7 + L.noise(5, 5) * 0.3) > 0.44, snow_ground(L), SNOW[3], SNOW[0], 3)
    K.save('snow-thawing', L, 12, 'snow that is melting away: earth and old grass show through')

    edges(K, 'snow', lambda L, m: thick(L, m, snow_ground(L), SNOW[3], SNOW[0]), 710, 'the snow', 'a road, a floor or the ice beside it')
    for name, size, seed in (('snow-patch-small', 22, 715), ('snow-patch-large', 44, 716)):
        L = Layer(size, size, seed, wrap=(False, False))
        thick(L, blob(L), snow_ground(L), SNOW[3], SNOW[0], 3)
        K.save(name, L, 8, 'a patch of snow left lying', 'no')

    L = Layer(56, 34, 717, wrap=(False, False))                        # a heap of shovelled snow
    r = np.hypot((L.X - 28) / 26, (L.Y - 18) / 14)
    m = (r + (L.noise(7, 1) - 0.5) * 0.3) < 0.95
    hgt = np.clip(1 - r, 0, 1)
    colr = np.where((hgt > 0.5 + (L.noise(6, 2) - 0.5) * 0.3)[..., None], rgb(SNOW[3]), rgb(SNOW[2]))
    colr = np.where(((L.X - 28) * 0.5 + (L.Y - 18) > 7 + (L.noise(5, 3) - 0.5) * 5)[..., None], rgb(SNOW[1]), colr)
    colr = np.where((m & ~np.roll(np.roll(m, -5, 0), -4, 1))[..., None], rgb(SNOW[0]), colr)
    L.paint(m, colr)
    for i in range(7):
        L.dot(L.rng.uniform(12, 44), L.rng.uniform(9, 26), L.rng.uniform(1.2, 2.2), SNOW[1 if i % 2 else 3], 0.8)
    K.save('snow-heap', L, 8, 'a heap of shovelled snow, seen from above', 'no')

    K.save('footprints-snow', prints([SNOW[0], SNOW[1]], 718), 4, 'a trail of footprints in the snow', 'up and down')

    L = Layer(24, 128, 719, wrap=(False, True))                        # the two grooves a pair of skis leaves
    for x in (6.5, 17.5):
        wx = x + (L.noise(30, 1) - 0.5) * 2.5
        L.paint(np.abs(L.X - wx) < 1.7, rgb(SNOW[1]))
        L.paint(np.abs(L.X - wx + 0.9) < 0.55, rgb(SNOW[0]))
        L.paint(np.abs(L.X - wx - 2.0) < 0.5, rgb(SNOW[3]))
    K.save('ski-tracks-along', L, 4, 'the tracks of a pair of skis, running up and down', 'up and down')

    L = Layer(128, 40, 720, wrap=(True, False))                        # the tracks of a sledge, running left to right
    for y in (10, 30):
        wy = y + (L.noise(30, 1) - 0.5) * 2.5
        L.paint(np.abs(L.Y - wy) < 1.6, rgb(SNOW[1]))
        L.paint(np.abs(L.Y - wy + 0.9) < 0.55, rgb(SNOW[0]))
        L.paint(np.abs(L.Y - wy - 1.9) < 0.5, rgb(SNOW[3]))
    K.save('sledge-tracks-across', L, 4, 'the tracks of a sledge, running left to right', 'sideways')

    L = Layer(64, 64, 721)                                             # a rock face with snow in its hollows
    st = Stones(L)
    courses(L, st, False, [14, 18, 12, 20], 14, 30, 1.2, 3.0)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[3]], BASE[0], rim=3.0, light=0.12, dark=0.2, tone=0.05, wob=2.2, blotch=0.8)
    for i in range(5):
        crack_line(L, L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(8, 18), BASE[0], BASE[3])
    gx, gy = np.roll(st.D, -1, 1) - np.roll(st.D, 1, 1), np.roll(st.D, -1, 0) - np.roll(st.D, 1, 0)
    up = -gy / (np.hypot(gx, gy) + 1e-6)
    thick(L, (st.D > -3.6) & (st.D < 0.8) & (up > 0.35) & (L.noise(6, 9) > 0.3), rgb(SNOW[2]), SNOW[3], SNOW[0], 2)   # snow on the ledges
    K.save('rock-snowy', L, 12, 'the surface of a rock with snow on its ledges')

    L = Layer(64, 64, 722)                                             # fir branches with snow on them
    st = Stones(L)
    for i in range(int(64 * 64 / 8)):
        s_ = L.rng.uniform(3.5, 6.5)
        st.box(L.rng.uniform(0, 64), L.rng.uniform(0, 64), s_, s_ * 0.5, s_ * 0.22, L.rng.uniform(-0.5, 0.5) + (0.5 if i % 2 else -0.5))
    shade(L, st.D, st.ID, st.n, [LEAF[0], LEAF[1], LEAF[0], PAL['Green paint'][1]], PAL['Green paint'][0], rim=1.2, light=0.12, dark=0.2, tone=0.04, wob=0.5, blotch=0.4, shadow=0.85)
    thick(L, (L.noise(9, 4) * 0.6 + L.noise(4, 5) * 0.4) > 0.56, rgb(SNOW[2]), SNOW[3], SNOW[0], 3)
    K.save('fir-snowy', L, 12, 'fir branches with snow on them: a hedge, or a tree when there is a model for it')

    K.save('dry-grass-a', tuft(DRY, 723, 20, 18, 9), 8, 'dry grass standing up out of the snow', 'no')
    K.save('dry-grass-b', tuft(DRY, 724, 26, 20, 12, 0.15), 8, 'a wider tuft of dry grass', 'no')

    # ---- the surfaces of the ground under and between the snow. A snow place is not one white floor: a cleared path of
    # stone, a lawn with frost on it, a frozen earth track, boards, ice, and the snow itself, each where it makes sense.
    def snow_on_ledges(L, D, k=9, share=0.3, deep=3.6):
        """Snow lying on the top left of every stone."""
        gx, gy = np.roll(D, -1, 1) - np.roll(D, 1, 1), np.roll(D, -1, 0) - np.roll(D, 1, 0)
        g = np.hypot(gx, gy) + 1e-6
        thick(L, (D > -deep) & (D < 0.9) & ((-gy - gx) / g > 0.5) & (L.noise(6, k) > share), rgb(SNOW[2]), SNOW[3], SNOW[0], 2)

    L = Layer(64, 64, 751)                                             # a path of stone slabs, swept: snow left in the joints and corners
    st = Stones(L)
    courses(L, st, False, [16, 16, 16, 16], 16, 30, 1.6, 1.6)
    shade(L, st.D, st.ID, st.n, [BASE[2], BASE[3], BASE[2], BASE[1]], SNOW[1], rim=1.6, light=0.07, dark=0.12, tone=0.04, wob=0.6, blotch=0.6)
    pits(L, st.D, 10, BASE[1], BASE[3])
    snow_on_ledges(L, st.D, share=0.45, deep=2.4)
    K.save('path-slabs-snowy', L, 12, 'a swept path of stone slabs with snow in the joints: the way to a door')

    L = Layer(64, 64, 752)                                             # small setts for a yard
    st = Stones(L)
    rows(L, st, [8] * 8, 7, 11, 1.3, 1.8)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[3]], SNOW[1], rim=1.3, light=0.08, dark=0.14, tone=0.05, wob=0.5, blotch=0.5)
    thick(L, (L.noise(9, 4) * 0.6 + L.noise(4, 5) * 0.4) > 0.68, rgb(SNOW[2]), SNOW[3], SNOW[0], 2)
    K.save('setts-snowy', L, 12, 'small setts with snow between them and in patches: a yard, a square')

    L = Layer(128, 128, 753)                                           # a lawn with frost on it
    hexc = lambda c: '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in c)
    FROST = [hexc(mix(rgb(c), rgb(SNOW[1]), t)) for c, t in ((GRASS[0], 0.2), (GRASS[1], 0.3), (GRASS[2], 0.4), (GRASS[3], 0.52))]
    fill(L, patches(L, [FROST[1], FROST[2], FROST[0]], 9, 1, [0.5, 0.8]))
    for i in range(520):                                               # blades with white tips
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        dx = L.rng.uniform(-1.2, 1.2)
        L.stroke(x, y, x + dx, y - L.rng.uniform(2.2, 3.8), 0.9, FROST[i % 2])
        L.dot(x + dx, y - 3.4, 0.55, [SNOW[3], SNOW[2], FROST[3]][i % 3])
    thick(L, (L.noise(11, 6) * 0.6 + L.noise(4, 7) * 0.4) > 0.66, rgb(SNOW[2]), SNOW[3], SNOW[0], 2)
    K.save('grass-frosty', L, 12, 'a lawn with frost on it and a little snow: where the sun reaches, or under a roof')

    L = Layer(128, 128, 754)                                           # a frozen earth track
    FE = [hexc(mix(rgb(c), rgb(ICE[0]), 0.22)) for c in EARTH]
    fill(L, patches(L, [FE[1], FE[2], FE[0]], 10, 1, [0.5, 0.8]))
    st = Stones(L)
    for i in range(70):                                                # frozen clods
        s_ = L.rng.uniform(2.5, 5.5)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s_, s_ * 0.7, s_ * 0.3, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [FE[1], FE[2], FE[3]], None, rim=1.1, light=0.1, dark=0.16, wob=0.5, blotch=0.3)
    for i in range(9):                                                 # puddles frozen to ice
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(2.4, 5)
        L.dot(x, y, r_ + 0.8, FE[0]); L.dot(x, y, r_, ICE[1]); L.dot(x - 0.6, y - 0.6, r_ * 0.55, ICE[2]); L.stroke(x - r_ * 0.5, y - r_ * 0.3, x, y - r_ * 0.5, 0.7, ICE[3])
    specks(L, 420, [SNOW[2], SNOW[1], FE[0]], 0.4, 0.8, 0.8)          # frost
    K.save('earth-frozen', L, 12, 'a frozen earth track with frost and iced puddles: where carts and sledges go')

    for name, across in (('snow-bank-across', True), ('snow-bank-along', False)):      # the ridge a shovel leaves beside a path
        L = Layer(128 if across else 20, 20 if across else 128, 755 + across, wrap=(across, not across))
        v = (L.Y if across else L.X) + (L.noise(9, 1) - 0.5) * 3
        m = np.abs(v - 10) < 7.5 + (L.noise(5, 2) - 0.5) * 2.5
        colr = np.where((v < 8.5)[..., None], rgb(SNOW[3]), np.where((v < 13.5)[..., None], rgb(SNOW[2]), rgb(SNOW[1])))
        colr = np.where(((L.noise(4, 3) > 0.7) & (v > 6))[..., None], rgb(SNOW[1]), colr)          # lumps
        colr = np.where((m & (v > 15.6))[..., None], rgb(SNOW[0]), colr)
        L.paint(m, colr)
        K.save(name, L, 6, 'the bank of shovelled snow beside a cleared path; it lies raised, with a shadow', 'sideways' if across else 'up and down')

    for name, upright in (('pond-rim-snowy-across', False), ('pond-rim-snowy-along', True)):      # rim stones round the ice
        L = Layer(12 if upright else 64, 64 if upright else 12, 757 + upright, wrap=(not upright, upright))
        st = Stones(L)
        courses(L, st, upright, [12], 9, 16, 1.0, 2.6)
        shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[3]], None, rim=2.0, light=0.12, dark=0.2, tone=0.05, wob=0.8, blotch=0.5)
        snow_on_ledges(L, st.D, share=0.35, deep=4.5)
        K.save(name, L, 10, 'rim stones with snow caps round a frozen pond; they lie raised, with a shadow', 'up and down' if upright else 'sideways')

    L = Layer(40, 72, 759, wrap=(False, False))                        # stepping stones through the snow
    st = Stones(L)
    for cx, cy, w_ in ((17, 12, 22), (24, 36, 24), (16, 60, 21)):
        st.box(cx, cy, w_, w_ * 0.72, w_ * 0.3, L.rng.uniform(-0.3, 0.3))
    shade(L, st.D, st.ID, st.n, [BASE[2], BASE[3], BASE[2]], None, rim=2.2, light=0.1, dark=0.2, tone=0.04, wob=1.0, blotch=0.5)
    snow_on_ledges(L, st.D, share=0.25, deep=5.5)
    K.save('stepping-stones-snowy', L, 10, 'three stepping stones with snow on them; they lie raised, with a shadow', 'no')

    # ---- the lodge
    def logs(seed, snowy=False):
        L = Layer(128, 64, seed)
        st = Stones(L)
        st.ID = np.floor(L.Y / 16).astype(int) + 1
        st.D = np.abs(L.Y % 16 - 8) - 7.3
        st.n = 5
        shade(L, st.D, st.ID, st.n, [LOG[1], LOG[2], LOG[2], LOG[1]], LOG[0], rim=6.5, light=0.16, dark=0.3, tone=0.05, wob=0.5, blotch=0.9, shadow=0.85)
        for i in range(90):                                            # grain, knots, the light along the top of each log
            x, y = L.rng.uniform(0, 128), L.rng.randint(0, 4) * 16 + L.rng.uniform(3, 13)
            L.stroke(x, y, x + L.rng.uniform(6, 18), y + L.rng.uniform(-0.4, 0.4), 0.7, [LOG[0], LOG[3]][i % 3 == 0], 0.4)
        for i in range(7):
            x, y = L.rng.uniform(0, 128), L.rng.randint(0, 4) * 16 + L.rng.uniform(5, 11)
            L.dot(x, y, 2.0, LOG[0], 0.85); L.dot(x - 0.3, y - 0.3, 1.0, LOG[1])
        for r_ in range(4):
            band(L, -2, r_ * 16 + 2.4, 130, r_ * 16 + 3.6, LOG[3], 0.45)
        if snowy:                                                      # snow blown into the grooves between the logs
            for r_ in range(4):
                m = (np.abs(L.Y - r_ * 16 - 0.3 + 16 * (L.Y > 60)) < 1.6 + (L.noise(7, 3) - 0.5) * 3.5) & (L.noise(16, 4 + r_) > 0.42)
                thick(L, m, rgb(SNOW[2]), SNOW[3], SNOW[0], 2)
        return L

    K.save('log-wall', logs(730), 12, 'the wall of the lodge: round logs half a metre thick, laid on each other')
    K.save('log-wall-snowy', logs(731, True), 14, 'the same wall with snow blown into the grooves')

    L = Layer(16, 64, 732, wrap=(False, True))                         # where two walls meet, the ends of the logs stick out
    fill(L, LOG[0])
    for r_ in range(4):
        log_end(L, 8, r_ * 16 + 8, 7.0, LOG)
    K.save('log-ends-along', L, 10, 'the sawn ends of the logs at a corner of the lodge, one over the other', 'up and down')

    K.save('lodge-boards', planks(LOG, 733, 64, 64, 8, knots=5), 10, 'upright boards: the gable of the lodge, a shed, a door')
    K.save('lodge-floor', planks(PAL['Floor boards'], 734, 64, 64, 16, across=True, knots=6), 10, 'the board floor of a porch or of the lodge, boards running left to right')

    def shingles(seed, snowy):
        n = 128 if snowy else 64                                       # the snowy one is larger, so its drifts do not repeat so soon
        L = Layer(n, n, seed)
        st = Stones(L)
        for r_ in range(n // 8):
            x = (r_ % 2) * 4 + L.rng.uniform(-1, 1)
            while x < n + 8:
                bw = L.rng.uniform(6.5, 9.5)
                st.box(x + bw / 2, r_ * 8 + 4.6, bw - 0.7, 9.4, 1.0)
                x += bw
        shade(L, st.D, st.ID, st.n, [LOG[1], LOG[2], LOG[1], PAL['Sleeper'][2]], LOG[0], rim=1.5, light=0.08, dark=0.2, tone=0.06, wob=0.3, blotch=0.8, shadow=0.8)
        for r_ in range(n // 8):
            band(L, -2, r_ * 8 + 7.2, n + 2, r_ * 8 + 8.3, LOG[0], 0.55)      # each row throws a shadow on the next
        if snowy:
            thick(L, (L.noise(14, 4) * 0.65 + L.noise(5, 5) * 0.35) > 0.5, np.where((L.noise(18, 6) > 0.5)[..., None], rgb(SNOW[3]), rgb(SNOW[2])), SNOW[3], SNOW[0], 4)
        return L

    K.save('roof-shingles', shingles(735, False), 12, 'a roof of wooden shingles')
    K.save('roof-shingles-snowy', shingles(736, True), 14, 'the same roof with snow lying on it')

    L = Layer(128, 128, 737)                                           # a roof under deep snow
    n = tnoise_wide(L, 34, 14, 2)
    fill(L, np.where((n > 0.58)[..., None], rgb(SNOW[3]), np.where((n < 0.3)[..., None], rgb(SNOW[1]), rgb(SNOW[2]))))
    specks(L, 120, [SNOW[3], SNOW[1]], 0.4, 0.8, 0.8)
    K.save('roof-snow', L, 6, 'a roof under deep snow')

    L = Layer(64, 26, 738, wrap=(True, False))                         # the snow that hangs over the edge of the roof, with icicles
    for i in range(15):
        x, ln = i * 64 / 15 + L.rng.uniform(-1.2, 1.2), L.rng.uniform(5, 17)
        L.stroke(x, 6, x, 6 + ln * 0.55, 2.2, ICE[1]); L.stroke(x, 6 + ln * 0.5, x, 6 + ln, 1.1, ICE[2])
        L.stroke(x - 0.5, 6, x - 0.5, 6 + ln * 0.7, 0.7, ICE[3])
    snow_cap(L, SNOW, 0, 7.5, k=3, lumps=1.8)
    K.save('icicles', L, 8, 'snow hanging over the edge of a roof, with icicles; hangs in front of the wall', 'sideways')

    L = Layer(128, 32, 739, wrap=(True, False))                        # the stone foot of the lodge
    st = Stones(L)
    courses(L, st, False, [11, 10, 11], 12, 24, 1.4, 2.6)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[2], BASE[3]], BASE[0], rim=2.2, light=0.1, dark=0.18, tone=0.05, wob=1.3, blotch=0.7)
    pits(L, st.D, 14, BASE[0], BASE[3])
    m = (L.Y > 26.5 + (L.noise(8, 4) - 0.5) * 5)                       # snow drifted against it
    thick(L, m, rgb(SNOW[2]), SNOW[3], SNOW[1], 3)
    K.save('stone-foot-snowy', L, 12, 'the stone foot of the lodge, one metre tall, with snow drifted against it', 'sideways')

    L = Layer(64, 64, 740)                                             # fieldstone: the chimney, a fireplace
    st = Stones(L)
    courses(L, st, False, [12, 10, 12, 9, 11, 10], 9, 20, 1.5, 3.0)
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[2], BASE[3], PAL['Edge stone'][1], BASE[2]], BASE[0], rim=2.4, light=0.1, dark=0.2, tone=0.05, wob=1.5, blotch=0.7)
    K.save('fieldstone', L, 12, 'round field stones in mortar: the chimney of the lodge')

    def window(seed):
        L = Layer(56, 56, seed, wrap=(False, False))
        x0 = 10
        for sx in (0.5, 45.5):                                         # shutters with a heart cut out
            band(L, sx, 3, sx + 10, 47, LOG[0], 1, 0.6); band(L, sx + 0.8, 3.8, sx + 9.2, 46.2, RED[1], 1, 0.6)
            band(L, sx + 0.8, 3.8, sx + 9.2, 5, RED[2]); band(L, sx + 4.6, 4, sx + 5.4, 46, RED[0])
            for hx in (-1.1, 1.1):
                L.dot(sx + 5 + hx, 23.4, 1.5, LOG[0])
            L.stroke(sx + 3.6, 24.2, sx + 5, 26.8, 1.2, LOG[0]); L.stroke(sx + 6.4, 24.2, sx + 5, 26.8, 1.2, LOG[0])
        band(L, x0, 2, x0 + 36, 48, LOG[0], 1, 1.0)                    # the frame
        band(L, x0, 2, x0 + 35, 47, LOG[3], 1, 1.0)
        band(L, x0 + 3, 5, x0 + 33, 45, LOG[0]); band(L, x0 + 4, 6, x0 + 33, 45, BRASS[2])      # lamp light inside
        gx, gy = L.X - x0, L.Y
        inside = (gx > 4) & (gx < 33) & (gy > 6) & (gy < 45)
        L.paint(inside & (np.hypot(gx - 18, gy - 30) < 11), rgb(BRASS[3]))
        L.paint(inside & (gy > 38 + 1.5 * np.sin(gx * 0.9)), rgb(BRASS[1]))
        edge = 5.5 + 3.5 * np.clip((gy - 6) / 20, 0, 1) * (gy < 26) + 0.8 * np.sin(gy * 1.1)                     # curtains, tied back
        L.paint(inside & ((gx < 4 + edge) | (gx > 33 - edge)), rgb(RED[2]))
        L.paint(inside & ((np.abs(gx - 4 - edge) < 0.7) | (np.abs(gx - 33 + edge) < 0.7)), rgb(RED[0]))
        band(L, x0 + 17, 5, x0 + 19, 45, LOG[3]); band(L, x0 + 19, 5, x0 + 19.8, 45, LOG[0])
        band(L, x0 + 3, 24, x0 + 33, 26, LOG[3]); band(L, x0 + 3, 26, x0 + 33, 26.8, LOG[0])
        for cx, cy in ((4, 24), (19, 24), (4, 45), (19, 45)):          # snow in the corners of the panes
            L.paint(inside & (gx - cx < 6.5) & (gx > cx) & (cy - gy < 6.5 - (gx - cx)) & (gy < cy), rgb(SNOW[2]))
        band(L, x0 - 2, 47, x0 + 38, 52, LOG[2], 1, 0.8); band(L, x0 - 2, 50.5, x0 + 38, 52.5, LOG[0], 1, 0.5)     # the sill
        snow_cap(L, SNOW, 44.6, 48.6, x0 - 2.5, x0 + 38.5, k=2, lumps=1.0)
        snow_cap(L, SNOW, 0, 3.4, x0 - 1, x0 + 37, k=3, lumps=0.9)
        return L

    K.save('lodge-window', window(741), 16, 'a window of the lodge with lamp light inside, shutters, and snow on the sill', 'no')

    L = Layer(44, 78, 742, wrap=(False, False))                        # the door of the lodge
    band(L, 0, 0, 44, 74, LOG[0], 1, 1.2); band(L, 0, 0, 43, 73, LOG[3], 1, 1.2)
    band(L, 4, 4, 40, 74, LOG[0])
    for i in range(5):
        c = [LOG[2], LOG[1], LOG[2], LOG[2], LOG[1]][i]
        band(L, 5 + i * 7, 5, 11.4 + i * 7, 74, c); band(L, 5 + i * 7, 5, 6 + i * 7, 74, LOG[3], 0.5)
    for y in (12, 60):                                                 # iron hinges
        band(L, 5, y, 30, y + 3, RAIL[0], 1, 1.0); band(L, 5, y, 29, y + 1.2, RAIL[1], 1, 0.5)
        for x in (8, 15, 22):
            L.dot(x, y + 1.6, 0.8, RAIL[2])
    band(L, 15, 24, 29, 40, LOG[0], 1, 0.6); band(L, 16, 25, 29, 40, BRASS[2], 1, 0.5)            # a small window with light
    band(L, 21.5, 24, 22.5, 40, LOG[1]); band(L, 15, 31.5, 29, 32.5, LOG[1])
    L.dot(35, 43, 1.8, RAIL[0]); L.dot(34.6, 42.6, 0.9, RAIL[2])
    band(L, -1, 73, 45, 78, BASE[3], 1, 0.8); band(L, -1, 76.5, 45, 78, BASE[1], 1, 0.4)
    snow_cap(L, SNOW, 70.5, 75, -1, 45, k=2, lumps=1.2)
    snow_cap(L, SNOW, -1, 2.6, 0, 44, k=3, lumps=0.8)
    K.save('lodge-door', L, 16, 'the plank door of the lodge, with iron hinges and snow on the step', 'no')

    L = Layer(64, 48, 743, wrap=(True, False))                         # firewood stacked against the wall, seen from the front
    band(L, -2, 4, 66, 48, LOG[0])
    for r_ in range(5):
        for i in range(8):
            rr = L.rng.uniform(3.6, 4.5)
            log_end(L, i * 8 + (4 if r_ % 2 else 0) + L.rng.uniform(-0.5, 0.5), 43.5 - r_ * 8.4, rr, [LOG[0], LOG[1], LOG[2], PAL['Floor boards'][2]], 1)
    snow_cap(L, SNOW, 0.5, 6.5, k=4, lumps=1.6)
    K.save('firewood-stack', L, 12, 'one face of a stack of firewood, with snow on top', 'sideways')

    L = Layer(64, 40, 744, wrap=(True, False))                         # a fence of posts and two rails
    for y in (12, 26):
        band(L, -2, y, 66, y + 4.5, LOG[1]); band(L, -2, y, 66, y + 1.2, LOG[3]); band(L, -2, y + 3.6, 66, y + 4.5, LOG[0])
    for x in (12, 44):
        band(L, x, 5, x + 6, 40, LOG[0], 1, 0.8); band(L, x, 5, x + 5, 40, LOG[2], 1, 0.8); band(L, x, 5, x + 1.4, 40, LOG[3])
    for y in (12, 26):
        snow_cap(L, SNOW, y - 2.6, y + 0.8, k=int(y), lumps=0.9)
    for x in (12, 44):
        snow_cap(L, SNOW, 1.5, 6.5, x - 1, x + 7, k=8, lumps=0.8)
    K.save('fence-rails-snowy', L, 10, 'a fence of posts and rails with snow on it, seen from the front; it stands', 'sideways')
    K.close()


# ---------------------------------------------------------------- 2. a beach
def kit_beach(root):
    K = Kit(root, 'beach', 32)
    SAND, WET, SEA, WHITE, DRY, BASE, RED, NAVY, BRASS, GREEN, LOG, ROCK = (PAL[n] for n in (
        'Beach sand', 'Wet sand', 'Sea', 'White paint', 'Dry grass', 'Stone base', 'Signal red', 'Button navy', 'Brass', 'Button green', 'Sleeper', 'Track bed'))

    def sand_ground(L, rmp, k=0):
        n = tnoise_wide(L, 28, 9, 3 + k)
        colr = np.where((n > 0.62)[..., None], rgb(rmp[3]), np.where((n < 0.28)[..., None], rgb(rmp[1]), rgb(rmp[2])))
        return colr

    L = Layer(128, 128, 801)
    fill(L, sand_ground(L, SAND))
    ripples(L, 16, SAND[3], SAND[1], 6, strength=0.55)
    specks(L, 620, [SAND[1], SAND[3], SAND[0], SAND[1]], 0.4, 0.8, 0.7)
    K.save('beach-sand', L, 8, 'dry sand: the ground of the beach')

    L = Layer(128, 128, 802)                                           # sand that many feet have churned up
    fill(L, sand_ground(L, SAND, 2))
    for i in range(150):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        r_ = L.rng.uniform(2.2, 4.2)
        L.dot(x + 0.9, y + 0.9, r_, SAND[3], 0.7); L.dot(x, y, r_, SAND[1], 0.8); L.dot(x + 0.5, y + 0.6, r_ * 0.6, SAND[0], 0.5)
    specks(L, 500, [SAND[1], SAND[3], SAND[0]], 0.4, 0.8, 0.7)
    K.save('beach-sand-trodden', L, 8, 'sand full of footprints: where people play and walk')

    L = Layer(128, 128, 803)
    fill(L, sand_ground(L, WET, 4))
    L.paint(tnoise_wide(L, 40, 7, 9) > 0.8, mix(rgb(WET[3]), rgb(SEA[3]), 0.3))      # the sky in the wet
    specks(L, 300, [WET[0], WET[3]], 0.4, 0.8, 0.6)
    K.save('beach-sand-wet', L, 8, 'dark wet sand, along the water')

    # ---- the sea is not one picture. It is layers, laid over each other at different depths (see the beach part of the
    # README): the sea bed at the bottom, over it the sheet of middle water and further out the sheet of deep water, each
    # with a ragged edge towards the beach so the layer under it shows through, then the net of light, and at the top the
    # glints and the foam. Seen at a slant the layers slide against each other, and that is what makes it look deep.
    DEEP, BED = PAL['Deep sea'], PAL['Sea bed']

    def bed_ground(L):
        n = tnoise_wide(L, 26, 10, 3)
        return np.where((n > 0.62)[..., None], rgb(BED[3]), np.where((n < 0.28)[..., None], rgb(BED[1]), rgb(BED[2])))

    L = Layer(128, 128, 804)                                           # 1. the bottom: sand seen through clear water
    fill(L, bed_ground(L))
    ripples(L, 12, BED[3], BED[1], 6, strength=0.6, cut=0.55)
    for i in range(16):                                                # stones and weed on the bottom
        x, y, r_ = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(1.6, 3.6)
        L.dot(x + 0.8, y + 0.9, r_, BED[0], 0.9); L.dot(x, y, r_, [SEA[1], '#5E9488', SEA[0]][i % 3]); L.dot(x - 0.5, y - 0.5, r_ * 0.45, BED[1], 0.8)
    L.paint((L.noise(9, 6) * 0.6 + L.noise(4, 7) * 0.4) > 0.72, mix(rgb(BED[0]), rgb(PAL['Cactus'][1]), 0.35))
    specks(L, 240, [BED[0], BED[3]], 0.4, 0.8, 0.7)
    K.save('sea-bed', L, 10, 'sea layer 1, the lowest: the sandy bottom seen through the water')

    def water(L, rmp, k=0):
        n = tnoise_wide(L, 34, 9, 3 + k)
        c = np.where((n > 0.62)[..., None], rgb(rmp[2]), np.where((n < 0.3)[..., None], rgb(rmp[0]), rgb(rmp[1])))
        return np.where(((tnoise_wide(L, 16, 4, 8 + k) > 0.72) & (n > 0.3))[..., None], rgb(rmp[3]), c)      # long light streaks

    def sheet_of(rmp, lit, shaded):
        def f(L, m):                                                   # the edge of the sheet is thin: a light rim, then its colour
            thick(L, m, water(L, rmp), lit, shaded, 3)
        return f

    for name, rmp, lit, shaded, seed, use in (
            ('sea-mid', [SEA[0], SEA[1], SEA[1], SEA[2]], SEA[3], SEA[1], 805, 'sea layer 2: the middle water, over the bed from a few metres out'),
            ('sea-deep', [DEEP[0], DEEP[1], DEEP[1], DEEP[2]], SEA[1], DEEP[0], 806, 'sea layer 3: the deep water, over the middle water further out')):
        L = Layer(128, 128, seed)
        fill(L, water(L, rmp))
        K.save(name, L, 8, use)
        edges(K, name, sheet_of(rmp, lit, shaded), seed + 40, 'that sheet of water', 'the layer below, so the layer below shows through its gaps', size=48)
        for i in range(2):                                             # loose pools of it, ahead of the edge
            L = Layer(40 + 24 * i, 26 + 10 * i, seed + 50 + i, wrap=(False, False))
            sheet_of(rmp, lit, shaded)(L, blob(L, 3))
            K.save(f'{name}-pool-{"ab"[i]}', L, 8, 'a loose pool of that sheet, to lay ahead of its edge', 'no')

    L = Layer(128, 128, 808)                                           # 4. the net the sunlight draws, just under the surface
    D, ident = voronoi(L, 22, 1.5, 808)
    warp = D + (L.noise(7, 2) - 0.5) * 1.1
    gaps = (L.noise(18, 3) * 0.6 + L.noise(6, 4) * 0.4) > 0.47
    L.paint((warp > 0) & gaps, rgb(SEA[3]))
    L.paint((warp > 0.62) & gaps & (L.noise(10, 5) > 0.55), rgb(WHITE[3]))                       # the knots of the net are the brightest
    K.save('sea-light-net', L, 4, 'sea layer 4: the net of sunlight, a little under the surface, over the shallow and the middle water; it may drift')

    L = Layer(128, 128, 809)                                           # the same over deep water: long slow swells
    for i in range(46):
        x, y, ln = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(8, 26)
        bend = L.rng.uniform(-1.2, 1.2)
        for j in range(int(ln)):
            L.dot(x + j, y + bend * np.sin(j / ln * 3.14), 0.9 + 0.5 * np.sin(j / ln * 3.14), [DEEP[3], SEA[1], DEEP[3]][i % 3])
    K.save('sea-swell', L, 4, 'sea layer 4 over deep water: long swells, a little under the surface; it may drift')

    L = Layer(128, 128, 810)                                           # 5. the surface: glints of sun
    for i in range(30):
        x, y, ln = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(2, 7)
        L.stroke(x, y, x + ln, y, 1.0, WHITE[3])
        if i % 3 == 0:
            L.stroke(x + 1.5, y + 1.6, x + ln - 0.5, y + 1.6, 0.8, SEA[3])
    K.save('sea-glints', L, 4, 'sea layer 5, the top: glints of sun on the surface; it may drift')

    def surf(seed, top):
        """Where the sea meets the sand: a band of wet sand and the foam of a wave, both with ragged sides."""
        L = Layer(128, 44, seed, wrap=(True, False))
        v = L.Y if top else 44 - L.Y                                   # 0 at the side of the sea
        wave = 5 * np.sin(L.X * 6.28318 / 128 * 2 + 1) + 3 * np.sin(L.X * 6.28318 / 128 * 5) + (L.noise(9, 1) - 0.5) * 5
        wet = (v > 12 + wave) & (v < 37 + wave * 0.4 + (L.noise(5, 2) - 0.5) * 7)
        L.paint(wet, np.where((v < 20 + wave)[..., None], rgb(WET[1]), np.where((L.noise(12, 3) > 0.6)[..., None], rgb(WET[3]), rgb(WET[2]))))
        foam = (v > 4 + wave + (L.noise(4, 4) - 0.5) * 4) & (v < 14.5 + wave) & ~((L.noise(3.2, 5) > 0.66) & (v < 10.5 + wave))
        L.paint(foam, np.where((v > 12.6 + wave)[..., None], rgb(WHITE[1]), np.where((L.noise(5, 6) > 0.5)[..., None], rgb(WHITE[3]), rgb(WHITE[2]))))
        L.paint((np.abs(v - 24 - wave * 0.8 - (L.noise(7, 7) - 0.5) * 4) < 0.8) & (L.noise(6, 8) > 0.45), rgb(WHITE[2]))   # the line the last wave left
        return L

    K.save('surf-top', surf(811, True), 10, 'the edge of the sea when the sea is beyond it: foam, then wet sand; laid over where sea and sand meet', 'sideways')
    K.save('surf-bottom', surf(812, False), 10, 'the edge of the sea when the sea is in front', 'sideways')

    L = Layer(128, 12, 813, wrap=(True, False))                        # a line of foam out on the water
    y = 6 + 2.2 * np.sin(L.X * 6.28318 / 64) + (L.noise(8, 1) - 0.5) * 3
    m = (np.abs(L.Y - y) < 2.4 + (L.noise(4, 2) - 0.5) * 2.6) & (L.noise(3, 3) < 0.72)
    L.paint(m, np.where((L.Y > y + 0.8)[..., None], rgb(SEA[3]), rgb(WHITE[3])))
    K.save('wave-foam', L, 4, 'the foam of a small wave, to lay on the sea', 'sideways')

    def sand_over(L, m):
        thick(L, m, sand_ground(L, SAND), SAND[3], SAND[0], 2)
        specks(L, int(L.w * L.h / 26), [SAND[1], SAND[3]], 0.4, 0.8, 0.7, where=m)

    edges(K, 'beach-sand', sand_over, 810, 'the sand', 'grass, a road or a board walk beside it')
    L = Layer(30, 30, 815, wrap=(False, False))
    sand_over(L, blob(L))
    K.save('beach-sand-patch', L, 8, 'sand blown onto a floor or a road', 'no')

    # ---- what lies on the sand
    def towel(name, seed, pattern, fringe, use, w=30, h=60):
        K.save(name, cloth(w, h, seed, pattern, fringe), 10, use + '; it lies on the sand', 'no')

    def stripes(cols, width, across=True, thin=None):
        def f(L):
            v = L.Y if across else L.X
            out = np.array([rgb(c) for c in cols])[(np.floor(v / width).astype(int)) % len(cols)]
            if thin:
                out = np.where((np.abs(v % width - width / 2) < 0.7)[..., None], rgb(thin), out)
            return out
        return f

    towel('towel-red-stripes', 820, stripes([RED[2], WHITE[3]], 5), WHITE[3], 'a beach towel with red stripes')
    towel('towel-blue', 821, lambda L: np.where(((L.Y < 9) | (L.Y > 51))[..., None], np.where(((L.Y % 4) < 2)[..., None], rgb(WHITE[3]), rgb(NAVY[2])), rgb(NAVY[3])), WHITE[2], 'a blue beach towel with striped ends')
    towel('towel-yellow-dots', 822, lambda L: np.where((np.hypot((L.X + 3.75 * (np.floor(L.Y / 7.5) % 2) * 2) % 7.5 - 3.75, L.Y % 7.5 - 3.75) < 1.7)[..., None], rgb(WHITE[3]), rgb(BRASS[2])), BRASS[3], 'a yellow beach towel with white dots')
    towel('towel-green-check', 823, lambda L: np.where((((L.X % 10) < 5) ^ ((L.Y % 10) < 5))[..., None], rgb(GREEN[3]), rgb(WHITE[3])), None, 'a green checked beach towel')
    towel('towel-sunset', 824, stripes([RED[3], PAL['Button orange'][2], BRASS[3], WHITE[3], PAL['Sea'][2], NAVY[3]], 10), WHITE[3], 'a beach towel striped like a sunset')
    K.save('straw-mat', cloth(28, 62, 825, lambda L: np.where(((L.X % 4) < 0.9)[..., None], rgb(DRY[1]), np.where(((L.Y % 2) < 0.9)[..., None], rgb(DRY[2]), rgb(DRY[3]))), None, 0.03, '#8A6E3A'), 8, 'a straw mat rolled out on the sand', 'no')
    K.save('picnic-blanket', cloth(64, 64, 826, lambda L: np.where((((L.X % 16) < 8) & ((L.Y % 16) < 8))[..., None], rgb(RED[1]), np.where((((L.X % 16) < 8) | ((L.Y % 16) < 8))[..., None], rgb(RED[3]), rgb(WHITE[3]))), None), 8, 'a red checked blanket, two metres square; it lies on the sand', 'no')

    L = Layer(26, 20, 830, wrap=(False, False))                        # shells
    for x, y, r_, c in ((7, 7, 3.6, WHITE[2]), (18, 12, 3.0, PAL['Plaster rose'][2]), (10, 15, 2.2, WHITE[3])):
        L.dot(x + 0.6, y + 0.7, r_, SAND[0], 0.8); L.dot(x, y, r_, c)
        for a in np.arange(-1.0, 1.01, 0.5):
            L.stroke(x, y + r_ * 0.8, x + np.sin(a) * r_ * 0.95, y + r_ * 0.8 - np.cos(a) * r_ * 1.6, 0.6, mix(rgb(c), rgb(WET[0]), 0.4), 0.8)
    K.save('shells', L, 8, 'sea shells on the sand', 'no')

    L = Layer(18, 18, 831, wrap=(False, False))                        # a starfish
    for i in range(5):
        a = i * 6.28318 / 5 - 1.57 + 0.2
        L.stroke(9.6, 9.7, 9.6 + np.cos(a) * 6.6, 9.7 + np.sin(a) * 6.6, 3.0, PAL['Button orange'][1])
    for i in range(5):
        a = i * 6.28318 / 5 - 1.57 + 0.2
        L.stroke(9, 9, 9 + np.cos(a) * 6.4, 9 + np.sin(a) * 6.4, 2.6, PAL['Button orange'][2])
        L.stroke(9, 9, 9 + np.cos(a) * 4.4, 9 + np.sin(a) * 4.4, 0.8, PAL['Button orange'][3], 0.9)
    K.save('starfish', L, 6, 'a starfish', 'no')

    L = Layer(34, 22, 832, wrap=(False, False))                        # seaweed washed up
    for i in range(7):
        x, y = L.rng.uniform(6, 26), L.rng.uniform(6, 16)
        for j in range(5):
            nx, ny = x + L.rng.uniform(1.5, 3.5) * (1 if i % 2 else -1), y + L.rng.uniform(-2, 2)
            L.stroke(x, y, nx, ny, 1.7, [PAL['Cactus'][0], PAL['Cactus'][1], '#6A5A2E'][i % 3]); L.stroke(x, y - 0.4, nx, ny - 0.4, 0.6, PAL['Cactus'][2], 0.8)
            x, y = nx, ny
    K.save('seaweed', L, 8, 'seaweed washed up on the sand', 'no')

    L = Layer(44, 14, 833, wrap=(False, False))                        # a piece of driftwood
    L.stroke(5.5, 8.6, 39, 6.6, 4.6, WET[0]); L.stroke(5, 8, 38.5, 6, 4.4, BASE[2]); L.stroke(5, 7, 38, 5, 1.6, BASE[3])
    L.stroke(24, 6.5, 31, 2.5, 2.0, BASE[2]); L.stroke(24, 6, 31, 2, 0.8, BASE[3])
    for i in range(7):
        x = L.rng.uniform(8, 34)
        L.stroke(x, 7.6 - (x - 5) * 0.06, x + L.rng.uniform(3, 7), 7.3 - (x - 5) * 0.06, 0.6, BASE[0], 0.7)
    K.save('driftwood', L, 8, 'a piece of driftwood, bleached by the sun', 'no')

    L = Layer(26, 22, 834, wrap=(False, False))                        # pebbles rounded by the sea
    st = Stones(L)
    for i in range(8):
        s_ = L.rng.uniform(2.8, 6)
        st.box(L.rng.uniform(4, 22), L.rng.uniform(4, 18), s_, s_ * L.rng.uniform(0.7, 0.95), s_ * 0.42, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [BASE[1], BASE[3], WET[1], PAL['Plaster rose'][1], BASE[2]], None, rim=1.2, light=0.12, dark=0.2, wob=0.4, blotch=0.3)
    K.save('beach-pebbles', L, 10, 'pebbles rounded by the sea', 'no')

    K.save('footprints-sand', prints([SAND[0], SAND[1]], 835, long=8.0, wide=3.8), 4, 'a trail of bare footprints in the sand', 'up and down')

    L = Layer(46, 30, 836, wrap=(False, False))                        # a pool the tide left
    d = (np.hypot((L.X - 23) / 19, (L.Y - 15) / 11) - 1) * 11 + (L.noise(9, 1) - 0.5) * 7 + (L.noise(4, 2) - 0.5) * 2.5
    colr = np.where((L.noise(7, 3) > 0.6)[..., None], rgb(SEA[3]), rgb(SEA[2]))
    colr = np.where(((d > -2.6) & (L.X + L.Y < 38))[..., None], rgb(SEA[1]), colr)
    colr = np.where((d > -1.2)[..., None], rgb(WET[1]), colr)
    L.paint(np.clip(0.5 - d * S, 0, 1), colr)
    for i in range(3):
        x, y = 23 + L.rng.uniform(-8, 6), 15 + L.rng.uniform(-4, 5)
        L.stroke(x, y, x + L.rng.uniform(3, 7), y, 1.0, WHITE[3])
    K.save('tide-pool', L, 10, 'a pool of sea water left in the sand', 'no')

    # ---- built things by the beach: only their surfaces
    L = planks(BASE, 840, 64, 64, 16, across=True, blotch=0.9, knots=4)
    for i in range(24):                                                # sand in the gaps
        x, r_ = L.rng.uniform(0, 64), L.rng.randint(0, 4)
        L.stroke(x, r_ * 16 + 0.2, x + L.rng.uniform(3, 9), r_ * 16 + 0.2, 1.3, SAND[2], 0.9)
    for r_ in range(4):
        for x in (6, 38):
            L.dot(x + (r_ % 2) * 16, r_ * 16 + 4, 0.8, PAL['Rail'][0]); L.dot(x + (r_ % 2) * 16, r_ * 16 + 12, 0.8, PAL['Rail'][0])
    K.save('board-walk', L, 10, 'a walk of grey weathered boards over the sand, boards running left to right')

    def hut(c, seed):
        L = planks(WHITE, seed, 64, 64, 8, blotch=0.5)
        stripe = (np.floor(L.X / 8).astype(int) % 2) == 0
        worn_ = (L.noise(4, 7) < 0.74) | (L.noise(2.2, 8) < 0.4)
        L.paint(stripe & worn_, np.clip(L.rgb * 0 + rgb(c[2])[None, None, :] * (1 + 0.05 * ((L.noise(9, 9) > 0.55).astype(float) - 0.5))[..., None], 0, 1))
        for x in range(0, 64, 8):
            band(L, x - 0.5, -1, x + 0.5, 65, WHITE[0] if (x // 8) % 2 else c[0], 0.7)
        return L

    K.save('hut-boards-blue', hut(NAVY, 841), 10, 'the painted boards of a beach hut, blue and white')
    K.save('hut-boards-red', hut(RED, 842), 10, 'the painted boards of a beach hut, red and white')

    for name, across in (('court-line-across', True), ('court-line-along', False)):   # the tape that marks a court in the sand
        L = Layer(128 if across else 5, 5 if across else 128, 843 + across, wrap=(across, not across))
        v = L.Y if across else L.X
        m = (np.abs(v - 2.5) < 1.8) & (L.noise(5, 1) < 0.94)
        L.paint(m, np.where((v > 3.1)[..., None], rgb(NAVY[1]), rgb(NAVY[3])))
        K.save(name, L, 4, 'the blue tape that marks a court in the sand' + ('' if across else ', running up and down'), 'sideways' if across else 'up and down')

    L = Layer(64, 40, 845, wrap=(True, False))                         # a sand fence of slats and wire
    for i in range(8):
        x, top = i * 8 + 2.5 + L.rng.uniform(-0.6, 0.6), L.rng.uniform(2, 6)
        band(L, x, top, x + 3.6, 40, BASE[0], 1, 0.5); band(L, x, top, x + 2.8, 40, [BASE[2], BASE[1], BASE[3]][i % 3], 1, 0.5); band(L, x, top, x + 0.9, 40, BASE[3], 0.8)
    for y in (12, 28):
        band(L, -2, y, 66, y + 1, PAL['Rail'][1]); band(L, -2, y + 1, 66, y + 1.6, PAL['Rail'][0], 0.6)
    K.save('sand-fence', L, 8, 'a low fence of slats and wire that holds the sand, seen from the front; it stands', 'sideways')

    L = Layer(64, 64, 846)                                             # rock the sea washes over
    st = Stones(L)
    courses(L, st, False, [15, 19, 13, 17], 13, 28, 1.2, 3.4)
    shade(L, st.D, st.ID, st.n, [ROCK[0], ROCK[1], ROCK[1], ROCK[2]], PAL['Rail'][0], rim=3.0, light=0.12, dark=0.2, tone=0.05, wob=2.2, blotch=0.8)
    specks(L, 90, [WHITE[1], WHITE[2], BASE[3]], 0.5, 0.9, 0.9)       # barnacles
    L.paint((L.noise(7, 6) > 0.74), rgb(PAL['Cactus'][0]))             # weed
    K.save('sea-rock', L, 12, 'the surface of a dark wet rock by the sea, with barnacles and weed')

    K.save('dune-grass-a', tuft(DRY[:2] + PAL['Cactus'][2:], 847, 22, 24, 10, 0.25), 8, 'dune grass bending in the wind; it stands', 'no')
    K.save('dune-grass-b', tuft(DRY[:2] + PAL['Cactus'][2:], 848, 28, 20, 13, 0.3), 8, 'a wider clump of dune grass; it stands', 'no')
    K.close()


# ---------------------------------------------------------------- 3. a desert
def kit_desert(root):
    K = Kit(root, 'desert', 32)
    SAND, ROCK, ADOBE, CACT, DRY, WHITE, LOG, RAIL, RED, NAVY, BRASS, ROAD, SEA = (PAL[n] for n in (
        'Desert sand', 'Red rock', 'Adobe', 'Cactus', 'Dry grass', 'White paint', 'Sleeper', 'Rail', 'Signal red', 'Button navy', 'Brass', 'Road', 'Sea'))

    def sand_ground(L, k=0):
        n = tnoise_wide(L, 34, 10, 3 + k)
        return np.where((n > 0.62)[..., None], rgb(SAND[3]), np.where((n < 0.28)[..., None], rgb(SAND[1]), rgb(SAND[2])))

    L = Layer(128, 128, 901)
    fill(L, sand_ground(L))
    ripples(L, 32, SAND[3], SAND[1], 5, strength=0.35, cut=0.8)
    specks(L, 560, [SAND[1], SAND[3], SAND[0]], 0.4, 0.8, 0.7)
    K.save('desert-sand', L, 8, 'the sand of the desert: the ground of the place')

    L = Layer(128, 128, 902)                                           # the wind has combed it into ripples
    fill(L, sand_ground(L, 2))
    ripples(L, 128 / 12, SAND[3], SAND[0], 8, strength=0.75, cut=0.45)
    specks(L, 300, [SAND[1], SAND[3]], 0.4, 0.7, 0.6)
    K.save('dune-ripples', L, 8, 'sand the wind has combed into ripples: the side of a dune')

    L = Layer(128, 128, 903)                                           # dried mud, cracked into plates
    D, ident = voronoi(L, 46, 2.2, 903)
    shade(L, D, ident, 47, [ROCK[2], ROCK[3], ROCK[3], ADOBE[2], ROCK[2]], ROCK[0], rim=2.4, light=0.09, dark=0.16, tone=0.04, wob=1.6, blotch=0.6, shadow=0.88)
    specks(L, 260, [ROCK[1], ADOBE[3]], 0.4, 0.8, 0.6)
    K.save('cracked-earth', L, 12, 'dried mud cracked into plates: a dry lake')

    L = Layer(128, 128, 904)                                           # stones on hard sand
    fill(L, sand_ground(L, 4))
    st = Stones(L)
    for i in range(330):
        s_ = L.rng.uniform(2.4, 6.5)
        st.box(L.rng.uniform(0, 128), L.rng.uniform(0, 128), s_, s_ * L.rng.uniform(0.65, 0.95), s_ * 0.38, L.rng.uniform(-1.5, 1.5))
    shade(L, st.D, st.ID, st.n, [ROCK[1], ROCK[2], ROCK[2], ROCK[3], SAND[1]], None, rim=1.2, light=0.1, dark=0.18, tone=0.05, wob=0.5, blotch=0.3)
    specks(L, 300, [SAND[0], SAND[3]], 0.4, 0.8, 0.6)
    K.save('stony-ground', L, 12, 'hard ground strewn with stones')

    def strata(seed, w, h, wrap):
        L = Layer(w, h, seed, wrap=wrap)
        r = np.random.RandomState(seed)
        y, lim, cols = 0.0, [], []
        while y < h:
            t = r.uniform(5, 13)
            t = h - y if h - y - t < 5 else t
            y += t
            lim.append(y); cols.append([ROCK[1], ROCK[2], ROCK[3], ROCK[2], ADOBE[1], ROCK[1], ROCK[0]][r.randint(7)])
        bent = L.Y + (L.noise(40, 1) - 0.5) * 7 + (L.noise(12, 2) - 0.5) * 2.5
        if wrap[1]:
            bent = bent % h
        idx = np.clip(np.searchsorted(np.array(lim), bent), 0, len(lim) - 1)
        colr = np.array([rgb(c) for c in cols])[idx]
        top = np.array([0] + lim[:-1])[idx]
        colr = np.where((bent - top < 1.3)[..., None], colr * 1.08, colr)       # a lit ledge at the top of each layer
        colr = np.where((np.array(lim)[idx] - bent < 1.2)[..., None], colr * 0.86, colr)
        fill(L, np.clip(colr * (1 + 0.05 * ((L.noise(7, 3) > 0.6).astype(float) - (L.noise(6, 4) > 0.7)))[..., None], 0, 1))
        for i in range(int(w * h / 900)):
            crack_line(L, L.rng.uniform(0, w), L.rng.uniform(0, h), L.rng.uniform(8, 26), ROCK[0], ROCK[3])
        specks(L, int(w * h / 50), [ROCK[0], ROCK[3]], 0.4, 0.8, 0.5)
        return L

    K.save('red-rock', strata(905, 128, 128, (True, True)), 12, 'the face of a red cliff, in layers')
    L = Layer(64, 64, 906)                                             # the flat top of such a rock
    fill(L, patches(L, [ROCK[2], ROCK[3], ROCK[1]], 11, 1, [0.55, 0.8]))
    for i in range(5):
        crack_line(L, L.rng.uniform(0, 64), L.rng.uniform(0, 64), L.rng.uniform(10, 24), ROCK[0], ROCK[3], down=i % 2 == 0)
    specks(L, 120, [ROCK[0], ROCK[3], SAND[2]], 0.4, 0.9, 0.6)
    K.save('red-rock-top', L, 10, 'the flat top of a red rock')

    def sand_over(L, m):
        thick(L, m, sand_ground(L), SAND[3], SAND[0], 2)
        specks(L, int(L.w * L.h / 26), [SAND[1], SAND[3]], 0.4, 0.8, 0.7, where=m)

    edges(K, 'desert-sand', sand_over, 910, 'the sand', 'a road, a floor or the rock beside it')
    L = Layer(34, 30, 915, wrap=(False, False))
    sand_over(L, blob(L))
    K.save('desert-sand-patch', L, 8, 'sand blown onto a road or a floor', 'no')

    L = Layer(128, 128, 916)                                           # a road through the desert
    fill(L, patches(L, [ROAD[2], ROAD[3], ROAD[1]], 14, 1, [0.55, 0.82]))
    for i in range(5):
        crack_line(L, L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(14, 40), ROAD[0], ROAD[3], down=i % 2 == 0)
    thick(L, (L.noise(16, 5) * 0.6 + L.noise(5, 6) * 0.4) > 0.7, sand_ground(L), SAND[3], SAND[1], 2)     # sand blown over it
    specks(L, 420, [ROAD[1], SAND[2], SAND[3]], 0.4, 0.8, 0.6)
    K.save('desert-road', L, 10, 'a sun-bleached road with sand blown over it')
    for name, across in (('road-line-yellow-across', True), ('road-line-yellow-along', False)):
        L = Layer(128 if across else 5, 5 if across else 128, 917 + across, wrap=(across, not across))
        v, u = (L.Y, L.X) if across else (L.X, L.Y)
        L.paint((np.abs(v - 2.5) < 2.0) & (u % 64 < 40) & (L.noise(2.5, 1) < 0.86), rgb(BRASS[2]))
        K.save(name, L, 4, 'the yellow line down the middle of the desert road', 'sideways' if across else 'up and down')

    L = Layer(64, 128, 919, wrap=(False, True))                        # the ruts of a cart
    for x in (14, 50):
        wx = x + (L.noise(34, 1) - 0.5) * 4
        w_ = 2.6 + (L.noise(9, 2) - 0.5) * 1.6
        L.paint(np.abs(L.X - wx) < w_, rgb(SAND[1]))
        L.paint(np.abs(L.X - wx + w_ * 0.6) < 0.7, rgb(SAND[0]))
        L.paint((np.abs(L.X - wx - w_ - 0.8) < 0.6) & (L.noise(5, 3) > 0.3), rgb(SAND[3]))
    K.save('wagon-ruts-along', L, 4, 'the ruts of cart wheels in the sand, running up and down', 'up and down')
    K.save('footprints-desert', prints([SAND[0], SAND[1]], 920), 4, 'a trail of boot prints in the sand', 'up and down')

    L = Layer(34, 24, 921, wrap=(False, False))                        # bones bleached by the sun
    for x0, y0, x1, y1 in ((5, 8, 24, 5), (9, 17, 28, 19), (17, 10, 21, 16)):
        L.stroke(x0 + 0.6, y0 + 0.8, x1 + 0.6, y1 + 0.8, 2.4, SAND[0]); L.stroke(x0, y0, x1, y1, 2.2, WHITE[2]); L.stroke(x0, y0 - 0.5, x1, y1 - 0.5, 0.8, WHITE[3])
        for x, y in ((x0, y0), (x1, y1)):
            L.dot(x, y - 1.1, 1.5, WHITE[2]); L.dot(x, y + 1.1, 1.5, WHITE[1])
    K.save('bones', L, 6, 'bones bleached by the sun', 'no')

    L = Layer(26, 22, 922, wrap=(False, False))
    st = Stones(L)
    for i in range(8):
        s_ = L.rng.uniform(2.8, 6.5)
        st.box(L.rng.uniform(4, 22), L.rng.uniform(4, 18), s_, s_ * L.rng.uniform(0.65, 0.9), s_ * 0.3, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, [ROCK[1], ROCK[2], ROCK[3], ADOBE[1]], None, rim=1.2, light=0.12, dark=0.22, wob=0.5, blotch=0.3)
    K.save('desert-stones', L, 10, 'loose stones', 'no')

    # ---- plants: the ones painted from the side stand
    K.save('desert-grass', tuft(DRY, 923, 20, 18, 9), 8, 'a tuft of dry desert grass; it stands', 'no')
    K.save('dry-bush-a', bush([LOG[0], LOG[2], DRY[2], DRY[3]], 924), 8, 'a dry bush of bare twigs; it stands', 'no')
    K.save('dry-bush-b', bush([LOG[0], LOG[2], DRY[2], DRY[3]], 925, 34, 20, 11), 8, 'a wider dry bush; it stands', 'no')

    L = Layer(64, 64, 926)                                             # the skin of a cactus: ribs and spines
    rib = L.X % 8
    colr = np.where((rib < 2.2)[..., None], rgb(CACT[3]), np.where((rib < 5.2)[..., None], rgb(CACT[2]), np.where((rib < 7)[..., None], rgb(CACT[1]), rgb(CACT[0]))))
    fill(L, np.clip(colr * (1 + 0.05 * ((L.noise(10, 1) > 0.6).astype(float) - (L.noise(8, 2) > 0.68)))[..., None], 0, 1))
    for cx in np.arange(1.6, 64, 8):
        for cy in np.arange(3, 64, 8):
            L.dot(cx, cy, 0.8, WHITE[3])
            for a in (-2.4, -0.8, 0.8, 2.4):
                L.stroke(cx, cy, cx + np.sin(a) * 2.0, cy - np.cos(a) * 1.8, 0.5, WHITE[2], 0.9)
    K.save('cactus-skin', L, 10, 'the skin of a cactus, with ribs and spines: for when there is a model of one')

    # ---- a village of mud houses: only their surfaces
    L = Layer(128, 128, 930)
    fill(L, patches(L, [ADOBE[2], mix(rgb(ADOBE[2]), rgb(ADOBE[3]), 0.6), mix(rgb(ADOBE[2]), rgb(ADOBE[1]), 0.6)], 16, 1, [0.55, 0.8]))
    for i in range(7):
        crack_line(L, L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(10, 30), ADOBE[0], ADOBE[3])
    for i in range(240):                                               # straw in the mud
        x, y, a = L.rng.uniform(0, 128), L.rng.uniform(0, 128), L.rng.uniform(0, 3.14)
        L.stroke(x, y, x + np.cos(a) * 2.6, y + np.sin(a) * 2.6, 0.6, [DRY[2], ADOBE[0]][i % 2], 0.6)
    K.save('adobe-wall', L, 10, 'a wall plastered with mud: the houses of the desert village')

    L = Layer(64, 64, 931)
    st = Stones(L)
    rows(L, st, [8] * 8, 14, 18, 1.3, 1.6)
    shade(L, st.D, st.ID, st.n, [ADOBE[1], ADOBE[2], ADOBE[2], ROCK[3]], ADOBE[0], rim=1.5, light=0.08, dark=0.16, tone=0.04, wob=1.0, blotch=0.7)
    specks(L, 120, [DRY[2], ADOBE[0]], 0.4, 0.7, 0.6)
    K.save('adobe-bricks', L, 12, 'mud bricks where the plaster has fallen off, or a garden wall')

    L = Layer(64, 14, 932, wrap=(True, False))                         # the ends of the roof beams stick out of the wall
    for x in (16, 48):
        log_end(L, x, 7, 5.6, [LOG[0], LOG[1], LOG[2], LOG[3]], 2)
    K.save('beam-ends', L, 8, 'the round ends of the roof beams, a metre apart; they stand out from the wall', 'sideways')

    L = Layer(36, 48, 933, wrap=(False, False))                        # a small deep window with wooden bars
    band(L, 0, 0, 36, 44, ADOBE[0], 1, 3.0); band(L, 0, 0, 35, 43, ADOBE[3], 1, 3.0)
    band(L, 5, 5, 31, 40, LOG[0], 1, 1.0); band(L, 7, 8, 31, 40, '#2E1C14', 1, 0.8)
    band(L, 24, 8, 31, 40, LOG[1])                                     # the thickness of the wall, in the light
    for x in (11, 16.5, 22):
        band(L, x, 6, x + 2.2, 40, LOG[2]); band(L, x, 6, x + 0.8, 40, LOG[3])
    band(L, 2, 40, 34, 45, ROCK[2], 1, 0.8); band(L, 2, 40, 34, 41.4, ROCK[3]); band(L, 2, 43.8, 34, 45.4, ROCK[0], 1, 0.4)
    K.save('adobe-window', L, 12, 'a small deep window with wooden bars', 'no')

    L = Layer(44, 78, 934, wrap=(False, False))                        # a door under a round arch
    arch = (np.hypot(L.X - 22, L.Y - 22) < 20) | ((np.abs(L.X - 22) < 20) & (L.Y > 22) & (L.Y < 74))
    inner = (np.hypot(L.X - 22, L.Y - 22) < 16) | ((np.abs(L.X - 22) < 16) & (L.Y > 22) & (L.Y < 74))
    L.paint(arch, np.where((L.X + L.Y < 60)[..., None], rgb(ADOBE[3]), rgb(ADOBE[1])))
    L.paint(inner, np.array([rgb(c) for c in (LOG[2], LOG[1], LOG[2], LOG[3], LOG[1], LOG[2])])[np.clip(((L.X - 6) / 5.4).astype(int), 0, 5)])
    L.paint(inner & (((L.X - 6) % 5.4) < 0.9), rgb(LOG[0]))
    L.paint(inner & ~np.roll(np.roll(inner, 3, 0), 3, 1), rgb(LOG[0]))                # the shade of the arch on the door
    for y in (34, 62):
        band(L, 7, y, 37, y + 2.6, SEA[0], 1, 0.8); band(L, 7, y, 37, y + 1, SEA[1], 1, 0.4)
        for x in (10, 18, 26, 34):
            L.dot(x, y + 1.3, 0.8, SEA[3])
    L.dot(32, 48, 1.7, RAIL[0]); L.dot(31.6, 47.6, 0.8, RAIL[2])
    band(L, -1, 73, 45, 78, ROCK[3], 1, 0.8); band(L, -1, 76.5, 45, 78, ROCK[1], 1, 0.4)
    K.save('adobe-door', L, 14, 'a plank door under a round arch', 'no')

    L = Layer(64, 64, 935)                                             # clay floor tiles
    st = Stones(L)
    for gy in range(4):
        for gx in range(4):
            st.box(gx * 16 + 8, gy * 16 + 8, 14.8, 14.8, 1.4)
    shade(L, st.D, st.ID, st.n, [ROCK[1], ROCK[2], ROCK[2], ROCK[3]], ADOBE[1], rim=1.8, light=0.08, dark=0.14, tone=0.05, wob=0.7, blotch=0.7)
    pits(L, st.D, 14, ROCK[0], ROCK[3])
    K.save('clay-tiles', L, 12, 'a floor of square clay tiles: a yard, a terrace')

    L = Layer(64, 64, 936)                                             # painted tiles: a fountain, a doorstep, a band on a wall
    tx, ty = L.X % 16 - 8, L.Y % 16 - 8
    colr = np.array(np.broadcast_to(rgb(WHITE[3]), (L.H, L.W, 3)), float)
    colr[(np.abs(tx) + np.abs(ty)) < 6.2] = rgb(SEA[1])
    colr[(np.abs(tx) + np.abs(ty)) < 3.4] = rgb(BRASS[2])
    colr[np.hypot(np.abs(tx) - 8, np.abs(ty) - 8) < 4.2] = rgb(ROCK[2])
    colr[(np.abs(np.abs(tx) + np.abs(ty) - 6.2) < 0.5)] = rgb(SEA[0])
    colr[(np.abs(tx) > 7.4) | (np.abs(ty) > 7.4)] = rgb(ADOBE[1])
    fill(L, np.clip(colr * (1 + 0.04 * ((L.noise(9, 1) > 0.6).astype(float) - (L.noise(7, 2) > 0.7)))[..., None], 0, 1))
    K.save('painted-tiles', L, 12, 'painted tiles in blue, yellow and clay: a fountain, a step, a band along a wall')

    def rug(L):
        y = L.Y
        zig = np.abs(((L.X + 100) % 10) - 5)
        colr = np.array(np.broadcast_to(rgb(RED[1]), (L.H, L.W, 3)), float)
        colr[(y % 21 > 14)] = rgb(WHITE[2])
        colr[(y % 21 > 14) & (np.abs((y % 21) - 15.5 - zig * 0.7) < 1.1)] = rgb(NAVY[1])
        colr[(y % 21 < 14) & (np.abs((y % 21) - 7) + np.abs(((L.X + 2) % 12) - 6) < 4.6)] = rgb(BRASS[2])
        colr[(y % 21 < 14) & (np.abs((y % 21) - 7) + np.abs(((L.X + 2) % 12) - 6) < 2.2)] = rgb(SEA[1])
        colr[(np.abs(y % 21 - 14) < 0.7) | (y % 21 < 0.7)] = rgb('#2E1C14')
        return colr

    K.save('woven-rug', cloth(36, 66, 937, rug, WHITE[2], 0.04), 12, 'a woven rug with a zigzag pattern; it lies on the ground or hangs on a wall', 'no')
    K.save('woven-blanket', cloth(34, 58, 938, lambda L: np.array([rgb(c) for c in (BRASS[2], '#2E1C14', SEA[1], WHITE[3], RED[2], WHITE[3], SEA[1], '#2E1C14')])[(np.floor(L.Y / 3.6).astype(int)) % 8], WHITE[3], 0.04), 10, 'a striped woven blanket; it lies on the ground', 'no')

    L = Layer(128, 128, 939)                                           # the water of an oasis
    n = tnoise_wide(L, 30, 8, 3)
    fill(L, np.where((n > 0.6)[..., None], rgb(SEA[2]), np.where((n < 0.27)[..., None], mix(rgb(SEA[0]), rgb(CACT[1]), 0.45), rgb(SEA[1]))))
    for i in range(30):
        x, y = L.rng.uniform(0, 128), L.rng.uniform(0, 128)
        L.stroke(x, y, x + L.rng.uniform(3, 8), y, 1.0, SEA[3], 0.9)
    K.save('oasis-water', L, 8, 'still green water as one flat picture: a trough, a small pool (the oasis itself is layers, see the second batch)')
    from kits_desert2 import batch2                                    # the second batch: 70 more pieces
    batch2(K, strata, sand_ground, sand_over)
    K.close()


# ---------------------------------------------------------------- 4. trees: what the tree models are covered with
def kit_trees(root):
    """Asked for by the models chat (Jonas: "You can ask textures for help for textures"). The models are theirs; these are
    the surfaces: the hem of a crown that is built as stacked skirts, and bark. No light from one side, since a piece
    goes all the way round a tree: only lighter above and darker below."""
    K = Kit(root, 'trees', 32)
    LEAF, GRASS, GP, DRY, WHITE, BLACK, BED, BASE = (PAL[n] for n in ('Leaves', 'Grass', 'Green paint', 'Dry grass', 'White paint', 'Engine black', 'Track bed', 'Stone base'))
    wrapx = lambda L, cx: np.minimum(np.abs(L.X - cx), L.w - np.abs(L.X - cx))

    # ---- fir: sprays of needles hanging down, pointed tips of uneven length
    L = Layer(64, 32, 1101, wrap=(True, False))
    m = L.Y < 20
    for i in range(16):
        cx, ln, wd = i * 4 + L.rng.uniform(-1, 1), L.rng.uniform(4, 11.5), L.rng.uniform(2.2, 3.2)
        m |= (L.Y >= 19) & (wrapx(L, cx) < wd * (1 - (L.Y - 19) / ln))
    depth = L.Y + (L.noise(7, 1) - 0.5) * 6
    colr = np.where((depth < 6)[..., None], rgb(LEAF[1]), np.where((depth < 14)[..., None], rgb(GP[2]), np.where((depth < 22)[..., None], rgb(GP[1]), rgb(GP[0]))))
    L.paint(m, colr)
    for i in range(150):                                               # the sprays: a spine and needles to both sides, pointing down
        x, y = L.rng.uniform(0, 64), L.rng.uniform(1, 24)
        c = [LEAF[2], LEAF[1], GP[3], GP[2], GP[1]][min(4, int(y / 5.2))]
        ln = L.rng.uniform(3.5, 6)
        for sx in (-1, 0, 1):
            L.stroke(x, y, x + sx * ln * 0.45, y + ln * (1 if sx == 0 else 0.7), 0.8, c, 0.9)
    L.a = L.a * m                                                      # nothing outside the hem
    K.save('fir-skirt', L, 8, 'the hem of a fir crown: needle sprays hanging down, pointed tips. The top 20 rows are solid', 'sideways')

    # ---- linden: round clumps of leaves, a scalloped hem
    L = Layer(64, 32, 1102, wrap=(True, False))
    m = L.Y < 17
    for i in range(11):
        cx, cy, r_ = i * 64 / 11 + L.rng.uniform(-1, 1), L.rng.uniform(17, 23), L.rng.uniform(4.2, 6.4)
        m |= np.hypot(wrapx(L, cx), L.Y - cy) < r_
    L.paint(m, rgb(LEAF[0]))
    clumps = sorted([(L.rng.uniform(0, 64), L.rng.uniform(-1, 26), L.rng.uniform(3.2, 5)) for i in range(70)], key=lambda c: c[1])
    for x, y, r_ in clumps:                                            # each clump: dark under it, its colour, light on its upper side
        L.dot(x, y + 1.2, r_, LEAF[0]); L.dot(x, y, r_ - 0.4, LEAF[1]); L.dot(x, y - r_ * 0.35, r_ * 0.62, LEAF[2])
        if y < 12:
            L.dot(x, y - r_ * 0.55, r_ * 0.3, LEAF[3], 0.9)
        for j in range(3):
            L.dot(x + L.rng.uniform(-r_, r_) * 0.7, y + L.rng.uniform(-0.2, 0.8) * r_, 0.7, LEAF[0], 0.7)
    L.a = L.a * m
    K.save('linden-skirt', L, 8, 'the hem of a linden crown: round clumps of leaves, a scalloped hem. The top 17 rows are solid', 'sideways')

    # ---- birch: small light leaves in thin hanging strands, a long uneven hem with gaps
    L = Layer(64, 48, 1103, wrap=(True, False))
    holes = (L.noise(5, 2) > 0.74) & (L.Y > 9)
    m = (L.Y < 24 + (L.noise(6, 1) - 0.5) * 5) & ~holes
    L.paint(m, rgb(GRASS[0]))
    for i in range(330):                                               # the leaves of the crown itself
        x, y = L.rng.uniform(0, 64), L.rng.uniform(0, 25)
        L.dot(x, y, L.rng.uniform(1.0, 1.5), [GRASS[1], GRASS[2], GRASS[2], GRASS[3], DRY[3]][int(L.rng.uniform(0, 5) * (0.55 + 0.45 * (1 - y / 25)))])
    L.a = L.a * m
    for i in range(24):                                                # the strands: a thread of leaves each, swaying a little
        x, ln = i * 64 / 24 + L.rng.uniform(-1, 1), L.rng.uniform(5, 23) * (1 if i % 5 else 0.3)
        ph, y = L.rng.uniform(0, 6.28), 19.0
        while y < 24 + ln:
            xx = x + 1.3 * np.sin(y * 0.33 + ph)
            L.dot(xx + 0.5, y + 0.6, 1.25, GRASS[0]); L.dot(xx, y, 1.2, [GRASS[2], GRASS[1], GRASS[3], GRASS[2], DRY[3]][int(L.rng.uniform(0, 5))])
            y += L.rng.uniform(2.0, 2.9)
    K.save('birch-skirt', L, 8, 'the hem of a birch crown: small light leaves in thin hanging strands, with gaps. The lowest 24 rows are the hem', 'sideways')

    # ---- bark
    L = Layer(32, 64, 1104)                                            # birch: cream white with short dark marks across
    fill(L, patches(L, [WHITE[2], WHITE[3], WHITE[1]], 8, 1, [0.5, 0.8]))
    for i in range(7):                                                 # thin grey rings where the bark peels
        y = L.rng.uniform(0, 64)
        band(L, -2, y, 34, y + 0.8, WHITE[0], 0.7)
    for i in range(20):
        x, y, ln = L.rng.uniform(0, 32), L.rng.uniform(0, 64), L.rng.uniform(2.5, 9)
        L.stroke(x, y, x + ln, y + L.rng.uniform(-0.4, 0.4), L.rng.uniform(1.6, 2.4), BLACK[1])
        L.stroke(x + ln * 0.15, y, x + ln * 0.85, y, 1.2, BLACK[0])
        if i % 4 == 0:                                                 # an eye where a branch was
            L.dot(x + ln / 2, y, 2.0, BLACK[1]); L.dot(x + ln / 2, y, 0.9, BLACK[3])
    specks(L, 60, [WHITE[0], BASE[2]], 0.4, 0.8, 0.7)
    K.save('bark-birch', L, 8, 'the bark of a birch: cream white with short dark marks across')

    L = Layer(32, 64, 1105)                                            # linden: calm grey-brown with upright furrows
    fill(L, patches(L, [BED[2], BED[1], BED[3]], 7, 1, [0.55, 0.82]))
    for i in range(8):
        x = i * 4 + L.rng.uniform(-0.8, 0.8)
        y = L.rng.uniform(0, 20)
        while y < 64 + 20:
            ln = L.rng.uniform(8, 20)
            x1 = x + L.rng.uniform(-0.9, 0.9)
            L.stroke(x, y, x1, y + ln, 1.2, BED[0]); L.stroke(x, y + 1, x1, y + ln - 1, 0.5, BLACK[1], 0.8)
            L.stroke(x + 2, y + 1.5, x1 + 2, y + ln - 1.5, 0.7, BED[3], 0.55)       # the ridge between two furrows, a little lighter
            y += ln + L.rng.uniform(1.5, 5); x = x1
    specks(L, 50, [BED[0], BED[3]], 0.4, 0.8, 0.6)
    K.save('bark-linden', L, 8, 'the bark of a linden: grey-brown with upright furrows')
    K.close()



def kit_lobby(root):
    """Asked for by the models chat for the fountain and the statue of the lobby (Jonas: "Make some models for a fountian,
    and other stuff that can be in the lobby"). Only the three surfaces the other kits lack. No light from one side:
    each goes round a model."""
    K = Kit(root, 'lobby', 32)
    CS, WATER, WHITE = (PAL[n] for n in ('Carved stone', 'Water', 'White paint'))

    # ---- carved stone: smooth, calm, no joints; a few worn spots and one hairline crack
    L = Layer(64, 64, 1201)
    n = L.noise(22, 1) * 0.65 + L.noise(9, 2) * 0.35
    half = lambda a_, b_: mix(rgb(a_), rgb(b_), 0.5)                 # the blotches are half steps of the row, so the stone stays calm
    fill(L, np.where((n > 0.62)[..., None], half(CS[2], CS[3]), np.where((n < 0.33)[..., None], half(CS[2], CS[1]), rgb(CS[2]))))
    specks(L, 150, [CS[1], CS[3]], 0.4, 0.7, 0.5)                   # the grain of the stone
    for x, y, r_ in ((14, 46, 2.6), (45, 12, 2.0), (52, 50, 1.6), (25, 20, 1.4), (6, 8, 1.2)):      # worn spots: a shallow pit, darker in its middle
        for i in range(5):
            L.dot(x + L.rng.uniform(-r_, r_) * 0.7, y + L.rng.uniform(-r_, r_) * 0.5, r_ * L.rng.uniform(0.45, 0.8), CS[1], 0.9)
        L.dot(x, y, r_ * 0.45, CS[0], 0.75)
    x, y = 36.0, 24.0                                               # the hairline crack: thin, with no lit side
    for i in range(9):
        nx, ny = x + L.rng.uniform(-2.0, 1.2), y + L.rng.uniform(2.0, 3.6)
        L.stroke(x, y, nx, ny, 0.8, CS[0], 0.8 if i < 7 else 0.5)
        x, y = nx, ny
    K.save('stone-carved', L, 8, 'smooth pale carved stone for a fountain or a statue: no joints, a few worn spots and one hairline crack')

    # ---- falling water, seen from the front: upright strands with light ones in between, and open slits
    L = Layer(32, 64, 1202)
    fill(L, rgb(WATER[2]))
    r = L.rng
    for i in range(30):                                             # the strands: darker water, long
        x, y, ln = r.randint(0, 32) + 0.5, r.uniform(0, 64), r.uniform(9, 28)
        L.stroke(x, y, x, y + ln, 1.0 + (r.rand() < 0.45), WATER[1], 1.0)
    for i in range(7):                                              # a few short dark ones
        x, y = r.randint(0, 32) + 0.5, r.uniform(0, 64)
        L.stroke(x, y, x, y + r.uniform(3, 7), 1.0, WATER[0], 0.85)
    slits, gone = [], np.zeros((L.H, L.W), bool)
    wx = lambda c: np.minimum(np.abs(L.X - c), 32 - np.abs(L.X - c))      # distances that wrap round
    while gone.reshape(64, S, 32, S).mean(axis=(1, 3)).round().mean() < 0.25:
        x, y, ln, w = r.randint(0, 32), r.uniform(0, 64), r.uniform(7, 19), 1 + (r.rand() < 0.5)
        dy = np.minimum(np.abs(L.Y - y), 64 - np.abs(L.Y - y))      # 0 in the middle of the slit
        half = np.where(dy > ln / 2 - 2.5, 0.5, w / 2)              # a wide slit narrows to one pixel at both ends
        gone |= (wx(x + w / 2) < half) & (dy < ln / 2)
        slits.append((x, y, ln, w))
    for x, y, ln, w in slits:                                       # light water runs down beside most slits, and on past them
        if r.rand() < 0.75:
            xs = x - 0.5 if r.rand() < 0.5 else x + w + 0.5
            L.stroke(xs, y - ln / 2 - r.uniform(0, 4), xs, y + ln / 2 + r.uniform(2, 9), 1.0, WATER[3], 1.0)
    for i in range(16):                                             # and loose light streaks, each with a drop ahead of it
        x, y, ln = r.randint(0, 32) + 0.5, r.uniform(0, 64), r.uniform(4, 13)
        L.stroke(x, y, x, y + ln, 1.0, WATER[3], 1.0)
        L.dot(x, y + ln + 2.5, 0.5, WATER[3], 1.0)
    L.a[gone] = 0
    K.save('water-fall', L, 6, 'falling water seen from the front, about a quarter of it open: it runs downwards, top and bottom meet')

    # ---- the splash: a broken ring of foam seen from above, open in the middle
    L = Layer(32, 32, 1203, wrap=(False, False))
    dx, dy = L.X - 16, L.Y - 16
    rad, ang = np.hypot(dx, dy), np.arctan2(dy, dx)
    ring = 10.4 + 0.6 * np.sin(ang * 3 + 0.7) + (L.noise(6, 1) - 0.5) * 1.2       # where the ring runs: nearly round
    wide = 1.9 + (L.noise(4, 2) - 0.5) * 1.6
    breaks = np.sin(ang * 7 + 1.3) + 0.8 * np.sin(ang * 11 + 0.4) + (L.noise(4, 3) - 0.5) * 0.8      # it is broken here and there, the breaks point at the middle
    m = (np.abs(rad - ring) < wide) & (breaks < 1.05) & (rad < 14.6)
    L.paint(m, np.where((np.abs(rad - ring) > wide - 0.9)[..., None], rgb(WATER[3]), np.where((L.noise(4, 4) > 0.62)[..., None], rgb(WHITE[2]), rgb(WHITE[3]))))
    for i in range(34):                                             # bubbles beside the ring, inside and outside it
        a_, d_ = L.rng.uniform(0, 6.2832), L.rng.choice([-1, 1]) * L.rng.uniform(2.6, 4.4)
        rr = 10.4 + d_
        if 6.0 < rr < 14.4:
            L.dot(16 + rr * np.cos(a_), 16 + rr * np.sin(a_), L.rng.uniform(0.5, 1.0), WHITE[3] if L.rng.rand() < 0.6 else WATER[3], 1.0)
    K.save('water-splash', L, 6, 'a ring of foam seen from above, where falling water lands: open in the middle, to lay on the water', 'no')
    K.close()


if __name__ == '__main__':
    root, want = sys.argv[1], sys.argv[2:] or ['snow', 'beach', 'desert']
    for name in want:
        dict(snow=kit_snow, beach=kit_beach, desert=kit_desert, trees=kit_trees, lobby=kit_lobby)[name](root)
