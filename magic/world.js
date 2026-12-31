/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const World=(()=>{
const cv=document.querySelector('#c');
const FXOK=typeof Post!='undefined'&&Post.ok;let R3;try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:!FXOK})}catch(e){document.querySelector('#menu').textContent='이 기기의 브라우저에서 3D 화면을 열 수 없어요. 크롬이나 엣지 최신 버전으로 열어 주세요.';throw e}
const touchy=matchMedia('(pointer:coarse)').matches;
let ratio=Math.min(devicePixelRatio,touchy?1.4:1.75);R3.setPixelRatio(ratio);
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
const PX=FXOK?Post.make(R3,touchy):null;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.05,320);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.Fog('#b9a8f0',60,190);
scene.add(new THREE.HemisphereLight('#fff6ff','#7f79b8',.74));
const sun=new THREE.DirectionalLight('#ffe9c4',.62);sun.position.set(-20,36,16);sun.castShadow=true;sun.shadow.mapSize.set(touchy?1024:2048,touchy?1024:2048);
Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:110});sun.shadow.bias=-.0006;scene.add(sun);
const CUBE=new THREE.BoxGeometry(1,1,1),mats={};
const PB=typeof PBR!='undefined'&&PBR.ok?PBR:null,std=(p,k,b)=>{if(PB)return PB.std(p,k,b);const{roughness,...q}=p;return new THREE.MeshLambertMaterial(q)};let KC='',still=null;const moving=new Set();
if(PB){PB.init(R3,scene,sun,scene.children.find(o=>o.isHemisphereLight));PB.look({env:'dusk',sunCol:'#ffd9ae',sun:.95,amb:.36,skyCol:'#d9ccf5',gndCol:'#8577a8'})}
const rocks=['#d9cfe6','#b9abd3','#7f6fab'],kind=c=>c=='#ffdcb4'?'skin':KC||(!PB?'':rocks.includes(c)?'castle':c=='#e6daf2'?'plain':c=='#ffcf4a'?'metal':c=='#7cc98a'?'grass':PB.guess(c));
const mat=c=>mats[KC+c]=mats[KC+c]||std({color:c},kind(c));
const glow=c=>mats['g'+c]=mats['g'+c]||(FXOK?Post.mark:m=>m)(new THREE.MeshBasicMaterial({color:c}));
const clear=(c,o)=>mats['t'+c+o]=mats['t'+c+o]||new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide});
const light=(c,k)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#fff'),k).getHexString();
const dark=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
const cube=(p,c,w,h,d,x,y,z,sh=true)=>{const m=new THREE.Mesh(PB&&typeof c=='string'?PB.round(w,h,d):CUBE,typeof c=='string'?mat(c):c);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p.add(m);return m};
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
const HX=16,HZ=22,boxes=[],inst={};
const put=(c,w,h,d,x,y,z,ry=0,lit=false)=>{const k=(lit?'L':'')+c;(inst[k]=inst[k]||{c,lit,a:[]}).a.push([w,h,d,x,y,z,ry])};
const block=(c,x,z,w,h,d,y0=0)=>{boxes.push({x,z,w,h:y0+h,d,y0});put(c,w,h,d,x,y0+h/2,z)};
const twice=f=>{f(1);f(-1)};
const C={stone:'#d9cfe6',stone2:'#b9abd3',dark:'#7f6fab',trim:'#e6daf2',roof:'#5a49b0',gold:'#ffcf4a',wood:'#9a6240',green:'#58b368',green2:'#3f9657'};
const spin=[];
const build=()=>{
 const tile=canvasTex(512,512,(g,w)=>{g.fillStyle='#cbbfdf';g.fillRect(0,0,w,w);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const n=(i*7+j*13+i*j)%5;g.fillStyle=['#d8cde8','#cfc3e2','#d3c7e6','#c6b9dc','#dcd2ea'][n];g.fillRect(i*64+2,j*64+2,60,60)}});
 tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(4,5.5);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ*2),std({map:tile,color:'#d9cdea'},'paver'));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
 const lawn=new THREE.Mesh(new THREE.CircleGeometry(150,40),mat('#7cc98a'));lawn.rotation.x=-Math.PI/2;lawn.position.y=-.06;scene.add(lawn);
 const sig=canvasTex(512,512,(g)=>{g.translate(256,256);g.strokeStyle='#8a6fe0';g.lineWidth=9;for(const r of[244,206,120]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.lineWidth=7;for(const o of[0,Math.PI/4]){g.beginPath();for(let i=0;i<5;i++){const a=o+i*Math.PI/2;g[i?'lineTo':'moveTo'](Math.cos(a)*204,Math.sin(a)*204)}g.stroke()}for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.arc(Math.cos(a)*225,Math.sin(a)*225,i%2?5:9,0,7);g.fillStyle='#8a6fe0';g.fill()}});
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(13,13),new THREE.MeshBasicMaterial({map:sig,transparent:true,opacity:.75,depthWrite:false}));sg.rotation.x=-Math.PI/2;sg.position.y=.02;scene.add(sg);
 block(C.stone2,0,0,4.6,.8,2.6);block(C.stone2,0,0,2.6,.8,4.6);block(C.stone2,0,0,3.8,.8,3.8);
 put(C.trim,4.8,.14,2.8,0,.84,0);put(C.trim,2.8,.14,4.8,0,.84,0);put(C.trim,4,.14,4,0,.84,0);put('#6fd6f5',3.3,.05,3.3,0,.93,0,0,true);
 block(C.stone,0,0,1.5,3.2,1.5);put(C.trim,1.9,.3,1.9,0,3.1,0);
 const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.95),std({color:PB?'#9a5cf0':'#c79bff',emissive:'#8a4fe8',emissiveIntensity:PB?.8:.55,roughness:.4},'paint'));cr.scale.y=1.6;cr.position.y=5.1;cr.castShadow=true;moving.add(cr);scene.add(cr);spin.push(t=>{cr.rotation.y=t*.7;cr.position.y=5.1+Math.sin(t*1.4)*.15});
 twice(s=>{
  block(C.stone,0,13.4*s,6,2,.9);put(C.trim,6.4,.2,1.2,0,2.05,13.4*s);for(const x of[-2,0,2])for(const e of[-.48,.48]){put(s>0?'#4f86f0':'#f0668a',1.1,1.2,.06,x,1.2,(13.4+e)*s);put(C.gold,.4,.4,.08,x,1.3,(13.4+e)*s)}
  for(const[x,z]of[[5.6,9.4],[-5.6,9.4],[5,4],[-9.6,1.6]]){block(C.stone,x*s,z*s,1.3,5,1.3);put(C.trim,1.7,.35,1.7,x*s,.18,z*s);put(C.trim,1.7,.35,1.7,x*s,5.1,z*s);put('#ffd97a',.5,.6,.5,x*s,5.6,z*s,0,true)}
  block(C.stone2,13*s,5*s,6,1.5,5.6);put(C.trim,6,.1,5.6,13*s,1.52,5*s);
  for(let i=0;i<4;i++)block(C.stone,13*s,(8.15+i*.7)*s,4,1.2-i*.3,.7);
  block(C.trim,10.3*s,4.2*s,.4,.75,3.4,1.5);
  block(C.stone,-10.6*s,7*s,4.4,1.15,.8);put(C.trim,4.7,.12,1.05,-10.6*s,1.2,7*s);
  block(C.wood,-12.4*s,12.6*s,3,2.6,.9);for(let r=0;r<3;r++)for(let i=0;i<9;i++)put(['#e0596b','#4f86f0','#ffcf4a','#58b368','#a06be0'][(i*3+r*2)%5],.22,.5+((i*7+r)%3)*.06,.94,(-13.5+i*.28)*s,.5+r*.82,12.6*s);
  block(C.green,9.6*s,14.6*s,3.4,1.3,1.4);put(C.stone2,3.7,.4,1.7,9.6*s,.2,14.6*s);for(let i=0;i<5;i++)put(['#ff8fb5','#fff2a8','#ffffff'][i%3],.28,.28,.28,(8.3+i*.65)*s,1.38,(14.3+(i%2)*.6)*s);
  for(const[x,z,h]of[[-6,16,3.4],[8,1,4.4]]){const g=new THREE.Group();cube(g,'#7a48c8',.7,.12,.95,0,0,0,false);cube(g,'#fff8e2',.62,.1,.88,.02,.08,0,false);g.position.set(x*s,h,z*s);scene.add(g);spin.push(t=>{g.rotation.y=t*.5+x;g.rotation.z=.25;g.position.y=h+Math.sin(t+x)*.25})}
 });
 const wall=(x,z,w,d)=>{put(C.stone2,w,7,d,x,3.5,z);put(C.trim,w+.3,.35,d+.3,x,.18,z);put(C.trim,w+.3,.3,d+.3,x,7.1,z);const n=Math.floor(Math.max(w,d)/2);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*2;put(C.stone,w>d?1.1:w,.9,w>d?d:1.1,w>d?x+o:x,7.65,w>d?z:z+o)}};
 for(const s of[1,-1]){wall((HX+.75)*s,0,1.5,HZ*2+3);wall(0,(HZ+.75)*s,HX*2+3,1.5);
  for(let i=0;i<7;i++){const z=-18+i*6;put('#ffe39a',.08,2,1.1,(HX-.02)*s,4,z,0,true);put(C.trim,.14,.2,1.5,(HX-.04)*s,2.9,z);put(C.trim,.14,.2,1.5,(HX-.04)*s,5.1,z);put(C.dark,.1,2,.1,(HX-.08)*s,4,z)}
  for(let i=0;i<5;i++){const x=-12+i*6,c=s>0?'#4f86f0':'#f0668a';if(i==2)continue;put(c,1.8,3.4,.08,x,4.3,(HZ-.05)*s);put(C.gold,1.8,.18,.1,x,2.75,(HZ-.06)*s);put(C.gold,.6,.6,.1,x,4.5,(HZ-.08)*s,0)}
  put(C.wood,3.4,4.4,.12,0,2.2,(HZ-.05)*s);put(C.gold,.2,.2,.2,.5,2.2,(HZ-.15)*s);put(C.trim,4.2,.4,.3,0,4.6,(HZ-.1)*s)}
 const cone=(c,r,h,x,y,z,n=8)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,n),mat(c));m.position.set(x,y,z);m.rotation.y=Math.PI/n;scene.add(m)};
 const tower=(x,z,w,h,c=C.roof)=>{put(C.stone,w,h,w,x,h/2,z);put(C.trim,w+.5,.5,w+.5,x,h,z);cone(c,w*.92,w*1.5,x,h+w*.75+.2,z);put(C.gold,.25,.9,.25,x,h+w*1.5+.4,z);for(const y of[.55,.8])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])put('#ffe39a',a?.1:.9,1.5,b?.1:.9,x+a*w/2,h*y,z+b*w/2,0,true)};
 for(const a of[1,-1])for(const b of[1,-1])tower((HX+1.5)*a,(HZ+1.5)*b,5,12);
 for(const s of[1,-1]){put(C.stone,20,13,8,0,6.5,(HZ+7)*s);put(C.trim,20.6,.5,8.6,0,13,(HZ+7)*s);for(let i=0;i<5;i++)put(C.roof,20-i*2.5,1.2,8-i*1.4,0,13.8+i*1.15,(HZ+7)*s);tower(-7.5,(HZ+9)*s,4.4,20,'#3f7fc8');tower(7.5,(HZ+9)*s,4.4,18,'#c8567e');tower(0,(HZ+13)*s,6,27);
  for(let i=0;i<6;i++)put('#ffe39a',1.4,3,.1,-7.5+i*3,10,(HZ+2.95)*s,0,true)}
 for(let i=0;i<34;i++){const a=i*2.399,r=48+(i*37%46),x=Math.cos(a)*r,z=Math.sin(a)*r,k=1.3+(i%4)*.35;put(C.wood,.9*k,3*k,.9*k,x,1.5*k,z);put(i%2?C.green:C.green2,4*k,2.4*k,4*k,x,4*k,z);put(i%2?C.green2:C.green,2.6*k,2*k,2.6*k,x,5.9*k,z)}
 for(const[x,y,z,k]of[[-58,30,-60,1],[62,38,-40,1.3],[-50,34,55,1.1],[56,28,62,.9]]){put('#7cc98a',15*k,2*k,13*k,x,y,z);put('#a98a78',11*k,3*k,10*k,x,y-2.4*k,z);put('#8f7263',6*k,3.4*k,5*k,x,y-5.4*k,z);put(C.stone,3*k,8*k,3*k,x,y+5*k,z);cone(C.roof,2.9*k,4.6*k,x,y+11.2*k,z);put(C.green2,3*k,3*k,3*k,x+4.5*k,y+2.4*k,z+2*k)}
 if(!PB)for(let i=0;i<16;i++){const a=i*.9,r=85+(i%4)*14,x=Math.cos(a)*r,z=Math.sin(a)*r,y=36+(i*7%22);put('#ffffff',16,3.4,7,x,y,z,0,true);put('#fff4fb',9,3.4,6,x+2,y+2.6,z,0,true)}
 const sky=new THREE.Mesh(new THREE.SphereGeometry(280,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){vec3 a=vec3(1.,.80,.78),b=vec3(.62,.60,.98),c=vec3(.30,.42,.92);float t=clamp(h,0.,1.);gl_FragColor=vec4(t<.28?mix(a,b,t/.28):mix(b,c,(t-.28)/.72),1.);}'}));if(PB)scene.add(PB.sky('dusk',280,sun.position));else scene.add(sky);
 const o=new THREE.Object3D();
 for(const k in inst){const{c,lit,a}=inst[k],m=new THREE.InstancedMesh(CUBE,lit?glow(c):PB?mats.bag=mats.bag||std({},'plain',true):mat(c),a.length);if(!lit&&PB){PB.inst(m,a.map(()=>[c,kind(c)]),'box');const q=new THREE.Color(c);a.forEach((_,i)=>m.setColorAt(i,q))}a.forEach(([w,h,d,x,y,z,ry],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=!lit;m.frustumCulled=false;scene.add(m)}
 still=scene.children.filter(o=>o!==cam&&!o.isLight&&!moving.has(o));
};
build();
const PR=.42,over=(o,b)=>Math.abs(o.x-b.x)<b.w/2+PR&&Math.abs(o.z-b.z)<b.d/2+PR;
const solid=o=>boxes.some(b=>over(o,b)&&o.y<b.h-.35&&o.y+2>b.y0);
const move=(o,dx,dz,dt)=>{const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));let ok=true;
 for(let i=0;i<n;i++)for(const[k,d,l]of[['x',dx/n,HX-.5],['z',dz/n,HZ-.5]]){const p=o[k];o[k]=Math.max(-l,Math.min(l,p+d));if(solid(o)){o[k]=p;ok=false}}
 let fl=0;for(const b of boxes)if(over(o,b)&&o.y>=b.h-.36)fl=Math.max(fl,b.h);
 o.vy-=CFG.GRAV*dt;o.y+=o.vy*dt;const was=o.air;o.air=true;
 if(o.y<=fl||!was&&o.vy<=0&&o.y-fl<.4){o.y=fl;o.vy=0;o.air=false}
 return ok};
