# Puts pieces of the kits together into six try-out scenes, the way the game would: whole pieces, pixel for pixel,
# never scaled or turned. It writes the pictures for the floors and walls and one .json per scene that says where
# each picture goes. view.js shows a scene with travellers on it.
# Usage: python3 views.py <textures folder> <output folder>
import json, os, sys
import numpy as np
from PIL import Image

root, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
KITS = ['ground', 'track', 'street', 'buildings', 'park', 'train', 'station', 'inside']
_pieces = {}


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


def plane(name, sheet, kind, y=0.0, z=None, tilt=0.0):
    """Saves a sheet and notes where it goes. kind is floor (lying down), wall (standing, facing the player) or slope."""
    sheet.img.save(f'{out}/{name}.png')
    w, h = sheet.x1 - sheet.x0, sheet.z1 - sheet.z0
    cx = (sheet.x0 + sheet.x1) / 2
    if kind == 'floor':
        return dict(img=name + '.png', w=w, h=h, kind=kind, pos=[cx, y, (sheet.z0 + sheet.z1) / 2])
    return dict(img=name + '.png', w=w, h=h, kind=kind, pos=[cx, y, z], tilt=tilt)      # y is the foot of the wall or slope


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
bed.scatter(G, 14, -10, -17, 10, -15.3); bed.scatter(FL, 12, -10, -18, 10, -15.5); bed.scatter(['bush-a', 'bush-b'], 5, -9, -17.5, 9, -16)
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
wall.strip('awning-red', -2.8, -3.3, -0.8, -3.3 + 36 / 32)
wall.stamp('ivy', -10.8, -5.6); wall.stamp('ivy', 2.9, -5.2); wall.stamp('ivy', 2.5, -3.6)
roof = Sheet(-12, 0, 12, 3); roof.tile('roof-tiles', -12, 0, 12, 3)
scenes['street'] = dict(camera=dict(kind='crowd'), people='sixty', sky='#BFD9E6', planes=[
    plane('street-near', near, 'floor'), plane('street-road', road, 'floor', -0.12), plane('street-far', far, 'floor'),
    plane('street-wall', wall, 'wall', 0, -12.5), plane('street-roof', roof, 'slope', 7.5, -12.4, 1.0)])

# ---------------------------------------------------------------- 3. a park
park = Sheet(-12, -30, 12, 10, seed=11)
park.tile('gravel-path', -12, -30, 12, 10)
park.tile('earth', 2.7, -4.2, 5.2, 1.6); park.tile('flower-bed', 2.9, -4, 5, 1.4); park.rim(2.7, -4.2, 5.2, 1.6)
park.tile('water', -3, -12.5, 3, -8.8); park.rim(-3, -12.5, 3, -8.8)
for x, z in ((-1.5, -11.2), (1.2, -10), (2.1, -11.8)):
    park.stamp('lily-pads', x, z)
park.lawns([(-12, -30, -2.8, 3.5), (2.8, -30, 12, -14), (6, -14, 12, 3.2), (3.6, -13.5, 6, -5.4), (-12, 5.6, -3.6, 10), (3.6, 5.2, 12, 10), (-3.2, -30, 2.8, -14)])
park.tile('earth', 2.7, -4.2, 5.2, 1.6); park.tile('flower-bed', 2.9, -4, 5, 1.4); park.rim(2.7, -4.2, 5.2, 1.6)
park.scatter(G, 30, -5, -10, -2.6, 3.4); park.scatter(FL, 22, -6, -10, -3.2, 3); park.scatter(G, 12, 3.5, -12, 5, -5.6); park.scatter(FL, 10, 3.8, -12, 6, -5.8)
park.scatter(['bush-a', 'bush-b'], 6, -6, -9, -3.8, 2.5); park.scatter(['bush-a', 'bush-b'], 4, 4, -12.5, 6.5, -6.5)
park.stamp('rock-a', -3.4, -2.2); park.stamp('rock-b', -3.1, 1.6); park.stamp('rock-b', 3.2, -5.6); park.stamp('log', -4, -6.2); park.stamp('stump', 4.2, -7)
park.scatter(LV, 10, -2.6, -10, 2.6, 9); park.scatter(['pebbles'], 6, -2.6, -10, 2.6, 9); park.scatter(['grass-patch-small', 'grass-patch-large'], 8, -2.9, -10, 3, 9)
park.scatter(G, 10, -4.2, 5, 4.2, 6.2); park.scatter(FL, 8, -4.5, 5.8, -3.8, 9); park.scatter(FL, 8, 3.8, 5.6, 4.6, 9)
scenes['park'] = dict(camera=dict(kind='crowd'), people='sixty', sky='#BFD9E6', planes=[plane('park-floor', park, 'floor')])

