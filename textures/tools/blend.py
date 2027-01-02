# Lays a patch of one ground in another with no seam.
# The edge and corner pieces give the SHAPE of the torn rim. The colour inside that shape is the ground's own tile,
# repeated from the corner of the world exactly as it is inside the patch, so the picture runs on unbroken.
# Plants and flowers are kept whole: one that the torn rim would cut is taken away, and bare soil shows there.
import numpy as np
from PIL import Image
from scipy import ndimage


def world(tile, x0, y0, w, h):
    """The tile repeated from the corner of the world, for the rectangle that starts at x0, y0."""
    t = np.asarray(tile.convert('RGB'))
    return t[(np.arange(y0, y0 + h) % t.shape[0])[:, None], (np.arange(x0, x0 + w) % t.shape[1])[None, :]]


def is_soil(c):
    """Bare ground as against what grows on it: browns and sands. Greens, reds, yellows and whites are plants."""
    r, g, b = (c[..., i].astype(int) for i in range(3))
    return (r > g) & (g > b) & (r - g > 10) & (r - g < 75) & (r - b < 150)


def lay_patch(img, piece, ground, x0, y0, x1, y1, planted=False, lap=8, out=20):
    """img: the picture so far (RGBA). piece(name) gives a texture. The rectangle x0..x1, y0..y1 (pixels) is the patch."""
    tile = piece(ground)
    ax, ay, w, h = x0 - out, y0 - out, x1 - x0 + 2 * out, y1 - y0 + 2 * out
    m = np.zeros((h, w), bool)
    m[out + lap:h - out - lap, out + lap:w - out - lap] = True

    def put(name, px, py, pw=None, ph=None):
        a = np.asarray(piece(name).convert('RGBA'))[..., 3] > 127
        pw, ph = pw or a.shape[1], ph or a.shape[0]
        rep = a[(np.arange(ph) % a.shape[0])[:, None], (np.arange(pw) % a.shape[1])[None, :]]
        m[py:py + ph, px:px + pw] |= rep

    s = out + lap
    put(f'{ground}-edge-top', s, 0, w - 2 * s, s); put(f'{ground}-edge-bottom', s, h - s, w - 2 * s, s)
    put(f'{ground}-edge-left', 0, s, s, h - 2 * s); put(f'{ground}-edge-right', w - s, s, s, h - 2 * s)
    for which, px, py in (('tl', 0, 0), ('tr', w - s, 0), ('bl', 0, h - s), ('br', w - s, h - s)):
        put(f'{ground}-corner-{which}', px, py)
    m = ndimage.binary_fill_holes(m | ndimage.binary_closing(m, iterations=1))       # no pinholes where the pieces meet the patch
    col = world(tile, ax, ay, w, h).copy()
    if planted:
        soil = is_soil(col)
        near = ndimage.distance_transform_edt(~soil, return_distances=False, return_indices=True)
        bare = col[near[0], near[1]]                                                 # the same ground with nothing growing: each plant pixel takes the nearest soil
        lab, n = ndimage.label(~soil)
        edge = m & ~ndimage.binary_erosion(m, iterations=2, border_value=0)
        cut = np.unique(lab[(edge | ~m) & (lab > 0)])                               # plants that reach the torn rim or beyond it
        gone = np.isin(lab, cut)
        col[gone] = bare[gone]
    t = np.asarray(tile.convert('RGB')).reshape(-1, 3); lum = t @ np.array([0.3, 0.6, 0.1]); order = np.argsort(lum)
    lit, shaded = t[order[int(len(order) * 0.93)]], t[order[int(len(order) * 0.07)]]
    up = np.roll(np.roll(m, 1, 0), 1, 1); down = np.roll(np.roll(m, -1, 0), -1, 1)
    col[m & ~up] = (col[m & ~up].astype(int) + lit) // 2                            # a thin lit rim at the top left, a shaded one at the bottom right
    col[m & ~down] = (col[m & ~down].astype(int) + shaded) // 2
    patch = Image.fromarray(np.dstack([col, np.where(m, 255, 0).astype(np.uint8)]).astype(np.uint8), 'RGBA')
    img.paste(patch, (ax, ay), patch)
