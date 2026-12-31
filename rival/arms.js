/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const ARMS=(()=>{
const GUNS={
 pistol:{n:'권총',t:'가볍고 정확해요',p:60,dmg:15,rate:.19,ammo:14,speed:95,spread:.004,col:'#5a6276',push:1,s:'pop'},
 dagger:{n:'단검',t:'가까우면 베고, 멀면 던져요. 베기는 탄약이 안 들어요',p:100,dmg:38,rate:.36,ammo:6,speed:42,spread:0,g:5,melee:2.9,col:'#cfd8e4',push:2.5,s:'swish'},
 spray:{n:'스프레이',t:'가까이 뿌리면 라이벌이 느려져요',p:120,dmg:3,rate:.05,ammo:70,speed:17,spread:.09,g:4,life:.36,auto:1,slow:1,rng:5,col:'#38a8f0',push:.1,s:'spray'},
 sling:{n:'새총',t:'곡선으로 날아가 통통 튀어요',p:130,dmg:34,rate:.55,ammo:10,speed:36,spread:0,g:14,b:3,keep:.72,rng:24,col:'#ffc21f',push:2.5,s:'twang'},
 revolver:{n:'리볼버',t:'한 발 한 발이 묵직해요',p:150,dmg:38,rate:.5,ammo:6,speed:120,spread:0,col:'#c4cbd6',push:3,s:'big'},
 uzi:{n:'우지',t:'작은 총에서 우르르 쏟아져요',p:160,dmg:6,rate:.07,ammo:32,speed:85,spread:.032,auto:1,col:'#3a3f4b',push:.4,s:'pop'},
 shorty:{n:'쇼티',t:'짧고 센 두 발. 쏘면 몸이 뒤로 밀려요',p:170,dmg:8,pel:8,rate:.4,ammo:3,speed:70,spread:.08,kb:5,rng:12,col:'#8a4c28',push:.9,s:'big'},
 flare:{n:'플레어 건',t:'맞으면 불이 붙어 3초 동안 아파요',p:180,dmg:20,rate:1,ammo:4,speed:36,spread:0,g:7,burn:3,rng:26,col:'#ff5a26',push:2,s:'big'},
 energy:{n:'에너지 권총',t:'두 자루로 번갈아 쏘고, 벽에 한 번 튕겨요',p:260,dmg:9,rate:.12,ammo:26,speed:70,spread:.014,auto:1,b:1,keep:1,col:'#35ffb0',push:.5,s:'laser'},
 exogun:{n:'엑소건',t:'느리지만 크게 터지는 광선 구슬',p:320,dmg:45,rate:.95,ammo:4,speed:27,spread:0,splash:3.6,col:'#a8ff4a',push:6,s:'exo'},
 warper:{n:'워퍼',t:'맞은 자리로 순간 이동해요',p:380,dmg:20,rate:.9,ammo:4,speed:38,spread:0,warp:1,col:'#c77dff',push:2,s:'zap'}};
const TOOLS={
 grenade:{n:'수류탄',t:'2초 뒤 터져요. 벽에 튕겨 던져요',col:'#3f6f2f',give:2,fuse:2,dmg:60,splash:4.6,push:8},
 smoke:{n:'연막탄',t:'8초 동안 몸을 숨겨 줘요',col:'#5a6478',give:2,fuse:1.1},
 flash:{n:'섬광탄',t:'바라본 라이벌은 앞이 안 보여요',col:'#8a6a00',give:2,fuse:1.3},
 c4:{n:'C4',t:'붙이고, 한 번 더 눌러 터뜨려요',col:'#8a5a1c',give:2,dmg:75,splash:5.2,push:9},
 mine:{n:'지뢰',t:'길목에 놓으면 밟을 때 터져요',col:'#4b5a40',give:2,dmg:60,splash:4,push:8}};
const TAU=Math.PI*2,rand=(a,b=0)=>b+Math.random()*(a-b),v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
let A=null;

let nb=null;const noise=(t=.3,v=.12,f=900)=>{const ac=A.audio();if(!ac)return;try{const n=ac.currentTime;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;q.type='lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(q).connect(g).connect(ac.destination);s.start(n,Math.random());s.stop(n+t)}catch(e){}};
const beep=(...a)=>A.beep(...a);
const snd={pop:()=>{noise(.12,.12,2600);beep(420,.07,'square',0,120,.03)},big:()=>{noise(.25,.2,1700);beep(200,.16,'sawtooth',0,50,.06)},laser:()=>beep(1500,.13,'sawtooth',0,320,.03),zap:()=>{beep(320,.35,'sine',0,1500,.07);beep(640,.3,'triangle',.05,2400,.04)},exo:()=>{beep(180,.28,'sawtooth',0,900,.05);beep(1200,.2,'sine',.05,300,.04)},boom:()=>{noise(.7,.32,700);beep(120,.5,'sine',0,28,.16)},swish:()=>noise(.14,.09,3800),spray:()=>noise(.09,.035,6500),fizz:()=>noise(.5,.09,5000),click:()=>beep(900,.05,'square',0,600,.04),twang:()=>beep(260,.16,'triangle',0,90,.12)};

const GEO=typeof THREE=='undefined'?{}:{box:new THREE.BoxGeometry(1,1,1),ball:new THREE.SphereGeometry(.5,12,8),cyl:new THREE.CylinderGeometry(.5,.5,1,12),tube:new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2),nose:new THREE.ConeGeometry(.5,1,12).rotateX(-Math.PI/2),ring:new THREE.TorusGeometry(.5,.09,6,18)};
const neon=(c,k=2.2)=>({c,k});
const DK='#22252e',GM='#454b58',ST='#aab3c0';
const grip=(p,c,z=.2,y=-.17,h=.32)=>{p('box',c,0,y,z,.1,h,.14,.28);for(let i=0;i<4;i++)p('box',DK,0,y+.08-i*.055,z+.01-i*.016,.108,.018,.12,.28)},guard=(p,z=.06,y=-.09)=>{p('ring',DK,0,y,z,.15,.15,.12,0,Math.PI/2);p('box',ST,0,y+.01,z+.01,.022,.08,.022,-.3)};
const curve=(pts,r,n=24)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>v3(...a))),n,r,8,false);
const MODEL={
 warper:p=>{const P='#4a4d63',L='#7d82a3',N=neon('#c77dff',2.6);p('box',P,0,.02,.1,.2,.2,.5);p('box',L,0,.13,.08,.14,.06,.44);p('tube',DK,0,.02,-.2,.2,.2,.14);p('ring',N,0,.02,-.28,.24,.24,.4);p('ball',N,0,.02,-.42,.15,.15,.15);
  for(let i=0;i<3;i++){const a=i*TAU/3+Math.PI/2,x=Math.cos(a),y=Math.sin(a);p(curve([[x*.1,.02+y*.1,-.22],[x*.24,.02+y*.24,-.34],[x*.25,.02+y*.25,-.52],[x*.12,.02+y*.12,-.66]],.034),L,0,0,0,1,1,1);p('ball',N,x*.25,.02+y*.25,-.45,.075,.075,.16)}for(const s of[-1,1]){p('box',N,s*.103,.03,.12,.012,.04,.3);p('box',P,s*.13,.02,-.04,.05,.13,.22)}p('cyl',N,0,.18,.22,.07,.1,.07);grip(p,P,.26);guard(p,.12)},
 energy:(p,g)=>{const one=(x,y,rz)=>{const q=new THREE.Group();q.position.set(x,y,0);q.rotation.z=rz;g.add(q);const N=neon('#35ffb0',2.3),a=(k,c,...r)=>{const m=p(k,c,...r);q.add(m)};a('box','#eef3f7',0,.05,-.06,.13,.13,.56);a('box','#2a3038',0,.05,.02,.14,.07,.42);a('box','#eef3f7',0,.12,.05,.09,.05,.38);a('box',N,.068,.055,-.1,.012,.03,.36);a('box',N,-.068,.055,-.1,.012,.03,.36);for(let i=0;i<3;i++)a('box',N,0,.152,.14-i*.1,.05,.014,.05);a('tube','#2a3038',0,.05,-.36,.09,.09,.08);a('ring',N,0,.05,-.4,.09,.09,.3);a('box','#eef3f7',0,-.03,-.22,.07,.07,.2,.2);a('box','#2a3038',0,-.13,.16,.09,.28,.12,.28);a('box',N,0,-.23,.19,.095,.03,.1,.28)};one(-.13,.05,.12);one(.13,-.02,-.12)},
 exogun:p=>{const R='#e0342b',Y='#ffc21f',N=neon('#a8ff4a',2.4);p('ball',R,0,.03,.02,.27,.27,.42);p('ring',Y,0,.03,-.06,.27,.27,.7);p('ring',Y,0,.03,.09,.27,.27,.7);p('tube','#8a1d1a',0,.03,-.28,.12,.12,.32);for(let i=0;i<3;i++){p('ring',Y,0,.03,-.22-i*.09,.22-i*.035,.22-i*.035,.8);p('ring',N,0,.03,-.265-i*.09,.17-i*.03,.17-i*.03,.5)}p('ball',N,0,.03,-.5,.11,.11,.11);p('ball',N,0,.16,.03,.12,.09,.2);p('cyl',Y,0,.24,.14,.025,.2,.025,-.3);p('ring',Y,0,.37,.18,.15,.15,.7);p('ball',N,0,.37,.18,.08,.08,.08);for(const s of[-1,1]){p('nose',Y,s*.15,.03,.16,.05,.16,.22,Math.PI);p('ball',N,s*.128,.03,.02,.03,.07,.07)}grip(p,R,.22);guard(p,.09,-.1)},
 sling:p=>{const Y='#ffc21f';p('cyl','#2468d8',0,-.24,.04,.09,.28,.09);for(let i=0;i<4;i++)p('ring','#174a9e',0,-.34+i*.065,.04,.095,.095,.5,Math.PI/2);p('cyl',Y,0,-.06,.04,.075,.12,.075);for(const s of[-1,1]){p(curve([[0,-.03,.04],[s*.13,.04,.04],[s*.2,.18,.03],[s*.19,.33,.02]],.036),Y,0,0,0,1,1,1);p('ball','#fff3c4',s*.19,.33,.02,.095,.09,.095);p(curve([[s*.19,.3,.03],[s*.1,.27,.2],[s*.035,.25,.32]],.012,10),'#f4ecd8',0,0,0,1,1,1)}p('ball','#7a4a2a',0,.25,.34,.12,.1,.05);p('ball','#ff3f4e',0,.25,.3,.11,.11,.11,0,0,0,110)},
 dagger:(p,g)=>{const s=new THREE.Shape();s.moveTo(-.035,0);s.lineTo(-.045,.36);s.lineTo(0,.56);s.lineTo(.045,.36);s.lineTo(.035,0);const bl=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});for(const q of[-1,1]){const o=new THREE.Group();o.position.set(q*.1,-.06,0);o.rotation.set(-.55,0,-q*.42);g.add(o);const a=(...r)=>o.add(p(...r));a(bl,'#cfd8e4',0,0,-.006,1,1,1,0,0,0,120);a('box',neon('#7de8ff',1.7),0,.2,0,.014,.3,.04);a('box','#e2b13c',0,-.01,0,.2,.035,.07);a('cyl','#2b2f3a',0,-.13,0,.065,.22,.065);for(let i=0;i<4;i++)a('ring','#8a93a3',0,-.05-i*.05,0,.07,.07,.4,Math.PI/2);a('ball','#e2b13c',0,-.26,0,.085,.085,.085)}},
 flare:p=>{const R='#ff5a26';p('tube',R,0,.05,-.14,.19,.19,.48);p('tube',DK,0,.05,-.385,.145,.145,.012);p('ring','#c93c12',0,.05,-.37,.18,.18,.7);p('ring','#c93c12',0,.05,-.1,.19,.19,.6);p('box',R,0,.03,.14,.13,.16,.2);p('box',DK,0,.13,.21,.04,.07,.07,-.4);p('box','#ffd23c',.068,.03,.13,.006,.07,.12);p('box','#ffd23c',-.068,.03,.13,.006,.07,.12);p('ball',neon('#ff9a3c',2.6),0,.05,-.37,.1,.1,.06);grip(p,DK,.2);guard(p,.07)},
 pistol:p=>{p('box','#5a6276',0,.07,-.08,.115,.13,.58);p('box',DK,0,-.015,-.05,.105,.07,.5);for(let i=0;i<5;i++)for(const s of[-1,1])p('box',DK,s*.058,.07,.15-i*.028,.005,.1,.012);p('box','#59606e',.058,.09,-.08,.004,.05,.13);p('tube',DK,0,.075,-.375,.055,.055,.02);p('box',ST,0,.145,-.34,.02,.03,.025);for(const s of[-1,1])p('box',neon('#7dff9a',1.8),s*.028,.148,.17,.014,.024,.02);p('box','#59606e',0,-.02,-.24,.07,.04,.12);grip(p,'#2b303b',.15,-.2,.34);p('box','#59606e',0,-.36,.195,.11,.03,.15,.28);guard(p,.02,-.09)},
 revolver:p=>{const S='#c4cbd6';p('tube',S,0,.09,-.3,.085,.085,.44);p('box',S,0,.145,-.28,.03,.035,.46);p('tube',S,0,.03,-.24,.05,.05,.3);p('tube','#8f98a6',0,.06,0,.2,.2,.24,0,0,0,120);for(let i=0;i<6;i++){const a=i*TAU/6;p('tube',GM,Math.cos(a)*.085,.06+Math.sin(a)*.085,-.02,.045,.045,.22)}p('box',S,0,.155,.01,.06,.035,.34);p('box',S,0,.03,.16,.09,.17,.1);p('box',S,0,.16,.2,.035,.09,.05,-.5);p('box','#e2b13c',0,.18,-.48,.018,.045,.03);p('box','#7a4326',0,-.17,.22,.1,.32,.13,.38);p('ball','#8d5230',0,-.3,.27,.115,.12,.16);guard(p,.09,-.07);p('tube',DK,0,.09,-.523,.05,.05,.01)},
 shorty:p=>{for(const s of[-1,1]){p('tube','#3a404c',s*.062,.07,-.18,.12,.12,.56);p('tube',DK,s*.062,.07,-.463,.085,.085,.01);p('ring',ST,s*.062,.07,-.44,.115,.115,.5)}p('box','#5b616e',0,.125,-.18,.03,.025,.54);p('ball','#e2b13c',0,.15,-.44,.026,.026,.026);p('box','#8a4c28',0,-.01,-.2,.17,.09,.3);for(let i=0;i<4;i++)p('box','#6b3819',0,-.012,-.3+i*.065,.176,.094,.014);p('box',GM,0,.05,.15,.19,.15,.16);for(const s of[-1,1])p('box',ST,s*.045,.14,.2,.03,.07,.04,-.5);p('box','#8a4c28',0,-.07,.3,.12,.16,.26,.55);p('ball','#7a4122',0,-.17,.41,.13,.17,.14);guard(p,.13,-.07)},
 spray:p=>{const B='#38a8f0';const l=new THREE.LatheGeometry([[0,-.36],[.15,-.36],[.165,-.33],[.16,-.12],[.13,-.02],[.065,.06],[.06,.12],[0,.12]].map(a=>new THREE.Vector2(...a)),22);p(l,B,0,0,.05,1,1,1);p('cyl','#ffffff',0,-.21,.05,.334,.13,.334);p('ball','#ffd23c',0,-.2,-.115,.09,.09,.02);p('cyl','#ffffff',0,.14,.05,.14,.07,.14);p('box','#ffffff',0,.22,.0,.13,.12,.34);p('box',B,0,.29,.03,.11,.05,.26);p('nose','#ff5a7a',0,.23,-.2,.1,.1,.09);p('box',B,0,.12,-.1,.05,.2,.045,-.45);for(let i=0;i<5;i++)p('ball','#e9fbff',rand(.1,-.1),rand(-.05,-.3),.05+rand(.1,-.1),.03,.03,.03)},
 uzi:p=>{const C='#3a3f4b';p('box',C,0,.06,-.02,.13,.15,.56);p('box','#50576a',0,.145,-.02,.09,.03,.5);p('tube',DK,0,.06,-.37,.07,.07,.16);p('ring',GM,0,.06,-.33,.09,.09,.8);p('box',DK,0,.18,-.22,.05,.05,.03);p('box',DK,0,.18,.18,.05,.05,.03);p('box',ST,0,.17,.02,.04,.04,.06);p('box','#2b303b',0,-.13,.04,.11,.28,.13);p('box','#59606e',0,-.36,.04,.075,.26,.095);p('box','#ffb02e',0,-.48,.04,.085,.025,.105);guard(p,-.08,-.06);p('box',GM,0,.04,.34,.04,.04,.16);p('box',GM,0,-.05,.42,.06,.22,.03);for(let i=0;i<4;i++)for(const s of[-1,1])p('box',DK,s*.067,.06,-.2+i*.06,.005,.08,.025)},
 grenade:p=>{p('ball','#4d7a3a',0,0,0,.3,.36,.3);for(let i=0;i<3;i++)p('ring','#38592a',0,-.08+i*.08,0,i==1?.3:.285,i==1?.3:.285,.4,Math.PI/2);for(let i=0;i<4;i++)p('ring','#38592a',0,0,0,.3,.355,.35,0,i*Math.PI/4);p('cyl',ST,0,.2,0,.13,.08,.13);p('box',ST,.09,.13,0,.03,.24,.07,0,0,.35);p('ring','#ffc21f',-.1,.23,0,.13,.13,.6);p('box',neon('#ff5a4a',2.2),0,.245,0,.05,.02,.05)},
 smoke:p=>{p('cyl','#8f9bb0',0,0,0,.24,.42,.24);p('cyl','#e6ebf5',0,.02,0,.246,.13,.246);p('cyl','#5a6478',0,.23,0,.17,.06,.17);p('cyl','#5a6478',0,-.21,0,.25,.03,.25);p('box',ST,.09,.18,0,.03,.26,.07,0,0,.25);p('ring','#ffc21f',-.09,.27,0,.13,.13,.6);for(let i=0;i<6;i++){const a=i*TAU/6;p('ball',DK,Math.cos(a)*.115,-.12,Math.sin(a)*.115,.045,.045,.045)}},
 flash:p=>{p('cyl','#2b303b',0,0,0,.2,.42,.2);for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=i*TAU/6+j*.5;p('ball',neon('#ffffff',2),Math.cos(a)*.092,-.12+j*.12,Math.sin(a)*.092,.05,.06,.05)}for(const y of[-.21,.21])p('cyl','#ffd23c',0,y,0,.24,.05,.24);p('box',ST,.09,.19,0,.03,.26,.07,0,0,.25);p('ring','#ffc21f',-.09,.27,0,.13,.13,.6)},
 c4:p=>{for(let i=0;i<3;i++)p('box',i%2?'#e0cfa4':'#d6c391',(i-1)*.125,0,0,.12,.13,.4);for(const z of[-.12,.12])p('box',DK,0,0,z,.385,.14,.045);p('box','#2b303b',0,.09,0,.23,.06,.2);p('box',neon('#ff4a3c',2),0,.123,-.03,.16,.008,.07);p('ball',neon('#7dff9a',2.4),.07,.128,.06,.03,.03,.03);for(const[c,s]of[['#e8372c',-1],['#2f7be0',1]])p(curve([[s*.08,.1,.08],[s*.16,.18,.12],[s*.17,.07,.17]],.011,12),c,0,0,0,1,1,1)},
 mine:p=>{p('cyl','#4b5a40',0,0,0,.46,.1,.46);p('cyl','#38452f',0,-.04,0,.52,.05,.52);p('cyl','#5f7050',0,.06,0,.26,.05,.26);p('ball',neon('#ff4a3c',2.6),0,.095,0,.08,.06,.08);for(let i=0;i<8;i++){const a=i*TAU/8;p('box','#ffc21f',Math.cos(a)*.2,.053,Math.sin(a)*.2,.045,.006,.045,0,-a)}}};
