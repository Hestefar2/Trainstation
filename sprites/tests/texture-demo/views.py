# Puts pieces of the kits together into five try-out scenes, the way the game would: whole pieces, pixel for pixel,
# never scaled or turned. Pieces that hang on a wall go on a sheet of their own, off the wall, and the page gives
# them a shadow (the rule in textures/README.md). It writes the pictures for the floors and walls and one .json per scene that says where
# each picture goes. view.js shows a scene with travellers on it.
# Usage: python3 views.py <textures folder> <output folder>
import json, os, sys
import numpy as np
from PIL import Image

root, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
KITS = ['ground', 'track', 'street', 'buildings', 'park', 'train', 'station', 'inside', 'snow', 'beach', 'desert', 'lost-found']
_pieces = {}
# plants that are painted from the side: they stand up on the ground, they are not laid flat on it
STANDING = ['weeds-a', 'weeds-b', 'tuft-a', 'tuft-b', 'tuft-c', 'dry-grass-a', 'dry-grass-b', 'dune-grass-a', 'dune-grass-b', 'desert-grass', 'dry-bush-a', 'dry-bush-b',
            'sage-bush', 'reeds-a', 'reeds-b', 'desert-bloom', 'agave']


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
            for name, x, y in (('top-left', a - 20, b - 20), ('top-right', c - 8, b - 20), ('bottom-left', a - 20, d - 8), ('bottom-right', c - 8, d - 8)):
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

# ---------------------------------------------------------------- 1. the platform and the tracks
p = Sheet(-12, -4.5, 12, 10)
p.tile('platform-slabs', -12, -4.5, 12, 10)
p.strip('platform-edge-top', -12, -4.5, 12, -4.5 + 20 / 32)
p.stamp('puddle', -1.3, 6.3); p.stamp('drain', 1.7, 5.4)
p.scatter(LV, 7, -4, -3, 4, 9); p.scatter(['grass-patch-small'], 4, -5, -3, 5, 9)
bed = Sheet(-12, -30, 12, -4.5, seed=6)
bed.tile('ballast', -12, -30, 12, -4.5)
bed.strip('track-across', -12, -8, 12, -5); bed.strip('track-across', -12, -12.5, 12, -9.5)
bed.strip('track-across-boards', 3, -8, 5, -5)
bed.lawns([(-12, -30, 12, -15)])
bed.strip('gravel-edge-top', -12, -15 - 14 / 32, 12, -15 + 6 / 32)
bed.scatter(['weeds-a', 'weeds-b'], 16, -10, -13.5, 10, -5.2); bed.scatter(['gravel-spill'], 6, -10, -15.8, 10, -15.2)
bed.scatter(G, 14, -10, -17, 10, -15.3); bed.scatter(FL, 12, -10, -18, 10, -15.5)
hedge = Sheet(-12, -1.25, 2, 0); hedge.strip('hedge-front', -12, -1.25, 2, 0)
top = Sheet(-12, -20.5, 2, -19); top.tile('leaves', -12, -20.5, 2, -19)
fence = Sheet(2, -44 / 32, 12, 0); fence.strip('fence-picket', 2, -44 / 32, 12, 0)
scenes['platform'] = dict(camera=dict(kind='crowd'), people='sixty', sky='#BFD9E6', planes=[
    plane('platform-floor', p, 'floor'), plane('platform-bed', bed, 'floor', -0.9),
    plane('platform-hedge', hedge, 'wall', -0.9, -19), plane('platform-hedge-top', top, 'floor', 0.35), plane('platform-fence', fence, 'wall', -0.9, -19)])

# ---------------------------------------------------------------- 2. a street
near = Sheet(-12, -3, 12, 10, seed=7)
near.tile('paving-herringbone', -12, -3, 12, 10)
near.strip('kerb-across', -12, -3, 12, -3 + 10 / 32)
near.stamp('hopscotch', -1.1, 6.6); near.stamp('manhole', 1.6, 5.7); near.stamp('drain', 1.9, -2.4)
near.scatter(LV, 6, -4, -2, 4, 9); near.scatter(['grass-patch-small'], 4, -5, -2.5, 5, 9)
road = Sheet(-12, -9.2, 12, -3, seed=8)
road.tile('road', -12, -9.2, 12, -3)
road.strip('gutter-across', -12, -3.5, 12, -3); road.strip('gutter-across', -12, -9.2, 12, -8.7)
road.strip('road-line-across', -12, -6.2, -2.4, -6.2 + 5 / 32); road.strip('road-line-across', 2.6, -6.2, 12, -6.2 + 5 / 32)
road.strip('zebra-across', -2, -7.6, 2, -4.6)
road.stamp('road-crack-a', -4.5, -6.5); road.stamp('road-crack-b', 5, -5); road.stamp('manhole', 4.2, -7.3); road.stamp('puddle', -5.5, -4.2)
far = Sheet(-12, -12.5, 12, -9.2, seed=9)
far.tile('slabs', -12, -12.5, 12, -9.2)
far.strip('kerb-across', -12, -9.2 - 10 / 32, 12, -9.2)
far.scatter(['grass-patch-small'] + LV, 8, -10, -12.3, 10, -9.8)
wall = Sheet(-12, -7.5, 12, 0, seed=10)                       # the house fronts: z runs down the wall, 0 is the ground
houses = [(-12, -5, 'brick-red', 7.5), (-5, 2, 'plaster-cream', 7.5), (2, 8, 'brick-yellow', 7.5), (8, 12, 'plaster-blue', 7.5)]
for x0, x1, tex, h in houses:
    wall.tile(tex, x0, -h, x1, -1)
    wall.tile('stone-base', x0, -1, x1, 0)
    wall.strip('cornice', x0, -h, x1, -h + 10 / 32)
    wall.strip('cornice', x0, -3.9, x1, -3.9 + 10 / 32)
    mid = (x0 + x1) / 2
    wall.stamp('door-green' if 'brick' in tex else 'door-brown', mid + 1.2, 0, 'bottom')
    wall.stamp('window-shutters' if 'plaster' in tex else 'window', mid - 1.3, -1.2, 'bottom')
    for x in (mid - 1.3, mid + 1.2):
        wall.stamp('window-shutters' if 'plaster' in tex else 'window', x, -4.3, 'bottom')
# what hangs on the walls is not laid on them: it gets its own sheets, a little in front
# the awning sits over the ground floor window of the cream house: centred on it, its foot just over the top of the window
awning = Sheet(-12, -7.5, 12, 0); awning.strip('awning-red', -3.8, -2.75 - 36 / 32, -1.8, -2.75)
ivy = Sheet(-12, -7.5, 12, 0)
# ivy hangs down from an edge, and there is one picture of it, so only a few, far apart: from the eaves where the cream and
# the yellow house meet, from the cornice at the other end of the cream house, and from the eaves of the brick house
for x, z in ((2.0, -6.5), (-4.6, -2.9), (-10.6, -6.5)):
    ivy.stamp('ivy', x, z)
roof = Sheet(-12, 0, 12, 3); roof.tile('roof-tiles', -12, 0, 12, 3)
scenes['street'] = dict(camera=dict(kind='crowd'), people='sixty', sky='#BFD9E6', planes=[
    plane('street-near', near, 'floor'), plane('street-road', road, 'floor', -0.12), plane('street-far', far, 'floor'),
    plane('street-wall', wall, 'wall', 0, -12.5),
    plane('street-wall-ivy', ivy, 'wall', 0, -12.5, off=0.15), plane('street-wall-awning', awning, 'wall', 0, -12.5, off=0.2), plane('street-roof', roof, 'slope', 7.5, -12.4, 1.0)])

