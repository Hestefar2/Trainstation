# The bold dollar sign of Rounded M+ has its line in two halves that do not meet: the upper half sits to the right
# and the lower half to the left. The game wants one straight line. This makes a copy of the bold font file in which
# the dollar sign is the font's own S with one straight line through the middle, drawn for one size in pixels so
# that the line is exactly two pixels wide and sits on whole pixels, with two clear pixels on each side of it.
import array, os, tempfile
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates


def _area(pts):
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))


def bold_with_straight_dollar(src, size):
    """Returns the path of a copy of the bold font whose dollar sign has a straight line, made for this pixel size."""
    f = TTFont(src)
    glyf, cmap = f['glyf'], f.getBestCmap()
    u = f['head'].unitsPerEm / size                      # font units in one pixel
    body = 2 * round(size * 0.56 / 2)                    # width of the S in pixels: an even number, so the line is centred
    left, bar = 1, 2                                     # pixels before the S, and the width of the line
    coords, ends, flags = glyf[cmap[ord('S')]].getCoordinates(glyf)
    x0, x1 = min(x for x, y in coords), max(x for x, y in coords)
    y0, y1 = min(y for x, y in coords), max(y for x, y in coords)
    old, _, _ = glyf[cmap[ord('$')]].getCoordinates(glyf)
    bottom, top = min(y for x, y in old), max(y for x, y in old)       # how far the line reaches, as in the font
    ob, ot = bottom + 101, top - 100                     # the S of the font's own dollar sign sits this far inside
    sx = 0.974                                           # the upright strokes of the S: 3 pixels at the smallest size
    widen = body * u - (x1 - x0) * sx                    # the S is pulled apart in the middle to make room for the line
    mid = (x0 + x1) / 2
    pts = []
    for x, y in coords:
        ramp = min(1, max(0, (x - (mid - 20)) / 40))
        pts.append((round(left * u + (x - x0) * sx + widen * ramp), round(ob + (y - y0) * (ot - ob) / (y1 - y0))))
    cx, r = (left + body / 2) * u, bar * u / 2
    k = 0.42 * r
    line = [(cx - r, bottom + r, 1), (cx - r, top - r, 1), (cx - r, top - r + k, 0), (cx - k, top, 0), (cx + k, top, 0),
            (cx + r, top - r + k, 0), (cx + r, top - r, 1), (cx + r, bottom + r, 1), (cx + r, bottom + r - k, 0),
            (cx + k, bottom, 0), (cx - k, bottom, 0), (cx - r, bottom + r - k, 0)]
    if (_area(pts) > 0) != (_area(line) > 0):
        line.reverse()
    g = Glyph()
    g.numberOfContours = 2
    g.coordinates = GlyphCoordinates(pts + [(round(x), round(y)) for x, y, on in line])
    g.flags = array.array('B', [fl & 1 for fl in flags] + [on for x, y, on in line])
    g.endPtsOfContours = [len(pts) - 1, len(pts) + len(line) - 1]
    g.program = ttProgram.Program()
    g.program.fromBytecode(b'')
    name = cmap[ord('$')]
    glyf[name] = g
    g.recalcBounds(glyf)
    f['hmtx'][name] = (round((left + body + 1) * u), g.xMin)
    out = os.path.join(tempfile.mkdtemp(), f'bold-straight-dollar-{size}.ttf')
    f.save(out)
    return out