const cache={},mats={};
const matA=()=>mats.a=mats.a||A.std({vertexColors:true},'paint'),matN=()=>mats.n=mats.n||A.lit(new THREE.MeshBasicMaterial({vertexColors:true}));
const bake=k=>{if(cache[k])return cache[k];const g=new THREE.Group(),L=[[],[]];
 const p=(q,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(typeof q=='string'?GEO[q]:q);m.c=c;m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);g.add(m);return m};
 MODEL[k](p,g);g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh)L[m.c.k?1:0].push(m)});
 return cache[k]=L.map((l,i)=>{if(!l.length)return null;const P=[],N=[],C=[],c=new THREE.Color();for(const m of l){let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrixWorld);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);c.set(m.c.c||m.c);if(i)c.lerp(new THREE.Color('#fff'),.25);for(let j=q.attributes.position.count;j--;)C.push(c.r,c.g,c.b);q.dispose()}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return o})};
const model=(k,sh)=>{const[a,b]=bake(k),g=new THREE.Group();if(a){const m=new THREE.Mesh(a,matA());m.castShadow=m.receiveShadow=!!sh;g.add(m)}if(b)g.add(new THREE.Mesh(b,matN()));return g};
const HOLD={exogun:[.56,.03,-.01,-.1],energy:[.62,-.12,0,-.05],dagger:[.8,-.03,.02,-.12],sling:[.72,-.02,.06,-.1],spray:[.7,-.02,.04,-.12]};
const hold=(k,g)=>{const[s,x,y,z]=HOLD[k]||[.72,0,.02,-.08];g.scale.setScalar(s);g.position.set(x,y,z)};
const SHOT={exogun:.42,warper:.36,sling:.24,flare:.24,spray:.07};
const shot=g=>{const k=Object.keys(GUNS).find(n=>GUNS[n]===g);if(k=='dagger'){const m=model('dagger');m.scale.setScalar(.9);return m}if(!SHOT[k])return null;const m=new THREE.Mesh(GEO.ball,k=='sling'?A.mat('#ff3f4e'):A.glow(k=='spray'?'#bfeaff':g.col));m.scale.setScalar(SHOT[k]);return m};

