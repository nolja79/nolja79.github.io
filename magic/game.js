/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),W=World,{v3,cam,scene}=W,S=Store.S,save=Store.save;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,num=(v,l)=>Number.isFinite(v)?clamp(v,-l,l):0,r2=v=>Math.round(v*100)/100;
const isTouch=()=>document.body.classList.contains('touch');
let mode='menu';
let G=null,room=null;
let men=[],me=null,dummies=[],shots=[],zones=[],bits=[],clock=0;
const key={},touch={x:0,z:0,fire:false};let firing=false,noLock=false;
const auth=()=>!G||G.type!='net'||room?.host;
const net=()=>G?.type=='net';
const toHost=d=>room?.peers[0]?.send(d);
const tell=(d,no)=>{if(net()&&room?.host)room.all(d,no)};
const foes=p=>men.filter(m=>m.side!=p.side);
const rival=()=>men.find(m=>m.side!=me.side);
const alive=(g,ph)=>G===g&&g.ph===ph;
const fighting=()=>mode=='fight';
let ac;const beep=(f,t=.1,type='sine',at=0,to=f,v=.06)=>{if(S.mute)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}};
const snd={fire:k=>k=='fire'?beep(420,.16,'sawtooth',0,130,.04):(beep(1300,.12,'triangle',0,700,.05),beep(2100,.08,'sine',.03,1500,.02)),
 q:()=>{beep(200,.35,'sawtooth',0,520,.05);beep(400,.3,'triangle',.05,900,.05)},boom:()=>beep(130,.35,'sawtooth',0,35,.08),hit:()=>beep(1150,.06,'square',0,1150,.04),head:()=>{beep(1300,.06,'square');beep(1850,.1,'square',.05)},
 hurt:()=>beep(170,.18,'sawtooth',0,75,.07),block:()=>{beep(900,.12,'triangle',0,1500,.08);beep(600,.15,'triangle',.04,1000,.05)},guard:()=>beep(330,.25,'sine',0,760,.07),blink:()=>beep(1500,.2,'sine',0,280,.07),dash:()=>beep(260,.12,'triangle',0,600,.05),jump:()=>beep(300,.1,'sine',0,480,.04),
 ok:()=>{beep(660,.1,'triangle');beep(990,.18,'triangle',.1)},no:()=>beep(240,.28,'triangle',0,130),tick:()=>beep(560,.07,'triangle'),book:()=>[523,784].forEach((f,i)=>beep(f,.12,'triangle',i*.07)),win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',i*.12)),lose:()=>[392,330,262].forEach((f,i)=>beep(f,.24,'triangle',i*.17))};
const buzz=p=>{if(S.vib&&isTouch())try{navigator.vibrate?.(p)}catch(e){}};
const star=new THREE.OctahedronGeometry(1),burst=(x,y,z,c,n=10,sp=5,sz=.09)=>{n=Math.ceil(n*(S.fx?1:.45));for(let i=0;i<n&&bits.length<260;i++){const m=new THREE.Mesh(star,W.glow(c));const s=sz*rnd(.6,1.4);m.scale.setScalar(s);m.position.set(x,y,z);scene.add(m);const a=rnd(0,6.28),b=rnd(-.5,1);bits.push({m,s,t:rnd(.3,.6),l:.6,x:Math.cos(a)*sp*rnd(.3,1),y:b*sp,z:Math.sin(a)*sp*rnd(.3,1)})}};
const ring=(x,y,z,c,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),W.clear(c,S.fx?.35:.16));m.position.set(x,y,z);scene.add(m);bits.push({m,t:.28,l:.28,r})};
const stepBits=dt=>{for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t-=dt;if(b.t<=0){scene.remove(b.m);if(b.r)b.m.geometry.dispose();bits.splice(i,1);continue}if(b.r){b.m.scale.setScalar(b.r*(1-b.t/b.l*.75));continue}b.y-=9*dt;b.m.position.x+=b.x*dt;b.m.position.y=Math.max(.05,b.m.position.y+b.y*dt);b.m.position.z+=b.z*dt;b.m.rotation.y+=dt*8;b.m.scale.setScalar(b.s*Math.min(1,b.t*4))}};
const PT=typeof FX!='undefined'&&FX.ok?FX:null;PT?.init(scene,cam,()=>W.level!==null&&W.level<6);
const RANK=[1,2,4,6],rankOf=p=>RANK.filter(n=>(p.ok||0)>=n).length,rankBar=k=>'★'.repeat(k+1)+'☆'.repeat(RANK.length-k);let rankWas=0;
const rankUp=()=>{const k=rankOf(me);if(k<=rankWas)return'';rankWas=k;PT?.up(tip(me),k,me.cls);return'마법 '+(k+1)+'단계 '+rankBar(k)};
const KN=typeof PH!='undefined'?PH:null;KN?.init(W);const kvSend=k=>k?{v:k.map(r2)}:{};
const knock=(t,k)=>{if(!KN||!k)return;if(t.dummy)KN.sway(t,k);else if(t.peer){t.room=(t.room||0)+KN.reach(k);KN.sway(t,k)}else KN.hit(t,k)};
const tip=p=>{const g=p===me?hand?.gem:null;if(g){g.updateWorldMatrix(true,false);return g.getWorldPosition(v3(0,0,0))}return v3(p.x+Math.cos(p.yaw)*.5-Math.sin(p.yaw)*.9,p.y+1.45,p.z-Math.sin(p.yaw)*.5-Math.cos(p.yaw)*.9)};
const clearFx=()=>{PT?.clear();KN?.clear();for(const s of shots)scene.remove(s.m);for(const z of zones)W.drop(z.m);for(const b of bits)scene.remove(b.m);shots=[];zones=[];bits=[]};
const CDS=['fire','guard','q','e','dash','book'];
const newMan=(i,d)=>({i,side:i%2,cls:d.c,robe:d.r,name:d.name,ok:0,peer:null,bot:null,life:0,ko:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:CFG.HP,arm:0,cd:{},nx:{},guard:0,slow:0,pow:0,dashT:0,run:0,air:false,flash:0});
const place=p=>{KN?.clear(p);const s=p.side?-1:1,k=p.i>>1;Object.assign(p,{x:(k%2?1:-1)*Math.ceil(k/2)*2.6*s,y:0,z:18.5*s,vx:0,vy:0,vz:0,yaw:p.side?Math.PI:0,pitch:0,hp:CFG.HP,arm:0,guard:0,slow:0,pow:0,dashT:0,run:0,air:false,flash:0,tg:null,room:14,dead:0,safe:0,fast:0,haste:0,gift:false});for(const k of CDS){if(k!='book')p.cd[k]=0;p.nx[k]=0}if(p.bot)Object.assign(p.bot,{tt:0,f:null,seen:0})};
const TEAM=['#3f7df0','#f0557c'];
const eye=p=>v3(p.x,p.y+CFG.EYE,p.z),dirOf=p=>v3(-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch));
const model=p=>{W.drop(p.g);const ally=p.side==me.side,c=TEAM[ally?0:1];p.g=W.wizard(p.cls,p.robe,c);if(G.n>1)p.g.add(W.tag(p.name,c,ally));scene.add(p.g)};
let hand=null;const holdStaff=()=>{if(hand)cam.remove(hand);hand=new THREE.Group();const g=W.staff(me.cls,false),r=ROBES[me.robe][1]||CLASSES[me.cls].robe;g.rotation.set(.28,.1,0);g.position.z=-.15;hand.add(g);W.cube(hand,'#ffdcb4',.13,.13,.15,0,-.02,.12,false);W.cube(hand,r,.18,.18,.36,.02,-.06,.36,false);hand.gem=g.gem;hand.kick=0;cam.add(hand)};
const enemies=p=>G?.type=='practice'?dummies.filter(d=>d.hp>0):men.filter(m=>m.side!=p.side&&m.hp>0&&!(m.safe>0));
const shoot=(p,w,o,d,big)=>{const c=CLASSES[p.cls],m=new THREE.Group(),core=W.gem(p.cls,w.size);if(p.cls=='ice')core.rotation.x=Math.PI/2;m.add(core);const pow=p.pow>0;
 if(pow){const h=new THREE.Mesh(star,W.clear(c.lit,.5));h.scale.setScalar(w.size*2.2);m.add(h)}
 m.position.copy(o);m.lookAt(o.x+d.x,o.y+d.y,o.z+d.z);scene.add(m);
 shots.push({p,w,m,big,c,pow:pow?CFG.POWER_X:1,mul:p.mul||1,x:o.x,y:o.y,z:o.z,vx:d.x*w.speed,vy:d.y*w.speed,vz:d.z*w.speed,g:w.lob||0,t:2.6,tr:0,real:auth()})};
const front=(t,x,z)=>{const a=x-t.x,b=z-t.z,l=Math.hypot(a,b)||1;return(-Math.sin(t.yaw)*a-Math.cos(t.yaw)*b)/l>.25};
const damage=(t,n,by,{head,x,z,quiet,k}={})=>{
 if(!auth()||!(mode=='fight')||t.hp<=0)return;
 const a=Math.min(t.arm,n);t.arm-=a;t.hp=Math.max(0,t.hp-(n-a));t.flash=.12;t.kv=k||null;if(t.hp>0)knock(t,k);
 if(by===me){hitMark(head);if(!quiet)G.st.hit++;G.st.dmg+=n}else by.peer?.send({t:'ev',k:'hit',h:head?1:0,q:quiet?1:0,n:r2(n)});
 if(t===me)hurtFx(x??by.x,z??by.z,quiet);else t.peer?.send({t:'ev',k:'hurt',x:r2(x??by.x),z:r2(z??by.z),q:quiet?1:0,...t.hp>0?kvSend(k):{}});
 if(t.dummy){if(t.hp<=0){t.back=2.2;KN?.fall(t,k);PT?PT.ko(t.x,t.y,t.z,by.cls,rankOf(by),t):burst(t.x,t.y+1,t.z,'#ffcf4a',22,6);snd.ok()}return}
 if(t.hp<=0){if(G.n>1)knockOut(t,by);else endRound(by.side,t.kv)}};
