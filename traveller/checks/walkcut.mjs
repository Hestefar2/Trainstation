// Every move while he walks and while he runs.   node walkcut.mjs legs|heads|sets [moves, comma separated, or all] [lines of detail] [speeds, comma separated]     MIRROR=1 does every move the other way round, SHIFT=5 begins every move 5 frames later in his stride, EVERY=1 looks at every frame (otherwise every third)
import { chromium, outfits, who as nameOf, PAGES } from './outfits.mjs';
const all = [];
const mode = process.argv[2] || 'sets', moves = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3] : '', lines = +(process.argv[4] || 3), speeds = process.argv[5] || '1.5,4';
all.push(...outfits(mode));
const b = await chromium.launch();
const agg = {}, jumps = {}, bases = {}, joins = {};
const per = 2, pagesN = Math.min(4, Math.ceil(all.length / per));
let next = 0;
async function worker() {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  while (next < all.length) {
    const chunk = all.slice(next, next + per); next += per;
    await p.goto(PAGES + 'walkcut.html?' + (process.env.MIRROR ? 'mirror=1&' : '') + (process.env.SHIFT ? 'shift=' + process.env.SHIFT + '&' : '') + (process.env.EVERY ? 'every=' + process.env.EVERY + '&' : '') + (moves ? 'moves=' + moves + '&' : '') + 'speeds=' + speeds + '&o=' + encodeURIComponent(JSON.stringify(chunk)));
    await p.waitForFunction('window.result', null, { timeout: 1800000 });
    for (const r of await p.evaluate('window.result')) {
      const who = nameOf(r.o);
      for (const [k, n] of Object.entries(r.left || {})) joins[k] = (joins[k] || 0) + n;
      for (const [speed, s] of Object.entries(r.res)) {
        for (const [k, n] of Object.entries(s.base)) { const bb = bases[speed] = bases[speed] || {}; (bb[k] = bb[k] || []).push(who + ' ' + n); }
        const bj = jumps[speed] = jumps[speed] || { base: 0, list: {} }; bj.base = Math.max(bj.base, s.baseJump);
        for (const [name, m] of Object.entries(s.moves)) {
          for (const [k, c] of Object.entries(m.cross)) (((agg[speed] = agg[speed] || {})[name] = agg[speed][name] || {})[k] = agg[speed][name][k] || []).push(`${who}: ${c.poses} poses, worst ${c.most} at ${c.at}s near ${JSON.stringify(c.pt)}`);
          const j = bj.list[name] = bj.list[name] || { jump: 0, at: '' }; if (m.jump > j.jump) { j.jump = m.jump; j.at = who + ' ' + m.jumpAt; }
          if (m.end) console.log('NEVER ENDED', name, who, speed);
        }
      }
    }
  }
  await p.close();
}
await Promise.all(Array.from({ length: pagesN }, worker));
for (const speed of Object.keys(jumps)) {
  console.log(`\n######## at ${speed} metres a second`);
  console.log('the plain one cuts: ' + (Object.entries(bases[speed] || {}).map(([k, l]) => `${k} (${l.length} outfits, e.g. ${l[0]})`).join('; ') || 'nothing') + `   its fastest joint: ${(jumps[speed].base * 100).toFixed(1)} cm in a frame`);
  let kinds = 0; const a = agg[speed] || {};
  for (const name of Object.keys(jumps[speed].list)) {
    const j = jumps[speed].list[name], ks = Object.entries(a[name] || {}).sort();
    const fast = j.jump > Math.max(0.15, jumps[speed].base * 1.5);
    if (!fast && !ks.length) continue;
    console.log('== ' + name + (fast ? `   JUMP ${(j.jump * 100).toFixed(1)} cm in a frame (${j.at})` : ''));
    for (const [k, list] of ks) { kinds++; console.log('   ' + k + '  (' + list.length + ' outfits)'); for (const l of list.slice(0, lines)) console.log('        ' + l); }
  }
  console.log(kinds + ' kinds of crossing in ' + Object.keys(a).length + ' moves');
}
console.log('joins as built, counted by piercing: ' + JSON.stringify(joins));
await b.close();
