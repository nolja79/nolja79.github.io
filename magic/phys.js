/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const PH=(()=>{
const PUSH={fire:{fire:[2.6,0],q:[7.5,4]},ice:{fire:[1.5,0],q:[4.5,2.5]}};
const DAMP=4.5,
 MAX=9,
 BOUNCE=.6,
 NEAR=.7,
 LIFE=2.1;
const ok=typeof WebAssembly=='object'&&!/[?&]ph=off/.test(location.search);
let R=null,w=null,W=null;const live=new Map(),down=new Map(),swing=new Set();
const V=(x,y,z)=>({x,y,z}),lim=(v,a)=>Math.max(-a,Math.min(a,v));
const grp=(me,to)=>me<<16|to;
const init=world=>{W=world;if(!ok)return;const go=()=>{const s=document.createElement('script');s.src='rapier.min.js';s.onload=async()=>{try{await RAPIER.init();R=RAPIER;build()}catch(e){R=w=null}};document.body.append(s)};setTimeout(go,600)};
const build=()=>{const q=new R.World(V(0,-CFG.GRAV,0)),box=(x,y,z,a,b,c)=>q.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setRestitution(BOUNCE).setFriction(.6).setCollisionGroups(grp(1,6)));
 box(0,-1,0,W.HX+3,1,W.HZ+3);for(const b of W.boxes)box(b.x,(b.y0+b.h)/2,b.z,b.w/2,(b.h-b.y0)/2,b.d/2);
 for(const s of[1,-1]){box((W.HX+.92)*s,10,0,1,12,W.HZ+3);box(0,10,(W.HZ+.92)*s,W.HX+3,12,1)}
 w=q};
const force=(s,x,z,near)=>{if(!ok)return null;const[a,u]=PUSH[s.p.cls][s.big?'q':'fire'];let l=Math.hypot(x,z);if(l<.05){x=s.vx;z=s.vz;l=Math.hypot(x,z)||1}const k=(near===undefined?1:NEAR*near)*(s.pow>1?1.2:1);return[x/l*a*k,u*k,z/l*a*k]};
const sway=(p,k)=>{if(!w||!k)return;const s=p.sw=p.sw||{x:0,z:0,vx:0,vz:0};s.vx=lim(s.vx+k[0]*.85,6);s.vz=lim(s.vz+k[2]*.85,6);swing.add(p)};
const hit=(p,k)=>{if(!w||!k)return;sway(p,k);let b=live.get(p);
 if(!b){b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y+1.2,p.z).enabledTranslations(true,false,true).lockRotations().setLinearDamping(DAMP).setCcdEnabled(true));
  w.createCollider(R.ColliderDesc.capsule(.38,.42).setRestitution(BOUNCE).setFriction(0).setCollisionGroups(grp(2,1)),b);live.set(p,b)}
 const v=b.linvel();let x=v.x+k[0],z=v.z+k[2];const l=Math.hypot(x,z);if(l>MAX){x*=MAX/l;z*=MAX/l}b.setLinvel(V(x,0,z),true);
 if(k[1]>0){p.vy=Math.max(p.vy,k[1]);p.air=true}};
const stop=p=>{const b=live.get(p);if(b){w.removeRigidBody(b);live.delete(p)}};
const fall=(p,k)=>{stop(p);swing.delete(p);p.sw=null;if(!w||!p.g||down.has(p))return;const[x,u,z]=k||[0,0,0],l=Math.hypot(x,z)||1,a=Math.max(3.2,Math.min(MAX,l*1.25)),dx=x/l,dz=z/l,y=p.g.rotation.y,t=2.5+a*.45;
 const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y+1.1,p.z).setRotation({x:0,y:Math.sin(y/2),z:0,w:Math.cos(y/2)}).setLinvel(dx*a,3.4+u*.6,dz*a).setAngvel(V(dz*t,(Math.random()-.5)*3,-dx*t)).setLinearDamping(.25).setAngularDamping(.7).setCcdEnabled(true));
 const part=(a,b2,c,h,m)=>w.createCollider(R.ColliderDesc.cuboid(a,b2,c).setTranslation(0,h,0).setDensity(m).setRestitution(.45).setFriction(.6).setCollisionGroups(grp(4,1)),b);
 if(p.dummy)part(.45,1.05,.2,0,1);else{part(.4,.98,.25,0,1);part(.38,.3,.36,1.25,.35)}
 down.set(p,{b,t:LIFE,n:0})};
