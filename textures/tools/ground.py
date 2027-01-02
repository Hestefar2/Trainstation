# Paints the ground kit for the station square: stone fields, a path, grass, and natural details.
# Usage: python3 ground.py <output folder>
#
# Scale and view. The square is seen as in the test with 60 travellers: from above the near end, looking down at
# about 35 degrees, with a traveller about 90 game pixels tall in the middle of the screen. There one metre is
# about 60 game pixels across, so 32 texture pixels are one metre: a texture pixel is about 2 game pixels wide.
# The ground is squashed to about half its height on the screen, so stones are painted big (a sett is a quarter
# of a metre) and every stone gets its own colour, a lit and a shaded side, and stains.
#
# How it is painted. Everything is painted on a grid four times finer and every 4 x 4 block is averaged into one
# pixel, which gives the in-between shades along the edges. Then each picture is brought down to a small set of
# colours. Light comes from the top left. Pieces that lie on top of others (grass edges, tufts, leaves ...) have
# pixels that are either there or not there: no half see-through pixels.
import json, os, sys
import numpy as np
from PIL import Image

S = 4
PPM = 32
# Every colour comes from the game's palette: one row of four steps per material, from dark to light.
PAL = {r['name']: r['colors'] for grp in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'palette', 'palette.json')))['groups'] for r in grp['ramps']}


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255


def mix(a, b, t):
    t = np.asarray(t, float)
    if t.ndim == 2:
        t = t[..., None]
    return a + (b - a) * t


def tnoise(w, h, cell, seed):
    """Soft blotches between 0 and 1 that wrap round; cell is the size of a blotch in finished pixels."""
    cx, cy = max(1, int(round(w / cell))), max(1, int(round(h / cell)))
    r = np.random.RandomState(seed % (1 << 31)).rand(cy, cx)
    fx, fy = (np.arange(w * S) + 0.5) / (w * S) * cx, (np.arange(h * S) + 0.5) / (h * S) * cy
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    x0, y0, x1, y1 = x0 % cx, y0 % cy, (x0 + 1) % cx, (y0 + 1) % cy
    top = r[np.ix_(y0, x0)] * (1 - tx)[None, :] + r[np.ix_(y0, x1)] * tx[None, :]
    bot = r[np.ix_(y1, x0)] * (1 - tx)[None, :] + r[np.ix_(y1, x1)] * tx[None, :]
    return top * (1 - ty)[:, None] + bot * ty[:, None]