# ---------------------------------------------------------------- 4. inside: the ticket office, twice as close
room = Sheet(-4, -2.6, 4, 3.2, 64, seed=12)
room.tile('floor-tiles', -4, -2.6, 4, 3.2)
room.tile('carpet', -0.9, -1.0, 0.9, 3.2)
room.strip('carpet-edge-along', -0.9 - 6 / 64, -1.0, -0.9, 3.2); room.strip('carpet-edge-along', 0.9, -1.0, 0.9 + 6 / 64, 3.2)
room.stamp('papers', 1.5, 0.9); room.stamp('papers', -1.6, 1.8)
back = Sheet(-4, -3.5, 4, 0, 64)
back.tile('wallpaper', -4, -3.5, 4, -1.5); back.strip('wall-panelling', -4, -1.5, 4, 0); back.strip('skirting', -4, -12 / 64, 4, 0)
back.tile('wall-boards', 1.75, -3.25, 3.75, -1.5)
for z in (-2.9, -2.3, -1.75):
    back.strip('shelf-board', 1.75, z, 3.75, z + 24 / 64)
front = Sheet(-4, -1, 4, 0, 64); front.tile('counter-front', -4, -1, 4, 0)
ctop = Sheet(-4, -1.5, 4, -1.0, 64); ctop.strip('counter-top', -4, -1.5, 4, -1.0)
scenes['inside'] = dict(camera=dict(kind='inside', pitch=24, px=120, look=[1.15, -0.2]), people=[[-0.75, 1.3, 3.14], [0.1, 1.9, 3.3], [0.85, 1.25, 2.95]], sky='#2B2420', planes=[
    plane('inside-floor', room, 'floor'), plane('inside-wall', back, 'wall', 0, -2.6), plane('inside-counter', front, 'wall', 0, -1.0), plane('inside-counter-top', ctop, 'floor', 1.0)])

# ---------------------------------------------------------------- 5 and 6. a train at the platform, with the things of the station
RAIL_TOP, SIDE = -0.78, -5.25                                  # the height of the rails, and how far away the near side of the train is
WHO = [[-0.8, -2.6, 3.1], [0.4, -1.3, 2.8], [1.3, -2.9, 3.4], [-1.5, 0.3, 0.4], [1.0, 1.5, -0.6], [-0.4, 2.5, 3.0], [1.6, 3.4, 2.4], [-1.2, 4.3, 0.2],
       [0.5, 5.3, 3.14], [-0.1, 0.5, 1.5], [2.3, -1.2, -1.0], [-2.5, -2.9, 2.0], [0.2, 6.8, 3.3], [-1.0, 6.2, 2.6]]


def station_planes(tag):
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
    bed.stamp('sleeper-stack', -3.5, -14); bed.stamp('rail-stack', 3, -13.9); bed.stamp('coal-spill', 0.5, -9); bed.stamp('buffer-stop', 6.5, -10.6)
    bed.scatter(G, 14, -10, -17, 10, -15.3); bed.scatter(FL, 10, -10, -18, 10, -15.5); bed.scatter(['bush-a', 'bush-b'], 5, -9, -17.5, 9, -16)
    planes = [plane(tag + '-floor', p, 'floor'), plane(tag + '-bed', bed, 'floor', -0.9)]
    poles = Sheet(-12, -124 / 32, 12, 0)
    for x in (-7.5, 0.5, 8.5):
        poles.stamp('telegraph-pole', x, 0, 'bottom')
    planes.append(plane(tag + '-poles', poles, 'wall', -0.9, -16))
    rows = {-3.7: [('lamp-post', -3.2), ('sign-post', 3.3), ('sign-post', 3.3, -2), ('platform-sign-1', 2.85, -2.9)],
            -2.2: [('bench', -2.6), ('luggage-trolley', 2.6)],
            0.4: [('milk-churn', -2.9), ('milk-churn', -2.45), ('luggage-pile', 2.5)],
            2.9: [('post-box', -2.35), ('flower-tub', 2.3)],
            5.4: [('crate', -1.9), ('sack', -1.45), ('suitcase-brown', 1.7), ('pigeon', 0.9), ('pigeon', 1.15)]}
    for n, (z, things) in enumerate(rows.items()):
        row = Sheet(-5, -4, 5, 0)
        for t in things:
            row.stamp(t[0], t[1], t[2] if len(t) > 2 else 0, 'bottom')
        planes.append(plane(f'{tag}-things-{n}', row, 'wall', 0, z))
    return planes


