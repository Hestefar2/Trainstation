// A joint that pops in one frame, in every move on every outfit.   node pops.mjs legs|heads|sets [speed, 0 is standing] [moves, comma separated]     MIRROR=1 does every move the other way round
import { chromium, outfits, who, PAGES } from './outfits.mjs';
const mode = process.argv[2] || 'legs', speed = process.argv[3] || '0', moves = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4] : '';
const all = outfits(mode); const b = await chromium.launch(); const agg = {}; let next = 0;
async function worker() {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  while (next < all.length) {
    const chunk = all.slice(next, next + 3); next += 3;
    await p.goto(PAGES + 'pops.html?speed=' + speed + (process.env.MIRROR ? '&mirror=1' : '') + (moves ? '&moves=' + moves : '') + '&o=' + encodeURIComponent(JSON.stringify(chunk)));
    await p.waitForFunction('window.result', null, { timeout: 1800000 });
    for (const r of await p.evaluate('window.result')) for (const [name, m] of Object.entries(r.res)) (agg[name] = agg[name] || []).push({ who: who(r.o), ...m });
  }
  await p.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
let n = 0;
// the three numbers after a joint: how far it moved in the frame before, in the frame of the pop, and in the frame after
for (const [name, list] of Object.entries(agg)) { n++; list.sort((a, b) => b.worst - a.worst); console.log(`== ${name}: pops on ${list.length} outfits. Worst ${(list[0].worst * 100).toFixed(1)} cm: ${list[0].who} ${list[0].at}` + (list[1] ? `   then ${list[1].who} ${list[1].at}` : '')); }
console.log(n + ' moves with a pop, on ' + all.length + ' outfits' + (+speed ? ' at ' + speed + ' m/s' : ' standing'));
await b.close();
