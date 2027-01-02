// Pictures of the page on an iPhone 15 sized screen: node models/viewer/shots.mjs <page.html> <out folder>
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => window.__view);
const shot = async (n) => { await p.waitForTimeout(150); await p.screenshot({ path: `${process.argv[3]}/${n}.png` }); };
const kinds = ['fir', 'young-fir', 'linden', 'bent-linden', 'birch', 'swept-birch'];
for (const k of kinds) { await p.evaluate((k) => window.__view.press(k), k); for (const y of [0.4, 2.5, 4.5]) { await p.evaluate((y) => window.__view.yaw(y), y); await shot(`${k}-${y}`); } }
await p.evaluate(() => { window.__view.press('all'); window.__view.yaw(0.4); }); await shot('all');
await p.evaluate(() => window.__view.press('place')); await shot('place'); await p.evaluate(() => window.__view.press('black')); await shot('blocked'); await p.evaluate(() => window.__view.press('black'));
await p.evaluate(() => window.__view.tryWalk(-1.95, -1.1)); await shot('behind');
console.log(await p.evaluate(() => Object.fromEntries(Object.entries(window.__view.trees).map(([k, t]) => [k, [t.triangles, +t.height.toFixed(2), +(t.height / 1.65).toFixed(2), +t.solid.r.toFixed(2), +(t.solid.r * 2 / 1.65).toFixed(2)].join(' ')]))));
await b.close();