# the same street, seen from close to the house fronts, so that what hangs on the walls can be looked at
scenes['houses'] = dict(camera=dict(kind='crowd', target=[-1.5, 2.4, -12.5], pitch=0.3), sky='#BFD9E6', planes=scenes['street']['planes'],
                        people=[[-3.4, -10.9, 0.4], [-1.2, -10.2, -0.5], [1.4, -11.2, 2.6], [3.2, -10.4, 0.1]])

# ---------------------------------------------------------------- 3. a park
# Every piece of the park kit is used as what it is. Flat: what is ground. Raised a few centimetres with a shadow:
# stones and bricks that lie on the ground. Standing: fences, plants painted from the side. Built: hedge, wall,
# rocks and a stump get simple shapes with the textures on their faces.
PARK = (-12, -30, 12, 10)
park = Sheet(*PARK, seed=11)
park.tile('gravel-path', *PARK)
park.tile('water', -3, -12.5, 3, -8.8)
park.lawns([(-12, -30, -2.8, 3.5), (2.8, -30, 12, -14), (6, -14, 12, 3.2), (3.6, -13.5, 6, -5.4), (-12, 5.6, -3.6, 10), (3.6, 5.2, 12, 10), (-3.2, -30, 2.8, -14)])
park.tile('dirt-path', -12, -6.4, -2.8, -5.0)                                  # a trodden path off to the left
park.tile('grass-long', -12, -15.6, -8, -9); park.tile('grass-long', 8.5, -13.6, 12, -8)      # corners nobody mows
park.tile('moss', -9, -15.6, -3.2, -14.9)                                      # the shady foot of the wall
park.tile('daisies', -8, -4.6, -3.2, -1.2); park.tile('daisies', 6.4, -4, 9, 2)
park.tile('earth', 2.7, -4.2, 5.2, 1.6); park.tile('flower-bed', 2.9, -4, 5, 1.4)
park.tile('earth', -7.2, -0.5, -4.6, 2.1); park.tile('flower-bed-tulips', -7, -0.3, -4.8, 1.9)
park.tile('earth', 6.6, -12.6, 9.8, -9.4); park.tile('cabbage-rows', 6.8, -12.4, 9.6, -9.6)
park.tile('sand', -7.6, 6.2, -4.6, 9.0)
park.strip('gravel-path-edge-top', 2.8, 5.2 - 10 / 32, 6.0, 5.2 + 8 / 32)
park.scatter(G, 30, -5, -10, -2.6, 3.4); park.scatter(FL, 22, -6, -10, -3.2, 3); park.scatter(G, 12, 3.5, -12, 5, -5.6); park.scatter(FL, 10, 3.8, -12, 6, -5.8)
park.stamp('clover', -3.6, 2.4); park.stamp('clover', 4.4, -9); park.stamp('clover', -5.6, -3.2)
park.scatter(LV, 10, -2.6, -10, 2.6, 9); park.scatter(['pebbles'], 6, -2.6, -10, 2.6, 9); park.scatter(['grass-patch-small', 'grass-patch-large'], 8, -2.9, -10, 3, 9)
park.scatter(G, 10, -4.2, 5, 4.2, 6.2); park.scatter(FL, 8, -4.5, 5.8, -3.8, 9); park.scatter(FL, 8, 3.8, 5.6, 4.6, 9)

raised = Sheet(*PARK)                                   # stones and bricks: they lie on the ground, 6 cm up, with a shadow
def edging(sh, across, along, t, x0, z0, x1, z1):
    k = t / 32
    sh.strip(across, x0 - k, z0 - k, x1 + k, z0); sh.strip(across, x0 - k, z1, x1 + k, z1 + k)
    sh.strip(along, x0 - k, z0, x0, z1); sh.strip(along, x1, z0, x1 + k, z1)
edging(raised, 'pond-rim-across', 'pond-rim-along', 12, -3, -12.5, 3, -8.8)
edging(raised, 'brick-edging-across', 'brick-edging-along', 7, 2.7, -4.2, 5.2, 1.6)
edging(raised, 'brick-edging-across', 'brick-edging-along', 7, -7.2, -0.5, -4.6, 2.1)
edging(raised, 'brick-edging-across', 'brick-edging-along', 7, 6.6, -12.6, 9.8, -9.4)
raised.stamp('stepping-stones', -4.2, -2.2); raised.stamp('stepping-stones', 7.4, 0.2)
pads = Sheet(*PARK)                                     # lily pads float just over the water
for x, z in ((-1.5, -11.2), (1.2, -10), (2.1, -11.8), (-2.2, -9.6)):
    pads.stamp('lily-pads', x, z)
trellis = Sheet(-7.5, -2, -4.5, 0); trellis.tile('trellis', -7.5, -2, -4.5, 0)     # on the stone wall, off it

for n in ['leaves', 'hedge-front', 'stone-wall', 'stone-wall-top', 'bark', 'rock', 'rock-mossy', 'log-end', 'fence-picket', 'fence-iron']:
    piece(n).save(f'{out}/{n}.png')
WALL_Z = -16
blocks = [
    dict(x=-7.4, y=0, z=WALL_Z, w=9.2, h=2, d=0.375, side='stone-wall', top='stone-wall-top', shadow='box'),      # the dry stone wall
    dict(x=7.4, y=0, z=WALL_Z - 0.5, w=9.2, h=1.25, d=1.5, side='hedge-front', top='leaves', shadow='box'),       # the hedge
]          # no trees: trees are models, and those are made by hand later
cards = [   # standing sheets that face the front: fences
    dict(img='fence-picket', x=-7.8, y=0, z=4.9, w=8, h=44 / 32),
    dict(img='fence-iron', x=7.8, y=0, z=4.6, w=8, h=46 / 32),
]
lumps = [dict(img='rock', x=3.9, z=-8.1, r=0.62), dict(img='rock-mossy', x=-3.8, z=-13.1, r=0.8), dict(img='rock-mossy', x=-3.0, z=-12.9, r=0.4),
         dict(img='rock', x=8.6, z=-3.2, r=0.5)]
stumps = [dict(x=-3.9, z=3.9, r=0.5, h=0.42)]
scenes['park'] = dict(camera=dict(kind='crowd'), people='sixty', sky='#BFD9E6', blocks=blocks, cards=cards, lumps=lumps, stumps=stumps, planes=[
    plane('park-floor', park, 'floor'), plane('park-raised', raised, 'floor', lift=0.06), plane('park-pads', pads, 'floor', lift=0.03),
    plane('park-trellis', trellis, 'wall', 0, WALL_Z + 0.1875, off=0.12)])

# ---------------------------------------------------------------- 4. inside: the ticket office, twice as close
room = Sheet(-4, -2.6, 4, 3.2, 64, seed=12)
room.tile('floor-tiles', -4, -2.6, 4, 3.2)
room.tile('carpet', -0.9, -1.0, 0.9, 3.2)
room.strip('carpet-edge-along', -0.9 - 6 / 64, -1.0, -0.9, 3.2); room.strip('carpet-edge-along', 0.9, -1.0, 0.9 + 6 / 64, 3.2)
back = Sheet(-4, -3.5, 4, 0, 64)
back.tile('wallpaper', -4, -3.5, 4, -1.5); back.strip('wall-panelling', -4, -1.5, 4, 0); back.strip('skirting', -4, -12 / 64, 4, 0)
back.tile('wall-boards', 1.75, -3.25, 3.75, -1.5)
shelves = Sheet(-4, -3.5, 4, 0, 64)
for z in (-2.9, -2.3, -1.75):
    shelves.strip('shelf-board', 1.75, z, 3.75, z + 24 / 64)