const knockOut=(t,by)=>{G.sc[by.side]++;by.ko++;t.dead=CFG.BACK;tell({t:'ko',ph:G.ph,i:t.i,by:by.i,s:G.sc,...kvSend(t.kv)});showKo(t,by,t.kv)};
const showKo=(t,by,kv)=>{t.hp=0;KN?.fall(t,kv||[t.x-by.x,0,t.z-by.z]);const c=CLASSES[t.cls];if(PT)PT.ko(t.x,t.y,t.z,by.cls,rankOf(by),t);else for(const k of['#ffcf4a',c.col,'#ffffff'])burst(t.x,t.y+1.1,t.z,k,9,6,.12);board();feed(t,by);if(t===me){closeBook();firing=touch.fire=false;snd.lose();buzz(120);hudSay('쓰러졌어요',CFG.BACK*1000,CFG.BACK+'초 뒤에 다시 나가요')}else if(by===me){snd.ok();hudSay('쓰러뜨렸다!',900,t.name)}};
const revive=t=>{t.life++;place(t);t.safe=CFG.SAFE;tell({t:'re',ph:G.ph,i:t.i,l:t.life});if(t===me)hudSay('다시 출발!',700)};
const feed=(t,by)=>{const e=document.createElement('p');for(const p of[by,t]){const b=document.createElement('b');b.textContent=p.name;b.style.color=p.side==me.side?'#9cc4ff':'#ffa3b8';e.append(b);if(p===by)e.append(document.createElement('i'))}const f=$('#feed');f.append(e);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>e.remove(),5000)};
const blast=(s,x,y,z,skip)=>{const w=s.w;PT?.blast(s,x,y,z,rankOf(s.p),s.p===me);if(w.splash){if(!PT){ring(x,y,z,s.c.col,w.splash*.8);burst(x,y,z,s.c.lit,s.big?22:9,s.big?8:5)}if(s.big){snd.boom();shake(.25,x,z)}
  if(s.real)for(const t of enemies(s.p)){if(t===skip)continue;const d=Math.hypot(t.x-x,t.y+1-y,t.z-z);if(d>w.splash+.4)continue;const from=v3(x-s.vx*.004,y-s.vy*.004+.05,z-s.vz*.004);if(!W.sees(from,v3(t.x,t.y+1,t.z)))continue;if(t.guard>0&&front(t,x,z)){blocked(t,s);continue}damage(t,w.sdmg*(1-.5*clamp(d/w.splash,0,1))*s.pow*s.mul,s.p,{x:s.p.x,z:s.p.z,k:KN?.force(s,t.x-x,t.z-z,1-.5*clamp(d/w.splash,0,1))})}}
 else if(!PT)burst(x,y,z,s.c.lit,6,4);
 if(w.zone)addZone(s,x,z)};
const blocked=(t,s)=>{snd.block();PT?PT.block(t,rankOf(t),t===me,s):burst(t.x-Math.sin(t.yaw)*1.2,t.y+1.2,t.z-Math.cos(t.yaw)*1.2,'#ffffff',10,5);if(t===me)hudSay('막았다!',500)};
const addZone=(s,x,z)=>{const g=new THREE.Group(),r=s.w.zone,d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.06,28),W.clear('#8fe4ff',.55));d.position.y=.05;g.add(d);for(let i=0;i<12;i++){const a=i*.524,q=new THREE.Mesh(star,W.glow(i%2?'#c4f4ff':'#5fd0f5'));q.position.set(Math.cos(a)*r*.93,.25,Math.sin(a)*r*.93);q.scale.set(.14,.5+(i%3)*.15,.14);g.add(q)}g.position.set(x,0,z);scene.add(g);if(!PT)ring(x,.3,z,'#8fe4ff',r);snd.boom();const o={m:g,x,z,r,t:s.w.zt,p:s.p,w:s.w,real:s.real,n:0,mul:s.pow*s.mul};zones.push(o);PT?.zone(o,rankOf(s.p))};
const stepZones=dt=>{for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.t-=dt;z.m.scale.y=Math.min(1,z.t*2);if(z.t<=0){W.drop(z.m);zones.splice(i,1);continue}PT?.snow(z,dt);
  if(!z.real)continue;z.n-=dt;for(const t of enemies(z.p))if(t.y<1&&Math.hypot(t.x-z.x,t.z-z.z)<z.r){t.slow=Math.max(t.slow,.35);if(z.n<=0)damage(t,z.w.zdps*.5*z.mul,z.p,{x:z.x,z:z.z,quiet:true})}if(z.n<=0)z.n=.5}};
const stepShots=dt=>{for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t-=dt;s.vy-=s.g*dt;const o=v3(s.x,s.y,s.z),d=v3(s.vx,s.vy,s.vz),L=d.length()*dt;d.normalize();
  let hit=W.rayWorld(o,d),who=null;for(const t of enemies(s.p)){const q=W.rayMan(o,d,t,s.w.size*.6);if(q<hit&&q<=L){hit=q;who=t}}
  if(hit<=L||s.t<=0){const q=Math.min(hit,L),x=s.x+d.x*q,y=Math.max(.05,s.y+d.y*q),z=s.z+d.z*q;scene.remove(s.m);shots.splice(i,1);PT?.gone(s);
   if(who&&who.guard>0&&front(who,s.x-d.x,s.z-d.z)){blocked(who,s);continue}
   if(who&&s.real){const head=!who.dummy&&y>who.y+1.5;if(s.w.slow)who.slow=Math.max(who.slow,s.w.slow);damage(who,s.w.dmg*(head?CFG.HEAD:1)*s.pow*s.mul,s.p,{head,k:KN?.force(s,s.vx,s.vz)})}else if(who&&who!==me)KN?.sway(who,KN.force(s,s.vx,s.vz));
   if(mode=='fight')blast(s,x,y,z,who);continue}
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.m.position.set(s.x,s.y,s.z);s.m.children[0].rotation.z+=dt*9;
  if(PT){PT.trail(s,dt,rankOf(s.p),s.p===me);continue}
  s.tr-=dt;if(s.tr<=0&&S.fx){s.tr=s.big?.03:.05;const m=new THREE.Mesh(star,W.glow(s.c.lit));m.scale.setScalar(s.w.size*.5);m.position.copy(s.m.position);scene.add(m);bits.push({m,s:s.w.size*.5,t:.22,l:.22,x:0,y:1,z:0})}}};
const rateOf=(p,k)=>(k=='fire'||k=='q'?CLASSES[p.cls][k].rate:COMMON[k].rate)*(p.every&&k=='fire'?p.every:1);
const wait4=(p,k)=>rateOf(p,k)*(p.haste>0&&(k=='q'||k=='e')?.5:1);
const cast=(p,k,o,d)=>{if(!fighting()||p.hp<=0||p.cd[k]>0)return false;if(p.guard>0&&(k=='fire'||k=='q'))return false;
 p.cd[k]=rateOf(p,k);doCast(p,k,o,d);if(net()){const m=castMsg(p,k,o,d);room.host?tell(m):toHost(m)}return true};
const castMsg=(p,k,o,d)=>({t:'c',ph:G.ph,i:p.i,k,o:o&&[r2(o.x),r2(o.y),r2(o.z)],d:d&&[d.x,d.y,d.z].map(v=>Math.round(v*1e4)/1e4)});
const doCast=(p,k,o,d)=>{
 if(k=='fire'||k=='q'){const w=CLASSES[p.cls][k];shoot(p,w,o,d,k=='q');PT?.cast(p===me?tip(me):o,d,p.cls,rankOf(p),k=='q',p===me);k=='q'?snd.q():snd.fire(p.cls);if(p===me){hand.kick=k=='q'?1.6:1;if(k=='fire')G.st.shot++;did(k)}else p.armUp=.4}
 if(k=='guard'){p.guard=COMMON.guard.time;snd.guard();PT?.shield(p,rankOf(p),p===me,COMMON.guard.time,fxm(p));if(p===me)did(k)}
 if(k=='e'){if(PT){PT.leave(p.x,p.y,p.z,rankOf(p));p.bk={x:p.x,y:p.y,z:p.z,t:.8}}else burst(p.x,p.y+1,p.z,'#c79bff',16,5);snd.blink();if(p===me||p.bot&&auth())blink(p); else p.room=(p.room||0)+COMMON.e.dist+2;if(p===me)did(k)}};
const blink=p=>{const m=p.wish||{x:-Math.sin(p.yaw),z:-Math.cos(p.yaw)};W.move(p,m.x*COMMON.e.dist,m.z*COMMON.e.dist,0);PT?landed(p):burst(p.x,p.y+1,p.z,'#c79bff',16,5)};
const landed=p=>{const b=p.bk;p.bk=null;PT.arrive(p.x,p.y,p.z,rankOf(p),p===me,b)};
const fxm=p=>{const m=p.fxm=p.fxm||new THREE.Matrix4();return m.makeRotationY(p.yaw).setPosition(p.x,p.y,p.z)};
const guestCast=(p,d)=>{const k=d.k;if(!['fire','q','e','guard'].includes(k)||!fighting()||p.hp<=0)return;const now=clock,n=p.nx[k]||0;if(now<n-.45)return;if(p.guard>.45&&(k=='fire'||k=='q'))return;p.nx[k]=Math.max(n,now-.45)+wait4(p,k);
 let o=null,v=null;if(k=='fire'||k=='q'){if(!Array.isArray(d.o)||!Array.isArray(d.d))return;o=v3(num(d.o[0],W.HX),num(d.o[1],20),num(d.o[2],W.HZ));v=v3(num(d.d[0],1),num(d.d[1],1),num(d.d[2],1));if(v.lengthSq()<.2)return;v.normalize();const t=p.tg||[p.x,p.y,p.z];if(Math.hypot(o.x-t[0],o.y-t[1]-1.4,o.z-t[2])>5)o=eye(p)}
 tell(castMsg(p,k,o,v),p.peer);doCast(p,k,o,v)};
const muzzle=()=>{const f=dirOf(me),o=eye(me),r=v3(Math.cos(me.yaw),0,-Math.sin(me.yaw)),t=Math.min(W.rayWorld(o,f),60);let q=t;for(const e of enemies(me))q=Math.min(q,W.rayMan(o,f,e,.1));const a=o.clone().addScaledVector(f,Math.max(q,3)),m=o.clone().addScaledVector(r,.22).addScaledVector(f,.5);m.y-=.14;if(W.rayWorld(o,f)<.8)m.copy(o);return[m,a.sub(m).normalize()]};
const assist=d=>{if(!isTouch())return d;let best=null,ba=.1;for(const e of enemies(me)){const o=eye(me),l=Math.hypot(e.x-o.x,e.z-o.z),w=CLASSES[me.cls].fire,q=v3(e.x+(e.mx||0)*l/w.speed*.6-o.x,e.y+1.15-o.y,e.z+(e.mz||0)*l/w.speed*.6-o.z).normalize(),a=q.angleTo(d);if(a<ba&&W.sees(o,v3(e.x,e.y+1.15,e.z))){ba=a;best=q}}return best?d.clone().lerp(best,.75).normalize():d};
const myCast=k=>{if(!fighting()||!me||me.hp<=0)return;if(k=='dash')return dash();if(k=='book')return openBook();if(k=='fire'||k=='q'){const[o,d]=muzzle();cast(me,k,o,assist(d))}else cast(me,k)};
const dash=()=>{if(me.cd.dash>0||me.hp<=0)return;me.cd.dash=COMMON.dash.rate;me.dashT=COMMON.dash.time;const w=me.wish||{x:-Math.sin(me.yaw),z:-Math.cos(me.yaw)};me.dx=w.x;me.dz=w.z;snd.dash();did('dash')};
let shk=0;const shake=(v,x,z)=>{if(S.shake)shk=Math.max(shk,v*clamp(1-Math.hypot(me.x-x,me.z-z)/14,0,1))};
const hitMark=h=>{const e=$('#mark');e.classList.remove('on');e.classList.toggle('hd',!!h);void e.offsetWidth;e.classList.add('on');h?snd.head():snd.hit()};
let dirT=0,dirAt=null;const hurtFx=(x,z,q)=>{if(!q){snd.hurt();buzz(40);if(S.shake)shk=Math.max(shk,.12)}$('#hurt').classList.add('on');dirAt=[x,z];dirT=q?.35:.8};
let sayT=0;const hudSay=(t,ms=1200,sub='')=>{const e=$('#say');e.innerHTML=t+(sub?`<small>${sub}</small>`:'');clearTimeout(sayT);if(ms)sayT=setTimeout(()=>e.textContent='',ms)};
const IC={guard:'M50 8L86 22V50Q82 78 50 92Q18 78 14 50V22Z',e:'M50 6L60 38L94 50L60 62L50 94L40 62L6 50L40 38Z',dash:'M8 26H40L62 50L40 74H8L32 50ZM46 26H70L92 50L70 74H46L70 50Z',book:'M10 20Q32 12 48 24V84Q32 72 10 80ZM90 20Q68 12 52 24V84Q68 72 90 80Z',
 qf:'M50 4Q56 28 76 42Q92 70 68 90Q76 66 56 56Q58 76 42 92Q12 82 20 52Q26 58 32 60Q30 28 50 4Z',qi:'M45 6H55V34L79 20L84 29L60 43V57L84 71L79 80L55 66V94H45V66L21 80L16 71L40 57V43L16 29L21 20L45 34Z'};
