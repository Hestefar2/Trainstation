import qrcode from 'qrcode-generator';
import atlas from './atlas.json';
import {makeWorld,LIMIT} from './world.js';
import {connect,MAX} from './net.js';
const LETTERS='BCDFGHJKLMNPQRSTVWXZ';
const $=i=>document.getElementById(i),ui=$('ui'),g=ui.getContext('2d'),world=makeWorld($('game'));
const art=new Image();art.src='ui.png';
// Two fixed, hand-placed layouts: a short one (about 9:16) and a tall one (about 9:19.5).
const W=270;let H=480,tall=false;
const LAY={false:{title:16,host:150,join:222,note:410,card:88,box:8,foot:362,slots:112,keys:184},true:{title:48,host:230,join:306,note:510,card:128,box:40,foot:460,slots:160,keys:236}};
let L=LAY[false];
function fit(){
  tall=innerHeight/innerWidth>1.95;H=tall?585:480;L=LAY[tall];ui.width=W;ui.height=H;
  const s=Math.min(innerWidth/W,innerHeight/H);ui.style.width=W*s+'px';ui.style.height=H*s+'px';
}
addEventListener('resize',fit);fit();
let hits=[];
const pic=(n,x,y,hit)=>{const s=atlas.s[n];g.drawImage(art,s[0],s[1],s[2],s[3],x,y,s[2],s[3]);if(hit)hits.push([x,y,s[2],s[3],hit]);};
function write(f,t,cx,y){const s=atlas.s[f],w=atlas.w[f],step=f==='big'?w-4:w-2;let x=Math.round(cx-(t.length-1)*step/2-w/2);
  for(const c of t){const i=atlas.ch.indexOf(c);if(i>=0)g.drawImage(art,s[0]+i*w,s[1],w,s[3],x,y,w,s[3]);x+=step;}}

let screen='title',code='',typed='',net=null,host=false,me=-1,note='',showCode=false,qr=null,since=0,lastState=0,stats=null,fps=0;
const players=new Map(),slots=new Map(); // slot -> player, userId -> slot
let goal=null,hops=0; // goal: the spot on the floor this player tapped
const store={get:k=>{try{return sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};
const spot=s=>({x:(s%4)*2-3,z:Math.floor(s/4)*2-2,d:0,m:0,h:0,to:null});
const clamp=(x,z)=>({x:Math.max(-LIMIT.x,Math.min(LIMIT.x,x)),z:Math.max(-LIMIT.z,Math.min(LIMIT.z,z))});
const makeQr=()=>{const q=qrcode(0,'L');q.addData(location.origin+location.pathname+'#'+code);q.make();return q;};
const free=()=>{for(let i=0;i<MAX;i++)if(!players.has(i))return i;return-1;};

function startHost(c){
  host=true;code=c||Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>LETTERS[n%20]).join('');
  store.set('host',code);qr=makeQr();players.clear();slots.clear();me=0;goal=null;players.set(0,spot(0));screen='play';showCode=true;note='';
  net=connect(code,true,{
    guestJoined(u){let s=slots.get(u);if(s===undefined||(players.has(s)&&players.get(s).who!==u)){s=free();
        if(s<0){const b=[...players].reverse().find(([,p])=>p.bot);if(!b)return-1;s=b[0];}}
      slots.set(u,s);players.set(s,{...spot(s),who:u});return s;},
    guestLeft(u){const s=slots.get(u);if(players.get(s)?.who===u)players.delete(s);},
    input(u,m){const p=players.get(slots.get(u));if(!p||p.who!==u||!Array.isArray(m))return;p.to=Array.isArray(m[0])?clamp(Number(m[0][0])||0,Number(m[0][1])||0):null;p.h=(Number(m[1])||0)&255;}
  });
}
function startJoin(c){
  host=false;code=c;me=-1;goal=null;players.clear();screen='wait';note='';since=performance.now();qr=makeQr();showCode=false;
  net=connect(code,false,{
    welcome(s){if(s<0){note='full';return;}me=s;screen='play';note='';lastState=performance.now();},
    hostLeft(){note='left';},
    state(m){lastState=performance.now();note='';const seen=new Set();
      for(const[s,x,z,d,mv,h]of m){seen.add(s);const p=players.get(s)||spot(s);p.x=x;p.z=z;p.d=d;p.m=mv;p.h=h;players.set(s,p);}
      for(const s of[...players.keys()])if(!seen.has(s))players.delete(s);}
  });
}
async function exit(){
  store.set('host',null);history.replaceState(null,'',location.pathname);
  const n=net;net=null;players.clear();me=-1;screen='title';typed='';stats=null;goal=null;await n?.leave();
}
const bots=()=>{let s;while((s=free())>=0)players.set(s,{...spot(s),bot:true,next:0});};

// touch
const at=e=>{const r=ui.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
let lock=null;
const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen');}catch{}};
addEventListener('pointerdown',e=>{
  e.preventDefault();awake();const[x,y]=at(e);
  for(const[a,b,w,h,f]of[...hits].reverse())if(x>=a&&x<a+w&&y>=b&&y<b+h){f();return;}
  if(screen==='play'&&!showCode){const t=world.floorAt(e.clientX,e.clientY);if(t){goal=clamp(t.x,t.z);world.mark(goal);}}
},{passive:false});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&net)awake();});

