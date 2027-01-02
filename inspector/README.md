# The Ticket Inspector

The host of the game. He is made the other way round from the travellers: there is one Form, and everything that
shows him is a particular of it.

- The Form is a text document with numbered rules (R1, B2, H3 ...). It is not in this folder.
- `form.js`: the numbers of the Form, which are the colours and the proportions. Every 3D particular reads them
  from here. A particular never changes this file. Only a new draft of the Form does.
- `inspector.js`: the 3D model for the platform, made from draft 10. 426
  triangles and one 128 x 128 texture. He stands in the pose the Form gives him. He has no skeleton yet. His head,
  his two brows, the blade of his tie, the loose end of the roll, his arms and his legs are separate pieces (rule N4 of
  the Form: he gets an idle and a walk, and no other animation), and `setMood('pleased' | 'neutral' | 'stern')` turns the brows
  (rule H5). The tie and the ticket punch are modelled from their own rules (C9, and T1 to T8). The glasses are a sheet with holes held in front of his face, with a shadow on the face, as `textures/README.md` says for things that stick out from a surface. The blade of the tie and the punch are their own pieces, so they can be animated. The top of the file says how the planes are used. `makeInspector()` gives him, `measure()` gives
  his numbers in the terms of the Form.
- His idle and his walk are made by the animation chat, in `travellers/code/inspector-anim.js` (class `InspectorWalker`).
  That code reads these from `makeInspector()`, so keep their names and pivots: `neck`, `tie`, `strip`, `legs`,
  `parts.browL` and `parts.browR` (each under its own pivot), `parts.legL` and `parts.legR`, and `setMood`.
- `viewer.js` and `index.html`: a page for looking at him from every side beside a traveller, in his three moods,
  as a plain black shape, and as small as he is in a full station. (`artifact.html` is the same page for when it
  is served from the folder above.)
- `check.mjs`: holds the model against the numbers of the Form. Serve the repository folder, then
  `node inspector/check.mjs http://localhost:8000/inspector/index.html`.

It uses `../traveller/` for the three.js library, the game font and the traveller he stands beside.
