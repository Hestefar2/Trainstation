// Which bones differ between a record made with golden.mjs and the run.js in the folder, and by how much.
//   node goldendiff.mjs <record>
import fs from 'fs';
import { chromium, PAGES } from './outfits.mjs';
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
await p.goto(PAGES + 'golden.html'); await p.waitForFunction('window.result', null, { timeout: 300000 });
const r = await p.evaluate('window.result');
const names = await p.evaluate(async () => { const m = await import('../traveller.js'); const t = m.makeTraveller(m.SETS[0]); return t.mesh.skeleton.bones.map((b) => b.name); });
await b.close();
const RUNNER = ['x', 'z', 'facing', 'run', 'step', 'arms', 'lean', 'dip', 'bank', 'still', 'moving'];
const snap = names.length * 7 + 3, frame = snap + RUNNER.length;
const inSnap = (j) => j >= names.length * 7 ? 'where he is' : names[Math.floor(j / 7)] + (j % 7 < 3 ? ' place' : ' turn');
const what = (g, i, n) => {
  if (g === 'steady') return inSnap(i % snap);
  if (i < snap) return inSnap(i);
  if (i === n - 1) return 'count of still updates';
  const j = (i - snap) % frame; return j < snap ? inSnap(j) : 'runner ' + RUNNER[j - snap];
};
const ref = JSON.parse(fs.readFileSync(process.argv[2])); const by = {}; let count = 0;
for (const g of ['moves', 'steady']) for (const k in ref[g]) {
  const a = ref[g][k], c = r[g][k];
  if (!c || c.length !== a.length) { console.log('LENGTH DIFFERS', g, k); continue; }
  if (g === 'steady' ? a.length % snap : (a.length - snap - 1) % frame) console.log('ODD LENGTH', g, k, a.length);
  for (let i = 0; i < a.length; i++) {
    count++; const d = Math.abs(a[i] - c[i]); if (!(d > 0)) continue;
    const name = what(g, i, a.length), e = by[name] = by[name] || { n: 0, most: 0 }; e.n++; e.most = Math.max(e.most, d);
  }
}
console.log('compared', count, 'numbers; bones:', names.join(' '));
const where = {}; for (const g of ["moves", "steady"]) for (const k in ref[g]) { const a = ref[g][k], c = r[g][k]; let n = 0; for (let i = 0; i < a.length; i++) { if (Math.abs(a[i] - c[i]) > 0) { const nm = what(g, i, a.length); if (!nm.startsWith("armL") && !nm.startsWith("armR")) n++; } } if (n) where[g + " " + k] = n; }
console.log("lists with a difference that is not an upper arm:", JSON.stringify(where));
for (const [k, e] of Object.entries(by)) console.log(k.padEnd(24), e.n, 'differ, by at most', e.most.toFixed(4));
if (!Object.keys(by).length) console.log('nothing differs');
