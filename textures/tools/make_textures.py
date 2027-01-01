# Paints the textures for the lobby. Usage: python3 make_textures.py <output folder>
# It writes outside/<name>.png, inside/<name>.png and textures.json (how many metres each picture covers).
#
# Scale. A texture pixel should be about 2 game pixels wide on the screen, as on a DS, where textures look chunky.
#   outside (square, streets, platform): figures are small, so 16 texture pixels are one metre.
#   inside (ticket office, Lost & Found): the view is twice as close, so 32 texture pixels are one metre.
# That keeps the pixels of a texture the same size on the screen inside and outside.
# View. The ground is seen from above at a slant, so it is squashed to about 60% of its height on the screen: ground
# patterns are painted big and simple. Walls face the player and are seen as painted.
# Light comes from the top left in every texture.
import json, os, sys
import numpy as np
from paint import Canvas, rgb, mix

OUT, IN = 16, 32          # texture pixels per metre
made = {}


def save(place, name, canvas, colors=16, note=''):
    im = canvas.finish(colors)
    made[f'{place}/{name}'] = dict(w=im.width, h=im.height, metres_wide=im.width / (OUT if place == 'outside' else IN),
                                   metres_tall=im.height / (OUT if place == 'outside' else IN), use=note)
    os.makedirs(f'{root}/{place}', exist_ok=True)
    im.save(f'{root}/{place}/{name}.png')


def courses(c, w, h, row_h, widths, colors, joint=1.0, round_=1.2, shift=None, tone=0.07, **kw):
    """Rows of stones or bricks. widths is the list of stone widths along one row; each row starts further along."""
    rows = h // row_h
    for r in range(rows):
        x = (shift if shift is not None else widths[0] / 2) * r
        order = list(c.rng.permutation(len(widths)))
        for i in order:
            bw = widths[i]
            col = colors[c.rng.randint(len(colors))]
            c.block(x + joint / 2, r * row_h + joint / 2, bw - joint, row_h - joint, col, round_, tone=c.rng.uniform(-tone, tone), **kw)
            x += bw


# ---------------------------------------------------------------- outside
def square_setts():
    c = Canvas(64, 64, '#7A6A54', 11)
    courses(c, 64, 64, 8, [11, 9, 12, 10, 11, 11], ['#D2BD94', '#CDB68C', '#C6AC86', '#DAC8A2', '#BDA98E', '#C9A98A', '#B7AC9A'],
            joint=1.3, round_=1.8, shift=4.5, tone=0.08, rim=1.8, light=0.14, dark=0.2)
    c.mottle(4, 0.06)
    save('outside', 'square-setts', c, 16, 'the ground of the station square')


def flagstones():
    c = Canvas(64, 64, '#9A8564', 12)
    courses(c, 64, 64, 16, [24, 16, 24], ['#E0CFA6', '#D9C69C', '#E5D6B0', '#D3BE96', '#DCC4A4'], joint=1.0, round_=0.8, shift=10, tone=0.05, rim=1.6, light=0.1, dark=0.15)
    c.mottle(7, 0.05)
    for i in range(26):     # small marks and chips
        c.dot(c.rng.uniform(0, 64), c.rng.uniform(0, 64), c.rng.uniform(0.4, 0.8), '#BCA882', 0.6)
    save('outside', 'street-flagstones', c, 16, 'the pavement of the two streets')


def asphalt():
    c = Canvas(64, 64, '#5C606A', 13)
    c.mottle(6, 0.1)
    c.mottle(16, 0.05)
    for i in range(150):
        c.dot(c.rng.uniform(0, 64), c.rng.uniform(0, 64), c.rng.uniform(0.3, 0.7), ['#7A7F8A', '#4A4D57', '#8A8D92'][i % 3], 0.7)
    save('outside', 'road-asphalt', c, 12, 'the road in front of the square')


