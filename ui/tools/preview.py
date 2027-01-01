# Puts the UI pieces of one set on a picture of the game world, the size of a phone screen, to check how they look.
# Usage: python3 preview.py <ttf folder> <set width> <set folder> <world picture> <top inset> <bottom inset> <scale> <out prefix>
# The world picture must have the phone's size in game pixels. Scale is how many real pixels wide one game pixel is on
# that phone (3 on most phones), so the picture that comes out has the phone's real size.
import json, sys
import numpy as np
from PIL import Image
from pixel import Pic, write
from make_ui import Set, INK, FLAP_INK, CREAM

ttf, width, folder, world, top_in, bot_in, scale, out = sys.argv[1:9]
width, top_in, bot_in, scale = int(width), int(top_in), int(bot_in), int(scale)
S = Set(width, ttf)
meta = json.load(open(f'{folder}/ui.json'))['pieces']


def piece(name):
    im = Image.open(f'{folder}/pieces/{name}.png').convert('RGBA')
    p = Pic(im.width, im.height)
    p.px = np.array(im)
    return p


def stretched_x(name, inner):
    """A piece that stretches sideways, made inner pixels wide between its two ends."""
    p, (a, b) = piece(name), meta[name]['stretch_x']
    q = Pic(a + inner + p.w - b, p.h)
    q.px[:, :a] = p.px[:, :a]
    q.px[:, a:a + inner] = p.px[:, a:a + 1]
    q.px[:, a + inner:] = p.px[:, b:]
    return q


def stretched_y(name, inner):
    p, (a, b) = piece(name), meta[name]['stretch_y']
    q = Pic(p.w, a + inner + p.h - b)
    q.px[:a] = p.px[:a]
    for i in range(inner):
        q.px[a + i] = p.px[a + i % (b - a)]
    q.px[a + inner:] = p.px[b:]
    return q


def screen():
    im = Image.open(world).convert('RGBA')
    p = Pic(im.width, im.height)
    p.px = np.array(im)
    return p


def save(p, name):
    im = p.image().convert('RGB')
    im.resize((im.width * scale, im.height * scale), Image.NEAREST).save(f'{out}-{name}.png')
    print(f'{out}-{name}.png', im.width * scale, 'x', im.height * scale)


def top_row(p, x0, sign=None, clock='045', amount='$10'):
    t = piece('timer')
    p.paste(t, x0, top_in)
    for d, slot in zip(clock, meta['timer']['digits']):
        p.paste(piece('flap-' + d), x0 + slot['x'], top_in + slot['y'])
    c = meta['timer']['colon']
    p.paste(piece('flap-colon'), x0 + c['x'], top_in + c['y'])
    m = piece('money')
    mx = x0 + S.full - m.w
    p.paste(m, mx, top_in)
    mt = meta['money']['text']
    write(p, S.large, amount, mx + mt['right'] - S.large.width(amount, 1), top_in + mt['y'], FLAP_INK, 1)
    if sign:
        s = piece(sign)
        p.paste(s, x0 + t.w + (S.full - t.w - m.w - s.w) // 2, top_in)


def lobby(name, speaker, lines, more=True):
    p = screen()
    x0 = (p.w - S.W) // 2 + S.margin
    top_row(p, x0, 'sign-lobby')
    by = p.h - bot_in - S.btn_h
    for i, b in enumerate(('button-kiosk', 'button-tickets', 'button-line-up')):
        p.paste(piece(b), x0 + i * (S.third + S.gap), by)
    box = piece('dialog-box')
    y = by - 5 - box.h
    p.paste(box, x0, y)
    t = meta['dialog-box']['text']
    for i, line in enumerate(lines):
        write(p, S.text, line, x0 + t['x'], y + t['y'] + i * t['line_pitch'], INK, t['tracking'], t['space_extra'])
    if more:
        a = meta['dialog-box']['arrow']
        p.paste(piece('arrow'), x0 + a['x'], y + a['y'])
    tag = stretched_x('name-tag', S.medium.width(speaker) + S.u(2))
    tm = meta['name-tag']['text']
    ty = y - tag.h + S.u(6)
    p.paste(tag, x0 + S.u(8), ty)
    write(p, S.medium, speaker, x0 + S.u(8) + tm['x'], ty + tm['y'], INK)
    save(p, name)


def menu(name, banner, rows, selected, buttons, marks=None, close=False):
    p = screen()
    x0 = (p.w - S.W) // 2 + S.margin
    top_row(p, x0)
    r, rs = piece('row'), piece('row-selected')
    pm = meta['panel']
    ban = piece(banner)
    gap = 3
    inner = S.u(24) + len(rows) * (r.h + gap) - gap + S.u(9) - pm['inside']['top'] - pm['inside']['bottom'] + 8
    pan = stretched_y('panel', inner)
    py = top_in + S.bar_h + S.u(22)
    p.paste(pan, x0, py)
    p.paste(ban, x0 + (S.full - ban.w) // 2, py - S.u(11))
    ry = py + S.u(24)
    rt = meta['row']['text']
    for i, (text, right) in enumerate(rows):
        rp = rs if i == selected else r
        rx = x0 + pm['inside']['x']
        p.paste(rp, rx, ry)
        write(p, S.medium, text, rx + rt['x'], ry + rt['y'], INK)
        if marks:
            ic = piece('icon-tick' if right else 'icon-cross')
            p.paste(ic, rx + rp.w - ic.w - S.u(6), ry + (rp.h - ic.h) // 2)
        else:
            coin = piece('icon-coin')
            wr = S.medium.width(right)
            p.paste(coin, rx + rp.w - S.u(8) - wr - 3 - coin.w, ry + (rp.h - coin.h) // 2)
            write(p, S.medium, right, rx + rp.w - S.u(8) - wr, ry + rt['y'], INK)
        ry += rp.h + gap
    if close:
        c = piece('round-close')
        p.paste(c, x0 + S.full - c.w + 2, py - S.u(12))
    by = p.h - bot_in - S.btn_h
    for b, slot in buttons:
        bp = piece(b)
        p.paste(bp, x0 + (S.full - bp.w if slot == 'right' else 0 if slot == 'left' else (S.full - bp.w) // 2), by)
    save(p, name)


lobby('lobby', 'Conductor', ['Welcome to the station!', 'Your train leaves soon.'])
menu('kiosk', 'banner-kiosk', [('Newspaper', '$1'), ('Cup of coffee', '$2'), ('Binoculars', '$4'), ('Umbrella', '$3')], 1,
     [('button-back', 'left'), ('button-buy', 'right')])
menu('clues', 'banner-clues', [('Wears a hat', True), ('Carries a red bag', False), ('Has a moustache', True)], -1,
     [('button-ok', 'middle')], marks=True, close=True)
