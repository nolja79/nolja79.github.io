/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const PHY=(()=>{
const PUSH={blaster:.8,shotgun:.9,sniper:4.5,bow:3,burst:.9,xbow:4,rpg:8,rocket:7,minigun:.35},BOT=1.5;
const DAMP=4.5,MAX=9,BOUNCE=.55,UP=3.6;
const HOP=.2;
const ok=typeof WebAssembly=='object'&&!/[?&]ph=off/.test(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R=null,G=null,w=null,seen=null,num=0;const live=new Map(),swing=new Set();
const V=(x,y,z)=>({x,y,z}),lim=(v,a)=>Math.max(-a,Math.min(a,v)),grp=(me,to)=>me<<16|to;
const init=game=>{G=game;if(!ok)return;setTimeout(()=>{const s=document.createElement('script');s.src='rapier.min.js';s.onload=async()=>{try{await RAPIER.init();R=RAPIER}catch(e){R=null}};document.body.append(s)},600)};
const map=()=>{if(!R)return false;const B=G.boxes();if(w&&seen===B&&num===B.length)return true;wipe();w?.free();w=new R.World(V(0,0,0));seen=B;num=B.length;
 const H=G.half(),box=(x,y,z,a,b,c)=>w.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setRestitution(BOUNCE).setFriction(.4).setCollisionGroups(grp(1,2)));
 for(const b of B){const y=b.y0||0;if(b.h>y)box(b.x,(y+b.h)/2,b.z,b.w/2,(b.h-y)/2,b.d/2)}
 for(const s of[1,-1]){box((H+.97)*s,40,0,1,60,H+3);box(0,40,(H+.97)*s,H+3,60,1)}return true};
const force=(g,x,z,near)=>{if(!ok)return null;const l=Math.hypot(x,z);if(l<.01)return[0,g.splash?UP:0,0];const n=Object.keys(G.guns).find(k=>G.guns[k]===g),a=(PUSH[n]??g.push??BOT)*(near===undefined?1:.75*near);return[x/l*a,g.splash?UP*(near===undefined?1:near):0,z/l*a]};
const sway=(p,k)=>{if(!R||!k)return;const s=p.sw=p.sw||{x:0,z:0,vx:0,vz:0};s.vx=lim(s.vx+k[0]*.9,5);s.vz=lim(s.vz+k[2]*.9,5);swing.add(p)};
const hit=(p,k)=>{if(!k||!map())return;sway(p,k);let b=live.get(p);
 if(!b){b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y+1.2,p.z).enabledTranslations(true,false,true).lockRotations().setLinearDamping(DAMP).setCcdEnabled(true));
  w.createCollider(R.ColliderDesc.capsule(.38,.42).setRestitution(BOUNCE).setFriction(0).setCollisionGroups(grp(2,1)),b);live.set(p,b)}
 const v=b.linvel();let x=v.x+k[0],z=v.z+k[2];const l=Math.hypot(x,z);if(l>MAX){x*=MAX/l;z*=MAX/l}b.setLinvel(V(x,0,z),true);
 if(k[1]>0){p.vy=Math.max(p.vy,k[1]);p.air=true}};
const stop=p=>{const b=live.get(p);if(b){w.removeRigidBody(b);live.delete(p)}};
const wipe=()=>{for(const p of[...live.keys()])stop(p);for(const p of swing)p.sw=null;swing.clear()};
const step=(dt,fight)=>{if(!R||!(dt>0))return;
 for(const p of swing){const s=p.sw;if(!s){swing.delete(p);continue}const n=Math.ceil(dt*120),h=dt/n;for(let i=0;i<n;i++)for(const[a,v]of[['x','vx'],['z','vz']]){s[v]+=(-110*s[a]-9*s[v])*h;s[a]+=s[v]*h}if(Math.hypot(s.x,s.z)<.003&&Math.hypot(s.vx,s.vz)<.03){p.sw=null;swing.delete(p)}}
 for(const[p]of live)if(!fight||p.hp<=0||p.dead>0)stop(p);
 if(!live.size||!map())return;
 for(const[p,b]of live)b.setTranslation(V(p.x,p.y+1.2,p.z),true);
 const n=Math.ceil(dt*60-.01);w.timestep=dt/n;for(let i=0;i<n;i++)w.step();
 for(const[p,b]of live){const t=b.translation(),v=b.linvel();if(p.vy>0)p.y+=.001;G.move(p,t.x-p.x,t.z-p.z,0);if(Math.hypot(v.x,v.z)<.15)stop(p)}};
