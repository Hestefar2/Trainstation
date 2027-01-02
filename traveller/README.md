# The Traveller

One low-polygon character, used for both the station crowd and the player avatars.
He can stand, walk or run to a point in any direction, and stop there. And he has 88 moves for the minigames.

- `traveller.js`: the character. Every corner is placed by hand, and shapes are made from a few large flat planes.
  One neutral body and one skeleton, with four slots on top: Head, Face, Top and Legs.
  The skull stops at a fixed hairline of six corners, and every hair or hat starts from those corners, so nothing clips.
  A new hat, coat or pair of trousers is one more entry in `PARTS`.
  **The faces.** There are sixteen, and they are the only faces of travellers and players in the game (`FACES`).
  The first eight: freckles, long lashes, moustache, round glasses, red glasses, grey beard, stubble and blue
  eyeshadow. The second eight: monocle, black eye, sideburns, eye patch, mask, half-moon glasses, eyeliner and
  joined eyebrows. Each face has its own eyes, brows and mouth, and each of the three is drawn for the mood he is in.
  The moods are `MOODS`: neutral, happy, laugh, angry, sad, surprised, hurt, closed, yawn and dizzy.
  What a face is known by (freckles, a beard, glasses, lipstick, the colours) is the same in every mood, so a
  clue about it is always true. A clue must never be about the shape of the eyes, the brows or the mouth,
  because a mood changes them.
  **Faces in a minigame or a scene: nothing to do.** Give the traveller a `Mover` and call `mover.update(dt)`
  every frame, as for the moves. Then:
  - `mover.play('cheer')` plays the move and its face together. Every move has its mood (`MOOD` in `moves.js`):
    he laughs when he cheers, looks hurt when he is hit, is dizzy after a fall, and his eyes are shut while he dozes.
    When the move ends his face goes back by itself.
  - `mover.mood = 'sad'` is the mood he is in between moves and in the moves that have none of their own (a nod, a
    point, carrying a box). Set it once, for example when he loses, and it stays until it is set again.
  - `mover.play('wave', { mood: 'sad' })` plays one move with another face than its own.
  - He blinks every few seconds by himself (`mover.blinks = false` stops that).
  Without a `Mover`, `traveller.setFace('happy')` sets the face, and `setFace(mood, true)` shuts the eyes for a blink.
  Each mood of an outfit is one more small picture (128 x 128), made the first time it is shown and shared by
  everyone in that outfit. `faces.html` shows all the faces going through the moods, and `checks/faces.html`
  every face in every mood as painted.
- `run.js`: how he moves on flat ground, made for "tap where you want to go". Nothing is a recorded animation:
  the pose is worked out every frame, so he can set off, be sent elsewhere, or stop in the middle of a step.
  A foot on the ground stays on its spot on the floor. `new Runner(traveller)`, `runner.goTo(x, z)`, and
  `runner.update(seconds)` every frame. `runner.walking = true` makes him walk (1 metre a second, one foot
  always on the ground) and `false` makes him run (2.6 metres a second). It can be changed in the middle of a step.
  `runner.speed = 1.8` gives him any speed from 0.3 to 6 metres a second, also in the middle of a step. He
  walks up to 2 metres a second and runs above it. The steps are made to fit the speed: slower is shorter,
  fewer and calmer steps, faster is longer and quicker ones. The run at 4 is the one picked for the game.
  From 3.5 metres a second he sprints, a run of its own (`SPRINT_FROM` and `SPRINT` in `run.js`): more of each
  stride in the air, a stronger lean forward, heels higher behind, arms bent tighter that drive further back.
  It comes in between 3.2 and 3.5, also in the middle of a step, and below 3.2 there is none of it. (`runner.only =
  'walk'`, `'run'` or `'sprint'` holds him to one of the three at any speed. It is for `speeds.html`, the page
  that shows all three at 2, 3, 4 and 5 metres a second side by side, and not for the game.) In a skirt
  or a long coat the heels stay as low as in the run, because they would go into the hem at the back.
  `runner.speed = null` gives him the two plain speeds back.
  `runner.dashTo(x, z)` is the dash, for a sudden run such as to a door that was tapped: his full run with
  the clock turned up 2.5 times, so 10 metres a second whatever speed he was given, without the sprint, and on top of it he drops
  a little, leans into it from the hips, sweeps his arms back and the cloth at his back streams out behind him.
  He moves from the first frame, is a third of a metre away after a tenth of a second, and covers 3 metres in
  about 0.4 seconds. `runner.dashing` is true until he is there, and `goTo` or `stop` take him out of it.
  `DASH` is the 2.5. A runner who is never sent on a dash moves exactly as before.
  The clothes have a say in how he runs (`gait` in `traveller.js`, explained at the top of `run.js`): a skirt
  takes lower knees, a narrow skirt also shorter steps with the feet close together. When he turns sharply, a
  knee that is lifted stays on its own side of him, so it does not come through a skirt or a long coat from
  the inside, his arms go a little out from his body while they come up, so a cuff stays out of a coat, and
  the hem of a narrow skirt goes to the side with the thighs in it.
  It is light. A traveller who stands still costs nothing: `update` returns at once. Sixty travellers all
  running at the same time take about a quarter of a millisecond per frame on a desktop processor, and about
  2 milliseconds with that processor slowed down six times (a frame at 60 a second is 16.7 milliseconds).
  Measured in a desktop browser, not on a phone. While they run, the sixty make about 46 kilobytes of
  short-lived numbers per frame in Chrome, which Chrome clears away as it goes. (This file used to say that
  nothing new is made from one frame to the next. That had been measured in a way that cannot see them.)
