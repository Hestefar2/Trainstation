// The dash.   node dashcut.mjs legs|heads|sets|skirts [lines of detail]     PLAIN=1 runs there without the dash, SPEED=3 gives him another speed before it
import { chromium, outfits, who as nameOf, PAGES } from './outfits.mjs';
const all = []; const mode = process.argv[2] || 'legs', lines = +(process.argv[3] || 3);
all.push(...outfits(mode));
const b = await chromium.launch(); const agg = {}, other = {}; let next = 0;
async function worker() {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  while (next < all.length) {
    const chunk = all.slice(next, next + 3); next += 3;
    await p.goto(PAGES + 'dashcut.html?' + (process.env.SPEED ? 'speed=' + process.env.SPEED + '&' : '') + (process.env.PLAIN ? 'plain=1&' : '') + (process.env.SET ? 'set=' + process.env.SET + '&' : '') + 'o=' + encodeURIComponent(JSON.stringify(chunk)));
    await p.waitForFunction('window.result', null, { timeout: 1800000 });
    for (const r of await p.evaluate('window.result')) {
      const who = nameOf(r.o);
      if (r.rest.length) console.log('AT REST: ' + r.rest.join(', ') + ' ' + who);
      for (const [name, m] of Object.entries(r.res)) {
        for (const [k, c] of Object.entries(m.cross)) if (k !== 'leg x shoe' || process.env.ALL) ((agg[name] = agg[name] || {})[k] = agg[name][k] || []).push(`${who}: ${c.poses} frames from ${c.first}s, worst ${c.most} at ${c.at}s (dash ${c.dashed}) near ${JSON.stringify(c.pt)}`);
        const o = other[name] = other[name] || { floor: 0, floorAt: '', floorN: 0, end: [], time: 0 };
        if (m.floor > 0) { o.floorN++; if (m.floor > o.floor) { o.floor = m.floor; o.floorAt = who + ' ' + m.floorAt; } }
        if (m.end !== true) o.end.push(who + (m.end ? ' ' + m.end : '')); o.time = Math.max(o.time, m.time);
      }
    }
  }
  await p.close();
}
await Promise.all(Array.from({ length: 6 }, worker));
let kinds = 0;
for (const name of Object.keys(other)) {
  const o = other[name], a = agg[name] || {}, parts = [`at rest again after ${o.time}s at most`];
  if (o.floorN) parts.push(`UNDER THE FLOOR by ${(o.floor * 100).toFixed(1)} cm on ${o.floorN} outfits (${o.floorAt})`);
  if (o.end.length) parts.push(`NOT AS BUILT at the end on ${o.end.length} (${o.end[0]})`);
  console.log('== ' + name + '   ' + parts.join('   '));
  for (const [k, list] of Object.entries(a).sort()) { kinds++; console.log('   ' + k + '  (' + list.length + ' outfits)'); for (const l of list.slice(0, lines)) console.log('        ' + l); }
}
console.log(kinds + ' kinds of crossing, on ' + all.length + ' outfits');
await b.close();