const inBox=(x,y,z,r=0)=>A.boxes().find(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r&&y<b.h+r&&y>(b.y0||0)-r);
const adv=(p,v,dt,r)=>{const H=A.half(),ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(v,dt);if(p.y<r){p.y=r;return v3(0,1,0)}if(inBox(p.x,p.y,p.z,r)){let n;const b=inBox(p.x,p.y,p.z,r);if(!inBox(ox,p.y,p.z,r))n=v3(Math.sign(ox-b.x)||1);else if(!inBox(p.x,p.y,oz,r))n=v3(0,0,Math.sign(oz-b.z)||1);else n=v3(0,oy>=b.h?1:-1);p.set(ox,oy,oz);return n}
 if(Math.abs(p.x)>H-r){p.x=ox;return v3(-Math.sign(ox)||1)}if(Math.abs(p.z)>H-r){p.z=oz;return v3(0,0,-Math.sign(oz)||1)}return null};
const face=p=>{let n=v3(0,1,0),k=Math.abs(p.y);const H=A.half(),t=(d,x,y,z)=>{if(d<k){k=d;n=v3(x,y,z)}};for(const s of[1,-1]){t(Math.abs(p.x-s*H),-s,0,0);t(Math.abs(p.z-s*H),0,0,-s)}
 for(const b of A.boxes()){const x=p.x-b.x,z=p.z-b.z,y0=b.y0||0;if(Math.abs(x)>b.w/2+.05||Math.abs(z)>b.d/2+.05||p.y>b.h+.05||p.y<y0-.05)continue;t(Math.abs(Math.abs(x)-b.w/2),Math.sign(x),0,0);t(Math.abs(Math.abs(z)-b.d/2),0,0,Math.sign(z));t(Math.abs(p.y-b.h),0,1,0);t(Math.abs(p.y-y0),0,-1,0)}return n};

