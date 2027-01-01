# The Traveller

One low-polygon character, used for both the station crowd and the player avatars.
This is the model only. There are no animations yet.

- `traveller.js`: the character. Every corner is placed by hand, and shapes are made from a few large flat planes.
  One neutral body and one skeleton, with four slots on top: Head, Face, Top and Legs.
  The skull stops at a fixed hairline of six corners, and every hair or hat starts from those corners, so nothing clips.
  A new hat, face, coat or pair of trousers is one more entry in `PARTS`.
- `viewer.js` and `index.html`: a page for looking at him from every side.
- `vendor/`: the three.js library, unchanged.

To look at it, serve this folder with any web server and open `index.html`.
