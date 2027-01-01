// The 3D station platform and the characters. Low resolution on purpose (N64 look).
import * as T from 'three';
export const COLORS=[0xd8432f,0x2f6fd8,0x3fa64a,0xf0b429,0x9b4fd0,0xf07f2a,0x2fb8b0,0xe86aa6,0x8a5a34,0xe9e2d0,0x4a4f63,0x9ccc3c];
export const LIMIT={x:5.2,z:15};
function tex(size,paint,rx=1,ry=1){
  const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t;
}
const speck=(g,s,base,d)=>{for(let y=0;y<s;y++)for(let x=0;x<s;x++){const n=(Math.random()-.5)*d;g.fillStyle=`rgb(${base.map(v=>v+n|0)})`;g.fillRect(x,y,1,1);}};
export function makeWorld(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const scene=new T.Scene();scene.background=new T.Color(0x8fc4e8);scene.fog=new T.Fog(0x8fc4e8,18,46);
  const cam=new T.PerspectiveCamera(58,.5,.1,80);
  scene.add(new T.HemisphereLight(0xffffff,0x8a7a66,2.2));
  const sun=new T.DirectionalLight(0xfff0cc,1.6);sun.position.set(6,10,4);scene.add(sun);
  const lam=(map,color=0xffffff)=>new T.MeshLambertMaterial({map,color});
  const add=(g,m,x,y,z,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
  const tiles=tex(32,(g,s)=>{speck(g,s,[196,178,150],26);g.fillStyle='#8d7a62';g.fillRect(0,0,s,1);g.fillRect(0,0,1,s);},8,24);
  const grass=tex(32,(g,s)=>speck(g,s,[98,160,72],40),14,26);
  const wood=tex(32,(g,s)=>{speck(g,s,[140,88,46],20);g.fillStyle='#6d4322';for(let i=0;i<s;i+=8)g.fillRect(0,i,s,1);});
  const brick=tex(32,(g,s)=>{speck(g,s,[170,84,62],24);g.fillStyle='#d8c0a4';for(let i=0;i<s;i+=8){g.fillRect(0,i,s,1);for(let k=(i/8%2)*8;k<s;k+=16)g.fillRect(k,i,1,8);}},10,2);
  const train=tex(64,(g,s)=>{speck(g,s,[52,104,84],12);g.fillStyle='#efdca0';g.fillRect(0,34,s,4);g.fillStyle='#2b2f3a';g.fillRect(6,10,20,18);g.fillRect(38,10,20,18);g.fillStyle='#a8d4e8';g.fillRect(8,12,16,7);g.fillRect(40,12,16,7);},5,1);
  add(box(60,.2,90),lam(grass),0,-1.1,0);
  add(box(12,1,34),lam(tiles),0,-.5,0);
  const gold=new T.MeshLambertMaterial({color:0xf0c040});add(box(.3,.04,34),gold,-5.6,.02,0);
  const steel=new T.MeshLambertMaterial({color:0x8a8f98});
  for(const x of[-7.3,-9])add(box(.15,.15,80),steel,x,-.85,0);
  const sleepers=new T.InstancedMesh(box(3,.1,.4),lam(wood),60);
  for(let i=0;i<60;i++)sleepers.setMatrixAt(i,new T.Matrix4().makeTranslation(-8.1,-.98,i*1.3-39));scene.add(sleepers);
  for(const z of[-11,2,15]){add(box(2.6,2.7,12),lam(train),-8.1,.9,z);add(box(2.4,.3,11.6),new T.MeshLambertMaterial({color:0x3a3f4c}),-8.1,2.4,z);}
  add(box(.6,5,34),lam(brick),6.3,2,0);
  const green=new T.MeshLambertMaterial({color:0x2f5d4a});
  for(const z of[-14,-7,0,7,14]){add(new T.CylinderGeometry(.16,.2,4,6),green,4.6,2,z);add(box(3.4,.16,.3),green,4.6,4,z);}
  add(box(3.6,.15,34),lam(wood,0xd8a070),4.7,4.15,0);
  for(const z of[-10.5,-3.5,3.5,10.5]){add(box(.7,.12,2.4),lam(wood),5.4,.55,z);add(box(.12,.7,2.4),lam(wood),5.75,.95,z);add(box(.5,.5,.15),steel,5.4,.25,z-.9);add(box(.5,.5,.15),steel,5.4,.25,z+.9);}
  const trees=new T.InstancedMesh(new T.ConeGeometry(1.5,4,6),new T.MeshLambertMaterial({color:0x3c7a3c}),24);
  for(let i=0;i<24;i++)trees.setMatrixAt(i,new T.Matrix4().makeTranslation(-13-(i%3)*3,1,i*3-36));scene.add(trees);

  // characters
  const gBody=new T.CylinderGeometry(.26,.42,.75,7),gHead=new T.IcosahedronGeometry(.36,1),gLeg=box(.2,.32,.26),gHat=new T.CylinderGeometry(.26,.3,.24,7),gBrim=new T.CylinderGeometry(.46,.46,.05,8),gHand=new T.IcosahedronGeometry(.13,0),gShadow=new T.CircleGeometry(.45,8).rotateX(-Math.PI/2);
  const face=tex(32,(g,s)=>{g.fillStyle='#f2c79c';g.fillRect(0,0,s,s);g.fillStyle='#241810';g.fillRect(4,13,3,6);g.fillRect(11,13,3,6);g.fillStyle='#a8483c';g.fillRect(6,22,6,2);});
  const skin=new T.MeshLambertMaterial({color:0xf2c79c}),dark=new T.MeshLambertMaterial({color:0x3a2a22}),eye=new T.MeshBasicMaterial({color:0x1c120c}),sh=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3});
  function label(n,c){
    const k=document.createElement('canvas');k.width=32;k.height=16;const g=k.getContext('2d');g.font='bold 14px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#22140c';g.strokeText(n,16,13);g.fillStyle='#fff';g.fillText(n,16,13);
    const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k)}));s.scale.set(1,.5,1);return s;
  }
  const actors=new Map();
  function actor(slot){
    const root=new T.Group(),man=new T.Group();root.add(man);scene.add(root);
    const m=new T.MeshLambertMaterial({color:COLORS[slot]});
    add(gBody,m,0,.68,0,man);add(gHead,skin,0,1.32,0,man);add(gHat,m,0,1.72,0,man);add(gBrim,m,0,1.6,0,man);
    add(box(.07,.12,.05),eye,-.13,1.36,.34,man);add(box(.07,.12,.05),eye,.13,1.36,.34,man);
    const L=add(gLeg,dark,-.16,.17,0,man),R=add(gLeg,dark,.16,.17,0,man),A=add(gHand,skin,-.46,.72,0,man),B=add(gHand,skin,.46,.72,0,man);
    add(gShadow,sh,0,.03,0,root);const l=label(String(slot+1));l.position.y=2.25;root.add(l);
    const a={root,man,L,R,A,B,t:0,x:0,z:0,d:0,hop:0,fresh:true};actors.set(slot,a);return a;
  }
  // ring on the floor where the player tapped
  const ring=new T.Mesh(new T.RingGeometry(.28,.46,10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe070,fog:false}));ring.visible=false;scene.add(ring);
  const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);let beat=0;
  let w=0,h=0;
  const resize=()=>{w=innerWidth;h=innerHeight;const H=420;r.setPixelRatio(1);r.setSize(Math.round(H*w/h),H,false);cam.aspect=w/h;cam.updateProjectionMatrix();};
  addEventListener('resize',resize);resize();
  let spin=0;
  return{actors,
    floorAt(px,py){ray.setFromCamera(new T.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),cam);return ray.ray.intersectPlane(floor,new T.Vector3());},
    screenAt(x,z){const v=new T.Vector3(x,0,z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];},
    mark(p){ring.visible=!!p;if(p)ring.position.set(p.x,.04,p.z);},
    render(players,me,dt){
      for(const[s,a]of actors)if(!players.has(s)){scene.remove(a.root);actors.delete(s);}
      for(const[s,p]of players){
        const a=actors.get(s)||actor(s),k=a.fresh?1:1-Math.exp(-dt*12);a.fresh=false;
        a.x+=(p.x-a.x)*k;a.z+=(p.z-a.z)*k;
        let dd=(p.d-a.d)%(Math.PI*2);if(dd>Math.PI)dd-=Math.PI*2;if(dd<-Math.PI)dd+=Math.PI*2;a.d+=dd*k;
        if(p.h!==a.seen){if(a.seen!==undefined)a.hop=.001;a.seen=p.h;}
        if(a.hop>0){a.hop+=dt*2.2;if(a.hop>=1)a.hop=0;}
        a.t+=dt*(p.m?11:2);const sw=p.m?Math.sin(a.t)*.28:0;
        a.L.position.z=sw;a.R.position.z=-sw;a.A.position.z=-sw;a.B.position.z=sw;
        a.man.position.y=Math.sin(a.hop*Math.PI)*1.3+(p.m?Math.abs(Math.sin(a.t))*.06:0);
        a.root.position.set(a.x,0,a.z);a.man.rotation.y=a.d;
      }
      beat+=dt*7;ring.scale.setScalar(1+Math.sin(beat)*.18);
      const a=actors.get(me);
      if(a){const tx=a.x*.75,tz=a.z;cam.position.lerp(new T.Vector3(tx,5.2,tz+7.5),1-Math.exp(-dt*6));cam.lookAt(cam.position.x,.6,cam.position.z-7.5);}
      else{spin+=dt*.12;cam.position.set(Math.sin(spin)*2.5,3.4,13);cam.lookAt(-1.5,1.2,-4);}
      r.render(scene,cam);
    }};
}