def carriage(w, roof, x0, x1, side, cream, doors):
    top = -1.1 - 84 / 32
    w.strip(f'carriage-side-{side}', x0, top, x1, -1.1)
    if cream:
        w.strip('carriage-side-cream-top', x0, top, x1, top + 40 / 32)
    w.strip('underframe', x0 + 0.5, -1.1, x1 - 0.5, -1.1 + 18 / 32)
    w.strip('step-board', x0, -1.1, x1, -1.1 + 6 / 32)
    for x in (x0 + 2.4, x1 - 2.4):
        w.stamp('bogie', x, 0, 'bottom')
    xs = np.arange(x0 + 2.9, x1 - 2.0, 2.0)
    for i, x in enumerate(xs):
        w.stamp(['carriage-window', 'carriage-window', 'carriage-window-blind'][i % 3], x, top + 42 / 32, 'bottom')
    for x, cls in doors:
        w.stamp(f'carriage-door-{side}', x, -1.1 + 2 / 32, 'bottom'); w.stamp(f'class-number-{cls}', x, -1.75)
        w.stamp('carriage-window-small', x + (1.0 if x < (x0 + x1) / 2 else -1.0), top + 42 / 32, 'bottom')
    w.stamp('destination-board', (x0 + x1) / 2 + 1.0, -1.62)
    roof.strip('carriage-roof', x0, 0, x1, 44 / 32)
    for x in np.arange(x0 + 1.5, x1, 3.0):
        roof.stamp('roof-vent', x, 0.45)


w, roof = Sheet(-12, -6, 12, 0), Sheet(-12, 0, 12, 44 / 32)
carriage(w, roof, -12, -0.35, 'maroon', True, [(-1.2, 1)])
carriage(w, roof, 0.35, 12, 'green', False, [(1.2, 2)])
w.stamp('coupling', 0, -0.9); w.stamp('tail-lamp', -0.55, -1.3)
scenes['train'] = dict(camera=dict(kind='crowd'), people=WHO, sky='#BFD9E6', planes=station_planes('train') + [
    plane('train-side', w, 'wall', RAIL_TOP, SIDE), plane('train-roof', roof, 'slope', RAIL_TOP + 1.1 + 84 / 32, SIDE, 1.05)])

w, roof = Sheet(-12, -6, 12, 0), Sheet(-12, 0, 12, 28 / 32)
w.strip('engine-boiler-green', -3.6, -3.05, 1.0, -1.3)
w.strip('tender-side-green', 3.05, -2.4, 12, -0.9)
w.stamp('engine-cab-green', 1.0 + 30 / 32, -0.9, 'bottom')
w.stamp('engine-chimney', -3.0, -3.0, 'bottom'); w.stamp('engine-dome', -1.0, -3.0, 'bottom'); w.stamp('engine-whistle', 0.5, -3.0, 'bottom'); w.stamp('engine-lamp', -3.45, -3.0, 'bottom')
w.stamp('steam-a', -2.7, -4.9); w.stamp('steam-b', -2.1, -5.55)
w.stamp('buffer', -3.75, -1.1)
for x in (-1.5, 0.15, 1.8):
    w.stamp('engine-wheel', x, 0, 'bottom')
w.stamp('engine-wheel-small', -3.0, 0, 'bottom')
w.stamp('connecting-rod', 0.15, -0.6)
for x in (3.9, 5.6, 7.3, 9.0):
    w.stamp('wheel', x, 0, 'bottom')
roof.strip('engine-boiler-green', -3.6, 0, 1.0, 28 / 32)
coal = Sheet(3.1, -7.2, 12, -5.3); coal.tile('coal', 3.1, -7.2, 12, -5.3)
cabroof = Sheet(1.0, 0, 1.0 + 60 / 32, 1.2); cabroof.strip('carriage-roof', 1.0, 0, 1.0 + 60 / 32, 1.2)
scenes['engine'] = dict(camera=dict(kind='crowd'), people=WHO, sky='#BFD9E6', planes=station_planes('engine') + [
    plane('engine-side', w, 'wall', RAIL_TOP, SIDE), plane('engine-top', roof, 'slope', RAIL_TOP + 3.05, SIDE, 1.1),
    plane('engine-coal', coal, 'floor', RAIL_TOP + 2.3), plane('engine-cab-roof', cabroof, 'slope', RAIL_TOP + 0.9 + 78 / 32, SIDE, 1.2)])

json.dump(scenes, open(f'{out}/scenes.json', 'w'), indent=1)
print(list(scenes))