front = Sheet(-4, -1, 4, 0, 64); front.tile('counter-front', -4, -1, 4, 0)
ctop = Sheet(-4, -1.5, 4, -1.0, 64); ctop.strip('counter-top', -4, -1.5, 4, -1.0)
scenes['inside'] = dict(camera=dict(kind='inside', pitch=24, px=120, look=[1.15, -0.2]), people=[[-0.75, 1.3, 3.14], [0.1, 1.9, 3.3], [0.85, 1.25, 2.95]], sky='#2B2420', planes=[
    plane('inside-floor', room, 'floor'), plane('inside-wall', back, 'wall', 0, -2.6), plane('inside-wall-shelves', shelves, 'wall', 0, -2.6, off=0.1), plane('inside-counter', front, 'wall', 0, -1.0), plane('inside-counter-top', ctop, 'floor', 1.0)])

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

# ---------------------------------------------------------------- 5. a train at the platform, and boxes built from the box set
RAIL_TOP, SIDE = -0.78, -5.25                                  # the height of the rails, and how far away the near side of the train is
WHO = [[-0.8, -2.6, 3.1], [0.4, -1.3, 2.8], [1.3, -2.9, 3.4], [-1.5, 0.3, 0.4], [1.0, 1.5, -0.6], [-0.4, 2.5, 3.0], [1.6, 3.4, 2.4], [-1.2, 4.3, 0.2],
       [0.5, 5.3, 3.14], [-0.1, 0.5, 1.5], [0.2, 6.8, 3.3], [-1.0, 6.2, 2.6]]
p = Sheet(-12, -4.5, 12, 10, seed=21)
p.tile('platform-slabs', -12, -4.5, 12, 10)
p.tile('platform-slabs-mossy', 4, -0.5, 8, 3.5); p.tile('platform-slabs-mossy', -8, 3.5, -4, 7.5)
p.strip('platform-edge-top', -12, -4.5, 12, -4.5 + 20 / 32)
p.strip('drain-channel-across', -12, 1.0, 12, 1.0 + 8 / 32)
p.stamp('platform-number-1', 0, -2.9); p.stamp('oil-stain', -1.9, 4.6); p.stamp('puddle', 1.2, 6.1)
p.scatter(LV, 5, -3, -3, 3, 9)
bed = Sheet(-12, -30, 12, -4.5, seed=22)
bed.tile('ballast', -12, -30, 12, -4.5); bed.tile('ballast-oily', -12, -8.6, 12, -4.5)
bed.strip('track-across', -12, -8, 12, -5); bed.strip('track-across-overgrown', -12, -12.5, 12, -9.5)
bed.tile('cinder-path', -12, -15, 12, -13.2)
bed.lawns([(-12, -30, 12, -15)])
bed.stamp('coal-spill', 0.5, -9)
bed.scatter(G, 14, -10, -17, 10, -15.3); bed.scatter(FL, 10, -10, -18, 10, -15.5)


def carriage(w, roof, x0, x1, side, cream, doors):
    top = -1.1 - 84 / 32
    w.strip(f'carriage-side-{side}', x0, top, x1, -1.1)
    if cream:
        w.strip('carriage-side-cream-top', x0, top, x1, top + 40 / 32)
    w.strip('underframe', x0, -1.1, x1, -1.1 + 18 / 32)
    w.strip('step-board', x0, -1.1, x1, -1.1 + 6 / 32)
    for x in (x0 + 1.6, x0 + 3.2, x1 - 3.2, x1 - 1.6):
        w.stamp('wheel', x, 0, 'bottom')
    xs = np.arange(x0 + 2.9, x1 - 2.0, 2.0)
    for i, x in enumerate(xs):
        w.stamp(['carriage-window', 'carriage-window', 'carriage-window-blind'][i % 3], x, top + 42 / 32, 'bottom')
    for x, cls in doors:
        w.stamp(f'carriage-door-{side}', x, -1.1 + 2 / 32, 'bottom'); w.stamp(f'class-number-{cls}', x, -1.75)
        w.stamp('carriage-window-small', x + (1.0 if x < (x0 + x1) / 2 else -1.0), top + 42 / 32, 'bottom')
    w.stamp('destination-board', (x0 + x1) / 2 + 1.0, -1.62)
    roof.strip('carriage-roof', x0, 0, x1, 44 / 32)


w, roof = Sheet(-12, -6, 12, 0), Sheet(-12, 0, 12, 44 / 32)
carriage(w, roof, -12, -0.35, 'maroon', True, [(-1.2, 1)])
carriage(w, roof, 0.35, 12, 'green', False, [(1.2, 2)])
SIDES = ['crate-side-brace', 'crate-side-cross', 'crate-side-planks', 'crate-side-label']
for n in SIDES + ['crate-top', 'crate-bottom', 'crate-open', 'parcel-side', 'parcel-top', 'fruit-box-top']:
    piece(n).save(f'{out}/{n}.png')
# a box: where it stands, its size in metres, how far it is turned, the faces at its right, left, front and back, its top
boxes = [dict(x=-2.6, y=0, z=-1.6, s=1, yaw=0.0, side=[SIDES[1], SIDES[2], SIDES[0], SIDES[2]], top='crate-top'),
         dict(x=-2.5, y=1, z=-1.7, s=1, yaw=0.25, side=[SIDES[2], SIDES[0], SIDES[3], SIDES[2]], top='crate-top'),
         dict(x=2.5, y=0, z=0.8, s=1, yaw=-0.2, side=[SIDES[0], SIDES[2], SIDES[1], SIDES[2]], top='crate-open'),
         dict(x=2.45, y=0, z=3.6, s=1, yaw=0.1, side=[SIDES[2], SIDES[1], SIDES[3], SIDES[0]], top='crate-top'),
         dict(x=-2.3, y=0, z=3.2, s=0.75, yaw=0.3, side=['parcel-side'] * 4, top='parcel-top'),
         dict(x=-1.9, y=0, z=5.4, s=0.5, yaw=-0.3, side=['parcel-side'] * 4, top='parcel-top'),
         dict(x=1.9, y=0, z=5.6, s=0.75, yaw=0.15, side=[SIDES[2]] * 4, top='fruit-box-top')]
scenes['train'] = dict(camera=dict(kind='crowd'), people=WHO, sky='#BFD9E6', boxes=boxes, planes=[
    plane('train-floor', p, 'floor'), plane('train-bed', bed, 'floor', -0.9),
    plane('train-side', w, 'wall', RAIL_TOP, SIDE), plane('train-roof', roof, 'slope', RAIL_TOP + 1.1 + 84 / 32, SIDE, 1.05)])


