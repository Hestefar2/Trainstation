# The Traveller

One low-polygon character, used for both the station crowd and the player avatars.

- `traveller.js`: the character. One body and one skeleton, with four slots on top: Head, Face, Top and Legs.
  A new hat, face, jacket or pair of trousers is one more entry in `PARTS`. All animations live here too.
- `viewer.js` and `index.html`: a page for looking at him, playing his animations and checking a crowd of 60.
- `vendor/`: the three.js library, unchanged.

To look at it, serve this folder with any web server and open `index.html`.