const fly=(s,dt)=>{const g=s.g;let v=s.sp||g.speed;if(g.g){s.d.multiplyScalar(v);s.d.y-=g.g*dt;s.sp=v=s.d.length();s.d.divideScalar(v);s.m.lookAt(s.p.x+s.d.x,s.p.y+s.d.y,s.p.z+s.d.z)}
 if(g.burn&&(s.tr=(s.tr||0)-dt)<=0){s.tr=.04;A.burst(s.p,Math.random()<.5?'#ff8a2e':'#ffd23c',1,1)}return v*dt};
const bounce=(s,w)=>{if(s.b===undefined)s.b=s.g.b||0;if(s.b<=0)return false;s.b--;const p=s.p.clone().addScaledVector(s.d,w),n=face(p);s.sp=(s.sp||s.g.speed)*s.g.keep;s.d.reflect(n).normalize();s.p.copy(p).addScaledVector(n,.03);s.m.position.copy(s.p);s.m.lookAt(p.x+s.d.x,p.y+s.d.y,p.z+s.d.z);A.burst(p,s.g.col,3,2);return true};
const burns=[];
const hit=(s,o,p)=>{const g=s.g;if(g.burn){A.burst(p,'#ff7a1e',14,4);snd.fizz();if(o){const b=burns.find(b=>b.o===o);if(b)b.t=g.burn;else burns.push({o,t:g.burn,n:.5})}}if(g.warp)warp(p,s.d)};
const lift=(g,d,t)=>{if(g.g&&!g.life){d.y+=g.g*Math.min(t,30)/(2*g.speed*g.speed);d.normalize()}return d};
const warp=(p,d)=>{const me=A.me;if(!A.fight()||A.story()||me.dead>0)return;const H=A.half()-.5,o={x:A.clamp(p.x-d.x*.75,-H,H),y:Math.max(0,p.y-d.y*.75-1),z:A.clamp(p.z-d.z*.75,-H,H)};
 for(const b of A.boxes())if(Math.abs(o.x-b.x)<b.w/2+.42&&Math.abs(o.z-b.z)<b.d/2+.42&&p.y>b.h-.3)o.y=Math.max(o.y,b.h);if(A.solid(o)){A.say('막힌 곳이에요!',600);return}
 snd.zap();A.burst(v3(me.x,me.y+1,me.z),'#c77dff',18,5);Object.assign(me,o,{vy:0});A.burst(v3(o.x,o.y+1,o.z),'#7de8ff',18,5)};
