# Tools for painting the game's textures.
# A texture is painted on a grid four times finer than the finished picture, and then every 4 x 4 block is averaged
# into one pixel. That gives the in-between shades along the edges of stones, planks and lines, so the texture is
# not just "this colour or that colour", as in the textures of DS games. Last, the picture is brought down to a small
# fixed set of colours, so it stays clean. Everything wraps round, so a texture can be laid side by side with itself.
import numpy as np
from PIL import Image

S = 4  # how much finer the painting grid is


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255


def mix(a, b, t):
    return a + (b - a) * t


class Canvas:
    def __init__(self, w, h, color, seed=1):
        self.w, self.h = w * S, h * S
        self.px = np.empty((self.h, self.w, 3))
        self.px[:] = rgb(color)
        self.rng = np.random.RandomState(seed)
        self.yy, self.xx = np.mgrid[0:self.h, 0:self.w]

    # ------------------------------------------------------------ noise that wraps round
    def noise(self, cells_x, cells_y=None, seed=None):
        """Soft blotches between 0 and 1: cells_x by cells_y random values, blended smoothly."""
        cells_y = cells_y or cells_x
        r = np.random.RandomState(self.rng.randint(1 << 30) if seed is None else seed).rand(cells_y, cells_x)
        fx, fy = self.xx * cells_x / self.w, self.yy * cells_y / self.h
        x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
        tx, ty = fx - x0, fy - y0
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        x0, y0, x1, y1 = x0 % cells_x, y0 % cells_y, (x0 + 1) % cells_x, (y0 + 1) % cells_y
        return (r[y0, x0] * (1 - tx) + r[y0, x1] * tx) * (1 - ty) + (r[y1, x0] * (1 - tx) + r[y1, x1] * tx) * ty

    def shade(self, amount):
        """Makes the whole picture lighter (amount above 0) or darker (below 0); amount may differ per pixel."""
        a = np.asarray(amount, float)
        if a.ndim == 2:
            a = a[..., None]
        self.px = np.clip(self.px * (1 + a), 0, 1)

    def mottle(self, cells, strength, cells_y=None):
        self.shade((self.noise(cells, cells_y) - 0.5) * 2 * strength)

    # ------------------------------------------------------------ shapes, in finished pixels, wrapping round
    def _local(self, x, y):
        """Distance of every painting pixel from x, y, the short way round."""
        dx = (self.xx + 0.5 - x * S + self.w / 2) % self.w - self.w / 2
        dy = (self.yy + 0.5 - y * S + self.h / 2) % self.h - self.h / 2
        return dx / S, dy / S

    def block(self, x, y, w, h, color, round_=1.0, rim=1.2, light=0.16, dark=0.2, tone=0.0, flat=None):
        """A stone, brick, tile or plank with its top left corner at x, y. It is lit from the top left: a lighter rim
        along the top and left, a darker one along the bottom and right. tone makes this one block lighter or darker.
        Returns the mask of the block (1 inside, 0 outside, in between on its edge)."""
        dx, dy = self._local(x + w / 2, y + h / 2)
        qx, qy = np.abs(dx) - (w / 2 - round_), np.abs(dy) - (h / 2 - round_)
        dist = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - round_   # below 0 inside
        m = np.clip(0.5 - dist * S, 0, 1)
        inside = np.clip(-dist / rim, 0, 1)                   # 0 on the edge, 1 well inside
        tl = np.clip((-dx / (w / 2) - dy / (h / 2)) * 0.7, -1, 1)        # +1 towards the top left, -1 bottom right
        edge = 1 - inside
        c = rgb(color) * (1 + tone)
        if flat is not None:
            c = c * (1 + flat)
        lit = 1 + edge * np.where(tl > 0, light * tl, dark * tl)
        col = np.clip(c[None, None, :] * lit[..., None], 0, 1)
        self.px = self.px * (1 - m[..., None]) + col * m[..., None]
        return m

    def line(self, x0, y0, x1, y1, width, color, strength=1.0):
        """A straight line between two points (finished pixels). No wrapping: keep it inside the picture, or use
        hline / vline, which wrap."""
        px, py = (self.xx + 0.5) / S, (self.yy + 0.5) / S
        vx, vy = x1 - x0, y1 - y0
        t = np.clip(((px - x0) * vx + (py - y0) * vy) / (vx * vx + vy * vy), 0, 1)
        d = np.hypot(px - x0 - t * vx, py - y0 - t * vy)
        m = np.clip((width / 2 - d) * S + 0.5, 0, 1) * strength
        self.px = self.px * (1 - m[..., None]) + rgb(color)[None, None, :] * m[..., None]

    def band(self, x, y, w, h, color, strength=1.0):
        """A plain rectangle, wrapping round."""
        dx, dy = self._local(x + w / 2, y + h / 2)
        m = (np.clip((w / 2 - np.abs(dx)) * S + 0.5, 0, 1) * np.clip((h / 2 - np.abs(dy)) * S + 0.5, 0, 1)) * strength
        self.px = self.px * (1 - m[..., None]) + rgb(color)[None, None, :] * m[..., None]
        return m

    def dot(self, x, y, r, color, strength=1.0):
        dx, dy = self._local(x, y)
        m = np.clip((r - np.hypot(dx, dy)) * S + 0.5, 0, 1) * strength
        self.px = self.px * (1 - m[..., None]) + rgb(color)[None, None, :] * m[..., None]

    # ------------------------------------------------------------ the finished picture
    def finish(self, colors=16, rich=1.15):
        """Averages the painting down to the finished size and brings it to a fixed number of colours. Averaging
        greys the colours a little, so rich puts some colour back (1 leaves it as it is)."""
        h, w = self.h // S, self.w // S
        small = self.px.reshape(h, S, w, S, 3).mean(axis=(1, 3))
        grey = small @ np.array([0.3, 0.59, 0.11])
        small = grey[..., None] + (small - grey[..., None]) * rich
        im = Image.fromarray((np.clip(small, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')
        if colors:
            im = im.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
        return im
