"""One picture of every current particular of the ticket to the east (Form draft 6), at iPhone 15 size."""
import sys
from PIL import Image, ImageDraw, ImageFont
from make_ticket import ticket, INK
GW, GH = 393, 852
g = Image.new('RGBA', (GW, GH), '#CFC1A6'); d = ImageDraw.Draw(g)
for y in range(0, GH, 36):
    for x in range(0, GW, 36):
        if (x // 36 + y // 36) % 2: d.rectangle([x, y, x + 35, y + 35], fill='#C2B499')
f = ImageFont.truetype(sys.argv[2], 13); fb = ImageFont.truetype(sys.argv[2], 14)
d.text((12, 8), 'The ticket to the east: the particulars of Form draft 6', fill=INK, font=fb)
d.text((12, 26), 'iPhone 15: 393 x 852 game pixels, each 3 x 3 real pixels', fill=INK, font=f)
def put(im, x, y):
    sh = Image.new('RGBA', im.size, (0x2E, 0x1C, 0x14, 0)); sh.putalpha(im.getchannel('A').point(lambda v: 77 if v else 0))
    g.alpha_composite(sh, (x + 1, y + 2)); g.alpha_composite(im, (x, y))
y = 52
for im, label in [(ticket(350, 140, 4), '1. Full format, 350 x 140: for the end of the game'), (ticket(240, 96, 4, '118'), '2. Full format, 240 x 96: the format rules come from it'),
                  (ticket(120, 48, 4, '207'), '3. Full format, 120 x 48: the smallest with every rule'), (ticket(60, 24, 3, '054'), '4. 60 x 24: no small print, no SEAT')]:
    put(im, (GW - im.width) // 2, y); y += im.height + 6; d.text((12, y), label, fill=INK, font=f); y += 26
put(ticket(10, 4, 1), 20, y + 4); d.text((40, y), '5. In a hand, 10 x 4: the outline and a dark bar', fill=INK, font=f); y += 30
d.text((12, y), '6. The item icon, by the icon chat: 23, 25 and 27 squares', fill=INK, font=f); y += 22
x = 20
for n in ('360', '390', '414'):
    im = Image.open(f'/mnt/project-files/icons/redo/ticket-east-{n}.png').convert('RGBA'); put(im, x, y); x += im.width + 14
im = Image.open('/mnt/project-files/icons/redo/ticket-east-390.png').convert('RGBA')
for k in (2, 3):
    b = im.resize((im.width * k, im.height * k), Image.NEAREST); put(b, x, y); x += b.width + 14
d.text((12, y + 80), 'The 25 square, then shown at 2 and 3 times the size', fill=INK, font=f)
g.convert('RGB').save(sys.argv[1])
