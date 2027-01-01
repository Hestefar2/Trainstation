# Draws one picture with every texture, three times its size, with its name and how many metres it covers.
# Usage: python3 sheet.py <textures folder> <font .ttf> <output png>
import json, sys
from PIL import Image, ImageDraw, ImageFont

root, font_file, out_file = sys.argv[1:4]
info = json.load(open(f'{root}/textures.json'))
font, big = ImageFont.truetype(font_file, 15), ImageFont.truetype(font_file, 24)
K, BOX, COLS, CELL_W, CELL_H = 3, 192, 6, 206, 240
groups = [('Outside: 16 texture pixels are one metre', [n for n in info['textures'] if n.startswith('outside/')]),
          ('Inside: 32 texture pixels are one metre', [n for n in info['textures'] if n.startswith('inside/')])]
height = sum(50 + CELL_H * ((len(g) + COLS - 1) // COLS) for _, g in groups) + 10
sheet = Image.new('RGB', (COLS * CELL_W + 14, height), '#2B2420')
draw = ImageDraw.Draw(sheet)
y = 10
for title, names in groups:
    draw.text((14, y + 4), title, font=big, fill='#FFF6DC')
    y += 50
    for i, name in enumerate(names):
        t = info['textures'][name]
        im = Image.open(f'{root}/{name}.png')
        im = im.resize((im.width * K, im.height * K), Image.NEAREST)
        x0, y0 = 14 + (i % COLS) * CELL_W, y + (i // COLS) * CELL_H
        tile = Image.new('RGB', (BOX, BOX))
        for tx in range(0, BOX, im.width):
            for ty in range(0, BOX, im.height):
                tile.paste(im, (tx, ty))
        sheet.paste(tile, (x0, y0))
        draw.text((x0, y0 + BOX + 3), name.split('/')[1], font=font, fill='#FFF6DC')
        draw.text((x0, y0 + BOX + 21), f"{t['w']} x {t['h']} px, {t['metres_wide']:g} x {t['metres_tall']:g} m", font=font, fill='#C9B98F')
    y += CELL_H * ((len(names) + COLS - 1) // COLS)
sheet.save(out_file)
