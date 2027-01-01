/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
{
const $=s=>document.querySelector(s);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const WIN=3, SEG=20, SEGS=3, LOCK=3, QTIME=20, MISS=10;
const GUNS={
 blaster:{n:'블래스터',t:'균형 잡힌 기본 무기',p:0,dmg:12,rate:.18,ammo:16,speed:75,spread:.006,auto:1,col:'#1479f0'},
 shotgun:{n:'샷건',t:'가까이에서 아주 강해요',p:80,dmg:7,pel:7,rate:.7,ammo:6,speed:60,spread:.06,col:'#f08a1c'},
 sniper:{n:'스나이퍼',t:'한 방이 강해요. 오른쪽 클릭으로 확대',p:150,dmg:55,rate:1.1,ammo:5,speed:140,spread:0,col:'#2f9e55'},
 bow:{n:'궁수 활',t:'빠르고 정확한 화살. 머리를 맞히면 더 세요',p:120,dmg:32,rate:.65,ammo:8,speed:80,spread:0,col:'#a0622d'},
 burst:{n:'점사소총',t:'한 번 쏘면 3발이 따다닥 나가요',p:140,dmg:11,rate:.42,ammo:18,speed:85,spread:.01,auto:1,burst:3,col:'#3f7d6e'},
 xbow:{n:'석궁',t:'활보다 느리지만 훨씬 묵직한 화살',p:180,dmg:46,rate:.95,ammo:6,speed:115,spread:0,col:'#7a4a2a'},
 rpg:{n:'RPG',t:'가장 센 한 방! 두 발뿐이라 잘 겨눠요',p:350,dmg:75,rate:1.6,ammo:2,speed:42,spread:0,splash:4.5,col:'#5f7a3a'},
 rocket:{n:'로켓포',t:'맞은 곳 주변까지 폭발해요',p:220,dmg:50,rate:1,ammo:4,speed:32,spread:0,splash:4,col:'#d63a2c'},
 minigun:{n:'미니건',t:'쉬지 않고 쏟아져요',p:300,dmg:6,rate:.07,ammo:50,speed:75,spread:.03,auto:1,col:'#8a4fd0'}};
const ITEMS={
 heal:{n:'구급상자',t:'체력 +40',col:'#e8372c',ic:'M40 16H60V40H84V60H60V84H40V60H16V40H40Z',now:()=>me.hp=Math.min(125,me.hp+40)},
 shield:{n:'보호막',t:'체력 +30, 150까지 넘게 채워요',col:'#1479f0',ic:'M50 10L86 24V52Q82 78 50 92Q18 78 14 52V24Z',now:()=>me.hp=Math.min(150,me.hp+30)},
 power:{n:'파워 탄',t:'공격력 1.5배',col:'#c75a00',ic:'M58 6L20 56H46L38 94L80 40H54Z'},
 mag:{n:'탄약 보급',t:'탄약이 가득 차요',now:()=>M.ammo=full(),col:'#6d3fc0',ic:'M16 34L28 16L40 34V86H16ZM60 34L72 16L84 34V86H60Z'},
 speed:{n:'스피드 신발',t:'이동 속도 1.35배',col:'#157a3a',ic:'M12 30H46L54 48L84 56Q92 60 90 78H12Z'},
 ice:{n:'얼음 폭탄',t:'라이벌이 느려져요',col:'#0b7fa3',ic:'M44 8H56V38L82 23L88 33L62 48V52L88 67L82 77L56 62V92H44V62L18 77L12 67L38 52V48L12 33L18 23L44 38Z'}};
const AR=typeof ARMS!='undefined'?ARMS:null;if(AR)Object.assign(GUNS,AR.GUNS);
const FIND=['shotgun','sniper','bow','burst','xbow','rpg','rocket','minigun',...AR?Object.keys(AR.GUNS):[]];
const HAIR={brown:['갈색','#5b3418'],black:['검정','#22252e'],yellow:['노랑','#e8c23a'],red:['빨강','#d8342a'],pink:['분홍','#f06aa8'],purple:['보라','#8a4fd0'],blue:['파랑','#1479f0'],mint:['민트','#2fc4a5'],white:['하양','#f2f4f8']};
const SHIRT={blue:['파랑','#1479f0'],green:['초록','#23a455'],orange:['주황','#f28a1a'],purple:['보라','#8a4fd0'],black:['검정','#2b303b'],white:['하양','#f2f4f8'],
 mred:['마법사 · 빨강 목도리','#c8322b',120,1],mgreen:['마법사 · 초록 목도리','#1f8a4c',120,1],mblue:['마법사 · 파랑 목도리','#2a62c9',120,1],myel:['마법사 · 노랑 목도리','#e0a81c',120,1]};
const DIFF=[{n:'쉬움',dmg:6,every:1.15,lead:.45,err:.06,sp:3.6,shot:22,coin:20,rp:20},{n:'보통',dmg:8,every:.85,lead:.8,err:.045,sp:5,shot:28,coin:35,rp:35},{n:'어려움',dmg:10,every:.6,lead:1,err:.035,sp:6.3,shot:36,coin:55,rp:55}];
const RANK=[[0,'브론즈'],[100,'실버'],[250,'골드'],[450,'플래티넘'],[700,'다이아'],[1000,'챔피언']];
const RV=[['계산왕 번개','#f0402f','#3a2417',0,'#5ab6f7','#79c267','#f4a340','#e8e4d8'],['배수 헌터','#7b3fc4','#e8c23a',1,'#ffb37a','#d98b56','#a4472f','#f2d29b'],['규칙 닌자','#22252e','#22252e',2,'#b79cf0','#8f7bd6','#4e3aa0','#f3a8cf'],['조각 마스터','#e0559a','#7a3b1e',1,'#7ee0dc','#4fb3a8','#f2f2ee','#ee6f8e'],['합체 보이','#f28a1a','#1d1d1d',0,'#ffe08a','#e2b04a','#3f6fd8','#fff4d2'],['넓이 건축가','#ffce1f','#ffce1f',3,'#8ec9ff','#9aa3b2','#ffb01f','#5d6675'],['어림 스나이퍼','#3f7a4a','#c96a2b',2,'#a9dcff','#bfd6e6','#6fb4e0','#ffffff'],['곱셈 버서커','#c22a4b','#f4f4f4',0,'#ff9f8f','#b8546a','#5c1f3d','#ffd0b8'],['거울 쌍둥이','#1ba7a0','#2a2a6a',1,'#b8f0c0','#5fae5a','#2f7a46','#f5f0a0'],['소수점 해커','#15181f','#36e07c',2,'#59d0d8','#2c8c98','#0f4d5e','#ffa94d'],['큐브 골렘','#8b6b4a','#6b6f78',3,'#f6d6a0','#c99c62','#7d5233','#69b56a'],['확률 도박사','#f2f4f8','#b8232f',3,'#ff9ea0','#7a4aa8','#3c2169','#f2dc4b'],['은하 챔피언','#111318','#ffd21f',3,'#4a2a78','#3b3f58','#f0402f','#ffd21f']];

const KEY='math-rival-5';
const S={tour:{},coin:0,rp:0,star:{},stat:{},wrong:[],gun:'blaster',guns:['blaster'],shirt:'blue',shirts:['blue'],hair:'brown',hairs:['brown'],unit:0,diff:0,map:'river',mute:false,seen2:false,seen:[],nick:null,fire:'btn',tn:2,vib:true,sens:1,lv:'auto',lo:[],seen3:false,pm:0,np:1,pack:PACKS[0].id,pk:{}};
const load=d=>{if(d)for(const k in S)if(k in d)S[k]=d[k]};
try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const PK4=typeof PARKMAP!='undefined'?PARKMAP:null;
if(!['block','river','expo',...PK4?['park']:[]].includes(S.map))S.map='river';if(!(S.np>=1&&S.np<=5))S.np=1;if(![0,1,2].includes(S.lv))S.lv='auto';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const PK=['star','stat','wrong','unit'];
const pack=()=>PACKS.find(p=>p.id==S.pack)||PACKS[0];
const usePack=id=>{const n=PACKS.find(p=>p.id==id)||PACKS[0];if(n.id!=S.pack){S.pk[S.pack]=Object.fromEntries(PK.map(k=>[k,S[k]]));Object.assign(S,{star:{},stat:{},wrong:[],unit:0},S.pk[n.id]);delete S.pk[n.id];S.pack=n.id}U=n.units;if(S.unit!=12&&!U[S.unit])S.unit=0};
const rank=()=>RANK.filter(r=>S.rp>=r[0]).pop()[1];

let ac;const beep=(f,t=.1,type='square',at=0,to=f,v=.05)=>{if(S.mute)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch(e){}};
const snd={bow:()=>{beep(240,.09,'triangle',0,90,.09);beep(1500,.1,'sine',.02,500,.025)},shot:()=>beep(700,.1,'sawtooth',0,180,.04),boom:()=>beep(120,.4,'sawtooth',0,30,.09),foe:()=>beep(330,.12,'triangle',0,140,.05),hit:()=>beep(1150,.06),head:()=>{beep(1300,.06);beep(1800,.1,'square',.05)},hurt:()=>beep(160,.18,'sawtooth',0,70,.07),jump:()=>beep(300,.12,'sine',0,520),ok:()=>{beep(660);beep(990,.15,'square',.1)},no:()=>beep(220,.3,'sawtooth',0,110),tick:()=>beep(520,.08),win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.18,'square',i*.12)),lose:()=>[392,330,262].forEach((f,i)=>beep(f,.22,'triangle',i*.17))};

const GX=typeof GFX!='undefined'&&GFX.ok?GFX:null,FXOK=typeof Post!='undefined'&&Post.ok;let R3;try{R3=new THREE.WebGLRenderer({canvas:$('#c'),antialias:!FXOK})}catch(e){$('#sheet').textContent='이 컴퓨터의 브라우저에서 3D 화면을 열 수 없어요. 크롬이나 엣지 최신 버전으로 열어 주세요.';throw e}
R3.setPixelRatio(Math.min(devicePixelRatio,1.5));R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
const PX=FXOK?Post.make(R3,matchMedia('(pointer:coarse)').matches):null;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.05,300);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=GX?GX.fog('#fff',150):new THREE.Fog('#fff',45,150);
scene.add(new THREE.HemisphereLight('#ffffff','#8a90a8',.72));
const sun=new THREE.DirectionalLight('#fff4dc',.62);sun.position.set(-18,34,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,far:110});sun.shadow.bias=-.0006;scene.add(sun);
const CUBE=new THREE.BoxGeometry(1,1,1),mats={},lit3=m=>FXOK?Post.mark(m):m;
const PB=typeof PBR!='undefined'&&PBR.ok?PBR:null,std=(p,k,b)=>{if(PB)return PB.std(p,k,b);const{roughness,...q}=p;return new THREE.MeshLambertMaterial(q)};let KC='';PB?.init(R3,scene,sun,scene.children.find(o=>o.isHemisphereLight));
const bagMat=k=>{const n=k=='rock'||k=='box'?k:'';return mats['bag'+n]=mats['bag'+n]||std({flatShading:n=='rock'},'plain',n=='box')};
const mat=c=>mats[KC+c]=mats[KC+c]||std({color:c},c=='#ffd9a8'?'skin':KC||(PB?PB.guess(c):''));
const glow=c=>mats['g'+c]=mats['g'+c]||lit3(new THREE.MeshBasicMaterial({color:c}));
const cube=(p,c,w,h,d,x,y,z,sh=true)=>{const m=new THREE.Mesh(PB&&typeof c=='string'?PB.round(w,h,d):CUBE,typeof c=='string'?mat(c):c);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p.add(m);return m};
const shade=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
const light=(c,k)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),k).getHexString();
const floorTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#ececec';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle='#d4d4d4';g.beginPath();g.arc(17+i*32,18+j*32,8,0,7);g.fill();g.fillStyle='#fafafa';g.beginPath();g.arc(16+i*32,16+j*32,8,0,7);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,10);t.anisotropy=8;return t})();

const ahead=(()=>{const gl=R3.getContext();if(!PB||!gl.getExtension('KHR_parallel_shader_compile'))return null;
 const T=new THREE.DataTexture(new Uint8Array(4),1,1),B=p=>new THREE.MeshBasicMaterial(p),D=THREE.DoubleSide,I='inst',V='vcol',N='';
 const LIST=[['expo river',()=>std({},'plain',true),I,1],['expo river',()=>std({}),I,1],['river',()=>std({flatShading:true}),I,1],['river',()=>std({vertexColors:true,side:D,flatShading:true}),V,0],['river',()=>std({map:T}),N,1],['river',()=>std({map:T,transparent:true}),N,0],
  ['expo',()=>std({map:T,emissiveMap:T,side:D}),N,1],['expo',()=>std({flatShading:true}),N,0],['expo',()=>std({transparent:true}),N,1]];
 if(GX)LIST.push(['river',()=>std({map:T,emissiveMap:T}),N,1],['block',()=>glow('#fff'),I,0],...GX.ahead());
 if(PK4)LIST.push(['park',()=>std({vertexColors:true}),V,1],['river park',()=>std({map:T,emissiveMap:T}),N,1],['expo river park',()=>std({},'plain',true),I,1],['expo river park',()=>std({}),I,1],['park',()=>lit3(B({fog:false})),I,0],['park',()=>lit3(B({fog:false})),N,0],['park',()=>lit3(B({vertexColors:true})),V,1],['park',()=>B({fog:false,map:T}),N,0]);
 const ts=new THREE.Scene(),geo=new THREE.BufferGeometry(),gv=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(3,3));gv.setAttribute('color',new THREE.Float32BufferAttribute(3,3));
 let one=null;ts.traverseVisible=f=>scene.traverseVisible(f);ts.traverse=f=>f(one);
 const comp=(v,fake)=>{const m=v[1]();one=v[2]==I?new THREE.InstancedMesh(geo,m,1):new THREE.Mesh(v[2]==V?gv:geo,m);if(v[2]==I)one.setColorAt(0,new THREE.Color());one.receiveShadow=!!v[3];ts.fog=scene.fog;ts.environment=scene.environment;Object.assign(gl,fake);try{R3.compile(ts,cam)}finally{for(const k in fake)delete gl[k]}return m};
 const no=()=>{},P=R3.info.programs,keep=[];
 const issue=v=>{let p=null,n=P.length;const m=comp(v,{getProgramInfoLog:()=>'',getShaderInfoLog:()=>'',getProgramParameter:(q,k)=>k==35714?true:0});
  if(P.length==n){keep.push(m);return v.st=2}v.key=P[n].cacheKey;v.p=P[n].program;gl.deleteProgram=no;m.dispose();delete gl.deleteProgram;v.st=1};
 const adopt=v=>{const p=v.p;v.p=null;v.st=2;if(P.some(q=>q.cacheKey==v.key)){gl.deleteProgram(p);return keep.push(comp(v,{}))}
  if(!gl.getProgramParameter(p,35714))return gl.deleteProgram(p);
  keep.push(comp(v,{createProgram:()=>p,createShader:()=>null,shaderSource:no,compileShader:no,attachShader:no,bindAttribLocation:no,linkProgram:no,deleteShader:no,getShaderInfoLog:()=>''}))};
 const safe=(f,v)=>{try{f(v)}catch(e){v.st=2;console.warn(e)}},wide=matchMedia('(pointer:coarse)').matches?1:3;
 const run=()=>{if(LIST.every(v=>v.st==2))return;if(mode=='menu'&&!document.hidden&&!gl.isContextLost()){const v=LIST.find(v=>v.st==1&&gl.getProgramParameter(v.p,0x91B1));if(v)safe(adopt,v);else{const w=LIST.filter(v=>v.st==1).length<wide&&LIST.find(v=>!v.st);if(w)safe(issue,w)}}setTimeout(run,60)};
 R3.domElement.addEventListener('webglcontextlost',()=>LIST.forEach(v=>{v.st=2;v.p=null}));
 return{start:()=>setTimeout(run,600),now:k=>{const L=LIST.filter(v=>v[0].includes(k));L.forEach(v=>v.st||safe(issue,v));L.forEach(v=>v.st==1&&safe(adopt,v))},LIST}})();

let HALF=20,SPAWN=16,BASE=0,water=null,loot=[],lootG=new THREE.Group();let world=new THREE.Group(),boxes=[],pads=[];scene.add(world);
const buildArena=u=>{mapBuild(u);GX?.map(S.map,world,S.map=='river'?town.lamps:S.map=='expo'?expo.lamps:S.map=='park'?park.lamps:null)};
const mapBuild=u=>{ahead?.now(S.map);lightSet(0);
 scene.remove(world);world=new THREE.Group();scene.add(world);boxes=[];pads=[];pools=[];loot=[];water=null;scene.remove(lootG);lootG=new THREE.Group();scene.add(lootG);
 if(S.map=='river')return buildRiver();if(S.map=='expo')return buildExpo();if(S.map=='park')return buildPark();
 zone=-1;cam.far=300;sun.position.set(-18,34,14);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:.5,far:110});sun.shadow.camera.updateProjectionMatrix();
 HALF=20;SPAWN=16;BASE=0;scene.fog.near=45;scene.fog.far=150;
 const[, , , ,sky,gr,c1,c2]=RV[u];scene.background=new THREE.Color(sky);scene.fog.color.set(sky);if(PB)world.add(PB.sky('day',260,sun.position));
 let seed=u*977+31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,HALF*2),std(PB?{color:gr}:{color:gr,map:floorTex},PB&&PB.guess(gr)=='leaf'?'grass':'paver'));f.rotation.x=-Math.PI/2;f.receiveShadow=true;world.add(f);
 cube(world,shade(gr,.7),HALF*2+3,3,HALF*2+3,0,-1.52,0,false);
 for(const s of[-1,1]){KC=GX?'brick':'';cube(world,c1,HALF*2+3,2.4,1.5,0,1.2,s*(HALF+.75));cube(world,c1,1.5,2.4,HALF*2,s*(HALF+.75),1.2,0);KC='';cube(world,light(c1,.4),HALF*2+3,.3,1.6,0,2.5,s*(HALF+.75));cube(world,light(c1,.4),1.6,.3,HALF*2,s*(HALF+.75),2.5,0)}
 const add=(x,z,w,h,d,c)=>{boxes.push({x,z,w,h,d});KC=GX?h>2?'brick':'wood':'';cube(world,c,w,h-.18,d,x,(h-.18)/2,z);KC='';cube(world,light(c,.45),w,.18,d,x,h-.09,z)};
 const hit=(x,z,w,d)=>boxes.some(b=>Math.abs(b.x-x)<(b.w+w)/2+1.3&&Math.abs(b.z-z)<(b.d+d)/2+1.3)||(Math.abs(x)<6+w/2&&Math.abs(z)>10.5-d/2);
 const hs=[1.1,2.2,1.2,3.4,1.1,2.4,1.2,1.1];
 if(u%2)add(0,0,3+rnd()*3,u%3?1.2:2.2,2,c2);
 for(let i=0,n=0;i<300&&n<8;i++){const w=1.6+rnd()*3.6,d=1.6+rnd()*3.6,x=-HALF+2+rnd()*(HALF*2-4),z=-HALF+2+rnd()*(HALF-2);
  if(Math.abs(x)+w/2>HALF-1.2||Math.abs(z)+d/2>HALF-1.2||hit(x,z,w,d)||(Math.abs(2*x)<w+1.3&&Math.abs(2*z)<d+1.3))continue;
  const c=n%2?c2:c1;add(x,z,w,hs[n],d,c);add(-x,-z,w,hs[n],d,c);n++}
 for(let i=0;i<100&&!pads.length;i++){const x=-14+rnd()*28,z=-9+rnd()*7;if(!hit(x,z,1.6,1.6))for(const s of[1,-1]){pads.push({x:x*s,z:z*s});cube(world,'#15181f',2,.12,2,x*s,.06,z*s);cube(world,glow('#ffd21f'),1.5,.14,1.5,x*s,.08,z*s,false)}}
 for(const type of['ammo','ammo','heal','gun'])for(let i=0;i<400;i++){const x=-17+rnd()*34,z=-17+rnd()*16;if(hit(x,z,.6,.6)||[...pads,...loot].some(p=>Math.hypot(p.x-x,p.z-z)<4))continue;addLoot(type,x,z,0);addLoot(type,-x,-z,0);break}
 for(let i=0;i<26;i++){const a=i/26*6.283,r=42+rnd()*32,h=5+rnd()*22;KC=GX?'brick':'';cube(world,shade(i%3?c1:c2,.8+rnd()*.2),5+rnd()*8,h,5+rnd()*8,Math.cos(a)*r,h/2-6,Math.sin(a)*r,false);KC=''}
 for(let i=0;i<9;i++){const x=-80+rnd()*160,z=-100+rnd()*150,y=26+rnd()*14;if(PB)continue;cube(world,glow('#ffffff'),14,3,8,x,y,z,false);cube(world,glow('#ffffff'),8,3,6,x+3,y+2.4,z,false)}
 makeNav()};

const KP=.19,TILT=.64926,CA=Math.cos(TILT),SA=Math.sin(TILT),RY=-TILT;
const AB=(a,b)=>[(a-580)*KP,(b-1290)*KP],PL=(X,Y)=>AB(X*CA-Y*SA,X*SA+Y*CA);
const ZONES=[['101동',-78,747],['102동',77,903],['103동',292,1105],['104동',470,1238],['105동 정문 앞',600,1508],['106동',765,1333],['107동',873,1631],['108동',1087,1495],['석가산 놀이터',187,1000],['중앙 놀이터',858,1497]].map(([n,a,b])=>[n,...AB(a,b)]);
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
const tile=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const texMat=(k,w,h,draw)=>mats[k]=mats[k]||std({map:canvasTex(w,h,draw)},'paint');
const wall=k=>{const key='wall'+k;if(mats[key])return mats[key];
 const t=tile(canvasTex(384,1024,(g,w,h)=>{const dark='DQG'.includes(k);g.fillStyle={W:'#e9ebee',D:'#4b4a50',P:'#eceef0',Q:'#54535a',B:'#eef0f2',G:'#38373b'}[k];g.fillRect(0,0,w,h);
  for(let f=0;f<8;f++){const y=f*128;
   if(k=='P'||k=='Q'){g.fillStyle=dark?'#48474d':'#d9dce0';g.fillRect(0,y+126,w,2);for(const x of[96,192,288])g.fillRect(x,y,2,128);g.fillStyle=dark?'#1f242b':'#4d5863';g.fillRect(176,y+44,34,40);g.fillStyle=dark?'#3f5262':'#8199ab';g.fillRect(179,y+47,13,34);continue}
   if(k=='G'){for(let i=0;i<24;i++){g.fillStyle=i%3?'rgba(255,255,255,.035)':'rgba(0,0,0,.12)';g.fillRect((i%6)*64+(i>11?32:0),y+Math.floor(i/6)*32,62,30)}}
   else{g.fillStyle=dark?'#434248':k=='B'?'#e3e6ea':'#c6cad0';g.fillRect(0,y+34,w,66);g.fillStyle=dark?'#3b3a40':'#b4b9c0';g.fillRect(0,y+125,w,3)}
   for(let i=0;i<3;i++){const x=i*128+(k=='B'?8:18),W=k=='B'?112:92,H=k=='B'?98:64,Y=y+(k=='B'?18:36),n=(f*5+i*7+(dark?3:0))%17;
    g.fillStyle=k=='B'?'#27424f':'#23272e';g.fillRect(x,Y,W,H);
    const a=g.createLinearGradient(0,Y,0,Y+H);if(n==0){a.addColorStop(0,'#ffe6b0');a.addColorStop(1,'#d8a85c')}else{a.addColorStop(0,k=='B'?'#5f98b4':'#7f9db5');a.addColorStop(.5,k=='B'?'#2f6480':'#43596d');a.addColorStop(1,'#2a3947')}
    g.fillStyle=a;g.fillRect(x+4,Y+4,W*.6-6,H-8);g.fillRect(x+W*.6+2,Y+4,W*.4-6,H-8);
    g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(x+14,Y+4);g.lineTo(x+32,Y+4);g.lineTo(x+14,Y+H-4);g.lineTo(x+4,Y+H-4);g.lineTo(x+4,Y+30);g.fill();
    if(k!='B'){g.strokeStyle=dark?'#85848c':'#5d646d';g.lineWidth=2;g.strokeRect(x+3,Y+H*.62,W*.6-4,H*.32);for(let q=x+10;q<x+W*.6-4;q+=9)g.fillStyle=g.strokeStyle,g.fillRect(q,Y+H*.62,1.5,H*.32)}}}}));
 const m=mats[key]=std({map:t},'wall');
 if(GX&&!'PQG'.includes(k))GX.windows(m,384,1024,Array.from({length:24},(_,i)=>{const x=i%3*128,y=(i/3|0)*128;return k=='B'?[x+12,y+22,104,90]:[x+22,y+40,84,56]}));return m};
const slabA=(a,b,n,lo)=>[['W',0,30,-38,0,n-1-lo,'z','c'],['D',30,70,-28,-4,n-2-lo,'z','p'],['W',70,100,-28,-2,n-1,'z','f'],['D',100,118,-28,-4,n-2,'z',''],['W',118,168,-48,0,n,'z','c'],['Q',140,160,-60,-46,n-2,'x','p'],['D',138,164,-86,-58,n-2,'x',''],['W',138,165,-113,-86,n-1,'x','f']].map(([k,p,q,r,s,...o])=>[k,a+p,a+q,b+r,b+s,...o]);
const APT={
 101:[['W',-68,-28,664,703,21,'x','c'],['D',-61,-33,703,745,20,'x','p'],['B',-62,-30,745,783,21,'x','f'],['W',-73,-26,783,831,23,'x','c'],['Q',-86,-72,804,824,21,'z','p'],['D',-112,-84,801,827,20,'z',''],['W',-138,-112,799,828,21,'z','c']],
 102:slabA(-7,953,30,0),103:slabA(208,1155,33,5),104:slabA(397,1282,33,5),
 105:[['W',640,667,1452,1480,28,'x','c'],['D',642,665,1480,1507,27,'x',''],['Q',646,663,1505,1517,27,'x','p'],['W',628,673,1515,1561,29,'z','c'],['D',607,628,1531,1558,27,'z','p'],['B',585,607,1529,1560,28,'z','c']],
 106:[['W',787,820,1292,1315,25,'x','c'],['D',789,818,1315,1337,24,'x','p'],['W',776,820,1337,1379,26,'z','c'],['Q',764,778,1349,1367,24,'z','p'],['D',738,766,1347,1373,24,'z',''],['W',709,738,1346,1375,25,'z','c']],
 107:slabA(789,1681,22,0),108:slabA(1003,1545,20,0)};
const ground=(k,lv=0)=>{const key='ground'+k+lv;if(mats[key])return mats[key];
 const[a,b,c]={grass:['#5c7f3e','#4f7134','#6c8f4a'],forest:['#4a6a3c','#3a5930','#5b7b47'],paver:['#a29e96','#928e85','#b0aca4'],walk:['#b3a893','#a49984','#bfb5a2'],road:['#55585e','#4d5056','#5f6268'],brick:['#9c5644','#8c4a3a','#a86452'],blue:['#3f8fc0','#377fac','#58a5d2'],orange:['#e08a3a','#cb7a30','#eea45c'],court:['#3d8a57','#377d4e','#479862'],city:['#a3a29b','#989790','#aeada6'],sand:['#d9c193','#ccb384','#e4cfa5']}[k];
 const t=tile(canvasTex(256,256,(g)=>{g.fillStyle=a;g.fillRect(0,0,256,256);let s=k.length*99+7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){g.fillStyle=i%2?b:c;const n=k=='grass'?1.5:2;g.globalAlpha=.55;g.fillRect(r()*256,r()*256,n,k=='grass'?3+r()*5:n)}g.globalAlpha=1;
  if(k=='paver'||k=='walk'||k=='brick'){const H=16;for(let y=0;y<256/H;y++)for(let x=0;x<256/H/2;x++){g.globalAlpha=.09;g.fillStyle=r()<.5?'#000':'#fff';g.fillRect(x*H*2+(y%2)*H,y*H,H*2,H);g.globalAlpha=.5;g.fillStyle=b;g.fillRect(x*H*2+(y%2)*H,y*H,1.5,H);g.fillRect(0,y*H,256,1.5)}g.globalAlpha=1}}));
 t.repeat.set(.25,.25);return mats[key]=std({map:t,polygonOffset:lv>0,polygonOffsetFactor:-lv,polygonOffsetUnits:-lv*4},{grass:'grass',forest:'grass',paver:'paver',walk:'paver',road:'asphalt',brick:'brick'}[k]||'sand')};
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!=p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
let town=null,fall=null;
const buildTown=()=>{
 const G=new THREE.Group(),B0=[],pools=[],bag={},plate=[],lamps=[];let seed=2024;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const GEO={box:CUBE,cyl:new THREE.CylinderGeometry(.5,.5,1,12),cone:new THREE.ConeGeometry(.5,1,9),leaf:new THREE.IcosahedronGeometry(.5,1),rock:new THREE.DodecahedronGeometry(.5,0),ball:new THREE.SphereGeometry(.5,18,12),ring:new THREE.TorusGeometry(.46,.05,10,40)};
 const o3=new THREE.Object3D(),col=new THREE.Color();o3.rotation.order='YXZ';
 let fr=null;const at=([x,z],ry,f)=>{const o=fr;fr={x,z,ry,c:Math.cos(ry),s:Math.sin(ry)};f();fr=o},tf=(x,z)=>fr?[fr.x+x*fr.c+z*fr.s,fr.z-x*fr.s+z*fr.c]:[x,z];
 const own=m=>{if(fr){const p=m.position;[p.x,p.z]=tf(p.x,p.z);m.rotation.order='YXZ';m.rotation.y+=fr.ry}G.add(m);return m};
 const I=(k,x,y,z,w,h,d,c,{ry=0,rx=0,rz=0,sh=true,lit=false}={})=>{[x,z]=tf(x,z);if(fr)ry+=fr.ry;const n=[k,sh,lit,Math.round(x/50),Math.round(z/50)].join();const q=[x,y,z,w,h,d,ry,rx,rz,c];(bag[n]=bag[n]||{k,sh,lit,l:[]}).l.push(q);return q};
 const D=(x,y,z,w,h,d,c,o)=>I('box',x,y,z,w,h,d,c,o);
 const hit=(x,z,w,h,d,y0=0)=>{[x,z]=tf(x,z);if(!fr||Math.abs(Math.sin(fr.ry*2))<.01){if(fr&&Math.abs(fr.s)>.7)[w,d]=[d,w];B0.push({x,z,w,h,d,y0});return}
  if(Math.max(w,d)<1.2){B0.push({x,z,w,h,d,y0});return}
  const q=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*fr.c+b*fr.s,z-a*fr.s+b*fr.c]),lo=Math.min(...q.map(p=>p[1])),hi=Math.max(...q.map(p=>p[1])),n=Math.max(1,Math.round((hi-lo)/.5)),s=(hi-lo)/n;
  for(let i=0;i<n;i++){const v=lo+(i+.5)*s,X=[];q.forEach((p,j)=>{const r=q[(j+1)%4];if(p[1]>v!=r[1]>v)X.push(p[0]+(r[0]-p[0])*(v-p[1])/(r[1]-p[1]))});if(X.length>1){const a=Math.min(...X),b=Math.max(...X);B0.push({x:(a+b)/2,z:v,w:b-a,h,d:s,y0})}}};
 const B=(x,z,w,h,d,c,y0=0,o)=>{hit(x,z,w,h,d);D(x,(h+y0)/2,z,w,h-y0,d,c,o)};
 const sign=(t,w,h,x,y,z,bg,fg,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),texMat('sign'+t+bg+fg,512,Math.round(512*h/w),(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.min(H*.74,W/t.length*1.1)+'px "Malgun Gothic",sans-serif';g.fillText(t,W/2,H*.54)}));if(!bg){m.material.transparent=true}m.position.set(x,y,z);m.rotation.y=ry;own(m)};
 const put=(g,k,lv)=>{const p=g.attributes.position;if(fr)for(let i=0;i<p.count;i++){const[a,b]=tf(p.getX(i),p.getZ(i));p.setX(i,a);p.setZ(i,b)}const u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i));g.computeBoundingSphere();const m=new THREE.Mesh(g,typeof k=='string'?ground(k,lv):k);m.position.y=lv*.012;m.receiveShadow=true;G.add(m);return m};
 const flat=(x,z,w,d,k,lv)=>put(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,0,z),k,lv);
 const poly=(pts,k,lv)=>put(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)))).rotateX(-Math.PI/2),k,lv);
 const keepOff=(x,z,r)=>plate.push([...tf(x,z),r]);
 const disc=(x,z,r,k,lv)=>{keepOff(x,z,r+.8);return put(new THREE.CircleGeometry(r,40).rotateX(-Math.PI/2).translate(x,0,z),k,lv)};
 const path=(pts,w,k,lv,keep=true)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>v3(p[0],0,p[1])),false,'centripetal'),n=Math.max(12,Math.round(c.getLength()/2)),pos=[],ix=[];
  for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n),q=Math.hypot(t.x,t.z)||1,nx=-t.z/q*w/2,nz=t.x/q*w/2;pos.push(p.x-nx,0,p.z-nz,p.x+nx,0,p.z+nz);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);if(keep)plate.push([p.x,p.z,w/2+.5])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);put(g,k,lv);return c};
 const pp=(...a)=>a.map(p=>PL(...p));
 const dash=(c,off,len,gap,w,color,from=0,to=1)=>{const L=c.getLength();for(let s=from*L;s<L*to;s+=len+gap){const p=c.getPointAt(s/L),t=c.getTangentAt(s/L);D(p.x-t.z*off,.09,p.z+t.x*off,w,.02,len,color,{ry:Math.atan2(t.x,t.z),sh:false})}};
 const beside=(c,off,w,k,lv)=>path([...Array(41)].map((_,i)=>{const p=c.getPointAt(i/40),t=c.getTangentAt(i/40);return[p.x-t.z*off,p.z+t.x*off]}),w,k,lv);
 const zebra=(X,Y,ry,w,d)=>at(PL(X,Y),ry,()=>{for(let i=0;i<w/1.1;i++)D(-w/2+.4+i*1.1,.1,0,.6,.02,d,'#f2f2ee',{sh:false})});

 const SITE=pp([245,512],[258,497],[700,494],[960,500],[1070,508],[1140,498],[1395,495],[1700,425],[1838,402],[1968,632],[1700,870],[1552,1028],[1340,955],[1180,890],[1065,862],[900,838],[700,832],[330,830],[312,815]);
 flat(0,0,1000,1000,'city',0);poly(SITE,'grass',1);
 poly(pp([1968,632],[1700,870],[1552,1028],[1600,1062],[1760,905],[2010,690],[2150,545],[2290,352],[1900,378],[1838,402]),'grass',1);
 const main=path(pp([-400,455],[130,445],[480,440],[760,436],[1000,437],[1250,440],[1450,424],[1600,392],[1750,362],[1900,347],[2400,330]),14,'road',3);beside(main,-8.4,2.8,'brick',2);beside(main,8.4,2.8,'brick',2);
 for(const o of[-.15,.15])dash(main,o,5.8,0,.12,'#e8b93a');for(const o of[-3.5,3.5])dash(main,o,3,4,.14,'#f2f2ee');
 const side=path(pp([-400,858],[130,855],[300,853],[600,855],[850,862],[1000,876],[1150,905],[1300,948],[1500,1030],[1590,1078]),7.6,'road',3);dash(side,0,3,3,.14,'#e8b93a');beside(side,-4.8,2,'walk',2);beside(side,4.8,2,'walk',2);
 const cross=path(pp([900,1900],[1080,1680],[1230,1500],[1420,1290],[1615,1078],[1800,900],[1990,730],[2140,560],[2300,330]),19,'road',4);for(const o of[-.18,.18])dash(cross,o,5.8,0,.14,'#e8b93a');for(const o of[-3.2,-6.3,3.2,6.3])dash(cross,o,3,4,.14,'#f2f2ee');beside(cross,-10.8,2.4,'brick',3);beside(cross,10.8,2.4,'brick',3);
 const west=path(pp([205,480],[222,560],[246,680],[285,850]),6.2,'road',4);dash(west,0,3,2.4,.14,'#e8b93a');
 const n1=path(pp([757,430],[757,330],[752,150],[745,-200]),14,'road',4);for(const o of[-.15,.15])dash(n1,o,5.8,0,.12,'#e8b93a',.05);const n2=path(pp([1545,400],[1515,300],[1490,200],[1440,-100]),13,'road',4);dash(n2,0,5.8,0,.2,'#e8b93a',.05);
 zebra(757,497,RY,13,2.4);zebra(757,352,RY,12,2.4);zebra(697,440,RY+Math.PI/2,12,2.4);zebra(828,440,RY+Math.PI/2,12,2.4);zebra(1236,892,RY-.3,11,2.4);zebra(1308,949,RY-.35+Math.PI/2,7,2.2);zebra(880,860,RY+Math.PI/2,7,2.2);zebra(262,853,RY+Math.PI/2,7,2);zebra(1475,420,RY+1.8,12,2.4);zebra(1578,398,RY+1.8,12,2.4);zebra(1587,1064,RY+Math.PI/4+Math.PI/2,7,2.2);zebra(1650,1050,RY+Math.PI/4,18,2.6);
 const RIV=pp([-400,1000],[130,1005],[500,1006],[800,1018],[1050,1050],[1250,1115],[1400,1215],[1560,1370],[1800,1620]);
 path(RIV,54,'grass',2);const rc=path(RIV,14,"city",3),rcMesh=G.children[G.children.length-1];beside(rc,-13.5,1.7,'brick',4);beside(rc,13.5,1.7,'brick',4);
 for(const[a,b]of[[[600,860],[620,945]],[[1190,925],[1160,1010]],[[250,870],[265,935]]])path(pp(a,b),1.4,'brick',4);
 const rv=canvasTex(256,256,g=>{g.fillStyle='#3f86bd';g.fillRect(0,0,256,256);for(let i=0;i<120;i++){g.fillStyle=i%3?'rgba(170,215,235,.3)':'rgba(25,85,135,.4)';g.fillRect((i*83)%256,(i*47)%256,26+i%5*9,2)}});tile(rv);rv.repeat.set(.06,.12);mats.river=GX?GX.water({color:'#3d7f93',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12}):std({map:rv,roughness:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12},'paint');water=rv;town={water:rv};rcMesh.material=mats.river;
 {const p=rc.getPointAt(.52),t=rc.getTangentAt(.52);at([p.x,p.z],Math.atan2(t.x,t.z),()=>{D(0,.18,0,14.5,.3,1.2,'#b9bdc2');D(0,.14,1.6,14.5,.1,2.4,'#dcebf0',{sh:false});for(let i=0;i<9;i++)D(-6.4+i*1.6,.4,-.2,.6,.4,.6,'#9a9ea4')})}
 {const L=rc.getLength();for(let i=0;i<150;i++){const u=.12+rnd()*.7,p=rc.getPointAt(u),t=rc.getTangentAt(u),o=(i%2?1:-1)*(7+rnd()*.8);I('rock',p.x-t.z*o,.1,p.z+t.x*o,.9+rnd(),.6,.9+rnd(),i%3?'#8f9089':'#a9a89e',{ry:i})}}

 const drive=path(pp([757,500],[757,545],[775,572],[850,574],[940,560],[1030,554],[1150,555],[1220,570],[1275,607],[1303,665],[1306,714],[1288,774],[1262,850],[1246,905]),7.6,'road',4);dash(drive,0,2.2,1.6,.14,'#e8b93a',.08,.93);
 path(pp([757,545],[735,568],[690,556],[640,538],[600,527]),5.6,'road',4);
 const east=path(pp([1303,708],[1382,714],[1432,724],[1479,780],[1547,858],[1572,895],[1575,922],[1558,952]),5.6,'road',4);dash(east,0,2.2,1.6,.14,'#e8b93a',.12,.78);
 zebra(1345,712,RY,8,4);
 for(const l of[[[640,540],[611,559],[556,601],[520,629],[494,667],[492,722],[514,770],[572,802],[611,791],[676,751],[718,715],[738,681],[733,640],[722,596],[728,570]],
  [[718,715],[749,715],[770,757],[804,797],[847,816],[915,814],[983,768],[1021,725],[1029,685],[1011,647],[981,612],[976,575]],[[1021,725],[1031,773],[1064,821],[1097,832],[1128,821],[1203,768],[1282,706]],
  [[418,520],[454,553],[492,612],[494,667]],[[497,712],[431,776]],[[1310,700],[1345,712]],
  [[1445,722],[1470,690],[1549,601],[1598,560],[1644,558],[1680,611],[1713,653],[1756,690],[1802,756],[1786,792],[1720,838],[1651,891],[1604,877],[1553,828],[1520,812]],
  [[1479,768],[1510,750],[1582,742],[1644,696],[1713,653]],[[1713,653],[1760,640],[1819,604],[1880,555]]])path(pp(...l),4.2,'paver',3);
 for(const l of[[[300,540],[285,590],[330,626],[372,640]],[[330,690],[300,740],[325,805],[420,817],[520,806],[640,822],[760,818],[860,832],[1000,840],[1150,870],[1215,890]],[[1290,905],[1350,935],[1440,975],[1530,1000]],[[1660,440],[1800,418],[1850,450],[1890,520],[1915,600],[1925,660],[1880,720],[1800,790]]])path(pp(...l),1.8,'walk',3);

 const F=1.9,LOW=4.4;
 const apt=no=>{const buf={},quad=(k,p,u,v0,v1,n)=>{const b=buf[k]=buf[k]||{p:[],u:[],n:[],i:[]},s=b.p.length/3;b.p.push(...p.flat());b.u.push(0,v0,u,v0,u,v1,0,v1);for(let i=0;i<4;i++)b.n.push(...n);b.i.push(s,s+1,s+2,s,s+2,s+3)};
  const tower=(kx,kz,x0,x1,y0,y1,z0,z1)=>{const v0=(y0-LOW)/F/8,v1=(y1-LOW)/F/8,U=l=>Math.max(1,Math.round(l/2.5))/3;
   quad(kz,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],U(x1-x0),v0,v1,[0,0,1]);quad(kz,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],U(x1-x0),v0,v1,[0,0,-1]);
   quad(kx,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],U(z1-z0),v0,v1,[1,0,0]);quad(kx,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],U(z1-z0),v0,v1,[-1,0,0])};
  for(const[k,a0,a1,b0,b1,fl,ax,o]of APT[no]){const[x0,z0]=AB(a0,b0),[x1,z1]=AB(a1,b1),x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,H=LOW+fl*F,pil=o=='p',S1=LOW+F*3,white=k=='W'||k=='B',end=white?'P':'Q',y0=pil?LOW-.15:0;
   ax=='z'?tower(end,k,x0,x1,S1,H,z0,z1):tower(k,end,x0,x1,S1,H,z0,z1);tower('G','G',x0-.06,x1+.06,pil?LOW:0,S1,z0-.06,z1+.06);
   hit(x,z,w+.12,H,d+.12,y0);keepOff(x,z,Math.max(w,d)/2+1);
   if(pil){D(x,LOW-.08,z,w+.1,.16,d+.1,'#5a5a60');for(const a of[-1,1])for(const b of[-1,1])if(w>3&&d>3)B(x+a*(w/2-.5),z+b*(d/2-.45),.8,LOW,.8,'#77777e');for(const a of[-.25,.25]){D(x+a*w,LOW-.2,z,.3,.08,d*.6,'#fff4d2',{lit:true,sh:false});lamps.push([...tf(x+a*w,z),0,LOW-.3,9])}}
   D(x,S1,z,w+.3,.28,d+.3,white?'#f3f4f5':'#5d5d64');D(x,H+.3,z,w+.2,.6,d+.2,white?'#f3f4f5':'#57565d');
   if(white){/* 모서리 흰 기둥과 가운데 띠: 위아래로 나뉜 흰 테두리 */
    const mid=S1+(H-S1)*.56;for(const a of[-1,1])for(const b of[-1,1])D(x+a*(w/2-.02),(S1+H)/2,z+b*(d/2-.02),.42,H-S1,.42,'#f6f7f8');
    if(o=='f'||k=='B')for(const[y,h,c]of[[mid-.75,.3,'#f6f7f8'],[mid,1.2,'#4b4a50'],[mid+.75,.3,'#f6f7f8']])D(x,y,z,w+(c[1]=='f'?.42:.1),h,d+(c[1]=='f'?.42:.1),c)}
   if(o=='c'){for(const a of[-1,1])for(const b of[-1,1])D(x+a*(w/2-.25),H+1.7,z+b*(d/2-.25),.42,2.6,.42,'#f6f7f8');for(const b of[-1,1])D(x,H+3.05,z+b*(d/2-.2),w+.5,.34,.75,'#f6f7f8');for(const a of[-1,1])D(x+a*(w/2-.2),H+3.05,z,.75,.34,d+.5,'#f6f7f8');
    for(let i=1;i<w/.9;i++)D(x-w/2+i*.9,H+3,z,.14,.2,d,'#e3e6e9',{sh:false});D(x,H+1.1,z,w*.55,1.7,d*.55,'#8b8a90')}
   else D(x,H+1.3,z,w*.6,1.6,d*.6,'#6b6a71')}
  for(const k in buf){const b=buf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setIndex(b.i);const m=new THREE.Mesh(g,wall(k));m.castShadow=m.receiveShadow=true;G.add(m)}
  const L=APT[no],e=no==101?L[3]:no==105?L[3]:no==106?L[2]:L[4],[x0,z0]=AB(e[1],e[3]),[x1,z1]=AB(e[2],e[4]),H=LOW+e[5]*F,t=String(no);
  for(const[y,s]of[[LOW+F*5,1],[H-3,1.5]]){sign(t,3.4*s,1.7*s,x1+.24,y,(z0+z1)/2,'','#2f3138',Math.PI/2);const q=L[0],[u0,v0]=AB(q[1],q[3]),[,v1]=AB(q[2],q[4]);if(no>101&&no!=105&&no!=106)sign(t,3.4*s,1.7*s,u0-.24,Math.min(y,LOW+q[5]*F-3),(v0+v1)/2,'','#2f3138',-Math.PI/2)}
  if(no==101||no==106||no==105){const q=L[no==101?6:no==105?5:5],[u0,v0]=AB(q[1],q[3]),[,v1]=AB(q[2],q[4]);sign(t,3.4,1.7,u0-.24,LOW+F*5,(v0+v1)/2,'','#2f3138',-Math.PI/2)}};
 for(const n in APT)apt(n);
 const door=(no,a,b,ry)=>at(AB(a,b),ry,()=>{D(0,3.05,1,3.4,.2,2.2,'#d9dce0');D(0,1.45,.06,2.8,2.7,.14,'#23262c');for(const e of[-.62,.62])D(e,1.4,.15,1.15,2.4,.08,'#a9cde0',{sh:false});for(const e of[-1.5,1.5])B(e,1.8,.2,3,.2,'#8d9198');sign(no+'동',2,.6,0,3.5,2.02,'#23262c','#ffffff');keepOff(0,2,2.4)});
 for(const[no,a,b]of[[102,-7,953],[103,208,1155],[104,397,1282],[107,789,1681],[108,1003,1545]]){door(no,a+109,b-28,Math.PI);door(no,a+138,b-72,-Math.PI/2)}
 door(101,-60,764,-Math.PI/2);door(101,-98,801,Math.PI);door(105,642,1493,-Math.PI/2);door(105,596,1529,Math.PI);door(106,789,1303,-Math.PI/2);door(106,752,1347,Math.PI);
 const PINK=['#f3c3d3','#f7d6e0','#eeb0c6'],WHITE=['#f4efe9','#fbf7f2','#e6ded6'],GREEN=['#4c7d3a','#5a8c43','#41702f'],LIME=['#7a9f45','#89ad52','#6b913b'],RED2=['#b5562f','#c56f35','#a2462b'];
 const blobs=[],LF=(x,y,z,w,h,d,c,o)=>{const[u,v]=tf(x,z);blobs.push([u,y,v,w,h,d,c,0,I('leaf',x,y,z,w,h,d,c,o)])};
 const tree=(x,z,s=1,p=GREEN,col=true)=>{const h=2.5*s;if(col)hit(x,z,.6,h+.8,.6);I('cyl',x,h/2,z,.34*s,h,.34*s,'#6b5140');I('cyl',x+.35*s,h*.95,z,.16*s,1.5*s,.16*s,'#6b5140',{rz:-.6});
  for(let i=0;i<6;i++){const a=i*1.9+x,r=i?1.0*s:0,q=(i?2.1:2.7)*s*(.85+rnd()*.3);LF(x+Math.cos(a)*r,h+(i?.55+(i%3)*.5:1.7)*s,z+Math.sin(a)*r,q,q*.82,q,p[i%3],{ry:rnd()*6})}};
 const pine=(x,z,s=1,col=true)=>{if(col)hit(x,z,.6,3*s,.6);I('cyl',x,1.6*s,z,.36*s,3.2*s,.36*s,'#7a5138',{rz:.06});for(let i=0;i<5;i++){const a=i*2.4+z;LF(x+Math.cos(a)*.9*s,(3+i*.55)*s,z+Math.sin(a)*.9*s,(2.7-i*.3)*s,.8*s,(2.5-i*.3)*s,i%2?'#33592f':'#3d6838',{ry:a})}};
 const bush=(x,z,s=1,c='#4d7a35')=>LF(x,.32*s,z,1.5*s,.95*s,1.4*s,c,{ry:x});
 const hedge=(x,z,w,d)=>{B(x,z,w,1.05,d,'#47722f',.1);{const[u,v]=tf(x,z),t=fr&&Math.abs(fr.s)>.7;blobs.push([u,.6,v,t?d:w,.85,t?w:d,'#527f37',!fr||Math.abs(Math.sin(fr.ry*2))<.01])}D(x,.08,z,w+.24,.16,d+.24,'#a9a49a');D(x,1.07,z,w-.12,.1,d-.12,'#5b8a3d',{sh:false});for(let i=0;i<Math.max(w,d)*1.6;i++)LF(x+(rnd()-.5)*(w-.4),1.02,z+(rnd()-.5)*(d-.4),.7,.36,.7,i%2?'#527f37':'#63923f',{ry:i,sh:false})};
 const flowers=(x,z,w,d,cs)=>{B(x,z,w,.72,d,'#7d776c');D(x,.72,z,w-.3,.08,d-.3,'#5d7f3a',{sh:false});for(let i=0;i<w*d*5;i++)I('leaf',x+(rnd()-.5)*(w-.5),.86+rnd()*.12,z+(rnd()-.5)*(d-.5),.24,.24,.24,cs[i%cs.length],{sh:false})};
 const bench=(x,z,r=0)=>{const w=r?.62:2.2,d=r?2.2:.62;hit(x,z,w,.62,d);for(let i=0;i<4;i++)D(x+(r?-.24+i*.16:0),.58,z+(r?0:-.24+i*.16),r?.12:2.2,.07,r?2.2:.12,'#a9784a');for(const e of[-.8,.8])D(x+(r?0:e),.28,z+(r?e:0),r?.5:.1,.55,r?.1:.5,'#3a3e46')};
 const lamp=(x,z)=>{lamps.push(tf(x,z));hit(x,z,.3,4.4,.3);I('cyl',x,2.2,z,.14,4.4,.14,'#3a3e46');I('cyl',x,.15,z,.42,.3,.42,'#3a3e46');I('cyl',x,4.5,z,.7,.16,.7,'#3a3e46');I('cyl',x,4.38,z,.5,.1,.5,'#fff4d2',{lit:true,sh:false})};
 const art=(x,z,k)=>{const S1='#d5dbe1',S2='#aab3bd',BZ='#8a5f38',BZ2='#a8794a',b=.5,q=(g,a,y,c,w,H,d,cl,o)=>I(g,x+a,b+y,z+c,w,H,d,cl,o);
  disc(x,z,2.5,'walk',5);hit(x,z,2.9,.5,2.9);D(x,.12,z,3.3,.24,3.3,'#8f8c86');D(x,.35,z,2.9,.3,2.9,'#cfccc4');D(x,.36,z+1.47,.9,.18,.04,'#3a3e46',{sh:false});for(const a of[-1.25,1.25])for(const c of[-1.25,1.25])I('ball',x+a,.54,z+c,.18,.12,.18,'#fff2c4',{lit:true,sh:false});
  if(k==0){hit(x,z,2.3,3.4,.7);q('ring',0,1.35,0,2.7,2.7,2.7,S1);q('ring',.25,2.15,0,1.9,1.9,1.9,'#e0a93a',{ry:1.1});q('ring',-.2,2.9,0,1.2,1.2,1.2,'#3c8fc4',{ry:-.7});q('cyl',0,.1,0,.9,.2,.9,S2)}
  if(k==1){hit(x,z,1.5,3.7,1.5);let y=0;[1.5,1.15,.85,.6,.4].forEach((r,i)=>{q('ball',i%2?.08:-.06,y+r/2,0,r,r,r,i%2?S2:S1);y+=r*.86})}
  if(k==2){hit(x,z,2.3,2.7,.9);for(const[a,H,c]of[[-.75,2.5,BZ],[.72,2.25,BZ2],[0,1.35,'#c08f58']]){q('cone',a,H*.36,0,H*.34,H*.72,H*.26,c);q('ball',a,H*.82,0,H*.23,H*.25,H*.23,c)}for(const[a,w,r]of[[-.4,.75,-.55],[.4,.7,.5]])q('box',a,1.05,.05,w,.12,.12,BZ,{rz:r})}
  if(k==3){hit(x,z,2.2,1.9,1.1);q('box',0,.42,-.15,2.1,.14,.7,BZ2);for(const e of[-.85,.85])q('box',e,.2,-.15,.14,.4,.6,BZ);q('box',-.35,.82,-.2,.5,.68,.32,BZ);q('ball',-.35,1.42,-.18,.46,.48,.46,BZ);for(const e of[-.13,.13]){q('box',-.35+e,.56,.12,.19,.2,.62,BZ);q('box',-.35+e,.25,.4,.18,.5,.2,BZ)}for(const e of[-1,1]){q('box',-.35+e*.26,.88,.1,.13,.13,.5,BZ,{rx:.5});q('box',-.35+e*.17,.86,.36,.34,.04,.4,'#f1ead8',{rz:e*.28})}[['#3c78b4',.16],['#c4402f',.3],['#3f8f5a',.44]].forEach(([c,y],i)=>q('box',.55,.42+y,-.15,.62-i*.07,.13,.46,c,{ry:i*.25}))}
  if(k==4){hit(x,z,.9,3.4,.9);q('cyl',0,1.1,0,.24,2.2,.24,'#4f9a4a');for(const e of[-1,1]){q('ball',e*.72,2.55,0,1.65,.34,.95,e>0?'#8cc152':'#6aa83f',{rz:e*.62});q('ball',e*.4,1.15,0,.8,.18,.5,'#7ab648',{rz:e*.5})}q('ball',0,3.05,0,.5,.62,.5,'#f0c94a');q('cyl',0,.1,0,1.5,.2,1.5,'#6b4a33')}
  if(k==5){hit(x,z,2.1,2.1,.8);const deer=(a,c,s,cl)=>{q('ball',a,1.12*s,c,1.35*s,.66*s,.58*s,cl);for(const u of[-.42,.42])for(const w of[-.16,.16])q('box',a+u*s,.45*s,c+w*s,.11*s,.9*s,.11*s,cl);q('box',a+.62*s,1.55*s,c,.2*s,.85*s,.2*s,cl,{rz:-.35});q('ball',a+.86*s,1.98*s,c,.5*s,.3*s,.28*s,cl);q('ball',a-.68*s,1.25*s,c,.18*s,.22*s,.16*s,'#f4efe6');if(s>.8)for(const w of[-.14,.14]){q('box',a+.72*s,2.4*s,c+w,.06,.7,.06,S2,{rz:.2});q('box',a+.86*s,2.45*s,c+w,.05,.4,.05,S2,{rz:-.7})}};deer(-.15,-.35,1,'#dfe3e7');deer(.1,.6,.6,'#f0ede6')}
  if(k==6){hit(x,z,2.4,2.9,.6);const R='#d8344a',n=30,P=t=>[Math.sin(t)**3*1.3,1.72+(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16*1.3];for(let i=0;i<n;i++){const[a,y]=P(i/n*6.2832),[c,v]=P((i+1)/n*6.2832);q('box',(a+c)/2,(y+v)/2,0,Math.hypot(c-a,v-y)+.12,.26,.42,R,{rz:Math.atan2(v-y,c-a)})}}
  if(k==7){hit(x,z,1.7,2.9,1.4);[[1.9,.62,'#8f8d88'],[1.5,.56,'#b5b1a8'],[1.65,.5,'#77767a'],[1.1,.46,'#c9c4b9'],[.8,.4,'#98948c'],[.5,.34,'#dedad0']].reduce((y,[w,H,c],i)=>{q('ball',(i%2?.12:-.08),y+H/2,(i%3-1)*.06,w,H,w*.8,c,{ry:i});return y+H*.9},0)}};
 const car=(x,z,c,r=0,col=true)=>{const a=r?Math.PI/2:0,P=(u,w)=>r?[x+w,z-u]:[x+u,z+w];if(col){hit(x,z,r?1.9:4.3,1.05,r?4.3:1.9);const[p,q]=P(-.15,0);hit(p,q,r?1.6:2.3,1.6,r?2.3:1.6)}const E=(u,y,w,l,h,d,cc,o={})=>{const[p,q]=P(u,w);D(p,y,q,l,h,d,cc,{ry:a,...o})};
  E(0,.62,0,4.3,.5,1.84,c);E(0,.9,0,4.1,.16,1.74,c);E(-.15,1.24,0,2.3,.56,1.58,'#1d232b');E(-.15,1.55,0,1.75,.1,1.5,c);E(1.05,1.12,0,.75,.1,1.5,'#1d232b',{rz:0});E(0,.38,0,4.1,.16,1.7,'#23262c');E(2.14,.7,0,.06,.16,1.5,'#fff7dc',{lit:true,sh:false});E(-2.14,.72,0,.06,.16,1.5,'#c4291b',{sh:false});
  for(const u of[-1.35,1.35])for(const w of[-.86,.86]){const[p,q]=P(u,w);I('cyl',p,.34,q,.68,.24,.68,'#17191d',{ry:a,rx:Math.PI/2});I('cyl',p,.34,q,.36,.27,.36,'#b9bec5',{ry:a,rx:Math.PI/2,sh:false})}};
 const pergola=(x,z,w,d)=>{for(const a of[-1,1])for(const b of[-1,1])B(x+a*(w/2-.25),z+b*(d/2-.25),.3,3,.3,'#5b4331');for(const b of[-1,1])D(x,3.05,z+b*(d/2-.25),w+.6,.22,.24,'#6b5040');for(let i=0;i<=w/.55;i++)D(x-w/2+i*.55,3.24,z,.12,.18,d+.7,'#8a6a4f');flat(x,z,w+.8,d+.8,'walk',5);bench(x,z)};
 const gym=(x,z,k)=>{const c='#e9a92b',b='#3b6fa8';if(k%3==0){for(const e of[-.7,.7])B(x+e,z,.18,2.3,.18,b);D(x,2.25,z,1.6,.1,.1,c);D(x,1.7,z,1.6,.08,.08,c);hit(x,z,1.4,.3,.4)}else if(k%3==1){B(x,z,.24,1.6,.24,b);I('cyl',x,1.55,z,1.1,.08,1.1,c,{rx:1.2});I('cyl',x,.2,z,1.3,.12,1.3,'#59606a')}else{hit(x,z,2,1.1,.7);D(x,.95,z,2,.1,.1,c);D(x,.4,z,2,.12,.6,b);for(const e of[-.9,.9])D(x+e,.55,z,.12,1.1,.12,c)}};
 const shed=(x,z,w,d,h,c,roof='#4a4d55')=>{B(x,z,w,h,d,c);D(x,h+.14,z,w+.8,.28,d+.8,roof);for(const k of[-1,1]){for(let i=0;i<w/1.7-1;i++){D(x-w/2+1.3+i*1.7,h*.55,z+k*(d/2+.02),1.2,h*.4,.08,'#33424e');D(x-w/2+1.1+i*1.7,h*.55,z+k*(d/2+.05),.5,h*.36,.06,'#8fb1c6',{sh:false})}}};
 const rock=(x,y,z,s,i)=>I('rock',x,y,z,s*1.25,s,s*1.1,['#8b8a84','#9b9992','#76756f','#a8a59c'][i%4],{ry:i*1.3,rx:i*.7});
 const play=(x,z,p,q,r)=>{disc(x,z,9,'blue',5);disc(x-1.5,z+1,5.6,'orange',6);disc(x+5,z-4,2.6,'sand',7);
  const T=(X,Z,h,c)=>{hit(X,Z,2.2,h,2.2);D(X,h-.08,Z,2.3,.16,2.3,'#7c828c');D(X,h/2-.1,Z,1.7,h-.3,1.7,light(q,.25));for(const a of[-1,1])for(const b of[-1,1])I('cyl',X+a,(h+2.1)/2,Z+b,.16,h+2.1,.16,'#e4e6e9');I('cone',X,h+2.75,Z,3.6,1.5,3.6,c,{ry:Math.PI/4})};
  T(x-3.6,z,1.26,p);T(x+.4,z,1.26,q);D(x-1.6,1.2,z,1.9,.12,1.2,'#a9784a');hit(x-1.6,z,2,1.26,1.2);for(const b of[-.6,.6])D(x-1.6,1.95,z+b,1.9,.08,.08,r);
  for(let i=0;i<3;i++)B(x-3.6,z+2.45-i*.45+.0,1.5,.32+i*.31,.46,i%2?r:p);
  for(let i=0;i<5;i++)hit(x+1.75+i*.5,z,.5,1.1-i*.22,1.1);D(x+2.75,.68,z,2.8,.1,.95,'#f1c232',{rz:-.42});for(const b of[-.52,.52])D(x+2.75,.8,z+b,2.8,.32,.09,p,{rz:-.42});
  const sx=x-1,sz=z+6.2;for(const e of[-2.3,0,2.3]){I('cyl',sx+e,1.45,sz-.5,.13,3,.13,q,{rx:.34});I('cyl',sx+e,1.45,sz+.5,.13,3,.13,q,{rx:-.34});hit(sx+e,sz,.25,2.8,1.5)}I('cyl',sx,2.86,sz,.13,4.8,.13,p,{rz:Math.PI/2});for(const e of[-1.15,1.15]){D(sx+e,.62,sz,.75,.08,.36,'#23262c');for(const a of[-.32,.32])D(sx+e+a,1.75,sz,.03,2.2,.03,'#8d9198')}
  hit(x-1,z-5.6,3.6,.62,.5);D(x-1,.55,z-5.6,3.8,.12,.4,r,{rz:.12});I('cone',x-1,.28,z-5.6,.8,.56,.8,'#59606a');for(const a of[0,1.7]){const X=x+4.3+a,Z=z-4.2;I('cyl',X,.25,Z,.24,.5,.24,'#3a3e46');I('leaf',X,.68,Z,1,.5,.42,a?p:q);I('leaf',X+.42,1.02,Z,.42,.44,.34,a?p:q);hit(X,Z,.8,.9,.4)}
  for(const[a,b,k]of[[-8.6,-5,1],[-8.6,5,1],[8.4,5,1]])bench(x+a,z+b,k)};
 const gate=(X,Y,ry,tc)=>at(PL(X,Y),ry,()=>{const c='#2b2b2f',e='#c9ccd1';
  B(-9.1,0,2.6,5.6,4.6,c);B(8.2,0,4.4,5.6,4.6,c);hit(0,0,12,6.4,4.6,4.7);D(0,5.3,0,21,1.2,4.6,c);D(0,4.68,0,12,.06,4.2,'#6a6a70',{sh:false});
  for(const z of[-2.36,2.36]){D(0,5.98,z,21.3,.18,.16,e);for(const x of[-10.5,10.5])D(x,3,z,.18,6,.16,e);D(8.2,2.1,z,2.6,1.3,.08,'#7fa3b8',{sh:false});D(8.2,1.35,z,2.9,.1,.16,e,{sh:false});D(-9.1,2.6,z,1.1,1.8,.06,'#55555b',{sh:false})}
  D(-7.75,2.7,0,.06,5,.3,'#ffe9b4',{lit:true,sh:false});D(5.95,2.7,0,.06,5,.3,'#ffe9b4',{lit:true,sh:false});for(let i=0;i<4;i++){D(-5+i*3,4.62,0,1.6,.05,.3,'#fff4d2',{lit:true,sh:false});if(i%2)lamps.push([...tf(-6.5+i*3,0),0,4.5,12])}
  for(const s of[1,-1])sign('은 하 리',7,1.5,0,6.8,s*.05,'',tc,s>0?0:Math.PI);D(0,6.1,0,7.4,.1,.3,e,{sh:false});
  for(const x of[-1])B(x,0,1.2,.22,6,'#b9bdc2');for(const[a,b]of[[-4.2,5.6],[2.6,5.8]]){D(a,1.05,1.2,b,.12,.1,'#f2f2ee');for(let i=0;i<5;i++)D(a-2.2+i*1.1,1.05,1.2,.45,.13,.11,'#d63a2c')}B(-1,1.2,.5,1.2,.5,'#e9b12f');keepOff(0,0,13);keepOff(0,8,8);keepOff(0,-8,8)});
 gate(741.6,521.4,RY,'#33343a');gate(1281.3,878.3,RY-.297,'#f2f3f5');
 at(PL(884.4,526),RY,()=>{shed(0,0,29,4.6,5.2,'#3a393e','#e6e8eb');for(let i=0;i<7;i++){D(-12+i*4,4.1,2.4,3.4,.8,.16,['#c4402f','#e6e8eb','#3c78b4','#e9b12f','#3f8f5a','#e6e8eb','#d9843a'][i],{sh:false});D(-12+i*4,4.1,-2.4,3.4,.8,.16,['#3f8f5a','#e9b12f','#e6e8eb','#c4402f','#3c78b4','#d9843a','#e6e8eb'][i],{sh:false})}keepOff(-9,0,6);keepOff(0,0,6);keepOff(9,0,6)});
 at(PL(1079.6,595),RY,()=>{for(const x of[-4.4,0,4.4])B(x,-.8,.2,2.7,.2,'#3a3e46');D(0,2.8,0,9.6,.18,2.4,'#3a3e46');hit(0,-.9,9,2.4,.14);D(0,1.4,-.9,9,1.9,.06,'#a9cde0',{sh:false});bench(-2.4,-.2);bench(2.4,-.2);sign('키즈 스테이션',3,.5,0,2.45,1.22,'#e9b12f','#23262c');keepOff(0,0,5)});
 at(PL(712,788),RY,()=>{shed(0,0,12.6,8.6,3.3,'#c9c1b2','#6b6a71');sign('경로당',2.6,.7,0,3.9,-4.72,'#3a3e46','#ffffff',Math.PI);sign('경로당',2.6,.7,0,3.9,4.72,'#3a3e46','#ffffff');keepOff(0,0,9)});
 at(AB(925,1364),0,()=>{shed(-1.8,0,15,10.2,5.4,'#e9dcc2','#d9843a');shed(8,1.6,4.4,6,3.4,'#dfe3e7','#59606a');sign('어린이집',3.6,.9,-3,4.6,5.18,'#3f8f5a','#ffffff');sign('어린이집',3.6,.9,-9.4,4.6,0,'#3f8f5a','#ffffff',-Math.PI/2);keepOff(-5,0,8);keepOff(4,0,8)});
 at(PL(1634,489),0,()=>{disc(0,0,3.6,'orange',4);disc(0,0,2,'blue',5);I('cone',0,1,0,1.6,2,1.6,'#e9b12f');for(let i=0;i<4;i++)I('leaf',Math.cos(i*1.6)*2.6,.35,Math.sin(i*1.6)*2.6,.7,.7,.7,['#d9533f','#3c78b4','#3f8f5a','#e9b12f'][i])});
 at(PL(307,647),RY-1.33,()=>{shed(0,0,3.2,7,3.2,'#3a393e','#d9dce0');flat(0,0,9,12,'paver',2);keepOff(0,0,7)});
 poly(pp([276,664],[330,640],[372,628],[408,665],[385,680],[284,697]),'paver',2);
 const ramp=(pts)=>{const c=new THREE.CatmullRomCurve3(pp(...pts).map(p=>v3(p[0],0,p[1]))),L=c.getLength(),n=Math.round(L/1.3);path(pp(...pts),5.2,'road',5);for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);at([p.x,p.z],Math.atan2(t.x,t.z),()=>{for(const s of[-1,1]){B(s*2.8,0,.24,1,1.5,'#77777e');D(s*2.7,1.9,0,.12,1.9,.12,'#2b2b2f')}for(const[x,y,r]of[[-1.9,3.02,.35],[0,3.3,0],[1.9,3.02,-.35]])D(x,y,0,2,.08,1.45,i%2?'#4d5660':'#59636e',{rz:r});D(0,3.36,0,5.6,.1,.1,'#1f2024');if(i==n)B(0,.4,5.4,3,.3,'#23262c')})}
  const p=c.getPointAt(0),t=c.getTangentAt(0);at([p.x,p.z],Math.atan2(t.x,t.z),()=>sign('지하주차장',3.6,.62,0,3.75,-.9,'#e9b12f','#23262c',Math.PI))};
 ramp([[616,536],[580,524],[545,512],[515,528]]);ramp([[1572,896],[1574,922],[1560,950],[1528,975]]);
 at(PL(1336,630),RY,()=>{flat(0,0,8.6,15,'walk',4);for(const s of[-1,1]){hit(s*4.4,s*1.6,.16,1.2,11.6);D(s*4.4,.62,s*1.6,.08,1.15,11.6,'#a9cde0',{sh:false});D(s*4.4,1.22,s*1.6,.14,.08,11.6,'#59606a')}for(let i=0;i<4;i++)B(0,-7+i*.5,5.4,1-i*.25,.5,i%2?'#b9b5ab':'#c9c5ba');bench(0,1.5);bench(0,4.4);keepOff(0,-4,5.6);keepOff(0,4,5.6)});
 at(AB(226,969),RY,()=>{const x=0,z=0;
  disc(x,z+1.5,7.2,'paver',5);hit(x,z-2.4,9,2.6,3.6);hit(x-.6,z-2.8,5.4,4.4,2.6);hit(x-3.6,z-.2,2,1.4,1.6);hit(x+3.6,z-.2,2,1.2,1.6);
  let i=0;for(const[y,w,s]of[[.7,9,2],[1.8,7.6,1.9],[2.9,5.4,1.7],[3.9,3.6,1.4]])for(let a=-w/2;a<=w/2;a+=1.05)for(const b of[-3.3,-1.7+(y>2?-.5:0)])rock(x-(y>2?.6:0)+a,y,z+b+(rnd()-.5)*.4,s*(.85+rnd()*.35),i++);
  for(const e of[-3.6,3.6])for(let k=0;k<3;k++)rock(x+e+(k-1)*.7,.5,z-.2+(k%2)*.3,1.3,i++);
  for(let k=0;k<26;k++){const a=k/26*6.283;rock(x+Math.cos(a)*5.3,.12,z+3+Math.sin(a)*3.1,.62+rnd()*.3,k)}
  const pw=canvasTex(128,128,g=>{g.fillStyle='#4f93a8';g.fillRect(0,0,128,128);for(let k=0;k<40;k++){g.fillStyle='rgba(220,245,250,.35)';g.fillRect((k*37)%128,(k*53)%128,18,1.5)}});mats.pond=GX?GX.water({color:'#457f8a',polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36}):std({map:pw,roughness:.35,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36},'paint');const pm=new THREE.Mesh(new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),mats.pond);pm.scale.set(5.2,1,3);pm.position.set(x,.1,z+3);pm.receiveShadow=true;own(pm);{const[u,v]=tf(x,z+3);pools.push({x:u,z:v,w:6.6,d:5.4})};
  fall=tile(canvasTex(64,128,g=>{g.fillStyle='#cfeaf2';g.fillRect(0,0,64,128);for(let k=0;k<46;k++){g.fillStyle=k%2?'#ffffff':'#8fc4d6';g.fillRect((k*23)%64,(k*41)%128,2,26)}}));
  for(const[X,y,Z,w,h]of[[x-.6,3.1,z-1.28,1.9,2.6],[x-.2,1,z-.1,2.8,1.9]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std({map:fall,transparent:true,opacity:.88},'paint'));m.position.set(X,y,Z);m.rotation.x=-.12;own(m)}
  D(x-.4,1.95,z-.75,2.8,.08,1.3,'#bfe3ee',{sh:false});for(let k=0;k<9;k++)I('leaf',x-1.6+k*.4,.18,z+.35,.6,.22,.4,'#ffffff',{sh:false});
  if(GX)GX.spray(G,[[-1.3,.2],[-.6,.35],[.1,.25],[.8,.35],[1.4,.2]].map(([a,h],i)=>{const[u,v]=tf(x+a-.2,z+.55);return[u,.2,v,h,.35,i*1.3,.9,1.5+i%2*.7]}).concat([[-1.1,0],[0,0],[.6,0]].map(([a],i)=>{const[u,v]=tf(x+a-.5,z-.7);return[u,2,v,.15,.25,i*2,.8,.8]})));
  pine(x+3.2,z-4.8,1.1);pine(x-4.9,z-4.6,1);pine(x+6.4,z-1.6,.8);for(const[a,b]of[[-2.6,2.5],[2.2,2.3],[.6,4.2]])I('leaf',x+a,b,z-2,1.2,.6,1,'#4d7a35');flowers(x-6.5,z+7.4,3,1.1,['#d9548a','#f3c3d3','#ffffff'])});
 at(AB(191,1034),0,()=>play(0,0,'#d9533f','#3c78b4','#e9b12f'));
 path(pp([1651,571],[1625,566],[1588,585],[1569,598],[1562,621],[1549,644],[1516,667],[1486,693],[1480,710],[1493,724],[1562,741],[1582,733],[1615,706],[1624,680],[1634,660],[1664,637],[1671,617],[1651,571]),2.2,'sand',4);
 at(AB(888,1476),0,()=>play(0,0,'#2f9a73','#e2763a','#7b56ad'));
 at(AB(834,1462),0,()=>{sign('중앙 놀이터',2.6,.6,0,1.75,.12,'#33613a','#ffffff');B(0,0,2.8,2.1,.16,'#6b5040',1.35);for(const e of[-1.2,1.2])D(e,.75,0,.16,1.5,.14,'#6b5040')});
 at(AB(160,1066),0,()=>{sign('석가산 놀이터',2.6,.5,0,1.75,.12,'#33613a','#ffffff');B(0,0,2.8,2.1,.16,'#6b5040',1.35);for(const e of[-1.2,1.2])D(e,.75,0,.16,1.5,.14,'#6b5040')});
 at(PL(1842,673.4),0,()=>{flat(0,0,15,13,'court',5);keepOff(-3.6,0,7);keepOff(3.6,0,7);for(const c of[-3.7,3.7]){for(const[a,b,w,d]of[[0,-5.4,6,.1],[0,5.4,6,.1],[-3,0,.1,10.9],[3,0,.1,10.9],[0,-1.7,6,.1],[0,1.7,6,.1],[0,0,.1,10.9]])D(c+a,.1,b,w,.02,d,'#ffffff',{sh:false});for(const e of[-3.2,3.2])B(c+e,0,.14,1.7,.14,'#59606a');hit(c,0,6.2,1.5,.12);for(let i=0;i<5;i++)D(c,.85+i*.16,0,6.3,.03,.04,'#ffffff',{sh:false})}});
 for(const[X,Y]of[[396.8,778.5],[1084.6,638],[1209.8,798.8],[1234.6,521.8],[1265,521.8],[1725,456],[1802,653.6],[1876.5,648.7],[1553,664]])at(PL(X,Y),0,()=>{pergola(0,0,3.6,3.6);keepOff(0,0,2.8)});
 const bikes=(x,z)=>{for(let i=0;i<4;i++){const Z=z-1.7+i*1.1;I('cyl',x-.6,.36,Z,.72,.07,.72,'#23262c',{rx:Math.PI/2});I('cyl',x+.6,.36,Z,.72,.07,.72,'#23262c',{rx:Math.PI/2});D(x,.72,Z,1.1,.07,.07,['#d9533f','#3c78b4','#3f8f5a'][i%3])}hit(x,z,2,.95,4.2);for(const a of[-2.1,2.1])for(const e of[-1,1])B(x+e*1.15,z+a,.14,2.4,.14,'#59606a');D(x,2.45,z,2.9,.1,4.8,'#a9cde0');keepOff(x,z,2.8)};
 for(const p of[[443.6,519.3],[571.8,576],[775,790],[1013,798],[1149,828],[1490,512.4],[1521.8,569.4],[1500,890],[1662,466],[1812.8,621.7],[1817,733]])bikes(...PL(...p));
 for(const[X,Y]of[[470,801],[1646,610]])at(PL(X,Y),0,()=>{disc(0,0,4,'sand',4);gym(-1.8,-1.6,0);gym(1.8,-1.4,1);gym(0,1.8,2)});
 const RED=['#c56f35','#e08a3a','#b5432f'],YEL=['#e9b12f','#f0c94a','#d99a2a'],PNK=['#d9548a','#f3c3d3','#ffffff'];
 [102,103,104,107,108].forEach((no,i)=>{const k=ZONES[no-101];at([k[1],k[2]],0,()=>{flat(-4,-8.4,25,7.4,'paver',2);flat(-4,.4,25,6.6,'paver',2);keepOff(-10,-8,5);keepOff(-2,-8,5);keepOff(5,-8,5);keepOff(-9,1,4);keepOff(0,1,4);keepOff(5,1,4);
   hedge(-9,-3.8,7,1.2);hedge(4,-3.8,6,1.2);flowers(-14.5,-1,1.2,3.6,i%2?PNK:RED);flowers(-1.5,-8.8,4,1.6,i%2?YEL:PNK);bench(-9,-7);bench(4.6,-7,1);bench(-6,1.2);hedge(-7,12.6,6,1.2);hedge(8,12.6,6,1.2);flowers(1.4,12.6,3,1.2,i%2?RED:YEL);bench(-14,12.5);
   hedge(-20,no==103?6:2,1.2,5);hedge(20,-5,1.2,5);hedge(20.5,7,1.2,4);hedge(-6,-14.6,5,1.2);hedge(5,-15.2,4,1.2);art(i%2?-14:13,18.6,[0,2,4,6,1][i]);art(i%2?10:-12,20.4,[3,7,5,1,2][i]);lamp(-17,-13);lamp(17.6,13.5)})});
 at([ZONES[0][1],ZONES[0][2]],0,()=>{flat(-3.5,-3,10,22,'paver',2);flat(14.5,-2,8,26,'paver',2);keepOff(-3,-9,6);keepOff(-3,2,6);keepOff(14,-9,5);keepOff(14,0,5);hedge(-4,-3,1.2,6);hedge(-7.4,4.6,4,1.2);bench(-1.4,-9,1);bench(-6.6,-12);flowers(-9.8,0,1.2,4,RED);flowers(14,-8,1.6,4,PNK);flowers(14,4,1.6,4,YEL);hedge(18.6,-2,1.2,6);bench(12.4,-2,1);hedge(-16,3,1.2,5);hedge(-14,14,5,1.2);hedge(14,13,5,1.2);hedge(-6,-16,5,1.2);art(17,18.6,4);lamp(-10,8);lamp(17,-16)});
 at([ZONES[4][1],ZONES[4][2]],0,()=>{flat(1,-3,10,15,'paver',2);keepOff(1,-7,5);keepOff(1,0,5);hedge(-2,-8,1.2,5);hedge(-7,1,5,1.2);flowers(2.6,-3,3.6,1.2,PNK);bench(3.4,-6.4,1);bench(0,1.2);hedge(-8,-13,1.2,4);hedge(-8,9,1.2,5);flowers(9,13,5,1.2,RED);hedge(0,13.4,5,1.2);hedge(17,-9,1.2,4);hedge(16.6,6,1.2,5);hedge(6,-15,5,1.2);art(-15,-15,6);art(-12,14,3);lamp(-10,-5);lamp(15.4,13)});
 at([ZONES[5][1],ZONES[5][2]],0,()=>{flat(-3,-3,13,10,'paver',2);keepOff(-6,-3,5);keepOff(0,-3,5);hedge(-4,-7.6,5,1.2);flowers(-5,-2,3.6,1.2,YEL);bench(1.4,-4.6,1);bench(-8,.6);hedge(15,-3,1.2,6);hedge(14,8,1.2,5);flowers(6,12.6,5,1.2,RED);hedge(-3,12,5,1.2);hedge(-14,9,1.2,5);hedge(5,-13,5,1.2);hedge(-9,-14,5,1.2);art(16,15,5);art(-15,17,0);lamp(12.6,-11);lamp(-12,4)});
 at([ZONES[8][1],ZONES[8][2]],0,()=>{hedge(-11,-1,1.2,5);hedge(12.6,4,1.2,5);flowers(-6,17.4,4,1.2,YEL);hedge(8,16.4,4,1.2);hedge(-8.6,-14.6,1.2,4);flowers(15,-13,4,1.2,PNK);hedge(17,14,1.2,4);bench(-14,2,1);bench(16,-2,1);lamp(-9,8);lamp(13,-7)});
 at([ZONES[9][1],ZONES[9][2]],0,()=>{hedge(-11,-10,1.2,5);hedge(-17,3,1.2,5);flowers(-6,10,4,1.2,PNK);hedge(8,14,5,1.2);hedge(18,3,1.2,5);flowers(-13,-3,1.2,3.6,YEL);hedge(-9,15,5,1.2);hedge(12,-14.5,1.2,3);bench(-18,-9,1);bench(16,10,1);bench(-11,5);art(-18,-17,7);lamp(-8,-15);lamp(15,-7)});
 const cell=new Map(),ck=(i,j)=>i*8192+j,fl=v=>Math.floor(v/8),putIn=(o,x,z,a,b)=>{for(let i=fl(x-a);i<=fl(x+a);i++)for(let j=fl(z-b);j<=fl(z+b);j++){const k=ck(i,j),c=cell.get(k);c?c.push(o):cell.set(k,[o])}};let np=0,nb=0;
 const taken=(x,z,m)=>{for(;np<plate.length;np++){const p=plate[np];putIn({x:p[0],z:p[1],r:p[2]},p[0],p[1],p[2]+1,p[2]+1)}for(;nb<B0.length;nb++){const b=B0[nb];putIn(b,b.x,b.z,b.w/2+1.3,b.d/2+1.3)}
  const L=cell.get(ck(fl(x),fl(z)));if(L)for(const o of L){const a=o.x-x,b=o.z-z;if(o.r!==undefined){const r=o.r+m*.4;if(a*a+b*b<r*r)return true}else if(Math.abs(a)<o.w/2+m&&Math.abs(b)<o.d/2+m)return true}return false};
 const clear=(x,z,m)=>!taken(x,z,m)&&!ZONES.some(k=>Math.abs(k[1]-x)<3&&Math.abs(Math.abs(k[2]-z)-20)<3.5);
 const done=[],spot=m=>{const X=245+rnd()*1720,Y=400+rnd()*630,[x,z]=PL(X,Y);return inPoly(SITE,x,z)&&clear(x,z,m)?[x,z,X,Y]:null},near=(x,z,g)=>done.some(p=>{const a=p[0]-x,b=p[1]-z;return a*a+b*b<g*g});
 for(let i=0,n=0;i<9000&&n<230;i++){const s=spot(1.1);if(!s||near(s[0],s[1],3.5))continue;const[x,z,X]=s;done.push(s);n++;const k=rnd();
  if(X>1290)k<.42?tree(x,z,.95+rnd()*.3,WHITE):k<.56?tree(x,z,1,PINK):k<.76?pine(x,z,1+rnd()*.4):tree(x,z,1+rnd()*.3,k<.88?LIME:GREEN);
  else k<.42?tree(x,z,1+rnd()*.35,LIME):k<.58?pine(x,z,1+rnd()*.4):k<.74?tree(x,z,1,PINK):k<.8?tree(x,z,1,RED2):tree(x,z,1+rnd()*.4,GREEN)}
 for(let i=0,n=0;i<9000&&n<520;i++){const s=spot(.5);if(!s)continue;n++;bush(s[0],s[1],.5+rnd()*.6,['#4d7a35','#5d8a3e','#6f9c48','#c8742f','#d9a93a','#c76a93','#4d7a35','#7f9f45'][i%8])}
 const DK=['#2f5a37','#386842','#2a5031'],row=(c,off,gap,a=0,b=1)=>{const L=c.getLength();for(let s=a*L;s<b*L;s+=gap){const p=c.getPointAt(s/L),t=c.getTangentAt(s/L),x=p.x-t.z*off,z=p.z+t.x*off;if([[741,440,21],[741,350,17],[1530,405,12],[1255,915,11],[255,455,9],[265,855,9],[1620,1068,15],[1500,1200,19],[1440,1270,16]].some(q=>{const[u,v]=PL(...q);return Math.hypot(u-x,v-z)<q[2]})||ZONES.some(k=>Math.abs(k[1]-x)<25&&Math.abs(k[2]-z)<25)&&!clear(x,z,.4))continue;tree(x,z,1.15+rnd()*.25,DK,true)}};
 row(main,-10,5.4,.1,.9);row(main,10,5.4,.1,.9);row(side,4.9,5,.1,1);row(side,-4.9,5,.1,1);row(cross,-12.4,6,.3,.95);row(cross,12.4,6,.05,.9);row(rc,11,9,.1,.9);row(west,-4.6,6);
 for(let i=0;i<420;i++){const u=.08+rnd()*.85,p=rc.getPointAt(u),t=rc.getTangentAt(u),o=(i%2?1:-1)*(8.5+rnd()*10.5);if(Math.abs(Math.abs(o)-13.5)<1.6)continue;bush(p.x-t.z*o,p.z+t.x*o,1+rnd()*1.3,['#5d8a3e','#4d7a35','#6f9c48'][i%3])}

 const block=(X,Y,w,d,fl)=>at(PL(X,Y),RY,()=>{const H=fl*F,g=new THREE.BoxGeometry(w,H,d),u=g.attributes.uv;for(let i=0;i<24;i++)u.setXY(i,u.getX(i)*(i<8?1:Math.round(w/2.5)/3),u.getY(i)*fl/8);const m=new THREE.Mesh(g,[wall('P'),wall('P'),mat('#8f959c'),mat('#8f959c'),wall('W'),wall('W')]);m.position.set(0,H/2,0);own(m);D(0,H+.8,0,w*.4,1.6,d*.6,'#c9ccd1',{sh:false})});
 [[620,270,30,9,15],[520,180,30,9,18],[860,235,9,26,15],[1130,290,30,9,20],[1290,220,28,9,18],[1180,120,30,9,20],[1400,290,9,26,15],[1640,250,28,9,20],[1800,200,28,9,15],[930,90,28,9,15],[380,320,28,9,15],[1980,180,26,9,12],[2100,900,9,26,14],[2250,700,26,9,12]].forEach(a=>block(...a));
 const cols=['#cfc4b2','#b9bdc2','#d8d2c6','#b98f78','#a7adb4','#e0dccf'];
 const house=(X,Y,i)=>at(PL(X,Y),RY,()=>{const h=4+rnd()*6,w=7+rnd()*2.6,d=8;D(0,h/2,0,w,h,d,cols[i%6],{sh:false});D(0,h+.15,0,w+.4,.3,d+.4,i%4?'#8d9198':'#7a4a3c',{sh:false});for(let f=0;f<h/3-.5;f++)for(let j=-1;j<2;j++)for(const s of[-1,1])D(j*w*.29,1.7+f*2.8,s*(d/2+.03),w*.2,1.3,.06,'#4e6376',{sh:false})});
 for(let i=0;i<24;i++)for(let j=0;j<3;j++){const X=60+i*56+rnd()*14,Y=1190+j*62+rnd()*16;if(X>1150+j*40)continue;house(X,Y,i+j)}
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)house(40+i*56,560+j*58,i+j);for(let i=0;i<5;i++)house(1900+i*60,960+i*8,i+2);
 for(let i=0;i<22;i++){const c=[side,main,cross][i%3],u=.12+i*.036,p=c.getPointAt(u),t=c.getTangentAt(u);if([[757,440],[1530,405],[1255,915],[265,855],[1610,1070],[741,400]].some(q=>{const[a,b]=PL(...q);return Math.hypot(a-p.x,b-p.z)<(q[0]==757||q[0]==1255?42:11)})||ZONES.some(k=>Math.hypot(k[1]-p.x,k[2]-p.z)<36))continue;const o=c==side?(i%2?1.9:-1.9):(i%2?1.8:-5.2),x=p.x-t.z*o,z=p.z+t.x*o,ry=-Math.atan2(t.z,t.x);at([x,z],ry,()=>car(0,0,['#f2f3f5','#23262c','#8d9198','#8f2f2a','#3a506b'][i%5],0))}
 {const p=PL(1500,1200),q=PL(1420,1290),r=Math.atan2(q[0]-p[0],q[1]-p[1]);for(const e of[-9.7,9.7])at(PL(1505,1197),r,()=>D(e,.7,0,.25,1.1,34,'#c9ccd1',{sh:false}))}
 {const n=132,m=9,pos=[],cl=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=i/n*6.28319,r=225+j*26,big=.32+.68*Math.pow(Math.max(0,Math.cos(a-2.21)),1.2),y=j?Math.sin(Math.min(1,j/m*1.15)*Math.PI*.62)*(46+16*Math.sin(a*5+1)+8*Math.sin(a*9+j*1.7)+4*Math.sin(a*17-j*2.3))*big*1.2+(j<m?(Math.sin(i*12.9+j*78.2)*2.4+Math.sin(i*4.1+j*2.7)*3):0):-2;pos.push(Math.cos(a)*r,y,Math.sin(a)*r);col.set(['#5a7850','#62805a','#557349','#6b8761'][(i*7+j*5+(i*j)%3)%4]);cl.push(col.r,col.g,col.b);if(i<n&&j<m){const q=i*(m+1)+j;ix.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(m*4+5)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}G.add(new THREE.Mesh(g,std({vertexColors:true,side:THREE.DoubleSide,flatShading:true},'leaf')))}
 {const t=canvasTex(2048,1024,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h*.52);a.addColorStop(0,'#3f7fc6');a.addColorStop(.55,'#8fbde2');a.addColorStop(1,'#dfeaf0');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=rnd()*w,y=h*(.2+rnd()*.22),s=30+rnd()*60;for(let k=0;k<26;k++){const X=x+(rnd()-.5)*s*5,Y=y+(rnd()-.6)*s*.6,r=s*(.25+rnd()*.5),q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;for(const o of[-w,0,w]){g.save();g.translate(o,0);g.fillRect(X-r,Y-r,r*2,r*2);g.restore()}}}});
  const m=PB?PB.sky('day',500,v3(-72,96,34)):new THREE.Mesh(new THREE.SphereGeometry(500,32,20),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}));m.name='sky';G.add(m);town.sky=m}

 for(const n in bag){const{k,sh,lit,l}=bag[n],m=new THREE.InstancedMesh(GEO[k].clone(),lit?lit3(new THREE.MeshBasicMaterial()):bagMat(k),l.length);if(!lit)PB?.inst(m,l.map(q=>[q[9]]),k);l.forEach(([x,y,z,w,h,d,ry,rx,rz,c],i)=>{o3.position.set(x,y,z);o3.scale.set(w,h,d);o3.rotation.set(rx,ry,rz);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);m.setColorAt(i,col.set(c));if(k=='leaf')l[i].at=[m,i]});m.castShadow=sh;m.receiveShadow=!lit;if(lit)m.name='lamp';
  const bx=new THREE.Box3();for(const q of l){const r=Math.max(q[3],q[4],q[5])*.87;bx.expandByPoint(v3(q[0]-r,q[1]-r,q[2]-r)).expandByPoint(v3(q[0]+r,q[1]+r,q[2]+r))}m.geometry.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());m.frustumCulled=true;G.add(m)}
 PB?.merge(G);Object.assign(town,{G,B0,pools,lamps,blobs});
 G.traverse(m=>{if(m!=G){m.updateMatrix();m.matrixAutoUpdate=false}})};

let zoneBag=[],zone=-1,pools=[];
const nextZone=()=>{if(!zoneBag.length){zoneBag=mix(ZONES.map((_,i)=>i));if(zoneBag[9]==zone)zoneBag.reverse()}return zoneBag.pop()};
const placeName=()=>S.map=='river'&&zone>=0?ZONES[zone][0]:S.map=='expo'?'엑스포 남문광장':S.map=='park'?'달빛 놀이공원':'';
const setZone=k=>{zone=k;let cx,cz;if(k<0){[cx,cz]=PL(741,452);const a=Math.PI+TILT,c=Math.cos(a),s=Math.sin(a);world.rotation.y=a;world.position.set(-cx*c-cz*s,0,cx*s-cz*c)}else{[,cx,cz]=ZONES[k];world.rotation.y=0;world.position.set(-cx,0,-cz)}
 town.sky.position.set(cx,0,cz);town.sky.updateMatrix();
 const near=b=>Math.abs(b.x-cx)<HALF+b.w/2&&Math.abs(b.z-cz)<HALF+b.d/2,sh=b=>({...b,x:b.x-cx,z:b.z-cz});boxes=town.B0.filter(near).map(sh);pools=town.pools.map(sh);
 if(GX){if(k<0)GX.leaves(world,town.blobs,...PL(741,500));else GX.leaves(world,town.blobs,cx,cz)}
 scene.remove(lootG);lootG=new THREE.Group();scene.add(lootG);loot=[];pads=[];makeNav();if(k<0)return;
 mats.edge=mats.edge||new THREE.MeshBasicMaterial({map:canvasTex(8,64,g=>{const a=g.createLinearGradient(0,0,0,64);a.addColorStop(0,'rgba(70,190,255,0)');a.addColorStop(1,'rgba(70,190,255,.5)');g.fillStyle=a;g.fillRect(0,0,8,64)}),transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
 for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,2.6),mats.edge),a=i*Math.PI/2;m.position.set(Math.sin(a)*HALF,1.3,Math.cos(a)*HALF);m.rotation.y=a;lootG.add(m);const l=cube(lootG,glow('#49beff'),HALF*2,.08,.12,Math.sin(a)*HALF,.06,Math.cos(a)*HALF,false);l.rotation.y=a}
 let seed=k*7919+101;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,reach=flow(0,SPAWN),ok=[];
 for(let i=0;i<nav.n*nav.n;i++)if(reach[i]>=0){const x=(i%nav.n)-HALF+.5,z=Math.floor(i/nav.n)-HALF+.5;if(Math.abs(x)<HALF-2&&Math.abs(z)<HALF-2&&Math.hypot(x,Math.abs(z)-SPAWN)>5)ok.push([x,z])}
 const pick=(s,gap,sky)=>{for(let g=gap;g>1;g-=1)for(let i=0;i<120;i++){const p=ok[Math.floor(rnd()*ok.length)];if(p[1]*s<1||[...loot,...pads].some(l=>Math.hypot(l.x-p[0],l.z-p[1])<g)||sky&&boxes.some(b=>Math.abs(b.x-p[0])<b.w/2+1.5&&Math.abs(b.z-p[1])<b.d/2+1.5))continue;return p}return ok[0]};
 for(const type of['ammo','ammo','ammo','heal','gun'])for(const s of[1,-1])addLoot(type,...pick(s,9),0);
 for(const s of[1,-1]){const[x,z]=pick(s,5,true);pads.push({x,z});cube(lootG,'#15181f',2,.1,2,x,.07,z);cube(lootG,glow('#ffd21f'),1.5,.12,1.5,x,.08,z,false)}};
const buildRiver=()=>{lightSet(0);HALF=24;SPAWN=20;BASE=0;if(!town)buildTown();world=town.G;scene.add(world);water=town.water;scene.background=new THREE.Color('#cfe0ea');scene.fog.color.set('#cfdfe8');scene.fog.near=110;scene.fog.far=560;cam.far=560;
 sun.position.set(-72,96,34);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:260});sun.shadow.camera.updateProjectionMatrix();setZone(-1)};

let nav={n:0,free:[]};
const makeNav=()=>{const n=HALF*2,f=nav={n,free:new Uint8Array(n*n)};for(let i=0;i<n*n;i++){const p={x:i%n-HALF+.5,z:Math.floor(i/n)-HALF+.5};f.free[i]=boxes.some(b=>b.h-BASE>.4&&(b.y0||0)<2.3&&over(p,b))?0:1}};
const cell=(x,z)=>clamp(Math.floor(z+HALF),0,nav.n-1)*nav.n+clamp(Math.floor(x+HALF),0,nav.n-1);
const flow=(x,z)=>{const n=nav.n,d=new Int16Array(n*n).fill(-1);let s=cell(x,z);if(!nav.free[s]){let b=1e9;for(let i=0;i<n*n;i++)if(nav.free[i]){const q=Math.hypot(i%n-HALF+.5-x,Math.floor(i/n)-HALF+.5-z);if(q<b){b=q;s=i}}}d[s]=0;const q=[s];
 for(let h=0;h<q.length;h++){const i=q[h],X=i%n;for(const[j,ok]of[[i+1,X<n-1],[i-1,X>0],[i+n,i+n<n*n],[i-n,i>=n]])if(ok&&nav.free[j]&&d[j]<0){d[j]=d[i]+1;q.push(j)}}return d};
const route=(o,x,z,dt)=>{if((o.rt=(o.rt||0)-dt)<=0||!o.fl||o.fl.length!=nav.n*nav.n){o.rt=.35;o.fl=flow(x,z)}const n=nav.n,c=cell(o.x,o.z),X=c%n;let best=o.fl[c]<0?1e9:o.fl[c],t=-1;
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=c+a+b*n;if(X+a<0||X+a>=n||j<0||j>=n*n||o.fl[j]<0||a&&b&&(o.fl[c+a]<0||o.fl[c+b*n]<0))continue;if(o.fl[j]<best){best=o.fl[j];t=j}}
 if(t<0)return null;const vx=t%n-HALF+.5-o.x,vz=Math.floor(t/n)-HALF+.5-o.z,l=Math.hypot(vx,vz)||1;return[vx/l,vz/l]};


const LOOT={ammo:{c:'#ffd21f',back:9},heal:{c:'#ff5a4a',back:16},gun:{c:'#4fd0ff',back:20}};
const addLoot=(type,x,z,y)=>{const g=new THREE.Group(),c=LOOT[type].c;g.position.set(x,y,z);const k='beam'+c;mats[k]=mats[k]||new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false,fog:false});cube(g,mats[k],.5,9,.5,0,4.6,0,false);cube(g,glow(c),1.3,.05,1.3,0,.06,0,false);const m=new THREE.Group();m.position.y=.85;g.add(m);
 if(type=='ammo'){cube(m,'#4d6b34',.85,.5,.55,0,0,0);cube(m,'#6f9448',.9,.12,.6,0,.28,0);for(const e of[-.2,0,.2])cube(m,'#ffce1f',.1,.26,.04,e,0,.29)}
 if(type=='heal'){cube(m,'#ffffff',.75,.55,.45,0,0,0);cube(m,'#e8372c',.36,.13,.47,0,0,0);cube(m,'#e8372c',.13,.36,.47,0,0,0)}
 lootG.add(g);const l={type,x,z,y,g,m,on:true,t:0};loot.push(l);if(type=='gun')rollGun(l)};
const otherGun=l=>mix(FIND.filter(k=>k!=l.gun))[0];
const rollGun=(l,k)=>{l.gun=own(GUNS,k)?k:otherGun(l);l.next=null;l.m.clear();const g=gunModel(l.gun,true);g.scale.setScalar(1.7);g.rotation.y=Math.PI/2;g.position.x=-.35;l.m.add(g)};
const nearLoot=(o,type)=>loot.filter(l=>l.on&&l.type==type).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];
const touching=(o,l)=>Math.hypot(o.x-l.x,o.z-l.z)<1.35&&Math.abs(o.y-l.y)<1.6;
const stepLoot=dt=>{for(const l of loot){if(!l.on){if((l.t-=dt)<=0){l.on=true;if(l.type=='gun')rollGun(l,l.next)}else continue}
  let got=false;
  if(touching(me,l)){
   if(l.type=='ammo'&&M.ammo<full()){M.ammo=Math.min(full(),M.ammo+Math.ceil(GUNS[gunNow()].ammo*1.5));say('탄약 획득!',700);got=true}
   if(l.type=='heal'&&me.hp<100){me.hp=Math.min(100,me.hp+30);say('체력 +30',700);got=true}
   if(l.type=='gun'&&l.gun!=gunNow()){M.gun=M.got=l.gun;M.ammo=GUNS[l.gun].ammo*2;firing=zoom=false;makeVm();say(GUNS[l.gun].n+' 획득!',900);got=true}
   if(got){beep(620,.08);beep(930,.12,'square',.08);hud()}}
  else if(l.type=='ammo'&&bot.ammo<=0&&touching(bot,l)){bot.ammo=BOT_AMMO;got=true}
  if(got){if(N){if(l.type=='gun')l.next=otherGun(l);netSend({t:'loot',ph:M.ph,i:loot.indexOf(l),g:l.next})}else if(T)tLoot(l);takeLoot(l)}}};
const takeLoot=l=>{l.on=false;l.t=LOOT[l.type].back;burst(v3(l.x,l.y+.9,l.z),LOOT[l.type].c,10,3)};
const resetLoot=g=>{let i=0;loot.forEach(l=>{l.on=true;if(l.type=='gun')rollGun(l,g?.[i++])})};
const showLoot=()=>loot.forEach(l=>{l.g.visible=l.on&&mode!='menu';l.m.rotation.y=clock*1.6;l.m.position.y=.9+Math.sin(clock*2.4+l.x)*.1});
const guide=()=>{if(M?.story&&stGuide())return;const e=$('#find'),low=mode=='fight'&&M.ammo<=GUNS[gunNow()].ammo*.35,l=low&&nearLoot(me,'ammo');e.hidden=!l;if(!l)return;const a=Math.atan2(l.x-me.x,-(l.z-me.z))+me.yaw;e.firstElementChild.style.transform=`rotate(${a}rad)`;e.lastElementChild.textContent=`탄약 ${Math.round(Math.hypot(l.x-me.x,l.z-me.z))}m`};

const faceMat=angry=>{const k='face'+angry;if(mats[k])return mats[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#ffd9a8';g.fillRect(0,0,128,128);g.fillStyle='#15181f';g.fillRect(32,48,14,24);g.fillRect(82,48,14,24);g.lineWidth=8;g.lineCap='round';g.strokeStyle='#15181f';g.beginPath();if(angry){g.moveTo(24,32);g.lineTo(52,42);g.moveTo(104,32);g.lineTo(76,42);g.moveTo(44,98);g.quadraticCurveTo(66,88,86,94)}else{g.moveTo(40,88);g.quadraticCurveTo(64,112,88,88)}g.stroke();return mats[k]=std({map:new THREE.CanvasTexture(c)},'skin')};
const arrowModel=(own,far)=>{const g=new THREE.Group(),k=far?1.5:1;cube(g,'#d9b27a',.035*k,.035*k,.8,0,0,0,false);cube(g,glow(own?'#ffe45c':'#ff5a45'),.08*k,.08*k,.16,0,0,.44,false);cube(g,'#ffffff',.12*k,.015,.13,0,0,-.34,false);cube(g,'#ffffff',.015,.12*k,.13,0,0,-.34,false);return g};
const bowModel=(c,hold)=>{const g=new THREE.Group();cube(g,'#5b3418',.08,.24,.09,0,0,-.3,hold);for(const e of[1,-1]){const a=cube(g,c,.06,.34,.07,0,e*.27,-.27,hold);a.rotation.x=e*.25;const b=cube(g,light(c,.25),.05,.26,.06,0,e*.53,-.15,hold);b.rotation.x=e*.6;const t=cube(g,'#f5f0e0',.012,.66,.012,0,e*.31,.08,false);t.rotation.x=-e*.42}
 const a=g.arrow=arrowModel(true);a.rotation.y=Math.PI;a.position.z=-.3;g.add(a);return g};
const xbowModel=(c,hold)=>{const g=new THREE.Group();cube(g,c,.1,.1,.75,0,-.03,-.2,hold);cube(g,'#2b303b',.09,.2,.1,0,-.15,.05,hold);cube(g,light(c,.3),.12,.07,.2,0,.04,.05,hold);for(const e of[1,-1]){const a=cube(g,'#4a5060',.36,.06,.07,e*.17,.02,-.5,hold);a.rotation.y=-e*.3;const t=cube(g,'#f5f0e0',.4,.012,.012,e*.18,.04,-.3,false);t.rotation.y=e*.5}
 const a=g.arrow=arrowModel(true);a.rotation.y=Math.PI;a.scale.setScalar(.8);a.position.set(0,.06,-.38);g.add(a);return g};
const rpgModel=(c,hold)=>{const g=new THREE.Group();cube(g,c,.13,.13,1,0,.02,-.2,hold);cube(g,'#6b4126',.16,.16,.26,0,.02,-.12,hold);cube(g,'#2b303b',.19,.19,.12,0,.02,.32,hold);cube(g,'#2b303b',.07,.2,.08,0,-.13,-.02,hold);cube(g,'#2b303b',.07,.2,.08,0,-.13,-.3,hold);cube(g,'#15181f',.04,.1,.12,-.06,.14,-.15,hold);[[.13,.1,-.74],[.22,.16,-.87],[.15,.12,-1],[.08,.08,-1.09]].forEach(([w,d,z])=>cube(g,'#c8a02c',w,w,d,0,.02,z,hold));return g};
const gunModel=(k,hold)=>{const o=KC;KC='paint';const g=gunModel0(k,hold);KC=o;return g};
const gunModel0=(k,hold)=>{if(AR&&AR.GUNS[k])return AR.model(k,hold);if(k=='bow')return bowModel(GUNS.bow.col,hold);if(k=='xbow')return xbowModel(GUNS.xbow.col,hold);if(k=='rpg')return rpgModel(GUNS.rpg.col,hold);const g=new THREE.Group(),w=GUNS[k],c=w.col,L={blaster:.55,shotgun:.75,sniper:1.1,rocket:.95,minigun:.7,burst:.85}[k];
 cube(g,c,.13,.16,L*.6,0,0,-L*.2,hold);cube(g,'#2b303b',k=='rocket'?.2:.07,k=='rocket'?.2:.07,L*.7,0,.02,-L*.6,hold);cube(g,'#2b303b',.09,.2,.1,0,-.15,.02,hold);cube(g,light(c,.5),.14,.04,L*.4,0,.09,-L*.2,hold);
 if(k=='sniper')cube(g,'#15181f',.07,.08,.3,0,.17,-.2,hold);if(k=='minigun')for(const x of[-.07,.07])cube(g,'#5b6273',.05,.05,L*.8,x,.02,-L*.65,hold);if(k=='burst'){cube(g,'#2b303b',.08,.24,.12,0,-.17,-.28,hold);cube(g,'#15181f',.05,.07,.22,0,.15,-.12,hold);cube(g,'#2b303b',.1,.13,.22,0,-.02,.2,hold)}if(k=='shotgun')cube(g,'#6b4126',.11,.09,.25,0,-.06,-.5,hold);return g};
const robe=(g,c)=>{const k='#23242e',y='#f3d27a',h=g.head;
 cube(g,k,.84,.62,.5,0,.62,-.02);for(const x of[-.09,.09])cube(g,c,.05,1.1,.03,x*1.5,.88,.245,false);cube(g,'#f4f4f4',.2,.42,.02,0,1.24,.19,false);cube(g,c,.07,.34,.03,0,1.2,.2,false);cube(g,k,.8,1.12,.06,0,.9,-.25);
 g.arms.forEach(a=>{cube(a,k,.36,.3,.38,0,-.42,0);cube(a,c,.37,.05,.39,0,-.56,0,false)});
 cube(g,c,.62,.15,.5,0,1.5,.02);for(const x of[-.2,0,.2])cube(g,y,.07,.155,.51,x,1.5,.02,false);
 for(let i=0;i<5;i++)cube(g,i%2?y:c,.17,.12,.07,.21,1.4-i*.12,.27,false);
 for(const x of[-.1,.1]){const m=new THREE.Mesh(new THREE.TorusGeometry(.082,.015,6,18),mat('#15181f'));m.position.set(x,.015,.268);h.add(m)}cube(h,'#15181f',.05,.02,.02,0,.02,.268,false);
 cube(h,k,.92,.06,.92,0,.36,0);[[.6,.2,.48,0],[.46,.2,.66,-.03],[.32,.18,.84,-.08],[.18,.16,.99,-.15]].forEach(([w,t,p,z])=>cube(h,k,w,t,w,0,p,z));cube(h,c,.62,.08,.62,0,.43,0,false);cube(h,y,.14,.14,.02,0,.44,.32,false)};
const avatar=(...a)=>{const o=KC;KC='cloth';const g=avatar0(...a);KC=o;return g};
const avatar0=(shirt,hair,style,angry,hold=angry?'blaster':S.gun,suit)=>{const g=new THREE.Group(),skin='#ffd9a8',trim=shirt,pants=suit?'#3a3f4c':'#2f3a5c';if(suit)shirt='#23242e';
 const limb=(c,x,y,h,w)=>{const p=new THREE.Group();p.position.set(x,y,0);cube(p,c,w,h,.3,0,-h/2,0);g.add(p);return p};
 g.legs=[limb(pants,-.18,.75,.75,.33),limb(pants,.18,.75,.75,.33)];cube(g,shirt,.74,.76,.36,0,1.13,0);if(!suit)cube(g,light(shirt,.55),.3,.3,.02,0,1.2,.19,false);
 g.arms=[limb(shirt,.52,1.48,.72,.28),limb(shirt,-.52,1.48,.72,.28)];g.arms.forEach(a=>cube(a,skin,.27,.2,.29,0,-.66,0));
 const h=new THREE.Group();h.position.y=1.76;g.add(h);g.head=h;const s=mat(skin);const m=cube(h,s,.5,.5,.5,0,0,0);m.material=[s,s,s,s,faceMat(angry),s];
 cube(h,hair,.56,.16,.56,0,.27,-.01);if(style==0){cube(h,hair,.56,.34,.14,0,.08,-.24);for(const x of[-.16,0,.16])cube(h,hair,.12,.16,.3,x,.4,0)}
 if(style==1){cube(h,hair,.58,.5,.14,0,-.02,-.24);cube(h,hair,.4,.12,.1,-.06,.18,.24)}if(style==2){cube(h,hair,.58,.16,.58,0,-.2,0);cube(h,'#f0402f',.6,.08,.6,0,.17,0)}
 if(style==3){cube(h,hair,.6,.1,.8,0,.2,.08);cube(h,hair,.5,.18,.5,0,.36,0)}
 const gun=gunModel(hold,true);gun.rotation.y=Math.PI;gun.position.set(.0,-.68,.12);const hand=new THREE.Group();hand.rotation.x=Math.PI/2;hand.position.set(0,-.66,0);gun.position.set(0,0,.1);hand.add(gun);g.arms[1].add(hand);if(suit)robe(g,trim);return g};
const pose=(g,t,run,aim)=>{const s=Math.sin(t*9)*.7*run;g.legs[0].rotation.x=s;g.legs[1].rotation.x=-s;g.arms[0].rotation.x=aim?-1.1:-s;g.arms[1].rotation.x=aim?-1.57:-.35+Math.sin(t*2)*.04};

const over=(o,b)=>Math.abs(o.x-b.x)<b.w/2+.42&&Math.abs(o.z-b.z)<b.d/2+.42;
const solid=o=>boxes.some(b=>over(o,b)&&o.y<b.h-.35&&o.y+2>(b.y0||0));
const move=(o,dx,dz,dt)=>{
 let ok=true;const lim=HALF-.45;
 for(const[k,d]of[['x',dx],['z',dz]]){const p=o[k];o[k]=clamp(p+d,-lim,lim);if(solid(o)){o[k]=p;ok=false}}
 let fl=0;for(const b of boxes)if(over(o,b)&&o.y>=b.h-.35)fl=Math.max(fl,b.h);
 o.vy-=24*dt;o.y+=o.vy*dt;o.air=true;for(const b of boxes)if(b.y0&&o.y<b.y0&&o.y+2.02>b.y0&&over(o,b)){o.y=b.y0-2.03;o.vy=Math.min(0,o.vy)}
 if(o.y<=fl){o.y=fl;o.vy=0;o.air=false;if(fl<=BASE+.01&&pads.some(p=>Math.abs(p.x-o.x)<1&&Math.abs(p.z-o.z)<1)){o.vy=14.5;o.air=true;if(o==me||Math.hypot(o.x-me.x,o.z-me.z)<9)snd.jump()}}
 return ok};
const wet=o=>o.y<.3&&pools.some(p=>Math.abs(p.x-o.x)<p.w/2&&Math.abs(p.z-o.z)<p.d/2);
const slab=(o,d,a,b)=>{let t0=0,t1=Infinity;for(const k of['x','y','z']){if(Math.abs(d[k])<1e-9){if(o[k]<a[k]||o[k]>b[k])return Infinity;continue}let p=(a[k]-o[k])/d[k],q=(b[k]-o[k])/d[k];if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return Infinity}return t0};
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const rayWorld=(o,d)=>{let t=d.y<0?-o.y/d.y:Infinity;for(const b of boxes)t=Math.min(t,slab(o,d,{x:b.x-b.w/2,y:b.y0||0,z:b.z-b.d/2},{x:b.x+b.w/2,y:b.h,z:b.z+b.d/2}));for(const k of['x','z'])if(d[k]){const q=((d[k]>0?HALF:-HALF)-o[k])/d[k];if(q>=0&&o.y+d.y*q<2.6)t=Math.min(t,q)}return t};
const rayMan=(o,d,m)=>{const k=m===bot&&M?.big||1;return slab(o,d,{x:m.x-.48*k,y:m.y,z:m.z-.48*k},{x:m.x+.48*k,y:m.y+2.02*k,z:m.z+.48*k})};

const BOT_AMMO=12;const gunNow=()=>M?.gun||S.gun,full=()=>GUNS[gunNow()].ammo*3;
let T=null;let N=null;
let mode='menu',M=null,view='duel',clock=0,last=0;
const me={x:0,y:0,z:16,vy:0,yaw:0,pitch:0,hp:100},bot={x:0,y:0,z:-16,vy:0,hp:100};
let mine,foe,vm,shots=[],bits=[];const key={},touch={x:0,z:0,fire:false};let firing=false,zoom=false,noLock=false;
const setUnit=u=>{S.unit=u;buildArena(u);actors()};
const actors=()=>{if(mine)scene.remove(mine);
 mine=avatar(SHIRT[S.shirt][1],HAIR[S.hair][1],0,0,undefined,SHIRT[S.shirt][3]);scene.add(mine);makeFoe();makeVm()};
const makeFoe=()=>{if(foe)scene.remove(foe);foe=N?.hi?avatar(SHIRT[N.peer.shirt][1],N.peer.hair?HAIR[N.peer.hair][1]:'#e8c23a',1,0,N.peer.gun,SHIRT[N.peer.shirt][3]):avatar(RV[S.unit][1],RV[S.unit][2],RV[S.unit][3],1);scene.add(foe)};
const makeVm=()=>{if(vm)cam.remove(vm);
 vm=new THREE.Group();const g=gunModel(gunNow(),false);vm.add(g);cube(vm,'#ffd9a8',.12,.12,.2,.01,-.16,.12,false);cube(vm,SHIRT[S.shirt][3]?'#23242e':SHIRT[S.shirt][1],.15,.15,.35,.03,-.18,.36,false);if(SHIRT[S.shirt][3])cube(vm,SHIRT[S.shirt][1],.16,.16,.05,.03,-.18,.21,false);vm.arrow=g.arrow;if(gunNow()=='bow'){g.scale.setScalar(.72);g.rotation.z=-.3;g.position.set(.1,.03,-.22)}if(gunNow()=='xbow'){g.scale.setScalar(.8);g.position.set(.02,-.02,-.1)}if(AR&&AR.GUNS[gunNow()])AR.hold(gunNow(),g);if(gunNow()=='rpg'){g.scale.setScalar(.85);g.position.set(.06,.02,-.1)}vm.position.set(.3,-.27,-.5);vm.visible=false;cam.add(vm);
 vm.fl=cube(vm,glow('#fff3a0'),.16,.16,.16,0,.02,-.75,false);vm.fl.visible=false};
const PT=typeof FX!='undefined'&&FX.ok?FX:null;PT?.init(scene,cam,()=>!!PX&&PX.level<6);let wing=null;
const KN=typeof PHY!='undefined'?PHY:null;KN?.init({boxes:()=>boxes,half:()=>HALF,move,guns:GUNS});const kv=k=>k?{k:k.map(v=>Math.round(v*100)/100)}:{};
let blindAt;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,blind=k=>{blindAt?.cancel();blindAt=null;if(k>.05)blindAt=$('#dazz').animate([{opacity:k*(calm?.6:.95)},{opacity:k*(calm?.6:.95),offset:.35},{opacity:0}],600+2200*k)};
const inT=()=>T&&M?.team,aimDir=()=>{const c=Math.cos(me.pitch);return v3(-Math.sin(me.yaw)*c,Math.sin(me.pitch),-Math.cos(me.yaw)*c)};
AR?.init({scene,me,clamp:(v,a,b)=>clamp(v,a,b),std,lit:lit3,mat,glow,beep:(...a)=>beep(...a),audio:()=>{if(S.mute)return null;beep(20,.01,'sine',0,20,.0001);return ac},M:()=>M,boxes:()=>boxes,half:()=>HALF,solid,ray:(o,d)=>rayWorld(o,d),fight:()=>mode=='fight',story:()=>!!M?.story,now:()=>clock,low:()=>!!PX&&PX.level>4||document.body.classList.contains('touch'),
 say:(...a)=>say(...a),hud:()=>hud(),burst:(...a)=>burst(...a),blast:p=>PT?.blast(p),blind,eye:()=>v3(me.x,me.y+1.62,me.z),aim:aimDir,my:()=>T?.my??0,friend:by=>!!(inT()&&T.s[by]?.team==tMine().team),
 foes:()=>inT()?tFoes(tMine().team):M?.story&&!M.story.foe||bot.hp<=0?[]:[bot],
 bots:by=>inT()?T.host?T.s.filter(s=>s.k=='bot'&&!(s.dead>0)&&s.team!=T.s[by]?.team):[]:N?[]:[bot],
 hurt:(o,d,k,e)=>inT()?tHit(T.my,o,d,false,k,e):hurtBot(d,false,k,e),self:d=>inT()?tHurt(d,-1):hurtMe(d),force:(g,x,z,k)=>KN?.force(g,x,z,k),
 send:d=>{if(N)netSend({...d,ph:M.ph});else if(inT()&&T.net)tShare({...d,ph:M.ph,by:T.my})}});
const clearFx=()=>{PT?.clear();KN?.clear();AR?.wipe();blind(0);for(const s of[...shots,...bits])scene.remove(s.m);shots=[];bits=[]};
const burst=(p,c,n,pw=4)=>{for(let i=0;i<n&&bits.length<160;i++){const s=.06+Math.random()*.13,m=cube(scene,glow(c),s,s,s,p.x,p.y,p.z,false);bits.push({m,v:v3((Math.random()-.5)*pw*2,Math.random()*pw,(Math.random()-.5)*pw*2),t:.6+Math.random()*.4})}};
const say=(t,ms=900)=>{const e=$('#say');e.textContent=t;e.animate([{opacity:0,transform:'scale(1.4)'},{opacity:1,transform:'none',offset:.15},{opacity:1,offset:.8},{opacity:0}],ms)};

let QK=null;
const holdOv=async(sec,msg)=>{const fm=$('#ov .fm');if(fm)fm.textContent=M?.fmsg||'';const box=$('#ov').firstElementChild,bs=[...box.querySelectorAll('button')],p=document.createElement('p');bs.forEach(b=>b.disabled=true);p.className='hold';box.querySelector('header').append(p);
 for(let n=sec;n>0;n--){p.textContent=msg?msg+' '+n:'';await wait(1000);if(!box.isConnected)return false}
 p.remove();bs.forEach(b=>b.disabled=false);return true};
const pic=k=>window.ARMIMG?.[k]?`<img class="pic" src="${ARMIMG[k]}" alt="">`:'';
const pickItem=start=>new Promise(done=>{const ks=mix(Object.keys(ITEMS).filter(k=>!(start&&k=='heal'))).slice(0,AR?2:3);let ready=false;if(AR)ks.push(...mix(Object.keys(AR.TOOLS)).slice(0,2));const IT=k=>ITEMS[k]||AR.TOOLS[k];
 if(!start&&me.hp<50&&!ks.includes('heal'))ks[0]='heal';
 $('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true"><header class="big">정답! 아이템을 하나 고르세요</header><section><div class="items">${ks.map((k,i)=>`<button data-a="${i}" data-item="${k}" style="background:${IT(k).col}">${ITEMS[k]?`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ITEMS[k].ic}" fill="#fff"/></svg>`:pic(k)}<strong>${i+1}. ${IT(k).n}${IT(k).give?' ×'+IT(k).give:''}</strong><span>${IT(k).t}</span></button>`).join('')}</div></section></div>`;
 QK={ans:i=>{if(!ready||!ks[i])return;const k=ks[i];QK=null;$('#ov').hidden=true;$('#ov').innerHTML='';snd.win();if(AR?.TOOLS[k])AR.give(M,k);else if(ITEMS[k].now){ITEMS[k].now();M.item=null}else M.item=k;done()}};
 holdOv(1).then(ok=>ready=ok);if(N){const k=QK;setTimeout(()=>{if(QK===k){ready=true;k.ans(0)}},12000)}});
const seeded=(sd,f)=>{const o=Math.random;let a=sd>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=o}};
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const qSpec=()=>{const q=nextQ();return{k:S.pack,u:q.ui,g:q.gi,s:q.sd}};
const qFrom=d=>{const p=d&&typeof d.k=='string'&&PACKS.find(p=>p.id==d.k);if(!p||!int(d.u,0,p.units.length-1)||!int(d.g,0,p.units[d.u].g.length-1)||!int(d.s,0,4294967295))return nextQ();const u0=U;let q;try{U=p.units;q={...seeded(d.s,()=>make(d.u,d.g)),gi:d.g,sd:d.s,pk:p.id}}finally{U=u0}
 const k=qKey(q);if(!S.seen.includes(k))S.seen.push(k);return q};
const book=q=>!q.pk||q.pk==S.pack?S:S.pk[q.pk]=Object.assign({star:{},stat:{},wrong:[],unit:0},S.pk[q.pk]);
const qKey=q=>{const t=q.q.replace(/<[^>]*>/g,''),s=[q.pk||S.pack,q.ui,q.gi,(t.match(/[\d.]+/g)||[]).length>1?(t.match(/[\d.]+/g)).sort():t,q.fig||'',q.a].join('|');let h=5381,k=52711;for(let i=0;i<s.length;i++){h=h*33^s.charCodeAt(i);k=k*31^s.charCodeAt(i)}return((h>>>0)*1024+(k>>>22)).toString(36)};
const freshQ=(u,g)=>{const at=new Map(S.seen.map((k,i)=>[k,i])),n=U[u].g.length;let best=null,old=1e9;
 for(let i=0;i<Math.max(60,n*6);i++){const j=i<12?g:R(0,n-1),sd=newSeed(),q={...seeded(sd,()=>make(u,j)),gi:j,sd},k=qKey(q),a=at.has(k)?at.get(k):-1;if(a<old){old=a;best=[q,k]}if(a<0)break}
 S.seen=S.seen.filter(k=>k!=best[1]);S.seen.push(best[1]);if(S.seen.length>4000)S.seen.splice(0,S.seen.length-4000);return best[0]};
const nextQ=()=>{
 if(M.again.length&&Math.random()<.35){const[u,g]=M.again.shift();return freshQ(u,g)}
 if(!M.bag.length)M.bag=mix(S.unit==12?U.map((x,i)=>[i,R(0,x.g.length-1)]):U[S.unit].g.map((_,g)=>[S.unit,g]));
 const[u,g]=M.bag.pop();return freshQ(u,g)};
const qTime=q=>{const n=(q.q+q.c.join('')).replace(/<[^>]*>/g,'').length;return n>200?QTIME*2:n>90?QTIME+10:QTIME};
const askQ=(q,{head,pick,fix}={})=>new Promise(done=>{const QT=qTime(q);
 unlock();zoom=firing=false;for(const k in key)key[k]=false;let st=fix?0:-1;
 $('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true"><header class="big">${head}</header><section class="qz"><div>${pick?`<p class="lab">무기 고르기</p><div class="guns">${[...new Set([...S.guns,...M.got?[M.got]:[],gunNow()])].map(g=>`<button data-gun="${g}" class="${g==gunNow()?'on':''}">${pic(g)}${GUNS[g].n}${S.guns.includes(g)?'':' (주운 무기)'}</button>`).join('')}</div>`:''}<div class="row"><p id="q">${fmt(q.q)}</p><div class="fig">${q.fig||''}</div></div></div><div>${fix?'':'<div class="clock"><span class="bar"><i id="qbar"></i></span><b id="qsec">'+QT+'초</b></div><p class="miss" id="warn">'+(QT>QTIME?'글이 길어서 '+QT+'초를 줘요. ':'')+'조심! 틀리거나 시간이 지나면 체력이 '+MISS+'% 줄어요.</p>'}<div id="ans">${q.c.map((x,i)=>`<button data-a="${i}"><em>${i+1}</em><span>${fmt(x)}${q.u&&/\d/.test(x)?' '+q.u:''}</span></button>`).join('')}</div><div class="line" style="margin-top:10px"><button id="hint">힌트 보기</button><button id="${fix?'stop':'quit'}" style="margin-left:auto">그만하기</button></div><div id="msg" aria-live="polite"></div></div></section></div>`;$('#ov').scrollTop=0;const me0=M;
 const fin=ok=>{QK=null;$('#ov').hidden=true;$('#ov').innerHTML='';done(ok)};
 QK={ans:async(i,late)=>{if(st||!late&&q.c[i]===undefined)return;st=1;$('#warn')?.remove();const ok=q.c[i]===q.a,m=M;
   if(!fix){if(!ok){me.hp=Math.max(1,me.hp-MISS);if(!$('#hud').hidden)hud()}const B=book(q),s=B.stat[q.ui]=B.stat[q.ui]||[0,0];s[1]++;M.n++;if(ok){s[0]++;M.ok++;M.coin+=5;S.coin+=5}else{B.wrong.push(q);B.wrong=B.wrong.slice(-40);if(B===S)M.again.push([q.ui,q.gi])}}
   save();document.querySelectorAll('#ans button').forEach((b,j)=>{b.disabled=true;if(q.c[j]===q.a)b.classList.add('ok');else if(j==i)b.classList.add('no')});
   if(ok){snd.ok();if(mode!='menu'){PT?.right();wing=m}$('#msg').innerHTML='<div class="note"><b>정답!</b></div>';await wait(550);if(QK&&M===m)fin(true)}
   else{st=3;snd.no();$('#msg').innerHTML=`<div class="note bad"><b>${late?'시간이 다 됐어요! ':''}정답은 ${fmt(q.a)}${q.u&&/\d/.test(q.a)?' '+q.u:''}</b>${fmt(q.e)}</div>${fix?'':`<p class="miss">체력이 ${MISS}% 줄었어요. 지금 체력 ${Math.ceil(me.hp)}</p>`}<p class="center"><button class="go" id="got">알겠어!</button></p>`;$('#hint').disabled=true;const g=$('#got');g.disabled=true;g.scrollIntoView({block:'end'});await wait(1500);if(g.isConnected){st=2;g.disabled=false;g.focus();if(N){g.textContent='알겠어! (10초 뒤 자동)';setTimeout(()=>{if(g.isConnected)g.click()},10000)}}}},
  got:()=>st==2&&fin(false),hint:()=>{if(!st)$('#msg').innerHTML=`<div class="note"><b>힌트</b>${fmt(q.h)}</div>`},stop:()=>fin(null)};
 if(st)holdOv(LOCK,'문제를 읽어 보세요').then(ok=>{if(!ok||M!==me0)return;st=0;const k=QK,end=performance.now()+QT*1000;let was=QT;const tm=setInterval(()=>{const l=end-performance.now(),n=Math.ceil(l/1000);if(QK!==k||st||!$('#qbar'))return clearInterval(tm);$('#qbar').style.width=clamp(l/QT/10,0,100)+'%';if(n!=was){was=n;$('#qsec').textContent=Math.max(0,n)+'초';if(n<=5){$('.clock').classList.add('hurry');if(n>0)snd.tick()}}if(l<=0){clearInterval(tm);k.ans(-1,true)}},100)})});

const lock=()=>{if(document.body.classList.contains('touch'))return;try{const p=$('#c').requestPointerLock();p?.catch?.(()=>{noLock=!document.pointerLockElement})}catch(e){noLock=true}};
const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock()};
const startMatch=async()=>{count1('play');
 M={a:0,b:0,bag:[],again:[],n:0,ok:0,coin:0,round:0};const m=M;$('#menu').hidden=true;mode='quiz';
 if(!S.seen2){S.seen2=true;save();$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true"><header class="big">조작 방법</header><section>${help()}<p>${SEG}초 동안 대결하고 나면 문제가 하나 나와요. 문제는 <b>${QTIME}초</b>(글이 긴 문제는 ${QTIME+10}~${QTIME*2}초) 안에 풀어요. <b>맞히면 아이템 ${AR?4:3}개 중 하나</b>를 고르고(수류탄, 연막탄 같은 던지는 무기도 나와요), <b>틀리면 체력이 ${MISS}% 줄어요.</b> 탄약은 저절로 차지 않으니 <b>노란 빛기둥의 탄약 상자</b>를 찾아 주워요. 빨간 빛은 구급상자, 파란 빛은 새 무기예요. 먼저 ${WIN}라운드를 따면 <b>34층 계단 결승</b>! 결승을 이기면 1점을 더 받아요.</p><p class="center"><button class="go" id="ready">준비 완료</button></p></section></div>`;await new Promise(r=>M.ready=r);if(M!==m)return}
 round()};
const help=()=>document.body.classList.contains('touch')?'<dl class="keys"><dt>왼손</dt><dd>왼쪽 아래를 누르고 밀면 움직여요</dd><dt>오른손</dt><dd>빈 화면을 밀면 시선만 돌아요</dd><dt>발사</dt><dd>'+(S.fire=='auto'?'라이벌을 겨누면 저절로 나가요':'빨간 버튼을 눌러요. 누른 채 밀면 쏘면서 조준해요')+'</dd><dt>버튼</dt><dd>점프, 돌진, 조준(크게 보기), 던지기(던질 것이 있을 때)</dd><dt>무기</dt><dd>오른쪽 위의 무기 그림을 누르면 바꿔요</dd><dt>파밍</dt><dd>노란 빛 탄약, 빨간 빛 체력, 파란 빛 무기를 밟으면 획득</dd></dl>':'<dl class="keys"><dt>W A S D</dt><dd>움직이기</dd><dt>마우스</dt><dd>조준, 왼쪽 클릭 발사, 오른쪽 클릭 확대</dd><dt>스페이스</dt><dd>점프 (노란 발판은 슈퍼 점프)</dd><dt>Shift</dt><dd>돌진해서 피하기</dd><dt>1 2 3 4</dt><dd>무기 바꾸기 (마우스 휠도 돼요)</dd><dt>G</dt><dd>던지기 (C4는 한 번 더 누르면 터져요)</dd><dt>파밍</dt><dd>노란 빛 탄약, 빨간 빛 체력, 파란 빛 무기를 밟으면 획득</dd><dt>Esc</dt><dd>잠시 멈춤</dd></dl>';
const prep=()=>{try{PX?.warm();R3.compile(scene,cam)}catch(e){console.warn(e)}};
const round=()=>{
 M.round++;M.seg=0;clearFx();if(S.map=='river')setZone(nextZone());resetLoot();prep();me.slow=bot.slow=bot.stun=0;M.gun=M.got=null;M.ammo=GUNS[S.gun].ammo*2;
 Object.assign(me,{x:0,y:BASE,z:SPAWN,vy:0,vx:0,vz:0,yaw:0,pitch:0,hp:100,cool:0,dash:0,dcd:0});Object.assign(bot,{x:0,y:BASE,z:-SPAWN,vy:0,hp:100,think:0,fire:1.2,s:1,f:1,ammo:BOT_AMMO,dry:0,det:0,side:1});foe.visible=true;foe.rotation.set(0,0,0);mine.visible=false;
 quiz(`${M.round}라운드 ${placeName()?'· '+placeName():'준비 문제'}`,true)};
const quiz=async(head,start)=>{
 const m=M;mode='quiz';M.item=null;if(start){await mapRound();if(M!==m)return}const ok=await askQ(nextQ(),{head,pick:true});if(M!==m)return;
 if(ok){await pickItem(start);if(M!==m)return}
 count(start)};
const count=async start=>{const m=M,off=()=>M!==m||mode!='count';
 actors();mine.visible=false;$('#hud').hidden=false;$('#rn').textContent=rname();M.seg++;M.time=SEG;M.ammo=Math.max(M.ammo,GUNS[gunNow()].ammo);me.cool=0;
 hud();mode='count';KN?.warm();if(PT&&wing===M)PT.right(true);wing=null;lock();if(start&&placeName()){say(placeName(),1300);await wait(1300);if(off())return}
 for(const t of['3','2','1']){say(t,600);snd.tick();await wait(600);if(off())return}
 say('시작!',700);beep(880,.25);enter()};
const timeUp=async()=>{const m=M,a=Math.min(100,me.hp);if(M.seg>=SEGS&&a!=bot.hp)return endRound(a>bot.hp);
 mode='over';firing=zoom=false;clearFx();snd.tick();say(M.seg>=SEGS?'연장전!':'작전 타임!',1000);await wait(1100);if(M===m)quiz('작전 타임: 맞히면 아이템 획득')};
const enter=()=>{mode='fight';if(!S.seen3&&S.fire=='auto'&&document.body.classList.contains('touch')){S.seen3=true;save();setTimeout(()=>say('겨누면 저절로 발사!',1800),900)}if(N||T?.net)M.end=performance.now()+SEG*1000;if(document.body.classList.contains('touch')?document.hidden:!document.hasFocus()||!(document.pointerLockElement||noLock))pause()};
const endRound=async win=>{if(mode!='fight')return;if(M.story)return stEnd(win);if(N)return netDead();const m=M;mode='over';firing=zoom=false;win?M.a++:M.b++;mapHist(win?1:-1);hud();
 if(win){PT?.ko(v3(bot.x,bot.y+1.2,bot.z),'#ffb01f');burst(v3(bot.x,bot.y+1,bot.z),RV[S.unit][1],40,6);burst(v3(bot.x,bot.y+1.5,bot.z),'#ffd9a8',16,6);foe.visible=false;snd.win();say('라운드 승리!',1700)}else{snd.lose();say('라운드 패배',1700)}
 await wait(1900);if(M!==m)return;if(M.a>=WIN||M.b>=WIN)finOne(finQs());else round()};
const finish=win=>{finStop();mode='end';unlock();const d=DIFF[S.diff],o=rank();if(win){S.star[S.unit]=Math.max(S.star[S.unit]||0,S.diff+1);S.rp+=d.rp;S.coin+=d.coin;M.coin+=d.coin}else S.rp+=5;save();
 $('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big ${win?'':'r'}">${win?'승리!':'아쉽다, 다시 붙자!'}</header><section><p class="big" style="font-size:54px;margin:0">${M.a} : ${M.b}</p>${M.fmsg?`<p class="fm"></p>`:''}<p>문제 ${M.n}개 중 <b>${M.ok}개 정답</b> · 코인 ${M.coin}개 획득 · 랭크 점수 +${win?d.rp:5}${rank()!=o?`<br><b>${rank()} 승급!</b>`:''}${M.ok<M.n?'<br>틀린 문제는 “오답 훈련”에 모아 두었어요.':''}</p><div class="line"><button class="go" id="again">${win?'한 판 더':'재도전'}</button><button id="share" data-t="${win?M.a+':'+M.b:''}">친구에게 알리기</button><button id="quit">메뉴로</button></div></section></div>`;holdOv(1).then(ok=>ok&&$('#again')?.focus())};
const CB='<div class="ctl tc"><span class="cg"><span class="lab">발사</span><span class="seg"><button data-ctl="btn">버튼</button><button data-ctl="auto">자동</button></span></span><span class="cg"><span class="lab">둘러보기 속도</span><span class="seg"><button data-sens="0">느리게</button><button data-sens="1">보통</button><button data-sens="2">빠르게</button></span></span>'+(navigator.vibrate?'<span class="cg"><span class="lab">맞으면 진동</span><span class="seg"><button data-vib="1">켜기</button><button data-vib="0">끄기</button></span></span>':'')+'</div>';
const VB='<span class="vw"><button data-view="land">가로</button><button data-view="port">세로</button></span>';
const pause=()=>{if(mode!='fight')return;if(N||T?.net)return netPause();mode='pause';unlock();firing=zoom=false;for(const k in key)key[k]=false;$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true"><header class="big">잠시 멈춤</header><section>${help()}${CB}<div class="line"><button class="go" id="resume" style="margin:0">계속하기</button><button id="quit">메뉴로</button>${VB}</div></section></div>`;markView();markCtl();$('#resume').focus()};
const leave=()=>{finStop();const tr=M?.story;stClean();if(tr&&tr.back!='river'){S.map=tr.back;save();buildArena(S.unit)}netClose();tClose();me.dead=0;M=null;QK=null;unlock();mode='menu';clearFx();$('#ov').hidden=true;$('#ov').innerHTML='';$('#hud').hidden=true;$('#menu').hidden=false;if(S.map=='river')setZone(-1);actors();show(tr?'tour':'duel')};
let toolWas;const toolHud=()=>{const q=AR&&mode!='final'?AR.label(M):null,k=q?q.k+q.n+(q.go||''):'';if(k===toolWas)return;toolWas=k;$('#tool').hidden=!q;$('#tG').classList.toggle('has',!!q);if(!q)return;$('#tool').innerHTML=`${pic(q.k)}<b>G</b>${q.go?'한 번 더 눌러 터뜨리기':AR.TOOLS[q.k].n+' ×'+q.n}`;$('#tG').innerHTML=`${pic(q.k)}<i>${q.go?'펑!':q.n}</i>`};
const loAdd=k=>{S.lo=[k,...S.lo.filter(x=>x!=k)].slice(0,4)};
const loGuns=()=>[...new Set([S.gun,'blaster',M.got,...S.lo,...[...S.guns].reverse()])].filter(k=>k&&own(GUNS,k)&&(k==M.got||S.guns.includes(k))).slice(0,4);
const loOn=()=>!!M&&(!M.story||!!(M.story.gun||M.story.tg));
const swapGun=k=>{const g=gunNow();if(mode!='fight'&&mode!='count'||!loOn()||me.dead>0||!k||k==g)return;const a=M.am,f=a&&a.g==g&&a.n==M.ammo?a.f:M.ammo/GUNS[g].ammo;
 M.gun=k==S.gun?null:k;M.ammo=Math.floor(f*GUNS[k].ammo+1e-6);M.am={g:k,n:M.ammo,f};me.br=0;me.cool=Math.max(me.cool,.25);firing=zoom=false;const v=vm.visible;makeVm();vm.visible=v;beep(420,.05,'triangle',0,640);hud()};
const swapNext=n=>{const l=loGuns();swapGun(l[(l.indexOf(gunNow())+n+l.length)%l.length])};
let loWas;const loHud=()=>{const l=loOn()?loGuns():[],k=l.join();if(k!==loWas){loWas=k;$('#wb').innerHTML=l.map((g,i)=>`<button data-w="${g}" tabindex="-1" aria-label="${GUNS[g].n}">${pic(g)}<span>${GUNS[g].n}</span><i>${i+1}</i></button>`).join('')}for(const b of $('#wb').children)b.classList.toggle('on',b.dataset.w==gunNow())};
const hud=()=>{loHud();$('#hpA').style.width=clamp(me.hp,0,100)+'%';$('#hpB').style.width=clamp(bot.hp,0,100)+'%';$('#hpN').textContent=Math.max(0,Math.ceil(me.hp));$('#gn').textContent=GUNS[gunNow()].n;$('#am').textContent=M.ammo+'발';$('#ammo').classList.toggle('empty',!M.ammo);document.body.classList.toggle('snp',gunNow()=='sniper');$('#itm').hidden=!M.item;$('#itm').textContent=M.item?ITEMS[M.item].n:'';toolHud();$('#score').innerHTML=M.story?stScore():`${M.a} : ${M.b}<small>${M.seg<SEGS?'문제까지':'라운드 끝까지'} ${Math.max(0,Math.ceil(M.time))}초</small>`;if(T&&M.team)tHud()};

const spawn=(o,d,own,g)=>{const am=AR?.shot(g),m=am||(g===GUNS.bow||g===GUNS.xbow)?am||arrowModel(own,true):cube(scene,glow(own?'#ffe45c':'#ff5a45'),g.splash?.22:.09,g.splash?.22:.09,g.splash?.5:own?.9:.6,o.x,o.y,o.z,false);if(am||g===GUNS.bow||g===GUNS.xbow){m.position.copy(o);scene.add(m)}if(N&&own)(N.out=N.out||[]).push([o.x,o.y,o.z,d.x,d.y,d.z].map(v=>Math.round(v*1e3)/1e3));m.lookAt(o.x+d.x,o.y+d.y,o.z+d.z);shots.push({m,p:o.clone(),d:d.clone(),own,g,t:!M.story?.tg&&g.life||3})};
const shoot=()=>{const g=GUNS[gunNow()];if(me.cool>0)return;if(g.melee&&!me.br&&AR.slash(g)){me.cool=g.rate;AR.snd.swish();vm.position.z=-.75;if(!document.body.classList.contains('touch'))firing=false;return}if(M.ammo<=0){me.br=0;me.cool=.6;firing=false;beep(180,.06);say('탄약을 찾아요!',700);return}
 me.cool=g.rate;if(g.burst){me.br=me.br>0?me.br-1:g.burst-1;if(me.br)me.cool=.075}else me.br=0;M.ammo--;g.s?AR.snd[g.s]():vm.arrow?snd.bow():snd.shot();vm.position.z=-.4;vm.fl.visible=true;cam.updateMatrixWorld();
 const eye=cam.position.clone(),q=cam.quaternion;
 for(let i=0;i<(g.pel||1);i++){const sp=g.spread*(zoom?.4:1),d=v3((Math.random()-.5)*2*sp,(Math.random()-.5)*2*sp,-1).normalize().applyQuaternion(q),t=Math.min(rayWorld(eye,d),rayMan(eye,d,bot),...M.story?.tg?M.story.th.map(t=>slab(eye,d,{x:t.x-.85,y:t.h-.85,z:t.z-.85},{x:t.x+.85,y:t.h+.85,z:t.z+.85})):[],70);
  const o=eye.clone().add(v3(gunNow()=='energy'&&M.ammo%2?.02:.24,-.2,-.6).applyQuaternion(q));if(t<2.5)spawn(eye,d,true,g);else{const q=eye.clone().addScaledVector(d,t).sub(o).normalize();spawn(o,AR?AR.lift(g,q,t):q,true,g)}}
 if(g.kb){const a=aimDir();KN?.hit(me,[-a.x*g.kb,0,-a.z*g.kb])}
 if(!g.auto&&!document.body.classList.contains('touch'))firing=false;if(N?.out){netSend({t:'s',ph:M.ph,g:gunNow(),s:N.out});N.out=null}hud()};
let hitAt;const mark=(t,head)=>{const e=$('#hitm');e.textContent=t;e.style.color=head?'#ff6a5a':'#ffd21f';hitAt?.cancel();hitAt=e.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0,transform:'translate(14px,-64px)'}],600)};
const hurtBot=(d,head,k,e)=>{if(mode!='fight')return;if(M.item=='power')d*=1.5;if(M.story&&!(d=stHit(d)))return;if(N)netSend({t:'hit',ph:M.ph,d,...kv(k),...e?{e:1}:{}});else{bot.hp-=d;if(e)bot.slow=clock+1.5}if(bot.hp>0)N?KN?.sway(bot,k):KN?.hit(bot,k);head?snd.head():snd.hit();mark(Math.round(d)+(head?' 헤드샷!':''),head);foe.flash=.1;hud();if(!N&&bot.hp<=0)endRound(true)};
const buzz=p=>{if(S.vib&&document.body.classList.contains('touch'))try{navigator.vibrate?.(p)}catch(e){}};
const hurtMe=(d,k,e)=>{if(mode!='fight')return;me.hp-=d;if(e)me.slow=clock+1.5;if(me.hp>0)KN?.hit(me,k);buzz(me.hp>0?70:[120,60,220]);snd.hurt();PT?.hurt();$('#hurt').animate([{opacity:.75},{opacity:0}],350);hud();if(me.hp<=0)endRound(false)};
const stepShots=dt=>{for(let i=shots.length-1;i>=0;i--){const s=shots[i];let L=AR?AR.fly(s,dt):s.g.speed*dt,w=rayWorld(s.p,s.d),v=s.own?bot:me,h=rayMan(s.p,s.d,v);let end=(s.t-=dt)<=0;
 if(Math.min(w,h)<=L&&!(AR&&w<h&&AR.bounce(s,w)&&(h=L=0,1))){end=true;const t=Math.min(w,h),p=s.p.clone().addScaledVector(s.d,t);
  if(s.g.splash){snd.boom();PT?.blast(p);burst(p,'#ffd21f',PT?8:22,7);burst(p,'#f0402f',PT?5:14,6);const D=o=>Math.hypot(o.x-p.x,o.y+1-p.y,o.z-p.z),b=D(bot);if(b<s.g.splash&&(!N||s.own))hurtBot(s.g.dmg*(h<=w?1:1-b/s.g.splash*.7),false,h<=w?KN?.force(s.g,s.d.x,s.d.z):KN?.force(s.g,bot.x-p.x,bot.z-p.z,1-b/s.g.splash*.7));const a=D(me);if(a<3){me.vy=9;if(!N||s.own)hurtMe(5)}}
  else if(h<=w){if(s.own){const head=p.y>bot.y+1.5*(M.big||1);PT?PT.hit(p,head):burst(p,'#ffffff',4,3);hurtBot(s.g.dmg*(head?1.5:1),head,KN?.force(s.g,s.d.x,s.d.z),s.g.slow);AR?.hit(s,bot,p)}else if(!N)hurtMe(s.g.dmg,KN?.force(s.g,s.d.x,s.d.z))}
  else{PT?PT.wall(p,s.own):burst(p,s.own?'#ffe45c':'#ff8a70',4,2.5);if(s.own)AR?.hit(s,null,p)}}
 if(end){scene.remove(s.m);shots.splice(i,1)}else{s.p.addScaledVector(s.d,L);s.m.position.copy(s.p)}}};
const stepBits=dt=>{for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t-=dt;b.v.y-=12*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*6;if(b.t<=0){scene.remove(b.m);bits.splice(i,1)}}};

const stepMe=dt=>{
 let x=(key.KeyD?1:0)-(key.KeyA?1:0)+touch.x,z=(key.KeyS?1:0)-(key.KeyW?1:0)+touch.z;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 me.yaw+=((key.ArrowLeft?1:0)-(key.ArrowRight?1:0))*2.4*dt;me.pitch=clamp(me.pitch+((key.ArrowUp?1:0)-(key.ArrowDown?1:0))*1.6*dt,-1.5,1.5);
 const c=Math.cos(me.yaw),s=Math.sin(me.yaw);let vx=x*c+z*s,vz=-x*s+z*c;
 me.dcd-=dt;if((key.ShiftLeft||key.ShiftRight||touch.dash)&&me.dcd<=0){me.dcd=1.4;me.dash=.18;const k=l>.1;me.dx=k?vx:-s;me.dz=k?vz:-c;snd.jump()}touch.dash=false;
 let sp=M.item=='speed'?9.5:7;if(wet(me))sp*=.62;if(N?.peer.item=='ice'||T&&tIced(tMine().team))sp*=.6;if(me.slow>clock)sp*=.6;if(me.dash>0){me.dash-=dt;vx=me.dx;vz=me.dz;sp=24}
 if((key.Space||touch.jump)&&!me.air){me.vy=9.2;snd.jump()}touch.jump=false;
 move(me,vx*sp*dt,vz*sp*dt,dt);me.vx=vx*Math.min(sp,9.5);me.vz=vz*Math.min(sp,9.5);me.bob=(me.bob||0)+(me.air?0:l*dt*11);
 me.cool-=dt;const au=S.fire=='auto'&&document.body.classList.contains('touch')&&!(M.story&&(M.story.tg||M.story.sh));lookStep(dt);touch.still=(touch.still||0)+dt;if((touch.fire||au)&&touch.still>.12)aimHelp(dt,au);if(firing||touch.fire||au&&locked(dt)||me.br>0&&GUNS[gunNow()].burst)shoot()};
const locked=dt=>{const e=v3(me.x,me.y+1.62,me.z),c=Math.cos(me.pitch),d=v3(-Math.sin(me.yaw)*c,Math.sin(me.pitch),-Math.cos(me.yaw)*c),g=gunNow(),q=.25,t=slab(e,d,{x:bot.x-.48-q,y:bot.y,z:bot.z-.48-q},{x:bot.x+.48+q,y:bot.y+2.1,z:bot.z+.48+q}),ok=M.ammo>0&&t<(g=='shotgun'?15:GUNS[g].rng||60)&&(!GUNS[g].splash||t>4.5)&&rayWorld(e,d)>t&&!AR?.fog(e,v3(bot.x,bot.y+1.2,bot.z));me.lock=ok?(me.lock||0)+dt:0;return me.lock>.1};
const aimHelp=(dt,soft)=>{const e=v3(me.x,me.y+1.62,me.z),d=v3(bot.x,bot.y+1.2,bot.z).sub(e),L=d.length();if(rayWorld(e,d.clone().normalize())<L||AR?.fog(e,v3(bot.x,bot.y+1.2,bot.z)))return;const y=Math.atan2(-d.x,-d.z),p=Math.asin(d.y/L),a=Math.atan2(Math.sin(y-me.yaw),Math.cos(y-me.yaw)),b=p-me.pitch;if(Math.abs(a)<(soft?.2:.24)&&Math.abs(b)<.24){const k=Math.min(1,dt*(soft?2.5:5));me.yaw+=a*k;me.pitch+=b*k}};
const stepBot=dt=>{const D=M.D||DIFF[S.diff],ice=M.item=='ice'?.5:1,dx=me.x-bot.x,dz=me.z-bot.z,r=Math.hypot(dx,dz)||1,eye=v3(bot.x,bot.y+1.55,bot.z),to=v3(me.x,me.y+1.25,me.z).sub(eye),len=to.length();to.divideScalar(len);const see=rayWorld(eye,to)>len&&!(bot.stun>clock)&&!AR?.fog(eye,v3(me.x,me.y+1.25,me.z));
 bot.think-=dt;if(bot.think<=0){bot.think=.45+Math.random()*.9;bot.s=Math.random()<.5?-1:1;bot.f=!see||r>16?1:r<7?-1:Math.random()*1.4-.7;if(!bot.air&&Math.random()<.12+S.diff*.12)bot.vy=9.2}
 let vx=dx/r*bot.f-dz/r*bot.s*(see?1:.5),vz=dz/r*bot.f+dx/r*bot.s*(see?1:.5);const goal=bot.ammo<=0&&nearLoot(bot,'ammo');if(goal){const gx=goal.x-bot.x,gz=goal.z-bot.z,gr=Math.hypot(gx,gz)||1,t=(bot.det-=dt)>0?bot.side*1.6:0;vx=gx/gr-gz/gr*t;vz=gz/gr+gx/gr*t}if(goal||!see){const w=route(bot,goal?goal.x:me.x,goal?goal.z:me.z,dt);if(w&&!(goal&&Math.hypot(goal.x-bot.x,goal.z-bot.z)<1.2))[vx,vz]=w}if(bot.ammo<=0&&(bot.dry+=dt)>12){bot.ammo=BOT_AMMO;bot.dry=0}else if(bot.ammo>0)bot.dry=0;
 const q=Math.hypot(vx,vz)||1,k=D.sp*ice*(wet(bot)?.62:1)*(bot.stun>clock?.15:bot.slow>clock?.45:1)*dt/q;
 if(!move(bot,vx*k,vz*k,dt)){if(!bot.air)bot.vy=9.2;bot.stuck=(bot.stuck||0)+dt;if(goal&&bot.stuck>.3&&bot.det<=0){bot.det=.9;if(Math.random()<.4)bot.side*=-1}if(bot.stuck>.5){bot.stuck=0;bot.s*=-1;bot.f=Math.random()-.4;bot.think=.8}}else bot.stuck=0;
 if(see&&bot.ammo>0&&(bot.fire-=dt)<=0){bot.ammo--;bot.fire=D.every/ice*(.75+Math.random()*.5);const e=()=>(Math.random()-.5)*2*D.err;const o=eye.clone().addScaledVector(to,.6);o.y-=.15;const lt=len/D.shot*D.lead,d=v3(me.x+(me.vx||0)*lt,me.y+1.2,me.z+(me.vz||0)*lt).sub(o).normalize();d.x+=e();d.y+=e();d.z+=e();spawn(o,d.normalize(),false,{speed:D.shot,dmg:D.dmg});snd.foe()}
 foe.position.set(bot.x,bot.y,bot.z);foe.rotation.y=Math.atan2(dx,dz);foe.flash=(foe.flash||0)-dt;foe.scale.setScalar(foe.flash>0?1.07:1);pose(foe,clock,1,true)};
let frame=0;
const step=dt=>{clock+=dt;if(FN&&mode=='final')return finStep(dt);
 const rv=S.map=='river';R3.shadowMap.autoUpdate=!rv;if(rv&&frame++%3==0)R3.shadowMap.needsUpdate=true;
 menuCast();if(mode!='menu'&&cam.view?.enabled){cam.clearViewOffset();cam.aspect=innerWidth/innerHeight}
 if(mode=='menu')menuStep();
 else{
  if(cam.view)cam.view=null;
  if(T&&M?.team)tStep(dt);else if(M?.story&&mode=='fight'){stepMe(dt);if(mode=='fight')stStep(dt)}else if(mode=='fight'){stepMe(dt);if(mode=='fight')(N?stepPeer:stepBot)(dt);stepShots(dt);if(mode=='fight')stepLoot(dt);if(mode=='fight'){const t=Math.ceil(M.time);if(N)M.time=Math.max(0,(M.end-performance.now())/1000);else M.time-=dt;if(M.time<=0&&!N)timeUp();else if(Math.ceil(M.time)!=t)hud()}}
  else if(mode=='count'||mode=='quiz'){foe.position.set(bot.x,bot.y,bot.z);foe.rotation.y=Math.atan2(me.x-bot.x,me.z-bot.z)}
  KN?.step(dt,mode=='fight');if(KN&&foe.visible&&!(T&&M?.team)){foe.position.y=bot.y+(N?0:KN.soft(bot,dt));KN.lean(bot,foe)}
  vm.visible=!(zoom&&gunNow()=='sniper')&&!(T&&me.dead>0);vm.position.z+=(-.5-vm.position.z)*Math.min(1,dt*14);vm.position.y=-.27+Math.sin(me.bob||0)*.012;vm.fl.visible=!vm.arrow&&vm.position.z>-.45;if(vm.arrow)vm.arrow.visible=!(me.cool>.28);
  cam.position.set(me.x,me.y+1.62+(KN&&!(me.dead>0)?KN.soft(me,dt):0)+Math.sin(me.bob||0)*.03,me.z);cam.rotation.set(me.pitch,me.yaw,KN&&!zoom?KN.roll(me):0);
  const f=zoom?(gunNow()=='sniper'?28:52):me.dash>0?84:cam.aspect<1?92:75;$('#tZ').classList.toggle('on',zoom);cam.fov+=(f-cam.fov)*Math.min(1,dt*16);$('#scope').style.opacity=zoom&&gunNow()=='sniper'?1:0}
 if(mode!='menu')AR?.step(dt,mode=='fight');stepBits(dt);showLoot();guide();if(water)water.offset.x=clock*.02;if(fall)fall.offset.y=clock*.9;cam.updateProjectionMatrix();if(PT){cam.updateMatrixWorld();PT.step(dt,frameMs,PX?.level)}GX?.step(dt,mode,me,zoom);PB?.before(scene,[world]);const d=()=>PX?PX.draw(scene,cam):R3.render(scene,cam);GX?GX.draw(d,me,mode=='fight'&&!zoom):d()};
let slow=0,seen=0,low=0;const tune=ms=>{if(PX)return PX.tune(ms);if(ms>200||mode=='menu'&&!seen&&ms>60)return;seen++;slow+=ms;if(seen<120)return;const a=slow/seen;seen=slow=0;if(a<20||low>2)return;low++;R3.setPixelRatio(low==1?Math.min(devicePixelRatio,1):low==2?.8:.65);size()};
let frameMs=16;const loop=t=>{const dt=Math.min(.04,(t-last)/1000||0);frameMs=t-last;tune(t-last);last=t;step(dt);requestAnimationFrame(loop)};
const size=()=>{R3.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;PX?.size()};addEventListener('resize',size);PX?.onChange(size);

const stars=n=>n?['쉬움','보통','어려움'][n-1]+' 승리':'도전 전';
const V={
shop:()=>`<h2>상점</h2><p class="lab">문제를 맞히고 대결에서 이기면 코인을 받아요.</p><div class="list">${Object.entries(GUNS).map(([k,g])=>`<div class="it">${pic(k)||sw(g.col)}<div><strong>${g.n}</strong><p>${g.t}<br>공격력 ${g.dmg}${g.pel?' × '+g.pel:''} · 탄약 ${g.ammo*2}발로 시작</p></div>${S.guns.includes(k)?`<button class="use" data-buy="${k}" ${S.gun==k?'disabled':''}>${S.gun==k?'사용 중':'선택'}</button>`:`<button data-buy="${k}" ${S.coin<g.p?'disabled':''}>${g.p} 코인</button>`}</div>`).join('')}</div><h2>특별 복장</h2><p class="lab">마법사 망토, 뾰족모자, 동그란 안경, 줄무늬 목도리가 한 벌이에요.</p><div class="list">${wear(1)}</div><h2>셔츠</h2><div class="list">${wear(0)}</div><h2>머리카락</h2><div class="list">${Object.entries(HAIR).map(([k,[n,c]])=>`<div class="it">${sw(c)}<div><strong>${n}</strong></div>${S.hairs.includes(k)?`<button class="use" data-hair="${k}" ${S.hair==k?'disabled':''}>${S.hair==k?'사용 중':'선택'}</button>`:`<button data-hair="${k}" ${S.coin<40?'disabled':''}>40 코인</button>`}</div>`).join('')}</div>`,
rec:()=>{const t=Object.values(S.stat).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]);return`<h2>${rank()} · ${S.rp}점${PACKS.length>1?' · '+pack().n:''}</h2><p class="lab">${t[1]?`지금까지 ${t[1]}문제 중 ${t[0]}문제를 맞혔어요.`:'아직 푼 문제가 없어요. 첫 대결을 시작해 보세요.'}</p>${U.map((u,i)=>{const[a,b]=S.stat[i]||[0,0];return`<div class="rec"><strong>${u.n}</strong><span class="bar"><i style="width:${b?a/b*100:0}%"></i></span><span>${b?`${a}/${b} (${Math.round(a/b*100)}%)`:'아직 안 함'}</span></div>`}).join('')}<p><button id="reset">기록 모두 지우기</button></p>`},
fix:()=>`<h2>오답 훈련</h2><p>${S.wrong.length?`틀렸던 문제 ${S.wrong.length}개가 남아 있어요. 다시 맞히면 문제가 사라지고 코인 5개를 받아요.`:'틀린 문제가 없어요. 대결에서 틀린 문제가 여기에 모여요.'}</p><button class="go" id="train" ${S.wrong.length?'':'disabled'}>훈련 시작</button>`};
const sw=c=>`<canvas class="sw" width="34" height="34" data-c="${c}"></canvas>`;
const wear=f=>Object.entries(SHIRT).filter(e=>!!e[1][3]==!!f).map(([k,[n,c,p=40]])=>`<div class="it">${sw(c)}<div><strong>${n}</strong></div>${S.shirts.includes(k)?`<button class="use" data-shirt="${k}" ${S.shirt==k?'disabled':''}>${S.shirt==k?'입는 중':'입기'}</button>`:`<button data-shirt="${k}" ${S.coin<p?'disabled':''}>${p} 코인</button>`}</div>`).join('');
let expo=null;
const SUNUP=[7.7,7.3,6.7,6,5.4,5.2,5.4,5.8,6.2,6.6,7.1,7.5],SUNDN=[17.6,18.1,18.6,19,19.4,19.8,19.7,19.3,18.6,17.9,17.4,17.3];
const isNight=(d=GX?GX.now():new Date())=>{const h=d.getHours()+d.getMinutes()/60,m=d.getMonth();return h<SUNUP[m]||h>=SUNDN[m]};
const hemi=scene.children.find(o=>o.isHemisphereLight);
const lightSet=n=>{PX?.night(n);hemi.color.set(n?'#b4c0f2':'#ffffff');hemi.groundColor.set(n?'#77697a':'#8a90a8');hemi.intensity=n?.6:.72;sun.color.set(n?'#cbd6ff':'#fff4dc');sun.intensity=n?.3:.62;
 PB?.look(n?{env:'night',sunCol:'#a9bcf2',sun:.2,amb:.3,skyCol:'#8fa0d8',gndCol:'#5a4a48'}:{env:'day',sunCol:'#fff0d2',sun:1.05,amb:.55,skyCol:'#dbe9f7',gndCol:'#8c8474'})};
const makeExpo=night=>{const G=new THREE.Group(),B=[],bag={},M4=new THREE.Object3D(),C=new THREE.Color();let seed=1993;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const GEO={box:CUBE,ball:new THREE.IcosahedronGeometry(.5,1),cyl:new THREE.CylinderGeometry(.5,.5,1,10)};
 const I=(k,c,w,h,d,x,y,z,ry=0,rz=0,rx=0,sh=true)=>{(bag[k+sh]=bag[k+sh]||{k,sh,l:[]}).l.push([c,w,h,d,x,y,z,ry,rz,rx])};
 const blobs=[];const L=(k,d,n,w,h,D,x,y,z,ry=0,rz=0,rx=0)=>{const q=night?'lit':'off';if(GX&&!night)(bag[k+'dusk']=bag[k+'dusk']||{k,sh:false,lit:true,dusk:true,l:[]}).l.push([n,w*1.04,h*1.04,D*1.04,x,y,z,ry,rz,rx]);(bag[k+q]=bag[k+q]||{k,sh:false,lit:night,l:[]}).l.push([night?n:d,w,h,D,x,y,z,ry,rz,rx])};
 const add=(g,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;G.add(o);return o};
 const box=(x,z,w,h,d,y0)=>{for(const s of x||z?[1,-1]:[1])B.push({x:x*s,z:z*s,w,d,h,...(y0?{y0}:{})})},two=f=>{f(1);f(-1)};
 const flat=(c,w,d,x,y,z,t)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std({color:c,map:!PB&&t||null},t?'paver':'grass'));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;G.add(m);return m};
 const ring=(c,a,b,y)=>{const m=new THREE.Mesh(new THREE.RingGeometry(a,b,64),mat(c));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;G.add(m)};
 const pave=(a,b,n)=>tile(canvasTex(128,128,g=>{g.fillStyle=a;g.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.07})`;g.fillRect(i*32,j*32,32,32)}g.strokeStyle=b;g.lineWidth=n;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,128);g.moveTo(0,i*32);g.lineTo(128,i*32);g.stroke()}}));
 flat('#7da65a',1400,1400,0,-.14,0);{const t=pave('#dcdad3','#b9b6ad',2);t.repeat.set(15,15);flat(GX?'#d2c3a8':PB?'#d3d0c8':'#ffffff',60,60,0,0,0,t);const u=pave('#9b9ea3','#8b8e93',1);u.repeat.set(9,30);flat(PB?'#94979b':'#ffffff',60,240,0,-.03,150,u);const v=u.clone();v.needsUpdate=true;v.repeat.set(9,8);flat(PB?'#94979b':'#ffffff',60,64,0,-.03,-60,v)}
 ring('#b9543f',5.7,6.4,.012);ring('#8ea3b3',6.4,8.6,.01);ring('#f1efe9',8.6,9,.012);ring('#8ea3b3',19,19.5,.01);
 const flood=[],TW=Math.PI*2;
 {const lit=(map,em,k)=>{const m=std({map,side:THREE.DoubleSide},'plain');m.emissive.set('#ffffff');m.emissiveMap=night?em:map;m.emissiveIntensity=night?k:.3;return m};
  const lathe=(p,m,n=48)=>add(new THREE.LatheGeometry(p.map(([r,y])=>new THREE.Vector2(r,y)),n),m,0,0,0);
  const stone=tile(canvasTex(256,256,g=>{g.fillStyle='#eeece6';g.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<4;i++){g.fillStyle=`rgba(70,75,85,${rnd()*.1})`;g.fillRect(i*64+(j%2)*32,j*32,63,31);g.fillStyle='#b4b5b4';g.fillRect(i*64+(j%2)*32,j*32,2,32)}for(let j=0;j<8;j++){g.fillStyle='#8f9294';g.fillRect(0,j*32,256,3);g.fillStyle='#fff';g.fillRect(0,j*32+3,256,3)}}));stone.repeat.set(7,4);
  const sm=lit(stone,stone,.62);flood.push(sm);lathe([[5.6,0],[4,21]],sm,40);
  const RB=y=>5.6-y*.0762;
  two(s=>{[[0,6,1.5],[6,11.5,2],[11.5,16.5,2.5],[16.5,21,3]].forEach(([a,b,w])=>{const y=(a+b)/2;I('box','#aeb6bd',w,b-a,.6,0,y,(RB(y)-.12)*s,0,0,-.076*s);for(const q of[-1,1])I('box','#5c646c',.34,.5,.62,q*(w/2+.12),b-.2,(RB(b)-.1)*s,0,0,-.076*s)});
   for(const[a,b,w]of[[1,5,.9],[5,10,.8],[10,15,.7]]){const o=add(CUBE,sm,(RB((a+b)/2)+.03)*s,(a+b)/2,0);o.scale.set(.5,b-a,w);o.rotation.z=.076*s}
   I('box','#dfe3e6',2.5,3,.9,0,1.5,5.55*s);L('box','#33485a','#eaf4ff',1.7,2.2,.1,0,1.2,6.02*s)});
  const N=44,disc=(paint)=>canvasTex(2048,256,g=>paint(g,2048/N));
  const day=disc((g,w)=>{g.fillStyle='#8a8d8f';g.fillRect(0,0,2048,256);g.fillStyle='#8f897d';g.fillRect(0,128,2048,128);for(let i=0;i<N;i++){const x=i*w;g.fillStyle='#3e5063';g.fillRect(x+9,66,w-16,58);g.fillStyle='#9db8ca';g.fillRect(x+9,66,w-16,16);g.fillStyle='#eef1f3';g.fillRect(x,40,8,120);g.fillStyle='#d8d2c4';g.fillRect(x+3,160,5,96);g.fillStyle='#fff';if(i%3==0){g.beginPath();g.arc(x+w/2,196,8,0,7);g.fill()}}g.fillStyle='#e9edf0';g.fillRect(0,0,2048,56)});
  const dark=disc((g,w)=>{g.fillStyle='#0c0d12';g.fillRect(0,0,2048,256);for(let i=0;i<N;i++){const x=i*w,c=['#d9ffe8','#bfeccd','#f2f4ff','#cdb8ff','#e8dcff','#a98cff'][Math.floor(i/3)%6],q=g.createLinearGradient(0,66,0,124);q.addColorStop(0,'#fff');q.addColorStop(1,c);g.fillStyle=q;g.fillRect(x+9,66,w-16,58);g.fillStyle='#4a4a58';g.fillRect(x+3,150,3,106);if(i%3==0){const r=g.createRadialGradient(x+w/2,196,0,x+w/2,196,26);r.addColorStop(0,'#fff');r.addColorStop(.3,'#ffe9b8');r.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=r;g.fillRect(x-6,168,60,56)}}});
  lathe([[3.9,20.4],[5.8,20.8],[7.7,21.7],[8.75,22.9],[9.05,24.1],[8.9,25.2],[8.3,26.1],[6,26.7],[2.5,26.9]],lit(day,dark,1),88);
  two(s=>{I('box','#4b525a',2.2,1.5,1,0,27,2.7*s);for(const q of[-1.5,1.5])L('ball','#ffffff','#fffbe8',1,1,.5,q,26.6,5.6*s)});
  const SP=[[2.75,26.7],[2.35,30.5],[1.95,34],[1.35,38.6],[.95,41],[.5,45.6],[.12,50]],pan=tile(canvasTex(128,128,g=>{g.fillStyle='#dfe3e6';g.fillRect(0,0,128,128);for(let i=0;i<4;i++){g.fillStyle=`rgba(40,60,80,${.05+rnd()*.12})`;g.fillRect(i*32,0,31,128);g.fillStyle='#98a1a9';g.fillRect(i*32,0,2,128)}g.fillStyle='#a7afb6';g.fillRect(0,0,128,3)}));pan.repeat.set(4,6);
  const pm=lit(pan,pan,.5);flood.push(pm);lathe(SP,pm,24);add(new THREE.CylinderGeometry(2.95,3.1,.5,24),'#cfd5da',0,27.1,0);add(new THREE.CylinderGeometry(.03,.08,2.4,6),'#c3ccd4',0,51,0,false);
  for(let k=0;k<12;k++){const a=k*TW/12+.26;L('box','#4f6679','#ffd98a',.42,.75,.2,Math.sin(a)*2.12,33,Math.cos(a)*2.12,a)}
  for(const[y,r]of[[38.6,1.35],[41,.95]])for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;I('box','#aab3ba',.3,1.5,.3,Math.sin(a)*r,y,Math.cos(a)*r,a)}
  const strip=(r0,y0,r1,y1,w,gap,two2)=>two(s=>{const t=Math.atan2(r0-r1,y1-y0),y=(y0+y1)/2,r=(r0+r1)/2,len=Math.hypot(y1-y0,r0-r1);I('box',night?'#7c3b2c':'#a8433a',w,len,.16,0,y,r*s,0,0,-t*s,false);for(let h=y0+gap/2;h<y1;h+=gap){const R=r0+(r1-r0)*(h-y0)/(y1-y0)+.12;for(const q of two2?[-w*.27,w*.27]:[0])L('ball','#f3dcc0','#ffd66b',.27,.27,.2,q,h,R*s)}});
  strip(RB(3.4)+.2,3.4,RB(20.3)+.2,20.3,.85,.62,1);for(let i=0;i<SP.length-1;i++)strip(SP[i][0]+.05,SP[i][1]+(i?0:.8),SP[i+1][0]+.05,SP[i+1][1],i<2?.7:i<4?.42:.2,.55,i<2);
  if(night){const hz=new THREE.MeshBasicMaterial({map:canvasTex(64,8,g=>{const a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'#000');a.addColorStop(.5,'#c46a1c');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,8)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});two(s=>{const m=add(new THREE.PlaneGeometry(3,17),hz,0,11.85,(RB(11.85)+.38)*s,false);m.rotation.x=-.076*s})}
  for(const[a,b]of[[11,5],[5,11],[8.6,8.6]])box(0,0,a,21,b)}
 const jets=[];two(s=>{flat('#6f8794',7.6,11.6,13.4*s,.014,0);const w=flat('#4fb4dc',7,11,13.4*s,.022,0);w.material=GX?GX.water({color:'#4fa3bf',transparent:true,opacity:.9}):std({color:'#58bce2',roughness:.35,transparent:true,opacity:.86},'paint');for(let i=0;i<2;i++)for(let j=0;j<6;j++)jets.push([(13.4+(i-.5)*4.6)*s,(j-2.5)*1.9,i+j])});
 const J=new THREE.InstancedMesh(new THREE.CylinderGeometry(.03,.1,1,6),new THREE.MeshBasicMaterial({color:'#eafaff',transparent:true,opacity:.72}),jets.length);J.frustumCulled=false;J.name='jet';G.add(J);if(GX)GX.spray(G,jets.map(([x,z,k])=>[x,.03,z,.8,5,k,.75,2.4]));
 const play=t=>{jets.forEach(([x,z,k],i)=>{const h=.8+5*Math.pow(.5+.5*Math.sin(t*1.7+k*.9),2);M4.position.set(x,h/2,z);M4.rotation.set(0,0,0);M4.scale.set(1,h,1);M4.updateMatrix();J.setMatrixAt(i,M4.matrix)});J.instanceMatrix.needsUpdate=true;if(night){const h=t*.045;const c=(m,a)=>m.emissive.setHSL(.53+.15*Math.sin(h*3+a),Math.max(0,.75*Math.sin(h*2+a)),.8);c(flood[0],0);c(flood[1],.6);J.material.color.setHSL((h*2)%1,.75,.8)}};
 const sign=new THREE.MeshBasicMaterial({map:canvasTex(1024,128,g=>{g.fillStyle='#1f4f86';g.fillRect(0,0,1024,128);g.fillStyle='#fff';g.font='900 84px "Noto Sans KR","Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('엑스포 남문광장',512,68)}),fog:false});
 two(s=>{for(const x of[-6,6]){const X=x*s,Z=14.2*s;I('box','#c9c3b4',1.5,.8,1.5,X,.4,Z);I('box','#6f9fbd',1.3,1.7,1.3,X,1.65,Z);I('box','#c98a5b',1.36,.16,1.36,X,2.55,Z);for(const a of[-.5,.5])for(const b of[-.5,.5])I('box','#6b5148',.16,3.6,.16,X+a,4.3,Z+b);for(let k=0;k<3;k++)for(const b of[-.5,.5])I('box','#7d6156',.1,1.5,.1,X,3.2+k*1.15,Z+b,0,k%2?.75:-.75)}
  I('box','#6b5148',13.4,.3,.3,0,6.1,13.65*s);I('box','#6b5148',13.4,.3,.3,0,6.1,14.75*s);for(let i=0;i<17;i++)for(const q of[-1,1])I('box','#d9cbb4',.22,.22,2.7,(i-8)*.86,7.05,(14.2+q*1.1)*s,0,0,q*.68*s);for(const q of[0,Math.PI]){const p=add(new THREE.PlaneGeometry(6.6,.82),sign,0,5.55,14.2*s+(q?-.62:.62),false);p.rotation.y=q}});box(6,14.2,1.5,6,1.5);box(-6,14.2,1.5,6,1.5);
 const plant=(x,z,w,d,c)=>two(s=>{I('box','#cfcabd',w,.72,d,x*s,.36,z*s);I('box','#4d8a3b',w-.3,.5,d-.3,x*s,.94,z*s);blobs.push([x*s,.94,z*s,w-.3,.5,d-.3,'#4d8a3b',1]);for(let i=0;i<w*d*1.6;i++)I('ball',c[i%c.length],.26,.26,.26,x*s+(rnd()-.5)*(w-.5),1.22,z*s+(rnd()-.5)*(d-.5),0,0,0,false)});
 for(const[x,z,w,d,c]of[[7.6,9.4,4.6,1.5,['#f05c86','#fff2f6']],[-9.6,8.2,1.5,4.4,['#ffd23c','#ff9d2e']],[19.4,9.6,1.5,5,['#b06be0','#f3e6ff']],[0,8.6,3,1.3,['#f0402f','#ffd23c']]]){plant(x,z,w,d,c);box(x,z,w,1.2,d)}
 two(s=>{const x=-16.6*s,z=12.4*s;I('box','#f4f1ea',3.4,2.5,2.8,x,1.25,z);I('box','#f0402f',3.9,.3,3.3,x,2.65,z);I('box','#7fc4e8',2.2,1,.1,x,1.55,z+1.42);I('box','#7fc4e8',2.2,1,.1,x,1.55,z-1.42);for(let i=0;i<5;i++)I('box',i%2?'#fff':'#f0402f',.44,.08,.8,x+(i-2)*.44,2.25,z+1.72*s,0,0,.35*s)});box(-16.6,12.4,3.6,2.8,3);
 two(s=>{I('box','#e0a24a',1.7,1.2,1.7,-13.4*s,.6,12.6*s);I('box','#c98a2e',1.74,.14,1.74,-13.4*s,1.16,12.6*s)});box(-13.4,12.6,1.7,1.25,1.7);
 const cart=(x,z,ry,c)=>two(s=>{const a=ry+(s<0?Math.PI:0),P=(dx,dy,dz,w,h,d,q,k='box',rz=0)=>I(k,q,w,h,d,x*s+dx*Math.cos(a)+dz*Math.sin(a),dy,z*s-dx*Math.sin(a)+dz*Math.cos(a),a,rz);P(0,.55,0,1.5,.16,2.5,c);P(0,.95,-.3,1.4,.16,.6,'#2b303b');P(0,1.3,-.62,1.4,.6,.12,'#2b303b');P(0,2.2,0,1.7,.1,2.4,c);for(const q of[-.75,.75])for(const r of[-1.05,1.05]){P(q,1.4,r,.08,1.6,.08,'#e9edf0');P(q*1.08,.36,r*.8,.72,.14,.72,'#22252e','cyl',Math.PI/2)}});
 cart(10.8,14.9,.3,'#f0402f');box(10.8,14.9,2,1.7,2.6);cart(-20.2,4.4,0,'#ffce1f');box(-20.2,4.4,1.7,1.7,2.6);cart(8.4,6.4,1.57,'#23a455');box(8.4,6.4,2.6,1.7,1.7);
 two(s=>{const x=19.6*s,z=17.6*s;for(const a of[-2,2])for(const b of[-2,2])I('cyl','#f2f4f6',.24,3.6,.24,x+a,1.8,z+b);const r=add(new THREE.ConeGeometry(3.7,1.7,4),'#ffffff',x,4.4,z);r.rotation.y=Math.PI/4});for(const a of[-2,2])for(const b of[-2,2])box(19.6+a,17.6+b,.3,3.6,.3);
 const tree=(x,z,h,c)=>{I('cyl','#6d4d33',.4,h*.5,.4,x,h*.25,z);for(let i=0;i<4;i++){const q=[h*(.42+rnd()*.14),h*(.4+rnd()*.12),h*(.42+rnd()*.14),x+(rnd()-.5)*h*.24,h*(.52+i*.12),z+(rnd()-.5)*h*.24];I('ball',c,...q,rnd()*3);const l=bag.balltrue.l;blobs.push([q[3],q[4],q[5],q[0],q[1],q[2],c,0,l[l.length-1]])}},GR=['#5f9a3f','#74ab45','#4d8638','#86b84e'];
 for(let z=-84;z<250;z+=7)for(const s of[-1,1])for(const x of[33,40]){if(s>0&&z>-62&&z<-36)continue;tree(s*x+(rnd()-.5)*1.5,z+(rnd()-.5)*2,6.4+rnd()*2.4,GR[Math.floor(rnd()*4)])}
 for(let z=-22;z<240;z+=z<22?11:26)for(const s of[-1,1]){I('cyl','#59616a',.24,10.4,.24,26*s,5.2,z);I('box','#59616a',1.7,.12,.12,25.4*s,10.2,z);L('box','#eef2f5','#fff3cf',.9,.2,.46,24.9*s,10.05,z);if(Math.abs(z)<24)for(const q of[-1,1])I('box',(z/11+q)%2?'#5b3f99':'#f3f1ea',.08,2.5,.95,26*s,5.4,z+q*.7)}
 for(const z of[-22,-17.5,-11,11,17.5,22])for(let i=0;i<20;i++){const x=-24.7+i*2.6,Y=t=>8.1+1.9*Math.pow(t/26,2);L('ball','#fff8e6','#ffc861',.26,.32,.26,x,Y(x)-.2,z);const a=Y(x-1.3),b=Y(x+1.3);I('box','#3a3f46',2.62,.03,.03,x,(a+b)/2,z,0,Math.atan2(b-a,2.6),0,false)}
 for(let z=-25;z<=25;z+=5)for(const s of[-1,1]){I('box','#e6cf9d',4.6,.07,3.9,29.4*s,4.3+(z/5%2?.25:0),z,0,.1*s,.06);for(const q of[-1.8,1.8])I('cyl','#59616a',.14,4.4,.14,31.4*s,2.2,z+q);I('box','#b99467',.7,.12,3.2,29.4*s,.55,z);I('box','#8d929a',.5,.5,.5,29.4*s,.25,z);if(night)L('box','','#ffb347',3.8,.05,.1,29.4*s,4.05,z)}
 {const m=new THREE.MeshBasicMaterial({map:canvasTex(1024,200,g=>{g.fillStyle=night?'#ffffff':'#fbfbf8';g.strokeStyle='#9aa4ad';g.lineWidth=6;g.font='900 168px "Trebuchet MS","Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';if(!night)g.strokeText('Daejeon is U',512,150,980);g.fillText('Daejeon is U',512,150,980)}),transparent:true,alphaTest:.3});two(s=>{const p=add(new THREE.PlaneGeometry(19,3.7),m,-13*s,2.5,-33*s,false);if(s<0)p.rotation.y=Math.PI;I('box','#e8eaea',19.6,.7,1.6,-13*s,.35,-33*s)})}
 {const m=flat(night?'#22344e':'#5b93b5',62,1200,88,-.1,0);if(GX)m.material=GX.water({color:night?'#22405a':'#3f7f96'})}for(const x of[55,121])flat('#c9bf9f',5,1200,x,-.09,0);
 {const Z=-49,n=34,gm={},gl=c=>gm[c]=gm[c]||lit3(new THREE.MeshBasicMaterial({color:c}));if(night)for(let i=0;i<26;i++)for(const q of[-5.6,5.6])L('box','','#ffcf7a',.6,.3,.2,40+i*4,3.6,-49+q);I('box','#d5d3cc',104,1.3,11,90,3.1,Z);for(const q of[-5.4,5.4])I('box','#f4f4f0',104,.9,.25,90,4.2,Z+q);for(const x of[62,76,100,114])I('cyl','#b9b6ad',4,3.2,4,x,1.2,Z);I('box','#b9b6ad',12,1.2,11,34,1.5,Z,0,.2);
  for(const[c,s]of[['#3576b8',1],['#dd7f6c',-1]]){const P=t=>v3(88-33*Math.cos(t*Math.PI),.5+43*Math.sin(t*Math.PI),Z+s*(8.5-17*t));for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n),m=a.clone().add(b).multiplyScalar(.5),q=a.distanceTo(b),o=add(CUBE,night?gl(s>0?'#58c4ff':'#ff6a52'):c,m.x,m.y,m.z);o.scale.set(1.9,1.9,q+.3);o.lookAt(b)}
   for(let i=4;i<n-3;i+=1){const a=P(i/n);if(a.y<6)continue;I('box','#dfe5ea',.1,a.y-3.8,.1,a.x,(a.y+3.8)/2,(a.z+Z)/2,0,0,Math.atan2(a.z-Z,a.y-3.8),false);if(night)for(let u=0;u<5;u++){const f=.12+u*.2;L('ball','','#bfe8ff',.34,.34,.34,a.x,3.8+(a.y-3.8)*f,Z+(a.z-Z)*f)}}}}
 for(const[x,z,w,h,c]of[[-150,-330,230,62,'#4f7c46'],[20,-380,300,80,'#577f4c'],[190,-340,220,56,'#4a7341'],[-300,-250,200,46,'#5d8650']]){const m=add(GEO.ball,std({color:c,flatShading:true},'leaf'),x,-6,z,false);m.scale.set(w,h*2,120)}
 I('box','#eceae6',42,20,24,-72,10,-122);I('box','#a8322c',17,19,20,-41,9.5,-124);L('ball','#c9d2d8','#ffffff',4.6,4.6,.8,-78,12.5,-109.8);for(let i=0;i<5;i++)L('box','#7f95a5','#ffce86',7,2.4,.3,-88+i*8,3,-109.8);
 for(let k=0;k<34;k++){const w=25-k*.16;I('box','#8aa3b8',w,3.4,w,-128,k*3.6+1.8,-176,k*.012,0,0,false);L('box','#d9e2e8',k>26?(k%2?'#c86bff':'#6d7dff'):'#ffb765',w+.3,.45,w+.3,-128,k*3.6+3.5,-176,k*.012)}
 for(let i=0;i<34;i++){const e=i<17,x=e?150+rnd()*70:-150+rnd()*300,z=e?-200+i*30:330+rnd()*60,h=26+rnd()*30;I('box',['#e9e4d8','#dfe3e6','#d8cfc0'][i%3],16,h,12,x,h/2,z,0,0,0,false);for(let k=1;k<h/4;k++)if(!night)I('box','#7f9bb0',16.2,1.2,12.2,x,k*4,z,0,0,0,false);else for(let q=0;q<5;q++)if(rnd()<.55)L('box','',rnd()<.7?'#ffd592':'#dfeaff',1.7,1.3,12.3,x-6+q*3,k*4,z)}
 {const t=canvasTex(night?2048:1024,night?1024:512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h*.52);if(night){a.addColorStop(0,'#070b1e');a.addColorStop(.6,'#141c3c');a.addColorStop(.88,'#2c2f55');a.addColorStop(1,'#5a4560');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=`rgba(255,255,${200+rnd()*55|0},${.25+rnd()*.7})`;const r=rnd()<.1?2.4:1.4;g.fillRect(rnd()*w,h*(.08+rnd()*.36),r,r)}const X=w*.66,Y=h*.27,m=g.createRadialGradient(X,Y,10,X,Y,70);m.addColorStop(0,'rgba(255,246,214,.5)');m.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=m;g.fillRect(X-70,Y-70,140,140);g.fillStyle='#fff6d8';g.beginPath();g.arc(X,Y,15,0,7);g.fill();return}a.addColorStop(0,'#3d86d3');a.addColorStop(.6,'#9bcbec');a.addColorStop(1,'#e6f1f5');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<20;i++){const x=rnd()*w,y=h*(.24+rnd()*.19),s=16+rnd()*26;for(let k=0;k<20;k++){const X=x+(rnd()-.5)*s*4,Y=y+(rnd()-.6)*s*.6,r=s*(.25+rnd()*.5),q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;for(const o of[-w,0,w]){g.save();g.translate(o,0);g.fillRect(X-r,Y-r,r*2,r*2);g.restore()}}}});G.add(PB&&!night?PB.sky('day',900,v3(-46,74,44)):new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false})));G.children[G.children.length-1].name='sky'}
 if(night){const m=add(new THREE.PlaneGeometry(64,64),new THREE.MeshBasicMaterial({map:canvasTex(256,256,g=>{const a=g.createRadialGradient(128,128,10,128,128,128);a.addColorStop(0,'#6b5330');a.addColorStop(.6,'#4a3518');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,256,256)}),transparent:true,opacity:GX?.4:1,blending:THREE.AdditiveBlending,depthWrite:false}),0,.03,0,false);m.rotation.x=-Math.PI/2}
 for(const n in bag){const{k,sh,l,lit,dusk}=bag[n],m=new THREE.InstancedMesh(GEO[k],lit?lit3(new THREE.MeshBasicMaterial()):bagMat(k),l.length);if(!lit)PB?.inst(m,l.map(q=>[q[0]]),k=='ball'?'leaf':k);l.forEach(([c,w,h,d,x,y,z,ry,rz,rx],i)=>{M4.position.set(x,y,z);M4.scale.set(w,h,d);M4.rotation.set(rx,ry,rz);M4.updateMatrix();m.setMatrixAt(i,M4.matrix);m.setColorAt(i,C.set(c));if(k=='ball')l[i].at=[m,i]});m.castShadow=sh;m.receiveShadow=true;m.frustumCulled=false;if(dusk)m.name='dusk';G.add(m)}
 G.children.forEach(m=>{m.updateMatrix();m.matrixAutoUpdate=false});play(0);expo={G,B,play,night,lamps:[-22,-11,0,11,22,48,74].flatMap(z=>[[24.9,z,15,9.8,22],[-24.9,z,15,9.8,22]]).concat([1,-1].flatMap(s=>[[0,7.4*s,0,2.2,11],[0,17.5*s,0,7.6,13],[12,11*s,0,8,14],[-12,11*s,0,8,14]]))};if(GX)GX.leaves(G,blobs,0,0)};
const buildExpo=()=>{HALF=24;SPAWN=20;BASE=0;zone=-1;const night=isNight();lightSet(night);if(expo&&expo.night!=night){scene.remove(expo.G);expo.G.traverse(o=>{if(o.geometry&&o.geometry!=CUBE)o.geometry.dispose()});expo=null}if(!expo)makeExpo(night);world=expo.G;world.position.set(0,0,0);scene.add(world);boxes=expo.B.map(b=>({...b}));scene.background=new THREE.Color(night?'#2c2f55':'#cfe4f0');scene.fog.color.set(night?'#262a4a':'#d6e6ee');scene.fog.near=170;scene.fog.far=900;cam.far=1200;
 sun.position.set(-46,74,44);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:220});sun.shadow.camera.updateProjectionMatrix();makeNav();
 mats.edge=mats.edge||new THREE.MeshBasicMaterial({map:canvasTex(8,64,g=>{const a=g.createLinearGradient(0,0,0,64);a.addColorStop(0,'rgba(70,190,255,0)');a.addColorStop(1,'rgba(70,190,255,.5)');g.fillStyle=a;g.fillRect(0,0,8,64)}),transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false});
 for(let i=0;i<4;i++){const a=i*Math.PI/2,l=cube(lootG,glow('#49beff'),HALF*2,.08,.14,Math.sin(a)*HALF,.06,Math.cos(a)*HALF,false);l.rotation.y=a;{const m=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,2.6),mats.edge);m.position.set(Math.sin(a)*HALF,1.3,Math.cos(a)*HALF);m.rotation.y=a;lootG.add(m)}}
 stock(930807)};
const stock=seed=>{const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,reach=flow(0,SPAWN),ok=[];for(let i=0;i<nav.n*nav.n;i++)if(reach[i]>=0){const x=(i%nav.n)-HALF+.5,z=Math.floor(i/nav.n)-HALF+.5;if(z>1&&z<HALF-2&&Math.abs(x)<HALF-2&&Math.hypot(x,z-SPAWN)>5)ok.push([x,z])}
 const pick=(gap,sky)=>{for(let g=gap;g>1;g--)for(let i=0;i<120;i++){const p=ok[Math.floor(rnd()*ok.length)];if([...loot,...pads].some(l=>Math.hypot(l.x-p[0],l.z-p[1])<g)||sky&&boxes.some(b=>Math.abs(b.x-p[0])<b.w/2+1.5&&Math.abs(b.z-p[1])<b.d/2+1.5))continue;return p}return ok[0]};
 for(const type of['ammo','ammo','ammo','heal','gun']){const[x,z]=pick(9);addLoot(type,x,z,0);addLoot(type,-x,-z,0)}if(pads.length)return;
 const[x,z]=pick(5,true);for(const s of[1,-1]){pads.push({x:x*s,z:z*s});cube(lootG,'#15181f',2,.1,2,x*s,.07,z*s);cube(lootG,glow('#ffd21f'),1.5,.12,1.5,x*s,.08,z*s,false)}};
let park=null;const buildPark=()=>{HALF=24;SPAWN=20;BASE=0;zone=-1;lightSet(true);if(!park)park=PK4.make({std:p=>std(p,'plain'),lit:lit3,cam,px:()=>R3.domElement.height});world=park.G;world.position.set(0,0,0);scene.add(world);boxes=park.B.map(b=>({...b}));pads=park.pads.map(p=>({...p}));
 scene.background=new THREE.Color('#1a1238');scene.fog.color.set('#2a1a4c');scene.fog.near=55;scene.fog.far=420;cam.far=1200;sun.position.set(-46,74,44);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:220});sun.shadow.camera.updateProjectionMatrix();makeNav();stock(20261231)};
const MAPS={block:['라이벌맵'],river:['은하리'],expo:['엑스포 광장'],...PK4?{park:['놀이공원']}:{}};

const PLAY=[['혼자 하기','컴퓨터와 대결'],['친구와 함께','온라인 대결'],['혼자 미션 깨기','은하리 탐험']];
const unitN=()=>S.unit==12?'전 단원 섞기':U[S.unit].n;
const segs=(k,a,s)=>`<div class="sg">${a.map(([v,n])=>`<button data-${k}="${v}" class="${v==s?'on':''}">${n}</button>`).join('')}</div>`;
const segN=()=>segs('np',[1,2,3,4,5].map(n=>[n,n+':'+n]),S.np),segMap=()=>segs('map',Object.entries(MAPS).map(([k,v])=>[k,v[0]]),S.map);
const rowMap=()=>`<div class="ro"><span>맵</span>${segMap()}</div>`;
V.duel=()=>{const p=S.pm;return`<h2><i>1</i>어떻게 놀까?</h2><div id="modes">${PLAY.map((x,i)=>`<button id="pl${i}" data-play="${i}" aria-pressed="${p==i}" class="${p==i?'on':''}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div><h2><i>2</i>어떤 문제로 할까?</h2><button id="pickq"><span><small>${pack().n}</small><b>${unitN()}</b></span><em>바꾸기</em></button><h2><i>3</i>${p==2?'어디로 갈까?':'몇 명이, 어디서 할까?'}</h2><div id="opt">${p==2?'<p>은하리 101동부터 108동까지 차례로 깨요. 시작을 누르고 동을 골라요.</p>':`<div class="ro"><span>인원</span>${segN()}</div>${rowMap()}${p?'':'<div class="ro lv"><span>실력</span>'+segs('d',DIFF.map((d,i)=>[i,d.n]),S.diff)+'</div>'}`}</div><button class="go" id="start">${p==2?'탐험 시작':p?'친구랑 '+S.np+':'+S.np+' 하기':S.np+':'+S.np+' 대결 시작'}</button>`};
const lobby=()=>`<h2>친구와 함께 하기</h2>${netErr?`<p class="note bad">${netErr}</p>`:''}<div class="line"><span>내 별명은 <b>${nickOf(S.nick)}</b></span><button id="${S.np>1?'tmnick':'nnick'}">다시 뽑기</button></div><div class="list two2"><div class="it mk"><strong>방 만들기</strong><div class="ro"><span>인원</span>${segN()}</div>${rowMap()}<div class="ro"><span>문제</span><b class="qn">${pack().n} · ${unitN()}</b><button data-qz="1">바꾸기</button></div><button class="go" id="${S.np>1?'tmroom':'nmake'}">${S.np}:${S.np} 방 만들기</button>${S.np>1?'<p>모자란 자리는 컴퓨터가 채워요.</p>':''}</div><div class="it mk"><strong>방 들어가기</strong><p>친구가 알려 준 방 번호를 넣어요. 인원과 맵은 방을 만든 친구가 골라요.</p><input id="ncode" inputmode="${isT()?'none':'numeric'}" autocomplete="off" maxlength="7" aria-label="방 번호 6자리" placeholder="방 번호 6자리"><div class="pad tc">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="x">지우기</button></div><button class="go" id="njoin">들어가기</button></div></div>`;
const quizList=()=>{const P=pack(),b=i=>`<button data-u="${i}" class="${S.unit==i?'on':''}">${i==12?'전 단원 섞기':U[i].n}<small>${i==12&&!S.star[12]?'챔피언전':stars(S.star[i])}</small></button>`,L=(a,z)=>`<div class="un">${U.slice(a,z).map((_,i)=>b(a+i)).join('')}</div>`;return`<div class="pk">${PACKS.map(p=>`<button data-pack="${p.id}" class="${S.pack==p.id?'on':''}">${p.n}</button>`).join('')}</div><div class="un">${b(12)}</div>${P.half?`<h3>1학기</h3>${L(0,P.half)}<h3>2학기</h3>${L(P.half)}`:L(0)}`};
let dlgK='',dlgB='';
const dlgMark=()=>{if(dlgK=='quiz')$('#dlb').innerHTML=quizList();const on=(q,f)=>document.querySelectorAll('#dls '+q).forEach(b=>b.classList.toggle('on',f(b.dataset)));on('[data-snd]',d=>(d.snd=='0')==S.mute);on('[data-map]',d=>d.map==S.map);on('[data-info]',d=>(d.info=='1')==!!window.INFO?.on);on('[data-lv]',d=>d.lv==S.lv);markCtl();markView();fsMark()};
const dlgOpen=(k,from)=>{dlgK=k;dlgB=from;$('#dlh').textContent=k=='quiz'?'어떤 문제로 할까?':'설정';$('#dlb').hidden=k!='quiz';$('#dls').hidden=k=='quiz';$('#rvib').hidden=!navigator.vibrate;$('#rinfo').hidden=!window.INFO;$('#dlg').hidden=false;dlgMark();$('#dlx').focus({preventScroll:true});$('#dlc').scrollTop=0};
const dlgShut=()=>{if($('#dlg').hidden)return;$('#dlg').hidden=true;dlgK='';dlgB&&$('#'+dlgB)?.focus({preventScroll:true})};
let mx=null;
const castK=()=>S.pm==2?1:S.np>1?3:S.pm==1?2:0;
const menuCast=()=>{const m=mode=='menu',p=castK();if(!mx){mx=[];const A=['#22252e','#e8c23a','#c96a2b','#5b3418'],F=['#2a1a12','#5b3418','#e8c23a','#6b6f78','#22252e'],W=['burst','rpg','xbow','bow','blaster'];const a=(p,n,c,h,st,an,gun,x,z,ry)=>{const g=avatar(c,h,st,an,gun);Object.assign(g,{pl:p,n,at:[x,z,ry],visible:false});scene.add(g);mx.push(g)};a(2,1,'#23a455','#22252e',1,0,'xbow',.85,0,-.28);for(let i=0;i<5;i++){const x=.62+i*.74,z=-i*.55;if(i)a(3,i+1,'#1479f0',A[i-1],i%4,0,W[i-1],-x,z,.32+i*.03);a(3,i+1,'#f0402f',F[i],i%4,1,W[(i+1)%5],x,z,-.32-i*.03)}}
 for(const g of mx)g.visible=m&&g.pl==p&&g.n<=S.np;if(S.map=='expo'&&expo){world.position.set(m&&p==1?17:0,0,m?-186:0);expo.play(clock)}if(S.map=='park'&&park){world.position.z=m?-20:0;park.play(clock,GX?GX.LEVEL:1)}};
const menuStep=()=>{const p=castK(),Z=14.6,r=$('#vs').getBoundingClientRect(),suit=SHIRT[S.shirt][3]?.55:0;mine.visible=true;foe.visible=p==0;vm.visible=false;
 mine.position.set([-.85,0,-.85,-.62][p],BASE,Z);mine.rotation.y=[.28,.12,.28,.3][p]+Math.sin(clock)*.06;foe.position.set(.85,BASE,Z);foe.rotation.y=-.28+Math.sin(clock+1)*.06;pose(mine,clock,0,false);pose(foe,clock,0,false);
 const wave=g=>{g.arms[0].rotation.x=-2.7;g.arms[0].rotation.z=.25+Math.sin(clock*5)*.22};mine.arms[0].rotation.z=0;if(p==1||p==2)wave(mine);
 mx.forEach((g,i)=>{if(!g.visible)return;g.position.set(g.at[0],BASE,Z+g.at[1]);g.rotation.y=g.at[2]+Math.sin(clock+i)*.05;pose(g,clock+i,0,false);if(p==2)wave(g)});
 if(r.width>9&&r.height>9){const a=r.width/r.height,t=Math.min(.45,54/r.height),b=r.height<150?1.05:2.5+suit,h=Math.max(b/(1-t),[3.2,2,3.4,2+S.np*1.42][p]/a),D=5;cam.setViewOffset(r.width,r.height,-r.left,-r.top,innerWidth,innerHeight);cam.fov=Math.atan(h/2/D)*360/Math.PI;const y=2.32+suit+t*h+Math.max(0,h*(1-t)-b)*.4-h/2+BASE;cam.position.set(Math.sin(clock*.3)*.2,y+.25,Z+D);cam.lookAt(0,y,Z)}};

const show=(v=view)=>{if(N&&!M&&v!='net')netClose();if(T&&!M&&v!='team')tClose();const hm=v=='duel';if(view!=v)dlgShut();view=v;$('#home').hidden=!hm;$('#sheet').hidden=hm;$('#sheet').innerHTML=$('#home').innerHTML='';$(hm?'#home':'#sheet').innerHTML=V[v]();document.querySelectorAll('canvas.sw').forEach(e=>{const x=e.getContext('2d');x.fillStyle=e.dataset.c;x.fillRect(0,0,34,34)});$('#sheet').classList.toggle('full',v!='duel');$('#menu').classList.toggle('sub',!hm);$('#vs').innerHTML=`<p>${['라이벌: '+rvn(),'101동부터 미션을 깨요','방 번호로 친구와 만나요',S.pm?'친구들과 편을 나눠 겨뤄요':'컴퓨터 친구들과 한 팀이 돼요'][castK()]}</p>`;$('#rk').textContent=rank()+' · '+S.rp+'점';$('#coin').textContent=S.coin+' 코인';$('#back').hidden=!/^(tour|net|team)$/.test(v);document.querySelectorAll('#tabs button').forEach(b=>{const o=b.dataset.v==v||b.dataset.v=='duel'&&!$('#back').hidden;b.classList.toggle('on',o);b.setAttribute('aria-current',o?'page':'false')});if(!$('#dlg').hidden)dlgMark();markCtl()};
const isT=()=>document.body.classList.contains('touch');
const TOUR=[
 {n:'첫걸음',i:'수정',g:'빛나는 수정까지 걸어가요',t:'빛기둥이 솟은 <b>수정 3개</b>를 찾아가요. 수정에 닿으면 문제가 나와요. 맞히면 내 거예요!',k:()=>isT()?'왼쪽 아래를 누르고 밀면 걷고, 빈 화면을 밀면 둘러봐요.':'W A S D로 걷고, 마우스로 둘러봐요.'},
 {n:'껑충 점프',i:'수정',g:'계단을 뛰어올라 수정을 잡아요',t:'이번에는 수정이 <b>높은 계단 위</b>에 있어요. 계단을 하나씩 뛰어올라요.',k:()=>isT()?'걸으면서 위 화살표 버튼을 누르면 앞으로 뛰어요.':'걸으면서 스페이스를 누르면 앞으로 뛰어요.'},
 {n:'정답 사격',i:'과녁',g:'정답 번호 과녁을 쏴요',t:'문제를 읽고 <b>정답 번호가 적힌 과녁</b>을 쏘아 맞혀요. 세 문제예요.',k:()=>isT()?'가운데 점을 과녁에 맞추고 빨간 발사 버튼을 눌러요.':'가운데 점을 과녁에 맞추고 왼쪽 클릭! 오른쪽 클릭은 확대예요.'},
 {n:'번개 돌진',i:'빛 구슬',g:'시간 안에 빛 구슬을 따라가요',t:'<b>빛 구슬 6개</b>가 차례로 나타나요. 45초 안에 모두 잡아요. 문제를 푸는 동안에는 시간이 멈추고, 맞히면 5초를 더 줘요.',k:()=>isT()?'겹화살표 버튼을 누르면 앞으로 번개처럼 돌진해요.':'Shift를 누르면 앞으로 번개처럼 돌진해요.'},
 {n:'보급 상자',i:'상자',g:'보급 상자를 모두 열어요',t:'<b>보급 상자 3개</b>를 열어 무기와 탄약을 챙겨요. 그다음 <b>순찰 로봇</b>이 나타나면 물리쳐요!',k:()=>'빨간 빛은 체력, 노란 빛은 탄약, 파란 빛은 새 무기예요.'},
 {n:'정답 문',i:'문',g:'정답 번호 문으로 들어가요',t:'단지에 <b>번호가 적힌 문 4개</b>가 열렸어요. 문제를 읽고 정답 문으로 뛰어들어요. 세 번 성공하면 통과!',k:()=>'틀린 문으로 들어가면 체력이 '+MISS+'% 줄어요.'},
 {n:'하늘 점프맵',i:'깃발',g:'발판을 뛰어올라 깃발까지',t:'공중에 뜬 <b>발판</b>을 타고 올라가요. 깃발에서 문제를 맞히면 다음 발판이 나타나요. 떨어지면 마지막 깃발에서 다시!',k:()=>'발판 끝에서 점프하면 더 멀리 가요. 아래를 보며 천천히!'},
 {n:'대장전',i:'열쇠',g:'열쇠를 찾아 보호막을 깨요',t:'마지막 동에는 <b>거대한 라이벌</b>이 기다려요. <b>열쇠</b>를 찾아 문제를 맞히면 보호막이 깨져요. 그때 마구 쏴요! 보호막은 세 번 생겨요.',k:()=>'멈춰 있으면 맞기 쉬워요. 계속 움직이면서 싸워요.'}];
const TC=['#d8342a','#1c6fd6','#1b8a43','#8440cc'];
const tourOf=()=>own(S.tour,S.pack)&&Array.isArray(S.tour[S.pack])?S.tour[S.pack]:[];
const st3=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const dong=k=>'10'+(k+1)+'동';
V.tour=()=>{const a=tourOf(),nx=TOUR.findIndex((_,i)=>!a[i]);return`<h2>은하리 탐험</h2><p class="lab">혼자서 하는 모험이에요. 101동부터 미션을 깨면 다음 동이 열려요.${nx<0?' <b>8개 동을 모두 깼어요. 은하리 지킴이!</b>':''}</p>${rmPick()}<div id="units" class="tour">${TOUR.map((t,i)=>`<button data-tour="${i}" class="${nx==i?'on':''}"${i&&!a[i-1]?' disabled':''}>${dong(i)} · ${t.n}<small>${a[i]?st3(a[i]):i&&!a[i-1]?'잠김':'도전!'}</small></button>`).join('')}</div>`};
const stFree=(x,z,r,lo,hi)=>!boxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r&&b.h>lo&&(b.y0||0)<hi);
const stSpots=(n,{from=me,gap=8,r=1,min=7,max=99,hi=4}={})=>{const f=flow(from.x,from.z),ok=[],out=[];
 for(let i=0;i<nav.n*nav.n;i++){const x=(i%nav.n)-HALF+.5,z=Math.floor(i/nav.n)-HALF+.5;if(f[i]>=0&&Math.max(Math.abs(x),Math.abs(z))<HALF-1.5-r&&stFree(x,z,r,.4,hi))ok.push([x,z,f[i]])}
 for(let k=0;out.length<n&&k<14;k++)for(const p of mix(ok)){if(out.length>=n)break;if(p[2]<min-k&&k<min-2||p[2]>max+k*3||[...out,...M.story.th.filter(t=>t.on)].some(o=>Math.hypot((o.x??o[0])-p[0],(o.z??o[1])-p[1])<Math.max(3,gap-k*.6))||loot.some(l=>Math.hypot(l.x-p[0],l.z-p[1])<2.2))continue;out.push(p)}
 while(out.length<n)out.push(ok[0]||[0,SPAWN-3,3]);return out};
const stNum=(i,s)=>{const k='num'+i;mats[k]=mats[k]||new THREE.SpriteMaterial({map:canvasTex(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle=TC[i];g.fillRect(9,9,110,110);g.fillStyle='#fff';g.font='900 92px "Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,64,70)}),fog:false});const m=new THREE.Sprite(mats[k]);m.scale.set(s,s,1);return m};
const stAdd=(x,y,z,o)=>{const g=new THREE.Group();g.position.set(x,y,z);M.story.G.add(g);const t={x,y,z,g,on:true,off:0,r:1.3,...o};M.story.th.push(t);return t};
const stGem=(x,y,z,c,fn,o)=>{const t=stAdd(x,y,z,{fn,c,...o}),k='beam'+c;mats[k]=mats[k]||new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false,fog:false});cube(t.g,mats[k],.5,9,.5,0,4.6,0,false);cube(t.g,glow(c),1.3,.05,1.3,0,.06,0,false);
 const m=t.m=new THREE.Mesh(new THREE.OctahedronGeometry(.48),mat(c));m.scale.y=1.35;m.position.y=1.15;m.castShadow=true;t.g.add(m);
 if(o?.sh){t.g.remove(m);t.m=new THREE.Group();t.m.position.y=1.15;t.g.add(t.m);if(o.sh=='flag'){cube(t.m,'#ffffff',.09,2.2,.09,0,0,0);cube(t.m,'#f0402f',.95,.6,.06,.5,.75,0)}else{for(const[w,h,x,y]of[[.5,.14,-.4,.2],[.5,.14,-.4,-.2],[.14,.5,-.6,0],[.14,.5,-.2,0],[.8,.14,.25,0],[.12,.3,.4,-.18],[.12,.3,.6,-.18]])cube(t.m,c,w,h,.14,x,y,0)}}
 return t};
const stBlock=(x,z,w,top,y0,c)=>{cube(M.story.G,c,w,top-y0,w,x,(top+y0)/2,z);cube(M.story.G,glow('#ffffff'),w+.04,.06,w+.04,x,top-.05,z,false);boxes.push({x,z,w,d:w,h:top,y0})};
const stGoal=h=>{const e=$('#goal');e.innerHTML=h;e.hidden=!h};
const stStop=()=>{unlock();firing=zoom=touch.fire=false;for(const k in key)key[k]=false};
const stCard=(head,body,btn,bad)=>{stStop();$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true"><header class="big${bad?' r':''}">${head}</header><section>${body}<div class="line"><button class="go" id="ready" style="margin:0">${btn}</button><button id="quit">그만하기</button></div></section></div>`;$('#ov').scrollTop=0;holdOv(1).then(ok=>ok&&$('#ready')?.focus());
 return new Promise(r=>M.ready=()=>{$('#ov').hidden=true;$('#ov').innerHTML='';r()})};
const stBack=msg=>{const m=M;mode='count';lock();say(msg,700);wait(700).then(()=>{if(M===m&&mode=='count')enter()})};
const stAsk=async(t,right)=>{const m=M,s=M.story;mode='quiz';const ok=await askQ(nextQ(),{head:`${dong(s.k)} · ${TOUR[s.k].n}`});if(M!==m)return;
 if(!ok){s.bad++;t.off=2.5;hud();return stBack('다시 도전!')}
 t.on=t.g.visible=false;burst(v3(t.x,t.y+1.2,t.z),t.c||'#ffd21f',22,5);s.got++;const msg=right?.(t);hud();if(s.got>=s.need&&!s.more)return stClear();stBack(msg||'정답!')};
const stShort=()=>{let best,l=1e9;for(let i=0;i<15&&l>70;i++){const q=nextQ(),n=(q.q+q.c.join('')).replace(/<[^>]*>/g,'').length+(q.fig?150:0);if(n<l){l=n;best=q}}return best};
const stOpt=(q,x)=>fmt(x)+(q.u&&/\d/.test(x)?' '+q.u:'');
const stNew=async()=>{const m=M,s=M.story,q=s.q=stShort();mode='quiz';const o=`<div class="gq">${q.c.map((x,i)=>`<span style="background:${TC[i]}"><b>${i+1}</b>${stOpt(q,x)}</span>`).join('')}</div>`;
 stGoal(`<div class="gt">${fmt(q.q)}</div>${o}`);await stCard(`문제 ${s.got+1} / ${s.need}`,`<div class="row"><p id="q">${fmt(q.q)}</p><div class="fig">${q.fig||''}</div></div>${o}`,s.tg?'과녁 쏘러 가기':'문 찾으러 가기');if(M!==m)return;
 M.ammo=Math.max(M.ammo,GUNS[gunNow()].ammo*2);hud();stBack('출발!')};
const stPick=async i=>{const m=M,s=M.story,q=s.q,ok=q.c[i]===q.a,B=book(q),r=B.stat[q.ui]=B.stat[q.ui]||[0,0];mode='quiz';clearFx();r[1]++;M.n++;
 if(ok){r[0]++;M.ok++;M.coin+=5;S.coin+=5;s.got++;snd.ok();PT?.right(true);say('정답!',800)}else{s.bad++;B.wrong.push(q);B.wrong=B.wrong.slice(-40);me.hp=Math.max(1,me.hp-MISS);buzz(120);snd.no();say('아까워요!',800)}
 save();hud();await wait(900);if(M!==m)return;if(s.got>=s.need)return stClear();
 if(!ok){await stCard(`정답은 ${q.c.indexOf(q.a)+1}번`,`<div class="note bad"><b>${stOpt(q,q.a)}</b>${fmt(q.e)}</div><p class="miss">체력이 ${MISS}% 줄었어요. 지금 체력 ${Math.ceil(me.hp)}</p>`,'알겠어!',1);if(M!==m)return}
 stNew()};
const stFoe=(big,hp,D)=>{const s=M.story,[x,z]=stSpots(1,{min:15,r:big,hi:5})[0];Object.assign(bot,{x,y:0,z,vy:0,hp:100,think:0,fire:2,s:1,f:1,ammo:BOT_AMMO,dry:0,det:0,side:1});M.D=D;M.big=big;s.k2=100/hp;s.floor=0;s.foe=true;foe.visible=true;foe.scale.setScalar(big);foe.position.set(x,0,z);document.body.classList.add('stf')};
const stKey=()=>{const s=M.story;s.sh=true;s.ball.visible=true;stGoal(TOUR[7].g);const[x,z]=stSpots(1,{min:6,max:26})[0];stGem(x,0,z,'#ffd21f',t=>stAsk(t,()=>{s.sh=s.ball.visible=false;s.floor=[67,34,0][s.got-1];M.ammo=full();me.hp=Math.min(100,me.hp+15);stGoal('지금이에요! 라이벌을 쏴요');return'보호막이 깨졌다!'}),{sh:'key'})};
const stHit=d=>{const s=M.story;if(!s.foe)return 0;if(s.sh){mark('보호막');beep(300,.06);return 0}return Math.min(d*s.k2,bot.hp-s.floor)};
const stClimb=n=>{for(let a=0;a<240;a++){const[x0,z0]=stSpots(1,{min:4,max:40,r:2.7})[0],P=[{x:x0,z:z0,w:2.4,y:1.2}];let g=Math.random()*7;
 for(let i=1;i<n;i++){let hit=null;for(let t=0;t<16&&!hit;t++){const b=g+(Math.random()-.5)*(t<8?1.6:4),w=i%4==3?3:2.1,l=P[i-1],d=(l.w+w)/2+1.15,p={x:l.x+Math.cos(b)*d,z:l.z+Math.sin(b)*d,w,y:l.y+.85};
   if(Math.max(Math.abs(p.x),Math.abs(p.z))>HALF-2.5||!stFree(p.x,p.z,w/2+.9,p.y-.6,p.y+3.4)||!stFree((p.x+l.x)/2,(p.z+l.z)/2,.9,l.y-.3,p.y+3.4)||P.some((o,j)=>j<i-1&&p.y-o.y<3.8&&Math.hypot(o.x-p.x,o.z-p.z)<(o.w+w)/2+1))continue;hit=p;g=b}
  if(!hit)break;P.push(hit)}
 if(P.length==n)return P}return null};
const stSeg=()=>{const s=M.story,k=s.got*4;s.P.slice(k,k+4).forEach((p,i)=>stBlock(p.x,p.z,p.w,p.y,p.y-.45,['#f28a1a','#1479f0','#23a455','#ffce1f'][i]));const p=s.P[k+3];if(p)stGem(p.x,p.y,p.z,'#ffd21f',t=>stAsk(t,()=>{s.cp=p;if(s.got<s.need)stSeg();return s.got<s.need?'다음 발판 등장!':''}),{r:1.1,sh:'flag'})};
const SETUP=[
 ()=>{for(const[x,z]of stSpots(3,{min:8,max:30,gap:9}))stGem(x,0,z,'#3fd0ff',t=>stAsk(t))},
 ()=>{const p=stSpots(3,{min:7,max:45,gap:9,r:3,hi:7});p.forEach(([x,z],i)=>{for(let j=0;j<=i;j++)stBlock(x+(j-i/2)*1.8,z,1.8,(j+1)*1.2,0,['#f28a1a','#1479f0','#23a455'][j]);stGem(x+i/2*1.8,(i+1)*1.2,z,'#ff6fb0',t=>stAsk(t),{r:1.1})})},
 ()=>{const s=M.story,e=v3(0,1.62,SPAWN),f=flow(0,SPAWN),c=[],out=[];s.tg=true;document.body.classList.add('stq');
  for(let i=0;i<nav.n*nav.n;i++){const x=(i%nav.n)-HALF+.5,z=Math.floor(i/nav.n)-HALF+.5,d=v3(x,2,z).sub(e),L=d.length();if(f[i]>=0&&L>7&&L<19&&stFree(x,z,1,.4,3.4)&&rayWorld(e,d.normalize())>L+.6)c.push([x,z])}
  for(let k=0;out.length<4&&k<12;k++)for(const p of mix(c)){if(out.length>3)break;const a=Math.atan2(p[0],SPAWN-p[1]);if(Math.abs(a)>.5+k*.15||out.some(o=>Math.abs(Math.atan2(o[0],SPAWN-o[1])-a)<.3-k*.015||Math.hypot(o[0]-p[0],o[1]-p[1])<2.6))continue;out.push(p)}
  if(out.length<4)out.push(...stSpots(4-out.length,{min:6,max:18,gap:4}));out.sort((a,b)=>Math.atan2(a[0],SPAWN-a[1])-Math.atan2(b[0],SPAWN-b[1]));
  out.forEach(([x,z],i)=>{const t=stAdd(x,0,z,{r:0,i,h:2});cube(t.g,'#5b6475',.14,1.3,.14,0,.65,0);cube(t.g,'#3c4452',.9,.1,.9,0,.05,0);t.m=stNum(i,1.8);t.m.position.y=2;t.g.add(t.m)});stNew();return true},
 ()=>{const s=M.story;s.need=6;s.time=45;const next=()=>{const[x,z]=stSpots(1,{min:9,max:20})[0];stGem(x,0,z,'#ffd21f',t=>{const go=()=>{if(s.got<s.need)next()};if(s.got%2)return stAsk(t,()=>{s.time+=5;go();return'5초 추가!'});t.on=t.g.visible=false;burst(v3(x,1.2,z),t.c,18,5);beep(620,.08);beep(930,.12,'square',.08);s.got++;hud();go()})};next();
  s.tick=dt=>{const a=Math.ceil(s.time);s.time-=dt;if(s.time<=0)return stFail('시간이 다 됐어요!');if(Math.ceil(s.time)!=a){hud();if(s.time<6)snd.tick()}}},
 ()=>{const s=M.story;s.more=true;s.gun=true;stSpots(3,{min:8,max:34,gap:9}).forEach(([x,z],i)=>{const t=stGem(x,0,z,['#4fd0ff','#ffd21f','#ff5a4a'][i],t=>stAsk(t,()=>{let r;if(i==0){M.gun=M.got=otherGun({gun:gunNow()});M.ammo=GUNS[M.gun].ammo*2;makeVm();vm.visible=true;r=GUNS[M.gun].n+' 획득!'}else if(i==1){M.ammo=full();r='탄약 가득!'}else{M.item='power';me.hp=100;r='체력 가득! 공격력 강화!'}
   if(s.got==3){foe.parent.remove(foe);foe=avatar('#8a94a6','#39414f',3,1);scene.add(foe);stFoe(1.15,110,{sp:3,every:1.35,lead:.3,err:.085,shot:20,dmg:5});stGoal('순찰 로봇을 물리쳐요!');r='순찰 로봇 등장!'}return r}));t.g.remove(t.m);t.m=new THREE.Group();t.m.position.y=.75;t.g.add(t.m);cube(t.m,'#8a5a2b',1,.75,.8,0,0,0);cube(t.m,t.c,1.04,.16,.84,0,.2,0,false);cube(t.m,'#ffe08a',.2,.24,.06,0,.08,.42,false)})},
 ()=>{stSpots(4,{min:7,max:40,gap:9,r:1.7}).forEach(([x,z],i)=>{const t=stAdd(x,0,z,{r:1.1,i,gate:1,fn:t=>stPick(t.i)}),c=TC[i];for(const e of[-1.35,1.35]){for(const f of[-1.35,1.35])cube(t.g,c,.4,3,.4,e,1.5,f);cube(t.g,c,3.1,.4,.4,0,3.1,e);cube(t.g,c,.4,.4,3.1,e,3.1,0)}cube(t.g,glow(c),1.9,.05,1.9,0,.06,0,false);t.m=stNum(i,1.7);t.m.position.y=4.3;t.g.add(t.m)});stNew();return true},
 ()=>{const s=M.story;s.P=stClimb(12)||stClimb(12)||stClimb(8);s.need=s.P?s.P.length/4:3;if(!s.P)return SETUP[1]();stSeg();s.tick=()=>{if(s.cp&&me.y<s.cp.y-2.6){Object.assign(me,{x:s.cp.x,y:s.cp.y+.05,z:s.cp.z,vy:0,dash:0});snd.lose();say('깃발에서 다시!',900)}}},
 ()=>{const s=M.story;s.more=true;s.gun=true;stFoe(1.75,175,{sp:3.1,every:1.15,lead:.4,err:.07,shot:21,dmg:7});mats.ball=mats.ball||new THREE.MeshBasicMaterial({color:'#58c8ff',transparent:true,opacity:.3,depthWrite:false});s.ball=new THREE.Mesh(new THREE.SphereGeometry(2.4,20,14),mats.ball);s.G.add(s.ball);stKey();
  s.tick=()=>{s.ball.position.set(bot.x,bot.y+1.8,bot.z);if(!s.sh&&s.floor>0&&bot.hp<=s.floor+.01){bot.hp=s.floor;clearFx();say('보호막이 다시 생겼다!',1100);stKey();hud()}}}];
const stScore=()=>{const s=M.story,t=TOUR[s.k];return`${s.got} / ${s.need}<small>${s.time!=null?'남은 시간 '+Math.max(0,Math.ceil(s.time))+'초':s.foe?(s.k==7?(s.sh?'보호막 켜짐':'보호막 꺼짐'):'로봇 출동'):t.i+' '+s.got+'개'}</small>`};
const stGuide=()=>{const s=M.story;if(mode!='fight')return false;if(s.gun&&M.ammo<=GUNS[gunNow()].ammo*.35)return false;const e=$('#find'),l=s.th.filter(t=>t.on&&t.r&&!t.gate).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))[0]||s.foe&&bot;
 e.hidden=!l;if(!l)return true;const a=Math.atan2(l.x-me.x,-(l.z-me.z))+me.yaw;e.firstElementChild.style.transform=`rotate(${a}rad)`;e.lastElementChild.textContent=`${l==bot?rname():TOUR[s.k].i} ${Math.round(Math.hypot(l.x-me.x,l.z-me.z))}m`;return true};
const stStep=dt=>{const s=M.story,m=M,off=()=>M!==m||mode!='fight';
 for(const t of s.th)if(t.on&&t.m){if(t.i==null)t.m.rotation.y=clock*1.8;else if(s.tg&&s.got==2)t.m.position.y=t.h=2+Math.sin(clock*1.7+t.i*1.6)*.6}
 if(s.foe){stepBot(dt);foe.scale.multiplyScalar(M.big);if(off())return}
 if(s.tg)for(const b of shots){const L=(b.sp||b.g.speed)*dt,w=rayWorld(b.p,b.d);for(const t of s.th)if(slab(b.p,b.d,{x:t.x-.85,y:t.h-.85,z:t.z-.85},{x:t.x+.85,y:t.h+.85,z:t.z+.85})<=Math.min(L,w)){burst(v3(t.x,t.h,t.z),TC[t.i],18,5);return stPick(t.i)}}
 stepShots(dt);if(off())return;stepLoot(dt);s.tick?.(dt);if(off())return;
 for(const t of s.th){if(!t.on||!t.r)continue;t.off-=dt;if(Math.hypot(me.x-t.x,me.z-t.z)<t.r&&Math.abs(me.y-t.y)<1.5){if(t.off<=0&&!(t.gate&&t.in)){t.in=true;t.fn(t);return}t.in=true}else t.in=false}};
const stClean=()=>{const s=M?.story;if(!s)return;scene.remove(s.G);stGoal('');document.body.classList.remove('st','stq','stf');foe.scale.setScalar(1)};
const stBtn=(k,t,go)=>`<button${go?' class="go" style="margin:0"':''} data-tour="${k}">${t}</button>`;
const stFail=why=>{const s=M.story;mode='end';stStop();clearFx();snd.lose();$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big r">${why}</header><section><p>괜찮아요. 한 번 더 하면 할 수 있어요!</p><div class="line">${stBtn(s.k,'다시 도전',1)}<button id="quit">동 고르기</button></div></section></div>`;holdOv(1)};
const stEnd=async win=>{const m=M;mode='over';firing=zoom=false;if(win){PT?.ko(v3(bot.x,bot.y+1.2,bot.z),'#ffb01f');burst(v3(bot.x,bot.y+1.5,bot.z),'#ffd21f',50,7);foe.visible=false;snd.win();say('승리!',1300)}else{snd.lose();say('앗!',1300)}await wait(1500);if(M===m)win?stClear():stFail('체력이 다 됐어요!')};
const stClear=()=>{const s=M.story,k=s.k,n=s.bad?s.bad<3?2:1:3,a=[...tourOf()],first=!a[k],all=first&&TOUR.every((_,i)=>i==k||a[i]),c=(first?20:5)+(all?100:0);a[k]=Math.max(a[k]||0,n);S.tour={...S.tour,[S.pack]:a};S.coin+=c;M.coin+=c;save();
 mode='end';stStop();clearFx();snd.win();$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big">${dong(k)} 미션 성공!</header><section><p class="big stars" aria-label="별 ${n}개">${st3(n)}</p>${M.fmsg?`<p class="fm"></p>`:''}<p>문제 ${M.n}개 중 <b>${M.ok}개 정답</b> · 코인 ${M.coin}개 획득${all?'<br><b>8개 동을 모두 깼어요! 이제 은하리 지킴이예요.</b> 보너스 100코인!':first&&k<7?`<br>${dong(k+1)}이 열렸어요.`:''}</p><div class="line">${k<7?stBtn(k+1,dong(k+1)+'으로 가기',1):''}${stBtn(k,'한 번 더')}<button id="quit">동 고르기</button></div></section></div>`;holdOv(1).then(ok=>ok&&$('#ov .go')?.focus())};
const tourGo=async k=>{if(!int(k,0,7)||k&&!tourOf()[k-1])return;const back=M?.story?.back||S.map;stClean();clearFx();count1('play');S.map='river';setUnit(S.unit);setZone(k);resetLoot();prep();
 M={a:0,b:0,bag:[],again:[],n:0,ok:0,coin:0,round:1,seg:0,time:0,gun:null,item:null,ammo:GUNS[S.gun].ammo*2,big:1,story:{k,back,got:0,need:3,bad:0,th:[],G:new THREE.Group()}};const m=M,s=M.story,t=TOUR[k];scene.add(s.G);makeVm();
 if(![2,4,7].includes(k)){for(const l of loot)lootG.remove(l.g);loot=[]}
 Object.assign(me,{x:0,y:BASE,z:SPAWN,vy:0,vx:0,vz:0,yaw:0,pitch:0,hp:100,cool:0,dash:0,dcd:0});Object.assign(bot,{x:0,y:-99,z:0,hp:100});foe.visible=mine.visible=false;document.body.classList.add('st');$('#menu').hidden=true;$('#hud').hidden=true;mode='end';
 wide();await mapTour(k);if(M!==m)return;await stCard(`${dong(k)} · ${t.n}`,`<p>${t.t}</p><p class="note"><b>조작</b>${t.k()}</p><p class="lab">문제: ${pack().n} · ${rmUnit(pack(),S.unit)}</p>`,'미션 시작');if(M!==m)return;
 mode='count';$('#hud').hidden=false;$('#rn').textContent=k==4?'순찰 로봇':rname();stGoal(t.g);const self=SETUP[k]();hud();if(!self){lock();say(placeName(),1000);await wait(1000);if(M===m&&mode=='count')enter()}};

const FTIME=300,FQ=7,FTOP=34,FDX=1.2,FDY=1.5,FAT=[10,20,30,34];
const FLAB=['출발 문제 1 / 3','출발 문제 2 / 3','출발 문제 3 / 3','10층 문제','20층 문제','30층 문제','34층 마지막 문제'];
let FN=null,fsc=null,fcam=null;
const finCap=q=>q<3?0:FAT[Math.min(q-3,3)],finFl=s=>Math.max(1,s);
const finScene=()=>{fsc=new THREE.Scene();fsc.background=new THREE.Color('#7cc8fb');fsc.fog=GX?GX.fog('#bfe5ff',110):new THREE.Fog('#bfe5ff',40,110);fcam=new THREE.PerspectiveCamera(46,1,.1,220);
 fsc.add(new THREE.HemisphereLight('#ffffff','#a9bccb',PB?.05:.8));const s=fsc.sun=new THREE.DirectionalLight('#fff4dc',PB?1:.55);PB?.addScene(fsc);s.castShadow=true;s.shadow.mapSize.set(1024,1024);Object.assign(s.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:50});s.shadow.bias=-.001;fsc.add(s,s.target);
 cube(fsc,'#7fbf5f',90,.4,60,0,-.6,0);cube(fsc,'#c9b79a',26,.12,7,0,-.4,2,false);
 const H=FTOP*FDY+3,t=tile(canvasTex(256,64,g=>{g.fillStyle='#efe7d8';g.fillRect(0,0,256,64);g.fillStyle='#d9cdb8';g.fillRect(0,58,256,6);for(let i=0;i<4;i++){g.fillStyle='#ffffff';g.fillRect(12+i*64,10,40,40);g.fillStyle=i%3?'#7fa8c9':'#a9cbe2';g.fillRect(15+i*64,13,16,34);g.fillRect(33+i*64,13,16,34)}}));t.repeat.set(3,H/FDY);
 const w=new THREE.Mesh(new THREE.BoxGeometry(17,H,3),std({map:t},'wall'));w.position.set(0,H/2-.4,-3.4);w.receiveShadow=true;fsc.add(w);cube(fsc,'#b9614a',17.6,.7,3.6,0,H-.1,-3.4,false);for(const x of[-8.2,8.2])cube(fsc,'#c9785c',.9,H,3.3,x,H/2-.4,-3.3,false);
 for(const[x,z,h]of[[-22,-26,44],[-32,-34,56],[21,-28,50],[32,-36,38]]){const b=new THREE.Mesh(CUBE,mat('#e4dccb'));b.scale.set(9,h,6);b.position.set(x,h/2,z);fsc.add(b);for(let k=2;k<h;k+=3)cube(fsc,'#8fb0c9',9.05,1,5,x,k,z+.6,false)}
 for(const[x,y,z,k]of[[-13,12,-20,3],[14,22,-24,4],[-15,34,-22,3.4],[13,46,-20,3],[-12,56,-24,4]]){cube(fsc,'#ffffff',k*2,k*.6,k,x,y,z,false);cube(fsc,'#ffffff',k*1.1,k*.6,k*.8,x+k*.2,y+k*.45,z,false)}
 for(const x of[-11,-9,10,12]){cube(fsc,'#7a5433',.4,1.6,.4,x,.4,-1);cube(fsc,'#4f9a4a',2,1.8,2,x,2,-1)}};
const finQs=()=>{const has=new Set();return Array.from({length:FQ},()=>{let b,l=1e9;for(let i=0;i<14&&l>80;i++){const q=nextQ(),n=(q.q+q.c.join('')).replace(/<[^>]*>/g,'').length+(q.fig?200:0)+(has.has(q.q)?1000:0);if(n<l){l=n;b=q}}has.add(b.q);return{k:S.pack,u:b.ui,g:b.gi,s:b.sd}})};
const finWay=sd=>seeded(sd,()=>{const d=[];let x=0,k=Math.random()<.5?-1:1;for(let i=0;i<FTOP;i++){if(Math.random()<.45)k=-k;if(Math.abs(x+k)>3)k=-k;x+=k;d.push(k)}return d});
const finPos=(p,v)=>{const f=FN,a=Math.max(0,Math.min(FTOP,Math.floor(v))),b=Math.min(FTOP,a+1),u=v-a,X=i=>i?f.X[i]*FDX:p.x,s=u*u*(3-2*u);return[X(a)+(X(b)-X(a))*s,(a+(b-a)*s)*FDY+Math.sin(u*Math.PI)*.45,p.z]};
const finFwd=p=>1.95+p.z*.35-p.z;
const finPop=(x,y,z,c,n,f)=>{for(let i=0;i<n;i++){const s=.08+Math.random()*.12,m=cube(fsc,c[i%c.length],s,s,s,x,y,z,false),r=a=>(Math.random()*2-1)*a;FN.bits.push({m,v:[r(f),f*(.6+Math.random()*1.1),r(f)*.6],t:.8+Math.random()})}};
const finSay=(t,ms=700)=>{const e=$('#fnsay');e.textContent=t;clearTimeout(finSay.t);finSay.t=setTimeout(()=>e.textContent='',ms)};
let mood=0;const finMood=k=>{if(k===mood||!fsc)return;const n=k>.5;if(n!==mood>.5)PX?.night(n);mood=k;const c=a=>a.lerp(new THREE.Color('#20225c'),k);c(fsc.background.set('#7cc8fb'));c(fsc.fog.color.set('#bfe5ff'));fsc.sun.color.set('#fff4dc').lerp(new THREE.Color('#ffb27a'),k);if(PB)PB.expo(1-.72*k);else{fsc.sun.intensity=.55-.25*k;fsc.children.find(o=>o.isHemisphereLight).intensity=.8-.4*k}};
const finStop=()=>{const f=FN;if(!f)return;FN=null;f.ph?.end();f.ph=null;if(PT){PT.fin.end();finMood(0)}GX?.final(0);clearInterval(f.tm);clearTimeout(finSay.t);fsc.remove(f.G);f.bits.forEach(b=>fsc.remove(b.m));f.inst.dispose();f.L.forEach(p=>{const g=p.tag.material;g.map.dispose();g.dispose()});$('#fn').hidden=true;$('#fn').classList.remove('climb');$('#fnsay').textContent='';R3.setScissorTest(false);size()};
const finRun=async o=>{finStop();if(!fsc)finScene();clearFx();stStop();const m=M,sd=o.q[0]?.s>>>0,f=FN={...o,bits:[],t0:0,win:null,busy:true,seen:-1,q:o.q.map(qFrom),way:finWay(sd)};mode='final';GX?.final(1);PT?.fin.begin(fsc);$('#hud').hidden=true;$('#ov').hidden=true;$('#ov').innerHTML='';
 f.X=[0];f.way.forEach(k=>f.X.push(f.X[f.X.length-1]+k));const n=f.L.length,G=f.G=new THREE.Group(),gap=n<3?2.6:n<7?1.5:1.15;fsc.add(G);f.W=(n-1)*gap+3;
 cube(G,'#8f98a6',f.W+1,.36,4.6,0,-.18,.9);cube(G,'#ffffff',f.W+1,.03,.18,0,.01,1.55,false);
 const im=f.inst=new THREE.InstancedMesh(CUBE,std({color:'#ffffff'},'paint',true),FTOP+1),D=new THREE.Object3D(),C=['#ffd21f','#ff8a3c','#f06aa8','#58b8ff'],col=new THREE.Color();
 for(let i=1;i<=FTOP;i++){const L=FAT.includes(i);D.position.set(f.X[i]*FDX,i*FDY-.17,.1);D.scale.set(L?3:1.3,.34,L?2.9:2.5);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,col.set(L?'#ffffff':C[Math.min(3,Math.floor((i-1)/10))]).multiplyScalar(i%2||L?1:.9))}
 D.scale.set(0,0,0);D.updateMatrix();im.setMatrixAt(0,D.matrix);im.setColorAt(0,col.set('#fff'));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;G.add(im);
 f.signs=FAT.map(i=>{const s=tTag(i+'층','#15181f',false);s.scale.set(3.3,.66,1);s.position.set(f.X[i]*FDX+(f.X[i]>0?-2.6:2.6),i*FDY+1.7,-.9);G.add(s);return s});
 f.next=cube(G,glow('#ffffff'),.5,.06,.5,0,-9,.5,false);
 let z=0;f.L.forEach((p,i)=>{Object.assign(p,{i,s:0,q:0,x:(i-(n-1)/2)*gap,w:0,w0:0,e:0,e0:0,v:0,st:0,sl:0,fl:0,nx:0,qt:0,mq:3,face:0});p.z=p.me?.85:.45-(z++)*Math.min(.28,1.3/n);const g=p.g=avatar(p.col,p.hair,p.style,0,'blaster',p.suit),h=g.arms[1].children.find(c=>c.isGroup);if(h)g.arms[1].remove(h);p.tag=tTag(p.me?'나':p.n,p.ally?'#1259b8':'#c52d20',true);p.tag.position.y=p.suit?3.15:2.65;if(n>4&&!p.me)p.tag.visible=false;g.add(p.tag);G.add(g)});
 f.ph=KN?.stairs(f.L,f.X,f.way,FDX,FDY,FAT)||null;
 const c=f.cup=new THREE.Group(),go='#ffc21a';cube(c,'#343a47',.95,.35,.95,0,.17,0);cube(c,go,.25,.45,.25,0,.55,0);cube(c,go,.8,.75,.6,0,1.1,0);cube(c,'#ffe27a',.96,.14,.76,0,1.5,0);for(const x of[-.55,.55])cube(c,go,.16,.5,.16,x,1.15,0);c.position.set(f.X[FTOP]*FDX+(f.X[FTOP]>0?-1:1),FTOP*FDY,-.6);G.add(c);
 $('#fnwho').className=n>2?'t':'';$('#fnwho').style.gridTemplateColumns=n>2?`repeat(${n/2},minmax(0,1fr))`:'';const ord=[...f.L.filter(p=>p.ally),...f.L.filter(p=>!p.ally)];$('#fnwho').innerHTML=ord.map(p=>`<div class="${p.me?'me':''}" style="background:${p.ally?'#1259b8':'#c52d20'}"><b></b><span id="fp${p.i}">1층</span></div>`).join('');[...$('#fnwho').children].forEach((e,i)=>e.firstChild.textContent=ord[i].me?'나':ord[i].n);
 $('#fnbar').innerHTML=FAT.map(s=>`<u style="bottom:${s/FTOP*100}%">${s}</u>`).join('')+f.L.map(p=>`<i id="fb${p.i}" class="${p.me?'me':''}" style="background:${p.ally?'#1479f0':'#f0402f'}"></i>`).join('');
 $('#fnq').innerHTML=`<b>마지막 판은 34층 계단 오르기!</b> 출발선에서 3문제를 맞히면 출발! ◀ ▶ 로 다음 계단 쪽을 눌러 올라가요. 10, 20, 30, 34층에서 한 문제씩! <b>방향을 틀리면 떨어져서 1층부터</b> 다시 올라요. 1등은 ${o.prize}을 받아요.`;$('#fna').innerHTML='';$('#fnno').textContent='계단 결승';$('#fnt').textContent='';$('#fn').classList.remove('climb');$('#fn').hidden=false;$('#fnp').scrollTop=0;f.cy=FTOP*FDY*.55;f.cd=34;finSay('마지막 판!',1500);snd.win();
 f.tm=setInterval(()=>{if(M!==m||FN!==f)return FN===f&&finStop();const now=performance.now();if(!f.t0||f.win!==null)return;$('#fnt').textContent=Math.max(0,Math.ceil(FTIME-(now-f.t0)/1000))+'초';
  if(!f.host){if(f.dirty){f.dirty=false;const p=finMe();f.send({t:'fk',ph:M.ph,p:[p.s,p.q,p.w,p.e]})}return}
  if(now-f.t0>FTIME*1000){const v=p=>p.q*200+p.s,b=[...f.L].sort((a,b)=>v(b)-v(a));return finDecide(v(b[0])>v(b[1])?b[0].i:-1,1)}
  for(const p of f.L)if(p.bot()){const[a,b,e,z]=[[8,13,950,.025],[6,10,680,.015],[4.5,8,460,.008]][S.diff];
   if(p.s<finCap(p.q)){while(p.nx<now&&p.s<finCap(p.q)){p.nx=Math.max(p.nx,now-400)+e*(.7+Math.random()*.6);if(Math.random()<z){finFall(p);p.nx=now+1800}else p.s++}p.qt=0;f.dirty=true}
   else if(!p.qt)p.qt=now+1000*(p.q<p.mq?2:a+Math.random()*(b-a));else if(now>p.qt){f.dirty=true;if(Math.random()<.2){p.e++;p.qt=now+4000}else{p.q++;p.mq=Math.max(p.mq,p.q);p.qt=0;p.nx=now+300}}
   if(p.q>=FQ){finTell();return finDecide(p.i)}}
  finTell()},200);
 const off=()=>FN!==f||M!==m;await wait(6500);if(off())return;for(const t of['3','2','1']){finSay(t,600);snd.tick();await wait(650);if(off())return}finSay('시작!');beep(880,.25);f.t0=performance.now();if(f.win===null)finAsk()};
const finMe=()=>FN.L.find(p=>p.me);
const finAsk=()=>{const f=FN,p=finMe(),q=f.q[p.q];if(f.win!==null||!q)return;f.busy=false;f.up=false;$('#fn').classList.remove('climb');$('#fnno').textContent=FLAB[p.q];$('#fnq').innerHTML=`<div>${fmt(q.q)}</div>${q.fig?`<div class="fig">${q.fig}</div>`:''}`;$('#fna').innerHTML=q.c.map((x,i)=>`<button data-fin="${i}"><em>${i+1}</em><span>${stOpt(q,x)}</span></button>`).join('');$('#fnp').scrollTop=0};
const finGo=()=>{const f=FN;f.up=true;f.busy=false;$('#fn').classList.add('climb');$('#fnno').textContent=finFl(finCap(finMe().q))+'층까지!';$('#fnq').innerHTML='';$('#fna').innerHTML='<button data-fs="-1" aria-label="왼쪽 계단">◀</button><button data-fs="1" aria-label="오른쪽 계단">▶</button>'};
const finPick=async j=>{const f=FN,p=f&&finMe(),q=f?.q[p.q];if(!f||f.busy||f.up||f.win!==null||!f.t0||!q||q.c[j]===undefined)return;f.busy=true;const ok=q.c[j]===q.a,B=$('#fna').children;[...B].forEach(b=>b.disabled=true);B[j].classList.add(ok?'ok':'no');
 if(f.seen<p.q){f.seen=p.q;const b=book(q),r=b.stat[q.ui]=b.stat[q.ui]||[0,0];r[1]++;M.n++;if(ok){r[0]++;M.ok++;M.coin+=5;S.coin+=5}else{b.wrong.push(q);b.wrong=b.wrong.slice(-40)}save()}
 f.dirty=true;if(ok){p.q++;snd.ok();PT?.fin.right(p)}else{p.e++;snd.no();finSay('아까워요!',900)}if(p.q>=FQ){$('#fnq').textContent='통과! 결과를 기다려요.';if(f.host){finTell();finDecide(p.i)}else{f.dirty=false;f.send({t:'fk',ph:M.ph,p:[p.s,p.q,p.w,p.e]})}return}
 await wait(ok?650:2000);if(FN!==f||f.win!==null)return;if(p.s<finCap(p.q)){finSay(p.q==3?'출발!':'올라가요!');beep(880,.15);finGo()}else finAsk()};
const finFall=p=>{p.w++;p.s=0;p.q=3};
const finUp=k=>{const f=FN,p=f&&finMe(),now=performance.now();if(!f||!f.up||f.win!==null||now<p.st||p.s>=finCap(p.q))return;f.dirty=true;
 if(f.way[p.s]!==k){finFall(p);p.st=now+1300;beep(500,.7,'triangle',0,70,.08);buzz(90);finSay('앗! 1층부터 다시!',1300);$('#fnno').textContent=finFl(finCap(3))+'층까지!';return}
 p.s++;beep(380+p.s*14,.05,'square',0,460+p.s*14,.035);if(p.s==finCap(p.q)){f.up=false;f.busy=true;snd.tick();finSay(finFl(p.s)+'층!');setTimeout(()=>{if(FN===f&&f.win===null)finAsk()},350)}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-fs]');if(b){e.preventDefault();finUp(+b.dataset.fs)}});
const finTell=()=>{const f=FN;if(!f.dirty)return;f.dirty=false;f.send({t:'fk',ph:M.ph,l:f.L.map(p=>[p.s,p.q,p.w,p.e])})};
const finSet=(p,a)=>{if(!Array.isArray(a)||!int(a[2],p.w,999))return false;const n=a[2]>p.w;if(!int(a[0],n?0:p.s,FTOP)||!int(a[1],n?3:p.q,FQ)||a[0]>finCap(a[1])||a[1]>3&&a[0]<finCap(a[1]-1))return false;p.s=a[0];p.q=a[1];p.w=a[2];if(int(a[3],0,999))p.e=a[3];return true};
const finSee=(i,d)=>{const f=FN,p=f?.L[i];if(!p||!f.host||f.win!==null||!finSet(p,d.p))return;f.dirty=true;if(p.q>=FQ){finTell();finDecide(i)}};
const finGot=d=>{const f=FN;if(f&&!f.host&&Array.isArray(d.l)&&d.l.length==f.L.length)d.l.forEach((a,i)=>{if(!f.L[i].me)finSet(f.L[i],a)})};
const finDecide=(i,to)=>{FN.send({t:'fw',ph:M.ph,i,to});finWin(i,to)};
const finWin=async(i,to)=>{const f=FN,m=M;if(!f||f.win!==null||!int(i,-1,f.L.length-1))return;f.win=i;f.up=false;const p=f.L[i],off=()=>FN!==f||M!==m;$('#fn').classList.add('climb');$('#fna').innerHTML='';$('#fnq').innerHTML='';M.fmsg=p?`계단 결승: ${p.me?'내가':p.n+(f.L.length>2&&p.ally?' (우리 팀)':'')} 1등! 보너스 ${f.prize}`:'계단 결승: 시간이 다 되고 높이가 같아서 보너스가 없어요';f.bonus(i);if(i>=0&&(T?.k&&M.team?T.k[0]==T.k[1]:M.a==M.b))M.fmsg+=' · 동점이라 결승을 이긴 쪽이 승리!';
 if(to){finSay('시간 끝!',1200);snd.tick();await wait(1200);if(off())return}
 if(p){if(!to){p.s=FTOP;p.q=FQ}p.fl=0;p.w0=p.w;p.v=Math.max(p.v,p.s-3);finSay(p.me?'내가 1등!':p.ally?'우리 팀 승리!':'아쉬워요!',2400);p.ally?snd.win():snd.lose();$('#fnno').textContent=p.me?'트로피를 차지했어요!':p.n+' 1등!';await wait(800);if(off())return;p.joy=true;PT?.fin.win(p);for(let k=0;k<4;k++){const a=finPos(p,p.v);finPop(a[0]+Math.random()*4-2,a[1]+3,.6,['#ffd21f','#1479f0','#f0402f','#23a455','#f06aa8'],14,3);await wait(380);if(off())return}}
 await wait(p?500:900);if(!off()&&f.host)f.end()};
const finStep=dt=>{const f=FN,r=$('#fnp').getBoundingClientRect(),W=innerWidth,H=innerHeight,cl=$('#fn').classList.contains('climb'),side=!cl&&r.left>W*.3,w=side?r.left:W,h=side||cl?H:Math.max(120,r.top),me1=finMe(),now=performance.now();f.ph?.step(dt);
 for(const p of f.L){const g=p.g;if(p.w!==p.w0){p.w0=p.w;p.fl=1.1;p.fa=g.position.toArray();p.v=0;g.scale.setScalar(1);f.ph?.drop(p,p.fa);finPop(p.fa[0],p.fa[1]+1,p.z,['#ffe27a','#ffffff'],10,2)}
  if(p.fl>0){p.fl-=dt;const u=clamp(1-p.fl/1.1,0,1),b=[p.x,0,p.z];if(f.ph)f.ph.tumble(p,g,u);else g.position.set(p.fa[0]+(b[0]-p.fa[0])*u,Math.max(0,p.fa[1]*(1-u*u)+Math.sin(u*Math.PI)*.8),p.z+Math.sin(u*Math.PI)*1.2),g.rotation.z=u*Math.PI*2;g.position.z+=finFwd(p)*u*u;g.arms.forEach(q=>q.rotation.x=-2.7);if(p.fl<=0){g.rotation.set(0,0,0);finPop(b[0],.2,p.z+finFwd(p),['#ffffff','#d9cdb8'],10,1.8)}continue}
  const d=p.s-p.v,c=f.ph?.climb(p,dt);if(!c&&d>0)p.v=Math.min(p.s,p.v+dt*Math.max(7,d*9));const a=c?[c.x,c.y,c.z]:finPos(p,p.v);if(p.v<1)a[2]+=finFwd(p)*(1-p.v);const i=Math.floor(p.v),mv=c?p.s>p.v:d>.01;if(mv)p.face=(i?f.way[Math.min(i,FTOP-1)]:Math.sign(f.X[1]*FDX-p.x))*1.15;else if(p.s==finCap(p.q))p.face=0;
  if(p.e!==p.e0){p.e0=p.e;p.sl=.8;finPop(a[0],a[1]+1.9,a[2],['#ffe27a','#ffffff'],6,1.4)}p.sl-=dt;g.position.set(...a);g.rotation.y+=(p.face-g.rotation.y)*Math.min(1,dt*16);g.rotation.z=(p.sl>0?Math.sin(p.sl*22)*.28*p.sl/.8:0)+(c?c.tilt:0);if(c)g.scale.set(1+c.sq*.5,1-c.sq,1+c.sq*.5);
  if(p.joy){g.position.y+=Math.abs(Math.sin(clock*8))*.4;g.rotation.y=0;g.arms.forEach(q=>q.rotation.x=-2.8);continue}
  const s=mv?Math.sin(p.v*Math.PI):Math.sin(clock*4+p.i)*.2;g.legs[0].rotation.x=mv?s*.8:0;g.legs[1].rotation.x=mv?-s*.8:0;g.arms[0].rotation.x=s;g.arms[1].rotation.x=-s;if(c&&c.air>=0){/* 뛰어오르기: 팔을 휘두르고 무릎을 접었다가 편다 */const k=Math.sin(Math.min(1,c.air)*Math.PI),l=Math.floor(p.v)%2;g.legs[l].rotation.x=-1.15*k;g.legs[1-l].rotation.x=.45*k;g.arms[0].rotation.x=g.arms[1].rotation.x=-1.9*k}
  const t=finFl(p.s)+'층';if(p.t!==t){p.t=t;$('#fp'+p.i).textContent=t}$('#fb'+p.i).style.bottom=p.v/FTOP*100+'%'}
 const nx=f.up&&me1.s<FTOP?me1.s+1:0;f.next.visible=!!nx;if(nx){f.next.position.set(f.X[nx]*FDX,nx*FDY+.05,.9);f.next.scale.x=f.next.scale.z=.4+Math.abs(Math.sin(clock*6))*.2}
 for(const b of f.bits){b.t-=dt;b.v[1]-=9*dt;b.m.position.x+=b.v[0]*dt;b.m.position.y+=b.v[1]*dt;b.m.position.z+=b.v[2]*dt;b.m.rotation.x+=dt*6;if(b.t<=0)fsc.remove(b.m)}f.bits=f.bits.filter(b=>b.t>0);f.cup.rotation.y=clock*1.1;
 const T=Math.tan(23*Math.PI/180),asp=w/h,o=f.win>=0&&f.win!==null?f.L[f.win]:me1,a=o.g.position.toArray(),gr=a[1]<FDY*.8,intro=!f.t0&&(f.ti=(f.ti||0)+dt)<3,D=intro?34:Math.max(gr?(f.W+.8)/2/(T*asp)+1.5:6.4/2/(T*asp),cl?11:7.6),k=Math.min(1,dt*(f.t0?6:1.6)),ty=intro?FTOP*FDY*.55:a[1]+(gr?1.6:cl?1.9:1.5),tx=intro||gr?0:a[0]*.8;
 f.cd+=(D-f.cd)*k;f.cy+=(ty-f.cy)*k;f.cx=(f.cx||0)+(tx-(f.cx||0))*k;fcam.aspect=asp;fcam.position.set(f.cx,f.cy+f.cd*.13,f.cd);fcam.lookAt(f.cx,f.cy,0);fcam.updateProjectionMatrix();
 if(PT){PT.step(dt,frameMs,PX?.level);finMood(PT.fin.step(dt,f,i=>[f.X[i]*FDX,i*FDY,i==FTOP||FAT.includes(i)?1.5:.65],FTOP-4,FTOP,{x:f.cx,y:f.cy}));PT.fin.draw(dt)}
 const su=fsc.sun;su.position.set(f.cx-7,f.cy+14,12);su.target.position.set(f.cx,f.cy,0);R3.shadowMap.autoUpdate=true;PB?.before(fsc);if(PX)return PX.draw(fsc,fcam,[0,H-h,w,h]);R3.setScissorTest(true);R3.setScissor(0,H-h,w,h);R3.setViewport(0,H-h,w,h);R3.render(fsc,fcam)};
const finBonus=i=>{const w=i==N_my();M.fw=i>=0&&w;if(i>=0)w?M.a++:M.b++};
const N_my=()=>N&&!N.host?1:0;
const finAhead=()=>M.a>M.b||M.a==M.b&&!!M.fw;
const finOne=q=>{const my=N_my(),me1={n:'나',me:true,ally:true,col:SHIRT[S.shirt][1],hair:HAIR[S.hair][1],style:0,suit:SHIRT[S.shirt][3],bot:()=>false},r=RV[S.unit],P=N?.peer,you=N?{n:rname(),col:SHIRT[P.shirt][1],hair:P.hair?HAIR[P.hair][1]:'#e8c23a',style:1,suit:SHIRT[P.shirt][3],bot:()=>false}:{n:rname(),col:r[1],hair:r[2],style:r[3],bot:()=>true};
 finRun({L:my?[you,me1]:[me1,you],q,host:!N||N.host,prize:'1점',send:d=>N&&netSend(d),bonus:finBonus,end:()=>{if(N){netSend({t:'fin'});netFin()}else finish(finAhead())}})};
const netFinal=()=>{const q=finQs();M.ph++;netSend({t:'fnl',ph:M.ph,q});finOne(q)};
const finTeam=q=>{const a=tMine().team;finRun({L:T.s.map(s=>({n:tName(s),me:s.i==T.my,ally:s.team==a,col:s.team==a?'#1479f0':'#f0402f',hair:s.i==T.my?HAIR[S.hair][1]:s.k=='net'&&s.hair?HAIR[s.hair][1]:['#5b3418','#e8c23a','#22252e','#c96a2b','#7a3b1e','#6b6f78'][s.i%6],style:s.i%4,suit:s.i==T.my?SHIRT[S.shirt][3]:s.k=='net'&&!!s.suit,bot:()=>T.s[s.i].k=='bot'})),q,host:T.host,prize:'KO 3점',send:(d,x)=>T.host?tAll(d,T.s[x]):tUpS(d),bonus:i=>{if(i>=0){const t=T.s[i].team;T.k[t]+=3;M.fwt=t}},end:()=>{tAll({t:'fin'});tFin()}})};
const tFinal=()=>{const q=finQs();M.ph++;tAll({t:'fnl',ph:M.ph,q});finTeam(q)};
const finQok=d=>int(d.ph,1,9999)&&Array.isArray(d.q)&&d.q.length==FQ;

const MX0=205,MX1=2005,MY0=330,MY1=1110;let planUrl=null;
const planAt=k=>{const a=ZONES[k][1]/KP+580,b=ZONES[k][2]/KP+1290;return[(a*CA+b*SA-MX0)/(MX1-MX0)*100,(-a*SA+b*CA-MY0)/(MY1-MY0)*100]};
const planShot=()=>{if(planUrl||!town)return planUrl;const W=1100,H=Math.round(W*(MY1-MY0)/(MX1-MX0)),rt=new THREE.WebGLRenderTarget(W,H),w=(MX1-MX0)*KP/2,h=(MY1-MY0)*KP/2,c=new THREE.OrthographicCamera(-w,w,h,-h,1,400),[x,z]=PL((MX0+MX1)/2,(MY0+MY1)/2),g=town.G,p=g.position.clone(),r=g.rotation.y,f=[scene.fog.near,scene.fog.far],fd=scene.fog.density,hid=scene.children.filter(o=>o.visible&&o!==g&&!o.isLight),sk=town.sky.visible;
 hid.forEach(o=>o.visible=false);town.sky.visible=false;g.position.set(0,0,0);g.rotation.y=0;scene.fog.near=900;scene.fog.far=1000;scene.fog.density=0;c.up.set(SA,0,-CA);c.position.set(x,200,z);c.lookAt(x,0,z);
 try{PB?.off();R3.setRenderTarget(rt);R3.clear();R3.render(scene,c);const d=new Uint8Array(W*H*4);R3.readRenderTargetPixels(rt,0,0,W,H,d);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x2=cv.getContext('2d'),im=x2.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(d.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;x2.putImageData(im,0,0);planUrl=cv.toDataURL('image/jpeg',.82)}catch(e){planUrl=''}
 R3.setRenderTarget(null);rt.dispose();g.position.copy(p);g.rotation.y=r;g.updateMatrixWorld(true);[scene.fog.near,scene.fog.far]=f;scene.fog.density=fd;hid.forEach(o=>o.visible=true);town.sky.visible=sk;return planUrl};
const mapCard=(head,sub,marks={},way=[])=>new Promise(done=>{if(S.map!='river'||zone<0||!town)return done();const m=M,A=ZONES.map((_,k)=>planAt(k)),nm=['101동','102동','103동','104동','105동','106동','107동','108동','석가산','중앙'];let end=false;const fin=()=>{if(end)return;end=true;if(M===m&&$('#ov .plan')){$('#ov').hidden=true;$('#ov').innerHTML=''}done()};
 unlock();$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center mapd"><header class="big">${head}</header><section><div class="plan" style="aspect-ratio:${MX1-MX0}/${MY1-MY0};background-image:url(${planShot()})"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${way.map(k=>A[k].join()).join(' ')}"/></svg>${A.map(([x,y],k)=>k==zone||k>7&&!marks[k]?'':`<span class="${marks[k]?marks[k].ok?'ok':'no':''}" style="left:${x}%;top:${y}%">${nm[k]}${marks[k]?`<em>${marks[k].t}</em>`:''}</span>`).join('')}<i class="${A[zone][1]>50?'up':''}" style="left:${A[zone][0]}%;top:${A[zone][1]}%"><span class="now">${nm[zone]}${marks[zone]?` <em>${marks[zone].t}</em>`:''}<b>지금 여기!</b></span></i></div><p>${sub}</p><button class="go" id="ready">가자!</button></section></div>`;snd.jump();M.ready=fin;setTimeout(fin,4500)});
const mapHist=w=>{if(S.map=='river'&&zone>=0)(M.hist=M.hist||[]).push([zone,w])};
const mapRound=()=>{const h=M.hist||[],o={};h.forEach(([z,w])=>o[z]=w>0?{t:'승리!',ok:1}:w<0?{t:'아쉬움'}:{t:'비김'});return mapCard(`${M.team?'다음 경기장':M.round+'라운드'} · ${placeName()}`,h.length?`지금까지 이긴 곳 <b>${h.filter(x=>x[1]>0).length}곳</b>`:'첫 경기장이에요. 단지 지도에서 위치를 확인해요!',o,[...h.map(x=>x[0]),zone])};
const mapTour=k=>{const a=tourOf(),o={};a.forEach((n,i)=>{if(n)o[i]={t:'★'.repeat(n),ok:1}});return mapCard(`은하리 탐험 · ${dong(k)}`,`깬 동 <b>${a.filter(Boolean).length} / 8</b> · 이번 미션은 <b>${TOUR[k].n}</b>`,o,Array.from({length:k+1},(_,i)=>i))};

const NV=PK4?11:10,NID='bytaion-mathrival-';
const NA=['용감한','빠른','씩씩한','똑똑한','반짝이는','신나는','힘센','날쌘','침착한','유쾌한','멋진','번개 같은','든든한','재빠른','당당한','행복한'];
const NB=['호랑이','독수리','돌고래','판다','여우','사자','펭귄','고래','다람쥐','치타','부엉이','곰','토끼','용','로봇','수달'];
const own=(o,k)=>typeof k=='string'&&Object.prototype.hasOwnProperty.call(o,k);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const num=(v,l)=>Number.isFinite(v)?clamp(v,-l,l):0;
const suitOf=k=>own(SHIRT,k)&&SHIRT[k][3]?k:null;
const newNick=()=>S.nick=[R(0,NA.length-1),R(0,NB.length-1)];
const nickOf=n=>Array.isArray(n)&&int(n[0],0,NA.length-1)&&int(n[1],0,NB.length-1)?NA[n[0]]+' '+NB[n[1]]:'친구';
const rvn=()=>pack().rv?.[S.unit]||RV[S.unit][0],rname=()=>N?.hi?nickOf(N.peer.nick):rvn();
let netErr='';
const netSend=d=>{const c=N?.c;if(c?.open)try{c.send(d)}catch(e){}};
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=no;document.body.append(s)});
const netFail=t=>{netClose();netErr=t;show('net')};
const NOSV='온라인 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 해 보세요.';
let viaR=false;
const netOpen=async code=>{
 netClose();netErr='';const n=N={host:!code,code:code||String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),peer:{},last:0};show('net');
 n.to=setTimeout(()=>{if(N===n&&!n.ready&&!n.hi)netFail(n.host||!n.up?NOSV:'방을 찾지 못했어요. 번호가 맞는지, 방장이 게임 화면을 켜 두었는지 확인하고 다시 해 보세요.')},n.host?25000:120000);
 const ready=()=>{if(N!==n)return;n.up=true;if(n.host&&!n.ready){n.ready=true;clearTimeout(n.to);if(!n.hi)show('net')}};
 if(n.host)n.r=rHost(n.code,c=>netIn(n,c),ready);
 else{setTimeout(()=>{if(N===n&&!n.hi){n.slow=true;show('net')}},7000);n.r=rFind(n.code,c=>{if(N!==n)return;n.up=true;if(n.miss)n.tryP();setTimeout(()=>{if(N===n&&!n.c)netTake(n,c)},viaR||!window.RTCPeerConnection?0:4000)})}
 try{await loadPeer()}catch(e){return}
 if(N!==n)return;let p;try{p=n.p=new Peer(n.host?NID+n.code:undefined,PEER)}catch(e){return}
 n.tryP=()=>{if(N!==n||n.c||p.destroyed||p.disconnected)return;n.miss=false;const c=p.connect(NID+n.code,{reliable:true,serialization:'json'});c?.on('open',()=>N===n&&!n.c?netTake(n,c):c.close())};
 p.on('open',()=>{ready();if(!n.host)n.tryP()});
 p.on('connection',c=>{if(N===n&&n.host)netIn(n,c);else c.close()});
 p.on('disconnected',()=>setTimeout(()=>{if(N===n&&!n.hi&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
 p.on('error',e=>{if(N!==n||n.hi)return;if(e.type=='unavailable-id'&&!n.ready)return netOpen();if(e.type=='peer-unavailable'){n.miss=true;setTimeout(()=>{if(n.miss)n.tryP()},4000)}})};
const netTake=(n,c)=>{n.c=c;viaR=!!c.relay;c.on('data',d=>{if(N===n&&n.c===c&&!n.dead&&d&&typeof d=='object')netMsg(d)});c.on('close',()=>{if(N===n&&n.c===c)netLost()});netHi();if(!c.relay){n.r.close();n.r=null}};
const netHi=()=>netSend({t:'hi',v:NV,nick:S.nick,shirt:S.shirt,hair:S.hair,gun:S.gun,q:[S.pack,S.unit]});
const netIn=(n,c)=>{const no=d=>{try{c.send(d)}catch(e){}setTimeout(()=>c.close(),800)};
 c.on('data',d=>{if(N!==n||!d||typeof d!='object')return;if(n.c===c){if(!n.dead)netMsg(d);return}if(d.t!='hi')return;if(d.v!==NV)return no({t:'hi',v:NV});if(n.c)return no({t:'full'});n.c=c;netHi();netMsg(d)});
 c.on('close',()=>{if(N===n&&n.c===c)netLost()})};
const netClose=()=>{const n=N;if(!n)return;netSend({t:'bye'});N=null;clearTimeout(n.to);clearInterval(n.tick);setTimeout(()=>{try{n.p?.destroy()}catch(e){}n.r?.close()},400);if(n.map){S.map=n.map;setUnit(S.unit)}};
const netLost=(bye,idle)=>{const n=N;if(!n||n.dead)return;
 if(!M){if(!n.host)return bye?netFail(idle?TGONE:'방장이 방을 닫았어요.'):netOpen(n.code);n.act=0;n.c=null;n.hi=false;clearInterval(n.tick);return show('net')}
 n.dead=true;clearInterval(n.tick);M={...M};QK=null;mode='end';unlock();firing=zoom=false;clearFx();
 $('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big r">친구와 연결이 끊어졌어요</header><section><p>'+(idle?TGONE:'친구가 나갔거나 인터넷이 끊겼어요.')+' 지금까지 모은 코인은 그대로예요.</p><div class="line"><button class="go" id="quit">메뉴로</button></div></section></div>'};
const netMsg=d=>{const n=N,now=performance.now();n.last=now;const cur=M&&d.ph===M.ph;
 switch(d.t){
  case'full':return netFail(d.b?'이미 대결을 시작한 방이에요. 끝나면 다시 들어와 보세요.':'방이 꽉 찼어요.');
  case'team':if(!n.host&&!n.hi)d.v===NV?tEnter(d):netFail('게임 버전이 서로 달라요. 모두 새로고침해 주세요.');return;
  case'bye':return netLost(true,d.idle);case'act':return nAct();
  case'hi':if(n.hi)return;if(d.v!==NV)return netFail('게임 버전이 서로 달라요. 두 사람 모두 새로고침해 주세요.');
   n.peer={nick:d.nick,shirt:own(SHIRT,d.shirt)?d.shirt:'blue',hair:own(HAIR,d.hair)?d.hair:null,gun:own(GUNS,d.gun)?d.gun:'blaster'};n.hi=true;n.pk=d.q;clearTimeout(n.to);n.tk=now;n.tick=setInterval(netTick,50);snd.win();show('net');
   if(n.host)setTimeout(()=>{if(N===n&&n.hi&&!M)netMatch()},3000);return;
  case'match':if(!n.host&&n.hi)netBegin(d.map,d.u);return}
 if(!M)return;
 switch(d.t){
  case'p':if(!cur)return;n.tg=[num(d.x,HALF),clamp(num(d.y,60),0,60),num(d.z,HALF),num(d.w,1e4),num(d.v,1.5)];n.peer.item=d.i;if(bot.hp!==d.h&&Number.isFinite(d.h)){bot.hp=clamp(d.h,0,150);if(mode=='fight')hud()}
   if(d.g!==n.peer.gun&&own(GUNS,d.g)){n.peer.gun=d.g;const v=foe.visible;makeFoe();foe.visible=v}return;
  case's':if(!cur||mode!='fight'||!own(GUNS,d.g)||!Array.isArray(d.s))return;for(const a of d.s.slice(0,8)){if(!Array.isArray(a)||a.length!=6||!a.every(Number.isFinite))continue;const v=v3(a[3],a[4],a[5]);if(v.lengthSq()<.1)continue;spawn(v3(num(a[0],60),num(a[1],60),num(a[2],60)),v.normalize(),false,GUNS[d.g])}snd.foe();return;
  case'hit':if(cur&&Number.isFinite(d.d))hurtMe(clamp(d.d,0,130),KN?.read(d.k),d.e===1);return;
  case'tl':case'tb':if(cur)AR?.recv(d,1);return;
  case'loot':{const l=cur&&int(d.i,0,loot.length-1)&&loot[d.i];if(l&&l.on){l.next=d.g;takeLoot(l)}return}
  case'rdy':if(cur){n.theirs=d.ph;netGo()}return;
  case'dead':if(n.host&&cur&&(mode=='fight'||mode=='count'))netOver(true);return;
  case'fk':if(cur&&n.host)finSee(1,d);else if(cur)finGot(d);return;
  case'again':n.ag2=true;if(n.host)nAct();netAgain();return}
 if(n.host)return;
 switch(d.t){
  case'round':if(int(d.r,1,99)&&int(d.ph,1,9999)){netField(d);netQuiz(true)}return;
  case'seg':if(int(d.ph,1,9999)){M.ph=d.ph;M.q=d.q;netSeg()}return;
  case'go':if(cur&&mode=='quiz')netCount();return;
  case'end':if(cur)netEnd(!d.w);return;
  case'fnl':if(finQok(d)){netCalm();M.ph=d.ph;finOne(d.q)}return;
  case'fw':if(cur)finWin(d.i,d.to);return;
  case'fin':netFin()}};
const r2=v=>Math.round(v*100)/100;
const netTick=()=>{const n=N,now=performance.now();if(!n)return;if(now-n.tk>3000)n.last=now;n.tk=now;const q=now-n.last;
 if(q>15000)return netLost();
 if(M&&q>2500&&mode=='fight'&&!(n.warn>now)){n.warn=now+2500;say('연결을 기다리는 중',1200)}
 if(M&&(mode=='fight'||mode=='count')){if(!(n.c?.dataChannel?.bufferedAmount>2e4))netSend({t:'p',ph:M.ph,x:r2(me.x),y:r2(me.y),z:r2(me.z),w:r2(me.yaw),v:r2(me.pitch),h:Math.max(0,r2(me.hp)),i:M.item,g:gunNow()})}
 else if(!(n.ping>now)){n.ping=now+1000;netSend({t:'k'})}
 if(n.host&&mode=='fight'&&now>=M.end)netTimeUp()};
const netMatch=()=>{count1('play');const map=N.map||S.map;netSend({t:'match',map,u:S.unit});netBegin(map,S.unit);netRound()};
const netBegin=(map,u)=>{const n=N;n.map=n.map||S.map;S.map=own(MAPS,map)?map:'river';M={a:0,b:0,bag:[],again:[],n:0,ok:0,coin:0,round:0,seg:0,ph:0};n.ag=n.ag2=false;n.mine=n.theirs=0;n.tg=null;
 buildArena(int(u,0,12)?u:0);actors();$('#menu').hidden=true;$('#ov').hidden=true;$('#ov').innerHTML='';mode='quiz'};
const netRound=()=>{const d={t:'round',r:M.round+1,ph:M.ph+1,z:S.map=='river'?nextZone():-1,q:qSpec()};netField(d);d.guns=loot.filter(l=>l.type=='gun').map(l=>l.gun);netSend(d);netQuiz(true)};
const netField=d=>{const s=N.host?1:-1;M.round=d.r;M.ph=d.ph;M.seg=0;M.q=d.q;clearFx();if(S.map=='river')setZone(int(d.z,0,ZONES.length-1)?d.z:0);resetLoot(Array.isArray(d.guns)?d.guns:null);prep();M.gun=M.got=null;M.ammo=GUNS[S.gun].ammo*2;N.tg=null;
 Object.assign(me,{x:0,y:BASE,z:SPAWN*s,vy:0,vx:0,vz:0,yaw:s>0?0:Math.PI,pitch:0,hp:100,cool:0,dash:0,dcd:0});Object.assign(bot,{x:0,y:BASE,z:-SPAWN*s,vy:0,hp:100,ammo:BOT_AMMO,yaw:s>0?Math.PI:0,run:0});foe.visible=true;mine.visible=false};
const netQuiz=async start=>{const m=M,ph=M.ph,n=N,off=()=>M!==m||M.ph!==ph||N!==n;mode='quiz';M.item=null;if(start){await mapRound();if(off())return}
 const ok=await askQ(qFrom(M.q),{head:start?`${M.round}라운드 ${placeName()?'· '+placeName():'준비 문제'}`:'작전 타임: 맞히면 아이템 획득',pick:true});if(off())return;
 if(ok){await pickItem(start);if(off())return}
 $('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big">준비 끝!</header><section><p><b id="nw"></b> 아직 문제를 풀고 있어요. 잠깐만 기다려요.</p><div class="line"><button id="quit">그만하기</button></div></section></div>';$('#nw').textContent=rname()+' 친구가';
 n.mine=ph;netSend({t:'rdy',ph});netGo()};
const netGo=()=>{const n=N;if(n.host&&mode=='quiz'&&n.mine==M.ph&&n.theirs==M.ph){netSend({t:'go',ph:M.ph});netCount()}};
const netCount=()=>{$('#ov').hidden=true;$('#ov').innerHTML='';count(!M.seg)};
const netTimeUp=()=>{const a=Math.min(100,me.hp),b=Math.min(100,bot.hp);if(M.seg>=SEGS&&a!=b)return netOver(a>b);M.ph++;M.q=qSpec();netSend({t:'seg',ph:M.ph,q:M.q});netSeg()};
const netSeg=async()=>{const m=M,ph=M.ph;netCalm();me.hp=Math.max(1,me.hp);snd.tick();say(M.seg>=SEGS?'연장전!':'작전 타임!',1000);await wait(1100);if(M===m&&M.ph===ph)netQuiz()};
const netCalm=()=>{mode='over';firing=zoom=false;clearFx();$('#ov').hidden=true;$('#ov').innerHTML=''};
const netDead=()=>{if(N.host)return netOver(false);mode='over';firing=zoom=false;netSend({t:'dead',ph:M.ph})};
const netOver=async w=>{const m=M;netSend({t:'end',ph:M.ph,w:w?1:0});netEnd(w);await wait(1900);if(M!==m)return;if(M.a>=WIN||M.b>=WIN)netFinal();else netRound()};
const netEnd=win=>{netCalm();win?M.a++:M.b++;mapHist(win?1:-1);hud();if(win){PT?.ko(v3(bot.x,bot.y+1.2,bot.z),'#ffb01f');burst(v3(bot.x,bot.y+1,bot.z),SHIRT[N.peer.shirt][1],40,6);burst(v3(bot.x,bot.y+1.5,bot.z),'#ffd9a8',16,6);foe.visible=false;snd.win();say('라운드 승리!',1700)}else{snd.lose();say('라운드 패배',1700)}};
const netFin=()=>{finStop();mode='end';unlock();const win=finAhead(),c=win?40:15,p=win?30:5,o=rank();S.coin+=c;M.coin+=c;S.rp+=p;save();
 $('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big ${win?'':'r'}">${win?'승리!':'멋진 대결이었어!'}</header><section><p class="big" style="font-size:54px;margin:0">${M.a} : ${M.b}</p>${M.fmsg?`<p class="fm"></p>`:''}<p>${rname()} 친구와 대결 · 문제 ${M.n}개 중 <b>${M.ok}개 정답</b> · 코인 ${M.coin}개 획득 · 랭크 점수 +${p}${rank()!=o?`<br><b>${rank()} 승급!</b>`:''}</p><div class="line"><button class="go" id="nagain">한 판 더</button><button id="share" data-t="${win?M.a+':'+M.b:''}">친구에게 알리기</button><button id="quit">메뉴로</button></div><p id="nmsg" aria-live="polite"></p></section></div>`;holdOv(1);netAgain()};
const netAgain=()=>{const n=N,e=$('#nmsg');if(e)e.textContent=n.ag?'친구가 누르기를 기다리고 있어요.':n.ag2?'친구가 한 판 더 하고 싶어 해요!':'';if(n.host&&n.ag&&n.ag2&&mode=='end')netMatch()};
const netPause=()=>{if(mode!='fight')return;unlock();firing=zoom=false;touch.fire=false;for(const k in key)key[k]=false;$('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big">대결은 계속되고 있어요!</header><section><p>온라인 대결은 멈출 수 없어요. 얼른 돌아가요.</p>'+CB+'<div class="line"><button class="go" id="resume">돌아가기</button><button id="quit">그만하기</button>'+VB+'</div></section></div>';markView();markCtl();$('#resume').focus()};
const stepPeer=dt=>{const t=N.tg;if(t){const x=bot.x,z=bot.z,k=Math.hypot(t[0]-x,t[2]-z)>6?1:Math.min(1,dt*14);bot.x+=(t[0]-x)*k;bot.y+=(t[1]-bot.y)*k;bot.z+=(t[2]-z)*k;const a=t[3]+Math.PI-bot.yaw;bot.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*k;foe.head.rotation.x=-t[4]*.7;const v=dt?Math.hypot(bot.x-x,bot.z-z)/dt:0;bot.run+=(Math.min(1,v/5)-bot.run)*Math.min(1,dt*10)}
 foe.position.set(bot.x,bot.y,bot.z);foe.rotation.y=bot.yaw;foe.flash=(foe.flash||0)-dt;foe.scale.setScalar(foe.flash>0?1.07:1);pose(foe,clock,bot.run||0,true)};
const netLink=()=>location.href.split(/[?#]/)[0]+'?r='+N.code;
const rmPick=()=>`<div class="rm"><span class="lab">문제팩</span><div>${PACKS.map(p=>`<button data-pack="${p.id}" class="${S.pack==p.id?'on':''}">${p.n}</button>`).join('')}</div><div><button data-ru="-1" aria-label="앞 단원">◀</button><b>${rmUnit(pack(),S.unit)}</b><button data-ru="1" aria-label="다음 단원">▶</button></div></div>`;
const rmUnit=(p,u)=>u==12?'전 단원':p.units[u]?.n||'전 단원';
const rmShow=q=>{const p=Array.isArray(q)&&PACKS.find(p=>p.id===q[0]);return p&&int(q[1],0,12)?`<p class="rm"><span class="lab">문제팩</span><b>${p.n} · ${rmUnit(p,q[1])}</b></p>`:''};
const rmSay=()=>{const c=$('#ncode')?.value;if(T?.net&&T.host&&!T.play)tLobby();else show();if(c&&$('#ncode'))$('#ncode').value=c};
V.net=()=>{if(!S.nick)newNick();const n=N,web=/^http/.test(location.protocol);
 if(n?.hi)return`<h2>${rname()} 친구를 만났어요!</h2>${rmShow(n.host?[S.pack,S.unit]:n.pk)}<p>같은 문제를 함께 풀어요. 곧 대결을 시작해요.</p>`;
 if(n&&n.host&&n.ready)return`<h2>방을 만들었어요</h2>${n.wa?TWARN:''}<p>친구에게 이 번호를 알려 주세요. 친구가 들어오면 바로 시작해요.</p><p><b>번호를 보낸 다음에는 이 화면으로 돌아와 기다려 주세요.</b> 10분 동안 반응이 없으면 방이 닫혀요.</p>${rmPick()}${rowMap()}<p class="big code">${n.code.slice(0,3)} ${n.code.slice(3)}</p><div class="line">${web?'<button id="ncopy">초대 주소 보내기</button>':''}<button id="ncancel">취소</button></div>`;
 if(n)return`<h2>${n.host?'방을 만드는 중':'친구를 찾는 중'}</h2><p>${n.slow?'아직 이어지지 않았어요. <b>방장이 게임 화면으로 돌아오면</b> 저절로 이어져요. 방 번호 '+n.code.slice(0,3)+' '+n.code.slice(3)+'도 맞는지 확인해 보세요.':'잠깐만 기다려요.'}</p><button id="ncancel">취소</button>`;
 return lobby()};
const netClick=id=>{switch(id){
 case'gonet':show('net');break;case'nnick':newNick();save();show('net');break;case'nmake':wide();netOpen();break;case'ncancel':netClose();show('net');break;
 case'njoin':{netErr='';const c=$('#ncode').value.replace(/\D/g,'');if(c.length!=6){netErr='방 번호는 숫자 6자리예요.';show('net');$('#ncode').focus();break}wide();netOpen(c);break}
 case'ncopy':{const url=netLink(),b=$('#ncopy');if(document.body.classList.contains('touch')&&navigator.share)navigator.share({title:'수호천사의 수학라이벌',text:'나랑 대결하자! 방 번호 '+N.code,url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>b.textContent='주소를 복사했어요. 친구에게 붙여 넣어 보내세요',()=>b.textContent=url);break}
 case'nagain':N.ag=true;$('#nagain').disabled=true;netSend({t:'again'});netAgain()}};
addEventListener('keydown',e=>{if(e.target.id=='ncode'&&e.key=='Enter')$('#njoin').click()});
addEventListener('pagehide',()=>netSend({t:'bye'}));
const invited=()=>{const c=/^#r(\d{6})$/.exec(location.hash);if(c&&mode=='menu'&&!N){show('net');$('#ncode').value=c[1];history.replaceState(null,'',location.href.split('#')[0])}};addEventListener('hashchange',invited);

const TSEGS=6,TFIELD=2,TBACK=3,TIDLE=600;
const TWARN='<p class="note bad">반응이 없어서 1분 뒤 방이 닫혀요. 계속하려면 화면을 아무 데나 눌러 주세요.</p>';
const TGONE='10분 동안 아무 반응이 없어서 방을 닫았어요.';
const TBOT={think:0,fire:1.2,s:1,f:1,ammo:BOT_AMMO,dry:0,det:0,side:1,stuck:0,rt:0,to:null};
const tSlots=n=>Array.from({length:n*2},(_,i)=>({i,team:i<n?0:1,k:'bot',rv:(S.unit+i)%RV.length,nick:null,gun:'blaster',ko:0,x:0,y:0,z:0,vy:0,rot:0,run:0,hp:100,dead:0,inv:0}));
const tName=s=>s.k=='bot'?RV[s.rv][0]:nickOf(s.nick),tMine=()=>T.s[T.my],tFoes=t=>T.s.filter(s=>s.team!=t&&!(s.dead>0));
const tIced=t=>T.s.some(s=>s.team!=t&&s.item=='ice');
const tSend=(s,d)=>{try{if(s.c?.open)s.c.send(d)}catch(e){}},tAll=(d,but)=>{if(T?.net)for(const s of T.s)if(s.c&&s!==but)tSend(s,d)},tUpS=d=>{try{if(T.c?.open)T.c.send(d)}catch(e){}};
const tShare=d=>T.host?tAll(d):tUpS(d);
const tOpenSolo=()=>{tClose();T={net:false,host:true,my:0,n:S.tn,s:tSlots(S.tn),k:[0,0]};Object.assign(tMine(),{k:'me',nick:S.nick})};
const tRoom=async()=>{tOpenSolo();const t=T;t.net=true;t.code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);show('team');
 const bad=e=>{if(T===t&&!t.ready){tClose();netErr=e;show('team')}};setTimeout(()=>bad(NOSV),25000);const ready=()=>{if(T!==t||t.ready)return;t.ready=true;if(!M)show('team')};t.act=t.tk=performance.now();t.tick=setInterval(tTick,50);
 t.r=rHost(t.code,c=>tJoin(t,c),ready);try{await loadPeer()}catch(e){return}if(T!==t)return;
 let p;try{p=t.p=new Peer(NID+t.code,PEER)}catch(e){return}
 p.on('open',ready);
 p.on('error',e=>{if(T===t&&!t.ready&&e.type=='unavailable-id')tRoom()});
 p.on('disconnected',()=>setTimeout(()=>{if(T===t&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
 p.on('connection',c=>tJoin(t,c))};
const tJoin=(t,c)=>{let s=null;const no=d=>{try{c.send(d)}catch(e){}setTimeout(()=>c.close(),800)};
  c.on('data',d=>{if(T!==t||!d||typeof d!='object')return;if(s){const x=t.s.find(q=>q.c===c);if(x)tFromGuest(x,d);return}if(d.t!='hi')return;
   if(d.v!==NV)return no({t:'hi',v:NV});if(t.play)return no({t:'full',b:1});
   const free=t.s.filter(x=>x.k=='bot'),cnt=q=>t.s.filter(x=>x.team==q&&x.k!='bot').length;if(!free.length)return no({t:'full'});
   free.sort((a,b)=>cnt(a.team)-cnt(b.team)||a.i-b.i);s=free[0];Object.assign(s,{k:'net',nick:d.nick,suit:suitOf(d.shirt),hair:own(HAIR,d.hair)?d.hair:null,gun:own(GUNS,d.gun)?d.gun:'blaster',c,last:performance.now()});tSend(s,{t:'team',v:NV,n:t.n});snd.win();tLobby()});
  c.on('close',()=>{const x=T===t&&t.s.find(q=>q.c===c);if(x)tDrop(x)})};
const tWarn=on=>{if(T.warn==on)return;T.warn=on;if(T.host)tAll({t:'idle',on});if(!M)show('team')};
const tAct=()=>{const t=T,now=performance.now();if(!t?.net)return;if(t.host){t.act=now;if(t.warn)tWarn(false)}else if(!(t.act>now-(t.warn?1000:20000))){t.act=now;tUpS({t:'act'})}};
const tIdle=now=>{const t=T;if(t.play){t.act=now;return false}const q=(now-t.act)/1000;if(q>TIDLE){tAll({t:'bye',idle:1});if(M)leave();else tClose();netErr=TGONE;show('team');return true}if(q>TIDLE-60&&!t.warn)tWarn(true);return false};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>tAct(),true);
const tEnter=d=>{const n=N,c=n.c;clearTimeout(n.to);N=null;const k=int(d.n,2,5)?d.n:2;T={net:true,host:false,p:n.p,r:n.r,c,my:0,n:k,code:n.code,s:tSlots(k),k:[0,0],last:performance.now(),tk:performance.now()};const t=T;Object.assign(tMine(),{k:'me',nick:S.nick});
 c.on('data',d=>{if(T===t&&!t.dead&&d&&typeof d=='object')tFromHost(d)});c.on('close',()=>{if(T===t)tLost()});t.tick=setInterval(tTick,50);snd.win();show('team')};
const tClose=()=>{const t=T;if(!t)return;tShare({t:'bye'});T=null;clearInterval(t.tick);t.s.forEach(s=>s.av&&scene.remove(s.av));if(t.p||t.r)setTimeout(()=>{try{t.p?.destroy()}catch(e){}t.r?.close()},400);if(t.map){S.map=t.map;setUnit(S.unit)}};
const tLost=(idle,bye)=>{const t=T;if(!t||t.dead)return;if(!M){tClose();if(!bye)return void netOpen(t.code);netErr=idle?TGONE:'방장이 방을 닫았어요.';return show('team')}
 t.dead=true;clearInterval(t.tick);M={...M};QK=null;mode='end';unlock();firing=zoom=false;clearFx();
 $('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big r">'+(idle?'방이 닫혔어요':'방장과 연결이 끊어졌어요')+'</header><section><p>'+(idle?TGONE:'방장이 나갔거나 인터넷이 끊겼어요.')+' 지금까지 모은 코인은 그대로예요.</p><div class="line"><button class="go" id="quit">메뉴로</button></div></section></div>'};
const tDrop=s=>{const c=s.c;Object.assign(s,{k:'bot',c:null,tg:null,item:null,gun:'blaster',rdy:0,vy:0,...TBOT});if(s.dead>0)s.dead=TBACK;try{c?.close()}catch(e){}if(M)tFeed('친구가 나가서 컴퓨터가 대신해요');tLobby();tGo()};
const tLobby=()=>{T.act=performance.now();T.warn=false;T.s.forEach(s=>s.c&&tSend(s,{t:'lob',my:s.i,n:T.n,q:[S.pack,S.unit],s:T.s.map(x=>x.k=='bot'?[0,x.rv]:[1,x.nick,x.k=='me'?S.hair:x.hair,x.k=='me'?S.shirt:x.suit])}));if(M&&mode!='end')tAvatars();else if(!M)show('team')};
const tSwap=s=>{const o=T.s.find(x=>x.team!=s.team&&x.k=='bot');if(!o||T.play)return false;for(const k of['k','nick','hair','suit','gun','c','last','rv']){const v=s[k];s[k]=o[k];o[k]=v}if(T.my==s.i)T.my=o.i;tLobby();return true};
const tFromGuest=(s,d)=>{s.last=performance.now();const cur=M&&d.ph===M.ph;switch(d.t){
 case'bye':return tDrop(s);case'mv':tAct();return void tSwap(s);case'act':return tAct();
 case'rdy':if(cur){s.rdy=d.ph;tGo()}return;
 case'p':if(cur&&!s.gone)tPos(s,d.s);return;
 case'fk':if(cur)finSee(s.i,d);return;
 case's':if(cur&&mode=='fight'&&!(s.dead>0)){tSee(s.i,d.g,d.s);tAll({t:'s',ph:M.ph,by:s.i,g:d.g,s:d.s},s)}return;
 case'hit':{const v=int(d.to,0,T.s.length-1)&&T.s[d.to];if(cur&&mode=='fight'&&v&&v.team!=s.team&&Number.isFinite(d.d))tHit(s.i,v,clamp(d.d,0,130),false,KN?.read(d.k),d.e===1);return}
 case'tl':case'tb':if(cur&&AR?.recv(d,s.i))tAll({t:d.t,ph:M.ph,by:s.i,id:d.id,k:d.k,p:d.p,v:d.v},s);return;
 case'ko':if(cur&&mode=='fight'&&!(performance.now()-s.koT<1500)){s.koT=performance.now();s.dead=TBACK;tKo(s.i,int(d.by,0,T.s.length-1)?d.by:-1)}return;
 case'loot':if(cur&&int(d.i,0,loot.length-1)&&loot[d.i].on){loot[d.i].next=d.g;takeLoot(loot[d.i]);tAll({t:'loot',ph:M.ph,i:d.i,g:d.g},s)}}};
const tFromHost=d=>{T.last=performance.now();const cur=M&&d.ph===M.ph;switch(d.t){
 case'bye':return tLost(d.idle,true);case'idle':return tWarn(d.on===true);
 case'lob':if(Array.isArray(d.s)&&d.s.length==T.n*2&&int(d.my,0,T.n*2-1)){T.my=d.my;T.pk=d.q;T.warn=false;d.s.forEach((a,i)=>{const s=T.s[i];if(!Array.isArray(a))return;s.k=i==T.my?'me':a[0]?'net':'bot';if(a[0]){s.nick=a[1];s.hair=own(HAIR,a[2])?a[2]:null;s.suit=suitOf(a[3])}else s.rv=int(a[1],0,RV.length-1)?a[1]:0});if(M&&mode!='end')tAvatars();else if(!M)show('team')}return;
 case'match':return tBegin(d.map,d.u);
 case'seg':if(M&&int(d.ph,1,9999)&&int(d.seg,1,99))tSeg(d);return;
 case'go':if(cur&&mode=='quiz')tCount();return;
 case'w':if(cur&&Array.isArray(d.s))d.s.forEach((a,i)=>{if(i!=T.my&&T.s[i])tPos(T.s[i],a)});return;
 case's':if(cur&&mode=='fight'&&int(d.by,0,T.s.length-1)&&d.by!=T.my)tSee(d.by,d.g,d.s);return;
 case'hit':if(cur&&Number.isFinite(d.d)&&int(d.by,0,T.s.length-1))tHurt(clamp(d.d,0,130),d.by,KN?.read(d.k),d.e===1);return;
 case'tl':case'tb':if(cur&&int(d.by,0,T.s.length-1)&&d.by!=T.my)AR?.recv(d,d.by);return;
 case'ko':if(cur&&int(d.v,0,T.s.length-1)&&Array.isArray(d.k)&&int(d.k[0],0,999)&&int(d.k[1],0,999)){T.k=[d.k[0],d.k[1]];tKoShow(d.v,int(d.by,0,T.s.length-1)?d.by:-1)}return;
 case'loot':if(cur&&int(d.i,0,loot.length-1)&&loot[d.i].on){loot[d.i].next=d.g;takeLoot(loot[d.i])}return;
 case'fnl':if(M&&finQok(d)){netCalm();M.ph=d.ph;finTeam(d.q)}return;
 case'fk':if(cur)finGot(d);return;
 case'fw':if(cur)finWin(d.i,d.to);return;
 case'fin':if(M)tFin()}};
const tPack=s=>[r2(s.x),r2(s.y),r2(s.z),r2(s.rot),Math.max(0,r2(s.hp)),s.dead>0?1:0,s.item||0,s.gun];
const tPos=(s,a)=>{if(!Array.isArray(a)||a.length!=8)return;s.tg=[num(a[0],HALF),clamp(num(a[1],60),-5,60),num(a[2],HALF),num(a[3],1e4)];if(Number.isFinite(a[4]))s.hp=clamp(a[4],0,150);const was=s.dead>0;s.dead=a[5]?1:0;if(was&&!a[5]){[s.x,s.y,s.z]=s.tg}s.item=own(ITEMS,a[6])?a[6]:null;if(a[7]!==s.gun&&own(GUNS,a[7])){s.gun=a[7];if(s.av)tAvatar(s)}};
const tick2=now=>{if(mode=='fight'&&now>=M.end)tUp()};
const tTick=()=>{const t=T,now=performance.now();if(!t)return;const slept=now-t.tk>3000;t.tk=now;const far=M&&mode!='end'?15000:90000,live=M&&(mode=='fight'||mode=='count'),ping=!(t.ping>now);if(ping)t.ping=now+1000;
 if(t.host&&t.net&&tIdle(now))return;
 if(t.host){for(const s of t.s)if(s.c){if(slept)s.last=now;if(now-s.last>far)tDrop(s)}
  if(live){tSync();if(t.n>3&&(t.odd=!t.odd))return tick2(now);const d={t:'w',ph:M.ph,s:t.s.map(tPack)};for(const s of t.s)if(s.c&&!(s.c.dataChannel?.bufferedAmount>2e4))tSend(s,d)}else if(ping)tAll({t:'k'});
  tick2(now)}
 else{if(slept)t.last=now;if(now-t.last>far)return tLost();if(live){tSync();if(!(t.c.dataChannel?.bufferedAmount>2e4))tUpS({t:'p',ph:M.ph,s:tPack(tMine())})}else if(ping)tUpS({t:'k'})}};
const tSync=()=>{const s=tMine();Object.assign(s,{x:me.x,y:me.y,z:me.z,rot:me.yaw+Math.PI,hp:me.hp,vx:me.vx,vz:me.vz,dead:me.dead,inv:me.inv,item:M.item,gun:gunNow()})};

const tTag=(t,c,front)=>{const cv=document.createElement('canvas');cv.width=320;cv.height=64;const g=cv.getContext('2d');g.font='700 34px "Noto Sans KR","Malgun Gothic",sans-serif';const w=Math.min(312,g.measureText(t).width+28);g.fillStyle=c;g.fillRect(160-w/2,6,w,52);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,160,33,290);const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,fog:false,depthTest:!front,depthWrite:false}));m.scale.set(2.2,.44,1);m.position.y=2.55;return m};
const tAvatar=s=>{const f=s.team==tMine().team;if(s.av){scene.remove(s.av);const g=s.av.tag.material;g.map.dispose();g.dispose()}const a=s.av=avatar(f?'#1479f0':'#f0402f',s.k=='net'&&s.hair?HAIR[s.hair][1]:['#5b3418','#e8c23a','#22252e','#c96a2b','#7a3b1e','#6b6f78'][s.i%6],s.i%4,f?0:1,s.gun,s.k=='net'&&!!s.suit);a.tag=tTag(tName(s),f?'#1259b8':'#c52d20',f);if(s.k=='net'&&s.suit)a.tag.position.y=3.1;a.add(a.tag);a.gone=false;scene.add(a);a.position.set(s.x,s.y,s.z);a.rotation.y=s.rot};
const tAvatars=()=>{foe.visible=mine.visible=false;for(const s of T.s)if(s.i==T.my){if(s.av){scene.remove(s.av);s.av=null}}else tAvatar(s)};
const tDraw=dt=>{foe.visible=mine.visible=false;for(const s of T.s){const a=s.av;if(!a)continue;a.visible=!(s.dead>0);a.position.set(s.x,s.y,s.z);a.rotation.y=s.rot;s.flash=(s.flash||0)-dt;a.scale.setScalar(s.flash>0?1.07:1);pose(a,clock+s.i,mode=='fight'?s.run:0,true);KN?.lean(s,a)}};
const tFeed=t=>{const e=$('#feed');e.textContent=t;e.getAnimations().forEach(a=>a.cancel());e.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],2600)};
const tHud=()=>{const a=tMine().team,F=T.s.filter(s=>s.team!=a);$('#hpB').style.width=F.reduce((n,s)=>n+(s.dead>0?0:Math.min(100,s.hp)),0)/F.length+'%';$('#score').innerHTML=`${T.k[a]} : ${T.k[1-a]}<small>${M.seg>TSEGS?'연장':M.seg+'/'+TSEGS} · ${Math.max(0,Math.ceil(M.time))}초</small>`};

const tHome=s=>{const n=T.n,z=s.team?-SPAWN:SPAWN,j=s.i%n,o={y:BASE,z},used=[];
 for(let q=0;q<=j;q++){const c=(q-(n-1)/2)*(n>3?3:4);let x=null;for(const w of[1.6,1])for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,8,-8,10,-10]){if(x!==null||Math.abs(c+d)>HALF-1.5)continue;o.x=c+d;if(!solid(o)&&nav.free[cell(o.x,z)]&&!used.some(u=>Math.abs(u-o.x)<w))x=o.x}used.push(x??q*.9-1.8)}return{x:used[j],y:BASE,z,vy:0,rot:s.team?0:Math.PI}};
const tPut=(s,full)=>{KN?.clear(s);if(s.i==T.my)KN?.clear(me);const h=tHome(s);Object.assign(s,h,{hp:100,dead:0,inv:full?0:2,tg:null,run:0});if(s.k=='bot')Object.assign(s,TBOT);
 if(s.i==T.my)Object.assign(me,{x:h.x,y:h.y,z:h.z,vy:0,vx:0,vz:0,yaw:h.rot-Math.PI,pitch:0,hp:100,cool:0,dash:0,dcd:0,dead:0,inv:s.inv})};

const tMatch=()=>{T.play=true;count1('play');const map=T.map||S.map;tAll({t:'match',map,u:S.unit});tBegin(map,S.unit);tNext()};
const tBegin=(map,u)=>{T.map=T.map||S.map;T.play=true;S.map=own(MAPS,map)?map:'river';M={team:1,a:0,b:0,bag:[],again:[],n:0,ok:0,coin:0,round:0,seg:0,ph:0,time:0};T.k=[0,0];for(const s of T.s)Object.assign(s,{ko:0,rdy:0,dead:0,item:null});
 buildArena(int(u,0,12)?u:0);actors();$('#menu').hidden=true;$('#ov').hidden=true;$('#ov').innerHTML='';mode='quiz';tAvatars()};
const tNext=()=>{const d={t:'seg',ph:M.ph+1,seg:M.seg+1,q:qSpec()};if(M.seg%TFIELD==0){d.f=1;d.z=S.map=='river'?nextZone():-1;d.guns=Array.from({length:12},()=>mix(FIND)[0])}tAll(d);tSeg(d)};
const tSeg=async d=>{const m=M,t=T;M.ph=d.ph;M.seg=d.seg;const off=()=>M!==m||T!==t||M.ph!==d.ph;netCalm();
 if(d.seg>1){snd.tick();say(d.seg>TSEGS?'연장전!':'작전 타임!',1000);await wait(1100);if(off())return}
 if(d.f){const a=tMine().team,n=[T.k[a],T.k[1-a]],p=M.k0||[0,0];if(M.round)mapHist(Math.sign(n[0]-p[0]-n[1]+p[1]));M.k0=n;M.round++;if(S.map=='river')setZone(int(d.z,0,ZONES.length-1)?d.z:0);resetLoot(Array.isArray(d.guns)?d.guns:null);prep();M.gun=M.got=null;M.ammo=GUNS[S.gun].ammo*2}
 for(const s of T.s)if(d.f||s.dead>0||s.i==T.my&&me.dead>0)tPut(s,true);foe.visible=mine.visible=false;
 mode='quiz';M.item=null;if(d.f){await mapRound();if(off())return}const ok=await askQ(qFrom(d.q),{head:d.f?`${T.n}:${T.n} 팀전 · ${placeName()||'경기장'}`:'작전 타임: 맞히면 아이템 획득',pick:true});if(off())return;
 if(ok){await pickItem(d.seg==1);if(off())return}
 if(T.net){$('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big">준비 끝!</header><section><p>친구들이 아직 문제를 풀고 있어요. 잠깐만 기다려요.</p><div class="line"><button id="quit">그만하기</button></div></section></div>'}
 if(T.host){tMine().rdy=d.ph;tGo()}else tUpS({t:'rdy',ph:d.ph})};
const tGo=()=>{if(T?.host&&M&&mode=='quiz'&&T.s.every(s=>s.k=='bot'||s.rdy==M.ph)){tAll({t:'go',ph:M.ph});tCount()}};
const tCount=async()=>{const m=M,ph=M.ph,off=()=>M!==m||M.ph!==ph||mode!='count';$('#ov').hidden=true;$('#ov').innerHTML='';makeVm();$('#hud').hidden=false;$('#rn').textContent='상대 팀';M.time=SEG;M.ammo=Math.max(M.ammo,GUNS[gunNow()].ammo);me.cool=0;tSync();hud();mode='count';KN?.warm();if(PT&&wing===M)PT.right(true);wing=null;lock();
 if(M.seg%TFIELD==1){say(placeName()||'시작!',1300);await wait(1300);if(off())return}
 for(const t of['3','2','1']){say(t,600);snd.tick();await wait(600);if(off())return}say('시작!',700);beep(880,.25);enter()};
const tUp=()=>{if(M.seg>=TSEGS)tFinal();else tNext()};
const tFin=()=>{finStop();netCalm();mode='end';T.play=false;unlock();const a=tMine().team,x=T.k[a],y=T.k[1-a],win=x>y||x==y&&M.fwt===a,c=(win?35:15),p=win?30:5,o=rank();S.coin+=c;M.coin+=c;S.rp+=p;save();win?snd.win():snd.lose();
 const L=q=>T.s.filter(s=>s.team==q).sort((a,b)=>b.ko-a.ko).map(s=>`<li>${s.i==T.my?'<b>나</b>':tName(s)}<span>${s.ko} KO</span></li>`).join('');
 $('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big ${win?'':'r'}">${win?'우리 팀 승리!':x==y&&M.fwt===undefined?'무승부!':'멋진 팀전이었어!'}</header><section><p class="big" style="font-size:46px;margin:0">${x} : ${y}</p><div class="tb2"><ul class="ta">${L(a)}</ul><ul>${L(1-a)}</ul></div>${M.fmsg?`<p class="fm"></p>`:''}<p>문제 ${M.n}개 중 <b>${M.ok}개 정답</b> · 코인 ${M.coin}개 획득 · 랭크 점수 +${p}${rank()!=o?`<br><b>${rank()} 승급!</b>`:''}</p><div class="line">${T.host?'<button class="go" id="tmagain">한 판 더</button>':''}<button id="share" data-t="${win?x+':'+y:''}">친구에게 알리기</button><button id="quit">메뉴로</button></div>${T.host?'':'<p>방장이 “한 판 더”를 누르면 바로 다시 시작해요.</p>'}</section></div>`;holdOv(1)};

const tSee=(by,g,l)=>{const G=own(GUNS,g)?GUNS[g]:g=='bot'?{speed:DIFF[1].shot,dmg:0}:null;if(!G||!Array.isArray(l))return;const f=T.s[by].team==tMine().team;for(const a of l.slice(0,8)){if(!Array.isArray(a)||a.length!=6||!a.every(Number.isFinite))continue;const v=v3(a[3],a[4],a[5]);if(v.lengthSq()<.1)continue;spawn(v3(num(a[0],60),num(a[1],60),num(a[2],60)),v.normalize(),f,G);shots[shots.length-1].by=by}snd.foe()};
const tShot=(by,g,l)=>{for(const s of l){s.by=by;s.auth=true}if(T.net)tShare({t:'s',ph:M.ph,by,g,s:l.map(s=>[s.p.x,s.p.y,s.p.z,s.d.x,s.d.y,s.d.z].map(v=>Math.round(v*1e3)/1e3))})};
const tHit=(by,v,d,head,k,e)=>{if(mode!='fight'||v.dead>0)return;if(by==T.my){if(M.item=='power')d*=1.5;head?snd.head():snd.hit();mark(Math.round(d)+(head?' 헤드샷!':''),head)}v.flash=.1;
 const x=e?{e:1}:{};if(v.i==T.my)tHurt(d,by,k,e);else if(!T.host){tUpS({t:'hit',ph:M.ph,to:v.i,d,...kv(k),...x});KN?.sway(v,k)}else if(v.c){tSend(v,{t:'hit',ph:M.ph,by,d,...kv(k),...x});KN?.sway(v,k)}else if(!(v.inv>0)){v.hp-=d;if(e)v.slow=clock+1.5;if(v.hp>0)KN?.hit(v,k);if(v.hp<=0){v.dead=TBACK;tKo(v.i,by)}}};
const tHurt=(d,by,k,e)=>{if(mode!='fight'||me.dead>0||me.inv>0)return;me.hp-=d;if(e)me.slow=clock+1.5;if(me.hp>0)KN?.hit(me,k);buzz(me.hp>0?70:[120,60,220]);snd.hurt();PT?.hurt();$('#hurt').animate([{opacity:.75},{opacity:0}],350);hud();if(me.hp>0)return;
 me.dead=TBACK;firing=zoom=false;tSync();say('쓰러졌어요!',1200);T.host?tKo(T.my,by):tUpS({t:'ko',ph:M.ph,by})};
const tKo=(v,by)=>{const q=by>=0&&T.s[by].team!=T.s[v].team?T.s[by].team:1-T.s[v].team;T.k[q]++;tAll({t:'ko',ph:M.ph,v,by,k:T.k});tKoShow(v,by)};
const tKoShow=(v,by)=>{const s=T.s[v],b=by>=0&&T.s[by];if(b)b.ko++;const f=s.team==tMine().team;PT?.ko(v3(s.x,s.y+1.2,s.z),f?'#1479f0':'#f0402f');burst(v3(s.x,s.y+1,s.z),f?'#1479f0':'#f0402f',PT?12:26,6);const nm=x=>x.i==T.my?'나':tName(x);tFeed(b?`${nm(b)} ▶ ${nm(s)}`:`${nm(s)} 쓰러짐`);if(by==T.my){snd.win();say('KO!',900);S.coin+=3;M.coin+=3}hud()};
const tStepShots=dt=>{for(let i=shots.length-1;i>=0;i--){const s=shots[i],team=T.s[s.by].team;let L=AR?AR.fly(s,dt):s.g.speed*dt,w=rayWorld(s.p,s.d),v=null,h=Infinity;for(const m of tFoes(team)){const q=rayMan(s.p,s.d,m);if(q<h){h=q;v=m}}let end=(s.t-=dt)<=0;
  if(Math.min(w,h)<=L&&!(AR&&w<h&&AR.bounce(s,w)&&(h=L=0,1))){end=true;const p=s.p.clone().addScaledVector(s.d,Math.min(w,h));
   if(s.g.splash){snd.boom();PT?.blast(p);burst(p,'#ffd21f',PT?8:22,7);burst(p,'#f0402f',PT?5:14,6);const D=o=>Math.hypot(o.x-p.x,o.y+1-p.y,o.z-p.z);if(s.auth)for(const m of tFoes(team)){const b=D(m);if(b<s.g.splash)tHit(s.by,m,s.g.dmg*(m==v&&h<=w?1:1-b/s.g.splash*.7),false,m==v&&h<=w?KN?.force(s.g,s.d.x,s.d.z):KN?.force(s.g,m.x-p.x,m.z-p.z,1-b/s.g.splash*.7))}if(D(me)<3&&!(me.dead>0)){me.vy=9;if(s.by==T.my)tHurt(5,-1)}}
   else if(h<=w){const head=p.y>v.y+1.5;PT?PT.hit(p,head,team==tMine().team):burst(p,'#ffffff',4,3);const k=KN?.force(s.g,s.d.x,s.d.z);if(s.auth){tHit(s.by,v,s.g.dmg*(head&&s.by==T.my?1.5:1),head,k,s.g.slow);if(s.by==T.my)AR?.hit(s,v,p)}else if(v.i!=T.my)KN?.sway(v,k)}
   else{PT?PT.wall(p,s.own):burst(p,s.own?'#ffe45c':'#ff8a70',4,2.5);if(s.auth&&s.by==T.my)AR?.hit(s,null,p)}}
  if(end){scene.remove(s.m);const j=shots.indexOf(s);if(j>=0)shots.splice(j,1)}else{s.p.addScaledVector(s.d,L);s.m.position.copy(s.p)}}};
const tLoot=l=>{if(l.type=='gun')l.next=otherGun(l);if(T.net)tShare({t:'loot',ph:M.ph,i:loot.indexOf(l),g:l.next})};
const tFocus=()=>{let b=null,k=9;for(const s of tFoes(tMine().team)){const a=Math.atan2(-(s.x-me.x),-(s.z-me.z))-me.yaw,q=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(q<k){k=q;b=s}}bot.ammo=1;bot.hp=100;if(b){bot.x=b.x;bot.y=b.y;bot.z=b.z}else{bot.x=bot.z=0;bot.y=-99}};
const tBot=(b,dt)=>{const D=DIFF[S.diff];b.think-=dt;const eye=v3(b.x,b.y+1.55,b.z),aim=o=>{const v=v3(o.x,o.y+1.25,o.z).sub(eye),l=v.length();return[v.divideScalar(l),l]};
 if(b.think<=0||!b.to||b.to.dead>0){const F=tFoes(b.team);let k=1e9;b.to=null;for(const o of F){const[v,l]=aim(o),q=l+(rayWorld(eye,v)>l?0:14)+Math.random()*4;if(q<k){k=q;b.to=o}}b.th=true}
 const me=b.to;if(!me){b.run=0;move(b,0,0,dt);return}
 const dx=me.x-b.x,dz=me.z-b.z,r=Math.hypot(dx,dz)||1,[to,len]=aim(me),see=rayWorld(eye,to)>len&&!(b.stun>clock)&&!AR?.fog(eye,v3(me.x,me.y+1.25,me.z));
 if(b.think<=0){b.think=.45+Math.random()*.9;b.s=Math.random()<.5?-1:1;b.f=!see||r>16?1:r<7?-1:Math.random()*1.4-.7;if(!b.air&&Math.random()<.12+S.diff*.12)b.vy=9.2}
 let vx=dx/r*b.f-dz/r*b.s*(see?1:.5),vz=dz/r*b.f+dx/r*b.s*(see?1:.5);const goal=b.ammo<=0&&nearLoot(b,'ammo');if(goal){const gx=goal.x-b.x,gz=goal.z-b.z,gr=Math.hypot(gx,gz)||1,t=(b.det-=dt)>0?b.side*1.6:0;vx=gx/gr-gz/gr*t;vz=gz/gr+gx/gr*t}
 if(goal||!see){const w=route(b,goal?goal.x:me.x,goal?goal.z:me.z,dt);if(w&&!(goal&&Math.hypot(goal.x-b.x,goal.z-b.z)<1.2))[vx,vz]=w}if(b.ammo<=0&&(b.dry+=dt)>12){b.ammo=BOT_AMMO;b.dry=0}else if(b.ammo>0)b.dry=0;
 for(const o of T.s)if(o!=b&&o.team==b.team&&!(o.dead>0)){const x=b.x-o.x,z=b.z-o.z,q=Math.hypot(x,z);if(q<2.2&&q>.01){vx+=x/q*.7;vz+=z/q*.7}}
 const q=Math.hypot(vx,vz)||1,ice=tIced(b.team)?.5:1,sp=D.sp*ice*(wet(b)?.62:1)*(b.stun>clock?.15:b.slow>clock?.45:1),k=sp*dt/q;b.vx=vx/q*sp;b.vz=vz/q*sp;b.run=1;
 if(!move(b,vx*k,vz*k,dt)){if(!b.air)b.vy=9.2;b.stuck=(b.stuck||0)+dt;if(goal&&b.stuck>.3&&b.det<=0){b.det=.9;if(Math.random()<.4)b.side*=-1}if(b.stuck>.5){b.stuck=0;b.s*=-1;b.f=Math.random()-.4;b.think=.8}}else b.stuck=0;
 b.rot=Math.atan2(dx,dz);
 if(see&&b.ammo>0&&(b.fire-=dt)<=0){b.ammo--;b.fire=D.every/ice*(.75+Math.random()*.5);const e=()=>(Math.random()-.5)*2*D.err,o=eye.clone().addScaledVector(to,.6);o.y-=.15;const lt=len/D.shot*D.lead,d=v3(me.x+(me.vx||0)*lt,me.y+1.2,me.z+(me.vz||0)*lt).sub(o).normalize();d.x+=e();d.y+=e();d.z+=e();spawn(o,d.normalize(),b.team==tMine().team,{speed:D.shot,dmg:D.dmg});tShot(b.i,'bot',[shots[shots.length-1]]);snd.foe()}
 const l=b.ammo<=0&&loot.find(l=>l.on&&l.type=='ammo'&&touching(b,l));if(l){b.ammo=BOT_AMMO;tLoot(l);takeLoot(l)}};
const tGlide=(s,dt)=>{const t=s.tg;if(!t)return;const x=s.x,z=s.z,k=Math.hypot(t[0]-x,t[2]-z)>6?1:Math.min(1,dt*14);s.x+=(t[0]-x)*k;s.y+=(t[1]-s.y)*k;s.z+=(t[2]-z)*k;const a=t[3]-s.rot;s.rot+=Math.atan2(Math.sin(a),Math.cos(a))*k;if(dt){s.vx=(s.x-x)/dt;s.vz=(s.z-z)/dt}s.run+=(Math.min(1,Math.hypot(s.vx||0,s.vz||0)/5)-s.run)*Math.min(1,dt*10)};
const tStep=dt=>{if(mode=='fight'){me.inv-=dt;
  if(me.dead>0){lookStep(dt);me.y=Math.min(me.y+dt*3,BASE+7);if((me.dead-=dt)<=0){tPut(tMine());M.ammo=Math.max(M.ammo,GUNS[gunNow()].ammo);say('다시 출발!',700);hud()}}
  else{tFocus();const n=shots.length;stepMe(dt);if(shots.length>n)tShot(T.my,gunNow(),shots.slice(n))}
  tSync();for(const s of T.s)if(s.i!=T.my){if(!T.host||s.c)tGlide(s,dt);else if(s.dead>0){if((s.dead-=dt)<=0)tPut(s)}else{s.inv-=dt;tBot(s,dt)}}
  tStepShots(dt);const y=me.y;if(me.dead>0)me.y=-99;stepLoot(dt);if(me.dead>0)me.y=y;
  M.time=T.net?Math.max(0,(M.end-performance.now())/1000):M.time-dt;if((T.hd=(T.hd||0)-dt)<=0){T.hd=.2;hud()}if(M.time<=0&&!T.net)tUp()}
 if(T)tDraw(dt)};

V.team=()=>{if(!S.nick)newNick();const t=T,web=/^http/.test(location.protocol),col=q=>`<ul class="${q==tMine().team?'ta':''}">${t.s.filter(s=>s.team==q).map(s=>`<li>${s.i==t.my?'<b>'+nickOf(s.nick)+' (나)</b>':s.k=='bot'?'<span>빈자리 · 컴퓨터</span>':tName(s)}</li>`).join('')}</ul>`;
 if(t&&t.host&&!t.ready)return`<h2>방을 만드는 중</h2><p>잠깐만 기다려요.</p><button id="tmout">취소</button>`;
 if(t)return`<h2>${t.n}:${t.n} 팀전 방 · ${t.code.slice(0,3)} ${t.code.slice(3)}</h2>${t.warn?TWARN:''}<p>${t.host?'친구에게 번호를 알려 주고 <b>이 화면으로 돌아와 주세요.</b> 다 모이면 시작을 눌러요. 빈자리는 컴퓨터가 채워요. 10분 동안 반응이 없으면 방이 닫혀요.':'방장이 시작을 누르면 바로 시작해요.'}</p>${t.host?rmPick()+rowMap():rmShow(t.pk)}<div class="tb2">${col(0)}${col(1)}</div><div class="line">${web?'<button id="tmcopy">초대 주소 보내기</button>':''}<button id="tmswap">팀 바꾸기</button><button id="tmout">나가기</button>${t.host?'<button class="go" id="tmgo">시작</button>':''}</div>`;
 return lobby()};
const tmClick=b=>{switch(b.id){case'goteam':netErr='';show('team');break;case'tmnick':newNick();save();show('team');break;
 case'tmsolo':wide();netErr='';tOpenSolo();tMatch();break;case'tmroom':wide();netErr='';tRoom();break;case'tmout':tClose();show('team');break;
 case'tmgo':case'tmagain':if(T?.host&&!T.play)tMatch();break;
 case'tmswap':if(T.host){if(!tSwap(tMine()))b.textContent='상대 팀이 꽉 찼어요'}else tUpS({t:'mv'});break;
 case'tmcopy':{const url=location.href.split(/[?#]/)[0]+'?r='+T.code;if(document.body.classList.contains('touch')&&navigator.share)navigator.share({title:'수호천사의 수학라이벌',text:'팀전 같이 하자! 방 번호 '+T.code,url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>b.textContent='주소를 복사했어요. 친구에게 붙여 넣어 보내세요',()=>b.textContent=url)}}};
addEventListener('pagehide',()=>{if(T)tShare({t:'bye'})});

const CNT='https://abacus.jasoncameron.dev/',CNS='bytaion-mathrival',CK='math-rival-cnt',BK=3e5;
const onSite=()=>!!location.host&&SITE.includes('//'+location.host+'/');
const today=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const cnt=async(op,key)=>{try{const r=await fetch(CNT+op+'/'+CNS+'/'+key,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});if(r.status==404)return 0;const v=(await r.json()).value;return r.ok&&Number.isFinite(v)?v:null}catch(e){return null}};
const count1=k=>{if(onSite()){cnt('hit',k);cnt('hit',k+'-'+today())}};
const visit=async()=>{if(!onSite())return;let c={};try{c=JSON.parse(localStorage.getItem(CK))||{}}catch(e){}const d=today(),b=Math.floor(Date.now()/BK),hit=async(f,v,k)=>{const n=await cnt(c[f]===v?'get':'hit',k);if(n!==null)c[f]=v;return n};
 if(!document.hidden){const[t,y,o,p]=await Promise.all([hit('t',1,'total'),hit('d',d,'day-'+d),hit('b',b,'on-'+b),cnt('get','on-'+(b-1))]);try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}
  if(t!==null&&y!==null&&o!==null){const e=$('#cnt');e.hidden=false;e.textContent=`지금 ${Math.max(o,p||0,1)}명 · 오늘 ${y}명 · 전체 ${t}명`}}
 setTimeout(visit,BK-Date.now()%BK+3000+Math.random()*25000)};

const RB=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'],RT='bytaion-rival/';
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
let hidAt=0,WL=null,wlNo=0;
const room=()=>N||(T?.net?T:null);
const awake=async()=>{if(!room()){const w=WL;WL=null;try{await w?.release()}catch(e){}return}if(WL||document.hidden||wlNo>3||!navigator.wakeLock)return;WL={};try{const w=WL=await navigator.wakeLock.request('screen');w.onrelease=()=>{if(WL===w)WL=null}}catch(e){WL=null;wlNo++}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();return}const o=room();if(!o||!hidAt||Date.now()-hidAt<4000)return;o.r?.redo();const p=o.p;if(p&&!p.destroyed&&o.host)try{if(p.disconnected)p.reconnect();else p.disconnect()}catch(e){}});
const nAct=()=>{const n=N,now=performance.now();if(!n)return;if(n.host){n.act=now;if(n.wa){n.wa=false;if(!M)show('net')}}else if(n.hi&&!(n.act>now-20000)){n.act=now;netSend({t:'act'})}};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>nAct(),true);
setInterval(()=>{awake();const n=N,now=performance.now();if(!n?.host||!n.ready)return;if(M&&mode!='end'||!n.act){n.act=now;return}const q=(now-n.act)/1000;
 if(q>TIDLE){netSend({t:'bye',idle:1});if(M)leave();netFail(TGONE)}else if(q>TIDLE-60&&!n.wa){n.wa=true;if(!M)show('net')}},1000);
const SITE='https://nolja79.github.io/rival/',QR='M0 0h7v1h-7zM9 0h1v1h-1zM12 0h2v1h-2zM16 0h5v1h-5zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM13 1h3v1h-3zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h3v1h-3zM16 2h4v1h-4zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM13 3h3v1h-3zM18 3h2v1h-2zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM13 4h2v1h-2zM16 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h4v1h-4zM19 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h1v1h-1zM11 7h2v1h-2zM14 7h1v1h-1zM17 7h2v1h-2zM20 7h1v1h-1zM0 8h1v1h-1zM3 8h1v1h-1zM5 8h2v1h-2zM8 8h2v1h-2zM15 8h1v1h-1zM20 8h2v1h-2zM23 8h1v1h-1zM1 9h5v1h-5zM7 9h6v1h-6zM14 9h2v1h-2zM20 9h3v1h-3zM25 9h1v1h-1zM28 9h1v1h-1zM0 10h1v1h-1zM4 10h4v1h-4zM16 10h2v1h-2zM19 10h2v1h-2zM25 10h3v1h-3zM1 11h1v1h-1zM4 11h2v1h-2zM7 11h6v1h-6zM14 11h2v1h-2zM18 11h3v1h-3zM24 11h1v1h-1zM26 11h2v1h-2zM0 12h8v1h-8zM9 12h1v1h-1zM11 12h2v1h-2zM16 12h5v1h-5zM22 12h1v1h-1zM25 12h1v1h-1zM27 12h2v1h-2zM1 13h1v1h-1zM4 13h2v1h-2zM7 13h1v1h-1zM9 13h2v1h-2zM15 13h1v1h-1zM19 13h2v1h-2zM0 14h2v1h-2zM3 14h1v1h-1zM5 14h7v1h-7zM15 14h2v1h-2zM21 14h8v1h-8zM2 15h4v1h-4zM7 15h2v1h-2zM10 15h1v1h-1zM12 15h3v1h-3zM16 15h5v1h-5zM22 15h1v1h-1zM24 15h2v1h-2zM27 15h1v1h-1zM6 16h10v1h-10zM17 16h1v1h-1zM19 16h1v1h-1zM27 16h1v1h-1zM1 17h1v1h-1zM4 17h1v1h-1zM8 17h3v1h-3zM15 17h1v1h-1zM18 17h1v1h-1zM22 17h2v1h-2zM25 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h1v1h-1zM6 18h3v1h-3zM10 18h1v1h-1zM13 18h1v1h-1zM17 18h2v1h-2zM23 18h1v1h-1zM27 18h2v1h-2zM2 19h1v1h-1zM5 19h1v1h-1zM7 19h2v1h-2zM10 19h2v1h-2zM13 19h1v1h-1zM17 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM27 19h2v1h-2zM0 20h1v1h-1zM2 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM11 20h2v1h-2zM14 20h3v1h-3zM19 20h6v1h-6zM26 20h1v1h-1zM8 21h1v1h-1zM11 21h3v1h-3zM19 21h2v1h-2zM24 21h1v1h-1zM26 21h3v1h-3zM0 22h7v1h-7zM10 22h1v1h-1zM13 22h2v1h-2zM18 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM11 23h3v1h-3zM15 23h2v1h-2zM18 23h1v1h-1zM20 23h1v1h-1zM24 23h4v1h-4zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM11 24h1v1h-1zM14 24h4v1h-4zM20 24h5v1h-5zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM11 25h1v1h-1zM13 25h2v1h-2zM17 25h11v1h-11zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM9 26h4v1h-4zM14 26h1v1h-1zM19 26h1v1h-1zM24 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM14 27h2v1h-2zM17 27h1v1h-1zM19 27h2v1h-2zM22 27h3v1h-3zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM12 28h1v1h-1zM17 28h1v1h-1zM20 28h1v1h-1zM22 28h2v1h-2zM25 28h1v1h-1zM27 28h1v1h-1z';
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){}const i=$('#surl');i.focus();i.select();i.setSelectionRange(0,t.length);try{return document.execCommand('copy')}catch(e){return false}};
const openShare=score=>{$('#shr')?.remove();const tc=document.body.classList.contains('touch'),text=(score?'수호천사의 수학라이벌에서 '+score+' 승리! 너도 도전해 봐. ':'수호천사의 수학라이벌 같이 하자! ')+'3D 대결도 하고 수학, 영어 문제도 푸는 게임이야. 설치 없이 바로 할 수 있어.',w=document.createElement('div');w.id='shr';
 w.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="sht"><header class="big" id="sht">친구에게 알리기</header><section><div class="qr"><svg viewBox="-3 -3 35 35" role="img" aria-label="게임 주소 QR 코드" shape-rendering="crispEdges"><path d="${QR}"/></svg><span>휴대폰 카메라로 비추면 열려요</span></div><div class="sb">${tc&&navigator.share?'<button class="go" data-s="send">카톡·문자로 보내기</button>':''}<button class="${tc&&navigator.share?'':'go'}" data-s="copy">게임 주소 복사</button>${tc&&!navigator.share?`<a href="sms:?&body=${encodeURIComponent(text+' '+SITE)}" target="_top">문자로 보내기</a>`:''}<input id="surl" readonly aria-label="게임 주소" value="${SITE}"><p id="smsg" aria-live="polite">${tc?'':'복사한 다음 카톡 대화창에 붙여 넣으면 돼요.'}</p><button data-s="x">닫기</button></div></section></div>`;
 document.body.append(w);const tm=setInterval(()=>{if(mode!='menu'&&mode!='end')shut()},300),shut=()=>{clearInterval(tm);removeEventListener('keydown',esc,true);w.remove()},esc=e=>{if(e.key=='Escape'){e.stopPropagation();shut()}},msg=t=>{const m=w.querySelector('#smsg');if(m)m.textContent=t};
 addEventListener('keydown',esc,true);w.querySelector('button').focus();
 const cp=async()=>msg(await copy(SITE)?'복사했어요! 카톡 대화창에 붙여 넣어 보내세요.':'위의 주소를 길게 눌러 복사해 주세요.');
 w.onclick=e=>{const s=e.target.closest('[data-s]')?.dataset.s;if(e.target==w||s=='x')shut();else if(s=='copy')cp();else if(s=='send')navigator.share({title:'수호천사의 수학라이벌',text,url:SITE}).catch(e=>{if(e.name!='AbortError')cp()})}};

const train=async()=>{for(const q of mix(S.wrong)){const ok=await askQ(q,{head:'오답 훈련: '+U[q.ui].n,fix:true});if(ok==null)break;if(ok){S.wrong=S.wrong.filter(w=>w!==q);S.coin+=5;save()}}show('fix')};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.play){S.pm=+d.play;netErr='';save();show();$('#pl'+S.pm)?.focus({preventScroll:true})}else if(d.snd){S.mute=d.snd=='0';save();dlgMark();if(!S.mute)snd.jump()}else if(b.id=='set')dlgOpen('set','set');else if(b.id=='pickq')dlgOpen('quiz','pickq');else if(d.qz)dlgOpen('quiz','');else if(d.np){S.np=+d.np;if(S.np>1)S.tn=S.np;save();rmSay()}else if(b.id=='dlx')dlgShut();else
 if(d.view){setView(d.view);if(b.closest('.pickv')){wide();$('#ov').hidden=true;$('#ov').innerHTML=''}}
 else if(d.ctl){S.fire=d.ctl;touch.fire=false;save();markCtl()}else if(d.vib){S.vib=!!+d.vib;save();markCtl();buzz(70)}else if(d.lv){S.lv=d.lv=='auto'?d.lv:+d.lv;save();GX?.pick(S.lv);dlgMark()}else if(d.sens){S.sens=+d.sens;save();markCtl()}
 else if(/^(goteam|tm[a-z]+)$/.test(b.id))tmClick(b);else if(d.tn){S.tn=+d.tn;save();show()}
 else if(d.tour)tourGo(+d.tour);
 else if(d.v)show(d.v);
 else if(d.pack){usePack(d.pack);setUnit(S.unit);save();rmSay()}else if(d.ru){setUnit((S.unit+ +d.ru+13)%13);save();rmSay()}else if(d.u){setUnit(+d.u);save();show();dlgShut()}else if(d.d){S.diff=+d.d;save();show()}else if(d.map){S.map=d.map;setUnit(S.unit);save();rmSay()}
 else if(d.gun){const f=M.ammo/GUNS[gunNow()].ammo||0;if(S.guns.includes(d.gun)){S.gun=d.gun;loAdd(d.gun);M.gun=null}else M.gun=d.gun;M.ammo=Math.round(f*GUNS[gunNow()].ammo);save();document.querySelectorAll('[data-gun]').forEach(x=>x.classList.toggle('on',x==b))}
 else if(d.n){const e=$('#ncode');e.value=d.n=='x'?e.value.slice(0,-1):(e.value+d.n).replace(/\D/g,'').slice(0,6)}
 else if(d.a)QK?.ans(+d.a);
 else if(d.fin)finPick(+d.fin);
 else if(d.buy){if(!S.guns.includes(d.buy)){S.coin-=GUNS[d.buy].p;S.guns.push(d.buy);snd.win()}S.gun=d.buy;loAdd(d.buy);save();actors();show()}
 else if(d.hair){if(!S.hairs.includes(d.hair)){S.coin-=40;S.hairs.push(d.hair);snd.win()}S.hair=d.hair;save();actors();show()}
 else if(d.shirt){if(!S.shirts.includes(d.shirt)){S.coin-=SHIRT[d.shirt][2]||40;S.shirts.push(d.shirt);snd.win()}S.shirt=d.shirt;save();actors();show()}
 else if(/^(gonet|n(nick|make|join|cancel|copy|again))$/.test(b.id))netClick(b.id);
 else switch(b.id){
  case'snd':S.mute=!S.mute;save();show();break;case'start':if(S.pm==2)show('tour');else if(S.pm){netErr='';show(S.np>1?'team':'net')}else if(S.np>1)tmClick({id:'tmsolo'});else{wide();startMatch()}break;case'train':train();break;
  case'ready':M.ready();break;case'got':QK?.got();break;case'hint':QK?.hint();break;case'stop':QK?.stop();break;
  case'share':dlgShut();openShare(d.t);break;case'full':fsFlip();break;case'exit':dlgShut();bye();break;case'stay':$('#ov').hidden=true;$('#ov').innerHTML='';show();break;
  case'again':$('#ov').hidden=true;startMatch();break;
  case'resume':$('#ov').hidden=true;if(N||T?.net){lock();break}mode='count';lock();{const m=M;say('준비!',600);wait(600).then(()=>{if(M===m&&mode=='count')enter()})}break;
  case'quit':if(mode!='quiz'&&mode!='final'||b.dataset.s)leave();else{b.dataset.s=1;b.textContent='정말 그만할까? 한 번 더'}break;
  case'reset':if(b.dataset.s){Object.assign(S,{tour:{},coin:0,rp:0,star:{},stat:{},wrong:[],pk:{},gun:'blaster',guns:['blaster'],lo:[],shirt:'blue',shirts:['blue'],hair:'brown',hairs:['brown']});save();actors();show()}else{b.dataset.s=1;b.textContent='코인과 무기도 사라져요. 한 번 더 누르면 지워요'}}
});
$('#dlg').addEventListener('click',e=>{if(e.target.id=='dlg')dlgShut()});addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#dlg').hidden&&!$('#shr'))dlgShut()});
addEventListener('keydown',e=>{if(e.ctrlKey&&mode!='fight'||e.altKey||e.metaKey)return;
 if(QK&&/^(Digit|Numpad)[1-4]$/.test(e.code)){if(!e.repeat)QK.ans(+e.code.slice(-1)-1);return}
 if(FN&&/^(Digit|Numpad)[1-4]$/.test(e.code)){if(!e.repeat)finPick(+e.code.slice(-1)-1);return}
 if(FN&&/^(Arrow(Left|Right)|Key[AD])$/.test(e.code)){e.preventDefault();if(!e.repeat)finUp(/Left|A$/.test(e.code)?-1:1);return}
 if(mode!='fight'&&mode!='count')return;
 if(/^(Key[WASD]|Space|Shift|Arrow)/.test(e.code))e.preventDefault();
 if(!e.repeat&&/^(Digit|Numpad)[1-4]$/.test(e.code))swapGun(loGuns()[e.code.slice(-1)-1]);if(e.code=='KeyG'&&!e.repeat)AR?.use();if(e.code=='Escape')pause();else key[e.code]=true});
addEventListener('keyup',e=>{key[e.code]=false});
addEventListener('blur',()=>{for(const k in key)key[k]=false;if(!document.body.classList.contains('touch'))pause()});
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)noLock=false;else pause()});
document.addEventListener('pointerlockerror',()=>{noLock=true});
const look=(x,y,k)=>{const z=zoom?.4:1;me.yaw-=x*k*z;me.pitch=clamp(me.pitch-y*k*z,-1.5,1.5)};
addEventListener('mousemove',e=>{if((mode=='fight'||mode=='count')&&(document.pointerLockElement||noLock)&&!document.body.classList.contains('touch'))look(clamp(e.movementX,-200,200),clamp(e.movementY,-200,200),.0022)});
$('#c').addEventListener('mousedown',e=>{if(mode!='fight'||document.body.classList.contains('touch'))return;if(!document.pointerLockElement){lock();if(!noLock)return}if(e.button==0)firing=true;if(e.button==2)zoom=true});
addEventListener('mouseup',e=>{if(e.button==0)firing=false;if(e.button==2)zoom=false});
let whAt=0;addEventListener('wheel',e=>{if(mode!='fight'||e.ctrlKey||!e.deltaY||performance.now()-whAt<150)return;whAt=performance.now();swapNext(e.deltaY>0?1:-1)},{passive:true});
$('#wb').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-w]');if(b){e.preventDefault();swapGun(b.dataset.w)}});
addEventListener('contextmenu',e=>{if(mode!='menu')e.preventDefault()});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')document.body.classList.add('touch');try{ac=ac||new AudioContext();if(ac.state=='suspended')ac.resume()}catch(x){}},true);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>3)document.body.classList.remove('touch')},true);
const shell=window!==parent&&/[?&]in=1/.test(location.search),VK='math-rival-view',viewNow=()=>{try{return localStorage.getItem(VK)}catch(e){}return''};let viewSet=viewNow();
const PH=k=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="${k?8:28}" y="${k?28:8}" width="${k?84:44}" height="${k?44:84}" rx="8" fill="#15181f"/><rect x="${k?17:33}" y="${k?33:17}" width="${k?66:34}" height="${k?34:66}" fill="#8ed0ff"/></svg>`;
const setView=v=>{viewSet=v;try{localStorage.setItem(VK,v)}catch(e){}markView();parent.postMessage({mrView:v},'*')};
const markView=()=>document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view==viewSet));
const askView=()=>{if(!shell||viewSet)return;$('#ov').hidden=false;$('#ov').innerHTML=`<div role="dialog" aria-modal="true" class="center"><header class="big">휴대폰을 어떻게 들고 할까요?</header><section><div class="pickv"><button data-view="land">${PH(1)}<strong>가로</strong><span>넓게 보여요</span></button><button data-view="port">${PH(0)}<strong>세로</strong><span>평소처럼 들어요</span></button></div><p>나중에 “설정”에서 언제든 바꿀 수 있어요.</p></section></div>`};
if(shell){document.body.classList.add('shell');markView()}
const fsDoc=()=>{try{return shell?parent.document:document}catch(e){return document}};
const fsCan=()=>{const d=fsDoc();return!!(d.fullscreenEnabled&&d.documentElement.requestFullscreen)};
const fsMark=()=>{const b=$('#full');b.parentNode.hidden=!fsCan();b.textContent=fsDoc().fullscreenElement?'작은 화면':'전체 화면'};
const fsFlip=async()=>{const d=fsDoc();if(d.fullscreenElement)d.exitFullscreen().catch(()=>{});else if(shell||document.body.classList.contains('touch'))wide();else document.documentElement.requestFullscreen().catch(()=>{})};
const bye=()=>{save();const d=fsDoc(),w=d.defaultView||window;if(d.fullscreenElement)d.exitFullscreen().catch(()=>{});if(N)netClose();if(T)tClose();if(/KAKAOTALK/i.test(navigator.userAgent))w.location.href=/Android/i.test(navigator.userAgent)?'kakaotalk://inappbrowser/close':'kakaoweb://closeBrowser';try{w.close()}catch(e){}
 $('#ov').hidden=false;$('#ov').innerHTML='<div role="dialog" aria-modal="true" class="center"><header class="big">게임을 마쳤어요!</header><section><p>모은 코인과 기록은 저장했어요.<br>이제 이 화면(탭)을 닫아도 돼요.</p><div class="line"><button class="go" id="stay">다시 하기</button></div></section></div>'};
const wide=async()=>{if(shell)return parent.postMessage({mrFull:1},'*');if(!document.body.classList.contains('touch'))return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch(e){}};
if(document.body.classList.contains('touch')){if(!PX)R3.setPixelRatio(Math.min(devicePixelRatio,1.4));sun.shadow.mapSize.set(1024,1024)}
const st=$('#stick'),kn=$('#stick i');const stick=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}touch.x=x;touch.z=y;kn.style.transform=`translate(${x*38}px,${y*38}px)`};
const SENS=[.004,.006,.009],lz=$('#lz');lz.onpointerdown=e=>{const r=st.getBoundingClientRect(),z=lz.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-65,e.clientY-r.top-65)>65){st.style.left=Math.max(0,e.clientX-z.left-65)+'px';st.style.bottom=Math.max(0,z.bottom-e.clientY-65)+'px'}lz.setPointerCapture(e.pointerId);stick(e)};
lz.onpointermove=e=>{if(lz.hasPointerCapture(e.pointerId))stick(e)};lz.onpointerup=lz.onpointercancel=()=>{touch.x=touch.z=0;kn.style.transform=st.style.left=st.style.bottom=''};
const markCtl=()=>{document.body.classList.toggle('auto',S.fire=='auto');document.querySelectorAll('[data-ctl]').forEach(b=>b.classList.toggle('on',b.dataset.ctl==S.fire));document.querySelectorAll('[data-sens]').forEach(b=>b.classList.toggle('on',+b.dataset.sens==S.sens));document.querySelectorAll('[data-vib]').forEach(b=>b.classList.toggle('on',!!+b.dataset.vib==S.vib))};
let lx=0,ly=0;const turn=(x,y)=>{const v=Math.hypot(x,y),a=(SENS[S.sens]||.006)*(.75+Math.min(1,v/22)*.75)*(zoom&&gunNow()!='sniper'?1.7:1);if(mode!='fight'){lx=ly=0;look(x*a,y*a*.7,1);return}lx+=x*a;ly+=y*a*.7;if(v>.5)touch.still=0};
const lookStep=dt=>{if(!lx&&!ly)return;const k=Math.min(1,dt*32);look(lx*k,ly*k,1);lx-=lx*k;ly-=ly*k;if(Math.abs(lx)+Math.abs(ly)<1e-4)lx=ly=0};
const drag=(el,down,up,dz=0)=>{let id=null,x,y,far;el.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||id!==null)return;id=e.pointerId;far=!dz;x=e.clientX;y=e.clientY;el.setPointerCapture(id);down?.()});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(!far){if(Math.hypot(e.clientX-x,e.clientY-y)<dz)return;far=true;x=e.clientX;y=e.clientY;return}if(mode=='fight'||mode=='count')turn(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY});const f=e=>{if(e.pointerId===id){id=null;up?.()}};el.addEventListener('pointerup',f);el.addEventListener('pointercancel',f);el.addEventListener('lostpointercapture',f)};
drag($('#c'));drag($('#tF'),()=>touch.fire=true,()=>touch.fire=false,9);$('#tJ').onpointerdown=()=>touch.jump=true;$('#tD').onpointerdown=()=>touch.dash=true;$('#tG').onpointerdown=()=>AR?.use();$('#tZ').onpointerdown=()=>{if(mode=='fight')zoom=!zoom};$('#tP').onpointerdown=()=>pause();

for(const d of new Set([document,fsDoc()]))d.addEventListener('fullscreenchange',fsMark);
const boot=d=>{fsMark();load(d?.S);usePack(S.pack);size();
 GX?.init({r3:R3,px:PX,scene,cam,sun,hemi,cube,half:()=>HALF,mute:()=>S.mute,sunTimes:()=>[SUNUP,SUNDN],audio:()=>ac=ac||new AudioContext(),rebuild:()=>{buildArena(S.unit);actors()}});if(GX&&S.lv!='auto')GX.pick(S.lv);if(!GX)$('#rlv').hidden=true;
 setUnit(S.unit);show('duel');invited();askView();visit();document.fonts?.load('20px "Black Han Sans"','팀전 방 우리 팀 승리 무승부 멋진 팀전이었어').catch(()=>{});requestAnimationFrame(loop);ahead?.start()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
