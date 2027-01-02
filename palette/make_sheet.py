# Draws the palette as a picture: every row of colours with its name, and where each group sits from dark to light.
# Usage: python3 make_sheet.py <font .ttf> <bold font .ttf> <output png>
import colorsys, json, os, sys
from PIL import Image, ImageDraw, ImageFont

font_file, bold_file, out_file = sys.argv[1:4]
pal = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'palette.json')))
F, B, T = ImageFont.truetype(font_file, 15), ImageFont.truetype(bold_file, 20), ImageFont.truetype(bold_file, 30)
small = ImageFont.truetype(font_file, 12)
BG, INK, SOFT = '#FAF0CF', '#3A2418', '#8A7358'
COL_W, SW, SH, ROW = 700, 62, 40, 66
light = lambda c: colorsys.rgb_to_hls(*[int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)])[1] * 100

sheet = Image.new('RGB', (COL_W * 2 + 60, 2600), BG)
d = ImageDraw.Draw(sheet)
d.text((30, 22), 'Colour palette, draft', font=T, fill=INK)
by = {g['name']: g for g in pal['groups']}
columns = [[by[n] for n in ('Ground people walk on', 'Ground nobody stands on', 'Nature', 'Accents', 'UI')], [by[n] for n in ('Buildings', 'Trains', 'Travellers')]]
bottom = 0
for ci, groups in enumerate(columns):
    x, y = 30 + ci * COL_W, 84
    for g in groups:
        d.text((x, y), g['name'], font=B, fill=INK)
        d.text((x + d.textlength(g['name'], font=B) + 12, y + 5), g['note'], font=F, fill=SOFT)
        y += 34
        for r in g['ramps']:
            d.text((x, y + 2), r['name'], font=F, fill=INK)
            for i, c in enumerate(r['colors']):
                sx = x + 130 + i * (SW + 4)
                d.rectangle((sx, y, sx + SW - 1, y + SH - 1), fill=c)
                d.text((sx, y + SH + 1), c, font=small, fill=SOFT)
            words, line, ty = r['use'].split(), '', y + 2
            for w in words + ['']:
                if not w or d.textlength(line + ' ' + w, font=F) > COL_W - 130 - 4 * (SW + 4) - 40:
                    d.text((x + 130 + 4 * (SW + 4) + 10, ty), line, font=F, fill=SOFT)
                    line, ty = w, ty + 19
                else:
                    line = (line + ' ' + w).strip()
            y += ROW
        y += 14
    bottom = max(bottom, y)

# from dark to light: every colour of a group as a square at its lightness
y = bottom + 10
d.text((30, y), 'From dark to light', font=B, fill=INK)
d.text((30 + d.textlength('From dark to light', font=B) + 12, y + 5), 'the ground is light, so the travellers, who are mostly dark, stand out on it', font=F, fill=SOFT)
y += 44
x0, x1 = 250, COL_W * 2 + 10
for g in [by[n] for n in ('Ground people walk on', 'Ground nobody stands on', 'Nature', 'Buildings', 'Trains', 'Accents', 'Travellers')]:
    d.text((30, y + 3), g['name'], font=F, fill=INK)
    d.line((x0, y + 12, x1, y + 12), fill='#D9C48C')
    for r in g['ramps']:
        for c in r['colors']:
            px = x0 + (x1 - x0) * light(c) / 100
            d.rectangle((px - 9, y + 2, px + 9, y + 22), fill=c, outline=BG)
    y += 34
for v in range(0, 101, 20):
    px = x0 + (x1 - x0) * v / 100
    d.text((px - 8, y), str(v), font=small, fill=SOFT)
d.text((x0, y + 18), 'darkest', font=small, fill=SOFT)
d.text((x1 - 40, y + 18), 'lightest', font=small, fill=SOFT)
sheet.crop((0, 0, sheet.width, y + 50)).save(out_file)
