# Draws every UI piece of the game for one set (360, 390 or 414 game pixels wide).
# Usage: python3 make_ui.py <folder with MPLUSRounded1c-Medium.ttf and -Bold.ttf> <set width> <output folder>
# It writes pieces/<name>.png (one picture per piece), ui.png (all pieces on one sheet) and ui.json (where each piece
# is on the sheet, and for stretchable pieces where they may be stretched).
#
# The pieces are drawn on whole game pixels in flat colours with hard edges. A piece is never scaled: each set has its
# own drawing of it, a little bigger in the 390 and 414 sets.
import json, os, sys
import numpy as np
from PIL import Image
from straight_dollar import bold_with_straight_dollar
from pixel import (Pic, Face, rgb, blank, rect, chamfer, rounded, disc, poly, stroke, shift, erode, dilate, top, bottom,
                   left, right, ring, write, write_outlined)

# ---------------------------------------------------------------- colours
OUT = '#2E1C14'        # outlines: a very dark brown, never black
INK = '#3A2418'        # letters on paper
CREAM = '#FFF6DC'      # letters on coloured plates
PAPER_HI, PAPER, PAPER_SH, PAPER_LINE = '#FFFBEA', '#FAF0CF', '#E9DBAE', '#D9C48C'
TAG_HI, TAG, TAG_SH = '#FBE6B4', '#F1D092', '#D2A660'
FLAP_L, FLAP, FLAP_D, FLAP_OUT = '#3D3A35', '#2C2A27', '#1D1B19', '#0E0D0C'
FLAP_INK = '#F6ECCF'
PAL = {  # out: outline, dd: the side of the plate, d: rim, m: face, l: light
    'red':    dict(out='#4C1213', dd='#7E1F1E', d='#A92E26', m='#CF4630', l='#F0765A'),
    'orange': dict(out='#4A230C', dd='#8A4712', d='#C06E1E', m='#E8942F', l='#FCC46A'),
    'green':  dict(out='#10301F', dd='#1B4D36', d='#27694A', m='#37885F', l='#62B283'),
    'navy':   dict(out='#101D3A', dd='#1B2F57', d='#294674', m='#3A5C96', l='#6487C0'),
    'wood':   dict(out='#2E1C14', dd='#552C14', d='#7A4520', m='#A9682F', l='#D39A56'),
    'brass':  dict(out='#4F3410', dd='#7A5215', d='#A87A22', m='#D9A93A', l='#F8DC7A'),
}


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return '#%02X%02X%02X' % tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


# ---------------------------------------------------------------- the set
class Set:
    def __init__(self, width, ttf):
        self.W = width
        self.s = width / 360
        self.margin = 4
        self.gap = 2
        self.full = width - 2 * self.margin
        self.third = (self.full - 2 * self.gap) // 3
        self.half = (self.full - self.gap) // 2
        self.btn_h = self.u(46)
        self.box_h = self.u(76)
        self.bar_h = self.u(34)
        px = lambda n: round(n * self.s)
        file = lambda weight: next(f for f in (f'{ttf}/MPLUSRounded1c-{weight}.ttf', f'{ttf}/{weight}.ttf') if os.path.exists(f))
        self.small = Face(file('Medium'), px(12))
        self.medium = Face(file('Medium'), px(16))
        self.text = Face(file('Medium'), px(24))
        bold = bold_with_straight_dollar(file('Bold'))
        self.large = Face(bold, px(22))
        self.tab = Face(bold, px(17))              # the letters on the corner tabs
        self.pieces = {}   # name -> Pic
        self.meta = {}     # name -> extra facts for the game

    def u(self, n):
        """A length from the 360 drawing, in this set's pixels."""
        return max(1, round(n * self.s))

    def add(self, name, pic, **meta):
        self.pieces[name] = pic
        if meta:
            self.meta[name] = meta
        return pic


def rings(pic, m, spec):
    """Paints rings from the edge of m inwards: spec = [(pixels, colour), ...]. Returns what is left in the middle."""
    for n, col in spec:
        inner = erode(m, n)
        if col:
            pic.paint(m & ~inner, col)
        m = inner
    return m


def body(pic, face, depth, out, side, pressed=False):
    """The outline and the side of a piece that stands up from the screen. face is the mask of its top surface at the
    top of the picture; depth is how far it stands up. Pressed pieces sink until one pixel of the side is left.
    Returns the mask of the top surface inside the outline."""
    if pressed:
        face = shift(face, 0, depth - 1)
        depth = 1
    sil = face.copy()
    for d in range(1, depth + 1):
        sil |= shift(face, 0, d)
    pic.paint(sil, out)
    inside = erode(sil)
    pic.paint(inside & ~face, side)
    return inside & face


def label(pic, face, text, cx, cy, color, edge=None, track=1, space=0, drop=1):
    """Letters centred on cx, cy (cy is the middle of a capital letter)."""
    lv, ox, oy = face.run(text, track, space)
    x = cx - (lv.shape[1] + 1) // 2 - ox
    y = cy - (face.cap + 1) // 2
    if edge:
        write_outlined(pic, face, text, x, y, color, edge, track, space, drop)
    else:
        write(pic, face, text, x, y, color, track, space)