def platform():
    c = Canvas(64, 64, '#7F7C78', 14)
    courses(c, 64, 64, 16, [32, 32], ['#BDBAB2', '#B5B2AB', '#C5C2BA', '#B9B4AE'], joint=1.0, round_=0.6, shift=16, tone=0.03, rim=1.8, light=0.1, dark=0.13)
    c.mottle(6, 0.06)
    for i in range(40):
        c.dot(c.rng.uniform(0, 64), c.rng.uniform(0, 64), c.rng.uniform(0.3, 0.7), '#A39C8B', 0.5)
    save('outside', 'platform-slabs', c, 14, 'the ground of the platform')
    # the edge of the platform: the train side is at the top of the picture
    c = Canvas(64, 16, '#7F7C78', 15)
    c.band(0, 0, 64, 3, '#5B564E')                                # the drop down to the track
    for x in (0, 32):
        c.block(x + 0.5, 3, 31, 12.5, '#C9C6BD', 0.8, rim=1.6, light=0.12, dark=0.16, tone=c.rng.uniform(-0.03, 0.03))
    c.band(0, 6, 64, 4, '#F4EEDC')                                # the white line to stand behind
    c.mottle(9, 0.05, 3)
    save('outside', 'platform-edge', c, 12, 'a strip along the platform, with the white line; the train side is at the top')


def grass():
    c = Canvas(64, 64, '#6E9F4A', 16)
    c.mottle(5, 0.12)
    c.mottle(11, 0.06)
    for i in range(70):        # tufts: two short blades, lighter on the left
        x, y = c.rng.uniform(2, 62), c.rng.uniform(3, 62)
        s = c.rng.uniform(1.6, 2.6)
        c.line(x, y, x - s * 0.6, y - s, 0.8, '#94C266', 0.9)
        c.line(x, y, x + s * 0.6, y - s * 0.9, 0.8, '#4F8238', 0.8)
    save('outside', 'grass', c, 12, 'round the trees and along the fence')


def ballast(c, w, h, n):
    for i in range(n):
        x, y = c.rng.uniform(0, w), c.rng.uniform(0, h)
        s = c.rng.uniform(1.8, 3.6)
        c.block(x, y, s, s * c.rng.uniform(0.7, 1.0), ['#9A8E80', '#857A6E', '#A79B8B', '#75695E', '#8F8A84'][i % 5], s / 2.2, rim=0.9, light=0.18, dark=0.25)


def track():
    c = Canvas(64, 48, '#5F554B', 17)
    ballast(c, 64, 48, 420)
    for x in range(0, 64, 16):            # sleepers
        c.block(x + 5, 3, 6, 42, '#6B4A32', 0.8, rim=1.2, light=0.14, dark=0.25, tone=c.rng.uniform(-0.06, 0.06))
    for y in (9, 36):                     # rails: a dark foot, bright steel on top
        c.band(0, y - 1.5, 64, 4.5, '#3F3A37')
        c.band(0, y - 0.5, 64, 2, '#B9BDC2')
        c.band(0, y - 0.5, 64, 0.8, '#E8ECEF')
    save('outside', 'track', c, 16, 'rails, sleepers and gravel; the rails run left to right')
    c = Canvas(64, 64, '#5F554B', 18)
    ballast(c, 64, 64, 560)
    save('outside', 'ballast', c, 12, 'gravel beside the track')


def bricks(name, cols, mortar, note, seed):
    c = Canvas(64, 64, mortar, seed)
    courses(c, 64, 64, 4, [8] * 8, cols, joint=0.9, round_=0.5, shift=4, tone=0.06, rim=0.9, light=0.12, dark=0.18)
    c.mottle(5, 0.05)
    save('outside', name, c, 16, note)


def plaster(name, color, note, seed):
    c = Canvas(64, 64, color, seed)
    c.mottle(4, 0.05)
    c.mottle(9, 0.03)
    dark = '#%02X%02X%02X' % tuple(int(v * 255 * 0.88) for v in rgb(color))
    light = '#%02X%02X%02X' % tuple(min(255, int(v * 255 * 1.07)) for v in rgb(color))
    for i in range(22):       # the marks of the trowel: short flat dabs, lighter and darker
        x, y = c.rng.uniform(0, 64), c.rng.uniform(0, 64)
        c.band(x, y, c.rng.uniform(3, 7), c.rng.uniform(0.8, 1.4), [light, dark][i % 2], 0.3)
    for i in range(10):       # worn spots
        c.dot(c.rng.uniform(0, 64), c.rng.uniform(0, 64), c.rng.uniform(0.6, 1.3), dark, 0.3)
    save('outside', name, c, 10, note)


