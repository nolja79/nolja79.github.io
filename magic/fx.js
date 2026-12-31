/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const FX=(()=>{
const Q=THREE.QUARKS,ok=!!Q&&!/[?&]pt=off\b/.test(location.search);
if(!ok)return{ok:false};
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,pick=l=>l[Math.floor(Math.random()*l.length)];
const COL={},col=c=>COL[c]=COL[c]||(c=>new THREE.Vector4(c.r,c.g,c.b,1))(new THREE.Color(c));
const MUL=[1,.8,.65,.5,.35,.25,.15],CAP=[1200,800,600,420,260,170,100];
let lv=touch?1:0,g=1,ema=16,soft=false;
const mul=()=>MUL[lv]*g*(calm||soft?.4:1),cap=()=>CAP[lv]*(calm||soft?.4:1);
const N=[.6,1,1.4,1.8,2.3],Z=[1,1.08,1.16,1.26,1.38],top=k=>calm||soft?Math.min(k,2):k;
const PAL={fire:[['#ffc04a','#ff5a1f'],['#ffd86a','#ff5a1f'],['#ffe88a','#ff7a1f'],['#fff3b0','#ff8a1f'],['#fff6c8','#ff5a2a']],ice:[['#c4f4ff','#29b6e8'],['#d8f8ff','#29b6e8'],['#e8fbff','#4fd0f5'],['#eafff8','#3fe0c8'],['#ffffff','#2f86ff']]};
const GOLD=['#fff3b0','#ffb91f'],TELE=['#ffffff','#9a3cff'],MIX=[['#ffe27a','#ffb01f'],['#8fd6ff','#2f8dff'],['#ffb3da','#f0509c'],['#a8f5c2','#23b566'],['#e3c4ff','#9a5cf0']];
const spice=k=>k>3?pick(MIX):GOLD;
const atlas=()=>{const S=256,c=document.createElement('canvas');c.width=S*4;c.height=S*2;const x=c.getContext('2d'),W=o=>`rgba(255,255,255,${o})`,R=(r0,r1,st)=>{const a=x.createRadialGradient(0,0,r0,0,0,r1);st.forEach(([t,o])=>a.addColorStop(t,W(o)));return a},H=S/2;
 const tile=(i,f)=>{x.save();x.beginPath();x.rect(i%4*S,(i>>2)*S,S,S);x.clip();x.translate(i%4*S+H,(i>>2)*S+H);x.scale(2,2);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';f();x.restore()},fill=()=>x.fillRect(-64,-64,128,128),poly=(n,r,a=0,sk=1)=>{x.beginPath();for(let i=0;i<=n;i++){const b=a+i*sk*2*PI/n;x[i?'lineTo':'moveTo'](Math.cos(b)*r,Math.sin(b)*r)}};
 tile(0,()=>{x.fillStyle=R(0,62,[[0,1],[.18,.95],[.45,.35],[1,0]]);fill()});
 tile(1,()=>{for(const[l,w,o]of[[60,7,1],[34,5,.8]]){for(let k=0;k<4;k++){x.rotate(PI/2);const a=x.createLinearGradient(0,0,0,-l);a.addColorStop(0,W(o));a.addColorStop(1,W(0));x.fillStyle=a;x.beginPath();x.moveTo(-w,0);x.quadraticCurveTo(-1,-l*.3,0,-l);x.quadraticCurveTo(1,-l*.3,w,0);x.fill()}x.rotate(PI/4)}x.fillStyle=R(0,22,[[0,1],[1,0]]);fill()});
 tile(2,()=>{x.fillStyle=R(30,62,[[0,0],[.55,.18],[.8,1],[.9,.9],[1,0]]);fill()});
 tile(3,()=>{for(const[s,o]of[[1,.35],[.84,.5],[.6,1]]){x.save();x.translate(0,(1-s)*34);x.scale(s,s);x.fillStyle=W(o);x.beginPath();x.moveTo(4,-60);x.bezierCurveTo(8,-34,40,-14,36,20);x.bezierCurveTo(33,46,14,58,0,58);x.bezierCurveTo(-18,58,-36,44,-36,18);x.bezierCurveTo(-36,2,-24,-6,-22,-24);x.bezierCurveTo(-12,-18,-10,-10,-9,-4);x.bezierCurveTo(4,-20,2,-42,4,-60);x.fill();x.restore()}});
 tile(4,()=>{x.fillStyle=R(0,46,[[0,.45],[1,0]]);fill();x.lineWidth=5;for(let k=0;k<6;k++){x.beginPath();x.moveTo(0,0);x.lineTo(0,-54);for(const[y,l]of[[-22,13],[-38,11]]){x.moveTo(-l,y-l*.75);x.lineTo(0,y);x.lineTo(l,y-l*.75)}x.stroke();x.rotate(PI/3)}});
 tile(5,()=>{x.lineWidth=2.6;for(const r of[60,51,27]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}x.lineWidth=2;poly(6,51,PI/2,2);x.stroke();poly(6,51,-PI/2,2);x.stroke();x.lineWidth=1.8;for(let k=0;k<24;k++){x.beginPath();x.moveTo(0,-52);x.lineTo(k%2?0:2.5,k%2?-59:-57);x.stroke();x.rotate(PI/12)}x.save();x.scale(.4,.4);poly(5,60,-PI/2,2);x.lineWidth=6;x.stroke();x.restore();for(let k=0;k<6;k++){x.beginPath();x.arc(0,-39,4.5,0,7);x.fill();x.rotate(PI/3)}x.globalAlpha=.16;x.beginPath();x.arc(0,0,60,0,7);x.fill()});
 tile(6,()=>{const P=(l,o)=>{x.fillStyle=W(o);x.beginPath();l.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.fill()};P([[0,-61],[17,-24],[13,40],[0,61],[-13,40],[-17,-24]],.62);P([[0,-61],[-17,-24],[-13,40],[0,61],[-3,34],[-4,-22]],1);P([[0,-61],[17,-24],[-4,-22]],.86)});
 tile(7,()=>{poly(6,59,PI/6);const a=R(18,60,[[0,.1],[.7,.22],[1,.55]]);x.fillStyle=a;x.fill();x.lineWidth=4.5;x.stroke();x.globalAlpha=.5;x.lineWidth=1.6;poly(6,46,PI/6);x.stroke()});
 const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t};
const MAT=new THREE.MeshBasicMaterial({map:atlas(),transparent:true,depthWrite:false,side:THREE.DoubleSide});
const curve=(...l)=>new Q.PiecewiseBezier(l.map(([a,b,c,d,s])=>[new Q.Bezier(a,b,c,d),s]));
const tint=(...l)=>new Q.ColorOverLife(new Q.Gradient(l.slice(1).map(([r,g,b,a,t],i)=>[new Q.ColorRange(new THREE.Vector4(...l[i].slice(0,4)),new THREE.Vector4(r,g,b,a)),l[i][4]])));
const fade=(...l)=>tint(...l.map(([a,t])=>[1,1,1,a,t])),grow=(...l)=>new Q.SizeOverLife(curve(...l));
const own=(type,update)=>({type,initialize(){},frameUpdate(){},reset(){},toJSON(){return{type}},clone(){return this},update});
let br,cam=null,glow=()=>false,P,gl=null,was=false;const all=[],M=new THREE.Matrix4(),E={time:0},CM=new THREE.Matrix4(),ZERO=V(0,0,0),ONE=V(1,1,1);
const tq=new THREE.Quaternion(),tp=V(0,0,0),ts=V(0,0,0);
const sys=(tile,o)=>{const s=new Q.ParticleSystem({duration:1,looping:true,onlyUsedByOther:true,worldSpace:true,startLife:new Q.IntervalValue(1,1),startSpeed:new Q.IntervalValue(0,0),startSize:new Q.IntervalValue(1,1),startRotation:new Q.IntervalValue(0,0),startColor:new Q.ColorRange(col('#fff'),col('#fff')),emissionOverTime:new Q.ConstantValue(0),shape:new Q.SphereEmitter({radius:.01,thickness:1}),material:MAT,uTileCount:4,vTileCount:2,startTileIndex:new Q.ConstantValue(tile),renderMode:Q.RenderMode.BillBoard,renderOrder:5,...o});all.push(s);return s};
const G=x=>new Q.ApplyForce(V(0,-1,0),new Q.ConstantValue(x)),spin=(a,b)=>new Q.RotationOverLife(new Q.IntervalValue(a,b),false),STR={renderMode:Q.RenderMode.StretchedBillBoard};
const build=scene=>{br=new Q.BatchedParticleRenderer();br.name='fx';scene.add(br);
 P={flash:sys(0,{behaviors:[grow([.35,1,1,1.1,0]),fade([1,0],[.8,.35],[0,1])]}),
  halo:sys(0,{worldSpace:false,behaviors:[own('Halo',p=>{const a=p.age;p.size=p.startSize*Math.min(1,.4+a*8)*(1+.12*Math.sin(a*47));p.color.w=.7})]}),
  ring:sys(2,{behaviors:[grow([.12,.75,.95,1,0]),fade([1,0],[.75,.4],[0,1])]}),
  spark:sys(0,{...STR,speedFactor:.55,behaviors:[G(12),grow([1,1,.7,.15,0]),fade([1,0],[1,.6],[0,1])]}),
  ray:sys(0,{...STR,speedFactor:.8,behaviors:[grow([.6,1,.8,.2,0]),fade([0,0],[1,.2],[.9,.6],[0,1])]}),
  warp:sys(0,{...STR,speedFactor:.5,worldSpace:false,behaviors:[grow([.3,1,1,.8,0]),fade([0,0],[.9,.25],[.7,.7],[0,1])]}),
  star:sys(1,{behaviors:[G(1.4),grow([0,1.2,1,.8,0],[.8,1.1,.5,0,.5]),spin(-2,2),fade([1,0],[1,.7],[0,1])]}),
  near:sys(1,{worldSpace:false,behaviors:[grow([0,1.2,1,.8,0],[.8,1.1,.5,0,.5]),fade([1,0],[1,.7],[0,1])]}),
  dust:sys(0,{behaviors:[grow([.2,1,1,.7,0],[.7,.5,.2,0,.5]),fade([0,0],[1,.15],[.9,.6],[0,1])]}),
  flame:sys(3,{behaviors:[G(-4.5),grow([.45,1,1.05,.85,0],[.85,.6,.3,.05,.5]),spin(-1.6,1.6),tint([1,1,1,0,0],[1,1,1,.95,.1],[1,.82,.7,.9,.45],[.8,.3,.25,0,1])]}),
  snow:sys(4,{behaviors:[G(.7),grow([.2,1,1,1,0],[1,.9,.7,.3,.6]),spin(-2.5,2.5),fade([0,0],[1,.12],[1,.65],[0,1])]}),
  shard:sys(6,{behaviors:[G(9),grow([.7,1,1,.9,0],[.9,.8,.4,0,.65]),spin(-6,6),fade([1,0],[1,.7],[0,1])]}),
  spike:sys(6,{behaviors:[own('Rise',p=>{const a=p.age,q=cl(a/.22,0,1),o=cl((p.life-a)/.5,0,1),e=q<1?q*(2-q)*1.12:1+.12*Math.max(0,1-(a-.22)*8);p.size=p.startSize*e*(.6+.4*o);p.color.w=.88*o})]}),
  swirl:sys(1,{behaviors:[own('Swirl',(p,dt)=>{const f=p.f;if(!f)return;const t=cl(p.age/p.life,0,1),r=f.r0+(f.r1-f.r0)*(f.r1<f.r0?t*t:1-(1-t)*(1-t)),a=f.a+f.w*t;p.position.set(f.x+Math.cos(a)*r,f.y+f.h*(f.up?t:1)*f.u,f.z+Math.sin(a)*r);p.size=p.startSize*Math.sin(Math.min(1,t*1.15+.1)*PI)*1.1;p.color.w=1-t*t;p.rotation+=dt*3})]}),
  plate:sys(5,{renderMode:Q.RenderMode.Mesh,instancingGeometry:new THREE.PlaneGeometry(1,1),behaviors:[own('Plate',(p,dt)=>{const f=p.f;if(!f)return;const a=p.age-f.d,t=cl(a/f.in,0,1),o=cl((p.life-p.age)/f.out,0,1),e=t*(2-t);f.m.decompose(tp,tq,ts);p.position.copy(f.p).applyQuaternion(tq).add(tp);f.r+=f.w*dt;p.rotation.copy(tq).multiply(f.q).multiply(tq.setFromAxisAngle(V(0,0,1),f.r));
   if(f.hit>0)f.hit=Math.max(0,f.hit-dt*3.2);if(f.wait>0&&(f.wait-=dt)<=0)f.hit=1;const h=f.hit||0,w=f.shine?.5+.5*Math.sin(p.age*9-f.n*1.6):.5;p.size=a<0?0:p.startSize*(f.s0+(1-f.s0)*e)*(1+.12*h)*(f.grow?1+f.grow*t*(1-o):1);p.color.set(p.startColor.x+(1-p.startColor.x)*h,p.startColor.y+(1-p.startColor.y)*h,p.startColor.z+(1-p.startColor.z)*h,a<0?0:cl(e*o*f.o*(.75+.5*w)+h*f.o*.9,0,1))})]})};
 for(const s of all){scene.add(s.emitter);br.addSystem(s)}};
const blend=on=>{for(const b of br.batches){const m=b.material;m.depthWrite=false;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=on?THREE.OneMinusSrcAlphaFactor:THREE.OneFactor}};
const live=()=>{let n=0;for(const s of all)n+=s.particleNum;return n};
const set=(v,a,b)=>{v.a=a;v.b=b===undefined?a:b};
const far=p=>{const e=cam.matrixWorld.elements;return cl(1.25-Math.hypot(p.x-e[12],p.y-e[13],p.z-e[14])/44,.4,1)};
let SC=1;const dist=(x,y,z)=>{const e=cam.matrixWorld.elements;return Math.hypot(x-e[12],y-e[13],z-e[14])},close=(p,f)=>{SC=cl(dist(p.x,p.y,p.z)/6,.18,1);f();SC=1};
const emit=(k,n,at,{c=['#fff'],v=[0,0],s=[.2,.4],l=[.5,1],r=.01,rot=0,must,raw,fix}={})=>{const p=P[k],room=cap()-live(),vec=at.isVector3,u=k=='plate'?1:SC;n=must?(room>=n-cap()*.15?n:0):Math.min(room,raw?n:Math.max(1,Math.round(n*mul()*(vec?far(at):1))));if(n<1)return 0;
 p.startColor.a=col(c[0]);p.startColor.b=col(c[1]||c[0]);set(p.startSpeed,v[0],v[1]);set(p.startSize,s[0]*u,s[1]*u);set(p.startLife,l[0],l[1]);set(p.startRotation,-rot,rot);p.emitterShape.radius=r;
 const m=vec?M.makeTranslation(at.x,at.y,at.z):at;p.normalMatrix.identity();const a=p.particleNum;p.spawn(n,E,m);if(fix)for(let i=a;i<p.particleNum;i++)fix(p.particles[i],i-a);return n};
const per=(o,key,r,dt)=>{const q=(o[key]||0)+r*dt*mul(),n=Math.floor(q);o[key]=q-n;return Math.min(n,8)};
const plate=(m,{tile=5,p=ZERO,q,s=1,l=1,c='#fff',o=.8,w=0,d=0,fi=.25,out=.35,s0=.2,r=0,n=0,grow=0,shine=false,who=null}={})=>emit('plate',1,m,{c:[c],s:[s,s],l:[l+d,l+d],must:true,fix:x=>{x.uvTile=tile;x.f={m,p:p.clone(),q:q||new THREE.Quaternion(),o,w,d,in:fi,out,s0,r,n,grow,shine,who};x.position.set(0,-50,0);x.size=0}});
const FLAT=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2),at=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
let later=[];const after=(t,f)=>later.push({t,f});
const pop=(p,c,s)=>{emit('flash',1,p,{c:[c[0]],s:[s,s*1.08],l:[.14,.19],must:true});emit('ring',1,p,{c:[c[1]],s:[s*1.35,s*1.5],l:[.32,.38],must:true})};
const q0=k=>.8+.08*k,pal=(cls,k)=>(PAL[cls]||PAL.fire)[k];
const HEX=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const n=Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b));if(n<=4)HEX.push([a+b/2,b*.866,n])}HEX.sort((a,b)=>a[2]-b[2]);
const shell=(m,o)=>{let q=0;for(const[x,y,n]of HEX){if(n<o.n0||n>o.n1)continue;const r=Math.hypot(x,y),t=r*o.step,f=Math.atan2(y,x),d=V(Math.sin(t)*Math.cos(f),Math.sin(t)*Math.sin(f),-Math.cos(t));
  if(!plate(m,{tile:7,p:d.clone().multiplyScalar(o.R).add(V(0,o.y||0,0)),q:new THREE.Quaternion().setFromUnitVectors(V(0,0,-1),d),s:o.s,l:o.l,c:o.c(q++,n),o:o.o(n),d:(n-o.n0)*.035,fi:.16,out:.3,s0:.1,n,shine:true,who:o.who}))return}};