- `moves.js`: everything he does that is not walking or running, made for the minigames: 88 moves, listed
  below. These are not recorded animations either. A move is a short list of poses, written in metres and
  radians, and every frame his arms, legs and head are worked out from them. How a move is written is
  explained at the top of the file. `new Mover(traveller, runner)`, then `mover.play('wave')` at any moment,
  also in the middle of another move, and `mover.update(seconds)` every frame, after the runner's update.
  - A move plays once, or repeats until it is let go, or holds a pose until it is let go.
    `mover.release()` lets it go: it plays on to its end. `mover.stop()` ends it now.
    `mover.playing` is the name of the move he is doing, or null. `mover.speed = 2` plays every move twice as fast.
  - `mover.play('wave', { mirror: true })` does it the other way round, with the other hand or the other foot.
  - A move names the moments in it that a game will want to know, such as the moment the hammer lands:
    `mover.passed('hit')` is true in that one frame. The names are in the list below, and in `MOVES[name].marks`
    with their times in seconds.
  - A move that only uses his arms or his head plays on top of the walk and the run: he can wave while he
    runs. A move that uses his whole body is for when he stands. If he is sent off in the middle of one, his
    legs go with the run at once and his arms and head finish the move.
  - Nothing he holds is drawn. In the moves with a hammer, a shovel, a suitcase, a cup and so on, the hand
    is where the thing will be held, so that it can be put there later.
  - Every move works in every outfit, and a player may wear any four parts. The clothes set limits, so the
    same move can look a little different in different clothes: a narrow skirt keeps the feet together and
    the steps short, a long coat lets the thighs come up less far, a hand is kept from going into his body
    or through a sleeve, and his head nods only as far as his collar and his hair leave room for.
  - What a move costs. More than the run, because in every frame each arm is asked whether it is inside his
    body or his clothes. Sixty travellers who all do a move at the same time take about 1.5 milliseconds per
    frame on a desktop processor when they stand, and 2.5 when they run. With that processor slowed down six
    times it is 12 and 21 milliseconds, and for twelve travellers 2.5 and 4.5. So all twelve players can do a
    move at once on a slow phone, but a crowd of 48 should not all do a move in the same frame there.
    Clothes that hang cost more, because the shape of the cloth is worked out in every frame: a traveller in
    a coat or a skirt costs nearly twice as much as one in trousers, and one in a coat over a skirt two to
    three times as much. A traveller who does no move costs nothing on top of the run. Measured in a desktop
    browser, not on a phone.
  - `MOVES` has every move by name, with its `group`, a line that says `what` it is, its `loop` and its `marks`.
    `GROUPS` has the names by group. `poseMove(traveller, name, seconds)` puts one moment of a move on a
    traveller who stands, and `poseWritten(traveller, pose)` one written pose, for trying a pose out.