def roof():
    c = Canvas(64, 64, '#6E2E22', 21)
    for r in range(9):                      # from the top row down, so each row lies over the one above it
        y = r * 8
        for i in range(8):
            x = i * 8 + (4 if r % 2 else 0)
            col = ['#B9573B', '#C26043', '#AE4F36', '#BC5C40'][c.rng.randint(4)]
            c.block(x + 0.3, y - 3, 7.4, 10.6, col, 3.4, rim=1.8, light=0.18, dark=0.32, tone=c.rng.uniform(-0.07, 0.07))
        c.band(0, y - 3.2, 64, 2.4, '#6E2E22', 0.6)    # the shadow under the row above
    c.mottle(5, 0.05)
    save('outside', 'roof-tiles', c, 14, 'the roofs of the houses')


def plinth():
    c = Canvas(64, 32, '#6F6A63', 22)
    courses(c, 64, 32, 16, [32, 32], ['#A9A39A', '#A19B93', '#B1ABA1'], joint=1.2, round_=1.0, shift=16, tone=0.04, rim=2.0, light=0.13, dark=0.18)
    c.mottle(8, 0.07, 4)
    for i in range(60):
        c.dot(c.rng.uniform(0, 64), c.rng.uniform(0, 32), c.rng.uniform(0.3, 0.6), ['#8B867E', '#C2BDB4'][i % 2], 0.6)
    save('outside', 'stone-base', c, 12, 'the stone foot of the station walls')


def painted_wood(name, color, note, seed):
    c = Canvas(32, 32, '#2A3D33', seed)
    for i in range(4):
        c.block(i * 8 + 0.4, -2, 7.2, 36, color, 0.4, rim=1.3, light=0.14, dark=0.2, tone=c.rng.uniform(-0.04, 0.04))
    c.mottle(3, 0.04, 6)
    save('outside', name, c, 10, note)


def awning(name, color, note, seed):
    c = Canvas(32, 32, '#F3E8CB', seed)
    for x in (0, 16):
        c.band(x, 0, 8, 32, color)
    c.mottle(3, 0.05, 5)
    c.band(0, 27, 32, 5, '#000000', 0.16)           # shade along the bottom, where the cloth hangs down
    c.band(0, 0, 32, 1.5, '#FFFFFF', 0.25)
    save('outside', name, c, 10, note)


def hedge():
    c = Canvas(64, 64, '#2F5E36', 30)
    c.mottle(5, 0.12)
    for i in range(170):      # leaves: small round dabs, light on the top left, in three greens
        x, y = c.rng.uniform(0, 64), c.rng.uniform(0, 64)
        s = c.rng.uniform(2.6, 4.2)
        c.block(x, y, s, s * 0.85, ['#4E8F48', '#3F7C40', '#5FA052', '#356B3A'][i % 4], s / 2.3, rim=1.4, light=0.22, dark=0.3)
    save('outside', 'hedge', c, 12, 'hedges and the tops of trees')


def fence():
    c = Canvas(32, 32, '#3A2A1C', 29)
    for i in range(4):
        c.block(i * 8 + 1, 3, 6, 32, '#EDE3C8', 0.5, rim=1.2, light=0.08, dark=0.2, tone=c.rng.uniform(-0.03, 0.03))
        c.block(i * 8 + 1, 0.5, 6, 6, '#EDE3C8', 2.6, rim=1.2, light=0.08, dark=0.2)
    c.band(0, 10, 32, 3, '#D6CBB0'); c.band(0, 13, 32, 0.8, '#A89C80')
    c.band(0, 24, 32, 3, '#D6CBB0'); c.band(0, 27, 32, 0.8, '#A89C80')
    save('outside', 'fence-white', c, 10, 'a white picket fence, 2 metres tall as painted; use the dark colour as the see-through part or as shade')


# ---------------------------------------------------------------- inside
def terrazzo(c, x, y, s, color, speck):
    c.block(x + 0.3, y + 0.3, s - 0.6, s - 0.6, color, 0.5, rim=1.6, light=0.08, dark=0.12, tone=c.rng.uniform(-0.025, 0.025))
    for i in range(9):
        c.dot(x + c.rng.uniform(2, s - 2), y + c.rng.uniform(2, s - 2), c.rng.uniform(0.4, 0.9), speck[i % len(speck)], 0.6)