def sd_box(X, Y, cx, cy, w, h, r, ang=0.0):
    """How far each point is outside a rounded box (below 0 inside)."""
    dx, dy = X - cx, Y - cy
    if ang:
        c, s = np.cos(ang), np.sin(ang)
        dx, dy = dx * c + dy * s, -dx * s + dy * c
    qx, qy = np.abs(dx) - (w / 2 - r), np.abs(dy) - (h / 2 - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


class Layer:
    def __init__(self, w, h, seed, wrap=(True, True)):
        self.w, self.h, self.W, self.H = w, h, w * S, h * S
        self.rgb, self.a = np.zeros((self.H, self.W, 3)), np.zeros((self.H, self.W))
        self.rng, self.seed, self.wrap = np.random.RandomState(seed), seed, wrap
        self.X, self.Y = np.meshgrid((np.arange(self.W) + 0.5) / S, (np.arange(self.H) + 0.5) / S)
        self._n = {}

    def noise(self, cell, k=0):
        if (cell, k) not in self._n:
            self._n[(cell, k)] = tnoise(self.w, self.h, cell, self.seed * 977 + k * 131 + int(cell * 10))
        return self._n[(cell, k)]

    def paint(self, mask, color):
        """Lays colour over the whole layer where mask is 1."""
        m = np.clip(np.asarray(mask, float), 0, 1)
        col = np.asarray(color, float)
        if col.ndim == 1:
            col = col[None, None, :]
        a2 = m + self.a * (1 - m)
        self.rgb = (self.rgb * (self.a * (1 - m))[..., None] + col * m[..., None]) / np.maximum(a2, 1e-6)[..., None]
        self.a = a2

    def win(self, x0, y0, x1, y1):
        xs = np.arange(int(np.floor(x0 * S)), int(np.ceil(x1 * S)))
        ys = np.arange(int(np.floor(y0 * S)), int(np.ceil(y1 * S)))
        if not self.wrap[0]:
            xs = xs[(xs >= 0) & (xs < self.W)]
        if not self.wrap[1]:
            ys = ys[(ys >= 0) & (ys < self.H)]
        return ys % self.H, xs % self.W, ((xs + 0.5) / S)[None, :], ((ys + 0.5) / S)[:, None]

    def paint_win(self, iy, ix, mask, color):
        if not len(iy) or not len(ix):
            return
        sub = np.ix_(iy, ix)
        m = np.clip(mask, 0, 1)
        a, c = self.a[sub], self.rgb[sub]
        a2 = m + a * (1 - m)
        self.rgb[sub] = (c * (a * (1 - m))[..., None] + np.asarray(color, float) * m[..., None]) / np.maximum(a2, 1e-6)[..., None]
        self.a[sub] = a2

    def stroke(self, x0, y0, x1, y1, width, color, strength=1.0):
        pad = width / 2 + 1
        iy, ix, X, Y = self.win(min(x0, x1) - pad, min(y0, y1) - pad, max(x0, x1) + pad, max(y0, y1) + pad)
        vx, vy = x1 - x0, y1 - y0
        t = np.clip(((X - x0) * vx + (Y - y0) * vy) / max(vx * vx + vy * vy, 1e-6), 0, 1)
        d = np.hypot(X - x0 - t * vx, Y - y0 - t * vy)
        self.paint_win(iy, ix, np.clip((width / 2 - d) * S + 0.5, 0, 1) * strength, rgb(color) if isinstance(color, str) else color)

    def dot(self, x, y, r, color, strength=1.0):
        iy, ix, X, Y = self.win(x - r - 1, y - r - 1, x + r + 1, y + r + 1)
        self.paint_win(iy, ix, np.clip((r - np.hypot(X - x, Y - y)) * S + 0.5, 0, 1) * strength, rgb(color) if isinstance(color, str) else color)

    def finish(self, colors=16, rich=1.0):
        h, w = self.h, self.w
        a = self.a.reshape(h, S, w, S).mean(axis=(1, 3))
        c = (self.rgb * self.a[..., None]).reshape(h, S, w, S, 3).mean(axis=(1, 3)) / np.maximum(a, 1e-6)[..., None]
        grey = c @ np.array([0.3, 0.59, 0.11])
        c = np.clip(grey[..., None] + (c - grey[..., None]) * rich, 0, 1)
        there = a >= 0.5
        c[~there] = c[there].mean(axis=0) if there.any() else 0
        im = Image.fromarray((c * 255 + 0.5).astype(np.uint8), 'RGB')
        if colors:
            im = im.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
        out = np.dstack([np.asarray(im), np.where(there, 255, 0).astype(np.uint8)])
        return Image.fromarray(out, 'RGBA')


# ---------------------------------------------------------------- stones
class Stones:
    """Collects stones: for every point, how far it is inside the nearest stone, and which stone that is."""

    def __init__(self, L):
        self.L, self.D, self.ID, self.n, self.specs = L, np.full((L.H, L.W), 9.0), np.zeros((L.H, L.W), int), 1, []

    def box(self, cx, cy, w, h, r=1.5, ang=0.0):
        pad = 1 + (max(w, h) * 0.35 if ang else 0)
        iy, ix, X, Y = self.L.win(cx - w / 2 - pad, cy - h / 2 - pad, cx + w / 2 + pad, cy + h / 2 + pad)
        if not len(iy) or not len(ix):
            return
        d = sd_box(X, Y, cx, cy, w, h, r, ang)
        sub = np.ix_(iy, ix)
        cur, ids = self.D[sub], self.ID[sub]
        upd = d < cur
        cur[upd], ids[upd] = d[upd], self.n
        self.D[sub], self.ID[sub] = cur, ids
        self.specs.append((cx, cy, w, h))
        self.n += 1


MOSS_A, MOSS_B = PAL['Grass'][1], PAL['Grass'][0]


def shade(L, D, ID, n, palette, joint, rim=1.4, light=0.07, dark=0.1, tone=0.025, hue=0.012, wob=0.9, blotch=0.5, moss=None, shadow=0.93):
    """Paints the collected stones: each its own colour, lit from the top left, with stains. joint is the colour
    between the stones, or None to leave it see-through."""
    rng = L.rng
    D = D + (L.noise(3.2, 11) - 0.5) * wob + (L.noise(7, 12) - 0.5) * wob * 0.6
    cols = np.array([rgb(c) for c in palette])
    base = cols[rng.randint(len(cols), size=n + 1)] * (1 + rng.uniform(-tone, tone, (n + 1, 1))) * (1 + rng.uniform(-hue, hue, (n + 1, 3)))
    m = np.clip(0.5 - D * S, 0, 1)
    gx, gy = np.roll(D, -1, 1) - np.roll(D, 1, 1), np.roll(D, -1, 0) - np.roll(D, 1, 0)
    nl = -(gx + gy) / (np.hypot(gx, gy) + 1e-6) * 0.7071          # +1 on the side facing the light
    e = np.clip(1 + D / rim, 0, 1)
    B1, B2 = L.noise(6, 21), L.noise(3, 22)
    f = (1 + e * np.where(nl > 0, light * nl, dark * nl)) * (1 + blotch * (-0.09 * (B1 > 0.62) + 0.06 * (B1 < 0.3) - 0.05 * (B2 > 0.74)))
    col = np.clip(base[ID] * f[..., None], 0, 1)
    mossc = np.where((L.noise(2.5, 41) > 0.5)[..., None], rgb(MOSS_A), rgb(MOSS_B))
    if moss is not None:
        on_stone = ((moss - 0.55) * 3 + np.clip(1 + D / 2.2, 0, 1) - 1) > 0.3
        col = np.where(on_stone[..., None], mossc * np.clip(f, 0.8, 1.1)[..., None], col)
    if joint is None:
        L.paint(m, col)
        return m
    jcol = rgb(joint)[None, None, :] * (1 + (L.noise(5, 31) - 0.5) * 0.08)[..., None]
    in_shadow = np.roll(np.roll(m, 3, 0), 3, 1) > 0.5                 # the joint below and right of a stone is in its shade
    jcol = jcol * np.where(in_shadow, shadow, 1.0)[..., None]
    if moss is not None:
        jcol = mix(jcol, mossc, np.clip((moss - 0.45) * 8, 0, 1))
    L.paint(np.ones_like(m), jcol * (1 - m[..., None]) + col * m[..., None])
    return m


def pits(L, D, n, dark, light):
    """Small holes and grains in the stone: a dark dot with a light one below right of it."""
    done = 0
    while done < n:
        x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
        if D[int(y * S) % L.H, int(x * S) % L.W] < -2.2:
            r = L.rng.uniform(0.45, 0.8)
            L.dot(x, y, r, dark, 0.55)
            L.dot(x + 0.7, y + 0.7, r * 0.8, light, 0.4)
            done += 1


def cracks(L, specs, share, dark, light):
    for cx, cy, w, h in specs:
        if L.rng.rand() > share or min(w, h) < 9:
            continue
        x, y = cx + L.rng.uniform(-w * 0.3, w * 0.3), cy - h / 2 + 1.5
        while y < cy + h / 2 - 2.5 and abs(x - cx) < w / 2 - 2:
            nx, ny = x + L.rng.uniform(-2.5, 2.5), y + L.rng.uniform(1.5, 3.5)
            L.stroke(x + 0.6, y + 0.6, nx + 0.6, ny + 0.6, 0.8, light, 0.45)
            L.stroke(x, y, nx, ny, 0.9, dark, 0.8)
            x, y = nx, ny
            if L.rng.rand() < 0.25:
                break


def rows(L, st, heights, wmin, wmax, joint, r, fit=None, jitter=0.5):
    """Rows of stones. Each row is cut into stones of different widths. fit is a list of width lists for a lane
    whose sides are straight (then nothing wraps sideways)."""
    y = 0
    for i, rh in enumerate(heights):
        if fit:
            widths, x = fit[i % len(fit)], 0
        else:
            widths, x = [], L.rng.uniform(0, wmax)
            total = 0
            while total < L.w - wmin:
                bw = min(L.rng.uniform(wmin, wmax), L.w - total)
                if L.w - total - bw < wmin:
                    bw = L.w - total
                widths.append(bw)
                total += bw
        for bw in widths:
            st.box(x + bw / 2, y + rh / 2 + L.rng.uniform(-jitter, jitter) * 0.4, bw - joint, rh - joint, r)
            x += bw
        y += rh


def stones_of(name):
    """The joint colour of a material, and the colours of its stones: mostly the middle step, some a step darker or lighter."""
    j, a, b, c = PAL[name]
    return j, [a, b, b, b, c]


FAN_J, FAN = stones_of('Setts')
ROWS_J, ROWS = stones_of('Paving brick')
SLAB_J, SLAB = stones_of('Pale stone')
OCHRE_J, OCHRE = stones_of('Edge stone')


def fan(seed, moss_amount):
    """Setts laid in scales, as on an old town square. Each scale is 2 metres wide."""
    L = Layer(128, 128, seed)
    X, Y = L.X, L.Y
    Wd, R, J = 64.0, 32.0, 1.15
    edges = np.array([0, 4.2, 11.2, 18.1, 25.1, 32.0])
    found = np.zeros(X.shape, bool)
    ocx, ocy, orow, ocol = np.zeros(X.shape), np.zeros(X.shape), np.zeros(X.shape, int), np.zeros(X.shape, int)
    for dr in (1, 0):                                   # the lower scale lies on top
        r = np.floor(Y / R).astype(int) + dr
        off = (r % 2) * R
        c = np.round((X - off) / Wd).astype(int)
        cx, cy = c * Wd + off, r * R
        hit = (np.hypot(X - cx, Y - cy) < R) & ~found
        ocx[hit], ocy[hit], orow[hit], ocol[hit] = cx[hit], cy[hit], r[hit], c[hit]
        found |= hit
    disc = (orow % 4) * 2 + (ocol % 2)
    rho, th = np.hypot(X - ocx, Y - ocy), np.arctan2(Y - ocy, X - ocx)
    cut = np.minimum(np.minimum(np.hypot(X - ocx - R, Y - ocy - R), np.hypot(X - ocx + R, Y - ocy - R)), np.hypot(X - ocx, Y - ocy - 2 * R)) - R
    ring = np.clip(np.searchsorted(edges, rho) - 1, 0, 4)
    counts = np.array([1, 5, 10, 14, 19])[None, :] + np.hstack([np.zeros((8, 2), int), L.rng.randint(-1, 2, (8, 3))])
    phase = L.rng.uniform(0, 6.283, (8, 5))
    n = counts[disc, ring]
    seg = 6.28318 / n
    j = np.floor(((th - phase[disc, ring]) % 6.28318) / seg).astype(int)
    dth = (th - phase[disc, ring]) % 6.28318 - (j + 0.5) * seg
    lo, hi = edges[ring], edges[ring + 1]
    qx, qy = np.abs(dth * rho) - (rho * seg / 2 - J / 2 - 1.4), np.abs(rho - (lo + hi) / 2) - ((hi - lo) / 2 - J / 2 - 1.4)
    D = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 1.4
    D = np.where(ring == 0, rho - (edges[1] - J / 2), D)
    D = np.maximum(D, J / 2 - cut)
    ID = disc * 200 + ring * 30 + j
    edge = np.minimum(np.minimum(X, 128 - X), np.minimum(Y, 128 - Y)) / 20
    moss = L.noise(11, 51) * 0.5 + moss_amount * np.clip(edge, 0, 1) * np.clip((L.noise(30, 52) - 0.42) * 3, 0, 1) * 0.62
    shade(L, D, ID, 1700, FAN, FAN_J, rim=1.5, wob=1.0, moss=moss)
    pits(L, D, 40, FAN_J, PAL['Setts'][3])
    return L


def setts_rows(seed):
    L = Layer(128, 128, seed)
    st = Stones(L)
    rows(L, st, [8] * 16, 8, 14, 1.3, 1.6)
    shade(L, st.D, st.ID, st.n, ROWS, ROWS_J, rim=1.5, wob=1.0, moss=L.noise(12, 51) * 0.5)
    pits(L, st.D, 35, ROWS_J, PAL['Paving brick'][3])
    return L


def slabs(seed, lane=False):
    L = Layer(64 if lane else 128, 128, seed, wrap=(not lane, True))
    st = Stones(L)
    heights = [18, 14, 16, 20, 14, 16, 14, 16]
    fit = [[14, 36, 14], [30, 34], [20, 44], [16, 30, 18], [44, 20], [13, 38, 13], [34, 30], [22, 20, 22]] if lane else None
    rows(L, st, heights, 15, 34, 1.5, 2.0, fit)
    shade(L, st.D, st.ID, st.n, SLAB, SLAB_J, rim=2.0, wob=1.2, moss=L.noise(13, 51) * 0.5)
    cracks(L, st.specs, 0.15, SLAB_J, PAL['Pale stone'][3])
    pits(L, st.D, 25 if lane else 50, SLAB_J, PAL['Pale stone'][3])
    return L


def border(seed, upright):
    """One row of yellow stones to edge a path."""
    L = Layer(9 if upright else 128, 128 if upright else 9, seed, wrap=(not upright, upright))
    st = Stones(L)
    p = L.rng.uniform(0, 10)
    while p < 128 + 10:
        bw = L.rng.uniform(9, 14)
        st.box(*((4.5, p + bw / 2, 8.2, bw - 1.2) if upright else (p + bw / 2, 4.5, bw - 1.2, 8.2)), 1.8)
        p += bw
        if p > 128 - 9 and p < 128:
            break
    shade(L, st.D, st.ID, st.n, OCHRE, OCHRE_J, rim=1.6, wob=0.8)
    return L


def border_corner(seed):
    L = Layer(9, 9, seed, wrap=(False, False))
    st = Stones(L)
    st.box(4.5, 4.5, 8.2, 8.2, 1.8)
    shade(L, st.D, st.ID, st.n, OCHRE, OCHRE_J, rim=1.6, wob=0.5)
    return L


def loose(seed, palette, w=44, h=28, n=6, big=1.0):
    """A few stones on their own, for where the paving breaks up into the grass."""
    L = Layer(w, h, seed, wrap=(False, False))
    st = Stones(L)
    for i in range(n):
        st.box(L.rng.uniform(7, w - 7), L.rng.uniform(6, h - 6), L.rng.uniform(7, 11) * big, L.rng.uniform(5.5, 7) * big, 1.7, L.rng.uniform(-0.5, 0.5))
    shade(L, st.D, st.ID, st.n, palette, None, rim=1.5, light=0.08, dark=0.16, wob=0.9)
    return L


# ---------------------------------------------------------------- grass
G_DARK, G_BASE, G_LIGHT, G_TIP = PAL['Grass']
G_MID, G_DEEP = G_BASE, PAL['Leaves'][1]


def grass(L, dens, blades=1.0):
    """Grass wherever dens is high, thinning out into single sprigs where it is low."""
    cov = (dens + (L.noise(4, 1) - 0.5) * 0.8 + (L.noise(9, 2) - 0.5) * 0.5) > 0.5
    n = L.noise(13, 3)
    base = np.where((n > 0.62)[..., None], rgb(G_LIGHT), rgb(G_BASE))
    rim = cov & ~(np.roll(np.roll(cov, -4, 0), -4, 1))            # its lower right edge is a little darker, so it has some thickness
    base = np.where(rim[..., None], rgb(G_DARK), base)
    L.paint(cov, base)
    count = int(np.clip(dens, 0, 1).sum() / (S * S) / 15 * blades)
    done = tries = 0
    while done < count and tries < count * 40:
        tries += 1
        x, y = L.rng.uniform(0, L.w), L.rng.uniform(0, L.h)
        d = dens[int(y * S) % L.H, int(x * S) % L.W]
        if d < 0.12 or L.rng.rand() > d + 0.2:
            continue
        done += 1
        k = L.rng.rand()
        if k < 0.55:                                               # a dark clump of three blades
            c = G_DARK if L.rng.rand() < 0.85 else G_DEEP
            for dx in (-1.8, 0, 1.8):
                L.stroke(x, y, x + dx + L.rng.uniform(-0.5, 0.5), y - L.rng.uniform(2.6, 4.6), 1.1, c)
        elif k < 0.85:                                             # light blades
            for i in range(L.rng.randint(1, 3)):
                ox = L.rng.uniform(-1.5, 1.5)
                L.stroke(x + ox, y, x + ox * 1.8, y - L.rng.uniform(2.5, 4.2), 1.0, G_TIP if L.rng.rand() < 0.5 else G_LIGHT)
        else:                                                      # clover: three small round leaves
            for ax, ay in ((-1.1, 0.4), (1.1, 0.4), (0, -1.2)):
                L.dot(x + ax, y + ay, 0.95, G_TIP)
            L.dot(x, y, 0.5, G_DARK)


def grass_tile(seed):
    L = Layer(128, 128, seed)
    grass(L, np.full((L.H, L.W), 2.0), 0.3)
    return L


def ramp(v, a, b):
    return np.clip((v - a) / (b - a), 0, 1)


def grass_edge(seed, side):
    """The ragged edge of a lawn. side says which side of the lawn it is laid along. The lawn's edge runs 8 pixels
    in from the inner side of the strip."""
    flat = side in ('top', 'bottom')
    L = Layer(128 if flat else 28, 28 if flat else 128, seed, wrap=(flat, not flat))
    v = {'top': L.Y, 'bottom': 28 - L.Y, 'left': L.X, 'right': 28 - L.X}[side]      # 0 at the outer side, 28 at the inner
    dens = ramp(v, 3, 15) * (1 - 0.8 * ramp(v, 22, 28))
    grass(L, dens * 1.05, 0.9)
    return L


def grass_corner(seed, corner):
    L = Layer(28, 28, seed, wrap=(False, False))
    px, py = (20 if 'left' in corner else 8), (20 if 'top' in corner else 8)       # the corner of the lawn, in this piece
    grass(L, (1 - ramp(np.hypot(L.X - px, L.Y - py), 5, 17)) * 1.05, 0.9)
    return L


def grass_patch(seed, size):
    L = Layer(size, size, seed, wrap=(False, False))
    r = np.hypot(L.X - size / 2, L.Y - size / 2)
    grass(L, (1 - ramp(r, size * 0.12, size * 0.44)) * 1.0, 0.9)
    return L


def tuft(seed, w=20, h=18, n=11):
    L = Layer(w, h, seed, wrap=(False, False))
    bx, by = w / 2, h - 2.5
    L.dot(bx, by - 0.5, 3.4, PAL['Leaves'][0])
    order = sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2))      # the outer blades first, the middle ones on top
    for i in order:
        a = (i / (n - 1) - 0.5) * 2.0 + L.rng.uniform(-0.1, 0.1)
        ln = (h - 6) * (1 - 0.35 * abs(i / (n - 1) - 0.5) * 2) * L.rng.uniform(0.85, 1.0)
        tx, ty = bx + np.sin(a) * ln, by - np.cos(a) * ln
        mx, my = bx + np.sin(a) * ln * 0.55, by - np.cos(a) * ln * 0.55
        L.stroke(bx + np.sin(a) * 1.5, by, mx, my, 2.6, PAL['Leaves'][1])
        L.stroke(mx, my, tx, ty, 1.7, PAL['Leaves'][1])
        L.stroke(bx + np.sin(a) * 1.5 - 0.5, by - 1, mx - 0.5, my, 1.3, PAL['Leaves'][2])
        L.stroke(mx - 0.4, my, tx, ty, 1.0, PAL['Leaves'][3])
    return L


