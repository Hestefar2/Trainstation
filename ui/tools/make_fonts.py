# Makes the game font for one set (360, 390 or 414 game pixels wide), in four sizes, from Rounded M+ 1c.
# Usage: python3 make_fonts.py <folder with MPLUSRounded1c-Medium.ttf and -Bold.ttf> <set width> <output folder>
# It writes fonts.js (the letters, for the game) and fonts.png (a picture of every letter, to look at).
#
# Every pixel of a letter has one of four strengths: 0 clear, 1 and 2 in between, 3 full. The in-between pixels are
# part of the letter itself, as in the fonts of DS games, so the game draws the letters as they are, with no filter.
# Each glyph is stored as [advance, x, y from the top of a capital, width, height, rows of digits 0-3].
import json, sys
import numpy as np
from PIL import Image
from pixel import Pic, Face, write, full
from make_ui import Set, INK, PAPER, CREAM, PAL

ttf, width, outdir = sys.argv[1], int(sys.argv[2]), sys.argv[3]
S = Set(width, ttf)
CHARS = [chr(c) for c in range(32, 127)] + list('æøåÆØÅäöüÄÖÜéÉ’‘“”–…')
# name, face, what it is for, pixels added between letters, pixels added to a space
SIZES = [('small', S.small, 'small print', 0, 0), ('medium', S.medium, 'names, lists and prices', 0, 0),
         ('text', S.text, 'reading text in the box', 1, 3), ('large', S.large, 'buttons, signs and numbers (bold)', 1, 0)]

data = {}
for key, face, use, track, space in SIZES:
    glyphs = {}
    for ch in CHARS:
        adv, gx, gy, lv = face.glyph(ch)
        if lv is None:
            glyphs[ch] = [adv, 0, 0, 0, 0, '']
        else:
            glyphs[ch] = [adv, gx, gy, lv.shape[1], lv.shape[0], ','.join(''.join(str(v) for v in row) for row in lv)]
    data[key] = {'cap': face.cap, 'height': face.height, 'tracking': track, 'space': space, 'glyphs': glyphs}
open(f'{outdir}/fonts.js', 'w').write(
    f'// The game font for the {width} set. Made by ui/tools/make_fonts.py from Rounded M+ 1c (SIL Open Font License).\n'
    'export const FONT_DATA = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')

# the picture
LINES = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789 $ . , ! ? \' " : ; - + & ( ) / %', 'ÆØÅ æøå ÄÖÜ äöü É é']
w = max(face.width(l, track, space) for _, face, _, track, space in SIZES for l in LINES) + 16
h = sum(S.small.cap + 12 + len(LINES) * (face.height + 6) + 8 for _, face, *_ in SIZES) + 4
p = Pic(w, h)
p.paint(full(w, h), PAPER)
y = 6
for key, face, use, track, space in SIZES:
    write(p, S.small, f'{key}: capital letters {face.cap} pixels tall, for {use}', 8, y, PAL['red']['d'])
    y += S.small.cap + 8
    for l in LINES:
        write(p, face, l, 8, y, INK, track, space)
        y += face.height + 6
    y += 8
p.save(f'{outdir}/fonts.png')
print(width, {k: v['cap'] for k, v in data.items()}, 'fonts.png', w, 'x', h)