def bounds(m):
    ys, xs = np.where(m)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def screw(pic, x, y, pal):
    """A small round screw head, 5 x 5, with its slot."""
    for dy, row in enumerate(['.ooo.', 'ollmo', 'olsmo', 'ommdo', '.ooo.']):
        for dx, ch in enumerate(row):
            if ch != '.':
                pic.px[y + dy, x + dx] = (*rgb({'o': pal['out'], 'l': pal['l'], 'm': pal['m'], 'd': pal['d'], 's': pal['dd']}[ch]), 255)


# ---------------------------------------------------------------- paper pieces
def printed_border(pic, paper, inset, notch, color):
    """The thin printed line round a sheet of paper, with the corners turned inwards as on tickets and telegrams."""
    b = erode(paper, inset)
    x0, y0, x1, y1 = bounds(b)
    h, w = paper.shape
    for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        b &= ~disc(w, h, cx, cy, notch)
    pic.paint(ring(b), color)


def dialog_box(S):
    """The box people speak in: two lines of reading text. Cream paper in a varnished wooden frame."""
    w, h = S.full, S.box_h
    p = Pic(w, h)
    W = PAL['wood']
    face = rounded(w, h, [4, 2, 1, 1], 0, 0, w, h - 2)
    f = body(p, face, 2, OUT, W['dd'])
    p.paint(f, W['m'])
    p.paint(top(f), W['l'])
    paper = rings(p, f, [(2, None), (1, W['dd'])])
    p.paint(bottom(f) | right(f), W['d'])
    p.paint(paper, PAPER)
    p.paint(top(paper), PAPER_SH)
    printed_border(p, paper, 3, 4, PAPER_LINE)
    x0, y0, x1, y1 = bounds(paper)
    pitch = S.u(27)
    first = (h - 2 - (pitch + S.text.cap)) // 2
    S.add('dialog-box', p, text=dict(x=S.u(15), y=first, width=w - 2 * S.u(15), line_pitch=pitch, lines=2, font='text',
                                       tracking=1, space_extra=3, color=INK),
          arrow=dict(x=w - S.u(20), y=h - S.u(17)))
    return p