def floor_checker():
    c = Canvas(64, 64, '#6E5F4C', 31)
    for j in range(4):
        for i in range(4):
            if (i + j) % 2 == 0:
                terrazzo(c, i * 16, j * 16, 16, '#EADFC2', ['#CDBF9F', '#F6EFD9', '#B9AA8C'])
            else:
                terrazzo(c, i * 16, j * 16, 16, '#A9513D', ['#8E3F30', '#C36B54', '#7C3529'])
    c.mottle(4, 0.04)
    save('inside', 'floor-checker', c, 16, 'the floor of the ticket office: cream and red tiles')


def floor_planks():
    c = Canvas(64, 64, '#5B3A20', 32)
    for i in range(8):
        y = c.rng.randint(0, 8) * 8
        for length in (40, 24):
            c.block(i * 8 + 0.3, y + 0.3, 7.4, length - 0.6, ['#B98550', '#AF7B47', '#C08C57', '#A87442'][c.rng.randint(4)], 0.4,
                    rim=1.2, light=0.1, dark=0.16, tone=c.rng.uniform(-0.05, 0.05))
            y += length
    for i in range(40):       # grain: thin darker streaks along the planks
        x, y = c.rng.randint(0, 8) * 8 + c.rng.uniform(1.5, 6.5), c.rng.uniform(0, 64)
        c.band(x, y, 0.6, c.rng.uniform(4, 12), '#8C5E33', 0.45)
    c.mottle(5, 0.04)
    save('inside', 'floor-planks', c, 16, 'the floor of the Lost & Found: planks running away from the player')


def wallpaper():
    c = Canvas(32, 32, '#E7DCBC', 33)
    c.band(0, 0, 6, 32, '#9DB89A')
    c.band(16, 0, 6, 32, '#9DB89A')
    c.band(6.5, 0, 0.9, 32, '#C9B98F')
    c.band(22.5, 0, 0.9, 32, '#C9B98F')
    for x, y0 in ((11.5, 4), (27.5, 12)):
        for y in (y0, y0 + 16):
            c.block(x - 1.6, y - 1.6, 3.2, 3.2, '#C2604A', 1.5, rim=1, light=0.1, dark=0.1)
            c.dot(x, y + 4, 0.7, '#6F9A78')
            c.dot(x, y - 4, 0.7, '#6F9A78')
    c.mottle(3, 0.03)
    save('inside', 'wall-paper', c, 12, 'the upper part of the walls')


def wainscot():
    c = Canvas(32, 48, '#4A2A16', 34)
    c.block(0.4, 10, 31.2, 38.5, '#8A5530', 0.5, rim=1.4, light=0.12, dark=0.2)           # the panel frame
    c.block(4, 14, 24, 29, '#6F4224', 0.8, rim=2.2, light=-0.25, dark=-0.22)              # sunk middle: dark top left, light bottom right
    c.block(6, 16, 20, 25, '#935C34', 0.6, rim=1.6, light=0.14, dark=0.2)
    c.band(0, 0, 32, 10, '#4A2A16')
    c.block(-2, 0.5, 36, 4, '#A86B3C', 1.2, rim=1.6, light=0.22, dark=0.3)               # the rail along the top
    c.block(-2, 5, 36, 4.5, '#7C4A29', 1.0, rim=1.4, light=0.14, dark=0.25)
    for i in range(14):
        c.band(c.rng.uniform(7, 24), c.rng.uniform(17, 34), 0.6, c.rng.uniform(3, 7), '#7A4A28', 0.4)
    save('inside', 'wall-panelling', c, 14, 'the lower part of the walls, 1.5 metres tall; repeat it sideways only')


def counter():
    c = Canvas(32, 32, '#3E2313', 35)
    c.block(0.4, 0.4, 31.2, 31.2, '#9A6136', 0.5, rim=1.5, light=0.14, dark=0.22)
    c.block(4, 4, 24, 24, '#70431F', 0.8, rim=2.0, light=-0.25, dark=-0.2)
    c.block(6, 6, 20, 20, '#A5693B', 0.6, rim=1.8, light=0.16, dark=0.22)
    for i in range(12):
        c.band(c.rng.uniform(7, 24), c.rng.uniform(7, 20), 0.6, c.rng.uniform(3, 6), '#8A5730', 0.4)
    save('inside', 'counter-front', c, 14, 'the front of the counter; one picture is one metre')
    c = Canvas(64, 16, '#C08A52', 36)
    c.mottle(9, 0.05, 2)
    for i in range(16):
        c.band(c.rng.uniform(0, 64), c.rng.uniform(2, 13), c.rng.uniform(6, 16), 0.6, '#A5703D', 0.5)
    c.band(0, 0, 64, 1.6, '#E6BE86')            # light along the far edge
    c.band(0, 13, 64, 3, '#7A4A25')            # the near edge, in shade
    c.band(0, 12.2, 64, 0.9, '#DDB27A', 0.8)
    save('inside', 'counter-top', c, 12, 'the top of the counter; the player side is at the bottom')