- `viewer.js` and `index.html`: a page for looking at him from every side, for watching him run
  (the Run button: tap the floor and he goes there, at the speed picked with Slower and Faster. With Dash on,
  a touch sends him there in a dash, and Slow shows it at a quarter of the speed), and for watching every
  move (the Moves button: the moves by group, on a traveller who stands, or walks or runs in a ring. Mirror
  does the move the other way round, Slow plays it at a quarter of the speed, Let go ends a move that repeats
  or holds, and Next puts him in other clothes).
- `checks/`: the checks that were used while he was made, for when a part or a move is added. See below.
- `vendor/`: the three.js library, unchanged.

To look at it, serve this folder with any web server and open `index.html`.

## The moves

"Repeats" and "holds" go on until `mover.release()`. The moments are the names for `mover.passed()`.

**Waiting** (11): standing about in the station.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `idle` | Stands and breathes, shifting a little | repeats |  |
| `shift` | Puts his weight on one leg and waits | holds |  |
| `look` | Looks to one side, then the other | plays once |  |
| `lookUp` | Looks up, as at a clock or a board | holds |  |
| `behind` | Looks back over his shoulder | plays once |  |
| `watch` | Looks at his watch | plays once |  |
| `tap` | Taps a foot, impatient | repeats | `tap` |
| `yawn` | Stretches both arms and yawns | plays once |  |
| `scratch` | Scratches his head | plays once |  |
| `pat` | Pats his pockets and finds nothing | plays once |  |
| `doze` | Nods off on his feet and jerks awake | repeats |  |

**Telling** (18): saying something to another player without words.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `wave` | Waves a hand | repeats |  |
| `waveBig` | Waves a whole arm over his head | repeats |  |
| `handUp` | Holds a hand up: me | holds |  |
| `point` | Points ahead and holds it | holds |  |
| `nod` | Nods: yes | plays once |  |
| `shake` | Shakes his head: no | plays once |  |
| `shrug` | Shrugs | plays once |  |
| `bow` | Bows | plays once |  |
| `tipHat` | Lifts his hat | plays once |  |
| `salute` | Salutes and holds it | holds |  |
| `clap` | Claps his hands | repeats | `clap` |
| `beckon` | Waves someone over | plays once |  |
| `stop` | Holds a palm out: stop | holds |  |
| `refuse` | Waves it away: no thanks | plays once |  |
| `talk` | Talks with his hands | repeats |  |
| `call` | Calls out, a hand at his mouth | repeats |  |
| `listen` | Holds a hand behind his ear | holds |  |
| `phone` | Holds a telephone to his ear | holds |  |

**Tickets** (6): handling a ticket, a note or a coin.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `give` | Holds something out | holds |  |
| `take` | Takes something and looks at it | plays once | `take` |
| `pocket` | Puts something in his inside pocket | plays once |  |
| `show` | Holds something up high to show it | repeats |  |
| `read` | Reads what he holds in both hands | repeats |  |
| `count` | Counts notes from one hand into the other | repeats | `count` |

**Feelings** (13): how a round went.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `cheer` | Jumps with both arms up | plays once | `leave`, `land` |
| `yes` | Pulls a fist down: yes | plays once | `yes` |
| `jumpJoy` | Jumps up and down for joy | repeats | `leave`, `land` |
| `dance` | Dances on the spot | repeats |  |
| `twirl` | Spins round once | plays once |  |
| `laugh` | Laughs, hands on his belly | repeats |  |
| `proud` | Hands on his hips, chin up | holds |  |
| `slump` | Hangs his head and his arms | repeats |  |
| `stomp` | Stamps a foot twice, angry | plays once | `stomp`, `again` |
| `facepalm` | Puts a hand over his face | plays once |  |
| `plead` | Puts his hands together: please | repeats |  |
| `fear` | Leans back with his hands up, shaking | repeats |  |
| `surprise` | Starts back, hands out | plays once |  |

