# Turns pixel fonts (TTF files, SIL Open Font License) into plain pixel data for the game: traveller/fonts.js.
# Usage: python3 make_fonts.py <folder with the .ttf files> <output fonts.js>
import json, sys
from PIL import ImageFont

FONTS = [  # key, file, size in pixels (each font is only sharp at its own size), display name, [shades]
    # shades: the letter is stored with three in-between strengths along its curves, like the fonts on a Nintendo DS
    ('round12', 'MPLUSRounded1c-Medium.ttf', 12, 'Rounded M+ with shades', True),
    ('round14b', 'MPLUSRounded1c-Bold.ttf', 14, 'Rounded M+ bold with shades', True),
    ('dot16', 'DotGothic16-Regular.ttf', 16, 'DotGothic16'),
    ('pixelify16', 'PixelifySans.ttf', 16, 'Pixelify Sans 16'),
    ('pixelify12', 'PixelifySans.ttf', 12, 'Pixelify Sans 12'),
    ('vt323', 'VT323-Regular.ttf', 16, 'VT323'),
    ('jersey15', 'Jersey15-Regular.ttf', 15, 'Jersey 15'),
    ('jersey20', 'Jersey10-Regular.ttf', 20, 'Jersey 10, double size'),
    ('micro15', 'Micro5-Regular.ttf', 15, 'Micro 5'),
    ('press8', 'PressStart2P-Regular.ttf', 8, 'Press Start 2P'),
]
src, out = sys.argv[1], sys.argv[2]
data = {}
for key, file, size, name, *rest in FONTS:
    shades = bool(rest and rest[0])
    ft = ImageFont.truetype(f'{src}/{file}', size)
    cap_top, base = ft.getbbox('H')[1], ft.getbbox('H')[3]
    bottom = ft.getbbox('gjpqy')[3]
    glyphs = {}
    for code in range(32, 127):
        ch = chr(code)
        adv = round(ft.getlength(ch))
        bb = ft.getbbox(ch)
        mask = ft.getmask(ch, mode='L' if shades else '1')
        w, h = mask.size
        rows = []
        for y in range(h):
            if shades:      # one digit per pixel: 0 clear, 1 and 2 in between, 3 full
                rows.append(''.join(str(round(mask.getpixel((x, y)) / 85)) for x in range(w)))
                continue
            bits = 0
            for x in range(w):
                bits = (bits << 1) | (1 if mask.getpixel((x, y)) else 0)
            rows.append(format(bits, 'x'))
        glyphs[ch] = [adv, bb[0], bb[1] - cap_top, w, h, ','.join(rows)]
    data[key] = {'name': name, 'shades': shades, 'cap': base - cap_top, 'height': bottom - cap_top, 'glyphs': glyphs}
with open(out, 'w') as f:
    f.write('// Pixel fonts as plain pixel data, made by tools/make_fonts.py from open-licensed fonts (SIL Open Font License,\n// see fonts-licenses/). Each glyph: [advance, x, y from the top of a capital, width, height, rows as hex, or one digit 0 to 3 per pixel when the font has shades].\n')
    f.write('export const FONT_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print({k: (v['cap'], v['height']) for k, v in data.items()})