# ================================================================ the places of the minigames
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
# ---------------------------------------------------------------- 6. snow, with the lodge
LZ = -12                                                        # the front of the lodge
sn = Sheet(*FIELD, seed=31)
# The ground is not one white floor. Each surface is where it is for a reason:
sn.tile('snow', *FIELD)                                          # plain snow where people have been about
sn.tile('snow-deep', -12, -30, 12, LZ - 2)                       # deep drifts behind the lodge, where nobody goes
sn.tile('snow-deep', -12, -10, -7.6, -1.6); sn.tile('snow-deep', -12, 1.2, -1.7, 10)      # and in the fields beside the paths
TZ0, TZ1 = -1.2, 0.8
sn.tile('earth-frozen', -12, TZ0, 12, TZ1)                       # the cart track past the lodge
sn.tile('snow-edge-bottom', sn.px(-12), sn.pz(TZ0) - 8, sn.px(12), sn.pz(TZ0) + 20, True); sn.tile('snow-edge-top', sn.px(-12), sn.pz(TZ1) - 20, sn.px(12), sn.pz(TZ1) + 8, True)
sn.tile('grass-frosty', -7.4, -8.8, -1.9, -2.6); rim_of(sn, 'snow', -7.4, -8.8, -1.9, -2.6)   # a lawn in the sun beside the path: frost, not snow
sn.tile('snow-thawing', 2.4, 3, 7.4, 7); rim_of(sn, 'snow', 2.4, 3, 7.4, 7)                   # a sunny corner where it thaws
sn.tile('setts-snowy', -8, LZ, 6, LZ + 1.8)                      # the yard in front of the lodge, swept
sn.tile('snow-edge-top', sn.px(-8) - 12, sn.pz(LZ + 1.8) - 20, sn.px(6) + 12, sn.pz(LZ + 1.8) + 8, True)
sn.tile('path-slabs-snowy', -1, LZ + 1.8, 1, 10)                 # the slab path from the cart track to the door, swept
POND = (2.4, -7.6, 8.4, -3.2)
sn.tile('snow-packed', 2, POND[3], 8.8, POND[3] + 1.1)           # trodden flat where people stand by the ice
sn.tile('snow-edge-top', sn.px(2) - 12, sn.pz(POND[3] + 1.1) - 20, sn.px(8.8) + 12, sn.pz(POND[3] + 1.1) + 8, True)
sn.tile('ice', *POND)                                            # a frozen pond
sn.strip('ski-tracks-along', -4.6, 1.4, -4.6 + 24 / 32, 10)      # someone skied across the field
sn.strip('sledge-tracks-across', 2.2, 8, 12, 8 + 40 / 32)
sn.stamp('snow-patch-large', 4.4, -5.6); sn.stamp('snow-patch-small', 7, -4.4)           # snow blown onto the ice
sn.stamp('snow-patch-small', -5.5, -0.3); sn.stamp('snow-patch-large', 5.8, -0.1)        # and left on the track
for x, z in ((-6.6, -7.6), (-4.4, -6.2), (-2.6, -8), (-6.2, -3.6), (-3, -3.8), (-5.2, -4.8), (3.2, 4), (5.6, 5.8), (6.6, 3.8)):
    sn.stamp(['dry-grass-a', 'dry-grass-b'][int(abs(x * 7)) % 2], x, z)                  # old grass on the lawn and where it thaws
sraised = Sheet(*FIELD)                                          # stones and snow banks lie on the ground, raised, with a shadow
edging(sraised, 'pond-rim-snowy-across', 'pond-rim-snowy-along', 12, *POND)
sraised.stamp('stepping-stones-snowy', 4.6, -8.95)               # from the yard down to the pond
for z0, z1 in ((LZ + 1.8, TZ0 - 0.3), (TZ1 + 0.3, 10)):          # the banks the shovel left along the path, open where the track crosses
    sraised.strip('snow-bank-along', -1 - 20 / 32, z0, -1, z1); sraised.strip('snow-bank-along', 1, z0, 1 + 20 / 32, z1)
sraised.stamp('snow-heap', -9.2, LZ + 2.3); sraised.stamp('snow-heap', 7.6, LZ + 2.4)      # heaps shovelled off the yard
lod = Sheet(-8, -4, 6, 0)                                       # the front of the lodge: logs on a stone foot
lod.tile('log-wall-snowy', -8, -4, 6, -1); lod.strip('stone-foot-snowy', -8, -1, 6, 0)
lod.stamp('lodge-door', 0, 0, 'bottom')
for x in (-3.6, 3.4):
    lod.stamp('lodge-window', x, -1.25, 'bottom')
ends = Sheet(-8, -4, 6, 0)                                      # the ends of the logs stand out at the corners
ends.strip('log-ends-along', -8, -4, -7.5, -1); ends.strip('log-ends-along', 5.5, -4, 6, -1)
ice = Sheet(-8.5, -4, 6.5, 0); ice.strip('icicles', -8.5, -4, 6.5, -4 + 26 / 32)       # they hang from the edge of the roof
lroof = Sheet(-8.5, 0, 6.5, 3); lroof.tile('roof-shingles-snowy', -8.5, 0, 6.5, 3)
keep(['firewood-stack', 'roof-snow', 'fir-snowy', 'snow', 'fence-rails-snowy', 'rock-snowy'])
scenes['snow'] = dict(camera=dict(kind='crowd', target=[0, 0.6, -4.5], pitch=0.5), people='sixty', sky='#C9D8E6', planes=[
    plane('snow-floor', sn, 'floor'), plane('snow-raised', sraised, 'floor', lift=0.08), plane('snow-lodge', lod, 'wall', 0, LZ), plane('snow-lodge-ends', ends, 'wall', 0, LZ, off=0.1),
    plane('snow-lodge-icicles', ice, 'wall', 0, LZ, off=0.2), plane('snow-lodge-roof', lroof, 'slope', 4, LZ + 0.25, 1.0)],
    blocks=[dict(x=-5.8, y=0, z=LZ + 0.45, w=2, h=1.5, d=0.6, side='firewood-stack', top='roof-snow', shadow='box'),      # firewood under the window
            dict(x=9.5, y=0, z=LZ - 1, w=5, h=2, d=2, side='fir-snowy', top='snow', shadow='box')],                        # a fir hedge beside the lodge
    cards=[dict(img='fence-rails-snowy', x=-7, y=0, z=1.1, w=10, h=40 / 32), dict(img='fence-rails-snowy', x=7, y=0, z=1.1, w=10, h=40 / 32)],
    lumps=[dict(img='rock-snowy', x=9.4, z=-5.2, r=0.7), dict(img='rock-snowy', x=8.9, z=-8.3, r=0.45), dict(img='rock-snowy', x=-9.6, z=-5, r=0.6)])

# ---------------------------------------------------------------- 7. the beach
SEA_Z = -8.5                                                    # where the sea meets the sand
be = Sheet(*FIELD, seed=32)
be.tile('beach-sand', -12, SEA_Z, 12, 10)
be.tile('beach-sand-wet', -12, SEA_Z, 12, SEA_Z + 1.6)
be.tile('beach-sand-edge-top', be.px(-12), be.pz(SEA_Z + 1.6) - 20, be.px(12), be.pz(SEA_Z + 1.6) + 8, True)
be.strip('surf-top', -12, SEA_Z - 0.6, 12, SEA_Z - 0.6 + 44 / 32)
be.tile('beach-sand-trodden', -3.5, -4, 3.5, 2); rim_of(be, 'beach-sand', -3.5, -4, 3.5, 2)         # the court, trodden by the players
be.strip('court-line-across', -3, -3.5, 3, -3.5 + 5 / 32); be.strip('court-line-across', -3, 1.5, 3, 1.5 + 5 / 32)
be.strip('court-line-along', -3, -3.5, -3 + 5 / 32, 1.5 + 5 / 32); be.strip('court-line-along', 3 - 5 / 32, -3.5, 3, 1.5 + 5 / 32)
be.tile('board-walk', -12, 6, 12, 8)                            # a board walk along the back of the beach
be.tile('beach-sand-edge-bottom', be.px(-12), be.pz(6) - 8, be.px(12), be.pz(6) + 20, True); be.tile('beach-sand-edge-top', be.px(-12), be.pz(8) - 20, be.px(12), be.pz(8) + 8, True)
be.stamp('beach-sand-patch', -6, 7.1); be.stamp('beach-sand-patch', 3.4, 6.8)
be.strip('footprints-sand', -7.6, -6.8, -7.6 + 20 / 32, -0.8)                             # from the towels to the water
for n, x in (('seaweed', -9.6), ('shells', -5.2), ('starfish', -1.4), ('seaweed', 2.6), ('shells', 6.4), ('beach-pebbles', 9.8), ('beach-pebbles', -2.8)):
    be.stamp(n, x, SEA_Z + 1.9 + 0.25 * np.sin(x))                                       # the line where the sea leaves things