const svg=k=>`<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const gemIc=k=>svg(k=='fire'?'qf':'qi');
const skills=()=>{$('#sk').innerHTML=[['dash','Shift','회피'],['guard','우클릭','방어막'],['q','Q',CLASSES[me.cls].q.n],['e','E','순간이동'],['book','F','마법책']].map(([k,b,n])=>`<button data-k="${k}" class="${k=='book'?'bk':''}" aria-label="${n}"><kbd>${b}</kbd>${svg(k=='q'?'q'+me.cls[0]:k)}${n}<span class="cd"></span><b></b></button>`).join('');
 document.querySelectorAll('#sk button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();myCast(b.dataset.k)}});
 $('#tip').textContent=isTouch()?'마법책: 문제 풀고 강화!':'F 마법책: 문제 풀고 강화!';$('#keys').innerHTML='<b>WASD</b>이동<br><b>Space</b>점프<br><b>좌클릭</b>마법 발사 (누르고 있기)<br><b>Esc</b>멈춤'};
const pct=(e,v)=>{e.style.width=clamp(v,0,100)+'%'};
const cdMax=k=>k=='book'?CFG.BOOK_CD:rateOf(me,k);
const hud=()=>{if(!me||!G)return;pct($('#hp'),me.hp);pct($('#ar'),me.arm*2);$('#hpn').textContent=Math.ceil(me.hp);$('#arn').textContent=me.arm>0?'보호막 '+Math.ceil(me.arm):'';$('#life').classList.toggle('low',me.hp<=30);
 if(men.length>1)for(const[k,own]of[['a',true],['b',false]]){let h=0,a=0,n=0;for(const m of men)if((m.side==me.side)==own){h+=m.hp;a+=m.arm*2;n++}pct($('#h'+k),h/n);pct($('#a'+k),a/n)}
 $('#pow').hidden=!(me.pow>0);if(me.pow>0)$('#pow').textContent=`강화 마법 ${Math.ceil(me.pow)}초`;$('#frost').classList.toggle('on',me.slow>0);
 if(G.type!='practice'){const t=String(Math.max(0,Math.ceil(G.left)));if($('#tm').textContent!=t)$('#tm').textContent=t}
 document.querySelectorAll('#sk button').forEach(b=>{const k=b.dataset.k,c=me.cd[k]||0;b.children[2].style.height=clamp(c/cdMax(k)*100,0,100)+'%';const t=c>0?String(Math.ceil(c)):'';if(b.lastChild.textContent!=t)b.lastChild.textContent=t;if(k=='book')b.classList.toggle('rdy',c<=0)});$('#tip').hidden=!(fighting()&&!BK&&me.hp>0&&!(me.cd.book>0)&&G.used!==2)};
const board=()=>{$('#score').hidden=G.type=='practice';if(G.type=='practice')return;const T=G.n>1,a=G.sc[me.side],b=G.sc[1-me.side],pip=n=>T?'<em>'+n+'점</em>':Array.from({length:CFG.WIN},(_,i)=>'<s class="'+(i<n?'on':'')+'"></s>').join('');$('#na').textContent=T?'우리 팀':'나';$('#nb').textContent=T?'상대 팀':rival().name;$('#pa').innerHTML=pip(a);$('#pb').innerHTML=pip(b);$('#rd').textContent=T?(G.seg<CFG.TSEGS?G.seg+1+' / '+CFG.TSEGS+' 구간':'연장전'):G.round+'라운드'};
const modal=(h,c='')=>{const o=$('#ov');o.hidden=false;o.innerHTML=`<div role="dialog" aria-modal="true" class="${c}">${h}</div>`;o.scrollTop=0;return o};
const shut=()=>{$('#ov').hidden=true;$('#ov').innerHTML=''};
let want=false,asking=false;
const free=()=>{want=false;if(document.pointerLockElement)document.exitPointerLock()};
const lock=()=>{if(isTouch()||document.hidden||!document.hasFocus())return;want=true;if(asking||document.pointerLockElement)return;asking=true;const end=()=>{asking=false;if(!want)free()};try{const p=$('#c').requestPointerLock();if(p?.then)p.then(end,()=>{asking=false;noLock=!document.pointerLockElement});else setTimeout(end,300)}catch(e){asking=false;noLock=true}};
const unlock=()=>{firing=touch.fire=false;for(const k in key)key[k]=false;free()};
const clean=()=>{closeBook();clearFx();men.forEach(m=>W.drop(m.g));dummies.forEach(d=>W.drop(d.g));men=[];dummies=[];$('#feed').textContent=''};
const card=()=>({n:S.nick,c:S.cls,r:S.robe});
const nickOf=n=>Array.isArray(n)&&int(n[0],0,NICK_A.length-1)&&int(n[1],0,NICK_B.length-1)?NICK_A[n[0]]+' '+NICK_B[n[1]]:'친구';
const readCard=d=>({n:d?.n,name:nickOf(d?.n),c:Object.prototype.hasOwnProperty.call(CLASSES,d?.c)?d.c:'fire',r:int(d?.r,0,ROBES.length-1)?d.r:0,b:d?.b?1:0});
const botCard=()=>({n:[R(0,NICK_A.length-1),R(0,NICK_B.length-1)],c:P(Object.keys(CLASSES)),r:R(0,ROBES.length-1),b:1});
const botMind=m=>{const D=DIFF[S.diff];m.peer=null;m.mul=D.dmg;m.every=D.every;m.bot={tt:0,f:null,err:[0,0],et:0,seen:0}};
const setup=(type,n=1,cards=[card()],my=0)=>{clean();
 G={type,n,diff:S.diff,round:0,seg:0,ph:0,left:CFG.SEG,sc:[0,0],st:{shot:0,hit:0,dmg:0,ok:0,n:0,xp:0},task:{}};
 men=cards.map((d,i)=>newMan(i,readCard(d)));me=men[my];rankWas=0;PT?.soft(!S.fx);
 for(const m of men)if(m!==me){model(m);if(auth()&&cards[m.i].b)botMind(m)}
 lobbyMan(false);holdStaff();skills();$('#menu').hidden=true;$('#hud').hidden=false;$('#task').hidden=type!='practice';shut();document.body.classList.toggle('calm',!S.fx);
 cam.clearViewOffset();cam.fov=S.fov;W.size();W.warm()};
const resetField=()=>{closeBook();clearFx();men.forEach(place);G.left=CFG.SEG;dirT=0;hud();board()};
const startBot=async()=>{const n=S.np,c=Array.from({length:n*2},(_,i)=>i?botCard():card());if(n==1)c[1].c=S.cls=='fire'?'ice':'fire';setup('bot',n,c);S.play++;save();Count.play();const g=G;if(!S.help){resetField();mode='over';await help()}if(G===g)startRound()};
const startRound=()=>{G.round++;G.seg=0;G.ph++;tell({t:'round',ph:G.ph,r:G.round,s:G.sc});beginRound();startQuiz()};
const beginRound=()=>{shut();resetField();mode='over';G.fresh=true};
const count=async t=>{const g=G,ph=G.ph;mode='count';shut();lock();if(t){hudSay(t,0);await wait(900)}for(const n of[3,2,1]){if(!alive(g,ph)||mode!='count')return;hudSay(n,0);snd.tick();await wait(650);while(G===g&&mode=='pause')await wait(100)}if(!alive(g,ph)||mode!='count')return;if(auth()){tell({t:'go',ph});goFight()}};
const goFight=()=>{if(mode=='pause')return;mode='fight';const up=rankUp();hudSay('시작!',up?1300:600,up);snd.ok()};
const timeUp=()=>{G.seg++;if(G.n>1){if(G.seg>=CFG.TSEGS&&G.sc[0]!=G.sc[1])return endMatch();return startQuiz()}const a=men[0].hp+men[0].arm,b=men[1].hp+men[1].arm;if(G.seg>=CFG.SEGS&&Math.abs(a-b)>.5)return endRound(a>b?0:1);startQuiz()};
const endMatch=async()=>{const g=G,w=G.sc[0]>G.sc[1]?0:1;G.ph++;tell({t:'end',ph:G.ph,w,s:G.sc});showEnd(w);await wait(2300);if(G!==g)return;tell({t:'fin'});finish()};
const endRound=async(w,kv)=>{if(!fighting())return;const g=G;G.ph++;G.sc[w]++;tell({t:'end',ph:G.ph,w,s:G.sc,...kvSend(kv)});showEnd(w,kv);await wait(2300);if(G!==g)return;if(g.sc[w]>=CFG.WIN){tell({t:'fin'});finish()}else startRound()};
const showEnd=(w,kv)=>{const win=w==me.side;mode='over';closeBook();firing=touch.fire=false;const T=G.n>1;if(!T){const p=men.find(m=>m.side!=w),o=men.find(m=>m.side==w);p.hp=0;KN?.fall(p,kv||[p.x-o.x,0,p.z-o.z]);for(const c of['#ffcf4a',CLASSES[p.cls].col,'#ffffff'])burst(p.x,p.y+1.1,p.z,c,18,6,.13)}board();hud();hudSay(T?(win?'우리 팀 승리!':'상대 팀 승리'):win?'라운드 승리!':'라운드 패배',2100,win?'':T?'멋진 결투였어요':'다음 라운드에서 되갚아 줘요');win?snd.win():snd.lose()};
const addXp=n=>{const a=Store.level();S.xp+=n;G&&(G.st.xp+=n);save();return Store.level()>a};
const finish=()=>{mode='end';unlock();const win=G.sc[me.side]>G.sc[1-me.side],lv=Store.level();if(win)S.win++;addXp(win?(net()?70:DIFF[G.diff].xp):25);const up=Store.level()>lv,s=G.st,nw=ROBES.filter(r=>r[2]>lv&&r[2]<=Store.level());win?snd.win():snd.lose();
 modal(`<header class="${win?'w':'l'}">${win?'승리!':'아쉬워요, 다시 겨뤄요!'}</header><section><p class="big code">${G.sc[me.side]} : ${G.sc[1-me.side]}</p><div class="res"><div><b>${G.n>1?me.ko:s.hit}</b>${G.n>1?'쓰러뜨림':'명중'}</div><div><b>${Math.round(s.dmg)}</b>준 피해</div><div><b>${s.ok} / ${s.n}</b>맞힌 문제</div><div><b>+${s.xp}</b>경험치</div></div>${up?`<p class="note"><b>레벨 ${Store.level()}이 됐어요!</b>${nw.length?'새 의상: '+nw.map(r=>r[0]).join(', '):''}</p>`:''}${net()&&!room.host?'<p>방장이 시작하면 다음 판이 바로 열려요.</p>':''}<div class="line">${net()&&!room.host?'':'<button class="go" data-a="again">한 판 더</button>'}${net()&&room.host?'<button data-a="toroom">방으로</button>':''}<button data-a="menu">로비로</button></div></section>`,'mid')};
const leave=()=>{closeBook();unlock();clearFx();G=null;clean();me=null;if(hand)cam.remove(hand);hand=null;if(room){room.close();room=null}mode='menu';$('#hud').hidden=true;$('#menu').hidden=false;hudSay('',0);shut();lobby()};
const pause=()=>{if(mode!='fight')return;const on=net();unlock();if(!on)mode='pause';closeBook();
 modal(`<header>${on?'결투는 계속되고 있어요!':'잠시 멈춤'}</header><section>${helpHtml()}<div class="line"><button class="go" data-a="resume">돌아가기</button><button data-a="set">설정</button><button data-a="menu">그만하기</button></div></section>`)};
const resume=()=>{shut();if(mode=='pause')mode='fight';lock()};
const helpHtml=()=>isTouch()?'<div class="ctl"><span><b>왼손</b>밀어서 이동</span><span><b>오른손</b>밀어서 둘러보기</span><span><b>빨간 버튼</b>마법 발사</span><span><b>방어막</b>앞에서 오는 마법 막기</span><span><b>순간이동</b>가는 쪽으로 휙!</span><span><b>마법책</b>문제 풀고 강화</span></div>'
 :'<div class="ctl"><span><b>W A S D</b>이동</span><span><b>마우스</b>조준</span><span><b>좌클릭</b>마법 발사</span><span><b>우클릭</b>방어막</span><span><b>Space</b>점프</span><span><b>Shift</b>회피</span><span><b>Q</b>특수 주문</span><span><b>E</b>순간이동</span><span><b>F</b>마법책 (답은 1~4)</span><span><b>Esc</b>멈춤</span></div>';
const help=()=>new Promise(r=>{S.help=true;save();modal(`<header>결투 방법</header><section>${helpHtml()}<p><b>마법책</b>을 펼쳐 문제를 맞히면 ${CFG.POWER}초 동안 마법이 ${CFG.POWER_X}배 강해져요. 펼친 채로도 움직이고 쏠 수 있어요.</p><p>라운드를 시작할 때, 그리고 ${CFG.SEG}초마다 <b>모두에게 같은 문제</b>가 나와요. 맞히면 아이템을 하나 고르고, 틀리면 체력이 ${CFG.MISS} 줄어요.</p><div class="line"><button class="go" data-a="ok">알겠어요!</button></div></section>`);onAct=a=>{if(a=='ok'){onAct=null;shut();r()}}});
let QK=null,onAct=null;
const ITEMS={
 heal:{n:'회복 물약',t:'체력 +40',col:'#d23a55',ic:'M40 16H60V40H84V60H60V84H40V60H16V40H40Z',give:m=>m.hp=Math.min(125,m.hp+40)},
 shield:{n:'보호막',t:'보호막 +'+CFG.ARMOR,col:'#2f6fe0',ic:IC.guard,give:m=>m.arm=Math.min(CFG.ARMOR_MAX,m.arm+CFG.ARMOR)},
 power:{n:'강화 마법',t:'다음 문제까지 '+CFG.POWER_X+'배',col:'#c75a00',ic:'M58 6L20 56H46L38 94L80 40H54Z',give:m=>m.pow=Math.max(m.pow,CFG.SEG)},
 speed:{n:'바람 신발',t:'다음 문제까지 빠르게',col:'#157a3a',ic:'M12 30H46L54 48L84 56Q92 60 90 78H12Z',give:m=>m.fast=CFG.SEG},
 haste:{n:'주문 모래시계',t:'특수 주문이 2배 빨리 돌아와요',col:'#6d3fc0',ic:'M22 8H78V20Q74 38 56 50Q74 62 78 80V92H22V80Q26 62 44 50Q26 38 22 20Z',give:m=>{m.haste=CFG.SEG;for(const k of['q','e'])m.cd[k]=m.nx[k]=0}},
 ice:{n:'얼음 바람',t:'상대가 6초 동안 느려져요',col:'#0b7fa3',ic:IC.qi,give:m=>foes(m).forEach(f=>f.slow=6)}};
const judge=(m,i)=>{const q=G.cur,ok=!!q&&q.c[i]!==undefined&&q.c[i]===q.a;G.ans[m.i]=i;m.gift=ok;if(ok&&m!==me)m.ok++;if(!ok)m.hp=Math.max(1,m.hp-CFG.MISS);return ok};
const gift=(m,k)=>{if(!m.gift||!Object.prototype.hasOwnProperty.call(ITEMS,k))return;m.gift=false;ITEMS[k].give(m)};
const startQuiz=()=>{for(const m of men)if(m.dead>0)revive(m);const g=G,d=Quiz.next();G.ph++;G.set=false;G.q=d;G.cur=Quiz.from(d);G.ans=men.map(()=>null);G.rdy=men.map(()=>false);tell({t:'quiz',ph:G.ph,q:d});const ph=G.ph;
 for(const m of men)if(m.bot&&G.cur){if(judge(m,Math.random()<DIFF[G.diff].quiz?G.cur.c.indexOf(G.cur.a):-1))gift(m,P(Object.keys(ITEMS)))}
 setTimeout(()=>{if(net()&&alive(g,ph)&&!g.set)allReady()},(CFG.LOCK+Quiz.time(G.cur||{q:'',c:[]})+18)*1000);askAll(d)};
const check=()=>{if(G?.rdy&&!G.set&&!fighting()&&mode!='pause'&&men.every(m=>m.bot||G.rdy[m.i]))allReady()};
const allReady=()=>{G.set=true;for(const m of men)if(!m.bot&&G.ans[m.i]===null)judge(m,-1);tell({t:'res',ph:G.ph});resumeFight()};
const resumeFight=()=>{QK=onAct=null;G.set=true;G.cur=null;G.left=CFG.SEG;board();hud();count('')};
const tally=(ok,d)=>{G.st.n++;if(ok){me.ok=++G.st.ok;PT?.right(rankOf(me));addXp(5);const t=Store.today();t.dayN++;if(t.dayN>=Store.DAY&&!t.dayGot){t.dayGot=true;addXp(Store.DAY_XP);hudSay('오늘의 도전 성공!',1500,'경험치 +'+Store.DAY_XP)}save()}else if(d)Quiz.miss(d)};
const askAll=async d=>{const g=G,ph=G.ph,first=g.fresh,off=()=>!alive(g,ph)||g.set||mode!='quiz';g.fresh=false;mode='over';closeBook();clearFx();firing=touch.fire=false;
 hudSay(first?(g.n>1?'팀전 시작!':g.round+'라운드'):'마법 수업 시간!',1100,'모두 같은 문제를 풀어요');snd.book();await wait(1100);if(!alive(g,ph)||g.set)return;mode='quiz';unlock();
 const q=g.cur;if(q)await askOne(q,d,off);if(off())return;
 if(auth()){g.rdy[me.i]=true;check()}else toHost({t:'rdy',ph});
 if(!off())modal('<header>준비 끝!</header><section class="mid"><p>친구들이 문제를 풀고 있어요. 잠깐만 기다려요.</p></section>')};
const askOne=async(q,d,off)=>{const T=Quiz.time(q);
 modal(`<header>문제를 맞히면 아이템 획득!</header><section class="qz"><div><div id="q">${fmt(q.q)}</div><div class="fig">${q.fig||''}</div></div><div><div class="clock"><span><i id="qb"></i></span><b id="qs">${T}초</b></div><p class="lab" id="warn">${T>CFG.QTIME?'글이 길어서 '+T+'초를 줘요. ':''}조심! 틀리거나 시간이 지나면 체력이 ${CFG.MISS} 줄어요.</p><div class="ans">${q.c.map((x,i)=>`<button data-q="${i}" disabled><em>${i+1}</em><span>${Quiz.unit(q,x)}</span></button>`).join('')}</div><div class="line"><button data-a="hint">힌트 보기</button></div><div id="msg" aria-live="polite"><p class="lab">문제를 읽어 보세요</p></div></div></section>`);
 await wait(CFG.LOCK*1000);if(off())return;const bs=[...document.querySelectorAll('#ov .ans button')];bs.forEach(b=>b.disabled=false);if($('#msg .lab'))$('#msg').innerHTML='';
 const i=await new Promise(done=>{const end=performance.now()+T*1000;let was=T;const tm=setInterval(()=>{if(off()){clearInterval(tm);return done(null)}const l=end-performance.now(),n=Math.max(0,Math.ceil(l/1000));pct($('#qb'),l/T/10);if(n!=was){was=n;$('#qs').textContent=n+'초';if(n<=5&&n){$('.clock').classList.add('hurry');snd.tick()}}if(l<=0)QK?.pick(-1)},100);
  QK={pick:i=>{if(!int(i,-1,q.c.length-1))return;QK=null;clearInterval(tm);done(i)}}});if(i===null||off())return;
 if(!auth())toHost({t:'ans',ph:G.ph,i});const ok=judge(me,i);tally(ok,d);hud();$('#warn')?.remove();$('[data-a=hint]')?.parentNode.remove();
 bs.forEach((b,j)=>{b.disabled=true;if(q.c[j]===q.a)b.classList.add('ok');else if(j==i)b.classList.add('no')});
 if(ok){snd.ok();$('#msg').innerHTML='<div class="note"><b>정답!</b> 마법 '+(rankOf(me)+1)+'단계 '+rankBar(rankOf(me))+'</div>';await wait(700);if(off())return;return pickItem(off)}
 snd.no();$('#msg').innerHTML=`<div class="note"><b>${i<0?'시간이 다 됐어요! ':''}정답은 ${Quiz.unit(q,q.a)}</b>${fmt(q.e||'')}</div><p class="lab">체력이 ${CFG.MISS} 줄었어요. 지금 체력 ${Math.ceil(me.hp)}</p><div class="line"><button class="go" data-a="got" disabled>알겠어요!</button></div>`;$('#msg').scrollIntoView({block:'end'});
 await wait(1500);if(off())return;const b=$('[data-a=got]');b.disabled=false;if(net())b.textContent='알겠어요! (10초 뒤 자동)';
 await new Promise(r=>{onAct=a=>{if(a=='got'){onAct=null;r()}};if(net())setTimeout(r,10000)})};
const pickItem=async off=>{const ks=mix(Object.keys(ITEMS)).slice(0,3);modal('<header class="w">정답! 아이템을 하나 고르세요</header><section><div class="items">'+ks.map((k,i)=>'<button data-q="'+i+'" disabled style="background:'+ITEMS[k].col+'"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="'+ITEMS[k].ic+'"/></svg><strong>'+(i+1)+'. '+ITEMS[k].n+'</strong><span>'+ITEMS[k].t+'</span></button>').join('')+'</div></section>');
 await wait(800);if(off())return;document.querySelectorAll('.items button').forEach(b=>b.disabled=false);
 const i=await new Promise(r=>{QK={pick:i=>{if(!ks[i])return;QK=null;r(i)}};if(net())setTimeout(()=>r(0),10000)});QK=null;if(off())return;gift(me,ks[i]);if(!auth())toHost({t:'item',ph:G.ph,k:ks[i]});snd.win();hud()};
let BK=null;
const openBook=()=>{if(BK){closeBook();me.cd.book=4;return}if(me.cd.book>0||!fighting()||me.hp<=0)return;if(net()&&!room.host){me.cd.book=1;toHost({t:'bk',ph:G.ph});return}showBook(Quiz.next(true))};
const showBook=d=>{const q=Quiz.from(d);if(!q||!fighting()||me.hp<=0)return;BK={d,q};G.used=(G.used||0)+1;if(G.used>2)G.used=2;snd.book();const b=$('#book');b.hidden=false;b.innerHTML=`<button class="x" data-bx aria-label="마법책 닫기">닫기</button><p>${fmt(q.q)}</p><div class="ans">${q.c.map((x,i)=>`<button data-b="${i}"><em>${i+1}</em><span>${Quiz.unit(q,x)}</span></button>`).join('')}</div>`;did('open')};
const closeBook=()=>{BK=null;$('#book').hidden=true;$('#book').textContent=''};
const answerBook=i=>{const b=BK;if(!b||b.done||b.q.c[i]===undefined)return;b.done=true;const ok=b.q.c[i]===b.q.a;tally(ok,b.d);me.cd.book=CFG.BOOK_CD;if(net()&&!room.host)toHost({t:'ba',ph:G.ph,i});
 document.querySelectorAll('#book .ans button').forEach((x,j)=>{x.disabled=true;if(b.q.c[j]===b.q.a)x.classList.add('ok');else if(j==i)x.classList.add('no')});
 if(ok){me.pow=CFG.POWER;snd.win();const up=rankUp();hudSay('강화 마법!',up?1500:900,`${CFG.POWER}초 동안 ${CFG.POWER_X}배`+(up?'<br>'+up:''));did('book')}else snd.no();
 setTimeout(()=>{if(BK===b)closeBook()},ok?500:1800)};
const TASK=[['move','움직여 보기'],['jump','점프하기'],['fire','표적 3개 맞히기'],['guard','방어막 쓰기'],['q','특수 주문 쓰기'],['e','순간이동하기'],['book','마법책 문제 맞히기']];
const did=k=>{if(G?.type!='practice'||G.task[k])return;if(k=='fire'&&G.st.hit<3)return;if(!TASK.some(t=>t[0]==k))return;G.task[k]=1;taskShow();snd.ok();if(TASK.every(t=>G.task[t[0]]))hudSay('연습 끝! 이제 결투할 준비가 됐어요',2500)};
const taskShow=()=>{$('#task').innerHTML='<h3>연습장</h3><ul>'+TASK.map(([k,n])=>`<li class="${G.task[k]?'ok':''}">${G.task[k]?'✔':'·'} ${n}</li>`).join('')+'</ul>'};
const practice=()=>{setup('practice');place(me);me.z=11.4;me.x=2.6;taskShow();
 [[-3,6.6,2.4],[3,-7,4],[-6,-11,3],[8,-3,2]].forEach(([x,z,a],i)=>{const g=new THREE.Group();W.cube(g,'#9a6240',.16,1.1,.16,0,.55,0);W.cube(g,'#9a6240',.8,.12,.8,0,.06,0);for(const[r,c,o]of[[.62,'#ffffff',0],[.44,'#e0596b',.03],[.24,'#ffcf4a',.06]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.14,20),W.mat(c));m.rotation.x=Math.PI/2;m.position.set(0,1.5,o);m.castShadow=true;g.add(m)}scene.add(g);dummies.push({dummy:true,g,x,y:0,z,bx:x,a,i,hp:40,arm:0,guard:0,slow:0,yaw:0})});
 $('#score').hidden=true;hud();mode='fight';hudSay('연습장',1200,'표적을 맞혀 보세요');lock()};
const stepDummies=dt=>{for(const d of dummies){if(d.hp<=0){d.g.visible=!!KN?.lay(d);d.back-=dt;if(d.back<=0){KN?.clear(d);d.hp=40;d.g.visible=true}continue}d.slow-=dt;d.ph=(d.ph||d.i)+dt*(d.slow>0?.35:.9);const x=d.x;d.x=d.bx+Math.sin(d.ph)*d.a;d.mx=(d.x-x)/Math.max(dt,.001);d.mz=0;d.flash-=dt;d.g.position.set(d.x,0,d.z);d.g.scale.setScalar(d.flash>0?1.1:1);d.g.rotation.set(0,Math.atan2(me.x-d.x,me.z-d.z),0);KN?.lean(d,d.g)}};
const stepBot=(b,dt)=>{const A=b.bot,D=DIFF[G.diff],E=eye(b),es=foes(b).filter(m=>m.hp>0);if(!es.length){b.run=0;return}
 A.lt=(A.lt||0)-dt;if(A.lt<=0||!A.t||A.t.hp<=0){A.lt=rnd(.4,.8);let bs=1e9;for(const m of es){const s=Math.hypot(m.x-b.x,m.z-b.z)+(W.sees(E,eye(m))?0:15)-(m===A.t?3:0);if(s<bs){bs=s;A.t=m}}}
 const T=A.t,dx=T.x-b.x,dz=T.z-b.z,dist=Math.hypot(dx,dz),chest=v3(T.x,T.y+1.1,T.z),see=W.sees(E,chest)||W.sees(E,eye(T));
 A.seen=see?A.seen+dt:0;A.tt-=dt;const near=A.goal&&Math.hypot(A.goal.x-b.x,A.goal.z-b.z)<.8;
 if(A.tt<=0||near||!A.f){let best=null,bs=-1e9;for(let i=0;i<14;i++){const c=W.cell(rnd(-W.HX+1,W.HX-1),rnd(-W.HZ+1,W.HZ-1)),p=W.at(c),q=Math.hypot(p.x-T.x,p.z-T.z);let s=-Math.abs(q-10)-.35*Math.hypot(p.x-b.x,p.z-b.z)+rnd(0,4);if(W.sees(v3(p.x,1.6,p.z),chest))s+=b.hp<30?-4:6;if(zones.some(z=>z.p.side!=b.side&&Math.hypot(p.x-z.x,p.z-z.z)<z.r+1))s-=9;if(s>bs){bs=s;best=[c,p]}}A.f=W.field(best[0]);A.goal=best[1];A.tt=rnd(1.4,3)}
 const n=W.stepTo(A.f,b.x,b.z);let mx=n.x-b.x,mz=n.z-b.z;const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;b.wish={x:mx,z:mz};
 const sp=D.sp*(b.slow>0?.55:1)*(b.fast>0?1.35:1)*(b.dashT>0?2.6:1);b.dashT-=dt;const ox=b.x,oz=b.z;if(!W.move(b,mx*sp*dt,mz*sp*dt,dt)&&!b.air&&Math.random()<dt*5){b.vy=CFG.JUMP;A.tt=Math.min(A.tt,.4)}
 if(!b.air&&see&&Math.random()<dt*.35)b.vy=CFG.JUMP;for(const m of men)if(m!==b&&m.hp>0){const p=b.x-m.x,q=b.z-m.z,l=Math.hypot(p,q);if(l<.95&&l>.01)W.move(b,p/l*dt*2.5,q/l*dt*2.5,0)}b.mx=(b.x-ox)/Math.max(dt,.001);b.mz=(b.z-oz)/Math.max(dt,.001);b.run+=((Math.hypot(b.mx,b.mz)>1?1:0)-b.run)*Math.min(1,dt*10);
 const w=CLASSES[b.cls].fire,t=dist/w.speed*D.lead,ax=dx+(T.mx||0)*t,az=dz+(T.mz||0)*t,yaw=Math.atan2(-ax,-az)+(see?0:Math.sin(clock)*.4);let a=yaw-b.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));b.yaw+=clamp(a,-6*dt,6*dt);b.pitch=Math.atan2(T.y+1.1-E.y,dist);
 A.et-=dt;if(A.et<=0){A.et=rnd(.3,.7);A.err=[rnd(-1,1)*D.err,rnd(-1,1)*D.err*.6]}
 const aim=()=>{const y=b.yaw+A.err[0],p=b.pitch+A.err[1];return v3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))};
 if(A.seen>D.react&&!(T.safe>0)&&Math.abs(a)<.25){const f=aim(),o=E.clone().addScaledVector(f,.5);o.y-=.14;if(!(b.cd.q>0)&&dist>5&&dist<16&&Math.random()<dt*.6){const h=f.clone();if(CLASSES[b.cls].q.lob)h.y+=dist*.011;cast(b,'q',o,h.normalize())}else cast(b,'fire',o,f)}
 for(const s of shots)if(s.p.side!=b.side&&!s.dodge?.has(b)){const d=Math.hypot(s.x-b.x,s.z-b.z);if(d<9){(s.dodge=s.dodge||new Set).add(b);if(Math.random()<D.def*(s.big?1.6:.5))cast(b,'guard');else if(Math.random()<D.def*.5&&!(b.cd.dash>0)){b.cd.dash=3;b.dashT=.17}}}
 if(b.hp<45&&see&&Math.random()<dt*D.def)cast(b,'e');
 b.cd.book=(b.cd.book||rnd(12,26))-dt;if(b.cd.book<=0){b.cd.book=rnd(22,34);if(Math.random()<D.quiz){b.pow=CFG.POWER*.6;b.ok++;ring(b.x,b.y+1,b.z,CLASSES[b.cls].col,2);if(G.n==1)hudSay('라이벌이 강해졌어요!',900)}}};
let seats=[],info=null,idle=0;
const inRoom=()=>room&&!G;
const goNet=code=>{room?.close();seats=[];info=null;const r=room=Net.open(code,card,{ready:()=>{if(room!==r)return;seats=Array(S.nn*2).fill(null);seats[0]={me:1};rest();netView('room')},slow:()=>room===r&&netView('slow'),
 fail:t=>{if(room===r){room=null;netView('home',t)}},
 may:()=>G&&mode!='end'?'play':seats.includes(null)?'':'full',
 join:(p,d)=>{if(room!==r)return;if(!r.host)return netView('met');const a=seats.map((s,i)=>s?-1:i).filter(i=>i>=0);if(!a.length)return r.kick(p);const cnt=t=>seats.filter((s,i)=>s&&i%2==t).length,t=cnt(0)<=cnt(1)?0:1;const i=a.find(i=>i%2==t)??a[0];seats[i]={p,card:readCard(d)};rest();snd.win();sync()},
 msg:(p,d)=>{if(room===r)r.host?hostMsg(p,d):netMsg(d)},
 lost:(p,bye)=>{if(room!==r)return;
  if(r.host){const i=seats.findIndex(s=>s?.p===p);if(i>=0)seats[i]=null;sync();const m=men.find(m=>m.peer===p);if(G&&m){botMind(m);if(mode!='end'){hudSay(m.name+' 나감',1300,'컴퓨터가 이어받아요');if(G.ans&&mode!='fight')check()}}return}
  room=null;r.close();if(!G&&!bye)return goNet(r.code);if(!G)return netView('home',bye?'방장이 방을 닫았어요.':'방장과 연결이 끊어졌어요.');
  G.ph=-1;mode='end';QK=null;closeBook();unlock();modal('<header class="l">방장과 연결이 끊어졌어요</header><section><p>방장이 나갔거나 인터넷이 끊겼어요. 모은 경험치는 그대로예요.</p><div class="line"><button class="go" data-a="menu">로비로</button></div></section>','mid')}});netView(r.host?'open':'find')};
let lamp=null;setInterval(async()=>{if(!room){try{await lamp?.release?.()}catch(e){}lamp=null;return}if(lamp||document.hidden||!navigator.wakeLock)return;lamp={};try{const w=lamp=await navigator.wakeLock.request('screen');w.onrelease=()=>{if(lamp===w)lamp=null}}catch(e){}},3000);
const rest=()=>{clearTimeout(idle);const r=room;idle=setTimeout(()=>{if(room!==r||!r)return;if(G&&mode!='end')return rest();if(G)leave();r.close();room=null;netView('home','10분 동안 반응이 없어서 방을 닫았어요.')},600000)};
const seatInfo=()=>seats.map(s=>!s?0:s.me?card():{n:s.card.n,c:s.card.c,r:s.card.r});
const sync=()=>{if(!room?.host)return;const l=seatInfo();seats.forEach((s,i)=>s?.p?.send({t:'room',s:l,i,q:Quiz.name()}));if(!G)netView('room')};
const swap=i=>{const s=seats[i],j=seats.findIndex((x,k)=>!x&&k%2!=i%2);if(!s||j<0)return false;seats[i]=null;seats[j]=s;sync();return true};
const resize=n=>{const l=seats.filter(Boolean);if(l.length>n*2)return;S.nn=n;save();const old=seats;seats=Array(n*2).fill(null);const left=[];old.forEach((s,i)=>{if(!s)return;if(i<n*2)seats[i]=s;else left.push(s)});for(const s of left)seats[seats.indexOf(null)]=s;sync()};
const startNet=()=>{if(!room?.host)return;rest();const list=seats.map(s=>!s?botCard():s.me?card():{...s.card,name:undefined,b:0}),my=seats.findIndex(s=>s?.me);seats.forEach((s,i)=>s?.p?.send({t:'match',m:list,i}));setup('net',seats.length/2,list,my);seats.forEach((s,i)=>{if(s?.p)men[i].peer=s.p});S.play++;save();Count.play();startRound()};
const hostMsg=(p,d)=>{
 if(d.t=='sw'){if(!G||mode=='end'){rest();swap(seats.findIndex(s=>s?.p===p))}return}
 const m=men.find(m=>m.peer===p);if(!G||!m||d.ph!==G.ph)return;
 switch(d.t){
 case'p':if(d.l===m.life&&m.hp>0)m.tg=[num(d.x,W.HX),clamp(num(d.y,20),0,20),num(d.z,W.HZ),num(d.w,1e4),num(d.v,1.6)];return;
 case'c':return guestCast(m,d);
 case'ans':if(!fighting()&&G.ans&&G.ans[m.i]===null&&!G.set)judge(m,int(d.i,-1,9)?d.i:-1);return;
 case'item':if(!fighting()&&!G.set)gift(m,d.k);return;
 case'rdy':if(!fighting()&&G.rdy&&!G.set&&G.ans[m.i]!==null){G.rdy[m.i]=true;check()}return;
 case'bk':if(fighting()&&m.hp>0&&!(clock<(m.nx.book||0)-.5)){m.nx.book=clock+1;m.bk=Quiz.next(true);p.send({t:'bq',ph:G.ph,q:m.bk})}return;
 case'ba':if(m.bk){const q=Quiz.from(m.bk);m.bk=null;m.nx.book=clock+CFG.BOOK_CD-1;if(fighting()&&m.hp>0&&q&&q.c[d.i]===q.a){m.pow=CFG.POWER;m.ok++;ring(m.x,m.y+1,m.z,CLASSES[m.cls].col,2)}}}};
const netMsg=d=>{
 if(d.t=='room'){if(Array.isArray(d.s)&&d.s.length>=2&&d.s.length<=10&&int(d.i,0,d.s.length-1)){info={s:d.s.map(x=>x?readCard(x):null),i:d.i,q:String(d.q).slice(0,40)};if(!G)netView('room');else if(mode=='end'&&d.back)leaveGame()}return}
 if(d.t=='match'){if(Array.isArray(d.m)&&d.m.length>=2&&d.m.length<=10&&d.m.length%2==0&&int(d.i,0,d.m.length-1)&&(!G||mode=='end')){setup('net',d.m.length/2,d.m,d.i);S.play++;save();mode='over'}return}
 if(!G||G.type!='net')return;const cur=d.ph===G.ph,who=i=>int(i,0,men.length-1)?men[i]:null;
 switch(d.t){
 case'p':if(!cur||!Array.isArray(d.m))return;if(fighting())G.left=num(d.f,999);d.m.forEach((a,i)=>{const m=men[i];if(!m||!Array.isArray(a))return;a=a.map(v=>num(v,1e4));if(m!==me)m.tg=a.slice(0,5);if(!fighting())return;const was=m.hp;[m.hp,m.arm,m.pow,m.slow]=a.slice(5,9);if(m!==me){m.guard=a[9];if(a.length>11)m.ok=a[11]}m.safe=a[10];if(was<=0&&m.hp>0&&m!==me){m.x=a[0];m.y=a[1];m.z=a[2]}});return;
 case'c':{const m=cur&&fighting()&&who(d.i);if(!m||m===me||!['fire','q','e','guard'].includes(d.k))return;const o=Array.isArray(d.o)?v3(...d.o.slice(0,3).map(v=>num(v,40))):eye(m),v=Array.isArray(d.d)?v3(...d.d.slice(0,3).map(v=>num(v,1))):dirOf(m);if(v.lengthSq()>.2)doCast(m,d.k,o,v.normalize());return}
 case'round':if(int(d.r,1,99)&&int(d.ph,1,1e5)&&score(d.s)){G.ph=d.ph;G.round=d.r;G.seg=0;beginRound()}return;
 case'go':if(cur&&mode!='fight'&&mode!='end'){shut();lock();goFight()}return;
 case'quiz':if(int(d.ph,1,1e5)){G.ph=d.ph;G.q=d.q;G.cur=Quiz.from(d.q);G.ans=[];G.set=false;if(!G.fresh)G.seg++;askAll(d.q)}return;
 case'res':if(cur)resumeFight();return;
 case'ko':{const t=cur&&who(d.i),b=who(d.by);if(t&&b&&score(d.s)){b.ko++;showKo(t,b,KN?.read(d.v))}return}
 case're':{const m=cur&&who(d.i);if(m&&int(d.l,0,1e5)){m.life=d.l;place(m);m.safe=CFG.SAFE;if(m===me)hudSay('다시 출발!',700)}return}
 case'end':if(int(d.w,0,1)&&int(d.ph,1,1e5)&&score(d.s)){G.ph=d.ph;showEnd(d.w,KN?.read(d.v))}return;
 case'fin':finish();return;
 case'bq':if(cur)showBook(d.q);return;
 case'ev':if(d.k=='hit'){hitMark(d.h);if(!d.q)G.st.hit++;G.st.dmg+=clamp(num(d.n,200),0,200)}else if(d.k=='hurt'){hurtFx(num(d.x,40),num(d.z,40),d.q);if(fighting()&&me.hp>0)KN?.hit(me,KN.read(d.v))}}};
const score=s=>{if(!Array.isArray(s)||!int(s[0],0,9999)||!int(s[1],0,9999))return false;G.sc=[s[0],s[1]];return true};
const leaveGame=()=>{clean();G=null;me=null;if(hand)cam.remove(hand);hand=null;mode='menu';$('#hud').hidden=true;$('#menu').hidden=false;hudSay('',0);lobby();netView('room')};
const toRoom=()=>{rest();const l=seatInfo();seats.forEach((s,i)=>s?.p?.send({t:'room',s:l,i,q:Quiz.name(),back:1}));leaveGame()};
let nt=0;const stepNet=dt=>{nt-=dt;if(nt>0)return;nt=.05;if(mode!='fight'&&mode!='count')return;
 if(!room.host){const p=room.peers[0];if(p&&!p.busy()&&me.hp>0)p.send({t:'p',ph:G.ph,l:me.life,x:r2(me.x),y:r2(me.y),z:r2(me.z),w:r2(me.yaw),v:r2(me.pitch)});return}
 const d={t:'p',ph:G.ph,f:r2(G.left),m:men.map(m=>[m.x,m.y,m.z,m.yaw,m.pitch,m.hp,m.arm,m.pow,m.slow,m.guard,m.safe,m.ok].map(r2))};for(const m of men)if(m.peer&&!m.peer.busy())m.peer.send(d)};
const stepPeer=(m,dt)=>{const t=m.tg,x=m.x,z=m.z;
 if(room?.host)m.room=Math.min(14,m.room+13*dt);
 if(t){const gx=t[0]-x,gz=t[2]-z,l=Math.hypot(gx,gz);let s=l*(l>5?1:Math.min(1,dt*15));if(room?.host){s=Math.min(s,m.room);m.room-=s}if(l>.001){m.x+=gx/l*s;m.z+=gz/l*s}m.y+=(t[1]-m.y)*Math.min(1,dt*15);const a=t[3]-m.yaw;m.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*15);m.pitch=t[4]}
 const q=Math.max(dt,.001);m.mx=(m.x-x)/q;m.mz=(m.z-z)/q;m.run+=(Math.min(1,Math.hypot(m.mx,m.mz)/5)-m.run)*Math.min(1,dt*10)};
const link=()=>location.href.split(/[?#]/)[0]+'?r='+room.code;
const sizes=(k,v,max=1)=>'<div class="seg">'+[1,2,3,4,5].map(n=>'<button data-'+k+'="'+n+'" class="'+(n==v?'on':'')+'"'+(n<max?' disabled':'')+'>'+n+' : '+n+'</button>').join('')+'</div>';
const roomHtml=()=>{const h=room.host,list=h?seats.map(s=>!s?null:s.me?readCard(card()):s.card):info.s,my=h?seats.findIndex(s=>s?.me):info.i,n=list.length/2,web=/^http/.test(location.protocol),c=room.code,cnt=list.filter(Boolean).length;
 const col=t=>'<div class="tm" style="--k:'+(t==my%2?TEAM[0]:TEAM[1])+'"><b>'+(t==my%2?'우리 팀':'상대 팀')+'</b>'+list.map((p,i)=>i%2!=t?'':'<span class="'+(i==my?'me':'')+'">'+(p?gemIc(p.c)+p.name+(i==my?' (나)':''):'<i>빈자리 (컴퓨터)</i>')+'</span>').join('')+'</div>';
 return'<header>'+n+' : '+n+' 결투 방</header><section>'+(h?'<p class="lab">친구에게 이 번호를 알려 주세요</p>':'')+'<p class="big code mid">'+c.slice(0,3)+' '+c.slice(3)+'</p>'+(h?sizes('nn',n,Math.ceil(cnt/2)):'')+'<div class="tms">'+col(my%2)+col(1-my%2)+'</div><p class="lab">문제: '+(h?Quiz.name():info.q.replace(/[<>&]/g,''))+(h?' · 컴퓨터 실력: '+DIFF[S.diff].n:'')+'</p>'+(h?(cnt<2?'<p>친구가 들어오면 위에 별명이 보여요. 이 화면을 켜 두세요.</p>':''):'<p>방장이 시작하기를 기다리고 있어요.</p>')+'<div class="line">'+(h?'<button class="go" data-a="go"'+(cnt<2?' disabled':'')+'>결투 시작</button>':'')+(n>1||!h?'<button data-a="swap">팀 바꾸기</button>':'')+(h&&web?'<button data-a="link">초대 주소 보내기</button>':'')+(h?'<button data-a="rquiz">문제 고르기</button>':'')+'<button data-a="cancel">나가기</button></div></section>'};
const netView=(v,err)=>{const c=room?.code||'';
 modal(v=='room'?(room.host||info?roomHtml():'<header>들어가는 중</header>'):v=='home'?'<header>친구와 결투</header><section>'+(err?'<p class="err">'+err+'</p>':'')+'<p>한 사람이 방을 만들고 번호를 알려 주면, 친구들이 그 번호로 들어와요. 1:1부터 5:5까지 할 수 있고 빈자리는 컴퓨터가 채워요.</p><p>친구에게는 <b>'+nickOf(S.nick)+'</b>로 보여요. 이름이나 대화는 오가지 않아요.</p><p class="lab">몇 명이 겨룰까요?</p>'+sizes('nh',S.nn)+'<div class="line"><button class="go" data-a="make">방 만들기</button><span class="lab">또는</span><input id="ncode" inputmode="numeric" maxlength="7" placeholder="방 번호" aria-label="방 번호 6자리"><button data-a="join">들어가기</button><button data-a="close" style="margin-left:auto">로비로</button></div></section>'
 :v=='slow'?'<header>친구를 찾고 있어요</header><section class="mid"><p class="big code">'+c.slice(0,3)+' '+c.slice(3)+'</p><p>아직 이어지지 않았어요. 번호가 맞는지, <b>방장이 게임 화면을 켜 두었는지</b> 확인해 주세요.</p><button data-a="cancel">취소</button></section>'
 :'<header>'+({open:'방을 만들고 있어요',find:'친구를 찾고 있어요',met:'방에 들어가고 있어요'})[v]+'</header><section class="mid"><p>잠깐만 기다려요.</p><button data-a="cancel">취소</button></section>')};
let show=null;const lobbyMan=on=>{W.drop(show);show=null;if(on){show=W.wizard(S.cls,S.robe);show.position.set(0,0,5.6);scene.add(show)}};
const lobby=()=>{Store.today();const c=CLASSES[S.cls],lv=Store.level();
 $('#who').innerHTML=`<span>${nickOf(S.nick)}</span><button data-a="nick">별명 바꾸기</button><span class="lv">레벨 ${lv}</span><span class="xp"><i style="width:${S.xp%100}%"></i></span>`;
 $('#nav').innerHTML=`<button class="main" data-a="bot"><strong>컴퓨터와 결투</strong><span>1:1부터 5:5까지, 지금 ${S.np}:${S.np}</span></button><button data-a="net"><strong>친구와 결투</strong><span>온라인 1:1부터 5:5까지</span></button><button data-a="practice"><strong>연습장</strong><span>표적을 맞히며 주문 익히기</span></button><button data-a="quiz"><strong>문제 고르기</strong><span>${Quiz.name()}</span></button><button data-a="set"><strong>설정</strong></button>`;
 $('#side').innerHTML=`<h2>마법사 고르기</h2><div class="cls">${Object.entries(CLASSES).map(([k,x])=>`<button data-c="${k}" class="${k==S.cls?'on':''}" style="--k:${x.robe}">${gemIc(k)}${x.n}</button>`).join('')}</div><p><b>${c.role} · ${c.staff}</b><br>${c.t}</p><p class="lab">의상 (레벨이 오르면 열려요)</p><div class="robes">${ROBES.map((r,i)=>`<button data-r="${i}" class="${i==S.robe?'on':''}" style="--k:${r[1]||c.robe}" ${r[2]>lv?'disabled':''} aria-label="${r[0]}${r[2]>lv?' 레벨 '+r[2]+'에 열려요':''}">${r[2]>lv?'Lv'+r[2]:''}</button>`).join('')}</div><div class="day"><b>오늘의 도전</b> 문제 ${Store.DAY}개 맞히기 ${S.dayGot?'성공!':`(${Math.min(S.dayN,Store.DAY)}/${Store.DAY})`}<div class="xp"><i style="width:${Math.min(100,S.dayN/Store.DAY*100)}%"></i></div></div>`;
 lobbyMan(true)};
const diffView=()=>modal(`<header>컴퓨터와 결투</header><section><p class="lab">몇 명이 겨룰까요?</p>${sizes('np',S.np)}<p>${S.np==1?`먼저 ${CFG.WIN}라운드를 이기면 승리해요.`:`같은 편도 컴퓨터예요. 쓰러져도 ${CFG.BACK}초 뒤 다시 나오고, 더 많이 쓰러뜨린 팀이 이겨요.`}</p><p class="lab">실력을 고르면 바로 시작해요</p><div class="line">${DIFF.map((d,i)=>`<button class="${i==S.diff?'go':''}" data-d="${i}">${d.n}</button>`).join('')}<button data-a="close" style="margin-left:auto">닫기</button></div></section>`);
const quizView=()=>{const p=Quiz.pack();modal(`<header>문제 고르기</header><section><div class="seg">${PACKS.map(x=>`<button data-p="${x.id}" class="${x.id==p.id?'on':''}">${x.n}</button>`).join('')}</div><div class="units"><button data-u="12" class="${p.units[S.unit]?'':'on'}">전 단원</button>${p.units.map((u,i)=>`<button data-u="${i}" class="${i==S.unit?'on':''}">${u.n}</button>`).join('')}</div><div class="line"><button class="go" data-a="close">다 골랐어요</button></div></section>`)};
const seg=(k,o)=>`<div class="seg">${o.map(([v,n])=>`<button data-s="${k}" data-v="${v}" class="${String(+S[k])==v?'on':''}">${n}</button>`).join('')}</div>`;
const shell=window!==parent&&/[?&]in=1/.test(location.search);const viewNow=()=>{try{return localStorage.getItem('magic-rivals-view')||''}catch(e){return''}};
const setView=()=>modal(`<header>설정</header><section><div class="set"><span class="lab">소리</span>${seg('mute',[['0','켜기'],['1','끄기']])}<span class="lab">둘러보기 속도</span>${seg('sens',[['0','느리게'],['1','보통'],['2','빠르게'],['3','아주 빠르게']])}<span class="lab">시야각</span>${seg('fov',[['65','좁게'],['75','보통'],['88','넓게']])}<span class="lab">마법 효과</span>${seg('fx',[['1','보통'],['0','약하게']])}<span class="lab">화면 흔들림</span>${seg('shake',[['1','켜기'],['0','끄기']])}${navigator.vibrate&&isTouch()?`<span class="lab">진동</span>${seg('vib',[['1','켜기'],['0','끄기']])}`:''}${window.INFO?`<span class="lab">로딩·fps 표시</span><div class="seg"><button data-info="1" class="${INFO.on?'on':''}">켜기</button><button data-info="0" class="${INFO.on?'':'on'}">끄기</button></div>`:''}${shell?`<span class="lab">화면 방향</span><div class="seg"><button data-view="land" class="${viewNow()=='land'?'on':''}">가로</button><button data-view="port" class="${viewNow()=='port'?'on':''}">세로</button></div>`:''}</div>${G?'':helpHtml()}<div class="line"><button class="go" data-a="close">닫기</button></div></section>`);
const askView=()=>{if(shell&&!viewNow())modal('<header>휴대폰을 어떻게 들고 할까요?</header><section><div class="pick"><button data-view="land">가로</button><button data-view="port">세로</button></div><p>설정에서 언제든 바꿀 수 있어요.</p></section>','mid')};
const hint=t=>{const s=$('#ov section');if(!s||s.querySelector('.err'))return;s.insertAdjacentHTML('afterbegin','<p class="err"></p>');s.firstChild.textContent=t};
const wide=()=>{if(shell)parent.postMessage({full:1},'*')};
const ACT={bot:diffView,net:()=>netView('home'),practice:()=>{wide();practice()},quiz:quizView,set:setView,nick:()=>{Store.newNick();lobby()},make:()=>{wide();goNet()},join:()=>{const c=$('#ncode').value.replace(/\D/g,'');if(c.length!=6)return netView('home','방 번호는 숫자 6자리예요.');wide();goNet(c)},cancel:()=>{room?.close();room=null;netView('home')},go:()=>{wide();startNet()},swap:()=>{if(room.host){if(!swap(seats.findIndex(s=>s?.me)))hint('상대 팀에 빈자리가 없어요')}else toHost({t:'sw'})},rquiz:quizView,toroom:toRoom,
 close:()=>{if(G&&(mode=='pause'||net())){shut();return mode=='pause'?(mode='fight',pause()):lock()}shut();lobby();if(inRoom())sync()},resume,menu:leave,hint:()=>{const q=G?.cur;if(q&&$('#msg')&&!G.set)$('#msg').innerHTML=`<div class="note"><b>힌트</b>${fmt(q.h||'천천히 다시 읽어 보세요.')}</div>`},
 again:()=>net()?startNet():startBot(),
 link:()=>{const u=link(),b=$('[data-a=link]');if(isTouch()&&navigator.share)navigator.share({title:'율율이의 매직라이벌',text:'나랑 마법 결투하자! 방 번호 '+room.code,url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(()=>b.textContent='주소를 복사했어요',()=>b.textContent=u)}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.a){if(onAct&&(d.a=='ok'||d.a=='got'))return onAct(d.a);return ACT[d.a]?.()}
 if(d.q)return QK?.pick(+d.q);if(d.b)return answerBook(+d.b);if('bx'in d){closeBook();me.cd.book=4;return}
 if(d.np){S.np=+d.np;save();return diffView()}if(d.nh){S.nn=+d.nh;save();const c=$('#ncode').value;netView('home');$('#ncode').value=c;return}if(d.nn)return resize(+d.nn);
 if(d.d){S.diff=+d.d;save();wide();return startBot()}
 if(d.c){S.cls=d.c;save();snd.tick();return lobby()}if(d.r){S.robe=+d.r;save();return lobby()}
 if(d.p){S.pack=d.p;S.unit=12;Quiz.reset();save();return quizView()}if(d.u){S.unit=+d.u;Quiz.reset();save();return quizView()}
 if(d.s){S[d.s]=typeof S[d.s]=='boolean'?d.v=='1':+d.v;save();if(d.s=='fov'&&G){cam.fov=S.fov;cam.updateProjectionMatrix()}return setView()}
 if(d.view){try{localStorage.setItem('magic-rivals-view',d.view)}catch(x){}parent.postMessage({view:d.view},'*');if(mode=='menu'){shut();lobby()}else setView()}});
addEventListener('keydown',e=>{if(e.target.id=='ncode'){if(e.key=='Enter')ACT.join();return}if(e.altKey||e.metaKey)return;
 const n=/^(Digit|Numpad)([1-4])$/.exec(e.code);if(n&&!e.repeat){if(QK)return QK.pick(n[2]-1);if(BK&&fighting())return answerBook(n[2]-1)}
 if(mode!='fight'&&mode!='count')return;if(!$('#ov').hidden)return;
 if(/^(Key[WASDQEF]|Space|Shift|Arrow|Control)/.test(e.code))e.preventDefault();if(e.code=='Escape')return pause();
 key[e.code]=true;if(e.repeat)return;if(e.code=='KeyQ')myCast('q');if(e.code=='KeyE')myCast('e');if(e.code=='KeyF')myCast('book');if(/^Shift/.test(e.code)&&fighting())dash()});
addEventListener('keyup',e=>{key[e.code]=false});
addEventListener('blur',()=>{unlock();if(!isTouch())pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){unlock();pause()}});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){noLock=false;if(!want||!$('#ov').hidden)free()}else if(want&&mode=='fight'&&$('#ov').hidden){want=false;pause()}});
document.addEventListener('pointerlockerror',()=>{noLock=true});
addEventListener('pagehide',()=>{free();return room?.all({t:'bye'})});
const look=(x,y)=>{if(!me)return;me.yaw-=x;me.pitch=clamp(me.pitch-y,-1.5,1.5)};
addEventListener('mousemove',e=>{if((mode=='fight'||mode=='count')&&(document.pointerLockElement||noLock)&&!isTouch()&&$('#ov').hidden){const k=[.0013,.0021,.0032,.0046][S.sens]||.0021;look(clamp(e.movementX,-200,200)*k,clamp(e.movementY,-200,200)*k)}});
$('#c').addEventListener('mousedown',e=>{if(mode!='fight'||isTouch())return;if(!document.pointerLockElement){lock();if(!noLock)return}if(e.button==0)firing=true;if(e.button==2)myCast('guard')});
addEventListener('mouseup',e=>{if(e.button==0)firing=false});
addEventListener('contextmenu',e=>e.preventDefault());
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')document.body.classList.add('touch');try{ac=ac||new AudioContext();if(ac.state=='suspended')ac.resume()}catch(x){}},true);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>3)document.body.classList.remove('touch')},true);
const sk=$('#stick'),kn=$('#stick i'),lz=$('#lz');const stick=e=>{const r=sk.getBoundingClientRect();let x=(e.clientX-r.left-65)/34,y=(e.clientY-r.top-65)/34;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}touch.x=x;touch.z=y;kn.style.transform=`translate(${x*38}px,${y*38}px)`};
lz.onpointerdown=e=>{const r=sk.getBoundingClientRect(),z=lz.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-65,e.clientY-r.top-65)>65){sk.style.left=Math.max(0,e.clientX-z.left-65)+'px';sk.style.bottom=Math.max(0,z.bottom-e.clientY-65)+'px'}lz.setPointerCapture(e.pointerId);stick(e)};
lz.onpointermove=e=>{if(lz.hasPointerCapture(e.pointerId))stick(e)};lz.onpointerup=lz.onpointercancel=()=>{touch.x=touch.z=0;kn.style.transform=sk.style.left=sk.style.bottom=''};
const drag=(el,down,up,dz=0)=>{let id=null,x,y,far,at;el.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||id!==null)return;id=e.pointerId;far=!dz;x=e.clientX;y=e.clientY;at=e.timeStamp;el.setPointerCapture(id);down?.()});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const a=e.clientX-x,b=e.clientY-y;if(!far){if(Math.hypot(a,b)<dz)return;far=true}else if(mode=='fight'||mode=='count'){const v=Math.hypot(a,b)/clamp(e.timeStamp-at,4,60),k=([.006,.01,.015,.021][S.sens]||.01)*(.6+Math.min(1,v/1.2)*.9);look(a*k,b*k*.5)}x=e.clientX;y=e.clientY;at=e.timeStamp});const f=e=>{if(e.pointerId===id){id=null;up?.()}};for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,f)};
drag($('#c'));drag($('#tF'),()=>touch.fire=true,()=>touch.fire=false,9);$('#tJ').onpointerdown=()=>touch.jump=true;$('#tP').onclick=()=>pause();
const stepMe=dt=>{let x=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+touch.x,z=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+touch.z;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 const s=Math.sin(me.yaw),c=Math.cos(me.yaw),wx=x*c+z*s,wz=z*c-x*s,q=Math.hypot(wx,wz);me.wish=q>.2?{x:wx/q,z:wz/q}:null;
 const sp=CFG.SPEED*(me.slow>0?.55:1)*(me.fast>0?1.35:1)*(me.guard>0?.7:1),k=Math.min(1,dt*(me.air?5:14));me.vx+=(wx*sp-me.vx)*k;me.vz+=(wz*sp-me.vz)*k;let vx=me.vx,vz=me.vz;
 if(me.dashT>0){me.dashT-=dt;vx=me.dx*COMMON.dash.speed;vz=me.dz*COMMON.dash.speed}
 if((key.Space||touch.jump)&&!me.air){me.vy=CFG.JUMP;me.air=true;snd.jump();did('jump')}touch.jump=false;
 const ox=me.x,oz=me.z;W.move(me,vx*dt,vz*dt,dt);me.mx=(me.x-ox)/Math.max(dt,.001);me.mz=(me.z-oz)/Math.max(dt,.001);const v=Math.hypot(me.mx,me.mz);me.run+=((v>1?1:0)-me.run)*Math.min(1,dt*10);if(v>3){G.walk=(G.walk||0)+dt;if(G.walk>1)did('move')}
 if((firing||touch.fire)&&!(me.cd.fire>0))myCast('fire');if(G.st.hit>=3)did('fire')};
const cool=(p,dt)=>{for(const k in p.cd)if(!(p.bot&&k=='book'))p.cd[k]=Math.max(0,p.cd[k]-dt);for(const k of['guard','slow','pow','safe','fast','haste'])p[k]=Math.max(0,(p[k]||0)-dt);if(p.haste>0)for(const k of['q','e'])p.cd[k]=Math.max(0,p.cd[k]-dt);p.flash-=dt;if(p.armUp)p.armUp=Math.max(0,p.armUp-dt)};
let bob=0;const view=dt=>{for(const f of men){if(f===me)continue;f.g.visible=f.hp>0;if(!f.g.visible){KN?.lay(f);continue}f.g.position.set(f.x,f.y,f.z);f.g.rotation.set(0,f.yaw+Math.PI,0);KN?.lean(f,f.g);f.g.head.rotation.x=-f.pitch*.7;f.g.bub.visible=f.guard>0;if(PT){if(f.guard>0)fxm(f);if(f.bk){if(Math.hypot(f.x-f.bk.x,f.z-f.bk.z)>2.5)landed(f);else if((f.bk.t-=dt)<0)f.bk=null}if(f.pow>0)PT.hold(f,tip(f),dt,f.cls,rankOf(f),true)}f.g.scale.setScalar(f.safe>0?.92+Math.sin(clock*20)*.05:f.flash>0?1.07:1);W.pose(f.g,clock,f.run,true)}
 bob+=dt*9*me.run*(me.air?0:1);shk=Math.max(0,shk-dt*.8);cam.position.set(me.x+rnd(-1,1)*shk*.3,me.y+(me.hp>0?CFG.EYE:3.2)+Math.sin(bob*2)*.025*me.run+rnd(-1,1)*shk*.3,me.z);cam.rotation.set(me.pitch,me.yaw,S.shake&&KN?KN.roll(me):0);
 hand.visible=me.hp>0;hand.kick=Math.max(0,hand.kick-dt*6);const nar=cam.aspect<1;hand.scale.setScalar(nar?.5:.72);hand.position.set((nar?.16:.4)+Math.sin(bob)*.012*me.run,-.36+Math.abs(Math.cos(bob))*.012*me.run-(me.guard>0?.12:0),-.55+hand.kick*.1);hand.rotation.x=hand.kick*.18;hand.gem.scale.x=1+(me.pow>0?.5+Math.sin(clock*14)*.2:0);if(PT&&me.hp>0&&mode=='fight')PT.hold(me,tip(me),dt,me.cls,rankOf(me),me.pow>0,true);
 dirT-=dt;const e=$('#dir');e.classList.toggle('on',dirT>0);if(dirT<.6)$('#hurt').classList.remove('on');if(dirT>0&&dirAt){const a=Math.atan2(-(dirAt[0]-me.x),-(dirAt[1]-me.z))-me.yaw;e.style.transform=`rotate(${-a}rad)`}};
const lobbyCam=()=>{const w=innerWidth,h=innerHeight,p=w<=640;cam.fov=p?56:34;cam.position.set(0,1.75,12.2);cam.rotation.set(0,0,0);cam.aspect=w/h;let top=p?90:50,bot=p?Math.max(0,innerHeight-($('#nav').getBoundingClientRect().top||h)):20;const l=p?0:$('#nav').getBoundingClientRect().right,r=p?0:w-$('#side').getBoundingClientRect().left;cam.setViewOffset(w,h,(r-l)/2,(bot-top)/2,w,h);if(show){show.rotation.y=Math.sin(clock*.5)*.45;W.pose(show,clock,0,false);show.position.y=0;
  const free=(h-top-bot)/h;const vis=2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z-5.6)*free;show.scale.setScalar(clamp(vis/3.5,.45,1.25));cam.position.y=1.45*show.scale.x;cam.updateProjectionMatrix()}};
let last=0;const loop=t=>{requestAnimationFrame(loop);const ms=t-last,dt=Math.min(.05,ms/1000||0);last=t;clock+=dt;W.tick(clock);
 if(mode=='menu'||!G||!me||!hand)lobbyCam();
 else{if(mode=='fight'){for(const m of men){cool(m,dt);if(m.dead>0&&auth()){m.dead-=dt;if(m.dead<=0)revive(m)}}if(me.hp>0)stepMe(dt);for(const m of men){if(m===me||m.hp<=0)continue;if(m.bot)stepBot(m,dt);else stepPeer(m,dt)}if(G.type=='practice')stepDummies(dt);stepShots(dt);stepZones(dt);if(mode=='fight'&&G.type!='practice'){G.left-=dt;if(auth()&&G.left<=0)timeUp()}}
  if(net()&&room&&!(room.host&&mode=='count'))stepNet(dt);if(mode!='pause'){KN?.step(dt,mode=='fight');stepBits(dt)}view(dt);if(mode!='pause')PT?.step(dt,ms,W.level);hud()}
 W.draw();W.watch(dt,ms)};
$('#ver').textContent='v'+VERSION;lobby();askView();{const c=/^#r(\d{6})$/.exec(location.hash);if(c){netView('home');$('#ncode').value=c[1];history.replaceState(null,'',location.href.split('#')[0])}}
requestAnimationFrame(loop);Count.visit();
})();
