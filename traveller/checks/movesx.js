// moves.js with some of its inner parts handed out too, for a check that needs them.
export async function loadMoves(extra = 'shellOf, FRAMES, findChest, findPieces, SLICE, pushOut, PIECES') {
  let src = await (await fetch('../moves.js?' + Date.now())).text();
  src = src.replace(/from '\.\//g, "from '" + location.origin + "/") + '\nexport { ' + extra + ' };\n';
  return import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
}