def name_tag(S):
    """The luggage tag with the speaker's name. It stretches between its two ends to fit the name."""
    cap = S.medium.cap
    h = cap + 2 * S.u(5) + 1
    lw, rw, mid = h // 2 + S.u(9), S.u(7), 8
    w = lw + mid + rw
    p = Pic(w, h)
    cut = h // 2 - 2
    m = chamfer(w, h, cut, corners='tl bl') & chamfer(w, h, 2, corners='tr br')
    p.paint(m, OUT)
    f = erode(m)
    p.paint(f, TAG)
    p.paint(top(f), TAG_HI)
    p.paint(bottom(f), TAG_SH)
    # the hole, with its red paper ring
    cy = h / 2
    cx = cut + 3.5 if h % 2 else cut + 4
    p.paint(disc(w, h, cx, cy, 3.6 if h % 2 else 4.1) & f, PAL['red']['m'])
    p.paint(disc(w, h, cx, cy, 1.6 if h % 2 else 2.1), OUT)
    S.add('name-tag', p, stretch_x=[lw, lw + mid], text=dict(x=lw, y=(h - cap) // 2, font='medium', color=INK))
    return p


def panel(S):
    """The big sheet that menus are written on. It stretches downwards between its top and its bottom."""
    w = S.full
    th, mh, bh = 14, 8, 16
    h = th + mh + bh
    p = Pic(w, h)
    W = PAL['wood']
    face = rounded(w, h, [5, 3, 2, 1, 1], 0, 0, w, h - 3)
    f = body(p, face, 3, OUT, W['dd'])
    p.paint(f, W['m'])
    p.paint(top(f) | left(f), W['l'])
    p.paint(bottom(f) | right(f), W['d'])
    paper = rings(p, f, [(4, None), (1, W['dd'])])
    # wood grain: short darker and lighter dashes along the top and bottom rails
    frame = f & ~dilate(paper, 1)
    rng = np.random.RandomState(7)
    for y in (2, 3, h - 7, h - 6):
        x = 8
        while x < w - 16:
            n = rng.randint(5, 14)
            if rng.rand() < 0.6:
                p.paint(rect(w, h, x, y, x + n, y + 1) & frame, W['d'] if y in (3, h - 6) else mix(W['m'], W['l'], 0.5))
            x += n + rng.randint(4, 12)
    p.paint(paper, PAPER)
    p.paint(top(paper), PAPER_SH)
    printed_border(p, paper, 3, 5, PAPER_LINE)
    for x, y in ((3, 3), (w - 8, 3), (3, h - 11), (w - 8, h - 11)):
        screw(p, x, y, PAL['brass'])
    S.add('panel', p, stretch_y=[th, th + mh], inside=dict(x=S.u(12), width=w - 2 * S.u(12), top=th, bottom=bh))
    return p


def row(S, selected):
    """One line in a list: something for sale, or a clue."""
    w, h = S.full - 2 * S.u(12), S.u(32)
    p = Pic(w, h)
    m = rounded(w, h, [2, 1])
    if selected:
        B = PAL['brass']
        p.paint(m, B['dd'])
        f = erode(m)
        p.paint(f, '#FFE9A2')
        p.paint(top(f), '#FFF7D0')
        p.paint(bottom(f), '#EFC867')
    else:
        p.paint(m, PAPER_LINE)
        f = erode(m)
        p.paint(f, '#F3E6BD')
        p.paint(top(f), PAPER_HI)
        p.paint(bottom(f), PAPER_SH)
    S.add('row-selected' if selected else 'row', p, text=dict(x=S.u(8), y=(h - S.medium.cap) // 2, font='medium', color=INK))
    return p


# ---------------------------------------------------------------- buttons
def plate(S, w, h, pal, pressed=False, cut=3, notch=0):
    """An enamel plate that stands 3 pixels up from the screen. Returns the picture and the mask of its face."""
    p = Pic(w, h)
    depth = 3
    face = chamfer(w, h, cut, 0, 0, w, h - depth)
    if notch:   # ticket corners: a quarter circle bitten out of each corner
        face = rect(w, h, 0, 0, w, h - depth)
        for cx, cy in ((0, 0), (w, 0), (0, h - depth), (w, h - depth)):
            face &= ~disc(w, h, cx, cy, notch)
    f = body(p, face, depth, pal['out'], pal['dd'], pressed)
    m = mix(pal['m'], pal['d'], 0.45) if pressed else pal['m']
    p.paint(f, pal['d'])
    p.paint(top(f), pal['m'] if pressed else pal['l'])
    inner = rings(p, f, [(2, None), (1, pal['dd'])])
    p.paint(inner, m)
    return p, f, inner


def button_text(S, p, f, text, pal, dy=0):
    x0, y0, x1, y1 = bounds(f)
    label(p, S.large, text, (x0 + x1) // 2, (y0 + y1) // 2 + dy, CREAM, pal['out'])


def button(S, name, text, color, w, pressed=False):
    pal = PAL[color]
    p, f, inner = plate(S, w, S.btn_h, pal, pressed)
    if text:
        button_text(S, p, f, text, pal)
    S.add(name + ('-pressed' if pressed else ''), p)
    return p


def kiosk_button(S, pressed=False):
    """The Kiosk button: a red plate under the striped awning of the kiosk."""
    pal = PAL['red']
    w, h = S.third, S.btn_h
    p, f, inner = plate(S, w, h, pal, pressed)
    x0, y0, x1, y1 = bounds(f)
    a = S.u(9)                 # how far the awning hangs down
    sw = S.u(8)                # width of one stripe
    n = max(3, round((x1 - x0) / sw) | 1)          # an odd number of stripes, so both ends are red
    edges = [x0 + round(i * (x1 - x0) / n) for i in range(n + 1)]
    awn = blank(w, h)
    for i in range(n):
        s0, s1 = edges[i], edges[i + 1]
        st = rect(w, h, s0, y0, s1, y0 + a - 2) | rect(w, h, s0 + 1, y0, s1 - 1, y0 + a - 1) | rect(w, h, s0 + 2, y0, s1 - 2, y0 + a)
        st &= f
        awn |= st
        red = i % 2 == 0
        p.paint(st, '#E4573C' if red else '#FFF3D6')
        p.paint(st & rect(w, h, 0, y0 + a - 3, w, h), '#BE3A2B' if red else '#E8D5AA')   # the hanging edge
        p.paint(st & rect(w, h, 0, y0, w, y0 + 1), '#F58A6A' if red else '#FFFFFF')
    under = (shift(awn, 0, 1) | shift(awn, 1, 0) | shift(awn, -1, 0)) & ~awn & f
    p.paint(under, pal['out'])
    p.paint(shift(under, 0, 1) & ~awn & ~under & f, pal['dd'])
    label(p, S.large, 'Kiosk', (x0 + x1) // 2, y0 + a + (y1 - y0 - a) // 2, CREAM, pal['out'])
    S.add('button-kiosk' + ('-pressed' if pressed else ''), p)
    return p


def tickets_button(S, pressed=False):
    """The Tickets button: an orange card ticket with bitten corners and a stitched line."""
    pal = PAL['orange']
    w, h = S.third, S.btn_h
    p, f, inner = plate(S, w, h, pal, pressed, notch=S.u(6))
    # the line of holes where the stub tears off, left and right
    x0, y0, x1, y1 = bounds(f)
    for x in (x0 + S.u(9), x1 - S.u(9) - 1):
        for y in range(y0 + 4, y1 - 4, 3):
            p.paint(rect(w, h, x, y, x + 1, y + 2) & inner, pal['dd'])
    button_text(S, p, f, 'Tickets', pal)
    S.add('button-tickets' + ('-pressed' if pressed else ''), p)
    return p


def lineup_button(S, pressed=False):
    """The Line up button: a green platform sign, screwed on, with a cream line round it."""
    pal = PAL['green']
    w, h = S.third, S.btn_h
    p, f, inner = plate(S, w, h, pal, pressed)
    x0, y0, x1, y1 = bounds(inner)
    p.paint(ring(erode(inner, 2)), mix(CREAM, pal['m'], 0.25))
    for x, y in ((x0 + 1, y0 + 1), (x1 - 6, y0 + 1), (x0 + 1, y1 - 6), (x1 - 6, y1 - 6)):
        p.paint(rect(w, h, x - 1, y - 1, x + 6, y + 6) & inner, mix(pal['m'], pal['d'], 0.45) if pressed else pal['m'])
        screw(p, x, y, PAL['brass'])
    button_text(S, p, f, 'Line up', pal)
    S.add('button-line-up' + ('-pressed' if pressed else ''), p)
    return p


def round_button(S, name, color, glyph, pressed=False):
    """A small round button: close or back."""
    pal = PAL[color]
    d = S.u(32) | 1
    depth = 3
    w, h = d, d + depth
    p = Pic(w, h)
    face = disc(w, h, d / 2, d / 2, d / 2)
    f = body(p, face, depth, pal['out'], pal['dd'], pressed)
    p.paint(f, pal['d'])
    fy = bounds(f)[1]
    inner = rings(p, f, [(2, None)])
    p.paint(inner, mix(pal['m'], pal['d'], 0.45) if pressed else pal['m'])
    p.paint(top(f) & rect(w, h, d // 4, 0, d - d // 4, h), pal['m'] if pressed else pal['l'])
    c = d // 2
    cy = fy - 1 + c
    r = S.u(6)
    if glyph == 'x':
        g = stroke(w, h, [(c - r, cy - r), (c + r, cy + r)], 3) | stroke(w, h, [(c - r, cy + r), (c + r, cy - r)], 3)
    else:   # an arrow pointing left
        g = poly(w, h, [(c - r - 1, cy), (c, cy - r - 1), (c, cy + r + 1)]) | rect(w, h, c, cy - 2, c + r + 1, cy + 3)
    p.paint((dilate(g) | shift(dilate(g), 0, 1)) & f, pal['out'])
    p.paint(g, CREAM)
    S.add(name + ('-pressed' if pressed else ''), p)
    return p


# ---------------------------------------------------------------- the top of the screen
def housing(S, w, h):
    """A varnished wooden case with a dark window, for the clock and the money."""
    p = Pic(w, h)
    W = PAL['wood']
    face = chamfer(w, h, 2, 0, 0, w, h - 2)
    f = body(p, face, 2, OUT, W['dd'])
    p.paint(f, W['m'])
    p.paint(top(f) | left(f), W['l'])
    p.paint(bottom(f) | right(f), W['d'])
    return p, f


def window(p, x0, y0, x1, y1):
    """A dark window let into a wooden case."""
    w, h = p.w, p.h
    m = rect(w, h, x0, y0, x1, y1)
    p.paint(m, OUT)
    f = erode(m)
    p.paint(f, FLAP_D)
    p.paint(top(f), FLAP_OUT)
    return f


def clock_icon(S, d):
    p = Pic(d, d)
    B = PAL['brass']
    m = disc(d, d, d / 2, d / 2, d / 2)
    p.paint(m, OUT)
    f = erode(m)
    p.paint(f, B['m'])
    p.paint(top(f) | left(f), B['l'])
    p.paint(bottom(f) | right(f), B['d'])
    face = erode(f, 1)
    p.paint(ring(face), B['out'])
    face = erode(face)
    p.paint(face, PAPER)
    p.paint(top(face) | left(face), PAPER_SH)
    c = d // 2
    for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)):     # the four hour marks
        r = c - 4
        p.paint(rect(d, d, c + dx * r, c + dy * r, c + dx * r + 1, c + dy * r + 1), INK)
    p.paint(stroke(d, d, [(c, c), (c, c - (c - 5))], 1), INK)               # minute hand, straight up
    p.paint(stroke(d, d, [(c, c), (c + (c - 6) * 2 // 3, c + (c - 6) // 2)], 1) | rect(d, d, c, c, c + 2, c + 1), INK)
    p.paint(rect(d, d, c, c, c + 1, c + 1), PAL['red']['m'])
    return p


def flap(S, ch):
    """One leaf of the station's split-flap board, with a digit on it."""
    cap = S.large.cap
    w = max(S.large.glyph(c)[0] for c in '0123456789') + 4
    if ch == ':':
        w = S.u(7)
    h = cap + 2 * S.u(4) + 1
    p = Pic(w, h)
    m = rounded(w, h, [1])
    p.paint(m, FLAP_OUT)
    f = erode(m)
    mid = h // 2
    if ch == ':':
        p.clear(m)
        r = 2 if S.s < 1.1 else 3
        for cy in (mid - S.u(4) - r // 2, mid + S.u(4) - r // 2 + 1):
            p.paint(rect(w, h, (w - r) // 2, cy, (w + r) // 2, cy + r), FLAP_INK)
        return p
    p.paint(f, FLAP)
    p.paint(f & rect(w, h, 0, 0, w, mid), FLAP_L)
    p.paint(top(f), '#55514A')
    adv, gx, gy, lv = S.large.glyph(ch)
    x = (w - lv.shape[1] + 1) // 2
    y = (h - cap) // 2
    p.levels(lv, x, y + gy, FLAP_INK)
    p.paint(rect(w, h, 1, mid, w - 1, mid + 1), FLAP_OUT)            # the gap between the upper and the lower leaf
    p.paint(rect(w, h, 1, mid, 2, mid + 1) | rect(w, h, w - 2, mid, w - 1, mid + 1), '#8A8478')   # the two pins
    return p


def timer(S):
    """The clock at the top of the screen: a station clock and a split-flap board that shows minutes and seconds."""
    tiles = {c: flap(S, c) for c in '0123456789:'}
    for c, t in tiles.items():
        S.add('flap-' + ('colon' if c == ':' else c), t)
    tw, th, cw = tiles['0'].w, tiles['0'].h, tiles[':'].w
    h = S.bar_h
    d = (h - 2 - 6) | 1
    pad = 4
    wx0 = pad + d + 3
    ww = 2 + tw + cw + tw + 1 + tw + 2
    w = wx0 + ww + pad
    p, f = housing(S, w, h)
    cy = (h - 2) // 2
    wy0 = cy - th // 2 - 2
    window(p, wx0, wy0, wx0 + ww, wy0 + th + 4)
    p.paste(clock_icon(S, d), pad, cy - d // 2)
    sx = wx0 + 2
    slots = [sx, sx + tw + cw, sx + tw + cw + tw + 1]
    S.add('timer', p, digits=[dict(x=x, y=wy0 + 2) for x in slots], colon=dict(x=sx + tw, y=wy0 + 2))
    return p


def coin_icon(S, d):
    p = Pic(d, d)
    B = PAL['brass']
    m = disc(d, d, d / 2, d / 2, d / 2)
    p.paint(m, B['out'])
    f = erode(m)
    p.paint(f, B['m'])
    p.paint(top(f) | left(f), B['l'])
    p.paint(bottom(f) | right(f), B['d'])
    inner = erode(f, 2)
    p.paint(ring(inner), B['d'])
    p.paint(ring(inner) & (top(inner) | left(inner)), B['dd'])
    face = S.small if d < 19 else S.medium
    lv, ox, oy = face.run('$')
    p.levels(lv, (d - lv.shape[1] + 1) // 2, (d - lv.shape[0]) // 2, B['out'])
    return p


def money(S):
    """The money counter at the top of the screen: a coin and a window for the amount."""
    h = S.bar_h
    d = (h - 2 - 10) | 1
    coin = S.add('icon-coin', coin_icon(S, d))
    pad = 4
    ww = S.large.width('$000', 1) + 2 * S.u(4)
    wx0 = pad + d + 3
    w = wx0 + ww + pad
    p, f = housing(S, w, h)
    cy = (h - 2) // 2
    wh = S.large.cap + 2 * S.u(4) + 1 + 4
    wy0 = cy - wh // 2
    window(p, wx0, wy0, wx0 + ww, wy0 + wh)
    p.paste(coin, pad, cy - d // 2)
    S.add('money', p, text=dict(right=wx0 + ww - S.u(4), y=cy - S.large.cap // 2, font='large', tracking=1, color=FLAP_INK))
    return p


def sign(S, name, text=None):
    """The station sign that says where you are: blue enamel with a cream line, screwed to the wall.
    Without text it is the blank sign, which stretches between its two ends."""
    pal = PAL['navy']
    h = S.bar_h
    tw = S.large.width(text, 1) if text else 8
    side = S.u(14)
    w = tw + 2 * side
    p = Pic(w, h)
    face = chamfer(w, h, 3, 0, 0, w, h - 2)
    f = body(p, face, 2, pal['out'], pal['dd'])
    p.paint(f, pal['m'])
    p.paint(bottom(f), pal['d'])
    p.paint(ring(erode(f, 1)), CREAM)
    x0, y0, x1, y1 = bounds(f)
    cy = (y0 + y1) // 2
    for x in (x0 + 4, x1 - 9):
        p.paint(rect(w, h, x - 1, cy - 3, x + 6, cy + 4), pal['m'])
        screw(p, x, cy - 2, PAL['brass'])
    if text:
        lv, ox, oy = S.large.run(text, 1)
        x = side - ox
        y = cy - (S.large.cap + 1) // 2 - 1
        p.levels(lv, x + ox, y + oy + 1, pal['dd'])       # a one-pixel shade under the letters
        p.levels(lv, x + ox, y + oy, CREAM)
        S.add(name, p)
    else:
        S.add(name, p, stretch_x=[side, side + 8], text=dict(x=side, y=cy - (S.large.cap + 1) // 2 - 1, font='large', tracking=1, color=CREAM))
    return p


def banner(S, name, text=None):
    """The red ribbon with the name of a menu, which hangs over the top edge of the panel."""
    pal = PAL['red']
    cap = S.large.cap
    bh = cap + 2 * S.u(5) + 1        # height of the front of the ribbon
    tail, fold = S.u(12), 4
    tw = S.large.width(text, 1) if text else 8
    side = S.u(12)
    fw = tw + 2 * side               # the front
    w, h = fw + 2 * (tail - 2), bh + fold
    p = Pic(w, h)
    fx = tail - 2
    # the two tails, a little lower and darker, each with a V cut into its end
    for sgn in (0, 1):
        t = rect(w, h, 0, fold, fx + fold + 1, fold + bh)
        v = poly(w, h, [(-1, fold + bh // 2), (S.u(5), fold - 1), (-1, fold - 1)]) | poly(w, h, [(-1, fold + bh // 2), (S.u(5), fold + bh), (-1, fold + bh)])
        t &= ~v
        tp = Pic(w, h)
        tp.paint(t, pal['out'])
        ti = erode(t)
        tp.paint(ti, pal['d'])
        tp.paint(top(ti), pal['m'])
        tp.paint(bottom(ti), pal['dd'])
        p.paste(tp.flip_h() if sgn else tp, 0, 0)
    # the little dark triangles where the ribbon folds back
    for sgn in (0, 1):
        tri = poly(w, h, [(fx, bh - 1), (fx + fold + 1, bh - 1), (fx + fold + 1, bh + fold)])
        tp = Pic(w, h)
        tp.paint(tri, pal['out'])
        p.paste(tp.flip_h() if sgn else tp, 0, 0)
    front = rect(w, h, fx, 0, fx + fw, bh)
    p.paint(front, pal['out'])
    f = erode(front)
    p.paint(f, pal['m'])
    p.paint(top(f), pal['l'])
    p.paint(bottom(f), pal['d'])
    p.paint(rect(w, h, fx + 3, 3, fx + fw - 3, 4) | rect(w, h, fx + 3, bh - 4, fx + fw - 3, bh - 3), mix(CREAM, pal['m'], 0.3))
    if text:
        label(p, S.large, text, w // 2, bh // 2, CREAM, pal['out'])
        S.add(name, p)
    else:
        S.add(name, p, stretch_x=[fx + side, fx + side + 8], text=dict(x=fx + side, y=(bh - cap) // 2, font='large', tracking=1))
    return p


# ---------------------------------------------------------------- small pictures
def arrow(S):
    """The red arrow in the corner of the box: tap to read on."""
    n = S.u(5)
    w, h = 2 * n + 3, n + 4
    p = Pic(w, h)
    tri = blank(w, h)
    for i in range(n + 1):
        tri |= rect(w, h, 1 + i, 1 + i, w - 1 - i, 2 + i)
    R = PAL['red']
    p.paint(dilate(tri, 1, False) | shift(tri, 0, 2), R['out'])
    p.paint(tri, R['m'])
    p.paint(top(tri) & rect(w, h, 2, 0, w - 2, 2), R['l'])
    p.paint(bottom(tri) & ~top(tri), R['d'])
    S.add('arrow', p)
    return p


def mark(S, name, color, pts_list):
    """A tick or a cross, drawn with a fat pen and outlined."""
    pal = PAL[color]
    n = S.u(16)
    w = h = n + 4
    g = blank(w, h)
    for pts in pts_list:
        g |= stroke(w, h, [(2 + round(x * (n - 1)), 2 + round(y * (n - 1))) for x, y in pts], 3 if S.s < 1.1 else 4)
    p = Pic(w, h)
    p.paint(dilate(g, 1, False) | shift(g, 0, 2), pal['out'])
    p.paint(g, pal['m'])
    p.paint(g & ~shift(g, 0, 1) & ~shift(g, 1, 0), pal['l'])
    p.paint(g & ~shift(g, 0, -1), pal['d'])
    S.add(name, p)
    return p


def badge(S, text):
    """A round platform number: cream on blue enamel."""
    pal = PAL['navy']
    d = S.u(29) | 1
    w, h = d, d + 2
    p = Pic(w, h)
    f = body(p, disc(w, h, d / 2, d / 2, d / 2), 2, pal['out'], pal['dd'])
    p.paint(f, pal['m'])
    p.paint(ring(erode(f, 1)), CREAM)
    p.paint(bottom(f), pal['d'])
    if text:
        lv, ox, oy = S.medium.run(text)
        x, y = (d - lv.shape[1] + 1) // 2, (d - S.medium.cap) // 2
        p.levels(lv, x, y + oy + 1, pal['dd'])
        p.levels(lv, x, y + oy, CREAM)
        S.add('badge-' + text, p)
    else:
        S.add('badge-blank', p, text=dict(center_x=d // 2, y=(d - S.medium.cap) // 2, font='medium', color=CREAM))
    return p


def ticket_icon(S):
    pal = PAL['orange']
    w, h = S.u(22), S.u(14)
    p = Pic(w, h)
    m = rect(w, h, 0, 0, w, h - 1)
    for cx, cy in ((0, 0), (w, 0), (0, h - 1), (w, h - 1)):
        m &= ~disc(w, h, cx, cy, 2.6)
    p.paint(m | shift(m, 0, 1), pal['out'])
    f = erode(m)
    p.paint(f, pal['m'])
    p.paint(top(f), pal['l'])
    p.paint(bottom(f), pal['d'])
    x = w - S.u(7)
    for y in range(2, h - 3, 2):
        p.paint(rect(w, h, x, y, x + 1, y + 1) & f, pal['dd'])
    p.paint(rect(w, h, 4, h // 2 - 3, x - 3, h // 2 - 2) & f, CREAM)
    p.paint(rect(w, h, 4, h // 2, x - 5, h // 2 + 1) & f, CREAM)
    S.add('icon-ticket', p)
    return p


# ---------------------------------------------------------------- everything
# ---------------------------------------------------------------- corner tabs, ovals and the item slot (as on the DS)
def ellipse(w, h, cx, cy, a, b):
    yy, xx = np.mgrid[0:h, 0:w]
    return ((xx - cx) / a) ** 2 + ((yy - cy) / b) ** 2 <= 1


def wood_plate(S, p, shape, crop):
    """A varnished wooden plate with a golden line inside its dark edge, and a little grain."""
    W, B = PAL['wood'], PAL['brass']
    p.paint(crop(shape), OUT)
    gold = erode(shape)
    p.paint(crop(gold), B['m']); p.paint(crop(top(gold) | left(gold)), B['l'])
    wood = erode(gold)
    p.paint(crop(wood), W['d']); p.paint(crop(top(wood)), W['m'])
    x0, y0, x1, y1 = bounds(crop(wood))
    r = np.random.RandomState(x1 * 7 + y1)
    grain = blank(p.w, p.h)
    for i in range((x1 - x0) * (y1 - y0) // 90):
        x, y, n = r.randint(x0 + 2, x1 - 6), r.randint(y0 + 2, y1), r.randint(3, 7)
        grain[y, x:min(x + n, x1 - 1)] = True
    p.paint(grain & crop(erode(wood)), W['dd'])
    return wood


def oval(S, p, cx, cy, a, b, pal, pressed):
    """The shining oval the word sits on: darker at its edge, lightest in the upper middle."""
    m = ellipse(p.w, p.h, cx, cy, a, b)
    p.paint(m, pal['out'])
    m = erode(m)
    p.paint(m, pal['dd'] if pressed else pal['d'])
    m = erode(m, S.u(2))
    p.paint(m, pal['d'] if pressed else pal['m'])
    if not pressed:
        p.paint(ellipse(p.w, p.h, cx, cy - 1, a * 0.66, b * 0.52) & m, pal['l'])


def tab(S, name, text, color, pressed=False):
    """A wooden tab that comes up from the bottom edge of the screen, with a word on an oval."""
    pal = PAL[color]
    w, h = S.tab.width(text, 1) + S.u(36), S.u(36)
    p = Pic(w, h)
    sink = S.u(2) if pressed else 0
    tall = rounded(w, h + 12, [5, 3, 2, 1, 1], 0, sink, w, h + 10)
    crop = lambda m: m[:h]
    wood_plate(S, p, tall, crop)
    cx, cy = (w - 1) / 2, sink + (h + 1) // 2
    oval(S, p, cx, cy, (w - S.u(12)) / 2, (h - S.u(14)) / 2, pal, pressed)
    label(p, S.tab, text, w // 2 + 1, cy, CREAM, pal['out'])
    S.add(name + ('-pressed' if pressed else ''), p)


def oval_button(S, name, text, color, w, pressed=False):
    """The same wood and oval as a button that stands on its own, for a question on the screen."""
    pal = PAL[color]
    h = S.u(40)
    p = Pic(w, h)
    sink = 2 if pressed else 0
    face = rounded(w, h, [5, 3, 2, 1, 1], 0, sink, w, h - 3)
    sil = face | shift(face, 0, 1) | shift(face, 0, 2) | shift(face, 0, 3 - sink)
    p.paint(sil, OUT); p.paint(erode(sil) & ~face, PAL['wood']['dd'])
    wood_plate(S, p, face, lambda m: m)
    x0, y0, x1, y1 = bounds(face)
    cy = (y0 + y1) // 2
    oval(S, p, (w - 1) / 2, cy, (w - S.u(14)) / 2, (y1 - y0 - S.u(12)) / 2, pal, pressed)
    label(p, S.tab, text, w // 2 + 1, cy, CREAM, pal['out'])
    S.add(name + ('-pressed' if pressed else ''), p)


def slot(S, selected=False):
    """The square at the top of the screen that shows the thing in hand. An icon is laid in it."""
    d = S.u(40)
    p = Pic(d, d)
    B = PAL['brass']
    m = rounded(d, d, [3, 1, 1])
    p.paint(m, OUT)
    m = erode(m)
    p.paint(m, B['l'] if selected else B['m']); p.paint(top(m) | left(m), CREAM if selected else B['l']); p.paint(bottom(m) | right(m), B['d'])
    m = erode(m, 2)
    p.paint(m, OUT)
    m = erode(m)
    p.paint(m, FLAP); p.paint(top(m) | left(m), FLAP_D); p.paint(bottom(m) | right(m), FLAP_L)
    x0, y0, x1, y1 = bounds(erode(m))
    S.add('slot-selected' if selected else 'slot', p, inside=dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0))


def make(S):
    dialog_box(S)
    name_tag(S)
    arrow(S)
    for pressed in (False, True):
        kiosk_button(S, pressed)
        tickets_button(S, pressed)
        lineup_button(S, pressed)
        button(S, 'button-yes', 'Yes', 'green', S.half, pressed)
        button(S, 'button-no', 'No', 'red', S.half, pressed)
        button(S, 'button-ok', 'OK', 'green', S.third, pressed)
        button(S, 'button-buy', 'Buy', 'green', S.third, pressed)
        button(S, 'button-back', 'Back', 'navy', S.third, pressed)
        button(S, 'button-ready', 'Ready!', 'green', S.full, pressed)
        for color in ('green', 'red', 'navy', 'orange'):
            button(S, f'plate-{color}-third', None, color, S.third, pressed)
        round_button(S, 'round-close', 'red', 'x', pressed)
        round_button(S, 'round-back', 'navy', '<', pressed)
        tab(S, 'tab-menu', 'Menu', 'green', pressed)
        tab(S, 'tab-tickets', 'Tickets', 'orange', pressed)
        tab(S, 'tab-map', 'Map', 'navy', pressed)
        oval_button(S, 'oval-yes', 'Yes', 'green', S.u(120), pressed)
        oval_button(S, 'oval-no', 'No', 'red', S.u(120), pressed)
    slot(S, False)
    slot(S, True)
    timer(S)
    money(S)
    for name, text in (('sign-lobby', 'Lobby'), ('sign-ticket-office', 'Ticket office'), ('sign-lost-and-found', 'Lost & Found'),
                       ('sign-kiosk', 'Kiosk'), ('sign-platform', 'Platform'), ('sign-blank', None)):
        sign(S, name, text)
    panel(S)
    for name, text in (('banner-ticket-office', 'Ticket office'), ('banner-lost-and-found', 'Lost & Found'), ('banner-kiosk', 'Kiosk'),
                       ('banner-clues', 'Clues'), ('banner-blank', None)):
        banner(S, name, text)
    row(S, False)
    row(S, True)
    mark(S, 'icon-tick', 'green', [[(0.0, 0.55), (0.35, 0.9), (1.0, 0.1)]])
    mark(S, 'icon-cross', 'red', [[(0.05, 0.05), (0.95, 0.95)], [(0.95, 0.05), (0.05, 0.95)]])
    ticket_icon(S)
    for n in range(1, 13):
        badge(S, str(n))
    badge(S, None)


def sheet(S):
    """Packs all pieces on one sheet, in rows, one clear pixel apart."""
    names = sorted(S.pieces, key=lambda n: (-S.pieces[n].h, n))
    width, x, y, rowh, place = 512, 0, 0, 0, {}
    for n in names:
        p = S.pieces[n]
        if x + p.w > width:
            x, y, rowh = 0, y + rowh + 1, 0
        place[n] = (x, y)
        x += p.w + 1
        rowh = max(rowh, p.h)
    out = Pic(width, y + rowh)
    for n, (x, y) in place.items():
        out.paste(S.pieces[n], x, y)
    return out, place


if __name__ == '__main__':
    ttf, width, outdir = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    S = Set(width, ttf)
    make(S)
    os.makedirs(f'{outdir}/pieces', exist_ok=True)
    for n, p in S.pieces.items():
        p.save(f'{outdir}/pieces/{n}.png')
    out, place = sheet(S)
    out.save(f'{outdir}/ui.png')
    data = {'set': width,
            'layout': dict(margin=S.margin, gap=S.gap, full_width=S.full, half_width=S.half, third_width=S.third,
                           button_height=S.btn_h, top_height=S.bar_h, box_above_buttons=5, name_tag_x=S.u(8),
                           name_tag_overlap=S.u(6)),
            'pieces': {}}
    for n in sorted(S.pieces):
        p = S.pieces[n]
        data['pieces'][n] = dict(x=place[n][0], y=place[n][1], w=p.w, h=p.h, **S.meta.get(n, {}))
    json.dump(data, open(f'{outdir}/ui.json', 'w'), indent=1)
    print(width, len(S.pieces), 'pieces', out.w, 'x', out.h)