def flowers(seed, petal, heart, n=6, size=24):
    L = Layer(size, size, seed, wrap=(False, False))
    spots = [(L.rng.uniform(4, size - 4), L.rng.uniform(5, size - 4)) for i in range(n)]
    for x, y in spots:                                                 # leaves first
        for dx in (-2.2, 2.2):
            L.stroke(x, y + 1.5, x + dx, y + 0.2 + L.rng.uniform(-0.8, 0.8), 1.3, PAL['Leaves'][0])
    for x, y in spots:
        for ax, ay in ((-1.5, 0), (1.5, 0), (0, -1.5), (0, 1.5)):
            L.dot(x + ax, y + ay, 1.15, petal)
        L.dot(x + 1.2, y + 1.2, 0.7, mix(rgb(petal), rgb('#6A7A8A'), 0.35), 0.7)
        L.dot(x, y, 0.95, heart)
    return L


def leaves(seed, size=32, n=7):
    L = Layer(size, size, seed, wrap=(False, False))
    for i in range(n):
        x, y, a = L.rng.uniform(5, size - 5), L.rng.uniform(5, size - 5), L.rng.uniform(0, 3.14)
        c = ['#DD8E2C', '#CC7A2C', '#E4B43C', '#C98A2E'][L.rng.randint(4)]
        iy, ix, X, Y = L.win(x - 5, y - 5, x + 5, y + 5)
        d = sd_box(X, Y, x, y, 6.4, 3.4, 1.7, a)
        up = np.clip(-((X - x) + (Y - y)) / 4, -1, 1)
        L.paint_win(iy, ix, np.clip(0.5 - d * S, 0, 1), np.clip(rgb(c)[None, None, :] * (1 + 0.16 * up)[..., None], 0, 1))
        L.stroke(x - np.cos(a) * 3.6, y - np.sin(a) * 3.6, x + np.cos(a) * 2.4, y + np.sin(a) * 2.4, 0.8, mix(rgb(c), rgb('#5A2E16'), 0.55), 0.85)
    return L


