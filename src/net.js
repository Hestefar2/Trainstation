// Joining and talking. The host's phone runs the game; guests send input and receive positions.
import {joinRoom,getRelaySockets} from 'trystero';
export const MAX=12;
const APP='trainstation-party-game/connection-test-1';
export function connect(code,isHost,on){
  const cfg={appId:APP};
  if(window.__TEST_RELAYS__)cfg.relayConfig={urls:window.__TEST_RELAYS__}; // only set by the automatic tests
  const room=joinRoom(cfg,'room-'+code);
  const welcome=room.makeAction('welcome'),input=room.makeAction('input'),state=room.makeAction('state');
  let hostPeer=null,hostUser=null,busy=false,blocked=false;
  const quiet=p=>Promise.resolve(p).catch(()=>{});
  const offs=[];
  if(isHost){
    offs.push(room.onUserJoin(({userId})=>{const slot=on.guestJoined(userId);quiet(welcome.send({slot},{target:userId}));},{replay:true}));
    offs.push(room.onUserLeave(({userId})=>on.guestLeft(userId)));
    offs.push(input.onMessage((m,{userId})=>on.input(userId,m)));
  }else{
    offs.push(welcome.onMessage((m,{userId,peerId})=>{hostUser=userId;hostPeer=peerId;on.welcome(m.slot);}));
    offs.push(state.onMessage((m,{userId})=>{if(userId===hostUser)on.state(m);}));
    offs.push(room.onUserLeave(({userId})=>{if(userId===hostUser){hostUser=hostPeer=null;on.hostLeft();}}));
  }
  offs.push(room.onError(e=>{if(e.code==='peer-connect-failed')blocked=true;}));
  return{
    sendState(m){if(busy||!Object.keys(room.getPeers()).length)return;busy=true;quiet(state.send(m)).then(()=>busy=false);},
    sendInput(m){if(hostUser)quiet(input.send(m,{target:hostUser}));},
    blocked:()=>blocked,
    relayUp:()=>Object.values(getRelaySockets()).some(s=>s.readyState===1),
    async info(){
      const peers=room.getPeers(),id=hostPeer||Object.keys(peers)[0];if(!id||!peers[id])return null;
      const out={ping:null,path:'?'};
      try{out.ping=Math.round(await Promise.race([room.ping(id),new Promise((_,n)=>setTimeout(n,2500))]));}catch{}
      try{const st=await peers[id].connection.getStats();let pair;st.forEach(s=>{if(s.type==='transport'&&s.selectedCandidatePairId)pair=st.get(s.selectedCandidatePairId);});
        if(!pair)st.forEach(s=>{if(s.type==='candidate-pair'&&s.nominated&&s.state==='succeeded')pair=s;});
        if(pair){const l=st.get(pair.localCandidateId),r=st.get(pair.remoteCandidateId);out.path=[l,r].some(c=>c?.candidateType==='srflx'||c?.candidateType==='relay')?'INTERNET':'WIFI';}}catch{}
      return out;
    },
    leave(){offs.forEach(f=>f());return quiet(room.leave());}
  };
}
