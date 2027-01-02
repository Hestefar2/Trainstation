// A record of the walk and the run, to see what a change to run.js has changed: every bone in every frame of a fixed
// list of things he is sent to do. Record before the change, compare after it.
//   node golden.mjs <file> save      records.        node golden.mjs <file>      compares run.js with the record.
import fs from 'fs';
import { chromium, PAGES } from './outfits.mjs';
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
await p.goto(PAGES + 'golden.html' + (process.argv[4] ? '?run=' + process.argv[4] : '')); await p.waitForFunction('window.result', null, { timeout: 300000 });
const r = await p.evaluate('window.result'); await b.close();
const file = process.argv[2];
if (process.argv[3] === 'save') { fs.writeFileSync(file, JSON.stringify(r)); let n = 0; for (const g of ['moves', 'steady']) for (const k in r[g]) n += r[g][k].length; console.log('saved', n, 'numbers,', Object.keys(r.moves).length, 'moves'); const st = {}; for (const k in r.moves) st[k] = r.moves[k][r.moves[k].length - 1]; console.log('updates spent standing still, per move:', JSON.stringify(st)); }
else {
  const ref = JSON.parse(fs.readFileSync(file)); let worst = 0, where = '', count = 0, differ = 0, nan = 0; const bad = new Set();
  for (const g of ['moves', 'steady']) for (const k in ref[g]) {
    const a = ref[g][k], c = r[g][k];
    if (!c || c.length !== a.length) { console.log('LENGTH DIFFERS', g, k, a.length, c && c.length); differ++; continue; }
    for (let i = 0; i < a.length; i++) { count++; if (!Number.isFinite(c[i])) nan++; const d = Math.abs(a[i] - c[i]); if (d > 0 || Number.isNaN(d)) { differ++; bad.add(g + ' ' + k); } if (d > worst) { worst = d; where = g + ' ' + k + ' #' + i; } }
  }
  console.log('compared', count, 'numbers. not equal:', differ, ' largest difference:', worst, where, ' not finite:', nan);
  if (bad.size) console.log('moves with a difference:', [...bad].join(' | '));
}