def pebbles(seed, w=24, h=20, n=7):
    L = Layer(w, h, seed, wrap=(False, False))
    st = Stones(L)
    for i in range(n):
        s = L.rng.uniform(2.6, 5.5)
        st.box(L.rng.uniform(4, w - 4), L.rng.uniform(4, h - 4), s, s * L.rng.uniform(0.7, 0.95), s * 0.4, L.rng.uniform(-1, 1))
    shade(L, st.D, st.ID, st.n, PAL['Track bed'][2:] + PAL['Concrete'][:2], None, rim=1.2, light=0.12, dark=0.2, wob=0.4, blotch=0.3)
    return L


def puddle(seed, w=46, h=30):
    L = Layer(w, h, seed, wrap=(False, False))
    d = (np.hypot((L.X - w / 2) / (w / 2 - 4), (L.Y - h / 2) / (h / 2 - 4)) - 1) * (h / 2 - 4) + (L.noise(9, 1) - 0.5) * 7 + (L.noise(4, 2) - 0.5) * 2.5
    water = np.where((L.noise(7, 3) > 0.62)[..., None], rgb(PAL['Water'][2]), rgb(PAL['Water'][1]))
    water = np.where(((d > -2.6) & (L.X + L.Y < (w + h) / 2))[..., None], rgb(PAL['Water'][0]), water)      # the far bank shows dark in the water
    water = np.where((d > -1.1)[..., None], rgb(PAL['Setts'][0]), water)                                  # the wet stone round it
    L.paint(np.clip(0.5 - d * S, 0, 1), water)
    for i in range(3):
        x, y = w / 2 + L.rng.uniform(-8, 6), h / 2 + L.rng.uniform(-4, 5)
        L.stroke(x, y, x + L.rng.uniform(4, 8), y, 1.0, PAL['Water'][3])
    return L


