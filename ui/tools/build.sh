#!/bin/sh
# Draws the three sets again: the pieces, the fonts and the overview picture of each.
# Usage: sh ui/tools/build.sh <folder with MPLUSRounded1c-Medium.ttf and -Bold.ttf>
set -e
ttf=$(cd "$1" && pwd)
cd "$(dirname "$0")"
for s in 360 390 414; do
  rm -rf ../set-$s/pieces
  python3 make_ui.py "$ttf" $s ../set-$s
  python3 make_fonts.py "$ttf" $s ../set-$s
  python3 sheet.py "$ttf" $s ../set-$s 2 ../set-$s/sheet.png
done
