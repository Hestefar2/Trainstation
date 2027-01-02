# A try-out: two buttons drawn by hand for the 390 set. Every pixel is placed in the grids below; nothing is
# computed from a font or from a curve. Usage: python3 hand.py <output folder>
import sys
from PIL import Image

OUT, GOLD_L, GOLD, WOOD_L, WOOD, WOOD_D, WOOD_DD = '#2E1C14', '#F8DC7A', '#D9A93A', '#A9682F', '#7A4520', '#552C14', '#3E2010'
G_OUT, G_DD, G_D, G_M, G_L, G_S = '#10301F', '#1B4D36', '#27694A', '#37885F', '#62B283', '#B6DC80'
WHITE, SHADE = '#FFF6DC', '#E9DBAE'
PAPER_HI, PAPER, PAPER_SH, PAPER_LINE, INK, RED, RED_D = '#FFFBEA', '#FAF0CF', '#E9DBAE', '#D9C48C', '#3A2418', '#CF4630', '#A92E26'

LETTERS = {
 'M': ["WWW.....WWW", "WWWW...WWWW", "WWWWW.WWWWW", "WWWWWWWWWWW", "WWW.WWW.WWW", "WWW.WWW.WWW", "WWW..W..WWW", "WWW.....WWW", "WWW.....WWW", "WWW.....WWW", "WWW.....WWW"],
 'T': ["WWWWWWWWW", "WWWWWWWWW", "WWWWWWWWW", "...WWW...", "...WWW...", "...WWW...", "...WWW...", "...WWW...", "...WWW...", "...WWW...", "...WWW..."],
 'e': ["", "", "", "..WWWW..", ".WWWWWW.", "WWW..WWW", "WWWWWWWW", "WWWWWWWW", "WWW.....", ".WWWWWWW", "..WWWWW."],
 'n': ["", "", "", "WWW.WWW.", "WWWWWWWW", "WWWW.WWW", "WWW..WWW", "WWW..WWW", "WWW..WWW", "WWW..WWW", "WWW..WWW"],
 'u': ["", "", "", "WWW..WWW", "WWW..WWW", "WWW..WWW", "WWW..WWW", "WWW..WWW", "WWW.WWWW", "WWWWWWWW", ".WWW.WWW"],
 'i': ["WWW", "WWW", "...", "WWW", "WWW", "WWW", "WWW", "WWW", "WWW", "WWW", "WWW"],
 'c': ["", "", "", "..WWWW.", ".WWWWWW", "WWW..WW", "WWW....", "WWW....", "WWW..WW", ".WWWWWW", "..WWWW."],
 'k': ["WWW.....", "WWW.....", "WWW.....", "WWW..WWW", "WWW.WWW.", "WWWWWW..", "WWWWW...", "WWWWWW..", "WWW.WWW.", "WWW..WWW", "WWW..WWW"],
 't': ["", ".WWW..", ".WWW..", "WWWWWW", "WWWWWW", ".WWW..", ".WWW..", ".WWW..", ".WWW..", ".WWWWW", "..WWWW"],
 's': ["", "", "", ".WWWWW.", "WWWWWWW", "WWW....", "WWWWWW.", ".WWWWWW", "....WWW", "WWWWWWW", ".WWWWW."],
}


class Grid:
    def __init__(self, w, h):
        self.w, self.h, self.px = w, h, [[None] * w for _ in range(h)]

    def put(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y][x] = c

    def get(self, x, y):
        return self.px[y][x] if 0 <= x < self.w and 0 <= y < self.h else None

    def row(self, y, x0, x1, c):
        for x in range(x0, x1 + 1):
            self.put(x, y, c)

    def word(self, text, x, y, top, low, edge=None, gap=1):
        spots, cx = [], x
        for ch in text:
            rows = LETTERS[ch]
            for j, r in enumerate(rows):
                for i, v in enumerate(r):
                    if v == 'W':
                        spots.append((cx + i, y + j, top if j < 8 else low))
            cx += max(len(r) for r in rows) + gap
        if edge:                                   # the dark line round the letters, one pixel, and one more below
            for sx, sy, _ in spots:
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1, 2):
                        self.put(sx + dx, sy + dy, edge)
        for sx, sy, c in spots:
            self.put(sx, sy, c)
        return cx - gap - x

    def save(self, path):
        im = Image.new('RGBA', (self.w, self.h))
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x]:
                    c = self.px[y][x]
                    im.putpixel((x, y), (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255))
        im.save(path)