be.stamp('tide-pool', 9.2, -5.4)
for x, z in ((-11, 5.4), (-9.2, 5.6), (-4.4, 5.5), (0.8, 5.6), (5.2, 5.5), (8.4, 5.6), (11.2, 5.4), (-10.4, 8.6), (-2, 8.7), (6.4, 8.6), (10.6, 8.8), (5.6, -1.6), (11.4, -1.4)):
    be.stamp(['dune-grass-a', 'dune-grass-b'][int(abs(x * 3)) % 2], x, z)                # dune grass along the board walk and by the huts
lying = Sheet(*FIELD)                                           # towels and mats lie on the sand, 3 cm up, with a shadow
for n, x, z in (('towel-red-stripes', -9.4, 1.2), ('towel-blue', -8.1, 1.3), ('towel-yellow-dots', -6.2, 1.0), ('towel-green-check', 6.2, 2.6), ('towel-sunset', 7.5, 2.7),
                ('straw-mat', 10.4, 2.4), ('picnic-blanket', -8, 4.0)):
    lying.stamp(n, x, z)
# the sea, in layers. Lowest the bed, then the middle water from 2.5 m out, then the deep water from 8 m out, each
# with its ragged edge and a few loose pools towards the beach; then the light, then the glints and the foam on top.
bed = Sheet(-12, -30, 12, SEA_Z + 1); bed.tile('sea-bed', -12, -30, 12, SEA_Z + 1)
MID, DEEPZ = SEA_Z - 4, SEA_Z - 10.5
mid = Sheet(-12, -30, 12, SEA_Z, seed=41); mid.tile('sea-mid', -12, -30, 12, MID)
mid.tile('sea-mid-edge-bottom', mid.px(-12), mid.pz(MID) - 10, mid.px(12), mid.pz(MID) + 38, True)
for n, x, z in (('sea-mid-pool-b', -8.6, MID + 1.5), ('sea-mid-pool-a', -2.2, MID + 1.7), ('sea-mid-pool-b', 3.6, MID + 1.45), ('sea-mid-pool-a', 9.4, MID + 1.6)):
    mid.stamp(n, x, z)
deep = Sheet(-12, -30, 12, SEA_Z, seed=42); deep.tile('sea-deep', -12, -30, 12, DEEPZ)
deep.tile('sea-deep-edge-bottom', deep.px(-12), deep.pz(DEEPZ) - 10, deep.px(12), deep.pz(DEEPZ) + 38, True)
for n, x, z in (('sea-deep-pool-a', -9.8, DEEPZ + 1.6), ('sea-deep-pool-b', -3.4, DEEPZ + 1.8), ('sea-deep-pool-a', 2.4, DEEPZ + 1.5), ('sea-deep-pool-b', 8.2, DEEPZ + 1.75)):
    deep.stamp(n, x, z)
foam = Sheet(-12, -30, 12, SEA_Z)
for z, x0, x1 in ((-11.5, -12, 4), (-14, -4, 12), (-17.5, -12, 0), (-21, 2, 12)):
    foam.strip('wave-foam', x0, z, x1, z + 12 / 32)
# the bottom slopes: no depth at the waterline, a metre deep 7 m out, level from there. The middle water follows it, closer to the surface
BED_Y = [[SEA_Z + 1, -0.02], [SEA_Z, -0.02], [SEA_Z - 7, -1.0], [-30, -1.0]]
bed_y = lambda z: round(float(np.interp(z, [p[0] for p in BED_Y][::-1], [p[1] for p in BED_Y][::-1])), 3)
MID_Y = [[SEA_Z, -0.02], [MID + 1.5, -0.2], [MID - 3, -0.62], [-30, -0.62]]
keep(['sea-light-net', 'sea-swell', 'sea-glints'])
# sheets that repeat and drift: the picture, the rectangle, how deep under the surface, and how fast it drifts (metres a second)
waters = [dict(img='sea-light-net', x0=-12, z0=DEEPZ - 2, x1=12, z1=SEA_Z - 0.3, y=-0.22, drift=[0.05, 0.03]),
          dict(img='sea-swell', x0=-12, z0=-30, x1=12, z1=DEEPZ - 1, y=-0.12, drift=[-0.07, 0.04]),
          dict(img='sea-glints', x0=-12, z0=-30, x1=12, z1=SEA_Z - 1, y=-0.02, drift=[0.12, 0.0])]
keep(['hut-boards-blue', 'hut-boards-red', 'board-walk', 'sand-fence', 'sea-rock'])
scenes['beach'] = dict(camera=dict(kind='crowd', target=[0, 0.2, -5.5], pitch=0.55), people='sixty', sky='#BFE0EC', waters=waters, planes=[plane('beach-sea-bed', bed, 'floor', profile=BED_Y), plane('beach-sea-mid', mid, 'floor', profile=MID_Y), plane('beach-sea-deep', deep, 'floor', -0.34),
    plane('beach-sea-foam', foam, 'floor', -0.01), plane('beach-floor', be, 'floor'), plane('beach-lying', lying, 'floor', lift=0.03)],
    blocks=[dict(x=7.2, y=0, z=-2.6, w=2, h=2.5, d=2, side='hut-boards-blue', top='board-walk', shadow='box'),            # two beach huts
            dict(x=9.8, y=0, z=-2.6, w=2, h=2.5, d=2, side='hut-boards-red', top='board-walk', shadow='box')],
    cards=[dict(img='sand-fence', x=-8, y=0, z=5.7, w=6, h=40 / 32)],
    # the rocks in the water stand on the sloping sea bed, not on the surface
    lumps=[dict(img='sea-rock', x=-9, z=-11.2, r=0.9, y=bed_y(-11.2)), dict(img='sea-rock', x=-7.6, z=-10.6, r=0.5, y=bed_y(-10.6)), dict(img='sea-rock', x=10.8, z=-7.6, r=0.6)])

