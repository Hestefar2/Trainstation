# Draws one picture with every piece of a kit, three times its size, with its name.
# Usage: python3 sheet.py <kit folder> <font .ttf> <output png>
import glob, json, sys
from PIL import Image, ImageDraw, ImageFont

root, font_file, out_file = sys.argv[1:4]
info = json.load(open(glob.glob(f'{root}/*.json')[0]))['textures']
font = ImageFont.truetype(font_file, 14)
K, WIDTH = 3, 1500
sheet = Image.new('RGB', (WIDTH, 12000), '#3A302A')
draw = ImageDraw.Draw(sheet)
x = y = 10
row_h = 0
for name in info:
    label = name + (' (background only)' if info[name].get('background_only') else '')
    im = Image.open(f'{root}/{name}.png').convert('RGBA')
    big = im.resize((im.width * K, im.height * K), Image.NEAREST)
    cell = max(big.width, int(draw.textlength(label, font=font)))
    if x + cell > WIDTH - 10:
        x, y, row_h = 10, y + row_h + 30, 0
    sheet.paste(big, (x, y), big)
    draw.text((x, y + big.height + 3), label, font=font, fill='#FFF6DC')
    x += cell + 14
    row_h = max(row_h, big.height)
sheet.crop((0, 0, WIDTH, y + row_h + 30)).save(out_file)