def shelf():
    c = Canvas(64, 16, '#6A4526', 37)
    c.mottle(8, 0.06, 2)
    for i in range(14):
        c.band(c.rng.uniform(0, 64), c.rng.uniform(1, 10), c.rng.uniform(6, 14), 0.6, '#553419', 0.5)
    c.band(0, 11, 64, 5, '#8E5F36')            # the front edge of the board
    c.band(0, 11, 64, 0.9, '#B98550')
    c.band(0, 15, 64, 1, '#3E2313')
    save('inside', 'shelf', c, 10, 'a shelf board seen from the front and a little from above')


def carpet():
    c = Canvas(64, 64, '#8E2F2B', 38)
    c.mottle(6, 0.05)
    for i in range(4):        # a diamond pattern with a small flower in each
        for j in range(4):
            x, y = i * 16 + (8 if j % 2 else 0), j * 16
            for k in range(4):
                a, b = [(0, -7), (7, 0), (0, 7), (-7, 0)][k], [(7, 0), (0, 7), (-7, 0), (0, -7)][k]
                for ox in (-64, 0, 64):
                    for oy in (-64, 0, 64):
                        if -10 < x + ox < 74 and -10 < y + oy + 8 < 74:
                            c.line(x + 8 + a[0] + ox, y + 8 + a[1] + oy, x + 8 + b[0] + ox, y + 8 + b[1] + oy, 1.1, '#D9B25E', 0.85)
            c.dot(x + 8, y + 8, 1.8, '#E8CF8A')
            c.dot(x + 8, y + 8, 0.8, '#2F5E52')
    save('inside', 'carpet-red', c, 12, 'a carpet or runner on the floor')


def wood_wall():
    c = Canvas(32, 32, '#3E2313', 39)
    for i in range(4):
        c.block(i * 8 + 0.3, -2, 7.4, 36, ['#7A4F2C', '#744A29', '#80542F'][i % 3], 0.4, rim=1.2, light=0.1, dark=0.2)
    for i in range(10):
        c.band(c.rng.randint(0, 4) * 8 + c.rng.uniform(1.5, 6), c.rng.uniform(0, 32), 0.6, c.rng.uniform(3, 8), '#5E3A1E', 0.45)
    save('inside', 'wall-boards', c, 10, 'dark boards behind the shelves of the Lost & Found')


if __name__ == '__main__':
    root = sys.argv[1]
    square_setts(); flagstones(); asphalt(); platform(); grass(); track()
    bricks('brick-red', ['#A9503A', '#B35A40', '#9E4934', '#AD5640', '#934331'], '#D9C9A8', 'the walls of the station', 19)
    bricks('brick-yellow', ['#D9B36A', '#D0A95F', '#E0BC75', '#C9A158'], '#EFE3C4', 'walls of houses and the café', 20)
    plaster('plaster-cream', '#EADBB8', 'painted house walls', 23)
    plaster('plaster-rose', '#E2B4A0', 'painted house walls', 24)
    plaster('plaster-green', '#B9CBA6', 'painted house walls', 25)
    plaster('plaster-blue', '#A9C2CC', 'painted house walls', 26)
    roof(); plinth()
    painted_wood('wood-green', '#3F7F62', 'doors, the kiosk and shutters', 27)
    painted_wood('wood-brown', '#7E5231', 'doors and fences', 28)
    awning('awning-red', '#C2503C', 'the cloth roof of the kiosk and the café; repeat it sideways only', 40)
    awning('awning-green', '#4F8F6A', 'cloth roofs of shops; repeat it sideways only', 41)
    hedge(); fence()
    floor_checker(); floor_planks(); wallpaper(); wainscot(); counter(); shelf(); carpet(); wood_wall()
    json.dump({'texture_pixels_per_metre': {'outside': OUT, 'inside': IN}, 'textures': made}, open(f'{root}/textures.json', 'w'), indent=1)
    print(len(made), 'textures')