return{ok:true,
 init(sc,c,gl){build(sc);cam=c;glow=gl},
 soft(v){soft=v},
 cast(p,d,cls,k,big,me){k=top(k);const c=pal(cls,k),z=(me?.3:1)*Z[k]*(big?1.5:1),n=N[k]*(big?1.8:1)*(me?1:.6);emit('flash',1,p,{c:[c[0]],s:[.55*z,.65*z],l:[.09,.13],must:true});
  if(cls=='fire')emit('flame',6*n,p,{c,v:[.3*z,1.6*z],s:[.18*z,.4*z],l:[.2,.4],r:.08*z,rot:.6});else{emit('snow',4*n,p,{c,v:[.4*z,1.8*z],s:[.14*z,.32*z],l:[.3,.55],r:.08*z,rot:3});emit('shard',3*n,p,{c,v:[.6*z,2.2*z],s:[.1*z,.26*z],l:[.2,.35],r:.05*z,rot:3})}
  if(k>0)emit('star',3*n,p,{c:spice(k),v:[.4*z,2*z],s:[.12*z,.3*z],l:[.25,.5],r:.1*z,rot:3});
  if(k>2||k>1&&big){const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d),e=p.clone().addScaledVector(d,me?.25:.5),m=at(e.x,e.y,e.z);plate(m,{q,s:(me?.5:1.5)*(big?1.35:1),l:big?.55:.28,c:c[1],o:me?.6:.9,w:5,fi:.12,out:.18,grow:.25});if(k>3)plate(m,{q,p:d.clone().multiplyScalar(me?.1:.3),s:(me?.3:.95)*(big?1.35:1),l:big?.55:.28,c:GOLD[1],o:me?.6:.9,w:-8,fi:.12,out:.18,grow:.25})}},
 trail(s,dt,k,mine){k=top(k);const cls=s.p.cls,c=pal(cls,k),nr=cl(dist(s.x,s.y,s.z)/6-.12,.12,1),w=s.w.size*nr,z=Z[k],big=s.big?1.4:1,o=s.fx||(s.fx={m:new THREE.Matrix4(),a:rnd(0,6),x:s.x,y:s.y,z:s.z}),V0=Math.hypot(s.vx,s.vy,s.vz)||1;o.m.makeTranslation(s.x,s.y,s.z);
  if(!o.on){o.on=true;emit('halo',1,o.m,{c:[c[1]],s:[s.w.size*(5+k*.6),s.w.size*(5+k*.6)],l:[9,9],must:true,fix:p=>{o.h=p;p.f=s;o.hs=p.startSize}})}
  if(o.h&&o.h.f===s)o.h.startSize=o.hs*Math.max(.35,nr);
  const back=()=>{const t=Math.random();return[s.x+(o.x-s.x)*t,s.y+(o.y-s.y)*t,s.z+(o.z-s.z)*t]},put=j=>p=>{const b=back();p.position.set(b[0]+rnd(-j,j),b[1]+rnd(-j,j),b[2]+rnd(-j,j))},q=(mine?1:.65)*N[k]*far(s),e=V(s.x,s.y,s.z);let n;
  if(cls=='fire'){if(n=per(o,'f',46*q*big,dt))emit('flame',n,e,{raw:true,c,v:[.2,.9],s:[w*1.7*z,w*3*z],l:[.2,.42],rot:3,fix:put(w*.5)});if(n=per(o,'d',12*q*big,dt))emit('spark',n,e,{raw:true,c,v:[1,3],s:[.04*z,.08*z],l:[.2,.45],fix:put(w*.4)})}
  else{if(n=per(o,'f',24*q*big,dt))emit('snow',n,e,{raw:true,c,v:[.2,.9],s:[w*1.3*z,w*2.6*z],l:[.3,.6],rot:3,fix:put(w*.6)});if(n=per(o,'d',26*q*big,dt))emit('dust',n,e,{raw:true,c,v:[0,.4],s:[w*1.2,w*2.4],l:[.15,.32],fix:put(w*.3)})}
  if(k>0&&(n=per(o,'s',8*k*(mine?1:.6),dt)))emit('star',n,e,{raw:true,c:spice(k),v:[.2,1],s:[.1*z*big*nr,.26*z*big*nr],l:[.3,.6],rot:3,fix:put(w)});
  if(k>1&&(n=per(o,'h',(k>2?64:40)*(mine?1:.5),dt))){const dx=s.vx/V0,dz=s.vz/V0,h=Math.hypot(dx,dz)||1,rx=-dz/h,rz=dx/h,R=w*(s.big?1.5:2.1)+.05*k;for(let i=0;i<n;i++){const t=(i+1)/n,a=o.a+dt*26*t;for(const sd of[0,PI])emit('dust',1,e,{raw:true,c:k>3?MIX[Math.floor(a*1.5+sd)%5]:[c[0],GOLD[1]],s:[.13*z*big*nr,.17*z*big*nr],l:[.28,.36],fix:p=>{const u=Math.cos(a+sd)*R,v=Math.sin(a+sd)*R;p.position.set(o.x+(s.x-o.x)*t+rx*u,o.y+(s.y-o.y)*t+v,o.z+(s.z-o.z)*t+rz*u)}})}}
  o.a+=dt*26;o.x=s.x;o.y=s.y;o.z=s.z},
 gone(s){const h=s.fx?.h;if(h&&h.f===s)h.life=Math.min(h.life,h.age)},
 blast(s,x,y,z,k,mine){close({x,y,z},()=>{k=top(k);const c=pal(s.p.cls,k),q=Z[k],n=N[k]*(mine?1:.7),L=Math.hypot(s.vx,s.vy,s.vz)||1,p=V(x-s.vx/L*.15,y-s.vy/L*.15,z-s.vz/L*.15);
  if(s.p.cls=='fire'){const b=s.big?2.3:1;pop(p,c,(s.big?3.6:1.5)*q);emit('flame',(s.big?34:9)*n,p,{c,v:[.8*b,3.4*b],s:[.35*b*q,.75*b*q],l:[.3,.45+.15*b],r:.12*b,rot:3});emit('spark',(s.big?26:8)*n,p,{c,v:[3,7*Math.sqrt(b)*q],s:[.06,.12*q],l:[.3,.75],r:.05});
   if(k>0)emit('star',(s.big?7:3)*k,p,{c:spice(k),v:[1*b,3*b],s:[.18*b,.42*b],l:[.4,.9],r:.1*b,rot:3});
   if(s.big){const m=at(p.x,.06,p.z);if(p.y<2.2)plate(m,{q:FLAT,s:5*q,l:.9+.15*k,c:c[1],o:.75,w:1.5,fi:.2,s0:.15});
    if(k>2)for(let i=0;i<k-1;i++)after(.12+i*.11,()=>{const a=rnd(0,6.28),e=V(p.x+Math.cos(a)*1.5,Math.max(.4,p.y+rnd(-.2,1.2)),p.z+Math.sin(a)*1.5),d=k>3?pick(MIX):GOLD;close(e,()=>{pop(e,d,1.8);emit('flame',9,e,{c,v:[.8,3],s:[.4,.9],l:[.3,.6],r:.1,rot:3});emit('star',9,e,{c:d,v:[1.5,4.5],s:[.2,.5],l:[.5,1],r:.1,rot:3})})})}}
  else{const b=s.big?1.9:1;pop(p,c,(s.big?2.6:1.1)*q);emit('shard',(s.big?20:8)*n,p,{c,v:[1.5*b,4.6*b],s:[.16*b,.4*b*q],l:[.35,.7],r:.05,rot:3});emit('snow',(s.big?18:6)*n,p,{c,v:[.6*b,2.2*b],s:[.2*b,.42*b*q],l:[.5,1.1],r:.1*b,rot:3});if(k>0)emit('star',(s.big?7:3)*k,p,{c:spice(k),v:[1,3*b],s:[.16*b,.36*b],l:[.4,.8],r:.1,rot:3});if(k>2)emit('ring',1,p,{c:[GOLD[1]],s:[1.1*q*b,1.3*q*b],l:[.5,.55],must:true})}})},
 zone(z,k){k=top(k);const c=pal('ice',k),m=at(z.x,.1,z.z),n=Math.max(5,Math.round((9+k*4)*Math.max(.35,mul()))),z0=V(z.x,.3,z.z);z.k=k;z.o={};
  plate(m,{q:FLAT,s:z.r*2,l:z.t,c:c[1],o:.8,w:.35,fi:.4,out:.6});if(k>1)plate(m,{q:FLAT,p:V(0,.04,0),s:z.r*1.25,l:z.t,c:c[0],o:.7,w:-.7,fi:.6,out:.6,d:.1});if(k>3)plate(m,{q:FLAT,p:V(0,1.9,0),s:z.r*1.5,l:z.t,c:GOLD[1],o:.6,w:.9,fi:.6,out:.6,d:.25});
  emit('spike',n,z0,{raw:true,c,s:[.7,1.3+k*.14],l:[z.t,z.t],rot:.3,fix:(p,i)=>{const a=i/n*6.283+rnd(-.1,.1),r=z.r*(i%3?.9:.55);p.position.set(z.x+Math.cos(a)*r,.3,z.z+Math.sin(a)*r);p.velocity.set(0,0,0)}});
  emit('snow',22*N[k],z0,{c,v:[2,5],s:[.2,.5],l:[.6,1.3],r:.5,rot:3})},
 snow(z,dt){const k=z.k;if(k===undefined||z.t<.5)return;const c=pal('ice',k),q=N[k];let n;const e=V(z.x,1.5,z.z),f=far(e),put=(y0,y1,vy)=>p=>{const a=rnd(0,6.283),r=Math.sqrt(Math.random())*z.r;p.position.set(z.x+Math.cos(a)*r,rnd(y0,y1),z.z+Math.sin(a)*r);p.velocity.set(rnd(-.3,.3),vy,rnd(-.3,.3))};
  if(n=per(z.o,'a',20*q*f,dt))emit('snow',n,e,{raw:true,c,s:[.12,.3],l:[1,1.7],rot:3,fix:put(1.4,2.9,-1.1)});if(n=per(z.o,'b',9*q*f,dt))emit('dust',n,e,{raw:true,c,s:[.5,1.1],l:[.7,1.3],fix:put(.1,.4,.25)});if(k>0&&(n=per(z.o,'c',5*k*f,dt)))emit('star',n,e,{raw:true,c:spice(k),s:[.14,.36],l:[.5,1.1],rot:3,fix:put(.2,2.2,.9)})},
 shield(p,k,mine,life,m){k=top(k);const c=pal(p.cls,k),cs=i=>k>3?MIX[i%5][1]:k>1&&i%3==0?GOLD[1]:i%2?c[1]:c[0];
  if(mine){const wide=cam.aspect>1;shell(CM,{R:.8,step:.2,n0:wide?2:3,n1:lv>4||!wide?3:4,s:.18,l:life,who:p,c:cs,o:n=>.14+n*.11});for(const x of[-1,1])emit('near',5*N[k],CM,{c:[c[0],GOLD[1]],s:[.02,.06],l:[.4,.9],fix:q=>{q.position.set(x*rnd(.35,.75),rnd(-.4,.4),-.8);q.velocity.set(0,rnd(.05,.3),0)}})}
  else{shell(m,{R:1.38,y:1.1,step:.33,n0:0,n1:lv>4?1:lv>2?2:3,s:.5,l:life,who:p,c:cs,o:()=>.62});emit('star',5*N[k],V(p.x,p.y+1.1,p.z),{c:spice(k),v:[.6,1.8],s:[.16,.36],l:[.4,.9],r:.9,rot:3})}
  if(k>1)plate(at(p.x,p.y+.07,p.z),{q:FLAT,s:2.6*Z[k],l:life,c:k>2?GOLD[1]:c[1],o:.8,w:1.4,fi:.25})},
 block(p,k,mine,s){k=top(k);const c=pal(p.cls,k),L=mine?.95:1.45,x=p.x-Math.sin(p.yaw)*L,z=p.z-Math.cos(p.yaw)*L,e=V(x,p.y+1.25,z),q=mine?.55:1;for(let i=0;i<P.plate.particleNum;i++){const f=P.plate.particles[i].f;if(f&&f.who===p)f.wait=.01+f.n*.045}
  emit('flash',1,e,{c:['#ffffff'],s:[1.3*q,1.4*q],l:[.1,.14],must:true});emit('ring',1,e,{c:[c[1]],s:[2.1*q*Z[k],2.3*q*Z[k]],l:[.32,.38],must:true});emit('spark',14*N[k],e,{c:s?pal(s.p.cls,1):c,v:[2.5,6.5],s:[.05,.1],l:[.25,.55],r:.1});emit('star',5*N[k],e,{c:k>1?spice(k):c,v:[1,3],s:[.14*q,.36*q],l:[.35,.7],r:.2,rot:3})},
 leave(x,y,z,k){k=top(k);port(x,y,z,k,false)},
 arrive(x,y,z,k,mine,from){k=top(k);port(x,y,z,k,true,mine);if(from){const d=Math.hypot(x-from.x,z-from.z),n=Math.round(cl(d*2.2,3,18)*Math.min(1.6,N[k]));emit('dust',n,V((x+from.x)/2,y+1,(z+from.z)/2),{c:k>3?pick(MIX):TELE,s:[.25,.6],l:[.25,.6],fix:p=>{const t=Math.random();p.position.set(from.x+(x-from.x)*t+rnd(-.2,.2),from.y+(y-from.y)*t+rnd(.3,1.8),from.z+(z-from.z)*t+rnd(-.2,.2));p.velocity.set(0,rnd(0,.5),0)}})}
  if(mine){cam.updateWorldMatrix(false,false);CM.copy(cam.matrixWorld);plate(CM,{p:V(0,0,-1.3),s:1.5*q0(k),l:.4,c:TELE[1],o:.55,w:3,fi:.1,out:.3,s0:.3,grow:1.6});if(k>1)plate(CM,{p:V(0,0,-1.25),s:.9*q0(k),l:.42,c:k>3?pick(MIX)[1]:GOLD[1],o:.55,w:-4,fi:.1,out:.3,s0:.3,grow:1.8,d:.05});emit('warp',34*N[k],CM,{c:k>3?pick(MIX):TELE,s:[.05,.12],l:[.25,.5],fix:p=>{const a=rnd(0,6.283),r=rnd(.75,2.1);p.position.set(Math.cos(a)*r,Math.sin(a)*r*.75,-rnd(3,6.5));p.velocity.set(0,0,rnd(9,16))}})}},
 ko(x,y,z,cls,k,who){k=top(k);for(let i=0;i<P.plate.particleNum;i++){const p=P.plate.particles[i];if(p.f?.who===who)p.life=Math.min(p.life,p.age+.12)}close({x,y:y+1.1,z},()=>{const p=V(x,y+1.1,z),c=pal(cls,k);pop(p,['#ffffff',c[1]],3.2*Z[k]);emit('star',20*N[k],p,{c:GOLD,v:[.8,3.4],s:[.2,.55],l:[.7,1.5],r:.5,rot:3});emit('spark',18*N[k],p,{c,v:[3,7.5],s:[.07,.14],l:[.4,.9],r:.1});emit(cls=='fire'?'flame':'snow',14*N[k],p,{c,v:[.6,2.4],s:[.35,.8],l:[.5,1.1],r:.5,rot:3});if(k>2)after(.18,()=>{const d=spice(k);pop(V(x,y+2.1,z),d,2.4);emit('star',18,V(x,y+2.1,z),{c:d,v:[1.5,4.5],s:[.2,.5],l:[.6,1.2],r:.1,rot:3})})})},
 right(k){k=top(k);CM.copy(cam.matrixWorld);const h=Math.tan(cam.fov*PI/360)*1.2,w=h*cam.aspect;for(const x of[-1,1])emit('near',16+8*k,CM,{c:k>3?pick(MIX):GOLD,s:[.05,.16+.02*k],l:[.6,1.5],rot:3,fix:p=>{p.position.set(x*w*rnd(.45,1),-h*rnd(.3,1),-1.2);p.velocity.set(-x*rnd(0,.12),rnd(.25,1),0)}})},
 up(p,k,cls){k=top(k);const c=pal(cls,k);emit('flash',1,p,{c:[c[0]],s:[.5,.55],l:[.2,.25],must:true});emit('ring',1,p,{c:[GOLD[1]],s:[.7,.8],l:[.45,.5],must:true});emit('star',14+8*k,p,{c:spice(k),v:[.3,1.2],s:[.05,.14],l:[.5,1.2],r:.06,rot:3})},
 hold(o,p,dt,cls,k,pow,me){k=top(k);const c=pal(cls,k),z=me?.32:1,n=per(o,'hold',(me?k*2.5:0)+(pow?me?18:12:0),dt);if(n){emit(cls=='fire'?'flame':'snow',n,p,{raw:true,c,v:[.05,.35*z],s:[.12*z,.26*z],l:[.3,.6],r:.12*z,rot:cls=='fire'?.5:3});if((k>1||pow)&&Math.random()<.6)emit('star',1,p,{raw:true,c:spice(k),v:[.1*z,.8*z],s:[.12*z,.3*z],l:[.3,.6],r:.16*z,rot:3})}},
 step(dt,ms,level){if(level!==undefined&&level!==null)lv=cl(level,0,6);if(ms>0&&ms<200){ema+=(ms-ema)*.05;if(ema>20&&live()>20)g=Math.max(.3,g-dt*.5);if(ema<18.2)g=Math.min(1,g+dt*.15)}
  cam.updateWorldMatrix(false,false);CM.copy(cam.matrixWorld);for(let i=later.length-1;i>=0;i--)if((later[i].t-=dt)<=0)later.splice(i,1)[0].f();
  const on=glow();if(gl!==on||br.batches.length!==br.nb){br.nb=br.batches.length;blend(gl=on)}const n=live();if(n||was)br.update(dt);was=n>0;for(const b of br.batches)b.visible=b.geometry.instanceCount>0&&n>0},
 clear(){for(const s of all)s.particleNum=0;later=[]},
 get info(){return{live:live(),lv,g:+g.toFixed(2),ema:+ema.toFixed(1),calls:br.batches.length}}};