const warm=()=>{if(!map())return;const d={x:0,y:50,z:0,vy:0,hp:1};hit(d,[.5,0,0]);for(let i=0;i<4;i++)step(.016,true);clear(d)};
const clear=p=>{if(!p)return wipe();stop(p);swing.delete(p);p.sw=null;p.sy=0;p.ly=undefined};
const soft=(p,dt)=>{if(!ok)return 0;const d=p.ly===undefined?0:p.y-p.ly;if(!p.air&&!p.la&&d>.02&&d<=.36)p.sy=Math.max(-.5,(p.sy||0)-d);p.ly=p.y;p.la=p.air;p.sy=(p.sy||0)*Math.exp(-dt*13);return Math.abs(p.sy)<.002?p.sy=0:p.sy};
const axis=new THREE.Vector3(),turn=new THREE.Quaternion();
const lean=(p,g)=>{const r=g.rotation,y=g.leanE!==undefined&&r.y===g.leanE?g.leanY:r.y,s=p.sw,a=s?Math.hypot(s.x,s.z):0;if(a<.002){if(g.leanE!==undefined){r.set(0,y,0);g.leanE=undefined}return}r.set(0,y,0);axis.set(s.z/a,0,-s.x/a);g.quaternion.premultiply(turn.setFromAxisAngle(axis,Math.min(.5,a)));g.leanY=y;g.leanE=r.y};
const roll=p=>p.sw&&!calm?lim(-(p.sw.x*Math.cos(p.yaw)-p.sw.z*Math.sin(p.yaw))*.25,.08):0;
const read=a=>Array.isArray(a)&&a.length==3&&a.every(Number.isFinite)?[lim(a[0],MAX),Math.max(0,Math.min(5,a[1])),lim(a[2],MAX)]:null;

