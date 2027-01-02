# Makes the game's font: traveller/fonts.js.
# The font is a pixel font in three fixed sizes. Every letter is stored pixel by pixel, and a pixel is not just on or
# off: it has one of four strengths (0 clear, 1 and 2 in between, 3 full), the way the fonts on a Nintendo DS are made.
# Nothing is smoothed or filtered while the game runs. The letters are copied in exactly as stored.
# The letter shapes come from Rounded M+ (SIL Open Font License, see fonts-licenses/), drawn onto the pixel grid here.
# Usage: python3 make_fonts.py <folder with MPLUSRounded1c-Medium.ttf and -Bold.ttf> <output fonts.js>
import json, sys
from PIL import ImageFont

SIZES = [  # key, file, size in pixels
    ('small', 'MPLUSRounded1c-Medium.ttf', 12),
    ('medium', 'MPLUSRounded1c-Medium.ttf', 16),
    ('large', 'MPLUSRounded1c-Bold.ttf', 22),
]
CHARS = [chr(c) for c in range(32, 127)] + list('æøåÆØÅäöüÄÖÜéÉ')
src, out = sys.argv[1], sys.argv[2]
data = {}
for key, file, size in SIZES:
    ft = ImageFont.truetype(f'{src}/{file}', size)
    cap_top, base = ft.getbbox('H')[1], ft.getbbox('H')[3]
    bottom = ft.getbbox('gjpqy')[3]
    glyphs = {}
    for ch in CHARS:
        bb = ft.getbbox(ch)
        mask = ft.getmask(ch, mode='L')
        w, h = mask.size
        rows = [''.join(str(round(mask.getpixel((x, y)) / 85)) for x in range(w)) for y in range(h)]
        glyphs[ch] = [round(ft.getlength(ch)), bb[0], bb[1] - cap_top, w, h, ','.join(rows)]
    data[key] = {'cap': base - cap_top, 'height': bottom - cap_top, 'glyphs': glyphs}
with open(out, 'w') as f:
    f.write('// The game font, made by tools/make_fonts.py. Three fixed sizes. Each glyph: [advance, x, y from the top of a\n// capital, width, height, rows], and a row has one digit per pixel: 0 clear, 1 and 2 in between, 3 full.\n')
    f.write('export const FONT_DATA = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print({k: (v['cap'], v['height']) for k, v in data.items()})