const slash=g=>{const e=A.eye(),d=A.aim();for(const o of A.foes()){const q=v3(o.x-e.x,o.y+1.2-e.y,o.z-e.z),l=q.length();if(l>g.melee||q.divideScalar(l).dot(d)<.55||A.ray(e,q)<l)continue;const p=v3(o.x,o.y+1.3,o.z);A.burst(p,'#ffffff',8,4);A.hurt(o,g.dmg,A.force(g,q.x,q.z));return true}return false};

let L=[],smokes=[],waves=[],num=0,cd=0,G=null,smT=null;
const live=k=>L.filter(o=>o.own&&o.k==k);
const put=(k,p,v,own,by,id)=>{const m=model(k,true);m.scale.setScalar(k=='mine'?1.4:1.1);m.position.copy(p);G.add(m);const o={k,m,p,v,own,by,id,t:TOOLS[k].fuse||1e9,arm:1,on:false,r:rand(6,-6)};L.push(o);return o};
const use=()=>{const M=A.M(),me=A.me;if(!A.fight()||me.dead>0||cd>0)return;const c=live('c4');if(c.length){cd=.45;snd.click();for(const o of c)end(o);A.hud();return}
 const q=M.tool;if(!q||q.n<1)return;cd=.45;q.n--;const k=q.k,e=A.eye(),d=A.aim(),p=e.clone().addScaledVector(d,.6);if(inBox(p.x,p.y,p.z,.15))p.copy(e);const v=d.multiplyScalar(k=='mine'?6:k=='c4'?13:17);v.y+=k=='mine'?1:3.6;
 const o=put(k,p,v,true,A.my(),++num);snd.swish();A.send({t:'tl',id:o.id,k,p:arr(p),v:arr(v)});if(!q.n&&k!='c4')M.tool=null;A.hud()};
