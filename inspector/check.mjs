// Holds the 3D particular against the numbers of the Form. Serve the repository folder with any web server, then:
//   node inspector/check.mjs http://localhost:8000/inspector/index.html
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:8000/inspector/index.html';
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.goto(url);
const { m, F } = await page.evaluate(async () => {
  const [{ measure }, { FORM }] = await Promise.all([import('./inspector.js'), import('./form.js')]);
  return { m: measure(), F: FORM };
});
await browser.close();
const rows = [
  ['B1 height, as a share of a traveller', m.tall, F.tall],
  ['cap, share of his height', m.shares.cap, F.shares.cap], ['head, share of his height', m.shares.head, F.shares.head],
  ['trunk, share of his height', m.shares.trunk, F.shares.trunk], ['legs, share of his height', m.shares.legs, F.shares.legs],
  ['B2 belly, share of his height across', m.belly, F.belly], ['B2 the belly sits at this share of his height', m.bellyAt, 0.5],
  ['B3 shoulders, share of the belly', m.shoulders, F.shoulders], ['B4 one leg, share of the belly', m.leg, F.leg],
];
let bad = 0;
for (const [what, is, form] of rows) {
  const ok = Math.abs(is - form) <= 0.02; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'OFF '} ${what}: ${is.toFixed(3)} (Form: ${form.toFixed(3)})`);
}
const past = m.moustachePastJaw > 0.05; if (!past) bad++;
console.log(`${past ? 'ok  ' : 'OFF '} H3 each moustache tip goes ${(m.moustachePastJaw * 100).toFixed(0)} cm past the side of his jaw`);
process.exit(bad ? 1 : 0);
