# The Ticket Inspector

The host of the game. He is made the other way round from the travellers: there is one Form, and everything that
shows him is a particular of it.

- The Form is a text document with numbered rules (R1, B2, H3 ...). It is not in this folder.
- `form.js`: the numbers of the Form, which are the colours, the proportions and the stance. Every 3D particular reads them
  from here. A particular never changes this file. Only a new draft of the Form does.
- `inspector.js`: the 3D model for the platform, made from draft 14. 428 triangles and one 128 x 128 texture.
  He stands in the stance of the Form (B2, H1): chest out, head tipped back, chin up. `makeInspector()` gives him,
  `measure()` gives his numbers in the terms of the Form. The top of the file says how the planes are used.
  The glasses are a sheet with holes held in front of his face, with a shadow on the face, as `textures/README.md`
  says for things that stick out from a surface.
- He has no skeleton. He is a tree of joints (rule N4): each joint is a Group at the point where something turns,
  with the piece that turns under it. `makeInspector().joints` has them by name, `.parts` has the pieces.
  - `waist`: everything above his belt. Under it `tie` and `tieEnd`, `shoulderL/R`, `elbowL/R`, `wristL/R`, and `neck`.
  - `neck` carries the tilt and the lift of his head at rest, so add to its rotation and do not overwrite it.
    Under it `skull`, and under that the head, the glasses, the lids and `browL`, `browR`.
  - `wristR` carries the punch. `punchHandle` closes it: turn it about `joints.punchHandle.userData.axis`.
  - `hipL/R`, `kneeL/R`, `ankleL/R`. `roll` turns about `joints.roll.userData.axis`. `strip` and `stripEnd` are the
    two loose tickets.
  - His ten moods (H6), by the travellers' names, exported as `MOODS`: neutral, happy, laugh, angry, sad, surprised, hurt, closed, yawn, dizzy.
    `setFace(mood, blink)` paints his eyes and mouth and leaves the brows alone. It paints only when the face changes, so it can be called every frame.
    `setMood(mood)` is `setFace` and the brows, turned by `FORM.moods`. `setBlink(true)` closes his eyes in the mood he is in.
    The old names `pleased` and `stern` still work and mean happy and angry. There is one inspector, so the face is painted into his one texture.
    `setTicket(true)` shows one torn-off ticket in the hand from his hip (under `wristL`), for handing one out.
  - Also returned, as before: `neck`, `tie`, `strip`, and `legs` (the two hip joints).
- His animations are made by the animation chat (`travellers/code/inspector-anim.js`). Keep the names of the joints
  and the pieces, because that code reads them.
- `viewer.js` and `index.html`: a page for looking at him from every side beside a traveller, in his ten moods, through the lobby camera (`rulebooks/LOBBY.md`, section 3b: the Above button, and Above with Far for the camera itself),
  as a plain black shape, and as small as he is in a full station. (`artifact.html` is the same page for when it
  is served from the folder above.)
- `check.mjs`: holds the model against the numbers of the Form. Serve the repository folder, then
  `node inspector/check.mjs http://localhost:8000/inspector/index.html`.

It uses `../traveller/` for the three.js library, the game font and the traveller he stands beside.
