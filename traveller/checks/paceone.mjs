// One case of the walk and run check (pacecut.mjs names the case where it finds something), to see what happens in it.
//   node paceone.mjs '{"head":"head_hair","face":"face_freckles","top":"top_coat","legs":"legs_skirt"}' <speed> <case>
//        prints every frame in which something cuts, with the place in his own space.
//   ... <case> <seconds> [picture.png] [sides, radians round him: 0 is from in front] [from this height] [to this height]
//        makes a picture of that moment, and prints what the Runner has him doing.
//   DETAIL='skirt x torso' also names the triangles that cut.    FIRST=3 plays the cases from 3 up to this one on the same traveller.
import { chromium, PAGES } from './outfits.mjs';
const [o, speed, only, shot = '', out = 'paceone.png', yaws = '0,-1.57,3.14,1.57', y0 = '-0.05', y1 = '1.85'] = process.argv.slice(2);
const n = yaws.split(',').length;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 400 * n, height: 560 }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log('ERR', String(e)));
await p.goto(PAGES + 'pacecut.html?speed=' + speed + '&only=' + only + (process.env.FIRST ? '&first=' + process.env.FIRST : '') + (shot ? '&shot=' + shot + '&yaws=' + yaws + '&y0=' + y0 + '&y1=' + y1 : '') + (process.env.DETAIL ? '&detail=' + encodeURIComponent(process.env.DETAIL) : '') + '&o=' + encodeURIComponent('[' + o + ']'));
await p.waitForFunction('window.result', null, { timeout: 120000 });
if (shot) { await p.screenshot({ path: out }); const d = await p.evaluate('window.dump'); const who = d.who.concat(d.ring || []); delete d.who; delete d.ring; console.log(out, 'at', await p.evaluate('window.shotAt'), JSON.stringify(d)); for (const w of who) console.log('   ' + w); }
else for (const l of await p.evaluate('window.trace')) if (l[2]) console.log(l.join('  '));
await b.close();
