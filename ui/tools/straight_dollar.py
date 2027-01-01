# The bold dollar sign of Rounded M+ has its line in two halves that do not meet: the upper half sits to the right
# and the lower half to the left. The game wants one straight line. This makes a copy of the bold font file in which
# the dollar sign keeps its size and its slim S, with one straight line through the middle. The line is drawn for
# one size in pixels, so that it is exactly one pixel wide and sits on a whole pixel.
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
    name = cmap[ord('$')]
    coords, ends, flags = glyf[cmap[ord('S')]].getCoordinates(glyf)
    x0, x1 = min(x for x, y in coords), max(x for x, y in coords)
    y0, y1 = min(y for x, y in coords), max(y for x, y in coords)
    old, _, _ = glyf[name].getCoordinates(glyf)
    ox0, ox1 = min(x for x, y in old), max(x for x, y in old)          # the S of the font's dollar sign is this wide
    bottom, top = min(y for x, y in old), max(y for x, y in old)       # and its line reaches this far down and up
    ob, ot = bottom + 101, top - 100                     # the S itself sits this far inside the ends of the line
    centre = (ox0 + ox1) / 2 / u
    move = (int(centre) + 0.5 - centre) * u              # move the sign a part of a pixel, so its middle is the middle of a pixel
    pts = [(round(ox0 + move + (x - x0) * (ox1 - ox0) / (x1 - x0)), round(ob + (y - y0) * (ot - ob) / (y1 - y0))) for x, y in coords]
    cx, r = (ox0 + ox1) / 2 + move, u / 2                # the line: one pixel wide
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
    glyf[name] = g
    g.recalcBounds(glyf)
    f['hmtx'][name] = (f['hmtx'][name][0], g.xMin)
    out = os.path.join(tempfile.mkdtemp(), f'bold-straight-dollar-{size}.ttf')
    f.save(out)
    return out
