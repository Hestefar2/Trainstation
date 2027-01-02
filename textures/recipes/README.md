# Recipes: a place as a short list

A recipe is one `.json` file that says what a place is made of. `sprites/tests/texture-demo/views.py` reads every
recipe in this folder and builds the place from it, with the same pieces and rules as the places laid by hand.
The lobby chat can read the same file to lay the place in the game.

Made on 2 January 2027 (suggestion 3 of the texture catalogue). `halt.json` is the first: the desert halt, which
was laid by hand before. Built from the recipe it comes out the same, pixel for pixel. The other eleven places
on the textures page are still laid by hand in `views.py`.

## What a recipe holds

| Key | What it is |
|---|---|
| `name` | short name; the pictures are called `<name>-<sheet>.png` |
| `title`, `what`, `kits` | for people: what the place is and which kits it uses |
| `field` | the ground, in metres: `[x0, z0, x1, z1]`. x runs right, z runs towards the player |
| `sky`, `camera`, `people` | the sky colour, where the camera looks, and who stands where (`"sixty"` for a crowd) |
| `sheets` | the flat pictures of the place, in order: the ground first, then walls, roofs and what hangs or lies on top |
| `blocks`, `cards`, `lumps` | plain boxes, standing cards and rocks with a texture on them |

A sheet has a `name`, a `kind` (`floor` if left out, `wall`, or `slope` for a roof), a `rect` (the whole field if
left out) and its `steps`. A wall also has `z` (where it stands), and may have `y` (its foot), `off` (metres in
front of the wall, for what hangs: 0.08 to 0.20) and `tilt`. A floor may have `y` and `lift`.

## The steps

Steps are laid in order, so a later one lies over an earlier one. Any step may carry a `why`. The rulebook asks
that every piece is placed for a reason, and this is where the reason is written down.

| Step | What it does |
|---|---|
| `{"fill": "desert-sand"}` | fills the sheet, or a `rect`, with a ground, floor or wall |
| `... "edges": "own"` | a soft ground ends in its own ragged edges and round corners, over its neighbour |
| `... "lapped_by": "desert-sand"` | the neighbour laps over all four sides; with `"sides": ["top", "left"]` only over those |
| `{"lap": "desert-sand", "rect": [...], "sides": [...]}` | the same, for a rectangle that was laid in several fills |
| `{"strip": "track-across-sandy", "rect": [...]}` | a strip piece (track, crest, frieze, awning), started at the top left of the rectangle |
| `{"stamp": "agave", "at": [x, z]}` | one piece at one spot, or at several: `"at": [[x, z], [x, z]]`. `"anchor": "bottom"` stands it on that line. Plants painted from the side stand up by themselves |
| `{"scatter": ["tuft-a", "tuft-b"], "n": 12, "rect": [...]}` | pieces strewn over a rectangle |
| `{"lawns": [[x0, z0, x1, z1]]}` | town lawns with their edges and corners |
| `{"hole": [x0, z0, x1, z1]}` | cuts the sheet open, for water underneath |

Sizes are in metres. Outdoor pieces are 32 pixels to the metre, so a piece 30 pixels wide is 0.9375 m.

## What a recipe can not do yet

Water in layers with a sloping bed, the train, and the built shapes of the park (hedges, stumps) are still laid
by hand in `views.py`. A recipe only picks pieces that exist in `catalogue.json`; it paints nothing.

## Making a place

1. Copy `halt.json`, give it a new `name`.
2. Follow the seven picks in the catalogue doc: base ground, surfaces with a reason, blend, water, buildings, life, check.
3. Run `python3 views.py <textures folder> views` in `sprites/tests/texture-demo`. The place is added to `views/scenes.json`.