**Action** (13): his whole body, for games of jumping, ducking and falling.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `jump` | Jumps straight up | plays once | `leave`, `top`, `land` |
| `hop` | A small hop | plays once | `leave`, `land` |
| `duck` | Ducks with his hands over his head | holds |  |
| `crouch` | Crouches and stays down | holds |  |
| `sit` | Sits down on something and stays | holds |  |
| `dodge` | Leans out of the way fast | plays once |  |
| `ready` | Ready to go: knees bent, arms out | holds |  |
| `hit` | Is hit and staggers back | plays once | `hit` |
| `stumble` | Trips and catches himself | plays once |  |
| `fall` | Falls on his back, sits there, gets up | repeats | `down` |
| `dizzy` | Sways round, dizzy | repeats |  |
| `balance` | Arms out, tipping from side to side | repeats |  |
| `ouch` | Hops on one foot, the other one hurt | repeats |  |

**Work** (27): doing a job with his hands. The thing he works with is not drawn.

| Move | What he does | How it ends | Moments |
| --- | --- | --- | --- |
| `push` | Pushes something heavy | holds |  |
| `pull` | Pulls on something with both hands | repeats | `heave` |
| `carry` | Carries a box in front of him | holds |  |
| `carryUp` | Carries something over his head | holds |  |
| `case` | Carries a suitcase in one hand | holds |  |
| `lift` | Bends down and lifts something | holds | `grab` |
| `throw` | Throws overarm | plays once | `release` |
| `toss` | Tosses underarm | plays once | `release` |
| `catch` | Hands up, then catches and pulls it in | holds | `catch` |
| `kick` | Swings a foot back and kicks | plays once | `kick` |
| `hammer` | Brings a hammer down, again and again | repeats | `hit` |
| `shovel` | Digs with a shovel and throws it aside | repeats | `dig`, `throw` |
| `lever` | Pulls a big lever over with both hands | plays once | `pulled` |
| `crank` | Turns a crank | repeats | `round` |
| `pump` | Pumps a handle up and down | repeats | `down` |
| `steer` | Turns a wheel to and fro | repeats |  |
| `climb` | Climbs a ladder on the spot | repeats | `step`, `again` |
| `cord` | Reaches up and pulls a cord | plays once | `pulled` |
| `knock` | Knocks on a door | plays once | `knock`, `knock2`, `knock3` |
| `press` | Presses a button | plays once | `press` |
| `stamp` | Stamps a ticket he holds in his other hand | repeats | `stamp` |
| `sweep` | Sweeps with a broom | repeats |  |
| `mash` | Hammers on a button fast | repeats | `hit` |
| `drink` | Drinks from a cup | plays once |  |
| `signal` | Holds an arm up, then swings it forward: go | plays once | `go` |
| `flag` | Waves a flag from side to side | repeats |  |
| `putDown` | Puts it down again | plays once | `down` |

## What was checked

All of it was done by the checks in `checks/`, in Chromium on a desktop computer, with no screen. Nothing
here has been tried on a real phone.

The rule is that two surfaces that can both be seen never cut through each other. The checks pose him frame
by frame and look for a triangle of one colour area with an edge that goes through a triangle of another.
"Every pair" below means the 36 pairs of a top with a legs part, and the 36 pairs of a top with a head.

- The walk and the run: every pair, at 13 speeds from 0.5 to 6 metres a second with the legs parts and at 10
  with the heads, each through 77 ways of setting off, being sent elsewhere and stopping. Nothing cuts.
- The dash: eight ways on every pair. Nothing cuts.
- The moves as he stands: all 88 on every pair and on six whole outfits, and all of them again the other way
  round. Nothing cuts, and after every move he stands exactly as he was built.
- The moves while he walks at 1.5 and runs at 4 metres a second: all 88 on every pair and on the six outfits,
  begun at four different moments of his stride, and the other way round at two. With the legs parts also at
  2.05, 2.5, 3 and 6 metres a second. Nothing cuts that does not cut in the plain walk or run.
- A joint that jumps in one frame (it goes much further in that frame than in the one before and the one
  after): looked for in every move on every pair, as he stands and at 1.5 and 4 metres a second, and with
  the legs parts also at 2.5 and 6. None was found of more than 7 centimetres. Those that were found are
  listed below.
- The moves were made faster at the end, by asking the same questions in a cheaper way. Every bone was
  compared before and after in 4.6 million frames, on every pair, standing, walking and running: not one differs.
