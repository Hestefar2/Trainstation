# The Traveller

One low-polygon character, used for both the station crowd and the player avatars.
He can stand, walk or run to a point in any direction, and stop there.

- `traveller.js`: the character. Every corner is placed by hand, and shapes are made from a few large flat planes.
  One neutral body and one skeleton, with four slots on top: Head, Face, Top and Legs.
  The skull stops at a fixed hairline of six corners, and every hair or hat starts from those corners, so nothing clips.
  A new hat, face, coat or pair of trousers is one more entry in `PARTS`.
- `run.js`: how he moves on flat ground, made for "tap where you want to go". Nothing is a recorded animation:
  the pose is worked out every frame, so he can set off, be sent elsewhere, or stop in the middle of a step.
  A foot on the ground stays on its spot on the floor. `new Runner(traveller)`, `runner.goTo(x, z)`, and
  `runner.update(seconds)` every frame. `runner.walking = true` makes him walk (1 metre a second, one foot
  always on the ground) and `false` makes him run (2.6 metres a second). It can be changed in the middle of a step.
  `runner.speed = 1.8` gives him any speed from 0.3 to 6 metres a second, also in the middle of a step. He
  walks up to 2 metres a second and runs above it. The steps are made to fit the speed: slower is shorter,
  fewer and calmer steps, faster is longer and quicker ones. The run at 4 is the one picked for the game.
  `runner.speed = null` gives him the two plain speeds back.
  `runner.dashTo(x, z)` is the dash, for a sudden run such as to a door that was tapped: his full run with
  the clock turned up 2.5 times, so 10 metres a second whatever speed he was given, and on top of it he drops
  a little, leans into it from the hips, sweeps his arms back and the cloth at his back streams out behind him.
  He moves from the first frame, is a third of a metre away after a tenth of a second, and covers 3 metres in
  about 0.4 seconds. `runner.dashing` is true until he is there, and `goTo` or `stop` take him out of it.
  `DASH` is the 2.5. A runner who is never sent on a dash moves exactly as before.
  It is light. A traveller who stands still costs nothing: `update` returns at once. Sixty travellers all
  running at the same time take about a third of a millisecond per frame on a desktop processor, and about
  2 milliseconds with that processor slowed down six times (a frame at 60 a second is 16.7 milliseconds).
  Measured in a desktop browser, not on a phone. Nothing new is made from one frame to the next.
- `viewer.js` and `index.html`: a page for looking at him from every side, and for watching him run
  (the Run button: tap the floor and he goes there, at the speed picked with Slower and Faster. With Dash on,
  a touch sends him there in a dash, and Slow shows it at a quarter of the speed).
- `vendor/`: the three.js library, unchanged.

To look at it, serve this folder with any web server and open `index.html`.
