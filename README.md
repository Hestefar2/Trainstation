# Trainstation: connection test

A web page where 2-12 phones join one lobby and walk around as 3D characters.
One phone hosts. The others scan its QR code or type its room code.
All pictures and models are placeholders.

- `docs/`: the finished page, which GitHub Pages serves
- `src/`: the source code. `src/make_art.py` draws the placeholder pictures
- `test/run.mjs`: opens several browsers and checks joining, moving and leaving

Build: `npm install`, then `npm run build`. Test: `npm test`.