# ---------------------------------------------------------------- 8, 9, 10. the desert: a village, an oasis, a halt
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
# ---- 8. the village. The ground is several surfaces, each where it makes sense:
HZ = -14                                                        # the front of the houses
de = Sheet(*FIELD, seed=33)
de.tile('desert-sand', *FIELD)                                  # loose sand where nobody walks
de.tile('scrub-ground', 3.4, -5.5, 12, 10)                      # open country to the right: stubble and stones
de.tile('dune-ripples', -12, 5.4, -3.8, 10)                     # a dune at the left
de.strip('dune-crest-across', -12, 6.6, -4, 6.6 + 30 / 32)
de.tile('hardpan', -9, HZ + 2.5, 9, -9); sides_of(de, 'desert-sand', -9, HZ + 2.5, 9, -9)        # the square in front of the houses, baked hard
de.tile('clay-tiles', -3, HZ, 3, HZ + 2.5)                      # the terrace of the middle house
de.tile('stony-ground', -9, HZ, -3, HZ + 2.5); de.tile('cobbles-river', 3, HZ, 9, HZ + 2.5)      # bare stony ground at the old house, river cobbles at the white one
de.tile('flagstones-sandstone', -1, HZ + 2.5, 1, -9)            # flags from the road to the door
de.tile('desert-road', -12, -9, 12, -5.5)
de.tile('hardpan-edge-bottom', de.px(-9), de.pz(-9) - 8, de.px(9), de.pz(-9) + 20, True)     # the hard earth laps over the road
de.tile('hardpan-edge-top', de.px(-9), de.pz(HZ + 2.5) - 20, de.px(-1), de.pz(HZ + 2.5) + 8, True); de.tile('hardpan-edge-top', de.px(1), de.pz(HZ + 2.5) - 20, de.px(9), de.pz(HZ + 2.5) + 8, True)   # and over the foot of the terrace
sides_of(de, 'hardpan', -1, HZ + 2.5, 1, -9)                    # and over both sides of the flags
de.strip('road-line-yellow-across', -12, -7.25 - 2.5 / 32, 12, -7.25 + 2.5 / 32)
for x0, x1 in ((-12, -9), (9, 12)):
    de.tile('desert-sand-edge-bottom', de.px(x0), de.pz(-9) - 8, de.px(x1), de.pz(-9) + 20, True)
for x0, x1 in ((-12, 12),):
    de.tile('desert-sand-edge-top', de.px(x0), de.pz(-5.5) - 20, de.px(x1), de.pz(-5.5) + 8, True)
de.stamp('desert-sand-patch', -5, -7.9); de.stamp('desert-sand-patch', 6.5, -6.4)
de.tile('trodden-path', -1, -5.5, 1, 10); sides_of(de, 'desert-sand', -1, -5.5, 1, 10)            # the path people take down from the road
de.strip('tyre-tracks-along', -3.6, -5.2, -3.6 + 56 / 32, 10)   # a lorry left the road here
de.tile('cracked-earth', -11, -1.5, -4.5, 4.5); own_edges(de, 'cracked-earth', -11, -1.5, -4.5, 4.5)  # a dried-out pool
de.strip('snake-track-along', -7, 7.8, -7 + 16 / 32, 10)        # a snake crossed the dune
de.strip('hoof-prints-along', 6.2, -5.0, 6.2 + 20 / 32, -1.0)   # from the road to the camp
de.stamp('desert-stones', 3.2, 3.6); de.stamp('desert-stones', -2.6, -3.4); de.stamp('desert-stones', 10.8, 5.8)
de.stamp('flowers-desert-red', -4.0, 0.6); de.stamp('flowers-desert-orange', -3.9, 3.2); de.stamp('flowers-desert-red', -10.6, -2)     # where the pool was
for n, x, z in (('sage-bush', 4.2, -3.6), ('agave', 3.6, 1.6), ('agave', 10.6, -3.2), ('desert-bloom', -4.2, 1.8), ('dry-bush-a', 11, 5),
                ('desert-grass', 5.2, 5.6), ('desert-grass', 9.6, 7.4), ('sage-bush', 6.6, 8.2), ('dry-bush-b', -10.8, -4.2), ('agave', -9.6, HZ + 3.4), ('desert-grass', 10.2, HZ + 3.2)):
    de.stamp(n, x, z)
hs = Sheet(-9, -3.5, 9, 0)                                      # three house fronts, each its own kind of wall
hs.tile('adobe-wall-worn', -9, -3.5, -3, 0); hs.tile('adobe-wall', -3, -3.5, 3, 0); hs.tile('adobe-wall-white', 3, -3.5, 9, 0)
hs.tile('adobe-bricks', -9, -3.5, -7.7, -2.3)                   # where the plaster has fallen off the old house
hs.tile('painted-tiles', -3, -0.5, 3, 0)                        # the middle house: a band of painted tiles along the foot
hs.stamp('adobe-door', 0, 0, 'bottom')
for x in (-2.1, 2.1):
    hs.stamp('adobe-window', x, -1.3, 'bottom')
hs.stamp('wall-niche', -8.3, -1.4, 'bottom'); hs.stamp('doorway-open', -6.6, 0, 'bottom'); hs.stamp('adobe-window-arched', -3.8, -1.1, 'bottom')     # the old house
hs.strip('sand-drift-wall', -9, -24 / 32, -7.4, 0)
hs.strip('wall-band-painted', 3, -1.25, 9, -1.25 + 12 / 32)     # the white house: a painted band, a blue door, shutters
hs.stamp('adobe-door-blue', 5, 0, 'bottom'); hs.stamp('adobe-window-glazed', 7.5, -0.95, 'bottom')
beams = Sheet(-9, -3.5, 9, 0); beams.strip('beam-ends', -9, -3.2, 3, -3.2 + 14 / 32)
hang = Sheet(-9, -3.5, 9, 0); hang.stamp('woven-rug-blue', -5.0, -0.5, 'bottom'); hang.stamp('chilli-strings', 6.15, -0.95, 'bottom'); hang.stamp('curtain-striped', -6.6, -10 / 32, 'bottom'); hang.stamp('lattice-arched', -3.8, -1.1 - 10 / 32, 'bottom'); hang.stamp('shutters-blue', 7.5, -0.95 - 6 / 32, 'bottom')        # a rug on the old wall, peppers by the blue door
awn = Sheet(-9, -3.6, 9, 0); awn.strip('awning-ochre', 6.5, -2.25 - 36 / 32, 8.5, -2.25)       # over the window with the shutters
on_ground = Sheet(*FIELD)                                       # cloths and a fire ring lie on the ground
for n, x, z in (('woven-blanket', 1.9, HZ + 1.3), ('reed-mat', 5.0, HZ + 1.2), ('saddle-blanket', 9.3, -0.4), ('woven-rug-green', 5.7, 0.8)):
    on_ground.stamp(n, x, z)
keep(['red-rock', 'red-rock-b', 'red-rock-top', 'adobe-wall', 'adobe-roof', 'fence-posts-rope'])
scenes['desert'] = dict(camera=DESERT_CAM, people='sixty', sky='#E9D9B8', planes=[
    plane('desert-floor', de, 'floor'), plane('desert-lying', on_ground, 'floor', lift=0.03), plane('desert-house', hs, 'wall', 0, HZ),
    plane('desert-house-beams', beams, 'wall', 0, HZ, off=0.12), plane('desert-house-hung', hang, 'wall', 0, HZ, off=0.08), plane('desert-house-awning', awn, 'wall', 0, HZ, off=0.2)],
    blocks=[dict(x=0, y=0, z=HZ - 2.06, w=18, h=3.5, d=4, side='adobe-wall', top='adobe-roof', shadow='box'),              # the houses themselves, behind their fronts
            dict(x=5, y=0, z=-19.5, w=12, h=6, d=4, side='red-rock', top='red-rock-top', shadow='box'),                   # two cliffs behind, of two kinds
            dict(x=-7.5, y=0, z=-20, w=9, h=5, d=4, side='red-rock-b', top='red-rock-top', shadow='box')],
    cards=[dict(img='fence-posts-rope', x=8.6, y=0, z=-2.0, w=6, h=36 / 32)],                                               # where the animals are tied up
    lumps=[dict(img='red-rock-top', x=10.6, z=2.2, r=0.6), dict(img='red-rock-top', x=-10.4, z=-3.2, r=0.5)])