// the host's phone moves everyone
function simulate(dt,now){
  const p0=players.get(me);if(p0){p0.to=goal;p0.h=hops&255;}
  for(const p of players.values()){
    if(p.bot&&now>p.next){p.next=now+1500+Math.random()*3000;p.to=clamp(p.x+(Math.random()-.5)*9,p.z+(Math.random()-.5)*9);if(Math.random()<.3)p.h=p.h+1&255;}
    const dx=p.to?p.to.x-p.x:0,dz=p.to?p.to.z-p.z:0,far=Math.hypot(dx,dz),step=dt*4.5;
    p.m=far>.05?1:0;
    if(p.m){const k=Math.min(1,step/far);p.x+=dx*k;p.z+=dz*k;p.d=Math.atan2(dx,dz);}
  }
}
const r2=v=>Math.round(v*100)/100;
let lastInput='',beat=0;
setInterval(()=>{
  if(!net)return;
  if(host)net.sendState([...players].map(([s,p])=>[s,r2(p.x),r2(p.z),r2(p.d),p.m,p.h]));
  else{const m=[goal&&[r2(goal.x),r2(goal.z)],hops&255],k=JSON.stringify(m);if(k!==lastInput||++beat>15){lastInput=k;beat=0;net.sendInput(m);}}
},66);
setInterval(async()=>{const n=net;if(!n||screen!=='play')return;const s=await n.info();if(net===n)stats=s;},2000);

function message(a,b){pic('box',7,L.foot-66);write('ink',a,133,L.foot-58);if(b)write('ink',b,133,L.foot-40);}
function draw(now){
  g.clearRect(0,0,W,H);hits=[];
  if(!art.complete)return;
  if(screen==='title'){
    pic('title',13,L.title);pic('host',31,L.host,()=>startHost());pic('join',31,L.join,()=>{typed='';screen='type';});
    pic('box',7,L.note);write('ink','2-12 PHONES, ONE ROOM',133,L.note+8);write('ink','ONE HOSTS, THE REST JOIN',133,L.note+25);
  }else if(screen==='type'){
    pic('box',7,L.box+(tall?40:20));write('ink','TYPE THE CODE FROM',133,L.box+(tall?48:28));write('ink','THE HOST\'S PHONE',133,L.box+(tall?65:45));
    for(let i=0;i<4;i++){pic('slot',27+i*55,L.slots);if(typed[i])write('big',typed[i],51+i*55,L.slots+9);}
    [...LETTERS].forEach((c,i)=>{const x=11+(i%5)*50,y=L.keys+Math.floor(i/5)*49;pic('key',x,y,()=>{if(typed.length<4)typed+=c;});write('big',c,x+22,y+2);});
    const y=L.keys+200;pic('back',8,y+6,()=>{screen='title';});pic('del',78,y,()=>{typed=typed.slice(0,-1);});
    if(typed.length===4)pic('go',156,y,()=>startJoin(typed));
  }else if(screen==='wait'){
    pic('title',13,L.title);const t=(now-since)/1000;
    if(note==='full')message('THIS ROOM IS FULL','12 PLAYERS IS THE MOST');
    else if(net.blocked())message('THIS WIFI MAY BLOCK PHONES','TRY A HOTSPOT');
    else if(t>12&&!net.relayUp())message('NO INTERNET CONNECTION','NEEDED ONLY TO JOIN');
    else if(t>25)message('CAN\'T FIND ROOM '+code,'IS THE HOST\'S SCREEN ON?');
    else message('LOOKING FOR ROOM '+code,'.'.repeat(1+Math.floor(t*2)%3));
    pic('back',100,L.foot,exit);
  }else{
    pic('box',7,L.box);write('ink','ROOM '+code+'   '+players.size+'/12',133,L.box+8);
    write('ink',stats?(stats.ping??'?')+' MS  '+stats.path+'  '+fps+' FPS':fps+' FPS',133,L.box+25);
    const y=L.box+56;pic('back',8,y,exit);pic('qr',192,y,()=>{showCode=!showCode;});
    if(host&&!showCode)pic('bots',94,y,bots);
    if(showCode){
      pic('card',7,L.card+18,()=>{showCode=false;});write('ink','SCAN WITH THE CAMERA',133,L.card+28);
      const n=qr.getModuleCount(),k=Math.floor(190/(n+8)),q=(n+8)*k,x=Math.round(133-q/2),yy=L.card+46;
      g.fillStyle='#fff';g.fillRect(x,yy,q,q);g.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))g.fillRect(x+(c+4)*k,yy+(r+4)*k,k,k);
      write('big',code,133,L.card+242);write('ink','TAP TO PLAY',133,L.card+284);
    }else{
      if(!host&&note==='left')message('THE HOST LEFT','WAITING FOR THEM...');
      else if(!host&&now-lastState>3000)message('THE HOST IS PAUSED','WAITING...');
      pic('hop',182,H-98,()=>{hops++;});
    }
  }
}
let last=performance.now(),frames=0,mark=last;
function loop(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;frames++;if(now-mark>1000){fps=Math.round(frames*1000/(now-mark));frames=0;mark=now;}
  if(host&&net)simulate(dt,now);
  if(goal&&players.has(me)){const p=players.get(me);if(Math.hypot(goal.x-p.x,goal.z-p.z)<.15)world.mark(null);}
  if(!goal)world.mark(null);
  world.render(players,me,dt);draw(now);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
const link=location.hash.slice(1).toUpperCase(),again=store.get('host');
if(/^[A-Z]{4}$/.test(link))startJoin(link);else if(again)startHost(again);
addEventListener('hashchange',()=>{const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(c)&&c!==code)location.reload();});
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__game={players,world,get me(){return me},get code(){return code},get screen(){return screen},get stats(){return stats},get fps(){return fps},get note(){return note}};
