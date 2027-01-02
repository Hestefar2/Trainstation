// The game font and plain buttons, drawn on the small picture.
import { FONT_DATA } from './traveller/fonts.js';
export const INK = '#3a2418';
export function makeUI(g) {
const FONTS = {};
for (const [key, f] of Object.entries(FONT_DATA)) {
  const keys = Object.keys(f.glyphs), strip = document.createElement('canvas');
  strip.width = keys.reduce((n, ch) => n + f.glyphs[ch][3] + 1, 1); strip.height = Math.max(1, ...keys.map((ch) => f.glyphs[ch][4]));
  const c = strip.getContext('2d'); c.fillStyle = '#fff'; const map = {}; let x = 0;
  for (const ch of keys) {
    const [adv, gx, gy, w, h, rows] = f.glyphs[ch];
    if (h) rows.split(',').forEach((r, ri) => [...r].forEach((d, col) => { if (+d) { c.globalAlpha = +d / 3; c.fillRect(x + col, ri, 1, 1); } }));
    map[ch] = { adv, gx, gy, w, h, sx: x }; x += w + 1;
  }
  FONTS[key] = { cap: f.cap, height: f.height, map, strip, tints: {} };
}
function text(str, x, y, color, size) {
  const f = FONTS[size];
  if (!f.tints[color]) { const c = document.createElement('canvas'); c.width = f.strip.width; c.height = f.strip.height; const q = c.getContext('2d'); q.drawImage(f.strip, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); f.tints[color] = c; }
  for (const ch of String(str)) { const m = f.map[ch] || f.map['?']; if (m.w && m.h) g.drawImage(f.tints[color], m.sx, 0, m.w, m.h, x + m.gx, y + m.gy, m.w, m.h); x += m.adv; }
}
const wide = (str, size) => [...String(str)].reduce((n, ch) => n + (FONTS[size].map[ch] || FONTS[size].map['?']).adv, 0);
function button(label, x, y, w, h, on) {
  g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = on ? '#CF4630' : '#D9A93A'; g.fillRect(x + 3, y + 2, w - 6, h - 4); g.fillRect(x + 2, y + 3, w - 4, h - 6);
  g.fillStyle = on ? '#7E1F1E' : '#A87A22'; g.fillRect(x + 3, y + h - 5, w - 6, 3);
  text(label, x + Math.round((w - wide(label, 'small')) / 2), y + Math.round((h - 3 - FONTS.small.cap) / 2), on ? '#FFF6DC' : INK, 'small');
}
return { FONTS, text, wide, button };
}
