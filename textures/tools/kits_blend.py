# Gives a ground its blending pieces: four ragged edges and four round corners, cut from the ground's own tile,
# so they match it exactly. They are laid over the ground beside it.
# Usage: python3 kits_blend.py <textures folder>      (run it after the kits are built: it adds to their .json)
import json, sys
import numpy as np
from PIL import Image
from kits_env import edges, corners

# ground: (kit, what it is, what it is laid over, edges too or only corners)
# snow and the two sands had edges from kits_env.py with a straight join on their inner side: these replace them
GROUNDS = {
    'earth': ('park', 'the bare earth', 'grass or a path beside it', True),
    'dirt-path': ('park', 'the dirt path', 'the grass beside it', True),
    'moss': ('park', 'the moss', 'earth, stone or grass beside it', True),
    'clover': ('park', 'the clover', 'the grass or the earth beside it', True),
    'snow-deep': ('snow', 'the deep snow', 'trodden snow or a path beside it', True),
    'snow-packed': ('snow', 'the packed snow', 'the loose snow beside it', True),
    'grass-frosty': ('snow', 'the frosty grass', 'the earth or a path beside it', True),
    'stony-ground': ('desert', 'the stony ground', 'the sand or the hard earth beside it', True),
    'scrub-ground': ('desert', 'the scrub', 'the sand beside it', True),
    'salt-flat': ('desert', 'the salt flat', 'the sand or the cracked earth beside it', True),
    'dry-wash': ('desert', 'the dry wash', 'the sand beside it', True),
    'snow-thawing': ('snow', 'the thawing snow', 'the snow or the earth beside it', True),
    'earth-frozen': ('snow', 'the frozen earth', 'the snow or the grass beside it', True),
    'beach-sand-trodden': ('beach', 'the trodden sand', 'the loose sand beside it', True),
    'beach-sand-wet': ('beach', 'the wet sand', 'the dry sand beside it', True),
    'trodden-path': ('desert', 'the trodden path', 'the sand or the hard earth beside it', True),
    'dune-ripples': ('desert', 'the rippled sand', 'the plain sand beside it', True),
    'field-furrows': ('desert', 'the field', 'the earth or the sand beside it', True),
    'grass-long': ('park', 'the long grass', 'the mown grass or the earth beside it', True),
    'sand': ('park', 'the sand of a sand pit or a path', 'the grass or the earth beside it', True),
    'flower-bed': ('park', 'the flower bed', 'the grass or a path beside it', True),
    'flower-bed-tulips': ('park', 'the tulip bed', 'the grass or a path beside it', True),
    'cabbage-rows': ('park', 'the cabbage patch', 'the earth or the grass beside it', True),
    'snow': ('snow', 'the snow', 'a road, a floor or the ice beside it', True),
    'beach-sand': ('beach', 'the sand', 'grass, a road or a board walk beside it', True),
    'desert-sand': ('desert', 'the sand', 'a road, a floor or the rock beside it', True),
}


class Into:
    """Saves pieces into a kit that is already built, and adds them to its list."""

    def __init__(self, root, kit):
        self.dir, self.file = f'{root}/{kit}', f'{root}/{kit}/{kit}.json'
        self.info = json.load(open(self.file))
        self.ppm = self.info['texture_pixels_per_metre']

    def save(self, name, L, colors, use, repeat='both ways'):
        im = L.finish(colors)
        im.save(f'{self.dir}/{name}.png')
        self.info['textures'][name] = dict(w=im.width, h=im.height, metres_wide=im.width / self.ppm, metres_tall=im.height / self.ppm, repeat=repeat, use=use, blending=True)

    def close(self):
        json.dump(self.info, open(self.file, 'w'), indent=1)


def painter_of(tile):
    t = np.asarray(tile.convert('RGB'), float) / 255
    lum = t @ np.array([0.3, 0.6, 0.1])
    flat, order = t.reshape(-1, 3), np.argsort(lum.ravel())
    lit, shaded = flat[order[int(len(order) * 0.93)]], flat[order[int(len(order) * 0.07)]]      # a light and a dark colour the tile really has

    def paint(L, m):
        m = np.asarray(m) > 0.5
        base = t[np.floor(L.Y).astype(int) % t.shape[0], np.floor(L.X).astype(int) % t.shape[1]]
        k = max(2, m.shape[0] // L.h * 2)                              # the side that lies on the ground itself is torn too, so the join is never a straight line
        far = np.full(m.shape, 99.0)
        for strip, dist in ((m[:k], L.Y), (m[-k:], L.h - L.Y), (m[:, :k], L.X), (m[:, -k:], L.w - L.X)):
            if strip.mean() > 0.6:
                far = np.minimum(far, dist)
        solid = m.copy()
        m = m & ((far / 7 + (L.noise(4, 9) - 0.5) * 1.3) > 0.45)
        M = np.pad(solid, 8, mode='edge')                                  # the rims are found on a bigger sheet, so no rim is drawn along the side of the piece
        colr = np.array(base)
        colr[m & ~np.roll(np.roll(M, 2, 0), 2, 1)[8:-8, 8:-8]] = lit
        colr[m & ~np.roll(np.roll(M, -2, 0), -2, 1)[8:-8, 8:-8]] = shaded
        L.paint(m, colr)
    return paint


if __name__ == '__main__':
    root = sys.argv[1]
    kits = {}
    for i, (name, (kit, what, over, with_edges)) in enumerate(GROUNDS.items()):
        K = kits.setdefault(kit, Into(root, kit))
        p = painter_of(Image.open(f'{root}/{kit}/{name}.png'))
        if with_edges:
            edges(K, name, p, 3000 + i * 20, what, over)
        corners(K, name, p, 3010 + i * 20, what, over)
    for kit, K in kits.items():
        K.close(); print(kit, len(K.info['textures']), 'pieces')