const slab=(o,d,a,b)=>{let t0=0,t1=Infinity;for(const k of['x','y','z']){if(Math.abs(d[k])<1e-9){if(o[k]<a[k]||o[k]>b[k])return Infinity;continue}let p=(a[k]-o[k])/d[k],q=(b[k]-o[k])/d[k];if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return Infinity}return t0};
const rayWorld=(o,d)=>{let t=d.y<0?Math.max(0,-o.y/d.y):Infinity;for(const b of boxes)t=Math.min(t,slab(o,d,{x:b.x-b.w/2,y:b.y0,z:b.z-b.d/2},{x:b.x+b.w/2,y:b.h,z:b.z+b.d/2}));
 for(const[k,l]of[['x',HX],['z',HZ]])if(d[k]){const q=((d[k]>0?l:-l)-o[k])/d[k];if(q>=0&&o.y+d.y*q<7)t=Math.min(t,q)}return t};
const rayMan=(o,d,m,r=0)=>slab(o,d,{x:m.x-.45-r,y:m.y-r,z:m.z-.45-r},{x:m.x+.45+r,y:m.y+(m.tall||2.1)+r,z:m.z+.45+r});
const sees=(a,b)=>{const d=v3(b.x-a.x,b.y-a.y,b.z-a.z),l=d.length();return l<.01||rayWorld(a,d.divideScalar(l))>=l-.05};
const GW=HX*2,GH=HZ*2,free=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)free.push(!boxes.some(b=>b.y0<1.8&&b.h>.35&&Math.abs(i+.5-HX-b.x)<b.w/2+.5&&Math.abs(j+.5-HZ-b.z)<b.d/2+.5));
const cell=(x,z)=>{const i=Math.max(0,Math.min(GW-1,Math.floor(x+HX))),j=Math.max(0,Math.min(GH-1,Math.floor(z+HZ)));let best=-1,bd=1e9;if(free[j*GW+i])return j*GW+i;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const p=i+a,q=j+b;if(p<0||q<0||p>=GW||q>=GH||!free[q*GW+p])continue;const d=a*a+b*b;if(d<bd){bd=d;best=q*GW+p}}return best};
const at=c=>({x:c%GW+.5-HX,z:Math.floor(c/GW)+.5-HZ});
const field=goal=>{const f=new Int16Array(GW*GH).fill(-1),q=[goal];f[goal]=0;for(let h=0;h<q.length;h++){const c=q[h],i=c%GW,j=(c-i)/GW;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,r=j+b,n=r*GW+p;if(p<0||r<0||p>=GW||r>=GH||!free[n]||f[n]>=0)continue;f[n]=f[c]+1;q.push(n)}}return f};
const stepTo=(f,x,z)=>{const c=cell(x,z),i=c%GW,j=(c-i)/GW;let best=c,bv=f[c]<0?1e9:f[c];const ok=(p,r)=>p>=0&&r>=0&&p<GW&&r<GH&&free[r*GW+p]&&f[r*GW+p]>=0;
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!ok(i+a,j+b)||a&&b&&(!ok(i+a,j)||!ok(i,j+b)))continue;const v=f[(j+b)*GW+i+a]-(a&&b?.4:0);if(v<bv){bv=v;best=(j+b)*GW+i+a}}return at(best)};
const vm={l:std({vertexColors:true},'cloth'),g:(FXOK?Post.mark:m=>m)(new THREE.MeshBasicMaterial({vertexColors:true}))};
const bake=(root,to,ok)=>{const S={l:[[],[],[]],g:[[],[],[]]},old=[];to.updateMatrixWorld(true);const inv=to.matrixWorld.clone().invert(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),p=v3(0,0,0);
 root.traverse(m=>{if(!m.isMesh||!ok(m))return;const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,a=q.attributes.position,b=q.attributes.normal,s=S[m.material.isMeshBasicMaterial?'g':'l'],c=m.material.color;M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(M);s[0].push(p.x,p.y,p.z);p.fromBufferAttribute(b,i).applyMatrix3(N).normalize();s[1].push(p.x,p.y,p.z);s[2].push(c.r,c.g,c.b)}old.push(m)});
 old.forEach(m=>m.parent.remove(m));for(const k in S){if(!S[k][0].length)continue;const q=new THREE.BufferGeometry();['position','normal','color'].forEach((n,i)=>q.setAttribute(n,new THREE.Float32BufferAttribute(S[k][i],3)));const m=new THREE.Mesh(q,vm[k]);m.castShadow=m.receiveShadow=k=='l';m.baked=true;to.add(m)}};