# ---- 9. the oasis: water in layers, mud and grass round it, a channel to a field
PX0, PZ0, PX1, PZ1 = -3, -10.5, 5, -3.5                        # the pond
oa = Sheet(*FIELD, seed=34)
oa.tile('desert-sand', *FIELD)
oa.tile('red-sand', 6.6, -16, 12, -10.4); own_edges(oa, 'red-sand', 6.6, -16, 12.5, -10.4)       # red sand under the red cliff
oa.tile('scrub-ground', -12, 0.4, -4.6, 10)
oa.lawns([(PX0 - 2.6, PZ0 - 2.6, PX1 + 2.6, PZ1 + 2.6)])        # grass grows round the water
oa.tile('trodden-path', -12, -7.9, PX0 - 1.2, -6.1)             # the path from the village to the water
ends_of(oa, 'desert-sand', -12, -7.9, PX0 - 2.6, -6.1); ends_of(oa, 'grass', PX0 - 2.6, -7.9, PX0 - 1.2, -6.1)
oa.tile('mud-damp', PX0 - 1.2, PZ0 - 1.2, PX1 + 1.2, PZ1 + 1.2); rim_of(oa, 'grass', PX0 - 1.2, PZ0 - 1.2, PX1 + 1.2, PZ1 + 1.2)    # mud at the shore
hole(oa, PX0, PZ0, PX1, PZ1); rim_of(oa, 'mud-damp', PX0, PZ0, PX1, PZ1)                         # the water shows through here
oa.tile('field-furrows', -4, 1, 4, 6)                           # a field, watered from the pond
oa.strip('water-channel-along', 0.2, PZ1 + 0.5, 0.2 + 18 / 32, 1 - 18 / 32); oa.strip('water-channel-across', -4, 1 - 18 / 32, 4, 1)
oa.strip('hoof-prints-along', 6.9, -1.6, 6.9 + 20 / 32, 2.4)    # animals come to drink
oa.scatter(FL, 12, PX0 - 2.4, PZ0 - 2.4, PX1 + 2.4, PZ0 - 1.5); oa.scatter(FL, 10, PX0 - 2.4, PZ1 + 1.5, PX1 + 2.4, PZ1 + 2.4)
for n, x, z in (('reeds-a', PX0 - 0.5, -9), ('reeds-b', PX0 - 0.4, -4.9), ('reeds-b', PX1 + 0.5, -8.4), ('reeds-a', PX1 + 0.4, -4.6), ('reeds-a', -1, PZ0 - 0.4), ('reeds-b', 2.6, PZ0 - 0.5),
                ('reeds-a', 3.9, PZ1 + 0.5), ('reeds-b', -2, PZ1 + 0.6), ('desert-bloom', -5, -3.4), ('desert-bloom', 6.8, -9.6), ('agave', -8.4, 1.8), ('sage-bush', -6.4, 4.6),
                ('agave', 10.4, 4.2), ('sage-bush', 8.2, 7.4), ('dry-bush-a', -10.6, -2.6), ('desert-grass', 6.2, 5.4), ('agave', -10.8, -13)):
    oa.stamp(n, x, z)
obed = Sheet(PX0 - 1, PZ0 - 1, PX1 + 1, PZ1 + 1); obed.tile('oasis-bed', PX0 - 1, PZ0 - 1, PX1 + 1, PZ1 + 1)
OB_Y = [[PZ1 + 1, -0.02], [PZ1, -0.02], [PZ1 - 1.5, -0.6], [PZ0 + 1.5, -0.6], [PZ0, -0.02], [PZ0 - 1, -0.02]]       # shallow at both shores, 60 cm deep in the middle
omid = Sheet(PX0, PZ0, PX1, PZ1, seed=43)
IN = (PX0 + 2.9, PZ0 + 1.9, PX1 - 1.7, PZ1 - 1.9)                # the deeper water starts further out at the left, where the shallows are wide
omid.tile('oasis-mid', *IN); own_edges(omid, 'oasis-mid', *IN, size=32)
omid.stamp('oasis-mid-pool-a', PX0 + 0.9, -8.1); omid.stamp('oasis-mid-pool-b', PX0 + 1.0, -5.8)      # two loose pools in those shallows
oraised = Sheet(*FIELD)
edging(oraised, 'edging-sandstone-across', 'edging-sandstone-along', 10, -4, 1 - 18 / 32, 4, 6)
oraised.strip('rock-rubble-across', 6.6, -11.95, 12, -11.95 + 30 / 32)        # fallen from the cliff
olying = Sheet(*FIELD)
for n, x, z in (('stepping-stones-desert', 2.6, PZ1 + 1.15), ('reed-mat', -10.5, -9.2), ('woven-rug-blue', -6.2, -9.5), ('saddle-blanket', 9.6, 2.6), ('woven-rug-green', 7.4, 2.5)):
    olying.stamp(n, x, z)
hut = Sheet(6.9, -2.3, 10.3, 0); hut.stamp('doorway-open', 7.9, 0, 'bottom'); hcur = Sheet(6.9, -2.3, 10.3, 0); hcur.stamp('curtain-striped', 7.9, -10 / 32, 'bottom'); hut.stamp('adobe-window-arched', 9.4, -0.6, 'bottom'); hcur.stamp('lattice-arched', 9.4, -0.6 - 10 / 32, 'bottom')
hem = Sheet(6.7, -22 / 32, 10.5, 0); hem.strip('palm-thatch-hem', 6.7, -22 / 32, 10.5, 0)
keep(['oasis-glints', 'adobe-wall-white', 'palm-thatch', 'tent-cloth-striped', 'tent-cloth-plain', 'fence-reed'])
scenes['oasis'] = dict(camera=dict(kind='crowd', target=[0, 0.6, -3.6], pitch=0.5), sky='#E9D9B8', people=[[-1.6, -2.3, 3.0], [1.4, -2.1, 3.3], [5.6, 0.6, 2.4], [-5.2, 2.4, 0.5], [-6, -7, 1.6], [2.4, 7.4, 3.1], [-1.6, 7.8, 0.2]],
    waters=[dict(img='oasis-glints', x0=PX0, z0=PZ0, x1=PX1, z1=PZ1, y=-0.03, drift=[0.06, 0.0])],
    planes=[plane('oasis-bed', obed, 'floor', profile=OB_Y), plane('oasis-mid', omid, 'floor', -0.3), plane('oasis-floor', oa, 'floor'),
            plane('oasis-raised', oraised, 'floor', lift=0.06), plane('oasis-lying', olying, 'floor', lift=0.03),
            plane('oasis-hut', hut, 'wall', 0, 1.53), plane('oasis-hut-curtain', hcur, 'wall', 0, 1.53, off=0.1), plane('oasis-hut-hem', hem, 'wall', 2.3 - 22 / 32 + 0.06, 1.5, off=0.15)],
    blocks=[dict(x=8.6, y=0, z=0, w=3.4, h=2.3, d=3, side='adobe-wall-white', top='palm-thatch', shadow='box'),            # a hut with a palm thatch
            dict(x=-8.6, y=0, z=-11.6, w=3.4, h=2.2, d=3, side='tent-cloth-striped', top='tent-cloth-plain', shadow='box'),   # a tent, as a plain box for its cloth
            dict(x=9.6, y=0, z=-14, w=6, h=4.5, d=4, side='red-rock-b', top='red-rock-top', shadow='box')],
    cards=[dict(img='fence-reed', x=1, y=0, z=PZ0 - 3.1, w=10, h=40 / 32), dict(img='fence-posts-rope', x=-8.6, y=0, z=-5.2, w=4, h=36 / 32)],
    lumps=[dict(img='red-rock-top', x=11, z=-9.4, r=0.6), dict(img='red-rock-top', x=-11, z=3.4, r=0.5)])

