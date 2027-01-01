# Small toolkit for drawing the game's UI pixel by pixel.
# Everything is drawn on a grid of whole game pixels. Nothing is smoothed: a shape is a mask of pixels that are in or
# out, and each part of a piece (outline, rim, fill, highlight) is painted in one flat colour, the way DS-era UI is made.
# The only in-between shades are inside the letters, where they are part of the font.
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def rgb(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


# ---------------------------------------------------------------- masks: numpy arrays of True/False, [y, x]
def blank(w, h):
    return np.zeros((h, w), bool)


def full(w, h):
    return np.ones((h, w), bool)


def rect(w, h, x0, y0, x1, y1):
    m = blank(w, h)
    m[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = True
    return m


def chamfer(w, h, c, x=0, y=0, cw=None, ch=None, corners='tl tr bl br'):
    """A cw x ch box at x, y on a w x h canvas, with c-pixel diagonal corners (c = 0 gives square corners)."""
    cw = w if cw is None else cw
    ch = h if ch is None else ch
    m = blank(w, h)
    m[y:y + ch, x:x + cw] = True
    for i in range(c):
        n = c - i
        if 'tl' in corners: m[y + i, x:x + n] = False
        if 'tr' in corners: m[y + i, x + cw - n:x + cw] = False
        if 'bl' in corners: m[y + ch - 1 - i, x:x + n] = False
        if 'br' in corners: m[y + ch - 1 - i, x + cw - n:x + cw] = False
    return m


def rounded(w, h, prof, x=0, y=0, cw=None, ch=None):
    """Like chamfer, but the inset of each corner row is given: prof = [3, 1, 1] is a small round corner."""
    cw = w if cw is None else cw
    ch = h if ch is None else ch
    m = blank(w, h)
    m[y:y + ch, x:x + cw] = True
    for i, n in enumerate(prof):
        m[y + i, x:x + n] = False
        m[y + i, x + cw - n:x + cw] = False
        m[y + ch - 1 - i, x:x + n] = False
        m[y + ch - 1 - i, x + cw - n:x + cw] = False
    return m


def disc(w, h, cx, cy, r):
    """A pixel disc. cx, cy may end in .5 for a disc with an even diameter."""
    yy, xx = np.mgrid[0:h, 0:w]
    return (xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= r * r


def poly(w, h, pts):
    im = Image.new('1', (w, h), 0)
    ImageDraw.Draw(im).polygon([(float(a), float(b)) for a, b in pts], fill=1)
    return np.array(im, bool)


def stroke(w, h, pts, width=1):
    """A hard-edged line through the points, width pixels thick."""
    im = Image.new('1', (w, h), 0)
    d = ImageDraw.Draw(im)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) * 2 + 1
        for i in range(n + 1):
            t = i / n
            cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            if width <= 1:
                d.point((round(cx), round(cy)), fill=1)
            else:
                o = (width - 1) / 2
                d.rectangle((round(cx - o), round(cy - o), round(cx - o) + width - 1, round(cy - o) + width - 1), fill=1)
    return np.array(im, bool)


def shift(m, dx, dy):
    """The mask moved dx to the right and dy down."""
    r = np.zeros_like(m)
    h, w = m.shape
    xs0, xs1 = max(0, -dx), min(w, w - dx)
    ys0, ys1 = max(0, -dy), min(h, h - dy)
    if xs1 > xs0 and ys1 > ys0:
        r[ys0 + dy:ys1 + dy, xs0 + dx:xs1 + dx] = m[ys0:ys1, xs0:xs1]
    return r


def erode(m, n=1, diag=False):
    for _ in range(n):
        p = np.pad(m, 1)
        r = p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
        if diag:
            r &= p[:-2, :-2] & p[:-2, 2:] & p[2:, :-2] & p[2:, 2:]
        m = r
    return m


def dilate(m, n=1, diag=True):
    for _ in range(n):
        p = np.pad(m, 1)
        r = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        if diag:
            r |= p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        m = r
    return m


def top(m): return m & ~shift(m, 0, 1)        # pixels with nothing of the shape above them
def bottom(m): return m & ~shift(m, 0, -1)
def left(m): return m & ~shift(m, 1, 0)
def right(m): return m & ~shift(m, -1, 0)
def ring(m, n=1, diag=False): return m & ~erode(m, n, diag)


def lit(m):
    """The edge pixels of a shape that catch the light (top and left), and the ones in shade (bottom and right)."""
    hi, lo = top(m) | left(m), bottom(m) | right(m)
    return hi & ~lo, lo & ~hi


# ---------------------------------------------------------------- pictures
class Pic:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = np.zeros((h, w, 4), np.uint8)

    def paint(self, mask, color):
        self.px[mask] = (*rgb(color), 255)
        return self

    def clear(self, mask):
        self.px[mask] = (0, 0, 0, 0)
        return self

    def solid(self):
        return self.px[..., 3] > 0

    def paste(self, other, x, y):
        """Puts another picture on top of this one at x, y. Letters keep their in-between shades."""
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(self.w, x + other.w), min(self.h, y + other.h)
        if x1 <= x0 or y1 <= y0:
            return self
        src = other.px[y0 - y:y1 - y, x0 - x:x1 - x].astype(float)
        dst = self.px[y0:y1, x0:x1].astype(float)
        a = src[..., 3:4] / 255
        out = np.empty_like(dst)
        out[..., :3] = src[..., :3] * a + dst[..., :3] * (1 - a)
        out[..., 3:4] = np.maximum(dst[..., 3:4], src[..., 3:4])
        # where this picture was empty, take the other picture as it is
        empty = dst[..., 3] == 0
        out[empty] = src[empty]
        self.px[y0:y1, x0:x1] = np.round(out).astype(np.uint8)
        return self

    def levels(self, lv, x, y, color):
        """Stamps letters: lv holds 0 (clear), 1, 2 or 3 (full) per pixel. Only onto pixels that are already solid."""
        h, w = lv.shape
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(self.w, x + w), min(self.h, y + h)
        if x1 <= x0 or y1 <= y0:
            return self
        a = (lv[y0 - y:y1 - y, x0 - x:x1 - x] / 3)[..., None]
        dst = self.px[y0:y1, x0:x1].astype(float)
        c = np.array(rgb(color), float)
        ok = (dst[..., 3:4] > 0)
        dst[..., :3] = np.where(ok, c * a + dst[..., :3] * (1 - a), dst[..., :3])
        self.px[y0:y1, x0:x1] = np.round(dst).astype(np.uint8)
        return self

    def mask_at(self, m, x, y):
        """A small mask placed on a canvas the size of this picture."""
        big = blank(self.w, self.h)
        h, w = m.shape
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(self.w, x + w), min(self.h, y + h)
        if x1 > x0 and y1 > y0:
            big[y0:y1, x0:x1] = m[y0 - y:y1 - y, x0 - x:x1 - x]
        return big

    def flip_h(self):
        p = Pic(self.w, self.h)
        p.px = self.px[:, ::-1].copy()
        return p

    def flip_v(self):
        p = Pic(self.w, self.h)
        p.px = self.px[::-1].copy()
        return p

    def crop(self, x, y, w, h):
        p = Pic(w, h)
        p.px = self.px[y:y + h, x:x + w].copy()
        return p

    def image(self):
        return Image.fromarray(self.px, 'RGBA')

    def save(self, path):
        self.image().save(path)


def sprite(rows, pal):
    """A picture typed out by hand: one letter per pixel, looked up in pal. '.' is clear."""
    h, w = len(rows), max(len(r) for r in rows)
    p = Pic(w, h)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.' and ch != ' ':
                p.px[y, x] = (*rgb(pal[ch]), 255)
    return p


# ---------------------------------------------------------------- letters
_fonts = {}


def firm(a):
    """Four strengths per pixel, with the strokes firmed up so stems come out solid, as in a hand-made DS font."""
    return np.round(np.clip((a - 0.12) * 1.45, 0, 1) * 3).astype(np.uint8)


class Face:
    """One size of the game font, drawn from Rounded M+ onto the pixel grid."""

    def __init__(self, ttf, size):
        key = (ttf, size)
        if key not in _fonts:
            _fonts[key] = ImageFont.truetype(ttf, size)
        self.ft = _fonts[key]
        bb = self.ft.getbbox('H')
        self.cap_top, self.cap = bb[1], bb[3] - bb[1]
        self.height = self.ft.getbbox('gjpqy')[3] - self.cap_top

    def glyph(self, ch):
        """(advance, x, y from the top of a capital, levels) for one letter. levels is None for a space."""
        adv = round(self.ft.getlength(ch))
        bb = self.ft.getbbox(ch)
        m = self.ft.getmask(ch, mode='L')
        w, h = m.size
        if w == 0 or h == 0:
            return adv, 0, 0, None
        a = np.frombuffer(bytes(m), dtype=np.uint8).reshape(h, w).astype(float) / 255
        return adv, bb[0], bb[1] - self.cap_top, firm(a)

    def width(self, text, track=0, space=0):
        return sum(self.glyph(c)[0] + track + (space if c == ' ' else 0) for c in text) - (track if text else 0)

    def run(self, text, track=0, space=0):
        """The whole text as one block of levels. Returns (levels, x, y): where the block sits relative to the start
        of the text and the top of a capital."""
        items, x = [], 0
        for ch in text:
            adv, gx, gy, lv = self.glyph(ch)
            if lv is not None:
                items.append((x + gx, gy, lv))
            x += adv + track + (space if ch == ' ' else 0)
        if not items:
            return np.zeros((1, 1), np.uint8), 0, 0
        x0 = min(i[0] for i in items)
        y0 = min(i[1] for i in items)
        x1 = max(i[0] + i[2].shape[1] for i in items)
        y1 = max(i[1] + i[2].shape[0] for i in items)
        out = np.zeros((y1 - y0, x1 - x0), np.uint8)
        for gx, gy, lv in items:
            h, w = lv.shape
            out[gy - y0:gy - y0 + h, gx - x0:gx - x0 + w] = np.maximum(out[gy - y0:gy - y0 + h, gx - x0:gx - x0 + w], lv)
        return out, x0, y0


def write(pic, face, text, x, y, color, track=0, space=0):
    """Plain letters. x, y is the left end of the text and the top of a capital letter."""
    lv, ox, oy = face.run(text, track, space)
    pic.levels(lv, x + ox, y + oy, color)


def write_outlined(pic, face, text, x, y, color, edge, track=0, space=0, drop=1):
    """Light letters with a dark line round them, as on DS buttons and titles. The line is a little heavier below."""
    lv, ox, oy = face.run(text, track, space)
    h, w = lv.shape
    pad = 2 + drop
    big = np.zeros((h + 2 * pad, w + 2 * pad), bool)
    big[pad:pad + h, pad:pad + w] = lv > 0
    line = dilate(big, 1, True)
    for d in range(1, drop + 1):
        line |= shift(dilate(big, 1, True), 0, d)
    pic.paint(pic.mask_at(line, x + ox - pad, y + oy - pad), edge)
    pic.levels(lv, x + ox, y + oy, color)