const tag=(t,c,ally)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(256,64,g=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(4,6,248,52,16):g.rect(4,6,248,52);g.fill();g.fillStyle='#fff';g.font='700 30px "Noto Sans KR","Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,33,232)}),transparent:true,depthTest:!ally,fog:false}));s.scale.set(1.7,.425,1);s.position.y=3.35;return s};
const face=()=>mats.face=mats.face||std({map:canvasTex(128,128,g=>{g.fillStyle='#ffdcb4';g.fillRect(0,0,128,128);g.fillStyle='#2a1b54';g.fillRect(30,50,16,26);g.fillRect(82,50,16,26);g.fillStyle='#fff';g.fillRect(34,54,6,8);g.fillRect(86,54,6,8);g.fillStyle='#ffb3a8';g.fillRect(16,82,18,9);g.fillRect(94,82,18,9);g.lineWidth=7;g.lineCap='round';g.strokeStyle='#2a1b54';g.beginPath();g.moveTo(48,90);g.quadraticCurveTo(64,106,80,90);g.stroke()})});
const gem=(k,s)=>{const c=CLASSES[k],m=new THREE.Mesh(k=='fire'?new THREE.IcosahedronGeometry(s,0):new THREE.OctahedronGeometry(s*1.1),glow(c.col));if(k=='ice')m.scale.y=1.5;const i=new THREE.Mesh(m.geometry,glow(c.lit));i.scale.setScalar(.6);i.position.z=s*.55;m.add(i);return m};
const staff=(k,sh)=>{const g=new THREE.Group();cube(g,C.wood,.07,.07,1.15,0,0,0,sh);cube(g,C.gold,.11,.11,.08,0,0,-.4,sh);cube(g,C.gold,.1,.1,.07,0,0,.5,sh);
 if(k=='fire')for(const s of[1,-1]){const a=cube(g,'#8a3a26',.06,.06,.3,s*.12,0,-.66,sh);a.rotation.y=s*.35;const b=cube(g,C.gold,.05,.05,.14,s*.13,0,-.85,sh);b.rotation.y=-s*.5}
 else for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=cube(g,'#d8f6ff',.05,.05,.24,x*.12,y*.12,-.64,sh);a.rotation.y=-x*.5;a.rotation.x=y*.5}
 const j=g.gem=gem(k,.12);j.rotation.x=k=='ice'?Math.PI/2:0;j.position.z=-.76;g.add(j);return g};