def menu_tab():
    W, H = 80, 36
    g = Grid(W, H)
    ins = [6, 4, 3, 2, 1, 1]                        # how far each row of the top corners is drawn in
    for y in range(H):
        a = ins[y] if y < len(ins) else 0
        g.row(y, a, W - 1 - a, OUT)
        b = (ins[y - 1] if 0 < y <= len(ins) else 0) + 1
        if y >= 1:
            g.row(y, max(b, 1), W - 1 - max(b, 1), GOLD if y > 1 else GOLD_L)
        c = (ins[y - 2] if 1 < y <= len(ins) + 1 else 0) + 2
        if y >= 2:
            g.row(y, max(c, 2), W - 1 - max(c, 2), WOOD_L if y == 2 else WOOD)
    for y in range(3, H):                           # the light falls from the top left: a lit left edge, a dark right one
        g.put(2 if y > 7 else 9 - y + 1 if y < 7 else 2, y, WOOD_L)
        g.put(W - 3, y, WOOD_D) if y > 7 else None
    # the grain of the wood, stroke by stroke: (x, y, length), and two knots
    for x, y, n in ((6, 5, 9), (22, 4, 14), (45, 5, 11), (62, 4, 8), (4, 9, 5), (70, 9, 6), (5, 14, 3), (72, 15, 4), (4, 20, 4), (73, 21, 3),
                    (5, 26, 6), (69, 27, 7), (6, 31, 12), (24, 32, 15), (47, 31, 10), (63, 32, 9), (14, 29, 5), (55, 29, 6), (33, 34, 8)):
        g.row(y, x, x + n - 1, WOOD_D)
        g.put(x + n, y + 1, WOOD_D)
    for x, y, n in ((9, 6, 6), (50, 6, 7), (8, 30, 7), (40, 33, 9), (66, 28, 4)):
        g.row(y, x, x + n - 1, WOOD_L)
    for kx, ky in ((71, 12), (7, 23)):
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            g.put(kx + dx, ky + dy, WOOD_DD)
        g.row(ky - 1, kx - 1, kx + 2, WOOD_D); g.row(ky + 2, kx - 1, kx + 2, WOOD_D); g.put(kx - 1, ky, WOOD_D); g.put(kx + 2, ky + 1, WOOD_D)
    # the oval, row by row: (left, right)
    oval = [(27, 52), (20, 59), (16, 63), (13, 66), (11, 68), (10, 69), (9, 70), (8, 71), (8, 71), (7, 72), (7, 72), (7, 72), (8, 71), (8, 71),
            (9, 70), (10, 69), (11, 68), (13, 66), (16, 63), (20, 59), (27, 52)]
    top = 8
    for j, (a, b) in enumerate(oval):
        y = top + j
        g.row(y + 1, a + 1, b + 1, WOOD_DD)         # its shadow on the wood
    for j, (a, b) in enumerate(oval):
        y = top + j
        g.row(y, a, b, G_OUT)
        if 0 < j < len(oval) - 1:
            g.row(y, a + 1 + (1 if j in (1, len(oval) - 2) else 0), b - 1 - (1 if j in (1, len(oval) - 2) else 0), G_D)
        if 2 <= j <= len(oval) - 5:
            g.row(y, a + 3, b - 3, G_M)
        if j >= len(oval) - 4 and j < len(oval) - 1:
            g.row(y, a + 4, b - 2, G_DD)            # the shaded underside
    for j, (a, b) in ((3, (20, 58)), (4, (16, 61)), (5, (14, 62)), (6, (13, 60)), (7, (13, 56)), (8, (14, 50)), (9, (16, 42))):
        g.row(top + j, a, b, G_L)                   # the light on the upper left
    for x, y, n in ((22, top + 3, 12), (18, top + 4, 7), (16, top + 5, 4), (38, top + 3, 3)):
        g.row(y, x, x + n - 1, G_S)                 # the shine
    g.put(61, top + 15, G_L); g.put(62, top + 14, G_L); g.put(60, top + 16, G_L)          # light thrown back from below
    g.word('Menu', 20, 13, WHITE, SHADE, G_OUT, gap=2)
    return g


def tickets_button():
    W, H = 86, 38
    g = Grid(W, H)
    body = []
    for y in range(3, H):                           # a ticket standing in a slot: bitten corners, a torn top right
        a = {3: 6, 4: 4, 5: 3, 6: 2}.get(y, 2)
        b = {3: 7, 4: 5, 5: 4, 6: 3}.get(y, 3)
        body.append((y, a, W - 1 - b))
    for y, a, b in body:
        g.row(y, a - 1, b + 1, OUT)
    for x in range(8, W - 8):
        g.put(x, 2, OUT)
    for y, a, b in body:
        g.row(y, a, b, PAPER)
    g.row(3, 7, W - 9, PAPER_HI); g.row(4, 5, W - 7, PAPER_HI)
    for y, a, b in body:
        if y > 6:
            g.put(b, y, PAPER_SH); g.put(b - 1, y, PAPER_SH if y % 3 else PAPER)
            g.put(a, y, PAPER_HI)
    for y in range(5, H):                           # the stub: a red end with a punched hole, and the tear line beside it
        g.row(y, 4 if y > 6 else 6, 15, RED)
        g.put(15, y, RED_D)
        if y % 3 != 0:
            g.put(17, y, PAPER_LINE)
    g.row(5, 6, 14, '#F0765A')
    for x, y in ((8, 17), (9, 16), (10, 16), (11, 17), (8, 18), (11, 18), (9, 19), (10, 19)):
        g.put(x, y, RED_D)
    for x, y in ((9, 17), (10, 17), (9, 18), (10, 18)):
        g.put(x, y, OUT)
    for x in range(21, W - 7):                      # the printed line round it, broken at the corners
        if x not in (21, 22, W - 8, W - 9):
            g.put(x, 8, PAPER_LINE); g.put(x, 33, PAPER_LINE)
    for y in range(10, 32):
        g.put(20, y, PAPER_LINE); g.put(W - 7, y, PAPER_LINE)
    g.word('Tickets', 23, 15, INK, INK, None, gap=1)
    for x, y in ((24, 29), (25, 29), (26, 29), (29, 29), (30, 29), (31, 29), (32, 29), (35, 29), (36, 29), (70, 29), (71, 29), (72, 29), (73, 29), (66, 29), (67, 29)):
        g.put(x, y, PAPER_LINE)                     # small print
    for x, y in ((W - 12, 3), (W - 13, 3), (W - 12, 4), (W - 17, 3)):                       # the torn corner
        g.put(x, y, None if y == 3 else PAPER_SH)
    return g


if __name__ == '__main__':
    out = sys.argv[1]
    menu_tab().save(f'{out}/tab-menu.png')
    tickets_button().save(f'{out}/button-tickets.png')
