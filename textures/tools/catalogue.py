# Sorts every piece of every kit by its role, and writes catalogue.json: what to reach for when a new place is built.
# Usage: python3 catalogue.py <textures folder>
import json, re, sys, collections
root = sys.argv[1]
KITS = ['ground', 'track', 'street', 'buildings', 'inside', 'park', 'train', 'station', 'snow', 'beach', 'desert', 'trees', 'lobby', 'lost-found', 'rural']
SETTING = dict(ground='town', track='railway', street='town', buildings='town', inside='room', park='park', train='railway', station='railway',
               snow='snow', beach='beach', desert='desert', trees='models', lobby='models', rural='countryside', **{'lost-found': 'room'})
# the first rule that fits gives the role; order matters
RULES = [
    ('blend', r'-(edge|corner)-(top|bottom|left|right|tl|tr|bl|br)$|^border-|^sand-edge|-patch(-small|-large)?$|^snow-heap$|^gravel-spill$'),
    ('water', r'^water$|^sea-|^oasis-(water|bed|mid|glints)|^surf-|^wave-foam$|^ice$|^puddle|^tide-pool$|^lily-pads$|^water-channel|^pond-(rim|bed|mid|glints)|^water-(fall|splash)$'),
    ('standing plant', r'^wild-bush-|^wild-grass-edge$|^wheat-edge$|^verge-tall$|^poppies$|^cornflowers$|^cow-parsley$|^tuft-|^weeds-|^dune-grass|^dry-grass|^dry-bush|^desert-grass$|^sage-bush$|^reeds-|^desert-bloom$|^agave$'),
    ('fence', r'^hedgerow-front$|^fence-|^sand-fence$|^platform-fence$|^trellis$|^lattice-screen$|^balcony-rail$|^hedge-front$|^stone-wall'),
    ('background only', None),
    ('model surface', r'^wild-slope$|^rock-plane$|^thatch|^hay$|^mill-sail$|^flower-(mound|top)-|^cottage-|^carriage-|^engine-|^tender-|^wagon-|^tank-wagon$|^flat-wagon|^underframe$|^wheel$|^step-board$|^class-number|^destination-board$|^buffer-beam$|^coal$|^tarpaulin$|^iron-|^brass$|^crate-|^parcel-|^fruit-box|^leather-|^sacking$|^enamel-red$|^tin$|^barrel-|^wicker$|^wire-mesh$|^bench-slats$|^clock-face$|^cactus-skin$|^fir-snowy$|^bark|^leaves(-dark|-blossom|-autumn)?$|-skirt$|^stone-carved$|^log-end$|^rock(-mossy|-snowy)?$|^sea-rock$|^red-rock|^firewood-stack$|^column-fluted$|^tank-iron|^rack-|^cage-mesh$|^bay-plate|^canopy-|^buffer-stripes$|^sleeper-wood$|^rail-steel$'),
    ('track and road', r'^lane-|^track-|^tram-track|^ballast|^road|^desert-road$|^cycle-track$|^kerb|^gutter|^zebra|^stop-line|^crossing-studs|^tyre-|^wagon-ruts|^cinder-path$|^platform-'),
    ('mark on the ground', r'footprints|tracks-|-tracks|^hoof-|^snake-track|^hopscotch$|^chalk-|^oil-stain$|^coal-spill$|^court-line|^floor-scuffs|^trolley-marks|^manhole|^drain|^coal-hole$|^tree-grate$|^road-crack|^road-patch$|^road-arrow$'),
    ('lies on the ground', r'^stones-wild$|^towel-|^straw-mat$|^picnic-blanket$|^woven-|^reed-mat$|^saddle-blanket$|^rug|^door-mat$|^carpet|^shells$|^starfish$|^seaweed$|^beach-pebbles$|^pebbles$|^loose-|^leaves-[abc]$|^flowers-|^daisies$|^desert-stones$|^stepping-stones|^rock-rubble'),
    ('roof', r'^roof-|-roof$|^palm-thatch|^eaves-gutter$|^clay-tiles-roof'),
    ('hangs off a wall', r'^roses-climbing$|^canopy-valance$|^ivy$|^drainpipe$|^awning-|^sign-board$|^shutters-|^icicles$|^beam-ends$|^log-ends|^curtain-|^lattice-arched$|^bunting$|^card-hanging$'),
    ('window or door', r'window|door|^doorway-|^shutter-slats$|^grille-brass$|^ticket-window$|^wall-niche$|^cellar'),
    ('on a wall, flat', r'^poster-|^sign-face|^timetable|^notice|^picture$|^mirror$|^chalkboard$|^luggage-labels$|^tags-board$|^paint-flaked$|^plaster-fallen$|^wall-band|^painted-tiles$|^sand-drift-wall$|^sandstone-frieze$|^cornice$|^dado-rail$|^skirting$|^quoins$|^wall-tiles-border$|^pigeonholes$|^drawers$|^bookshelf$|^curtain$|^newspaper-rack$'),
    ('wall', r'^wall-|^barn-boards|^brick-|^plaster-|^boards-|^timber-frame$|^stone-base$|^stone-foot|^fieldstone$|^log-wall|^lodge-boards$|^hut-boards|^adobe-(wall|bricks)|^sandstone-blocks|^wallpaper|^wall-|^matchboard|^tent-cloth|^counter-front$|^stairs$'),
    ('floor, built', r'^setts|^slabs$|^paving-|^flagstones|^cobbles|^mosaic|^clay-tiles$|^floor-|^lodge-floor$|^board-walk$|^path-slabs|^counter-|^shelf-board$|^edging-|^brick-edging'),
    ('ground, natural', r'.'),
]
cat, count = {}, collections.Counter()
for k in KITS:
    info = json.load(open(f'{root}/{k}/{k}.json'))
    for name, t in info['textures'].items():
        role = 'background only' if t.get('background_only') else next(r for r, pat in RULES if pat and re.search(pat, name))
        cat[name] = dict(kit=k, setting=SETTING[k], role=role, pixels_per_metre=info['texture_pixels_per_metre'], w=t['w'], h=t['h'], repeat=t['repeat'], use=t['use'])
        count[(k, role)] += 1
roles = [r for r, _ in RULES]
json.dump({'roles': roles, 'kits': KITS, 'pieces': cat}, open(f'{root}/catalogue.json', 'w'), indent=1)
print('| Kit | ' + ' | '.join(roles) + ' | All |'); 
for k in KITS:
    print(f'| {k} | ' + ' | '.join(str(count[(k, r)] or '') for r in roles) + f' | {sum(count[(k, r)] for r in roles)} |')
print('| all | ' + ' | '.join(str(sum(count[(k, r)] for k in KITS)) for r in roles) + f' | {len(cat)} |')
if len(sys.argv) > 2:
    for n, c in cat.items():
        if c['role'] == sys.argv[2]: print(c['kit'], n)
