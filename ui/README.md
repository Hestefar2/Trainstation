# Trainstation: UI pieces and fonts

The game's UI is made of pictures, drawn pixel by pixel, with a picture of its own for every button.
Nothing here is scaled or smoothed by the game. There are three sets, and each one is a drawing of its own:

| Set | For screens this wide (game pixels) | Examples |
| --- | --- | --- |
| `set-360` | 360 to 389 | Android phones (360), iPhone SE and mini (375) |
| `set-390` | 390 to 413 | iPhone 12 to 16 (390, 393, 402) |
| `set-414` | 414 and wider | iPhone 11 and XR (414), Plus and Pro Max (428, 430, 440) |

A phone always uses the widest set that is not wider than its screen. Pixels left over at the sides show the world.
One game pixel is k x k real pixels, where k is the largest whole number that keeps the screen at least 360 game
pixels wide: 3 x 3 on most phones (iPhone 15: 1179 real pixels wide, 393 game pixels, the 390 set).

The UI has a fixed width and no fixed height. Pieces for the top of the screen sit at the top edge, pieces for the
bottom sit at the bottom edge, and the world shows in between.

## What is in a set

- `pieces/`: every piece as its own picture (89 of them). `sheet.png` shows them all with their names.
- `ui.png` and `ui.json`: the same pieces on one sheet for the game, and where each one is on it.
- `fonts.js`: the game font in four sizes. `fonts.png` shows every letter.

| | 360 | 390 | 414 |
| --- | --- | --- | --- |
| Text box (two lines) | 352 x 76 | 382 x 82 | 406 x 87 |
| Lobby button | 116 x 46 | 126 x 50 | 134 x 53 |
| Half and full width buttons | 175 and 352 wide | 190 and 382 wide | 202 and 406 wide |
| Pieces at the top of the screen | 34 tall | 37 tall | 39 tall |
| Capital letters: small, medium, text, large | 9, 12, 18, 17 | 10, 13, 19, 18 | 11, 14, 21, 19 |

The pieces:

- Talking: `dialog-box` (two lines of text, tap to read on), `name-tag` (the speaker, on a luggage tag), `arrow`.
- Lobby buttons: `button-kiosk`, `button-tickets`, `button-line-up`. Every button also has a `-pressed` picture.
- Other buttons: `button-yes`, `button-no`, `button-ok`, `button-buy`, `button-back`, `button-ready`,
  `round-close`, `round-back`, and blank plates in four colours for new buttons.
- In the style of the DS Zelda games: the corner tabs `tab-menu`, `tab-tickets`, `tab-map` (wood with a golden line and a
  word on a shining oval; they come up from the bottom edge of the screen), `oval-yes`, `oval-no`, and the square
  `slot` and `slot-selected` for the thing in hand (an icon is laid in it; `inside` in `ui.json` says where).
- Top of the screen: `timer` with the leaves `flap-0` to `flap-9` and `flap-colon`, `money` with `icon-coin`,
  and the station signs `sign-lobby`, `sign-kiosk`, `sign-platform`, `sign-ticket-office`, `sign-lost-and-found`.
- Menus: `panel`, the ribbons `banner-kiosk`, `banner-clues`, `banner-ticket-office`, `banner-lost-and-found`,
  `row` and `row-selected`, `icon-tick`, `icon-cross`, `icon-ticket`, `badge-1` to `badge-12`.

## Facts in ui.json

- `layout`: the margin at the sides (4), the gap between buttons (2), the widths, and where the name tag sits.
- For each piece: `x`, `y`, `w`, `h` on `ui.png`.
- `stretch_x: [a, b]`: the piece can be made wider by repeating the columns from a to b (`name-tag`, `sign-blank`,
  `banner-blank`). `stretch_y` is the same downwards (`panel`). Those columns are all alike, so nothing is smeared.
- `text`: where letters go on the piece, in which font size and colour. `timer` has the places of its three digits
  and its colon; `money` has the right end of the amount.

## The font

Rounded M+ 1c, drawn onto the pixel grid. Each pixel of a letter has one of four strengths (0 clear, 1 and 2 in
between, 3 full). The in-between pixels are part of the letter, as in DS games, so no filter is used.
`fonts.js` has the same form as `traveller/fonts.js`, with one more size: `small`, `medium`, `text`, `large`.
Each glyph is `[advance, x, y from the top of a capital, width, height, rows]`.
`tracking` is the number of pixels to add between letters and `space` the number to add to a space.
The font is under the SIL Open Font License: `OFL-mplusrounded1c.txt`.

## Drawing the sets again

`sh ui/tools/build.sh <folder with MPLUSRounded1c-Medium.ttf and -Bold.ttf>` draws all three sets again.
It needs Python with Pillow, numpy and fonttools. The font files are in Google Fonts under `ofl/mplusrounded1c`.

- `tools/pixel.py`: the drawing tools (shapes as masks of whole pixels, flat colours, letters).
- `tools/make_ui.py`: draws every piece. A new button is one line in `make()`.
- `tools/make_fonts.py`: makes `fonts.js` and `fonts.png`.
- `tools/straight_dollar.py`: gives the bold dollar sign one straight line that leans a little, as thick as the
  font's own. In the font the line is in two halves that do not meet. The size and the slim S stay as in the font.
- `tools/sheet.py`: makes `sheet.png`.
- `tools/preview.py`: puts the pieces on a picture of the world, the size of a phone screen.