const wizard=(k,robe,team)=>{const c=CLASSES[k],r=ROBES[robe]?.[1]||c.robe,g=new THREE.Group(),skin='#ffdcb4',lo=dark(r,.72);
 const limb=(col,x,y,h,w)=>{const p=new THREE.Group();p.position.set(x,y,0);cube(p,col,w,h,.3,0,-h/2,0);g.add(p);return p};
 g.legs=[limb('#3a2f5e',-.17,.6,.6,.3),limb('#3a2f5e',.17,.6,.6,.3)];
 cube(g,r,.74,.8,.42,0,1.12,0);cube(g,lo,.86,.36,.54,0,.62,0);cube(g,C.gold,.76,.09,.44,0,.86,0);cube(g,c.col,.2,.2,.04,0,.87,.22);cube(g,team||light(r,.75),.16,.5,.03,0,1.24,.21);cube(g,team||lo,.7,1,.07,0,1,-.25);if(team)cube(g,team,.8,.12,.48,0,1.5,0);
 g.arms=[limb(r,.52,1.48,.62,.28),limb(r,-.52,1.48,.62,.28)];g.arms.forEach(a=>{cube(a,lo,.36,.2,.38,0,-.5,0);cube(a,skin,.24,.16,.24,0,-.66,0)});
 const h=g.head=new THREE.Group();h.position.y=1.77;g.add(h);const s=mat(skin),m=cube(h,s,.52,.5,.5,0,0,0);m.material=[s,s,s,s,face(),s];
 if(k=='fire'){cube(h,'#5b3418',.57,.34,.16,0,.05,-.22);for(const x of[-.2,0,.2])cube(h,'#5b3418',.14,.1,.08,x,.2,.25);
  cube(h,lo,1.02,.08,1.02,0,.3,0);cube(h,c.col,.68,.1,.68,0,.39,0);[[.62,.22,.52,0],[.46,.22,.72,-.04],[.3,.2,.91,-.1],[.17,.18,1.07,-.18]].forEach(([w,t,y,z])=>cube(h,r,w,t,w,0,y,z));const t=gem('fire',.12);t.position.set(0,1.22,-.24);h.add(t)}
 else{cube(h,'#eaf6ff',.58,.42,.16,0,0,-.22);cube(h,'#eaf6ff',.56,.12,.1,0,.2,.24);cube(h,r,.66,.2,.62,0,.31,-.03);for(const x of[-.31,.31])cube(h,r,.1,.62,.5,x,.03,-.08);cube(h,r,.66,.62,.1,0,.03,-.33);
  [[-.24,.3],[0,.5],[.24,.3]].forEach(([x,l])=>{const q=new THREE.Mesh(new THREE.OctahedronGeometry(.13),glow(x?'#8fe4ff':'#c4f4ff'));q.scale.y=l*5;q.position.set(x,.42+l*.35,.12);h.add(q)})}
 const hand=new THREE.Group(),st=staff(k,true);hand.rotation.x=Math.PI/2;hand.position.set(0,-.66,0);st.rotation.y=Math.PI;st.position.z=.25;hand.add(st);g.arms[1].add(hand);
 const b=g.bub=new THREE.Mesh(new THREE.SphereGeometry(1.35,16,10,0,Math.PI,.35,2.2),clear(light(c.col,.35),.42));b.position.y=1.05;b.visible=false;g.add(b);
 bake(g,g,m=>m.parent===g&&m!==b);bake(h,h,q=>q!==m);for(const p of[...g.legs,...g.arms])bake(p,p,()=>true);
 return g};
