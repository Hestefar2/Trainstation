# Puts pieces of the kits together into five try-out scenes, the way the game would: whole pieces, pixel for pixel,
# never scaled or turned. Pieces that hang on a wall go on a sheet of their own, off the wall, and the page gives
# them a shadow (the rule in textures/README.md). It writes the pictures for the floors and walls and one .json per scene that says where
# each picture goes. view.js shows a scene with travellers on it.
# Usage: python3 views.py <textures folder> <output folder>
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'textures', 'tools'))
from blend import lay_patch
import numpy as np
from PIL import Image

root, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
KITS = ['ground', 'track', 'street', 'buildings', 'park', 'train', 'station', 'inside', 'snow', 'beach', 'desert', 'lost-found', 'rural', 'lobby']
_pieces = {}
# plants that are painted from the side: they stand up on the ground, they are not laid flat on it
STANDING = ['weeds-a', 'weeds-b', 'tuft-a', 'tuft-b', 'tuft-c', 'dry-grass-a', 'dry-grass-b', 'dune-grass-a', 'dune-grass-b', 'desert-grass', 'dry-bush-a', 'dry-bush-b',
            'sage-bush', 'reeds-a', 'reeds-b', 'desert-bloom', 'agave', 'poppies', 'cornflowers', 'cow-parsley']


def piece(name):
    if name not in _pieces:
        for k in KITS:
            if os.path.exists(f'{root}/{k}/{name}.png'):
                _pieces[name] = Image.open(f'{root}/{k}/{name}.png').convert('RGBA')
                break
    return _pieces[name]