def manhole(seed, size=22):
    L = Layer(size, size, seed, wrap=(False, False))
    c = size / 2
    r = np.hypot(L.X - c, L.Y - c)
    tl = np.clip(-((L.X - c) + (L.Y - c)) / size * 1.4, -1, 1)
    rust = np.where((L.noise(6, 1) > 0.62)[..., None], rgb(PAL['Track bed'][1]), rgb(PAL['Rail'][1]))
    L.paint(np.clip(0.5 - (r - (c - 0.8)) * S, 0, 1), rgb(PAL['Rail'][0]))
    L.paint(np.clip(0.5 - (r - (c - 2.2)) * S, 0, 1), np.clip(rgb(PAL['Rail'][1])[None, None, :] * (1 + 0.35 * tl)[..., None], 0, 1))
    L.paint(np.clip(0.5 - (r - (c - 3.8)) * S, 0, 1), rgb(PAL['Rail'][0]))
    L.paint(np.clip(0.5 - (r - (c - 4.6)) * S, 0, 1), rust)
    for gx in np.arange(c - 6, c + 6.5, 3):                            # rows of studs
        for gy in np.arange(c - 6, c + 6.5, 3):
            if np.hypot(gx - c, gy - c) < c - 5.4:
                L.dot(gx + 0.5, gy + 0.5, 0.9, PAL['Rail'][0])
                L.dot(gx, gy, 0.9, PAL['Rail'][2])
    return L