const arr=v=>[v.x,v.y,v.z].map(n=>Math.round(n*100)/100),rd=(a,l)=>Array.isArray(a)&&a.length==3&&a.every(Number.isFinite)?v3(...a.map(n=>A.clamp(n,-l,l))):null;
const recv=(d,by)=>{if(!A.fight()||!Number.isInteger(d.id)||typeof d.k!='string'||!Object.prototype.hasOwnProperty.call(TOOLS,d.k))return false;const p=rd(d.p,60);if(!p)return false;
 if(d.t=='tl'){const v=rd(d.v,25);if(!v||L.filter(o=>o.by===by&&!o.own).length>7||L.some(o=>!o.own&&o.by===by&&o.id===d.id))return false;p.y=Math.max(.13,p.y);put(d.k,p,v,false,by,d.id);return true}
 const o=L.find(o=>!o.own&&o.by===by&&o.id===d.id&&o.k==d.k);if(!o)return false;o.p.copy(p);bang(o);return true};
const end=o=>{A.send({t:'tb',id:o.id,k:o.k,p:arr(o.p)});bang(o)};
const drop=o=>{const i=L.indexOf(o);if(i>=0)L.splice(i,1);G.remove(o.m)};
const wave=(p,c,r)=>{const m=new THREE.Mesh(GEO.ball,new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));m.position.copy(p);G.add(m);waves.push({m,r,t:0})};
const bang=o=>{drop(o);const p=o.p.clone(),me=A.me,K=TOOLS[o.k],friend=!o.own&&A.friend(o.by);
 if(o.k=='smoke'){snd.fizz();const w=new THREE.SpriteMaterial({map:smT,color:'#8b94ae',transparent:true,depthWrite:false,fog:false,opacity:0}),l=[];for(let i=0,n=A.low()?13:22;i<n;i++){const s=new THREE.Sprite(w),a=i*2.4,q=Math.sqrt((i+.5)/n);s.at=[Math.cos(a)*q,rand(1,.1),Math.sin(a)*q,rand(3.6,2.7)];s.position.copy(p);G.add(s);l.push(s)}smokes.push({p:v3(p.x,Math.max(1.2,p.y+1),p.z),y:p.y,l,w,t:8,r:.5});return}
 if(o.k=='flash'){p.y+=.3;noise(.2,.25,5000);beep(2600,.5,'sine',0,2200,.02);wave(p,'#ffffff',5);A.burst(p,'#ffffff',16,9);
  for(const b of A.bots(o.by)){const e=v3(b.x,b.y+1.6,b.z);if(e.distanceTo(p)<15&&clear(p,e))b.stun=A.now()+2.6}
  if(!friend&&!(me.dead>0)){const e=A.eye(),q=p.clone().sub(e),d=q.length();if(d<24&&clear(p,e))A.blind(A.clamp((q.divideScalar(d).dot(A.aim())+.25)/.9,0,1)*A.clamp(1.25-d/24,0,1)*(o.own?.6:1))}return}
 snd.boom();A.blast(p);wave(p,'#ffb45c',K.splash);A.burst(p,'#ffd21f',10,8);A.burst(p,'#ff7a1e',8,7);
 if(o.own)for(const f of A.foes()){const x=f.x-p.x,z=f.z-p.z,d=Math.hypot(x,f.y+1-p.y,z);if(d<K.splash){const k=1-d/K.splash*.6;A.hurt(f,K.dmg*k,A.force(K,x,z,k))}if(!A.fight())return}
 if(!(me.dead>0)&&Math.hypot(me.x-p.x,me.y+1-p.y,me.z-p.z)<3){me.vy=9;if(o.own)A.self(5)}};
