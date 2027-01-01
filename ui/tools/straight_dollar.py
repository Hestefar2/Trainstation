# The bold dollar sign of Rounded M+ has its line in two halves that do not meet: the upper half sits to the right
# and the lower half to the left. The game wants one straight line. This makes a copy of the bold font file in which
# the dollar sign keeps its size and its slim S, and has one straight line of the old thickness. The line leans: it
# runs from where the old upper half ended at the top to where the old lower half ended at the bottom.
import array, math, os, tempfile
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates


def _area(pts):
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))


def _line(ax, ay, bx, by, r):
    """The outline of a line from a to b with round ends, r to each side. Points are (x, y, on the curve)."""
    length = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / length, (by - ay) / length
    nx, ny = -uy, ux
    k = 0.42 * r
    a1, b1 = (ax + nx * r, ay + ny * r), (bx + nx * r, by + ny * r)
    b2, a2 = (bx - nx * r, by - ny * r), (ax - nx * r, ay - ny * r)
    return [(*a1, 1), (*b1, 1), (b1[0] + ux * k, b1[1] + uy * k, 0), (bx + ux * r + nx * k, by + uy * r + ny * k, 0),
            (bx + ux * r - nx * k, by + uy * r - ny * k, 0), (b2[0] + ux * k, b2[1] + uy * k, 0),
            (*b2, 1), (*a2, 1), (a2[0] - ux * k, a2[1] - uy * k, 0), (ax - ux * r - nx * k, ay - uy * r - ny * k, 0),
            (ax - ux * r + nx * k, ay - uy * r + ny * k, 0), (a1[0] - ux * k, a1[1] - uy * k, 0)]


def bold_with_straight_dollar(src):
    """Returns the path of a copy of the bold font whose dollar sign has one straight, leaning line."""
    f = TTFont(src)
    glyf, cmap = f['glyf'], f.getBestCmap()
    unit = f['head'].unitsPerEm / 1000
    name = cmap[ord('$')]
    coords, ends, flags = glyf[cmap[ord('S')]].getCoordinates(glyf)
    x0, x1 = min(x for x, y in coords), max(x for x, y in coords)
    y0, y1 = min(y for x, y in coords), max(y for x, y in coords)
    old, _, _ = glyf[name].getCoordinates(glyf)
    ox0, ox1 = min(x for x, y in old), max(x for x, y in old)          # the S of the font's dollar sign is this wide
    bottom, top = min(y for x, y in old), max(y for x, y in old)       # and its line reaches this far down and up
    r = 50 * unit                                                      # half the thickness of the old line
    ob, ot = bottom + 2 * r + unit, top - 2 * r                        # the S itself sits this far inside the ends
    top_x = sum(x for x, y in old if y == top) / sum(1 for x, y in old if y == top)           # middle of the old upper end
    bottom_x = sum(x for x, y in old if y == bottom) / sum(1 for x, y in old if y == bottom)  # and of the old lower end
    pts = [(round(ox0 + (x - x0) * (ox1 - ox0) / (x1 - x0)), round(ob + (y - y0) * (ot - ob) / (y1 - y0))) for x, y in coords]
    line = _line(bottom_x, bottom + r, top_x, top - r, r)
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
    out = os.path.join(tempfile.mkdtemp(), 'bold-straight-dollar.ttf')
    f.save(out)
    return out