const lay=p=>{const d=down.get(p);if(!d||!p.g)return false;const g=p.g,t=d.b.translation(),r=d.b.rotation(),v=d.b.linvel(),f=Math.min(1,Math.hypot(v.x,v.y,v.z)/5),s=Math.max(.01,Math.min(1,d.t*4));
 g.visible=true;g.scale.setScalar(s);g.quaternion.set(r.x,r.y,r.z,r.w);g.position.set(0,-1.1*s,0).applyQuaternion(g.quaternion);g.position.x+=t.x;g.position.y+=t.y;g.position.z+=t.z;
 if(g.legs){const q=Math.sin(d.n*13);g.legs[0].rotation.x=q*.7*f;g.legs[1].rotation.x=-q*.7*f;g.arms[0].rotation.x=-1.9*f+q*.4*f;g.arms[1].rotation.x=-1.9*f-q*.4*f;g.head.rotation.x=.35*f;g.bub.visible=false}return true};
const axis=new THREE.Vector3(),turn=new THREE.Quaternion();
const lean=(p,g)=>{const s=p.sw;if(!s)return;const a=Math.hypot(s.x,s.z);if(a<.002)return;axis.set(s.z/a,0,-s.x/a);g.quaternion.premultiply(turn.setFromAxisAngle(axis,Math.min(.6,a)))};
const roll=p=>p.sw?lim(-(p.sw.x*Math.cos(p.yaw)-p.sw.z*Math.sin(p.yaw))*.3,.1):0;
const step=(dt,fight)=>{if(!w||!(dt>0))return;
 for(const p of swing){const s=p.sw;if(!s){swing.delete(p);continue}const n=Math.ceil(dt*120),h=dt/n;for(let i=0;i<n;i++)for(const[a,v]of[['x','vx'],['z','vz']]){s[v]+=(-110*s[a]-9*s[v])*h;s[a]+=s[v]*h}if(Math.hypot(s.x,s.z)<.003&&Math.hypot(s.vx,s.vz)<.03){p.sw=null;swing.delete(p)}}
 for(const[p,d]of down){d.t-=dt;d.n+=dt;if(d.t<=0){w.removeRigidBody(d.b);down.delete(p);if(p.g)p.g.visible=false}}
 for(const[p]of live)if(!fight||p.hp<=0)stop(p);
 if(!live.size&&!down.size)return;
 for(const[p,b]of live)b.setTranslation(V(p.x,p.y+1.2,p.z),true);
 const n=Math.ceil(dt*60-.01);w.timestep=dt/n;for(let i=0;i<n;i++)w.step();
 for(const[p,b]of live){const t=b.translation(),v=b.linvel(),up=p.vy;W.move(p,t.x-p.x,t.z-p.z,0);if(up>0){p.vy=up;p.air=true}if(Math.hypot(v.x,v.z)<.2)stop(p)}};
const clear=p=>{if(p){stop(p);const d=down.get(p);if(d){w.removeRigidBody(d.b);down.delete(p)}swing.delete(p);p.sw=null;return}for(const p of new Set([...live.keys(),...down.keys(),...swing]))clear(p)};
const read=a=>Array.isArray(a)&&a.length==3&&a.every(Number.isFinite)?[lim(a[0],MAX),Math.max(0,Math.min(5,a[1])),lim(a[2],MAX)]:null;
return{init,force,hit,sway,fall,lay,lean,roll,step,clear,read,reach:k=>Math.hypot(k[0],k[2])/DAMP+.3,get ready(){return!!w},_:{live,down}}})();
