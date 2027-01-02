"""A particular of the Form of the ticket to the east (draft 2), as pixel art, at the sizes it has on an iPhone 15.
Every number here comes from the Form: 2 to 1, stub a fifth, notch a third of the height, card and two inks."""
from PIL import Image, ImageDraw, ImageFont
import sys
CARD, SHADE, INK, RED = '#EACD8E', '#D0A95F', '#3A2418', '#A92E26'
F35 = {'A':'010101111101101','D':'110101101101110','M':'101111101101101','I':'111010010010111','T':'111010010010010','O':'111101101101111','N':'111101101101101','E':'111100110100111','S':'011100010001110',' ':'000000000000000',
 '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110'}
def text35(s, color, scale=1):
    im = Image.new('RGBA', (len(s) * 4 * scale, 5 * scale), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, ch in enumerate(s):
        for k, b in enumerate(F35[ch]):
            if b == '1': x, y = i * 4 + k % 3, k // 3; d.rectangle([x * scale, y * scale, x * scale + scale - 1, y * scale + scale - 1], fill=color)
    return im.crop((0, 0, im.width - scale, im.height))
def big(ch, w, h, t):   # F1: heavy capitals, built from bars
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = lambda a, b, c, e: d.rectangle([a, b, c - 1, e - 1], fill=INK)
    m = (h - t) // 2
    if ch == 'E': r(0, 0, t, h); r(0, 0, w, t); r(0, m, w - max(1, t // 2), m + t); r(0, h - t, w, h)
    if ch == 'T': r(0, 0, w, t); r((w - t) // 2, 0, (w - t) // 2 + t, h)
    if ch == 'S': r(0, 0, w, t); r(0, m, w, m + t); r(0, h - t, w, h); r(0, 0, t, m + t); r(w - t, m, w, h)
    if ch == 'A':
        for y in range(h):
            off = round((h - 1 - y) * (w - t) / 2 / (h - 1)) if w > 5 else (0 if y else 1)
            r(off, y, off + t, y + 1); r(w - off - t, y, w - off, y + 1)
        if w <= 5: r(0, 0, w, 1) if False else r(1, 0, w - 1, 1)
        r(t // 2, m + t // 2, w - t // 2, m + t // 2 + t)
    return im
def ticket(W, H, level, number='391'):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W - 1, H - 1], fill=CARD)
    stub = W - round(W / 5)                                                       # S4
    d.rectangle([stub, 0, W - 1, H - 1], fill=SHADE if level >= 2 else CARD)
    d.rectangle([0, H - max(1, H // 24), W - 1, H - 1], fill=SHADE)                # shade along the lower edge
    px = im.load()
    rad = H / 6                                                                   # S2: the notch is a third of the height across
    for y in range(H):
        for x in range(W):
            for cx in (-0.5, W - 0.5):
                if (x - cx) ** 2 + (y - (H - 1) / 2) ** 2 <= rad * rad: px[x, y] = (0, 0, 0, 0)
    if level >= 3:                                                                # S3: the teeth of the torn ends
        step = 2 if H >= 40 else 1
        for y in range(0, H, step * 2):
            for x in (0, W - 1): d.rectangle([x, y, x, y + step - 1], fill=(0, 0, 0, 0))
    if level >= 2:                                                                # S4: the perforation before the stub
        for y in range(1, H - 1, 2 if H < 40 else 3): d.point((stub, y), fill=INK)
    import math; m = max(1, H // 12); a, b, c, e = (max(m, math.ceil(rad) + 2), m, stub - m - 1, H - 1 - m) if H >= 20 else (2, 1, stub - 1, H - 2)   # F2: the red frame
    if level >= 2:
        d.rounded_rectangle([a, b, c, e], radius=2 if H >= 24 else 1, outline=RED, width=1 if H < 40 else 2)
    # F1: EAST
    bw = c - a - 1
    if level == 1: d.rectangle([W // 5, H // 2 - 1, stub - W // 6, H // 2], fill=INK)
    elif H < 20:
        t = text35('EAST', INK); im.alpha_composite(t, (a + 1 + (bw - t.width + 1) // 2, (H - 5) // 2))
    else:
        lw, gap, st = (6, 2, 2) if H < 40 else (13, 4, 4)
        lh = 9 if H < 40 else (20 if level >= 4 else 24)
        x = a + 1 + (bw - (4 * lw + 3 * gap)) // 2 + (2 if H >= 40 else 0); y = (H - lh) // 2 - (5 if level >= 4 else 0)
        for i, ch in enumerate('EAST'): im.alpha_composite(big(ch, lw, lh, st), (x + i * (lw + gap), y))
        if level >= 4:                                                            # F4: the small print
            d.rectangle([x, y + lh + 3, x + 4 * lw + 3 * gap - 1, y + lh + 3], fill=INK)
            t = text35('ADMIT ONE', INK); im.alpha_composite(t, (x + (4 * lw + 3 * gap - t.width) // 2, y + lh + 6))
    # F3: the seat number, on its side on the stub
    if level >= 3:
        t = text35(number, RED, 2 if H >= 40 else 1).rotate(90, expand=True)
        im.alpha_composite(t, (stub + (3 if H >= 40 else 2), (H - t.height) // 2))   # beside the notch, not under it
    elif level == 2: d.rectangle([stub + 2, H // 2 - 2, W - 3, H // 2 + 2], fill=RED) if False else d.rectangle([stub + (W - stub) // 2, 3, stub + (W - stub) // 2, H - 4], fill=RED)
    return im
if __name__ == '__main__':
    out = sys.argv[1]
    K, GW, GH = 3, 131, 284                                                        # an iPhone 15: 393 x 852, each game pixel 3 x 3 real pixels
    g = Image.new('RGBA', (GW, GH), '#CFC1A6')
    for y in range(0, GH, 12):
        for x in range(0, GW, 12):
            if (x // 12 + y // 12) % 2: ImageDraw.Draw(g).rectangle([x, y, x + 11, y + 11], fill='#C2B499')
    rows = [(ticket(112, 56, 4), 34), (ticket(56, 28, 3, '207'), 122), (ticket(25, 13, 2), 182), (ticket(10, 5, 1), 226)]
    for im, y in rows:
        sh = Image.new('RGBA', im.size, (0x2E, 0x1C, 0x14, 0)); sh.putalpha(im.getchannel('A').point(lambda v: 77 if v else 0))
        x = (GW - im.width) // 2; g.alpha_composite(sh, (x + 1, y + 2)); g.alpha_composite(im, (x, y))
    big_ = g.resize((GW * K, GH * K), Image.NEAREST); d = ImageDraw.Draw(big_)
    f = ImageFont.truetype(sys.argv[2], 13) if len(sys.argv) > 2 else ImageFont.load_default()
    d.text((12, 10), 'The ticket to the east: one particular of Form draft 2', fill=INK, font=f)
    d.text((12, 32), 'iPhone 15: each game pixel is 3 x 3 real pixels', fill=INK, font=f)
    for (im, y), label in zip(rows, ['Large, for the end of the game: 112 game pixels wide', 'Medium: 56 game pixels wide, no small print', 'Item icon: 25 game pixels wide', 'In a hand: 10 game pixels wide']):
        d.text((12, (y + im.height + 4) * K), label, fill=INK, font=f)
    big_.convert('RGB').save(out)
    ticket(112, 56, 4).resize((448, 224), Image.NEAREST).save(out.replace('.png', '-large-only.png'))