const pose=(g,t,run,aim)=>{const s=Math.sin(t*10)*.75*run;g.legs[0].rotation.x=s;g.legs[1].rotation.x=-s;g.arms[0].rotation.x=aim?-.5-s*.4:-s*.8;g.arms[1].rotation.x=aim?-1.45:-.55+Math.sin(t*2)*.05};
const drop=g=>{if(!g)return;g.parent?.remove(g);g.traverse(m=>{if(m.baked)m.geometry.dispose();if(m.isSprite){m.material.map.dispose();m.material.dispose()}})};
const size=()=>{R3.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();PX?.size()};addEventListener('resize',size);size();PX?.onChange(size);
let slow=0,cnt=0;const watch=(dt,ms)=>{if(PX)return PX.tune(ms);cnt++;slow+=dt;if(cnt<90)return;const f=slow/cnt;cnt=slow=0;if(f>.028&&ratio>.7){ratio=Math.max(.7,ratio*.85);R3.setPixelRatio(ratio);size()}else if(f>.028&&R3.shadowMap.enabled&&ratio<=.7){sun.castShadow=false}};
const warm=()=>{try{PX?.warm();R3.compile(scene,cam)}catch(e){console.warn(e)}};
return{warm,get level(){return PX?PX.level:null},R3,scene,cam,mat,glow,clear,cube,v3,light,boxes,HX,HZ,move,solid,rayWorld,rayMan,sees,cell,at,field,stepTo,free,wizard,tag,staff,gem,pose,drop,size,watch,tick:t=>spin.forEach(f=>f(t)),draw:()=>{PB?.before(scene,still);PX?PX.draw(scene,cam):R3.render(scene,cam)}}})();