def drain(seed, w=20, h=14):
    L = Layer(w, h, seed, wrap=(False, False))
    L.paint(np.clip(0.5 - sd_box(L.X, L.Y, w / 2, h / 2, w - 1, h - 1, 1.2) * S, 0, 1), rgb(PAL['Rail'][0]))
    L.paint(np.clip(0.5 - sd_box(L.X, L.Y, w / 2, h / 2, w - 4, h - 4, 0.6) * S, 0, 1), rgb(PAL['Rail'][1]))
    for x in np.arange(4.5, w - 3, 3):
        L.paint(np.clip(0.5 - sd_box(L.X, L.Y, x, h / 2, 1.5, h - 6, 0.5) * S, 0, 1), rgb('#2E1C14'))
        L.stroke(x + 1.25, 3.5, x + 1.25, h - 3.5, 0.6, PAL['Rail'][2], 0.7)
    return L


# ---------------------------------------------------------------- all of it
def build(root):
    made = {}

    def save(name, L, colors, use, repeat='both ways'):
        im = L.finish(colors)
        os.makedirs(root, exist_ok=True)
        if np.asarray(im)[..., 3].min() == 255:
            im = im.convert('RGB')
        im.save(f'{root}/{name}.png')
        made[name] = dict(w=im.width, h=im.height, metres_wide=im.width / PPM, metres_tall=im.height / PPM, repeat=repeat, use=use)

    save('setts-fan', fan(101, 0.0), 32, 'the main floor of the square: setts laid in scales')
    save('setts-fan-mossy', fan(101, 1.0), 32, 'the same stones with moss and grass in the joints; fits against setts-fan on every side')
    save('setts-rows', setts_rows(102), 32, 'small stones in rows, in mixed colours')
    save('slabs', slabs(103), 24, 'big pale stones for wide walks')
    save('path-lane', slabs(104, True), 24, 'a path 2 metres wide of big pale stones', 'up and down')
    save('border-across', border(105, False), 12, 'a row of yellow stones to edge a path that runs left to right', 'sideways')
    save('border-along', border(106, True), 12, 'a row of yellow stones to edge a path that runs up and down', 'up and down')
    save('border-corner', border_corner(107), 8, 'one yellow stone where two borders meet', 'no')
    save('grass', grass_tile(110), 16, 'lawn')
    for i, side in enumerate(('top', 'bottom', 'left', 'right')):
        save(f'grass-edge-{side}', grass_edge(111 + i, side), 12, f'the ragged {side} edge of a lawn, laid over the stones', 'sideways' if side in ('top', 'bottom') else 'up and down')
    for i, (corner, short) in enumerate((('top-left', 'tl'), ('top-right', 'tr'), ('bottom-left', 'bl'), ('bottom-right', 'br'))):      # named like every other ground: -corner-tl, -tr, -bl, -br
        save(f'grass-corner-{short}', grass_corner(115 + i, corner), 12, f'the {corner} corner of a lawn', 'no')
    save('grass-patch-small', grass_patch(120, 20), 12, 'grass growing up between the stones', 'no')
    save('grass-patch-large', grass_patch(121, 36), 12, 'grass growing up between the stones', 'no')
    save('tuft-a', tuft(122), 8, 'a tuft of long grass', 'no')
    save('tuft-b', tuft(123, 16, 14, 8), 8, 'a small tuft of long grass', 'no')
    save('tuft-c', tuft(124, 26, 20, 14), 8, 'a wide tuft of long grass', 'no')
    save('flowers-white', flowers(125, '#FFFFFF', '#F2C230'), 10, 'daisies', 'no')
    save('flowers-yellow', flowers(126, '#F6D23A', '#E08A1E', 5), 10, 'dandelions', 'no')
    save('flowers-blue', flowers(127, '#8FB6F2', '#FFF3B0', 7), 10, 'small blue flowers', 'no')
    save('leaves-a', leaves(128), 12, 'fallen leaves', 'no')
    save('leaves-b', leaves(138, 24, 4), 12, 'fallen leaves', 'no')
    save('leaves-c', leaves(139, 14, 2), 12, 'fallen leaves', 'no')
    save('pebbles', pebbles(129), 10, 'small loose stones', 'no')
    save('loose-setts', loose(130, FAN), 16, 'setts on their own, where the paving breaks up into the grass', 'no')
    save('loose-slabs', loose(131, SLAB, 56, 40, 4, 1.7), 16, 'pale stones on their own', 'no')
    save('puddle', puddle(132), 10, 'a puddle', 'no')
    save('manhole', manhole(133), 10, 'an iron cover', 'no')
    save('drain', drain(134), 8, 'a drain', 'no')
    json.dump({'texture_pixels_per_metre': PPM, 'textures': made}, open(f'{root}/ground.json', 'w'), indent=1)
    print(len(made), 'pieces')


if __name__ == '__main__':
    build(sys.argv[1])
