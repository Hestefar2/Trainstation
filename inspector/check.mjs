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
  ['B1 height, as a share of a traveller', m.tall, F.tall], ['B1 from elbow to elbow, share of his height', m.wide, F.wide],
  ['cap, share of his height', m.shares.cap, F.shares.cap], ['head, share of his height', m.shares.head, F.shares.head],
  ['trunk, share of his height', m.shares.trunk, F.shares.trunk], ['legs, share of his height', m.shares.legs, F.shares.legs],
  ...Object.keys(F.stance.line).map((part) => [`B2 stance, ${part} forward of his ankles, metres`, m.line[part], F.stance.line[part]]),
  ['H1 head tipped back, radians', m.head.back, F.stance.headBack], ['H1 head tilted, radians', m.head.tilt, F.stance.headTilt],
];
let bad = 0;
for (const [what, is, form] of rows) {
  const ok = Math.abs(is - form) <= 0.02; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'OFF '} ${what}: ${is.toFixed(3)} (Form: ${form.toFixed(3)})`);
}
process.exit(bad ? 1 : 0);
