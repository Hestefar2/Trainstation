// Pictures of the page on an iPhone 15 sized screen: node models/viewer/shots.mjs <page.html> <out folder>
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => window.__view);
const shot = async (n) => { await p.waitForTimeout(150); await p.screenshot({ path: `${process.argv[3]}/${n}.png` }); };
for (const k of ['fir', 'young-fir', 'linden', 'bent-linden', 'birch']) { await p.evaluate((k) => window.__view.press(k), k); for (const y of [0.4, 2.5, 4.5]) { await p.evaluate((y) => window.__view.yaw(y), y); await shot(`${k}-${y}`); } await p.evaluate(() => window.__view.press('black')); await shot(k + '-black'); await p.evaluate(() => window.__view.press('black')); }
await p.evaluate(() => { window.__view.press('all'); window.__view.yaw(0.4); }); await shot('all');
await p.evaluate(() => window.__view.press('place')); await shot('place');
console.log(await p.evaluate(() => { const n = []; window.__view.place.traverse((o) => o.isSkinnedMesh && n.push(o.geometry.index.count / 3)); return 'travellers: ' + n; }));
console.log(await p.evaluate(() => Object.fromEntries(Object.entries(window.__view.trees).map(([k, t]) => [k, t.triangles])))); await b.close();
