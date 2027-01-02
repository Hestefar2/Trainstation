// run.js with some of its constants set to other values, to try them out.  set=DASH_SPINE:0.1,DASH_ARM:0.9
export async function loadRun(set) {
  if (!set) return import('../run.js');
  let src = await (await fetch('../run.js?' + Date.now())).text();
  for (const pair of set.split(',')) {
    const [name, value] = pair.split(':'); const re = new RegExp('\\b' + name + ' = -?[0-9.]+');
    if (!re.test(src)) throw new Error('no constant ' + name);
    src = src.replace(re, name + ' = ' + value);
  }
  src = src.replace(/from '\.\//g, "from '" + location.origin + "/");
  return import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
}
