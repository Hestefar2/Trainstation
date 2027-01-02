# The lobby

The lobby of the game, as far as it is built. It is one world in metres that one camera moves over.
The rules are in the rulebook `LOBBY.md` (`/mnt/project-files/rulebooks/`).

Open `lobby/index.html` from a web server at the root of the repository.

- `camera.js`: the lobby camera Jonas chose. `aimLobbyCamera(camera, aspect, x, z)`: (x, z) is the point on the ground in
  the middle of the screen. The camera never turns or changes its lens, it only moves, so panning has no seam.
- `platform.js`: `makePlatform(T, { walkEnd, wallAt })` builds the platform: gravel, the timber edge, the track, and the
  horizon that Jonas approved (the land from `models/viewer/set-town.js`, unchanged). At the bottom is a stand-in for
  the station: its roof, and the way out to the square as a lane under an arch. It gives `walk` (where feet can be),
  `solids` (what blocks), `wayOut` and `train`. Finished from x -12 to 12.
  `EDGE_DOWN` is how far down the screen the platform's edge is on an iPhone 15 (310; the early plan had 250).
- `train.js`: the place of the train. There is no train. `makeTrainSlot(T)` gives a group that comes in from the east,
  brakes, stops and leaves to the west: `arrive()`, `leave()`, `update(dt)`, `state`, `onChange`, `doors`. Put a train
  model in `slot.group` and it rides along. `makeTrainOutline` is a test outline, not a train.
- `page.js`, `index.html`: the page. Exact pixels, tap to walk, and two buttons for trying the train's place.
- `platform-views/`: the earlier test of six camera views.

Not made yet: the train, the things on the platform, travellers, the other three screens, and panning between them.

## Klip and the panning (2 Jan 2027)

- **Klip**, the Ticket Inspector, stands on the platform at x 0, z -2.6: between the two doors of the train, his back
  to the track. His model and animations are the ones in `models/viewer/inspector/` (made by the character forms and
  animation chats), used unchanged. The player walks round him.
- **Panning** is `pan.js`. The camera rests at x -6.3, 0 and 6.3, one screen apart. A finger that goes sideways more
  than 10 points is a swipe: the world follows the finger, and on letting go the camera glides to the next rest if the
  swipe went a fifth of a screen or was a quick flick, and back if not. Past the last rest the world resists and
  springs back. Anything else is a tap, and a tap walks.
- **The camera sent by the game**: `pan.goTo(x)`. The button "Klip hands out a ticket" sends the camera from wherever
  it is to Klip, he tears a ticket off, and the camera goes back to where it was. Swipes wait while this runs.
- The camera is moved by whole game pixels, so the picture does not shimmer while it pans.
- Only sideways for now. South of the platform nothing is built yet.