const fog=(a,b)=>smokes.length>0&&smokes.some(s=>{if(s.t<=.6||s.r<1)return false;const d=b.clone().sub(a),t=A.clamp(s.p.clone().sub(a).dot(d)/(d.lengthSq()||1),0,1);return a.clone().addScaledVector(d,t).distanceTo(s.p)<s.r*.75});
const clear=(a,b)=>{const d=b.clone().sub(a),l=d.length();return l<.05||A.ray(a,d.divideScalar(l))>=l-.05&&!fog(a,b)};
const step=(dt,fight)=>{cd-=dt;
 for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.t+=dt/.4;if(w.t>=1){G.remove(w.m);w.m.material.dispose();waves.splice(i,1);continue}w.m.scale.setScalar(w.r*1.7*(1-Math.pow(1-w.t,3))+.1);w.m.material.opacity=.42*(1-w.t)}
 for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t-=dt;if(s.t<=0){s.l.forEach(m=>G.remove(m));s.w.dispose();smokes.splice(i,1);continue}s.r=Math.min(3.8,s.r+dt*5);s.w.opacity=Math.min(.97,(8-s.t)*3,s.t*.9);s.w.rotation+=dt*.12;for(const m of s.l){const[x,y,z,k]=m.at;m.position.set(s.p.x+x*s.r*.8,s.y+y*Math.min(3,s.r),s.p.z+z*s.r*.8);m.scale.setScalar(k*Math.min(1,s.r/2.4))}}
 if(!fight)return;
 for(let i=burns.length-1;i>=0;i--){const b=burns[i],o=b.o;if((b.t-=dt)<=0||o.dead>0||o.hp<=0){burns.splice(i,1);continue}if(Math.random()<dt*16)A.burst(v3(o.x+rand(.4,-.4),o.y+rand(1.8,.5),o.z+rand(.4,-.4)),Math.random()<.5?'#ff7a1e':'#ffd23c',1,1.4);if((b.n-=dt)<=0){b.n=.5;A.hurt(o,4,null);if(!A.fight())return}}
 for(const o of[...L]){if(!L.includes(o))continue;o.t-=dt;
  if(!o.on){o.v.y-=20*dt;let left=dt;while(left>1e-5){const h=Math.min(left,.14/Math.max(1,o.v.length()));left-=h;const n=adv(o.p,o.v,h,.13);if(n){if(o.k=='c4'||o.k=='mine'&&n.y>.5){o.on=true;o.n=n;o.m.quaternion.setFromUnitVectors(v3(0,1,0),n);snd.click();break}o.v.reflect(n).multiplyScalar(.52);if(o.v.length()>1.5)beep(260,.05,'triangle',0,150,.04)}}
   if(!o.on){const q=o.r*dt*Math.min(1,o.v.length()/6);o.m.rotation.x+=q;o.m.rotation.z+=q*.7}}
  o.m.position.copy(o.p);if(o.on){o.m.position.addScaledVector(o.n,-.07);o.m.children[1].visible=(o.t*2)%1<.6}
  if(o.own){if(o.k=='mine'&&o.on&&(o.arm-=dt)<=0&&A.foes().some(b=>Math.hypot(b.x-o.p.x,b.z-o.p.z)<1.5&&Math.abs(b.y-o.p.y)<1.3))end(o);else if(o.t<=0)end(o);if(!A.fight())return}
  else if(o.t<-3)drop(o)}};
