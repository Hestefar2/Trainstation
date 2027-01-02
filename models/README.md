# Models

Hand-built 3D models of things in the world. `trees/` has six, two of each: a fir and a young fir, a linden and a bent linden, a birch and a swept birch.

- `trees/FORM.md`: what each tree must be. It is changed before the model is.
- `trees/trees.js`: the models. `makeTree(kind, textures)` with a kind from `KINDS` gives `{ group, triangles, height, solid, thin }`, in metres, with the foot at 0. Each tree is four draw calls, the shadow included. The shadow is the border: block the circle `solid` (x, z, r) in the game, and nothing else. Every frame, call `tree.thin(hides(tree, player.position, camera))`, so nobody is lost behind a tree. Run every texture through `prepare()` first.
- `trees/textures/`: painted by TEXTURES (kits `trees` and `park`), copied unchanged.
- `viewer/`: the page. `node models/viewer/build.mjs out.html`, and `shots.mjs` takes pictures at iPhone 15 size. The traveller and the font in it are copies from the travellers' branch.
- `trees/check.mjs`: measures that no leaf goes past the blocked circle, that a traveller behind a tree is seen, and that the walk on the page never touches a shadow.
