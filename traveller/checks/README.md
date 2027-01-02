# Checks for the Traveller

Nothing in this folder is part of the game. These are the checks that were used while the traveller, his run and
his moves were made. Run them again when a part or a move is added, or when `run.js` or `moves.js` is changed.

The rule they check: two surfaces that can both be seen must never cut through each other. `cross.js` is the
check itself. It poses the model, and looks for a triangle of one colour area with an edge that goes through a
triangle of another. The places where the model is joined together as built are left out (the neck in the
collar, an arm in its shoulder, a bare leg in its shoe, a hand in its cuff). They are listed at the top of that file.

## How to run them

They need Node and Playwright with Chromium. Serve the `traveller` folder, then run a check from this folder:

    cd traveller && python3 -m http.server 8766 &
    cd checks && node movecut.mjs sets

If Playwright is installed somewhere Node does not look, say where: `NODE_PATH=/path/to/node_modules node movecut.mjs sets`.
If the folder is served somewhere else, say where: `TRAVELLER_URL=http://localhost:9000/ node movecut.mjs sets`.

The first word says which outfits to try. The parts are read from `traveller.js`, so a new part is tried
without anything being changed here.

- `legs`: every top with every legs part
- `heads`: every top with every head
- `sets`: a few whole outfits, so that every top, legs part and head is in one of them
- `skirts`: every top with every skirt. `coat`: the long coat with every legs part

## The checks

| Check | What it plays | How long it takes on four processors |
| --- | --- | --- |
| `node movecut.mjs legs` | Every move on a traveller who stands. Also says if anything goes under the floor, if a joint goes far from one frame to the next, and if he does not stand exactly as built afterwards. `MIRROR=1` does every move the other way round. | under a minute |
| `node walkcut.mjs legs all 3 1.5,4` | Every move while he walks at 1.5 and runs at 4 metres a second. Only what the plain walk or run does not do by itself is counted. `MIRROR=1` as above. `SHIFT=5` begins every move 5 frames later in his stride: what an arm meets depends on where his legs are, so run it with a few different numbers. | a minute and a half |
| `node pops.mjs legs` | Every move, looking for a joint that pops: it goes much further in one frame than in the frame before and the frame after. `node pops.mjs legs 4` does it while he runs at 4 metres a second. `MIRROR=1` as above. | under a minute |
| `node pacecut.mjs legs 0.5,1,1.5,2,2.05,2.25,2.5,2.75,3,3.5,4,5,6` | The walk and the run at each speed, through 77 ways of setting off, being sent elsewhere and stopping. What is found at a speed is printed above the line that names the speed. | about two minutes for each speed |
| `node dashcut.mjs legs` | The dash, eight ways. | a few seconds |
| `node headroom.mjs` | Measures how far his head can nod and tilt in every top with every head, and prints the table `HEAD_ROOM` for `moves.js`. | about five minutes |

Each of them is run with `legs`, and again with `heads`. A check that prints "0 kinds of crossing" found nothing,
and so has `pops.mjs` when it prints "0 moves with a pop".

`movecut.mjs` and `walkcut.mjs` also print a line with JUMP for a move in which a joint goes more than 15
centimetres in one frame. That is not a fault: a move that starts with a snap does that (a hand that presses a
button goes 80 centimetres in a tenth of a second). A fault is a joint that goes far in one frame only, and that
is what `pops.mjs` looks for.

When `pacecut.mjs` finds something, it names the case. `paceone.mjs` plays that one case: it prints every
frame in which something cuts, or makes a picture of one moment from several sides. How to call it is at the top of the file.

## What a change to the run has changed

`golden.mjs` keeps a record of the walk and the run: every bone in every frame of a fixed list of things he is
sent to do. Make a record before `run.js` is changed (`node golden.mjs record.json save`), and compare after
it (`node golden.mjs record.json`). `node goldendiff.mjs record.json` says which bones differ and by how
much. The record is about 40 megabytes, so it is not kept in the repository.

## Known, and left as they are

- `leg x shoe`: the hem of a long trouser leg touches the shoe as the foot tips in a step. The checks leave it out.
- The fall: he lies on his back, and the back of a wide skirt under the long coat goes up to 15 centimetres
  under the floor. With the other clothes nothing goes under it.
- The shovel: the hem of the checked trousers goes half a centimetre under the floor.
- `cord` with the fedora, in the suit and in the sweater: his hand is up beside the brim of the hat, and as
  he begins to pull, his elbow goes 5 centimetres in one frame. `pops.mjs heads` prints it.
