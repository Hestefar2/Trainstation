// The walk and the run, 77 ways of setting off, turning and stopping at each speed.   node pacecut.mjs legs|heads|sets|skirts|coat <speeds, comma separated> [lines of detail]
// (What is found at a speed is printed above the line that names the speed.)
import { chromium, outfits, who as nameOf, PAGES } from './outfits.mjs';
const all = []; const mode = process.argv[2] || 'legs', speeds = (process.argv[3] || '4').split(',').map(Number), lines = +(process.argv[4] || 3);
all.push(...outfits(mode));
const b = await chromium.launch(); let total = 0;
for (const speed of speeds) {
  const agg = {}, other = {}; let next = 0, cases = 0;
  async function worker() {
    const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
    while (next < all.length) {
      const chunk = all.slice(next, next + 2); next += 2;
      await p.goto(PAGES + 'pacecut.html?speed=' + speed + (process.env.RUN ? '&run=' + process.env.RUN : '') + '&o=' + encodeURIComponent(JSON.stringify(chunk)));
      await p.waitForFunction('window.result', null, { timeout: 1800000 });
      for (const r of await p.evaluate('window.result')) {
        const who = nameOf(r.o); cases = r.cases;
        if (r.rest.length) console.log('AT REST: ' + r.rest.join(', ') + ' ' + who);
        for (const [name, m] of Object.entries(r.res)) {
          for (const [k, c] of Object.entries(m.cross)) if (k !== 'leg x shoe' || process.env.ALL) ((agg[k] = agg[k] || {})[name] = agg[k][name] || []).push(`${who}: ${c.poses} frames, worst ${c.most} at ${c.at} near ${JSON.stringify(c.pt)}`);
          const o = other[name] = other[name] || { floor: 0, floorAt: '', floorN: 0, end: [], time: 0 };
          if (m.floor > 0) { o.floorN++; if (m.floor > o.floor) { o.floor = m.floor; o.floorAt = who + ' ' + m.floorAt; } }
          if (m.end !== true) o.end.push(who + (m.end ? ' ' + m.end : '')); o.time = Math.max(o.time, m.time);
        }
      }
    }
    await p.close();
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  let kinds = 0; const notes = [];
  for (const [name, o] of Object.entries(other)) {
    if (o.floorN) notes.push(`   ${name}: UNDER THE FLOOR by ${(o.floor * 100).toFixed(1)} cm on ${o.floorN} outfits (${o.floorAt})`);
    if (o.end.length) notes.push(`   ${name}: NOT AS BUILT at the end on ${o.end.length} (${o.end[0]})`);
  }
  for (const [k, byCase] of Object.entries(agg).sort()) { kinds++; console.log(`   ${k}`); for (const [name, list] of Object.entries(byCase)) { console.log(`      ${name}  (${list.length} outfits)`); for (const l of list.slice(0, lines)) console.log('           ' + l); } }
  for (const n of notes) console.log(n);
  console.log(`##### ${speed} m/s: ${kinds} kinds of crossing, on ${all.length} outfits, ${cases} ways of setting off, turning and stopping`);
  total += kinds;
}
console.log('TOTAL ' + total);
await b.close();
