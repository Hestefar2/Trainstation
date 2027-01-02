// Puts a page together as one file: node models/viewer/build.mjs <trees | lobby | town> <out.html>
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), img = {}, [, , which, out] = process.argv;
const PAGE = { trees: ['viewer.js', 'page.html', ['../trees/textures', 'textures']], lobby: ['lobby-page.js', 'lobby-page.html', ['../trees/textures', '../lobby/textures', 'textures', 'textures-lobby']],
  town: ['lobby-page.js', 'lobby-page.html', ['../trees/textures', '../lobby/textures', 'textures', 'textures-lobby', 'textures-town']] }[which];
for (const d of PAGE[2]) for (const f of fs.readdirSync(path.join(here, d))) if (f.endsWith('.png')) img[f.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(path.join(here, d, f)).toString('base64');
const r = await build({ entryPoints: [path.join(here, PAGE[0])], bundle: true, minify: true, format: 'esm', target: ['es2022', 'safari16'], write: false,
  plugins: [{ name: 'images', setup(b) { b.onResolve({ filter: /three\.module\.js$/ }, (a) => b.resolve('three', { resolveDir: here, kind: a.kind })); b.onResolve({ filter: /^\.\/set\.js$/ }, () => ({ path: path.join(here, `set-${which}.js`) })); b.onResolve({ filter: /images\.js$/ }, () => ({ path: 'images', namespace: 'img' })); b.onLoad({ filter: /.*/, namespace: 'img' }, () => ({ contents: 'export default ' + JSON.stringify(img) })); } }] });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.writeFileSync(out, fs.readFileSync(path.join(here, PAGE[1]), 'utf8').replace('/*CODE*/', () => js));
