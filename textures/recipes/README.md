# Recipes: a place as a short list

A recipe is one `.json` file that says what a place is made of. `sprites/tests/texture-demo/views.py` reads every
recipe in this folder and builds the place from it, with the same pieces and rules as the places laid by hand.
The lobby chat can read the same file to lay the place in the game.

Made on 2 January 2027 (suggestion 3 of the texture catalogue). Eleven places are recipes now: `platform`,
`street`, `houses`, `park`, `inside` (the ticket office), `train`, `snow`, `beach`, `desert`, `oasis` and `halt`.
Each was laid by hand before, and built from its recipe it comes out the same, pixel for pixel. Ten of the recipes
were written down from the hand-laid code by a recorder, so they are exact but plain: a loop in the old code is
now one line per piece, and only the reasons that stood as comments came along as `why`.

The Lost & Found is the one place still laid by hand in `views.py`. Its racks are cut out of parts of pieces,
which no recipe step does, and Jonas makes that room by hand later.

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

## More that a recipe can hold

| Key or step | What it does |
|---|---|
| `"sheets_of": "street"` | the same place as another recipe, seen from another spot (`houses`) |
| `"keep": [...]` | pictures the page needs for boxes and built shapes that the recipe does not name elsewhere |
| `"waters"`, `"boxes"`, `"stumps"` | moving water layers, boxes with a picture per face, tree stumps: handed to the page as they are |
| a floor with `"profile": [[z, height], ...]` | a floor that slopes, for the bed under water |
| a sheet with `"ppm": 64` | a room, twice as fine as outdoors |
| a sheet with `"file": "..."` | the picture's whole name, when it does not start with the place's name |
| `{"fill": "...", "px": [a, b, c, d]}` | a rectangle in pixels of the sheet, for an edge that must sit to the pixel |
| `{"edges_of": "cracked-earth", "rect": [...]}` | the ragged edges and round corners of a ground, round a rectangle of it |
| `{"patch": "pond-mid", "rect": [...], "size": 32}` | a sheet of a ground or of water with a torn rim and no seam: its edge pieces give the shape, its own tile the colour (`tools/blend.py`). `size` is the width of its edge pieces, 28 if left out; `"planted": true` keeps plants whole |
| `{"kerb_rim": [x0, z0, x1, z1]}` | kerb stones round a rectangle |

Water is layers: the bed is a floor with a `profile`, the middle water a floor a little under the surface, and
what drifts on top is listed under `waters` (`beach.json`, `oasis.json`, and the pond in `park.json`).

## What a recipe can not do

It can not cut a part out of a piece (the racks of the Lost & Found). It only picks pieces that exist in
`catalogue.json`; it paints nothing.

## Making a place

1. Copy `halt.json`, which is written by hand and has a reason on nearly every line, and give it a new `name`.
2. Follow the seven picks in the catalogue doc: base ground, surfaces with a reason, blend, water, buildings, life, check.
3. Run `python3 views.py <textures folder> views` in `sprites/tests/texture-demo`. The place is added to `views/scenes.json`.
