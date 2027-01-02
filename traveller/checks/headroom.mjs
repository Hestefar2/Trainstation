// Measures how far his head can nod and tilt before it cuts into his top, in every top with every head, and
// prints the table for moves.js (HEAD_ROOM). It has to be run again when a top or a head is added.
//   node headroom.mjs [file to keep the measurements in]        node headroom.mjs <that file> table     only prints the table again
import fs from 'fs';
import { chromium, tops, legs, heads, faces, PAGES } from './outfits.mjs';

const STEP = 0.075, DIRS = 48;                    // he looks to a side in steps of 0.075 radians, and his head goes 48 ways from there
const looks = []; for (let i = -15; i <= 15; i++) looks.push(+(i * STEP).toFixed(3));
const [file = 'headroom.json', only = ''] = process.argv.slice(2);

let res;
if (only === 'table') res = JSON.parse(fs.readFileSync(file));
else {
  const combos = []; tops.forEach((top, ti) => { for (const head of heads) combos.push({ head, face: faces[0], top, legs: legs[ti % legs.length] }); });
  const b = await chromium.launch(); res = [];
  for (let i = 0; i < combos.length; i += 6) {
    res.push(...await Promise.all(combos.slice(i, i + 6).map(async (o) => {
      const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', String(e)));
      await p.goto(PAGES + 'headroom.html?o=' + encodeURIComponent(JSON.stringify(o)) + '&looks=' + looks.join(',') + '&dirs=' + DIRS);
      await p.waitForFunction('window.result', null, { timeout: 1800000 });
      const r = await p.evaluate('window.result'); await p.close();
      if (r.rest) console.log('CUTS ALREADY when he looks straight ahead: ' + JSON.stringify(o));
      return { o, r };
    })));
    console.log(`measured ${Math.min(i + 6, combos.length)} of ${combos.length} outfits`);
  }
  await b.close();
  fs.writeFileSync(file, JSON.stringify(res));
}

// The table: he looks 0, 0.15 ... 1.05 to his left, and his head goes 24 ways. Each number is the least that was
// measured on any outfit at that place and at the places right next to it (one step of looking either way, one
// direction either way), looking left and looking right, never more than half a radian, and rounded down.
const LOOKS = res[0].r.looks, at = new Map(LOOKS.map((l, i) => [l.toFixed(3), i]));
const least = LOOKS.map((_, i) => Array.from({ length: DIRS }, (_, j) => Math.min(...res.map((x) => x.r.rows[i][j]))));
const value = (look, dir) => least[at.get(look.toFixed(3))][((dir % DIRS) + DIRS) % DIRS];
console.log('const HEAD_ROOM = [');
for (let r = 0; r < 8; r++) {
  const row = [];
  for (let c = 0; c < 24; c++) {
    let v = 0.5;
    for (const dl of [-STEP, 0, STEP]) for (const dd of [-1, 0, 1]) v = Math.min(v, value(r * 0.15 + dl, 2 * c + dd), value(-(r * 0.15 + dl), -(2 * c + dd)));
    row.push((Math.floor(v * 100 + 1e-9) / 100).toFixed(2));
  }
  console.log(`  [${row.join(', ')}],   // look ${(r * 0.15).toFixed(2)}`);
}
console.log('];');
