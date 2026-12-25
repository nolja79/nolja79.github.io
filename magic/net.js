/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const Net=(()=>{
const NV=2,NID='bytaion-magicrivals-';
const RB=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'],RT='bytaion-magic/';
const PEER={debug:0,config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}]}};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(v=>v.toString(36).padStart(2,'0')).join('');
const mq=(url,topic,got,up)=>{const E=new TextEncoder(),D=new TextDecoder(),id='r'+rid(),str=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b]};let ws=null,dead=false,ok=false,rx=0,buf=new Uint8Array(0),again=0;
 const pkt=(h,b)=>{const l=[];let n=b.length;do{let v=n%128;n=n>>7;if(n)v|=128;l.push(v)}while(n);try{if(ws?.readyState==1)ws.send(new Uint8Array([h,...l,...b]))}catch(e){}};
 const open=()=>{if(dead)return;ok=false;buf=new Uint8Array(0);rx=Date.now();let w;try{w=ws=new WebSocket(url,'mqtt')}catch(e){return}w.binaryType='arraybuffer';
  w.onopen=()=>pkt(16,[...str('MQTT'),4,2,0,60,...str(id)]);
  w.onmessage=e=>{if(w!==ws)return;rx=Date.now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   for(;;){let n=0,i=1,m=1,v;do{if(i>=buf.length||i>4)return;v=buf[i++];n+=(v&127)*m;m*=128}while(v&128);if(buf.length<i+n)return;const k=buf[0]>>4,p=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(k==2){if(p[1])return w.close();pkt(130,[0,1,...str(topic),0])}else if(k==9){ok=true;up?.()}
    else if(k==3&&n<60000){const l=p[0]<<8|p[1];let d;try{d=JSON.parse(D.decode(p.slice(2+l)))}catch(e){continue}if(d&&typeof d=='object')got(d)}}};
  w.onclose=()=>{if(w!==ws||dead)return;ok=false;clearTimeout(again);again=setTimeout(open,2000)}};
 const redo=()=>{const w=ws;ws=null;try{w?.close()}catch(e){}clearTimeout(again);open()};
 const beat=setInterval(()=>{const q=Date.now()-rx;if(q>45000)redo();else if(q>15000)pkt(192,[])},5000);open();
 return{pub(t,d){if(!ok)return false;pkt(48,[...str(t),...E.encode(JSON.stringify(d))]);return true},redo,close(){dead=true;clearInterval(beat);clearTimeout(again);try{ws?.close()}catch(e){}}}};
const rConn=put=>{const h={open:[],data:[],close:[]};let q=[],base=1,sent=0,at=0,last=0,pos=null,exp=1,due=false;
 const flush=()=>{const n=performance.now(),old=q.length&&sent>=base&&n-at>800;if(old)sent=base-1;const from=Math.max(base,sent+1),m=q.slice(from-base,from-base+25);if(!m.length&&!pos&&!due)return;
  if(m.length){if(sent<base)at=n;sent=from+m.length-1}last=n;put({k:'b',s:from,m,a:exp-1,...pos&&{p:pos}});pos=null;due=false};
 const tm=setInterval(()=>flush(),100);
 const c={open:true,relay:true,on(k,f){h[k]?.push(f)},emit(k,d){h[k].forEach(f=>f(d))},
 send(d){if(!c.open)return;if(d.t=='p'||d.t=='w'){pos=d;return}q.push(d);if(d.t=='bye'||performance.now()-last>100)flush()},
 got(d){if(Number.isInteger(d.a)&&d.a>=base&&d.a<base+q.length){q.splice(0,d.a-base+1);base=d.a+1;at=performance.now();if(sent<base-1)sent=base-1}
  if(Array.isArray(d.m)&&d.m.length){due=true;d.m.slice(0,25).forEach((x,k)=>{if(d.s+k===exp){exp++;if(c.open)c.emit('data',x)}})}if(d.p&&c.open)c.emit('data',d.p)},
 close(){if(c.open){flush();put({k:'x'});c.shut()}},shut(){if(c.open){c.open=false;clearInterval(tm);c.emit('close')}}};return c};
const rHost=(code,join,up)=>{const M1=new Map(),qs=RB.map(u=>{const q=mq(u,RT+code+'/h',d=>{const id=d.c;if(typeof id!='string'||!/^\w{8,24}$/.test(id))return;let e=M1.get(id);
  if(d.k=='o'){if(!e){if(M1.size>40)return;const c=rConn(x=>q.pub(RT+code+'/'+id,x));e={c,q};M1.set(id,e);c.on('close',()=>setTimeout(()=>M1.delete(id),3000));join(c)}if(e.q===q&&e.c.open)q.pub(RT+code+'/'+id,{k:'o'});return}
  if(!e||e.q!==q)return;if(d.k=='x')e.c.shut();else if(d.k=='b'&&e.c.open)e.c.got(d)},up);return q});
 return{redo:()=>qs.forEach(q=>q.redo()),close:()=>qs.forEach(q=>q.close())}};
const rFind=(code,found)=>{const id=rid(),me1=RT+code+'/'+id;let c=null,cq=null,q0=null;const t0=Date.now(),hi=(q,i)=>{if(!c&&(!i||Date.now()-t0>3000))q.pub(RT+code+'/h',{c:id,k:'o'})};
 const qs=RB.map((u,i)=>{const q=mq(u,me1,d=>{if(d.k=='o'){if(!c){cq=q;c=rConn(x=>q.pub(RT+code+'/h',{c:id,...x}));found(c)}return}if(!c||cq!==q)return;if(d.k=='x')c.shut();else if(d.k=='b'&&c.open)c.got(d)},()=>hi(q,i));return q});
 q0=setInterval(()=>qs.forEach(hi),2000);return{redo:()=>qs.forEach(q=>q.redo()),close(){clearInterval(q0);c?.close();setTimeout(()=>qs.forEach(q=>q.close()),200)}}};
