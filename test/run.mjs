import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {WebSocketServer} from 'ws';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const root=path.resolve('docs'),types={html:'text/html',js:'text/javascript',png:'image/png',webmanifest:'application/manifest+json'};
http.createServer((q,r)=>{const f=path.join(root,q.url.split(/[?#]/)[0].replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[f.split('.').pop()]});fs.createReadStream(f).pipe(r);}).listen(8123);
// minimal local stand-in for a public Nostr relay
const subs=new Map();new WebSocketServer({port:8124}).on('connection',w=>{subs.set(w,new Map());w.on('close',()=>subs.delete(w));w.on('message',d=>{const[t,a,...f]=JSON.parse(d);if(t==='REQ')subs.get(w).set(a,f),w.send(JSON.stringify(['EOSE',a]));else if(t==='CLOSE')subs.get(w).delete(a);else if(t==='EVENT'){w.send(JSON.stringify(['OK',a.id,true,'']));for(const[s,m]of subs)for(const[id,fs]of m)if(fs.some(f=>(!f.kinds||f.kinds.includes(a.kind))&&Object.entries(f).every(([k,v])=>k[0]!=='#'||a.tags.some(t=>t[0]===k.slice(1)&&v.includes(t[1])))))s.send(JSON.stringify(['EVENT',id,a]));}});});
const N=Number(process.argv[2]||4),b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const errs=[];
const open=async(hash='',vp={width:390,height:664})=>{const c=await b.newContext({viewport:vp,hasTouch:true});await c.addInitScript(()=>{window.__TEST_RELAYS__=['ws://localhost:8124'];});const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto('http://localhost:8123/'+hash);await p.waitForTimeout(700);return p;};
const G=(p,f)=>p.evaluate(f);
const tap=(p,x,y)=>p.evaluate(([x,y])=>{const r=document.getElementById('ui').getBoundingClientRect(),u=document.getElementById('ui');const o={clientX:r.left+x*r.width/u.width,clientY:r.top+y*r.height/u.height,pointerId:1,bubbles:true,cancelable:true};window.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',o));},[x,y]);
const until=async(l,f,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f()){console.log('PASS',l,Date.now()-t+'ms');return true;}await new Promise(r=>setTimeout(r,200));}console.log('FAIL',l);process.exitCode=1;};
const h=await open();await h.screenshot({path:'test/title.png'});await tap(h,135,178);await h.waitForTimeout(600);await h.screenshot({path:'test/code.png'});
const code=await G(h,()=>__game.code);console.log('room',code);
const gs=[];
// first guest types the code on a tall phone, the rest use the QR link
const g1=await open('',{width:390,height:844});await g1.screenshot({path:'test/title-tall.png'});await tap(g1,135,334);await g1.waitForTimeout(200);
for(const c of code){const i='BCDFGHJKLMNPQRSTVWXZ'.indexOf(c);await tap(g1,35+(i%5)*50,258+Math.floor(i/5)*49);await g1.waitForTimeout(150);}
await g1.screenshot({path:'test/type-tall.png'});await tap(g1,210,458);gs.push(g1);
for(let i=2;i<N;i++)gs.push(await open('#'+code));
for(const[i,p]of gs.entries())await until('guest '+(i+1)+' joined',()=>G(p,()=>__game.screen==='play'));
const all=[h,...gs];
await until('everyone sees '+N,async()=>(await Promise.all(all.map(p=>G(p,()=>__game.players.size)))).every(n=>n===N));
await tap(h,135,300);
// guest moves and hops; the change must show on another phone
const s=await G(g1,()=>__game.me),last=gs.at(-1),pos=()=>last.evaluate(s=>({...__game.players.get(s)}),s),a=await pos();
const goal=await g1.evaluate(()=>{const p=__game.players.get(__game.me),g={x:p.x+(p.x>0?-2.5:2.5),z:p.z-3},[x,y]=__game.world.screenAt(g.x,g.z);window.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,pointerId:5,bubbles:true,cancelable:true}));return g;});
await g1.waitForTimeout(150);await g1.screenshot({path:'test/tap.png'});
await until('movement reaches another phone',async()=>{const c=await pos();return Math.hypot(c.x-a.x,c.z-a.z)>1;});
await until('walks to the tapped spot and stops',async()=>{const c=await pos();return Math.hypot(c.x-goal.x,c.z-goal.z)<.15&&!c.m;},8000);
await tap(g1,220,525);
await until('hop reaches another phone',async()=>(await pos()).h!==a.h);
if(N<12){await tap(h,135,82);await until('bots fill to 12',()=>last.evaluate(()=>__game.players.size===12));
 const x=await open('#'+code);await until('late guest replaces a bot',()=>G(x,()=>__game.screen==='play'));await x.context().close();}
else{const x=await open('#'+code);await until('13th phone is told the room is full',()=>G(x,()=>__game.note==='full'));await x.context().close();}
await new Promise(r=>setTimeout(r,3000));await h.screenshot({path:'test/play.png'});await g1.screenshot({path:'test/play-tall.png'});
console.log('stats',await G(g1,()=>__game.stats),'fps (software rendering)',await G(h,()=>__game.fps));
const n0=await G(h,()=>__game.players.size);
if(N>2){await last.context().close();await until('leaving is noticed',async()=>(await G(h,()=>__game.players.size))<n0);}
await h.reload();await until('host reload keeps the room',async()=>(await G(h,()=>__game.code))===code);
await until('guests come back after host reload',async()=>{return (await G(h,()=>__game.players.size))>=2&&(await G(g1,()=>__game.note===''&&__game.screen==='play'&&__game.players.size>=2));});
console.log('errors',[...new Set(errs)].slice(0,8));await b.close();process.exit();
