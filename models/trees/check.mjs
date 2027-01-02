// Holds the trees against G3, G6 and the walking: node models/trees/check.mjs <built page.html>
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => window.__view);
console.log(await p.evaluate(() => window.__view.check()));
const walks = [[-1.9, 5.6], [-1.95, 1.75], [2.15, 2.2], [2.9, -0.6], [-2.1, -4.3], [1.95, -4.2], [-1.95, 0.2], [0.1, 1.9], [2.0, 0.9], [-2.8, -1.3], [0, 5.5]];
await p.evaluate(() => window.__view.press('place'));
for (const [x, z] of walks) console.log([x, z], await p.evaluate(([x, z]) => window.__view.tryWalk(x, z), [x, z]));
await b.close();
