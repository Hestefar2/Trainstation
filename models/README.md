# Models

Hand-built 3D models of things in the world.

`HITBOX.md` is the one standard for where a hitbox is, and `hitbox.js` makes every hitbox from it.

`lobby/` has twelve things for the lobby, two of each: fountain, bench, lamp post, clock, train board, luggage.

- `lobby/FORM.md`: what each must be. It is changed before the model is.
- `lobby/lobby.js`: `makeThing(name, textures)` with a name from `KINDS`. `solid` is what the game blocks, a circle `{ x, z, r }` or a box `{ x, z, w, d }`, and is exactly the shadow. Call `tick(seconds)` every frame for the fountains, and `setTime(hours, minutes)` for the clocks. The blackboard is empty, for the game to write on.
- `lobby/check.mjs`: measures that nothing goes past the shadow, walks the two places, and takes pictures.
- `viewer/walk.js`: walking round solid things.

`lobby/town.js` has the cozy rural town (`lobby/TOWN-FORM.md`): flowers, milk churns and signs for the platform, and cottages, a windmill, a church and hay that are only seen behind the track (`far`). `viewer/set-town.js` is the wide platform with fields rising behind it. Build it with `build.mjs town out.html`.

The trees:
 `trees/` has six, two of each: a fir and a young fir, a linden and a bent linden, a birch and a swept birch.

- `trees/FORM.md`: what each tree must be. It is changed before the model is.
- `trees/trees.js`: the models. `makeTree(kind, textures)` with a kind from `KINDS` gives `{ group, triangles, height, solid, thin }`, in metres, with the foot at 0. Each tree is four draw calls, the shadow included. The shadow is the border: block the circle `solid` (x, z, r) in the game, and nothing else. Every frame, call `tree.thin(hides(tree, player.position, camera))`, so nobody is lost behind a tree. Run every texture through `prepare()` first.
- `trees/textures/`: painted by TEXTURES (kits `trees` and `park`), copied unchanged.
- `viewer/`: the page. `node models/viewer/build.mjs trees out.html` or `lobby out.html`, and `shots.mjs` takes pictures at iPhone 15 size. The traveller and the font in it are copies from the travellers' branch.
- `trees/check.mjs`: measures that no leaf goes past the blocked circle, that a traveller behind a tree is seen, and that the walk on the page never touches a shadow.
