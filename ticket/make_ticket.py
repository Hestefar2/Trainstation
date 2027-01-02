"""A particular of the Form of the ticket to the east (draft 3), as pixel art, at the sizes it has on an iPhone 15.
Every number here comes from the Form: 5 to 2, stub the left quarter, notch a third of the height, card and two inks."""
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
    """level 4: every rule. 3: no small print. 2: the item icon. 1: in a hand."""
    import math
    z = max(1, H / 48); zi = max(1, int(z))                                       # how much larger than the 48 high ticket
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W - 1, H - 1], fill=CARD)
    stub = round(W / 4)                                                           # S4: the stub is the left quarter
    if level >= 2: d.rectangle([0, 0, stub - 1, H - 1], fill=SHADE)
    d.rectangle([0, H - max(1, H // 24), W - 1, H - 1], fill=SHADE)                # shade along the lower edge
    px = im.load()
    rad = H / 6                                                                   # S2: the notch is a third of the height across
    for y in range(H):
        for x in range(W):
            for cx in (-0.5, W - 0.5):
                if (x - cx) ** 2 + (y - (H - 1) / 2) ** 2 <= rad * rad: px[x, y] = (0, 0, 0, 0)
    if level >= 3:                                                                # S3: the teeth of the torn ends
        step = 2 * zi if H >= 40 else 1
        for y in range(0, H, step * 2):
            for x in (0, W - zi): d.rectangle([x, y, x + zi - 1, y + step - 1], fill=(0, 0, 0, 0))
    if level >= 2:                                                                # S4: the perforation after the stub
        for y in range(zi, H - zi, (2 if H < 40 else 3) * zi): d.rectangle([stub, y, stub + zi - 1, y + zi - 1], fill=INK)
    m = max(1, H // 12)
    a, b, c, e = (stub + m + 1, m, W - 1 - max(m, math.ceil(rad) + 2), H - 1 - m) if H >= 20 else (stub + 1, 1, W - 2, H - 2)
    if level >= 2: d.rounded_rectangle([a, b, c, e], radius=2 * zi if H >= 24 else 1, outline=RED, width=1 if H < 40 else 2 * zi)   # F2
    bw = c - a - 1
    if level == 1: d.rectangle([stub + 1, H // 2 - 1, W - 3, H // 2], fill=INK)
    elif H < 20:                                                                  # F1: EAST
        t = text35('EAST', INK); im.alpha_composite(t, (a + 1 + (bw - t.width + 1) // 2, (H - 5) // 2))
    else:
        lw, gap, st = (7, 2, 2) if H < 40 else (round(14 * z), round(4 * z), round(4 * z))
        lh = 9 if H < 40 else round(18 * z)
        x = a + 1 + (bw - (4 * lw + 3 * gap)) // 2; y = (H - lh) // 2 - (round(5 * z) if H >= 40 else 2)
        for i, ch in enumerate('EAST'): im.alpha_composite(big(ch, lw, lh, st), (x + i * (lw + gap), y))
        if level == 3:                                                            # half size: the rule stays, ADMIT ONE is a broken line
            wd = 4 * lw + 3 * gap; d.rectangle([x, y + lh + 1, x + wd - 1, y + lh + 1], fill=INK)
            for i in range(x + (wd - 17) // 2, x + (wd - 17) // 2 + 17, 3): d.rectangle([i, y + lh + 3, i + 1, y + lh + 4], fill=INK)
        if level >= 4:                                                            # F4: the small print
            d.rectangle([x, y + lh + 3 * zi, x + 4 * lw + 3 * gap - 1, y + lh + 4 * zi - 1], fill=INK)
            t = text35('ADMIT ONE', INK, zi); im.alpha_composite(t, (x + (4 * lw + 3 * gap - t.width) // 2, y + lh + 6 * zi))
    # F3: the seat number, upright on the stub, under the notch
    if level >= 3:
        t = text35(number, RED, 2 * zi if H >= 40 else 1); low = (H - 1) / 2 + rad
        im.alpha_composite(t, ((stub - t.width) // 2 + 1, round(low + (H - low - t.height) / 2)))
        if level == 3:
            for i in range((stub - 8) // 2 + 1, (stub - 8) // 2 + 9, 3): d.rectangle([i, 3, i + 1, 4], fill=INK)   # SEAT as a broken line
        if level >= 4:
            t = text35('SEAT', INK, zi); im.alpha_composite(t, ((stub - t.width) // 2 + 1, round(((H - 1) / 2 - rad - t.height) / 2) + 1))
    elif level == 2: d.rectangle([2, H - 4, stub - 2, H - 3], fill=RED)
    return im
if __name__ == '__main__':
    out = sys.argv[1]
    K, GW, GH = 3, 393, 852                                                        # an iPhone 15: 393 x 852 game pixels, each one 3 x 3 real pixels
    g = Image.new('RGBA', (GW, GH), '#CFC1A6'); d = ImageDraw.Draw(g)
    for y in range(0, GH, 36):
        for x in range(0, GW, 36):
            if (x // 36 + y // 36) % 2: d.rectangle([x, y, x + 35, y + 35], fill='#C2B499')
    f = ImageFont.truetype(sys.argv[2], 13) if len(sys.argv) > 2 else ImageFont.load_default()
    d.text((12, 10), 'The ticket to the east: one particular of Form draft 3', fill=INK, font=f)
    d.text((12, 28), 'iPhone 15: 393 x 852 game pixels, each 3 x 3 real pixels', fill=INK, font=f)
    rows = [(ticket(350, 140, 4), 70, 'Large, for the end of the game: 350 game pixels wide'), (ticket(240, 96, 4, '118'), 270, '240 game pixels wide'), (ticket(120, 48, 4, '207'), 420, '120 game pixels wide'),
            (ticket(60, 24, 3, '054'), 520, '60 game pixels wide, no small print'), (ticket(25, 10, 2), 600, 'Item icon: 25 game pixels wide'), (ticket(10, 4, 1), 660, 'In a hand: 10 game pixels wide')]
    for im, y, label in rows:
        sh = Image.new('RGBA', im.size, (0x2E, 0x1C, 0x14, 0)); sh.putalpha(im.getchannel('A').point(lambda v: 77 if v else 0))
        x = (GW - im.width) // 2; g.alpha_composite(sh, (x + 1, y + 2)); g.alpha_composite(im, (x, y))
        d.text((12, y + im.height + 8), label, fill=INK, font=f)
    g.convert('RGB').save(out)
