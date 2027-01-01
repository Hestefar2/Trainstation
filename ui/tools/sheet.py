# Lays all pieces of one set out on one picture with their names, to look at.
# Usage: python3 sheet.py <ttf folder> <set width> <set folder> <scale> <out.png>
import json, sys
import numpy as np
from PIL import Image
from pixel import Pic, write, full
from make_ui import Set, CREAM

ttf, width, folder, scale, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4]), sys.argv[5]
S = Set(width, ttf)
meta = json.load(open(f'{folder}/ui.json'))['pieces']
BG, TITLE, NAME = '#55756D', '#FFE9A2', '#D5E4D8'


def piece(name):
    im = Image.open(f'{folder}/pieces/{name}.png').convert('RGBA')
    p = Pic(im.width, im.height)
    p.px = np.array(im)
    return p


def strip(names, gap=2):
    ps = [piece(n) for n in names]
    out = Pic(sum(p.w + gap for p in ps) - gap, max(p.h for p in ps))
    x = 0
    for p in ps:
        out.paste(p, x, 0)
        x += p.w + gap
    return out


def up(names):
    return [(piece(n), n) for n in names]


def down(names):
    return [(piece(n + '-pressed'), '') for n in names]


lobby3 = ['button-kiosk', 'button-tickets', 'button-line-up']
plates = ['plate-green-third', 'plate-red-third', 'plate-navy-third', 'plate-orange-third']
GROUPS = [   # title, then the rows of pieces under it
    ('Talking', [up(['dialog-box', 'name-tag', 'arrow'])]),
    ('The three lobby buttons, up and pressed', [up(lobby3) + down(lobby3)]),
    ('Other buttons, up and pressed', [up(['button-yes', 'button-no']) + down(['button-yes', 'button-no']),
                                       up(['button-ok', 'button-buy', 'button-back']) + down(['button-ok', 'button-buy', 'button-back']),
                                       up(['button-ready']) + down(['button-ready']),
                                       up(['round-close', 'round-back']) + down(['round-close', 'round-back'])]),
    ('Blank plates for new buttons, up and pressed', [up(plates), down(plates)]),
    ('The top of the screen', [up(['timer', 'money', 'icon-coin'])
                               + [(strip(['flap-' + c for c in '0123456789'] + ['flap-colon']), 'flap-0 to flap-9, flap-colon')],
                               up(['sign-lobby', 'sign-kiosk', 'sign-platform', 'sign-blank']),
                               up(['sign-ticket-office', 'sign-lost-and-found'])]),
    ('Menus', [up(['panel', 'banner-kiosk', 'banner-clues', 'banner-blank']),
               up(['banner-ticket-office', 'banner-lost-and-found']),
               up(['row', 'row-selected']),
               up(['icon-tick', 'icon-cross', 'icon-ticket'])
               + [(strip([f'badge-{n}' for n in range(1, 13)] + ['badge-blank']), 'badge-1 to badge-12, badge-blank')]]),
]

W = 2 * S.W + 40
items, y = [], 8
write_w = lambda name: S.small.width(name) if name else 0
for title, rows in GROUPS:
    items.append((None, title, 8, y))
    y += S.medium.cap + 8
    for row in rows:
        x, rowh = 8, 0
        for p, name in row:
            cw = max(p.w, write_w(name))
            assert x + cw <= W - 8, (title, name, x + cw, W)
            items.append((p, name, x, y))
            x += cw + 8
            rowh = max(rowh, p.h + (3 + S.small.height + 2 if name else 0))
        y += rowh + 5
    y += 8
sheet = Pic(W, y)
sheet.paint(full(W, y), BG)
for p, name, x, y in items:
    if p is None:
        write(sheet, S.medium, name, x, y, TITLE)
    else:
        sheet.paste(p, x, y)
        if name:
            write(sheet, S.small, name, x, y + p.h + 3, NAME)
im = sheet.image().convert('RGB')
im.resize((im.width * scale, im.height * scale), Image.NEAREST).save(out)
print(out, im.width * scale, 'x', im.height * scale)
