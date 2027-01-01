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
  `runner.speed = 1.8` gives him any speed from 0.3 to 6 metres a second, also in the middle of a step. Under
  4 metres a second he walks, from 4 he runs, and the steps are made to fit: slower is shorter, fewer and
  calmer steps, faster is longer and quicker ones. Above 1.5 the walk is a hurried walk: the legs reach no
  further, so the steps get quicker, the elbows bend and the hips stay low and level.
  `runner.speed = null` gives him the two plain speeds back.
  It is light. A traveller who stands still costs nothing: `update` returns at once. Sixty travellers all
  running at the same time take about a third of a millisecond per frame on a desktop processor, and about
  2 milliseconds with that processor slowed down six times (a frame at 60 a second is 16.7 milliseconds).
  Measured in a desktop browser, not on a phone. Nothing new is made from one frame to the next.
- `viewer.js` and `index.html`: a page for looking at him from every side, and for watching him run
  (the Run button: tap the floor and he goes there, at the speed picked with Slower and Faster).
- `vendor/`: the three.js library, unchanged.

To look at it, serve this folder with any web server and open `index.html`.