- The Moves view of the page at the size of an iPhone 15 (393 by 852 points, each game pixel 3 by 3 real
  pixels): every move button was tapped at each of the three paces, 264 taps, and each started its move. The
  smallest button is 27 points high.

Known, and left as they are:

- The hem of a long trouser leg touches the shoe as the foot tips in a step, in the walk and in every move with a step.
- The fall, in the long coat over the wide skirt: he lies on his back, and the back of the skirt goes up to
  15 centimetres under the floor. In the other clothes nothing goes under it.
- The shovel: the hem of the checked trousers goes half a centimetre under the floor.
- A hand or an elbow goes 5 to 7 centimetres in one frame in three moves: `cord` under the fedora (in the
  suit and in the sweater), `toss` in the narrow skirt with the suit while she runs, and `lift` in the long
  coat at 6 metres a second. While he sprints at 4 metres a second also in `shovel` (4 centimetres), `toss`
  (6) and `pull` (7), on some of the clothes, and in one pose of `shovel` a sleeve of the sweater touches
  the body over the narrow skirt.
- On the wide skirt the hands stay on the skirt when she bends low, because an arm does not reach through cloth.
- His head nods about 14 degrees before the chin meets the collar, less in some hats and tops.
- Where a sleeve meets the shoulder, and where a hand goes into its cuff, the model is joined as it was
  built. The checks count those places and leave them out.
- Browsers do not all round numbers the same way in the last digit. Where an arm is just at the edge of two
  ways round his body, another browser can pick the other way in a frame. Both ways keep the arm out of him,
  but only Chromium's were checked.

## When a part or a move is added

Two surfaces that can both be seen must never cut through each other. A new part can break that in a move
that was fine before, so the checks have to be run again. They are in `checks/`, and `checks/README.md` says
how to run them.

- A new top, legs part or head: run the check of the moves and the check of the walk and the run on the new
  part with every other part.
- A top with a higher collar, or a head with longer hair or a wider hat: the table that says how far his head
  can nod and tilt (`HEAD_ROOM` in `moves.js`) was measured on the six tops and six heads there are, so it has
  to be measured again with the new part.
- A new move: run the check of the moves on it, standing and mirrored, and the check of the moves while he
  walks and runs if it is a move for his arms or his head.

## The ticket inspector's animations as host

`inspector-anim.js` holds the six animations the ticket inspector has as host (his Form, rules N1 to N8): idle,
walk, talk, punch a ticket, hand out a ticket, point the way. The inspector himself (`../inspector/inspector.js`,
`form.js`) is made by the character forms chat.

```js
const him = makeInspector();
const anim = new InspectorAnim(him);
anim.update(dt);                 // every frame. Left alone he stands idle
anim.goTo(x, z); anim.stop();    // walk: he walks there at about 0.56 metres a second and stands idle again
anim.talk(true); anim.talk(false);   // talk: until he is told to stop
anim.play('punch');              // he reaches the punch forward and clicks it once (2.3 seconds)
anim.play('handOut');            // the roll turns, he tears a ticket off and holds it out (3.4 seconds)
anim.play('point', side);        // he points with the punch hand. side 1: to his left, -1: to his right (3.2 seconds)
anim.busy                        // true while one of those three plays
anim.setMood('angry');           // his face: one of the travellers' ten moods, kept until told otherwise. Use this in place of him.setMood
anim.acts = false;               // idle without his own small acts
```

He has no skeleton, so the file turns his joints. It is layers that add up: he breathes and his weight drifts from
foot to foot, he does one small act at a time with a pause between, the tie and the loose tickets hang and come
after him in two pieces each, he blinks, and at the end he is moved so his feet stay on the floor. Walking, how far
he moves is read off the foot he stands on, and his legs are moved on as far as an even speed needs, so that foot
does not slide. His face is one of ten painted faces (the travellers' moods). His animations put their own face on for a moment
and give it back: his mouth opens and shuts when he talks, and he smiles when he has punched a ticket, hands one
out, points the way or rises on his toes. That only shows while he is neutral or happy, so a stern inspector stays
stern. Every animation starts from his stance and comes back to it. `inspector-host.html` shows all six
through the lobby camera (35 degrees down, rulebooks/LOBBY.md 3b) with nothing to press, and
`checks/inspector.html` is the page the checks load.
