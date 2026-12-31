/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const FX=(()=>{
const Q=THREE.QUARKS,ok=!!Q&&!/[?&]pt=off\b/.test(location.search);
if(!ok)return{ok:false};
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const COL={},col=c=>COL[c]=COL[c]||(c=>new THREE.Vector4(c.r,c.g,c.b,1))(new THREE.Color(c));
const MUL=[1,.8,.65,.5,.35,.25,.15],CAP=[1200,800,600,420,260,170,100];
let lv=touch?1:0,g=1,ema=16;
const mul=()=>MUL[lv]*g*(calm?.4:1),cap=()=>CAP[lv]*(calm?.4:1);
const atlas=()=>{const N=128,c=document.createElement('canvas');c.width=N*4;c.height=N;const x=c.getContext('2d'),R=(cx,r0,r1,st)=>{const a=x.createRadialGradient(cx,64,r0,cx,64,r1);st.forEach(([t,o])=>a.addColorStop(t,`rgba(255,255,255,${o})`));return a};
 x.fillStyle=R(64,0,62,[[0,1],[.18,.95],[.45,.35],[1,0]]);x.fillRect(0,0,N,N);
 x.save();x.translate(N+64,64);for(const[l,w,o]of[[60,7,1],[34,5,.8]]){for(let k=0;k<4;k++){x.rotate(Math.PI/2);const a=x.createLinearGradient(0,0,0,-l);a.addColorStop(0,`rgba(255,255,255,${o})`);a.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=a;x.beginPath();x.moveTo(-w,0);x.quadraticCurveTo(-1,-l*.3,0,-l);x.quadraticCurveTo(1,-l*.3,w,0);x.fill()}x.rotate(Math.PI/4)}x.restore();x.fillStyle=R(N+64,0,22,[[0,1],[1,0]]);x.fillRect(N,0,N,N);
 x.fillStyle=R(N*2+64,30,62,[[0,0],[.55,.18],[.8,1],[.9,.9],[1,0]]);x.fillRect(N*2,0,N,N);
 x.save();x.translate(N*3+64,0);const a=x.createLinearGradient(0,0,0,N);a.addColorStop(0,'rgba(255,255,255,.75)');a.addColorStop(.35,'rgba(255,255,255,1)');a.addColorStop(1,'rgba(255,255,255,.55)');x.fillStyle=a;x.beginPath();x.moveTo(0,3);x.bezierCurveTo(20,26,20,84,3,125);x.lineTo(-3,125);x.bezierCurveTo(-15,84,-17,30,0,3);x.fill();
 x.globalCompositeOperation='destination-out';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,12);x.lineTo(0,124);x.stroke();x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1.3;for(let y=24;y<118;y+=9){x.beginPath();x.moveTo(-18,y-9);x.lineTo(0,y+3);x.lineTo(18,y-9);x.stroke()}x.restore();
 const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t};
const MAT=new THREE.MeshBasicMaterial({map:atlas(),transparent:true,side:THREE.DoubleSide});
const curve=(...l)=>new Q.PiecewiseBezier(l.map(([a,b,c,d,s])=>[new Q.Bezier(a,b,c,d),s]));
const fade=(...l)=>new Q.ColorOverLife(new Q.Gradient(l.slice(1).map(([a,t],i)=>[new Q.ColorRange(new THREE.Vector4(1,1,1,l[i][0]),new THREE.Vector4(1,1,1,a)),l[i][1]])));
const grow=(...l)=>new Q.SizeOverLife(curve(...l));
let job=null;
const ROW=[{n:9,t0:.12,t1:1,a0:158,a1:38,l0:.62,l1:1.12},{n:7,t0:.05,t1:.86,a0:160,a1:52,l0:.44,l1:.72},{n:6,t0:0,t1:.7,a0:150,a1:62,l0:.3,l1:.46}];
const wingShape={type:'wing',initialize(p){const f=job.list[job.i++];p.f=f;p.w=job;p.position.set(0,0,0);p.velocity.set(0,0,0)},toJSON(){return{type:'wing'}},clone(){return this}};
const wingMove={type:'WingMove',initialize(){},frameUpdate(){},reset(){},toJSON(){return{type:'WingMove'}},clone(){return this},
 update(p){const{f,w}=p,a=p.age,o=cl((a-(1-f.u)*.1-f.r*.05)/.42,0,1),e=1+2.1*Math.pow(o-1,3)+1.1*Math.pow(o-1,2),out=cl((p.life-a)/.4,0,1),k=f.R,u=f.u,flap=Math.sin(a*3.4-u*.9)*.09*e;
  const t=k.t0+(k.t1-k.t0)*u,bx=(.1+.85*t*e)*w.s,by=(.2+(.72*t-.42*t*t)*e+flap*t*1.4)*w.s,ang=(172+(k.a0+(k.a1-k.a0)*u-172)*e)*Math.PI/180-flap*1.2-(1-out)*.25,len=(k.l0+(k.l1-k.l0)*u)*w.s*(.35+.65*o);
  p.position.set(f.d*(w.gx+bx+Math.sin(ang)*len*.44),by+Math.cos(ang)*len*.44+w.gy,w.z+f.r*.012);p.rotation=-ang*f.d;p.size=len;
  const q=.82+.18*Math.sin(a*9-u*5);p.color.set(p.startColor.x*q,p.startColor.y*q,p.startColor.z*q,o*out*w.o)}};
const make=scene=>{const br=new Q.BatchedParticleRenderer(),all=[],M=new THREE.Matrix4(),E={time:0};br.name='fx';scene.add(br);
 const sys=(tile,o)=>{const s=new Q.ParticleSystem({duration:1,looping:true,onlyUsedByOther:true,worldSpace:true,startLife:new Q.IntervalValue(1,1),startSpeed:new Q.IntervalValue(0,0),startSize:new Q.IntervalValue(1,1),startRotation:new Q.IntervalValue(0,0),startColor:new Q.ColorRange(col('#fff'),col('#fff')),emissionOverTime:new Q.ConstantValue(0),shape:new Q.SphereEmitter({radius:.01,thickness:1}),material:MAT,uTileCount:4,vTileCount:1,startTileIndex:new Q.ConstantValue(tile),renderMode:Q.RenderMode.BillBoard,renderOrder:5,...o});scene.add(s.emitter);br.addSystem(s);all.push(s);return s};
 const G=(x,y=1)=>new Q.ApplyForce(V(0,-y,0),new Q.ConstantValue(x)),P={
  flash:sys(0,{behaviors:[grow([.35,1,1,1.1,0]),fade([1,0],[.8,.35],[0,1])]}),
  ring:sys(2,{behaviors:[grow([.12,.75,.95,1,0]),fade([1,0],[.75,.4],[0,1])]}),
  spark:sys(0,{renderMode:Q.RenderMode.StretchedBillBoard,speedFactor:.55,behaviors:[G(13),grow([1,1,.7,.15,0]),fade([1,0],[1,.6],[0,1])]}),
  star:sys(1,{behaviors:[G(1.4),grow([0,1.2,1,.8,0],[.8,1.1,.5,0,.5]),new Q.RotationOverLife(new Q.IntervalValue(-2,2),false),fade([1,0],[1,.7],[0,1])]}),
  bloom:sys(1,{behaviors:[G(6),grow([.7,1,.9,.6,0],[.6,1,.3,0,.6]),fade([1,0],[1,.65],[0,1])]}),
  dust:sys(0,{behaviors:[grow([.2,1,1,.7,0],[.7,.5,.2,0,.5]),fade([0,0],[1,.15],[.9,.6],[0,1])]}),
  near:sys(1,{worldSpace:false,behaviors:[grow([0,1.2,1,.8,0],[.8,1.1,.5,0,.5]),fade([1,0],[1,.7],[0,1])]}),
  shock:sys(2,{worldSpace:false,behaviors:[grow([.3,.8,.95,1,0]),fade([.5,0],[.3,.4],[0,1])]}),
  wing:sys(3,{worldSpace:false,shape:wingShape,behaviors:[wingMove]})};
 const blend=glow=>{for(const b of br.batches){const m=b.material;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=glow?THREE.OneMinusSrcAlphaFactor:THREE.OneFactor}};
 const live=()=>all.reduce((n,s)=>n+s.particleNum,0);
 const set=(v,a,b)=>{v.a=a;v.b=b===undefined?a:b};
 const emit=(k,n,at,{c=['#fff'],v=[0,0],s=[.2,.4],l=[.5,1],r=.01,rot=0,must}={})=>{const p=P[k],room=cap()-live();n=k=='wing'?n:must?(room>-cap()*.15?n:0):Math.min(room,Math.max(1,Math.round(n*mul())));if(n<1)return;
  p.startColor.a=col(c[0]);p.startColor.b=col(c[1]||c[0]);set(p.startSpeed,v[0],v[1]);set(p.startSize,s[0],s[1]);set(p.startLife,l[0],l[1]);set(p.startRotation,-rot,rot);p.emitterShape.radius=r;
  let m=at;if(at.isVector3)m=M.makeTranslation(at.x,at.y,at.z);p.normalMatrix.identity();p.spawn(n,E,m)};
 const wings=(m,{s=1,gap=0,y=0,z=0,life=2.2,o=1,c=['#fff6cf','#ffc93a'],x}={})=>{const R=lv>4?ROW.slice(0,1):lv>2?ROW.slice(0,2):ROW,list=[];R.forEach((R,r)=>{for(let i=0;i<R.n;i++)for(const d of[-1,1])list.push({R,r,u:i/(R.n-1),d})});
  const w=job={list,i:0,s,gx:gap,gy:y,z,o};P.wing.startColor.a=P.wing.startColor.b=col('#fff');const p0=P.wing.particleNum;emit('wing',list.length,m,{l:[life,life],must:true});
  const a=col(c[0]),b=col(c[1]),ps=P.wing.particles.slice(p0,P.wing.particleNum);for(const p of ps){p.startColor.copy(a).lerp(b,cl(p.f.u*.75+(2-p.f.r)*.14,0,1));p.color.w=0}
  return{w,end(){for(const p of ps)if(p.w===w)p.life=Math.min(p.life,p.age+.4)}}};
 let was=false,gl=null;
 return{emit,wings,live,clear(){for(const s of all)s.particleNum=0},
  step(dt,glow){if(gl!==glow)blend(gl=glow);const n=live();if(n||was)br.update(dt);was=n>0;for(const b of br.batches)b.visible=b.geometry.instanceCount>0&&n>0},P,br}};
let finOn=null,A=null,F=null,cam=null,glow=()=>false,lead=null;const CM=new THREE.Matrix4();
const GOLD=['#fff3b0','#ffb91f'],MIX=[['#ffe27a','#ffb01f'],['#8fd6ff','#2f8dff'],['#ffb3da','#f0509c'],['#a8f5c2','#23b566'],['#e3c4ff','#9a5cf0']];
const pick=l=>l[Math.floor(Math.random()*l.length)];
const eyeWings=(wide,life)=>{const d=1.3,h=Math.tan(cam.fov*Math.PI/360)*d,w=h*cam.aspect,s=Math.min(w*.62,h*.95);CM.copy(cam.matrixWorld);lead?.end();lead=A.wings(CM,{s,gap:wide?Math.min(w*.4,w-s*.95):w*.2,y:wide?-h*.1:-h*.25,z:-d,life,o:wide?1:.8});
 for(const x of[-1,1])for(let i=0;i<3;i++)A.emit('near',9,CMat(x*w*rnd(.35,.9),h*rnd(-.6,.8),-d*.95),{c:GOLD,s:[.05*s,.2*s],l:[.5,1.5],r:.35*s,v:[.05,.5],rot:3})};
const subs=[];const CMat=(x,y,z)=>{const m=new THREE.Matrix4();m.o=V(x,y,z);m.copy(CM).multiply(new THREE.Matrix4().makeTranslation(x,y,z));m.t=2.5;subs.push(m);return m};
const follow=dt=>{CM.copy(cam.matrixWorld);for(let i=subs.length-1;i>=0;i--){const m=subs[i];if((m.t-=dt)<0){subs.splice(i,1);continue}const o=m.o,e=CM.elements;m.copy(CM);m.elements[12]=e[0]*o.x+e[4]*o.y+e[8]*o.z+e[12];m.elements[13]=e[1]*o.x+e[5]*o.y+e[9]*o.z+e[13];m.elements[14]=e[2]*o.x+e[6]*o.y+e[10]*o.z+e[14]}};
const boom=(a,p,c,k=1)=>{a.emit('flash',1,p,{c:['#fff'],s:[2.2*k,2.4*k],l:[.18,.22],must:true});a.emit('ring',1,p,{c:[c[0]],s:[4*k,4.4*k],l:[.45,.5],must:true});a.emit('bloom',34*k,p,{c,v:[2.5*k,6.5*k],s:[.16,.42],l:[.5,1.1],r:.15})};
return{ok:true,
 init(sc,c,gl){A=make(sc);cam=c;glow=gl},
 right(open){cam.updateMatrixWorld();eyeWings(!open,open?1.9:2.4)},
 hit(p,head,mine=true){const c=head?['#fff0a8','#ff5a2e']:mine?['#ffffff','#ffc93a']:['#ffd2c4','#ff5a45'],k=head?1.5:1;
  A.emit('flash',1,p,{c:[c[0]],s:[1*k,1.15*k],l:[.12,.16],must:true});A.emit('ring',1,p,{c:[c[1]],s:[1.35*k,1.6*k],l:[.24,.3],must:true});A.emit('spark',head?20:12,p,{c,v:[3,8.5*(head?1.2:1)],s:[.08,.15],l:[.25,.55],r:.05});if(head)A.emit('star',7,p,{c:GOLD,v:[1,3],s:[.18,.4],l:[.4,.8],r:.1,rot:3})},
 hurt(){const m=CMat(0,0,-.9);A.emit('shock',1,m,{c:['#ff4a3a'],s:[2.7,2.8],l:[.3,.34],must:true});A.emit('near',5,m,{c:['#ffb3a0','#ff4a3a'],v:[.8,1.6],s:[.04,.1],l:[.25,.45],r:.45,rot:3})},
 wall(p,mine){A.emit('spark',4,p,{c:mine?['#fff3b0','#ffc93a']:['#ffb9a5','#ff6a4a'],v:[1.5,4.5],s:[.035,.06],l:[.15,.32],r:.03})},
 blast(p){boom(A,p,['#fff0a8','#ff7a1f'],1.25);A.emit('dust',14,p,{c:['#ffd27a','#f0502e'],v:[1,2.6],s:[.8,1.6],l:[.3,.6],r:.4});A.emit('spark',22,p,{c:['#fff3b0','#ff8a2e'],v:[5,13],s:[.07,.14],l:[.3,.7],r:.1})},
 ko(p,c){boom(A,p,['#ffffff',c],1.1);A.emit('star',18,p,{c:GOLD,v:[.8,2.6],s:[.2,.5],l:[.7,1.5],r:.5,rot:3})},
 step(dt,ms,level){if(level!==undefined&&level!==null)lv=cl(level,0,6);if(ms>0&&ms<200){ema+=(ms-ema)*.05;if(A.live()+(F?F.live():0)>20){if(ema>20)g=Math.max(.3,g-dt*.5)}if(ema<18.2)g=Math.min(1,g+dt*.15)}
  if(finOn)return;follow(dt);A.step(dt,glow())},
 clear(){A.clear();subs.length=0;lead=null},
 get info(){return{live:A.live(),fin:F?F.live():0,lv,g:+g.toFixed(2),ema:+ema.toFixed(1)}},
 fin:{
  begin(sc){if(!F)F=make(sc);F.clear();finOn={t:0,w:0,b:0,k:0,p:new Map()}},
  end(){finOn=null;F?.clear()},
  right(p){const s=finOn,o=s&&mark(s,p);if(!o)return;if(!o.wing)F.wings(o.m,{s:1.15,y:1.05,z:-.32,life:1.7});F.emit('star',22,V(p.g.position.x,p.g.position.y+1.3,p.z),{c:GOLD,v:[.8,2.6],s:[.18,.5],l:[.6,1.3],r:.6,rot:3})},
  step(dt,f,pos,top,end,view){const s=finOn;if(!s)return 0;s.t+=dt;let on=false;
   for(const p of f.L){const o=mark(s,p),g=p.g.position,up=p.s>=top&&p.v>=top-.2&&p.fl<=0,main=p.me||f.win===p.i;o.m.makeTranslation(g.x,g.y,g.z);if(up&&main)on=true;
    if(up&&!o.up){o.up=true;boom(F,V(g.x,g.y+1.1,p.z+.2),GOLD,main?1:.6);if(main)o.wing=F.wings(o.m,{s:1.55,y:1.05,z:-.34,life:900,c:['#ffffff','#ffb91f']})}
    if(!up&&o.up){o.up=false;o.wing?.end();o.wing=null}
    if(up){o.d=(o.d||0)+dt;const e=main?.05:.16;while(o.d>e){o.d-=e;F.emit('dust',main?2:1,V(g.x+rnd(-.5,.5),g.y+rnd(0,.5),p.z+rnd(-.2,.3)),{c:GOLD,v:[0,0],s:[.16,.36],l:[.7,1.3],r:.25});last(F,'dust',main?2:1,q=>q.velocity.set(rnd(-.15,.15),rnd(1.1,2.3),0))}}
    const n=Math.floor(p.v+.02);if(n!==o.n){if(n>(o.n||0)&&main){const c=up?MIX[n%5]:GOLD,q=V(g.x,g.y+.1,p.z);F.emit('ring',1,q,{c:[c[1]],s:up?[2.6,3]:[1.2,1.4],l:[.35,.4],must:true});F.emit('star',up?12:4,q,{c,v:[.8,up?3:1.6],s:[.12,up?.42:.24],l:[.4,.9],r:.3,rot:3})}o.n=n}}
   s.k=cl(s.k+(on?dt/1.4:-dt/.8),0,1);if(!on)return s.k;
   s.w+=dt;const e=lv>3?.16:.08;while(s.w>e){s.w-=e;for(let i=top;i<=end;i++){const[x,y,w]=pos(i);if(Math.abs(y-view.y)>7)continue;for(const d of[-1,1]){F.emit('spark',2,V(x+d*w,y+.1,.7),{c:pick(MIX),s:[.13,.24],l:[.55,1]});last(F,'spark',2,q=>q.velocity.set(d*rnd(.3,1.4),rnd(4.4,7.4),rnd(-.2,.6)))}}
    const c=f.cup.position;if(Math.abs(c.y-view.y)<8)F.emit('star',1,V(c.x+rnd(-.8,.8),c.y+rnd(.2,2),c.z+.5),{c:GOLD,v:[0,.3],s:[.25,.6],l:[.5,1],rot:3})}
   s.b-=dt;if(s.b<0){const win=f.win===null?0:1;s.b=win?rnd(.16,.3):rnd(.55,.95);const c=pick(MIX),q=V(view.x+rnd(1.6,win?4.4:4.8)*(Math.random()<.5?-1:1),view.y+rnd(.6,win?4:4.6),-1.3),k=rnd(.7,1.15);F.emit('flash',1,q,{c:[c[0]],s:[2.6*k,3*k],l:[.18,.26],must:true});F.emit('bloom',win?60:46,q,{c,v:[3.6*k,5*k],s:[.26,.6],l:[.9,1.6],r:.08});F.emit('star',8,q,{c:['#fff',c[0]],v:[.6,2],s:[.35,.7],l:[.6,1.2],r:.3,rot:3});
    if(win)F.emit('dust',12,V(view.x,view.y+4.4,.4),{c:pick(MIX),v:[.1,.6],s:[.16,.34],l:[1.4,2.4],r:3.2}),last(F,'dust',12,q=>q.velocity.y=-rnd(1.4,2.8))}
   return s.k},
  win(p){const s=finOn,g=p.g.position;if(!s)return;boom(F,V(g.x,g.y+1.4,p.z+.3),GOLD,1.7)},
  draw(dt){F?.step(dt,glow())}}};
function last(a,k,n,f){const s=a.P[k];n=Math.min(Math.max(1,Math.round(n*mul())),s.particleNum);if(cap()-a.live()<=0)return;for(let i=s.particleNum-n;i<s.particleNum;i++)f(s.particles[i])}
function mark(s,p){let o=s.p.get(p);if(!o)s.p.set(p,o={m:new THREE.Matrix4()});return o}
})();