function port(x,y,z,k,inn,mine){const c=TELE,q=Z[k],e=V(x,y+1,z),n=N[k]*(mine?.6:1);plate(at(x,y+.07,z),{q:FLAT,s:2.5*q,l:.75+.12*k,c:c[1],o:.9,w:inn?4:-4,fi:.16,out:.4});if(k>1)plate(at(x,y+.12,z),{q:FLAT,s:1.6*q,l:.75+.12*k,c:k>2?GOLD[1]:c[0],o:.9,w:inn?-6:6,fi:.16,out:.4,d:.06});if(k>3)plate(at(x,y+2.3,z),{q:FLAT,s:1.9*q,l:.8,c:pick(MIX)[1],o:.8,w:5,fi:.2,out:.4,d:.1});
 if(!mine)pop(e,['#ffffff',c[1]],1.7*q);
 emit('swirl',26*n,e,{c:k>3?pick(MIX):k>1?[c[0],GOLD[1]]:c,s:[.16,.36*q],l:[.45,.85],fix:p=>{p.f={x,y,z,a:rnd(0,6.283),w:rnd(5,9),r0:inn?.15:rnd(1,1.7)*q,r1:inn?rnd(1,1.7)*q:.1,h:rnd(.1,2.3),u:1,up:Math.random()<.5}}});
 if(!mine)emit('ray',14*n,e,{c,s:[.08,.15],l:[.3,.6],fix:p=>{const a=rnd(0,6.283),r=rnd(.3,.95)*q;p.position.set(x+Math.cos(a)*r,y+rnd(0,.5),z+Math.sin(a)*r);p.velocity.set(0,rnd(2.5,5.5)*q,0)}})}
})();