class Sheet:
    """A flat picture in metres: x to the right, z down the picture (towards the player, or down a wall)."""

    def __init__(self, x0, z0, x1, z1, ppm=32, seed=5):
        self.P, self.x0, self.z0, self.x1, self.z1 = ppm, x0, z0, x1, z1
        self.img = Image.new('RGBA', (int(round((x1 - x0) * ppm)), int(round((z1 - z0) * ppm))))
        self.rng = np.random.RandomState(seed)
        self.stand = []                    # the standing pieces on this floor: name, x, z

    def px(self, x): return int(round((x - self.x0) * self.P))
    def pz(self, z): return int(round((z - self.z0) * self.P))

    def tile(self, name, x0, z0, x1, z1, pixels=False):
        """Fills a rectangle. Big pieces repeat from the corner of the world; a strip starts at the side of the rectangle."""
        t = piece(name)
        a, b, c, d = (x0, z0, x1, z1) if pixels else (self.px(x0), self.pz(z0), self.px(x1), self.pz(z1))
        if c <= a or d <= b:
            return
        patch = Image.new('RGBA', (c - a, d - b))
        for ty in range(b - b % t.height if t.height >= 64 else b, d, t.height):
            for tx in range(a - a % t.width if t.width >= 64 else a, c, t.width):
                patch.paste(t, (tx - a, ty - b))
        self.img.paste(patch, (a, b), patch)

    def strip(self, name, x0, z0, x1, z1):
        """A strip piece, started exactly at the top left of the rectangle."""
        t = piece(name)
        a, b, c, d = self.px(x0), self.pz(z0), self.px(x1), self.pz(z1)
        patch = Image.new('RGBA', (c - a, d - b))
        for ty in range(0, d - b, t.height):
            for tx in range(0, c - a, t.width):
                patch.paste(t, (tx, ty))
        self.img.paste(patch, (a, b), patch)

    def stamp(self, name, x, z, anchor='middle'):
        if name in STANDING:
            self.stand.append([name, round(float(x), 3), round(float(z), 3)]); return
        t = piece(name)
        y = self.pz(z) - (t.height if anchor == 'bottom' else t.height // 2)
        self.img.paste(t, (self.px(x) - t.width // 2, y), t)

    def scatter(self, names, n, x0, z0, x1, z1):
        for i in range(n):
            self.stamp(names[self.rng.randint(len(names))], self.rng.uniform(x0, x1), self.rng.uniform(z0, z1))

    def lawns(self, rects):
        for r in rects:
            self.tile('grass', *r)
        for x0, z0, x1, z1 in rects:
            a, b, c, d = self.px(x0), self.pz(z0), self.px(x1), self.pz(z1)
            self.tile('grass-edge-top', a, b - 20, c, b + 8, True)
            self.tile('grass-edge-bottom', a, d - 8, c, d + 20, True)
            self.tile('grass-edge-left', a - 20, b, a + 8, d, True)
            self.tile('grass-edge-right', c - 8, b, c + 20, d, True)
            for name, x, y in (('tl', a - 20, b - 20), ('tr', c - 8, b - 20), ('bl', a - 20, d - 8), ('br', c - 8, d - 8)):
                t = piece('grass-corner-' + name)
                self.img.paste(t, (x, y), t)
        for x0, z0, x1, z1 in rects:
            self.tile('grass', self.px(x0) + 8, self.pz(z0) + 8, self.px(x1) - 8, self.pz(z1) - 8, True)

    def rim(self, x0, z0, x1, z1):
        """Kerb stones round a rectangle."""
        k = 10 / self.P
        self.strip('kerb-across', x0, z0 - k, x1, z0); self.strip('kerb-across', x0, z1, x1, z1 + k)
        self.strip('kerb-along', x0 - k, z0, x0, z1); self.strip('kerb-along', x1, z0, x1 + k, z1)
        for x in (x0 - k / 2, x1 + k / 2):
            for z in (z0 - k / 2, z1 + k / 2):
                self.stamp('kerb-corner', x, z)


scenes = {}


def plane(name, sheet, kind, y=0.0, z=None, tilt=0.0, off=0.0, lift=0.0, profile=None):
    """Saves a sheet and notes where it goes. kind is floor (lying down), wall (standing, facing the player) or slope."""
    sheet.img.save(f'{out}/{name}.png')
    w, h = sheet.x1 - sheet.x0, sheet.z1 - sheet.z0
    cx = (sheet.x0 + sheet.x1) / 2
    if kind == 'floor':
        return dict(img=name + '.png', w=w, h=h, kind=kind, pos=[cx, y, (sheet.z0 + sheet.z1) / 2], stand=sheet.stand, lift=lift, profile=profile)   # profile: a floor that slopes, as [z, height] points   # lift: metres over the ground
    return dict(img=name + '.png', w=w, h=h, kind=kind, pos=[cx, y, z], tilt=tilt, off=off)  # off: metres in front of the wall      # y is the foot of the wall or slope


G = ['tuft-a', 'tuft-b', 'tuft-c']
FL = ['flowers-white', 'flowers-yellow', 'flowers-blue']
LV = ['leaves-a', 'leaves-b', 'leaves-c']

# The platform, the street, the house fronts, the park, the ticket office, the train, the snow place, the beach, the desert village,
# the oasis and the halt are no longer laid here by hand: each is a recipe in textures/recipes, read at the end of this file.
# Only the Lost & Found is still laid by hand, because its racks are cut from pieces in a way no recipe step does.

# ---------------------------------------------------------------- 4b. inside: the Lost & Found, where every round starts
def boards(sh, x0, z0, x1, z1):
    """The plain back boards of a rack, from its top to the floor: the backs of the bays are laid over them."""
    t = piece('rack-inside').crop((0, 44, 64, 64))
    a, b, c, d = sh.px(x0), sh.pz(z0), sh.px(x1), sh.pz(z1)
    for ty in range(b, d, t.height):
        for tx in range(a, c, 64):
            sh.img.paste(t.crop((0, 0, min(64, c - tx), min(t.height, d - ty))), (tx, ty))


def part(sh, name, c0, c1, x, foot):
    """Columns c0 to c1 of a piece, with its left side at x and its foot at the height `foot` of a wall sheet."""
    t = piece(name); t = t.crop((c0, 0, c1, t.height))
    sh.img.paste(t, (sh.px(x), sh.pz(-foot) - t.height), t)


LW = (-4.2, -4.5, 4.4, 0)                                       # the back wall, 4.5 m tall: every sheet on it has this size
Q = 1 / 64
lfl = Sheet(-4.2, -3.0, 4.4, 3.2, 64, seed=14)
lfl.tile('floor-boards-across', -4.2, -3.0, 4.4, 3.2)
lfl.strip('trolley-marks-along', -0.45, -2.75, -0.45 + 40 * Q, 3.2)      # the trolley goes to the racks
lfl.strip('floor-scuffs-along', 1.0, -1.0, 1.0 + 48 * Q, 3.2)         # and the people go to the counter
lrug = Sheet(-4.2, -3.0, 4.4, 3.2, 64); lrug.stamp('rug-threadbare', 2.55, -0.45)
lw = Sheet(*LW, 64)
lw.tile('brick-painted-cream', -4.2, -4.5, 4.4, -1.25); lw.strip('wall-dado-green', -4.2, -1.25, 4.4, 0); lw.strip('skirting', -4.2, -12 * Q, 4.4, 0)
lw.stamp('window-high-barred', -3.2, -2.75, 'bottom'); lw.stamp('paint-flaked', -2.0 + 6 * Q, -2.625, 'bottom')       # daylight at the left, and the damp has lifted the paint beside it
SH = 20 * Q                                                     # a shelf of the wooden rack is 20 pixels tall
S1, S2, S3 = 0.1, 0.1 + SH + 1.0, 0.1 + 2 * SH + 1.75           # the feet of its three shelves: a bay of a metre, then one of 75 cm, then the top one
BA, BB = -0.625, 0.5                                            # the left sides of its two bays, each a metre wide
boards(lw, BA - 8 * Q, -3.5, BB + 1 + 8 * Q, 0)
for bx in (BA, BB):
    lw.strip('rack-inside', bx, -(S2), bx + 1, -(S1 + SH)); lw.strip('rack-inside', bx, -(S3), bx + 1, -(S2 + SH)); lw.strip('rack-inside', bx, -3.5, bx + 1, -(S3 + SH))
CX0, CY0 = 2.0, 1.25                                            # the cupboard for things of value: a metre wide and tall
boards(lw, CX0 - 8 * Q, -(CY0 + 1) - 12 * Q, CX0 + 1 + 8 * Q, -CY0 + 24 * Q); lw.strip('rack-inside', CX0, -(CY0 + 1), CX0 + 1, -CY0)
lw.stamp('sign-face-lost-found', 2.5, -2.7, 'bottom'); lw.stamp('tags-board', 3.75, -1.45, 'bottom'); lw.stamp('notice-printed', 3.75, -2.25, 'bottom')
lr = Sheet(*LW, 64)                                             # the racks, and the lost things standing on their shelves: one sheet, so that a thing stays on its shelf from every side
for y in (S1, S2, S3):
    lr.strip('rack-shelf-labelled', BA - 8 * Q, -(y + SH), BB + 1 + 8 * Q, -y)
ON = SH - 3 * Q                                                 # a thing stands three pixels in from the edge of its shelf
part(lr, 'lost-umbrellas', 0, 64, BA, S1 + ON); part(lr, 'lost-sports', 0, 64, BB, S1 + ON)                 # the long things in the tall bays
part(lr, 'lost-hats', 0, 46, BA + 9 * Q, S3 + ON); part(lr, 'lost-hats', 46, 110, BB, S3 + ON)              # hats at the top; the two bays between are empty: that is where the bags go
for x in (BA - 8 * Q, BB - 8 * Q, BB + 1):
    lr.strip('rack-post', x, -3.5, x + 8 * Q, 0)
lr.stamp('bay-plate-a', BA + 0.5, -(S3 + 8 * Q) + 18 * Q, 'bottom'); lr.stamp('bay-plate-b', BB + 0.5, -(S3 + 8 * Q) + 18 * Q, 'bottom')
IX0, IX1 = -2.4, -0.9                                           # the iron rack
IS = (0.30, 1.02, 1.74, 2.30)                                   # the feet of its shelves
IT = 12 * Q
IN = IT - 2 * Q
for y in IS:
    lr.strip('rack-iron-shelf', IX0, -(y + IT), IX1, -y)
part(lr, 'lost-parcels', 0, 54, IX0 + 8 * Q, IS[0] + IN); part(lr, 'lost-parcels', 90, 108, IX0 + 68 * Q, IS[0] + IN)
part(lr, 'lost-toys', 0, 78, IX0 + 10 * Q, IS[1] + IN); part(lr, 'lost-small-things', 0, 80, IX0 + 9 * Q, IS[2] + IN); part(lr, 'lost-shoes', 0, 84, IX0 + 7 * Q, IS[3] + IN)
for x in (IX0, IX1 - 6 * Q):
    lr.strip('rack-iron-post', x, -2.95, x + 6 * Q, 0)
lr.stamp('bay-plate-c', (IX0 + IX1) / 2, -(IS[3] + 8 * Q) + 18 * Q, 'bottom')
lr.strip('shelf-board', CX0 - 8 * Q, -CY0, CX0 + 1 + 8 * Q, -CY0 + 24 * Q); lr.strip('shelf-board', CX0 - 8 * Q, -(CY0 + 1) - 24 * Q, CX0 + 1 + 8 * Q, -(CY0 + 1))     # the sill and the head of the cupboard
for x in (CX0 - 8 * Q, CX0 + 1):
    lr.strip('rack-post', x, -(CY0 + 1), x + 8 * Q, -CY0)
lt = Sheet(*LW, 64)                                             # what is nearer the wall: the coats on their rail under the window, and the camera and the watch locked in the cupboard
part(lt, 'lost-coats', 0, 98, -4.1, 2.45 - 90 * Q); part(lt, 'lost-small-things', 82, 128, CX0 + 9 * Q, CY0 - 4 * Q)
lc = Sheet(*LW, 64)                                             # its wire, and the shutter that is half pulled down
lc.tile('cage-mesh', CX0, -(CY0 + 0.5), CX0 + 1, -CY0); lc.strip('shutter-slats', CX0, -(CY0 + 1), CX0 + 1, -(CY0 + 0.5))
lcard = Sheet(*LW, 64); lcard.stamp('card-hanging', CX0 + 0.5, -(CY0 + 0.42), 'bottom')
CZ, CXA = -1.0, 0.9                                             # the counter: its front, and where it begins
lcf = Sheet(CXA, -1, 4.4, 0, 64); lcf.tile('matchboard-green', CXA, -1, 4.4, 0)
lct = Sheet(CXA, CZ - 0.5, 4.4, CZ, 64); lct.strip('counter-top', CXA, CZ - 0.5, 4.4, CZ)
lct.stamp('counter-flap', CXA + 28 * Q, CZ - 0.5 + 13 * Q)       # the flap lets the attendant through
lg = Sheet(2.6, -56 * Q, 3.6, 0, 64); lg.strip('grille-brass', 2.6, -56 * Q, 3.6, 0)                                 # where the three dollars are paid
scenes['lostfound'] = dict(camera=dict(kind='inside', pitch=24, px=120, look=[1.25, -0.6]), people=[[-0.75, 1.3, 3.14], [0.1, 1.9, 3.3], [0.85, 1.25, 2.95]], sky='#2B2420', planes=[
    plane('lf-floor', lfl, 'floor'), plane('lf-rug', lrug, 'floor', lift=0.02), plane('lf-wall', lw, 'wall', 0, -3.0), plane('lf-things', lt, 'wall', 0, -3.0, off=0.12),
    plane('lf-racks', lr, 'wall', 0, -3.0, off=0.3), plane('lf-cage', lc, 'wall', 0, -3.0, off=0.2), plane('lf-card', lcard, 'wall', 0, -3.0, off=0.27),
    plane('lf-counter', lcf, 'wall', 0, CZ), plane('lf-counter-top', lct, 'floor', 1.0), plane('lf-grille', lg, 'wall', 1.0, CZ - 0.25)])

# ================================================================ helpers that the recipes use
def keep(names):
    for n in names:
        piece(n).save(f'{out}/{n}.png')


def rim_of(sh, ground, x0, z0, x1, z1):
    """A rectangle of another ground lies in `ground` (snow, sand): the ground's ragged edges are laid over its four sides."""
    a, b, c, d = sh.px(x0), sh.pz(z0), sh.px(x1), sh.pz(z1)
    sh.tile(f'{ground}-edge-bottom', a - 12, b - 8, c + 12, b + 20, True)
    sh.tile(f'{ground}-edge-top', a - 12, d - 20, c + 12, d + 8, True)
    sh.tile(f'{ground}-edge-right', a - 8, b - 12, a + 20, d + 12, True)
    sh.tile(f'{ground}-edge-left', c - 20, b - 12, c + 8, d + 12, True)


FIELD = (-12, -30, 12, 10)
def own_edges(sh, name, x0, z0, x1, z1, size=28, lap=8):
    """A rectangle of `name` lies in another ground: its own ragged edges are laid round it, over the other ground."""
    a, b, c, d = sh.px(x0), sh.pz(z0), sh.px(x1), sh.pz(z1)
    o = size - lap
    sh.tile(f'{name}-edge-top', a + lap, b - o, c - lap, b + lap, True); sh.tile(f'{name}-edge-bottom', a + lap, d - lap, c - lap, d + o, True)
    sh.tile(f'{name}-edge-left', a - o, b + lap, a + lap, d - lap, True); sh.tile(f'{name}-edge-right', c - lap, b + lap, c + o, d - lap, True)
    for which, x, y in (('tl', a - o, b - o), ('tr', c - lap, b - o), ('bl', a - o, d - lap), ('br', c - lap, d - lap)):      # and its four round corners
        im = piece(f'{name}-corner-{which}'); sh.img.paste(im, (x, y), im)


def sides_of(sh, ground, x0, z0, x1, z1):
    """A path that runs up and down through `ground`: the ground's ragged edges are laid over its two long sides."""
    a, c = sh.px(x0), sh.px(x1)
    sh.tile(f'{ground}-edge-right', a - 8, sh.pz(z0), a + 20, sh.pz(z1), True); sh.tile(f'{ground}-edge-left', c - 20, sh.pz(z0), c + 8, sh.pz(z1), True)


def ends_of(sh, ground, x0, z0, x1, z1):
    """A band that runs left to right through `ground`: the ground's ragged edges are laid over its two long sides."""
    b, d = sh.pz(z0), sh.pz(z1)
    sh.tile(f'{ground}-edge-bottom', sh.px(x0), b - 8, sh.px(x1), b + 20, True); sh.tile(f'{ground}-edge-top', sh.px(x0), d - 20, sh.px(x1), d + 8, True)


def hole(sh, x0, z0, x1, z1):
    sh.img.paste((0, 0, 0, 0), (sh.px(x0), sh.pz(z0), sh.px(x1), sh.pz(z1)))


DESERT_CAM = dict(kind='crowd', target=[0, 0.6, -5], pitch=0.5)

# ================================================================ places from recipes
# A recipe is a short list that says what a place is made of (textures/recipes/README.md). Every .json in
# <textures folder>/recipes becomes a scene, built with the same sheets and helpers as the places above.
SIDES = ('top', 'bottom', 'left', 'right')


def lap(sh, ground, x0, z0, x1, z1, sides=None):
    """The neighbour `ground` laps over the sides of a rectangle with its ragged edges. All four sides, or the ones named."""
    if sides is None:
        return rim_of(sh, ground, x0, z0, x1, z1)
    a, b, c, d = sh.px(x0), sh.pz(z0), sh.px(x1), sh.pz(z1)
    for side in sides:
        if side == 'top': sh.tile(f'{ground}-edge-bottom', a, b - 8, c, b + 20, True)
        if side == 'bottom': sh.tile(f'{ground}-edge-top', a, d - 20, c, d + 8, True)
        if side == 'left': sh.tile(f'{ground}-edge-right', a - 8, b, a + 20, d, True)
        if side == 'right': sh.tile(f'{ground}-edge-left', c - 20, b, c + 8, d, True)


def do_step(sh, st, field):
    """One line of a recipe, laid on a sheet."""
    rect = st.get('rect', field)
    if 'fill' in st:
        if 'px' in st:                                  # a rectangle given in pixels of the sheet, for an edge that must sit to the pixel
            sh.tile(st['fill'], *st['px'], True)
            return
        sh.tile(st['fill'], *rect)
        if st.get('edges') == 'own':                    # a soft ground ends in its own ragged edges and round corners
            own_edges(sh, st['fill'], *rect)
        if 'lapped_by' in st:                           # or its neighbour laps over it
            lap(sh, st['lapped_by'], *rect, sides=st.get('sides'))
    elif 'lap' in st:                                   # a ground laps over a rectangle that was laid in several fills
        lap(sh, st['lap'], *rect, sides=st.get('sides'))
    elif 'patch' in st:                                 # a sheet of a ground or of water with a torn rim and no seam (textures/tools/blend.py)
        lay_patch(sh.img, piece, st['patch'], sh.px(rect[0]), sh.pz(rect[1]), sh.px(rect[2]), sh.pz(rect[3]), planted=st.get('planted', False), out=st.get('size', 28) - 8)
    elif 'edges_of' in st:                              # the ragged edges and round corners of a ground, round a rectangle of it
        own_edges(sh, st['edges_of'], *rect, size=st.get('size', 28), lap=st.get('overlap', 8))
    elif 'strip' in st:
        sh.strip(st['strip'], *rect)
    elif 'stamp' in st:
        for x, z in ([st['at']] if isinstance(st['at'][0], (int, float)) else st['at']):
            sh.stamp(st['stamp'], x, z, st.get('anchor', 'middle'))
    elif 'scatter' in st:
        sh.scatter(st['scatter'], st['n'], *rect)
    elif 'lawns' in st:
        sh.lawns(st['lawns'])
    elif 'kerb_rim' in st:
        sh.rim(*st['kerb_rim'])
    elif 'hole' in st:
        hole(sh, *st['hole'])
    else:
        raise SystemExit(f'a recipe step that says nothing to do: {st}')


def from_recipe(r):
    name = r['name']
    if 'sheets_of' in r:                                # the same place as another recipe, seen from another spot
        planes = scenes[r['sheets_of']]['planes']
    else:
        planes = []
        for i, s in enumerate(r['sheets']):
            kind = s.get('kind', 'floor')
            rect = s.get('rect', r['field'])
            sh = Sheet(*rect, ppm=s.get('ppm', 32), seed=s.get('seed', 5))
            for st in s['steps']:
                do_step(sh, st, rect)
            file = s.get('file') or f"{name}-{s['name']}"
            if kind == 'floor':
                planes.append(plane(file, sh, 'floor', s.get('y', 0.0), lift=s.get('lift', 0.0), profile=s.get('profile')))
            else:
                planes.append(plane(file, sh, kind, s.get('y', 0), s['z'], s.get('tilt', 0.0), s.get('off', 0.0)))
    scene = dict(camera=r.get('camera', dict(kind='crowd')), sky=r.get('sky', '#BFD9E6'), planes=planes)
    if 'people' in r:
        scene['people'] = r['people']
    used = list(r.get('keep', []))
    for key, v in r.items():                            # boxes, cards, rocks, moving water and the like go to the page as they are
        if key in ('name', 'title', 'what', 'kits', 'field', 'sky', 'camera', 'people', 'sheets', 'sheets_of', 'keep'):
            continue
        scene[key] = [{k: w for k, w in o.items() if k != 'why'} if isinstance(o, dict) else o for o in v] if isinstance(v, list) else v
        if isinstance(v, list):
            used += [o[k] for o in v if isinstance(o, dict) for k in ('side', 'top', 'img') if isinstance(o.get(k), str)]
    keep(sorted(set(used)))                             # the pictures the page puts on boxes, cards and lumps
    return scene


RECIPES = os.environ.get('RECIPES', f'{root}/recipes')
if os.path.isdir(RECIPES):
    todo = [json.load(open(f'{RECIPES}/{f}')) for f in sorted(os.listdir(RECIPES)) if f.endswith('.json')]
    for r in sorted(todo, key=lambda r: 'sheets_of' in r):
        scenes[r['name']] = from_recipe(r)

for n in STANDING:
    piece(n).save(f'{out}/{n}.png')
json.dump(scenes, open(f'{out}/scenes.json', 'w'), indent=1)
print(list(scenes))
