// Every move on every outfit, standing.   node movecut.mjs legs|heads|sets [moves, comma separated, or all] [lines of detail]     MIRROR=1 does every move the other way round
import { chromium, outfits, who as nameOf, PAGES } from './outfits.mjs';
const all = [];
const mode = process.argv[2] || 'legs', moves = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3] : '', lines = +(process.argv[4] || 4);
all.push(...outfits(mode));
const b = await chromium.launch();
const agg = {}, other = {}, known = {}, joins = {}, KNOWN = process.env.ALL ? [] : ['leg x shoe'];   // the hem of a trouser leg on the shoe as the foot tips: as in the walk
const per = 3, pagesN = Math.min(6, Math.ceil(all.length / per));
let next = 0;
async function worker() {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  while (next < all.length) {
    const chunk = all.slice(next, next + per); next += per;
    await p.goto(PAGES + 'movecut.html?' + (process.env.MIRROR ? 'mirror=1&' : '') + (moves ? 'moves=' + moves + '&' : '') + 'o=' + encodeURIComponent(JSON.stringify(chunk)));
    await p.waitForFunction('window.result', null, { timeout: 1800000 });
    for (const r of await p.evaluate('window.result')) {
      if (r.error) { console.log('ERROR', JSON.stringify(r)); continue; }
      for (const [k, n] of Object.entries(r.left || {})) joins[k] = (joins[k] || 0) + n;
      if (r.rest.length) console.log('AT REST: ' + r.rest.join(', ') + '  ' + JSON.stringify(r.o));
      const who = nameOf(r.o);
      for (const [name, m] of Object.entries(r.res)) {
        for (const [k, c] of Object.entries(m.cross)) if (KNOWN.includes(k)) known[k] = (known[k] || 0) + 1; else ((agg[name] = agg[name] || {})[k] = agg[name][k] || []).push(`${who}: ${c.poses} poses, worst ${c.most} at ${c.at}s near ${JSON.stringify(c.pt)}`);
        const o = other[name] = other[name] || { floor: 0, floorAt: '', floorN: 0, jump: 0, jumpAt: '', end: [] };
        if (m.floor > 0) { o.floorN++; if (m.floor > o.floor) { o.floor = m.floor; o.floorAt = who + ' ' + m.floorAt; } }
        if (m.jump > o.jump) { o.jump = m.jump; o.jumpAt = who + ' ' + m.jumpAt; }
        if (m.end !== true) o.end.push(who + (m.end ? ' ' + m.end : ''));
      }
    }
  }
  await p.close();
}
await Promise.all(Array.from({ length: pagesN }, worker));
let kinds = 0;
for (const name of Object.keys(other)) {
  const o = other[name], a = agg[name] || {};
  const parts = [];
  if (o.floorN) parts.push(`UNDER THE FLOOR by ${(o.floor * 100).toFixed(1)} cm on ${o.floorN} outfits (${o.floorAt})`);
  if (o.jump > 0.15) parts.push(`JUMP ${(o.jump * 100).toFixed(1)} cm in a frame (${o.jumpAt})`);
  if (o.end.length) parts.push(`NOT AS BUILT at the end on ${o.end.length} (${o.end[0]})`);
  const ks = Object.entries(a).sort();
  if (!parts.length && !ks.length) continue;
  console.log('== ' + name + (parts.length ? '   ' + parts.join('   ') : ''));
  for (const [k, list] of ks) { kinds++; console.log('   ' + k + '  (' + list.length + ' outfits)'); for (const l of list.slice(0, lines)) console.log('        ' + l); }
}
console.log('left out (as in the walk): ' + JSON.stringify(known) + '   joins as built, counted by piercing: ' + JSON.stringify(joins)); console.log(kinds + ' kinds of crossing in ' + Object.keys(agg).length + ' moves, of ' + Object.keys(other).length + ' moves on ' + all.length + ' outfits');
await b.close();
