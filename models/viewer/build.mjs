// Puts the trees page together as one file: node models/viewer/build.mjs <out.html>
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), img = {};
for (const d of ['../trees/textures', 'textures']) for (const f of fs.readdirSync(path.join(here, d))) if (f.endsWith('.png')) img[f.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(path.join(here, d, f)).toString('base64');
const r = await build({ entryPoints: [path.join(here, 'viewer.js')], bundle: true, minify: true, format: 'esm', target: ['es2022', 'safari16'], write: false,
  plugins: [{ name: 'images', setup(b) { b.onResolve({ filter: /images\.js$/ }, () => ({ path: 'images', namespace: 'img' })); b.onLoad({ filter: /.*/, namespace: 'img' }, () => ({ contents: 'export default ' + JSON.stringify(img) })); } }] });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.writeFileSync(process.argv[2], fs.readFileSync(path.join(here, 'page.html'), 'utf8').replace('/*CODE*/', () => js));
