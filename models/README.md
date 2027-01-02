# Models

Hand-built 3D models of things in the world. `trees/` has the first three: a fir, a linden and a birch.

- `trees/FORM.md`: what each tree must be. It is changed before the model is.
- `trees/trees.js`: the models. `makeTree('fir' | 'linden' | 'birch', textures)` gives `{ group, triangles, height, width }`, in metres, with the foot at 0. Each tree is three draw calls and a shadow. Run every texture through `prepare()` first.
- `trees/textures/`: painted by TEXTURES (kits `trees` and `park`), copied unchanged.
- `viewer/`: the page. `node models/viewer/build.mjs out.html`, and `shots.mjs` takes pictures at iPhone 15 size. The traveller and the font in it are copies from the travellers' branch.