# ---- 10. a halt in the desert: a track half under the sand, a halt of sandstone, a water tank, a ruin
ha = Sheet(*FIELD, seed=35)
ha.tile('desert-sand', *FIELD)
ha.tile('salt-flat', -12, -30, 12, -16.5)                       # a salt flat to the horizon
ha.tile('desert-sand-edge-top', ha.px(-12), ha.pz(-16.5) - 20, ha.px(12), ha.pz(-16.5) + 8, True)
ha.strip('track-across-sandy', -12, -9.5, 12, -6.5)
ha.tile('dry-wash', -12, -3.8, -2.6, 0.2); ends_of(ha, 'desert-sand', -12, -3.8, -2.6, 0.2)      # a dry river bed comes in from the left
ha.tile('desert-sand-edge-left', ha.px(-2.6) - 20, ha.pz(-3.8), ha.px(-2.6) + 8, ha.pz(0.2), True)
ha.tile('dune-ripples', -12, 2.4, -3.2, 10)                     # dunes at the left
ha.strip('dune-crest-across', -12, 3.4, -4.6, 3.4 + 30 / 32); ha.strip('dune-crest-across', -12, 7.2, -4.6, 7.2 + 30 / 32)
ha.strip('dune-crest-along', -4.6, 2.6, -4.6 + 30 / 32, 10)      # the dunes end in a crest that runs down the screen
ha.tile('flagstones-sandstone', -1, -4.4, 1, 3); ha.tile('flagstones-sandy', -1, 3, 1, 10); sides_of(ha, 'desert-sand', -1, -4.4, 1, 10)    # the way to the platform
ha.tile('flagstones-sandy', 3.4, -3.6, 9.6, 2.4); rim_of(ha, 'desert-sand', 3.4, -3.6, 9.6, 2.4)                                        # the floor of a ruin
ha.tile('mosaic-worn', 4.5, -2.6, 8.5, 1.4)
ha.strip('tyre-tracks-along', 1.5, -4.2, 1.5 + 56 / 32, 10)     # a lorry comes to meet the train
ha.strip('hoof-prints-along', -2.2, 0.4, -2.2 + 20 / 32, 4.4)
ha.stamp('desert-stones', 10.6, 4.8); ha.stamp('flowers-desert-orange', -3.1, -4.3)
for n, x, z in (('sage-bush', -10.4, -4.5), ('agave', 10.6, 3.6), ('sage-bush', 3, 6.6), ('desert-bloom', -3.0, 0.8),
                ('dry-bush-a', -6, 1), ('desert-grass', 6.4, 5.8), ('agave', 9.6, -10.6), ('dry-bush-b', 10.8, -11.4), ('desert-grass', -8.2, -11.4)):
    ha.stamp(n, x, z)
HB = -11.2                                                      # the front of the halt building
hb = Sheet(-4, -3.5, 4, 0)
hb.tile('sandstone-blocks', -4, -3.5, 4, 0); hb.strip('sandstone-frieze', -4, -3.5, 4, -3.0)
hb.strip('sand-drift-wall', -4, -24 / 32, -1.2, 0)
hb.stamp('adobe-door-blue', 0, 0, 'bottom')
for x in (-2.4, 2.4):
    hb.stamp('adobe-window-glazed', x, -0.9, 'bottom')
hsh = Sheet(-4, -3.5, 4, 0)
for x in (-2.4, 2.4):
    hsh.stamp('shutters-blue', x, -0.9 - 6 / 32, 'bottom')
hawn = Sheet(-4, -3.6, 4, 0); hawn.strip('awning-blue', 1.4, -2.25 - 36 / 32, 3.4, -2.25)
hroof = Sheet(-4.3, 0, 4.3, 2.25); hroof.tile('roof-barrel-tiles', -4.3, 0, 4.3, 2.25)
rw = Sheet(3.5, -1.4, 9.5, 0); rw.strip('sandstone-frieze', 3.5, -1.4, 9.5, -0.9)              # what is left of the carved band
hlying = Sheet(*FIELD); hlying.stamp('saddle-blanket', -3.6, -5.3)                               # left on the platform
keep(['sandstone-blocks', 'sandstone-blocks-worn', 'boards-sunbleached', 'tank-iron-rusty', 'flagstones-sandy', 'flagstones-sandstone', 'column-fluted', 'lattice-screen'])
scenes['halt'] = dict(camera=DESERT_CAM, sky='#E9D9B8', people=[[-2.5, -1.2, 3.0], [-0.4, -2.2, 3.2], [1.2, -1.0, 2.8], [0.2, 1.8, 0.2], [-1.6, 3.2, 0.6], [5.8, 0.2, -0.8], [7.2, -1.2, 2.2], [0.6, 5.6, 3.3]],
    planes=[plane('halt-floor', ha, 'floor'), plane('halt-wall', hb, 'wall', 0, HB), plane('halt-shutters', hsh, 'wall', 0, HB, off=0.08), plane('halt-awning', hawn, 'wall', 0, HB, off=0.2),
            plane('halt-roof', hroof, 'slope', 3.5, HB + 0.1, 1.0), plane('halt-ruin-band', rw, 'wall', 0, -3.32), plane('halt-on-platform', hlying, 'floor', 0.45, lift=0.03)],
    blocks=[dict(x=0, y=0, z=HB - 2.06, w=8, h=3.5, d=4, side='sandstone-blocks', top='adobe-roof', shadow='box'),         # the halt building behind its front
            dict(x=0, y=0, z=-5.3, w=10, h=0.45, d=1.8, side='sandstone-blocks', top='boards-sunbleached', shadow='box'),   # the platform
            dict(x=6.8, y=0, z=HB - 1.4, w=2.6, h=1.6, d=2.6, side='sandstone-blocks', top='flagstones-sandstone', shadow='box'),   # the foot of the water tank
            dict(x=6.8, y=1.6, z=HB - 1.4, w=3, h=2, d=3, side='tank-iron-rusty', top='tank-iron-rusty'),                 # and the tank, as a plain box for its iron
            dict(x=6.5, y=0, z=-3.6, w=6, h=1.4, d=0.5, side='sandstone-blocks-worn', top='flagstones-sandy', shadow='box'),          # a wall of the ruin
            dict(x=4.0, y=0, z=1.9, w=0.75, h=2.8, d=0.75, side='column-fluted', top='flagstones-sandstone', shadow='box'),         # columns, as plain boxes for their stone
            dict(x=9.0, y=0, z=1.9, w=0.75, h=2.8, d=0.75, side='column-fluted', top='flagstones-sandstone', shadow='box'),
            dict(x=9.0, y=0, z=-1.2, w=0.75, h=1.1, d=0.75, side='column-fluted', top='flagstones-sandstone', shadow='box')],
    cards=[dict(img='fence-reed', x=-8.4, y=0, z=HB + 0.6, w=6, h=40 / 32), dict(img='lattice-screen', x=3.5, y=0.45, z=-4.5, w=3, h=1)],
    lumps=[dict(img='red-rock-top', x=-10.6, z=1.2, r=0.55), dict(img='red-rock-top', x=10.8, z=-2.4, r=0.5)])

for n in STANDING:
    piece(n).save(f'{out}/{n}.png')
json.dump(scenes, open(f'{out}/scenes.json', 'w'), indent=1)
print(list(scenes))