const NOSV='온라인 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 해 보세요.';
const VER='게임 버전이 서로 달라요. 두 사람 모두 새로고침해 주세요.';
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=no;document.body.append(s)});
const open=(code,hello,on)=>{
 const n={host:!code,code:code||String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),peers:[],ready:false,dead:false};
 let up=false,miss=false,tryP=()=>{};
 const link=c=>{const p={c,hi:false,last:performance.now(),sent:0,send(d){if(c.open)try{c.send(d);p.sent=performance.now()}catch(e){}},busy:()=>c.dataChannel?.bufferedAmount>2e4};return p};
 n.all=(d,no)=>{for(const p of n.peers)if(p.hi&&p!==no)p.send(d)};
 n.count=()=>n.peers.filter(p=>p.hi).length;
 n.close=()=>{if(n.dead)return;for(const p of n.peers)p.send({t:'bye'});n.dead=true;clearTimeout(to);clearInterval(tick);document.removeEventListener('visibilitychange',vis);setTimeout(()=>{try{n.p?.destroy()}catch(e){}n.r?.close()},400)};
 const fail=t=>{if(n.dead)return;n.close();on.fail(t)};
 const lost=(p,bye)=>{const i=n.peers.indexOf(p);if(n.dead||i<0)return;n.peers.splice(i,1);setTimeout(()=>{try{p.c.close()}catch(e){}},300);if(p.hi)on.lost(p,bye);else if(!n.host)fail('방이 닫혔어요.')};
 n.kick=p=>lost(p,true);
 const greet=p=>p.send({t:'hi',v:NV,me:hello()});
 const got=(p,d)=>{p.last=performance.now();if(d.t=='bye')return lost(p,true);if(d.t=='full')return fail(d.b?'이미 결투를 시작한 방이에요. 끝나면 다시 들어와 보세요.':'방이 꽉 찼어요.');if(d.t=='k')return;
  if(d.t=='hi'){if(p.hi)return;if(d.v!==NV)return n.host?lost(p):fail(VER);p.hi=true;clearTimeout(to);on.join(p,d.me&&typeof d.me=='object'?d.me:{});return}
  if(p.hi)on.msg(p,d)};
 const take=c=>{const p=link(c);n.peers=[p];c.on('data',d=>{if(!n.dead&&n.peers.includes(p)&&d&&typeof d=='object')got(p,d)});c.on('close',()=>lost(p));greet(p);if(!c.relay){n.r?.close();n.r=null}};
 const knock=c=>{const p=link(c),no=d=>{p.send(d);setTimeout(()=>c.close(),800)};
  c.on('data',d=>{if(n.dead||!d||typeof d!='object')return;if(n.peers.includes(p))return got(p,d);if(d.t!='hi')return;if(d.v!==NV)return no({t:'hi',v:NV});const m=on.may();if(m)return no({t:'full',b:m=='play'?1:0});n.peers.push(p);greet(p);got(p,d)});
  c.on('close',()=>lost(p))};
 const ready=()=>{if(n.dead)return;up=true;if(n.host&&!n.ready){n.ready=true;clearTimeout(to);on.ready()}};
 const to=setTimeout(()=>{if(!n.ready&&!n.count())fail(n.host||!up?NOSV:'방을 찾지 못했어요. 번호가 맞는지, 방장이 게임 화면을 켜 두었는지 확인해 주세요.')},n.host?25000:120000);
 let tk=performance.now();const tick=setInterval(()=>{const now=performance.now(),nap=now-tk>3000;tk=now;for(const p of[...n.peers]){if(!p.hi)continue;if(nap)p.last=now;if(now-p.sent>1000)p.send({t:'k'});if(now-p.last>15000)lost(p)}},500);
 let hid=0;const vis=()=>{if(document.hidden){hid=Date.now();return}if(!hid||Date.now()-hid<4000)return;n.r?.redo();const p=n.p;if(p&&!p.destroyed&&n.host)try{if(p.disconnected)p.reconnect()}catch(e){}};
 document.addEventListener('visibilitychange',vis);
 if(n.host)n.r=rHost(n.code,knock,ready);
 else{setTimeout(()=>{if(!n.dead&&!n.count())on.slow()},7000);n.r=rFind(n.code,c=>{if(n.dead)return;up=true;if(miss)tryP();setTimeout(()=>{if(!n.dead&&!n.peers.length)take(c)},window.RTCPeerConnection?4000:0)})}
 loadPeer().then(()=>{if(n.dead)return;const p=n.p=new Peer(n.host?NID+n.code:undefined,PEER);
  tryP=()=>{if(n.dead||n.peers.length||p.destroyed||p.disconnected)return;miss=false;const c=p.connect(NID+n.code,{reliable:true,serialization:'json'});c?.on('open',()=>!n.dead&&!n.peers.length?take(c):c.close())};
  p.on('open',()=>{ready();if(!n.host)tryP()});
  p.on('connection',c=>{if(!n.dead&&n.host)knock(c);else c.close()});
  p.on('disconnected',()=>setTimeout(()=>{if(!n.dead&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
  p.on('error',e=>{if(n.dead)return;if(e.type=='peer-unavailable'&&!n.count()){miss=true;setTimeout(()=>{if(miss)tryP()},4000)}})}).catch(()=>{});
 return n};
return{open}})();