const stairs=(L,X,way,DX,DY,big)=>{if(!R)return null;const q=new R.World(V(0,-1,0)),top=X.length-1,H=.95,M=new Map();
 const fix=(x,y,z,a,b,c,m=1)=>q.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setRestitution(.4).setFriction(.7).setCollisionGroups(grp(m,6)));
 fix(0,-1,0,40,1,30,9);fix(0,DY*top/2,-3.4,9,DY*top/2+3,1.5);for(let i=1;i<=top;i++){const l=big.includes(i);fix(X[i]*DX,i*DY-.17,.1,l?1.5:.65,.17,l?1.45:1.25)}
 const at=(p,i)=>[i?X[i]*DX:p.x,i*DY];
 const stand=(p,i)=>{const o=M.get(p);if(o)q.removeRigidBody(o.b);const[x,y]=at(p,i),b=q.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y+H,p.z).enabledTranslations(true,true,false).lockRotations().setGravityScale(24).setCcdEnabled(true)),c=q.createCollider(R.ColliderDesc.cuboid(.28,H,.2).setRestitution(0).setFriction(0).setCollisionGroups(grp(2,i?1:8)),b),n={b,c,i,hop:false,t:0,sq:0,sv:0};M.set(p,n);p.v=i;return n};
 for(const p of L)stand(p,0);
 const jump=(p,o,h)=>{const d=p.s-o.i,T=d>1?Math.max(.06,HOP/d):HOP,e=.1+1.1*T,a=at(p,o.i),b=at(p,o.i+1),t=o.b.translation(),up=b[1]+H-t.y+e,k=Math.sqrt(up)+Math.sqrt(e),g=2*k*k/(T*T);
  Object.assign(o,{hop:true,t:0,T,g});o.c.setCollisionGroups(grp(2,0));o.b.setGravityScale(g,true);o.b.setLinvel(V((b[0]-t.x)/T,Math.sqrt(2*g*up)+g*h/2,0),true)};
 let h=1/120;
 return{
  step(dt){const n=Math.max(1,Math.ceil(dt*120-.01));q.timestep=h=dt/n;if(dt>0)for(let i=0;i<n;i++)q.step()},
  climb(p,dt){let o=M.get(p);if(o.fall||p.s-o.i>8||p.v>o.i+1.5)o=stand(p,Math.max(0,Math.min(p.s,o.fall?0:Math.max(p.s-3,Math.floor(p.v)))));
   let t=o.b.translation(),v=o.b.linvel();
   if(o.hop){o.t+=dt;if(v.y<=0)o.c.setCollisionGroups(grp(2,1));p.v=o.i+Math.min(.999,o.t/o.T);
    if(o.t>=o.T-.001){o.i++;o.hop=false;p.v=o.i;const[x,y]=at(p,o.i);o.sv+=Math.min(3.2,1.4+o.T*7);o.b.setTranslation(V(x,y+H,p.z),true);o.b.setGravityScale(24,true);o.c.setCollisionGroups(grp(2,1));o.b.setLinvel(V(v.x*.12,0,0),true)}}
   if(!o.hop){if(p.s>o.i)jump(p,o,h);else{t=o.b.translation();v=o.b.linvel();const x=at(p,o.i)[0];o.b.setLinvel(V(v.x+((x-t.x)*160-v.x*18)*Math.min(dt,.03),v.y,0),true)}}
   const n=Math.ceil(dt*120);for(let i=0;i<n;i++){o.sv+=(-420*o.sq-26*o.sv)*dt/n;o.sq+=o.sv*dt/n}
   t=o.b.translation();v=o.b.linvel();o.tilt=(o.tilt||0)+(lim(-v.x*.03,.22)-(o.tilt||0))*Math.min(1,dt*18);/* 발판을 뚫고 올라가 보이지 않게 앞쪽으로 돌아 오른다 */
   const u=o.hop?Math.min(1,o.t/o.T):0;return{x:t.x,y:Math.max(0,t.y-H),z:p.z+Math.max(.3,1.7-p.z)*Math.pow(Math.sin(u*Math.PI),.6),sq:lim(o.sq,.2),tilt:o.tilt,air:o.hop?o.t/o.T:-1}},
  drop(p,from){const o=M.get(p),k=-(way[Math.min(way.length-1,o.i)]||1);q.removeRigidBody(o.b);const g=Math.max(26,2*from[1]/.36),b=q.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(from[0],from[1]+H,p.z).setLinvel(k*3.2,Math.sqrt(g*.7),3.4).setAngvel(V(3,1.5*k,-k*8)).setGravityScale(g).setAngularDamping(.4).setCcdEnabled(true)),c=q.createCollider(R.ColliderDesc.cuboid(.34,H,.24).setRestitution(.4).setFriction(.5).setCollisionGroups(grp(4,1)),b);M.set(p,{b,c,i:0,fall:true})},
  tumble(p,g,u){const o=M.get(p);if(!o.fall)return;const t=o.b.translation(),r=o.b.rotation(),a=Math.max(0,(u-.55)/.45),k=a*a*(3-2*a);turn.set(r.x,r.y,r.z,r.w);g.quaternion.copy(turn).slerp(axisQ,k);g.position.set(0,-H,0).applyQuaternion(g.quaternion);g.position.x+=t.x+(p.x-t.x)*k;g.position.y+=t.y+(H-t.y)*k;g.position.z+=t.z+(p.z-t.z)*k},
  end(){M.clear();q.free()}}};
const axisQ=new THREE.Quaternion();
return{init,force,hit,sway,step,warm,clear,soft,lean,roll,read,stairs,get ready(){return!!R},_:{live}}})();