const wipe=()=>{for(const o of L)G.remove(o.m);for(const s of smokes){s.l.forEach(m=>G.remove(m));s.w.dispose()}for(const w of waves)G.remove(w.m);L=[];smokes=[];waves=[];burns.length=0;cd=0};
const give=(M,k)=>{M.tool=M.tool&&M.tool.k==k?{k,n:Math.min(5,M.tool.n+TOOLS[k].give)}:{k,n:TOOLS[k].give}};
const label=M=>{const c=G&&live('c4').length,q=M.tool;return c?{k:'c4',n:q?.k=='c4'?q.n:0,go:true}:q&&q.n>0?q:null};
const init=a=>{A=a;G=new THREE.Group();A.scene.add(G);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<26;i++){const x=64+rand(26,-26),y=64+rand(26,-26),r=rand(34,16),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}smT=new THREE.CanvasTexture(c);
 const h=new THREE.Group();h.visible=false;h.add(model('uzi',true),model('energy'),new THREE.Sprite(new THREE.SpriteMaterial({map:smT,transparent:true,depthWrite:false,fog:false})),new THREE.Mesh(GEO.ball,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false})));A.scene.add(h)};
return{GUNS,TOOLS,MODEL,snd,init,model,hold,shot,fly,bounce,hit,lift,slash,use,recv,fog,step,wipe,give,label}})();
