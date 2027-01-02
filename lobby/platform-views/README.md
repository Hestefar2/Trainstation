# Platform views

A test page that shows the platform screen of the lobby through six camera views, to choose the lobby's perspective.

- `page.js` and `index.html` are the page. On the page, `page.js` is at `platform/page.js`.
- It also needs, beside it: `models/` (lobby.js, trees.js, hitbox.js, walk.js from the MODELS chat), `traveller/` (run.js, traveller.js) and `textures/`. The whole page with those is in `/mnt/project-files/lobby/platform-views/`.

The rule it shows: the platform is one world in metres. Every phone uses the same camera at the same place, with the
lens fixed from side to side, so each phone sees the same width. A taller phone sees more at the top and bottom.
Nothing is stretched, and everyone stands at the same spot whichever phone looks.
