// What every check script in this folder shares: the browser, the address of the pages, and the outfits to try.
// The parts are read from traveller.js, so a new part is tried without anything being changed here.
import { createRequire } from 'module';
import { PARTS } from '../traveller.js';

export const { chromium } = createRequire(import.meta.url)('playwright');
// the `traveller` folder has to be served at this address (see README.md in this folder)
export const PAGES = (process.env.TRAVELLER_URL || 'http://localhost:8766/') + 'checks/';

const of = (slot) => Object.keys(PARTS).filter((k) => PARTS[k].slot === slot);
export const tops = of('top'), legs = of('legs'), heads = of('head'), faces = of('face');
const has = (list, key) => (list.includes(key) ? key : list[0]);

// The outfits a check runs on:
//   legs     every top with every legs part
//   heads    every top with every head
//   sets     a few whole outfits, so that every top, legs part and head is in one of them
//   skirts   every top with every skirt            coat   the long coat with every legs part
export function outfits(mode) {
  const all = [];
  const face = has(faces, 'face_freckles');
  if (mode === 'legs') for (const t of tops) for (const l of legs) all.push({ head: heads[0], face, top: t, legs: l });
  else if (mode === 'heads') for (const t of tops) for (const h of heads) all.push({ head: h, face: has(faces, 'face_beard'), top: t, legs: has(legs, 'legs_capri') });
  else if (mode === 'skirts') for (const t of tops) for (const l of legs.filter((k) => PARTS[k].tags.is === 'skirt')) all.push({ head: heads[0], face, top: t, legs: l });
  else if (mode === 'coat') for (const l of legs) all.push({ head: heads[0], face, top: has(tops, 'top_coat'), legs: l });
  else if (mode === 'sets') for (let i = 0; i < Math.max(tops.length, legs.length, heads.length); i++) all.push({ head: heads[i % heads.length], face, top: tops[i % tops.length], legs: legs[i % legs.length] });
  else throw new Error(`"${mode}" is not one of: legs, heads, sets, skirts, coat`);
  return all;
}
export const who = (o) => `${o.top.slice(4)}+${o.legs.slice(5)}+${o.head.slice(5)}`;
