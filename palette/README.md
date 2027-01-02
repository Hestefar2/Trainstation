# Colour palette (draft)

`palette.json` is the list of colours for the whole game, and `palette.png` shows it. It is a draft until Jonas
confirms it.

Why: on a ground that has the same colours, the same contrast and the same size of shapes as the travellers, the
travellers get lost, because they have no outline. So the colours are split into roles.

## The rules

1. Ground that people walk on is light and calm: its stones are between 64 and 88 out of 100 in lightness, and not
   vivid.
2. Inside one surface the stones are close cousins: the darkest and the lightest are at most about 18 apart, and a
   joint is at most 12 darker than its stone.
3. Figures own the dark and the vivid colours. Nothing on the ground is darker than 45, except the shadow under a
   figure or a thing.
4. Accents are for small things at the edges, never for whole surfaces.
5. No pure black and no pure grey. The darkest colour is a very dark brown, and shadows are brown or blue, not grey.
6. Every material has one row of three or four steps, from dark to light. A surface is painted from its own row only.

## What was measured

- The travellers as drawn in the test with sixty: half of their pixels are darker than 39, and nine in ten are
  darker than 67.
- The ground in the Zelda screenshots: inside one stone field the lightness spans about 17 (51 to 68).
- The first detailed square floor spanned about 39 (35 to 74) in the same colours as the coats. With the palette it
  spans about 19 (57 to 76).

`before-and-after.png` shows the square floor before and after, with the 60 travellers on it.

The rows for the travellers and the UI are the colours they already have. Nothing in them is changed.

The group Trains (Carriage maroon, Engine black) was added with the train kit. The green and the teak carriages and
the green engine use the rows Green paint and Wood that were already there.

    python3 make_sheet.py <a .ttf font> <a bold .ttf font> palette.png
