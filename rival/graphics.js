/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const GFX=(()=>{
const arg=k=>(new RegExp('[?&]'+k+'=([\\w.]+)').exec(location.search)||[])[1];
const ok=typeof Post!='undefined'&&Post.ok&&typeof PBR!='undefined'&&PBR.ok&&arg('gfx')!='off';
if(ok)Object.assign(Post.opt,{cap:1.5,aces:true});
const LEVEL=[{n:0,step:5,leaf:0},{sky:1,n:110,pool:1,sway:.6,amb:1,leaf:.5,wet:1,tex:1,step:3},{sky:1,n:220,pool:1,sway:1,amb:1,leaf:1,wet:1,tex:1,step:0}];
const MAP={base:{fog:.008},block:{fog:.0095},river:{fog:.0048},expo:{fog:.0044,water:[[13.4,0],[-13.4,0]]},park:{fog:.0042,hour:21.5}};
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),C=ok?[new THREE.Color(),new THREE.Color()]:0,mix=(a,b,t)=>'#'+C[0].set(a).lerp(C[1].set(b),cl(t)).getHexString();
let G,P,cur='',want='auto',lv=-1,L=LEVEL[2],len=0,moon=null,next=0,t=0;

const now=()=>{const d=new Date(),h=arg('hour');if(h!==undefined)d.setHours(+h|0,(+h%1)*60);return d};
const tod=()=>{const d=now(),h=(MAP[cur]||MAP.base).hour??d.getHours()+d.getMinutes()/60,[U,D]=G.sunTimes(),up=U[d.getMonth()],dn=D[d.getMonth()],q=(h-up)/(dn-up),
 el=q>=0&&q<=1?Math.sin(Math.PI*q):-Math.sin(Math.PI*((h-dn+24)%24)/(24-dn+up)),day=cl(el),night=el<0?cl(.6-el*3):0,low=el>-.25?cl(1-Math.abs(el)*3.2):0,am=h<12.5;
 return{h,el,day,night,low,ang:Math.PI*cl(q),lights:Math.max(night,low*.6),
  top:mix(mix('#3a6aa6','#0a1230',night),'#3b4f8a',low*.5),mid:mix(mix('#9fb9cf','#121b38',night),am?'#e8a98a':'#d9825a',low),
  fog:mix(mix('#c3d3dc','#1a2442',night),am?'#e9b596':'#e39a6a',low*(1-night)),sun:mix(mix('#fff0d2','#ff9450',low),'#a9bcf2',night)}};

let sky,U;
const makeSky=()=>{U={tx:{value:null},on:{value:0},rot:{value:0},sat:{value:1},tint:{value:new THREE.Color()},top:{value:new THREE.Color()},mid:{value:new THREE.Color()},fog:{value:new THREE.Color()}};
 sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
  fragmentShader:'varying vec3 d;uniform samplerCube tx;uniform float on,rot,sat;uniform vec3 tint,top,mid,fog;void main(){vec3 n=normalize(d);float h=max(n.y,0.),c=cos(rot),s=sin(rot);vec3 k=mix(mid,top,smoothstep(.05,.7,h));if(on>.5){k=textureCube(tx,vec3(-(n.x*c-n.z*s),h,n.x*s+n.z*c)).rgb;k=max(mix(vec3(dot(k,vec3(.3,.6,.1))),k,sat),0.)*tint;}gl_FragColor=vec4(mix(fog,k,smoothstep(0.,.2,n.y)),1.);}'}));
 sky.frustumCulled=false;sky.renderOrder=-10;G.scene.add(sky)};
const pic={},got=n=>{if(pic[n])return;pic[n]={};const s=document.createElement('script');s.src='sky_'+n+'.js';
 s.onload=async()=>{try{const F=window.GFX_SKY[n],z=touch?512:1024,I=await Promise.all(F.map(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=c.height=z;c.getContext('2d').drawImage(i,0,0,z,z);return c})),e=document.createElement('canvas');e.width=e.height=z;I.splice(3,0,e);window.GFX_SKY[n]=null;
  const x=new THREE.CubeTexture(I);x.generateMipmaps=false;x.minFilter=THREE.LinearFilter;x.needsUpdate=true;pic[n].x=x}catch(e){console.warn('하늘 사진 없이 그립니다',e)}};document.body.append(s)};
const skyStep=mode=>{const n=P.el<0?'night':'day',p=pic[n];if(!L.sky){U.on.value=0;return}if(!p)return void(performance.now()>2500&&got(n));if(p.x&&U.tx.value!==p.x&&mode!='fight')U.tx.value=p.x;U.on.value=p.x&&U.tx.value===p.x?1:0};

const light=()=>{P=tod();const n=P.el<0,s=G.sun;
 if(n)s.position.copy(moon);else s.position.set(-Math.cos(P.ang)*.85,Math.max(.42,P.day)*.95,.45).normalize().multiplyScalar(len);
 G.px.night(n);G.hemi.intensity=0;
 const amb=Math.round((n?.3:.36+.2*cl(P.day*2.2))*20)/20;
 PBR.look(n?{env:'night',sunCol:P.sun,sun:.24,amb}:{env:'day',sunCol:P.sun,sun:(.55+.5*Math.sqrt(P.day))*(1-P.night),amb});
 const m=MAP[cur]||MAP.base;G.scene.fog.density=m.fog;G.scene.fog.color.set(P.fog);G.scene.background=new THREE.Color(P.fog);
 U.top.value.set(P.top);U.mid.value.set(P.mid);U.fog.value.set(P.fog);wetU.col.value.set(mix('#f2faff','#9fc4e6',n?.8:P.low*.4));U.tint.value.set(mix('#ffffff','#ffb48c',n?0:P.low*.8)).multiplyScalar(n?1.05:.62+.3*cl(P.day*3));
 U.sat.value=n?1:1.15;U.rot.value=n?.6:.648-Math.atan2(s.position.z,s.position.x);
 for(const[k,w]of glass)k.emissiveIntensity=P.lights*w;if(poolM){poolM.opacity=P.lights*.3;headM.color.set(mix('#c9ccd0','#fff1cf',P.lights*1.4));winM.visible=P.lights>.25}
 for(const m of dim)m.color.set(mix('#a9a69d','#ffffff',P.lights*1.4));
 D.uniforms.nt.value=P.night;next=performance.now()+3e5};

const glass=[];let poolM=null,headM,winM;const poolG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),box=new THREE.BoxGeometry(1,1,1),white=new THREE.Color('#fff');
const windows=(m,w,h,R,k=1)=>{if(!ok)return m;const c=document.createElement('canvas');c.width=w/2;c.height=h/2;const g=c.getContext('2d');g.scale(.5,.5);g.fillStyle='#000';g.fillRect(0,0,w,h);let s=w+h+R.length*7;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();r();
 for(const[x,y,W,H]of R)if(r()<.42){g.globalAlpha=.55+r()*.45;g.fillStyle=['#ffd79a','#ffe9c4','#ffc879','#dfe9ff'][r()*4|0];g.fillRect(x,y,W,H)}
 const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;m.emissive.set('#ffffff');m.emissiveMap=x;m.emissiveIntensity=P?P.lights*k:0;glass.push([m,k]);return m};
const dim=new Set();const night=(world,lamps)=>{if(world.userData.gfx)return;world.userData.gfx=true;
 if(!poolM){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#ffd9a0');a.addColorStop(.35,'#8a6a3c');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,64);
  poolM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-48,fog:false});
  headM=Post.mark(new THREE.MeshBasicMaterial());winM=Post.mark(new THREE.MeshBasicMaterial({color:'#ffd592'}))}
 const O=new THREE.Object3D(),inst=(g,m,A,name)=>{const i=new THREE.InstancedMesh(g,m,A.length);A.forEach(([x,y,z,w,h,d],n)=>{O.position.set(x,y,z);O.scale.set(w,h,d);O.updateMatrix();i.setMatrixAt(n,O.matrix);i.setColorAt(n,white)});i.frustumCulled=false;i.name=name||'';world.add(i);return i};
 if(!lamps){const h=G.half()+.7,A=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*h,b*h]);lamps=A.map(([x,z])=>[x*.88,z*.88,17,5.8,19]);world.userData.lamps=lamps;
  for(const[x,z]of A)G.cube(world,'#3a3e46',.2,4,.2,x,4,z,false);inst(box,headM,A.map(([x,z])=>[x*.985,6,z*.985,.9,.2,.9]));
  const W=[];let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(const m of world.children)if(m.scale.x>4.9&&m.scale.y>4.9&&m.scale.x<14&&Math.hypot(m.position.x,m.position.z)>36){const q=m.position,z=m.scale;for(let y=q.y-z.y/2+7;y<q.y+z.y/2-1;y+=2.6)for(const a of[-.28,0,.28]){if(r()<.4)W.push([q.x+a*z.x,y,q.z,1.1,1.1,z.z+.12]);if(r()<.4)W.push([q.x,y,q.z+a*z.z,z.x+.12,1.1,1.1])}}
  if(W.length)inst(box,winM,W)}
 lamps=lamps.filter(l=>l[2]!==0);inst(poolG,poolM,lamps.map(([x,z,r=9])=>[x,.13,z,r,1,r]),'pool')};

let lampAt=0,lampOn=0;const warm=ok?new THREE.Color():null;
const lampStep=()=>{const w=cw,A=clamps;if(t<lampAt||!w)return;lampAt=t+.2;const on=L.pool&&P.lights>.02&&!fin;if(!on){if(lampOn)PBR.lamps([],warm);lampOn=0;return}
 const c=G.cam.position,B=[];for(const[x,z,,y=4.3,r=13]of A){V.set(x,y-.15,z).applyMatrix4(w.matrixWorld);const d=Math.hypot(V.x-c.x,V.z-c.z)-r;if(d<34)B.push([d,V.x,V.y,V.z,r*cl((34-d)/9)])}
 B.sort((a,b)=>a[0]-b[0]);const q=B.slice(0,6).map(b=>b.slice(1)).filter(b=>b[3]>.1);warm.set('#ffb765').multiplyScalar(P.lights*.6);PBR.lamps(q,warm);lampOn=1};

let texAt=0,texT=null;
const gotTex=()=>{if(texAt||!L.tex||performance.now()<1500)return;texAt=1;const s=document.createElement('script');s.src='tex_photo.js';
 s.onload=async()=>{try{const D=window.GFX_TEX,n=D.n,o=new Uint8Array(n*n*4*8).fill(255),px=async(u,w,h)=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,h);g.scale(1,-1);g.drawImage(i,0,0);await new Promise(r=>setTimeout(r));return g.getImageData(0,0,w,h).data};
  for(let k=0;k<4;k++){o.set(await px(D.c[k],n,n),k*n*n*4);const a=await px(D.nr[k],n*3,n),b=(k+4)*n*n*4;for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<3;c++)o[b+(y*n+x)*4+c]=a[(y*n*3+c*n+x)*4]}
  const T=new THREE.DataArrayTexture(o,n,n,8);T.format=THREE.RGBAFormat;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.anisotropy=touch?2:4;T.needsUpdate=true;
  texT=T;window.GFX_TEX=null}catch(e){console.warn('사진 질감 없이 그립니다',e)}};document.body.append(s)};

const waveTex=(d,n)=>{const w=new THREE.DataTexture(d,n,n);w.wrapS=w.wrapT=THREE.RepeatWrapping;w.minFilter=THREE.LinearMipmapLinearFilter;w.magFilter=THREE.LinearFilter;w.generateMipmaps=true;w.needsUpdate=true;return w};
if(ok){const n=128,d=new Uint8Array(n*n*4).fill(255),W=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<22;i++){const a=r()*6.283,f=2+r()*11;W.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),r()*6.283,1/(1+f*.35)])}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let u=0,v=0;for(const[a,b,p,k]of W){const c=Math.cos((a*x+b*y)/n*6.283+p)*k,l=Math.hypot(a,b)||1;u+=c*a/l;v+=c*b/l}d[(y*n+x)*4]=cl(.5+u*.13)*255;d[(y*n+x)*4+1]=cl(.5+v*.13)*255}PBR.wave(waveTex(d,n))}
const water=(p={})=>PBR.std({roughness:.07,...p},'water');
const wetU=ok?{tm:{value:0},px:{value:500},col:{value:new THREE.Color('#eef8ff')}}:null,BL=ok?{transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:null;
const dropM=ok?new THREE.ShaderMaterial({...BL,uniforms:wetU,
 vertexShader:'uniform float tm,px;attribute vec4 a,b;varying float al;void main(){float h=a.x+a.y*pow(.5+.5*sin(tm*1.7+a.z*.9),2.);float v=sqrt(19.6*h)*(.86+.14*b.y),T=2.*v/9.8,k=fract(tm/T+b.x)*T;vec3 p=position+vec3(cos(b.z)*b.w*a.w*k,v*k-4.9*k*k,sin(b.z)*b.w*a.w*k);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float z=max(.1,-q.z);al=(.35+.55*b.y)*smoothstep(.6,1.6,z)*(1.-smoothstep(55.,80.,z));gl_PointSize=clamp((.05+.09*b.y*b.y)*px*projectionMatrix[1][1]/z,1.3,26.);}',
 fragmentShader:'uniform vec3 col;varying float al;void main(){float r=length(gl_PointCoord-.5)*2.,k=1.-smoothstep(.25,1.,r);if(k*al<.02)discard;gl_FragColor=vec4(col,k*al);}'}):null;
const ringM=ok?new THREE.ShaderMaterial({...BL,uniforms:wetU,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-56,
 vertexShader:'varying vec2 u;varying float s;void main(){u=uv*2.-1.;s=instanceMatrix[3].x*3.1+instanceMatrix[3].z;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float tm;uniform vec3 col;varying vec2 u;varying float s;void main(){float r=length(u),a=0.;for(int i=0;i<3;i++){float f=fract(tm*.45+s+float(i)/3.);a+=(1.-smoothstep(.0,.07,abs(r-f)))*(1.-f)*smoothstep(0.,.12,f);}if(a<.02)discard;gl_FragColor=vec4(col,a*.42);}'}):null;
const spray=(world,J)=>{const n=touch?36:72,p=[],a=[],b=[];for(const[x,y,z,h,m,k,s]of J)for(let i=0;i<n;i++){p.push(x,y,z);a.push(h,m,k,s);b.push(Math.random(),Math.random(),Math.random()*6.283,Math.random())}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,4));g.setAttribute('b',new THREE.Float32BufferAttribute(b,4));
 const d=new THREE.Points(g,dropM),r=new THREE.InstancedMesh(poolG,ringM,J.length),O=new THREE.Object3D();J.forEach(([x,y,z,,,,,q],i)=>{O.position.set(x,y+.012,z);O.scale.setScalar(q);O.updateMatrix();r.setMatrixAt(i,O.matrix)});for(const m of[d,r]){m.name='wet';m.frustumCulled=false;m.renderOrder=3;world.add(m)}};

let leafM=null,leafInfo;const cardG=ok?new THREE.PlaneGeometry(1,1):null,leafMat=()=>{if(leafM)return leafM;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<105;i++){const a=r()*6.283,q=Math.sqrt(r())*96,l=15+r()*13,v=165+r()*90|0;g.save();g.translate(128+Math.cos(a)*q,128+Math.sin(a)*q);g.rotate(r()*6.283);g.fillStyle='rgb('+v+','+v+','+(v*.86|0)+')';g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l*.78,l,0);g.quadraticCurveTo(0,l*.78,-l,0);g.fill();g.strokeStyle='rgba(40,50,20,.4)';g.lineWidth=1.6;g.beginPath();g.moveTo(-l,0);g.lineTo(l*.9,0);g.stroke();g.restore()}
 const d=g.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]<8){d.data[i]=d.data[i+1]=205;d.data[i+2]=175;d.data[i+3]=1}const x=new THREE.DataTexture(new Uint8Array(d.data.buffer),256,256);x.minFilter=THREE.LinearMipmapLinearFilter;x.magFilter=THREE.LinearFilter;x.generateMipmaps=true;x.anisotropy=4;x.needsUpdate=true;
 return leafM=PBR.std({map:x,alphaTest:.38,side:THREE.DoubleSide},'leaf')};
let dark=[];const shadeIn=E=>{const c=new THREE.Color(),S=new Set(),put=(b,k)=>{const a=b[8]?.at;if(a){a[0].setColorAt(a[1],c.set(b[6]).multiplyScalar(k));S.add(a[0])}};for(const b of dark)put(b,1);if(E)dark=E.map(e=>e[1]);if(L.leaf)for(const b of dark)put(b,.6);for(const m of S)m.instanceColor.needsUpdate=true};
const leaves=(world,B,cx,cz)=>{const o=world.userData.leaf,max=touch?7000:22000,E=B.map(b=>[Math.hypot(b[0]-cx,b[2]-cz),b]).filter(e=>e[0]<75).sort((a,b)=>a[0]-b[0]);
 const m=o||PBR.inst(new THREE.InstancedMesh(cardG,leafMat(),max),Array.from({length:max},()=>['#fff','leaf']),'leaf');if(!o){world.userData.leaf=m;m.name='leaf';m.frustumCulled=false;m.receiveShadow=true;world.add(m)}
 let s=9,n=0;const r=()=>(s=(s*16807)%2147483647)/2147483647,q=new THREE.Vector3(),v=new THREE.Vector3(),c=new THREE.Color();if(!m.instanceColor)m.setColorAt(0,c);const A=m.instanceMatrix.array,K=m.instanceColor.array;
 const need=([e,[,,,w,h,d,,bx]])=>{const z0=cl(Math.cbrt(w*h*d)*.6,.42,1.7);return[z0,Math.min(170,(bx?2*(w+d)*h+w*d:1.05*(w*h+h*d+w*d))/(z0*z0)*(e<30?5:e<48?4.4:2))]},all=E.reduce((p,b)=>p+need(b)[1]+.5,0),cut=Math.min(1,max/all);leafInfo=[E.length,Math.round(all),max];
 for(let odd=0;odd<2;odd++)for(const b of E){const[z0,k0]=need(b),k=Math.max(3,Math.round(k0*cut)),[x,y,z,w,h,d,col,bx]=b[1];c.set(col);
  for(let i=odd;i<k&&n<max;i+=2){if(bx){const f=r()*(w*d+2*h*(w+d));if(f<w*d)v.set(0,1,0),q.set((r()-.5)*w,h/2,(r()-.5)*d);else if(f<w*d+2*h*w){const g=r()<.5?-1:1;v.set(0,.2,g);q.set((r()-.5)*w,(r()-.5)*h,g*d/2)}else{const g=r()<.5?-1:1;v.set(g,.2,0);q.set(g*w/2,(r()-.5)*h,(r()-.5)*d)}}
   else{const a=i*2.39996+x*7+(r()-.5)*.5,u=(i+.5)/k*1.75-.75,p=Math.sqrt(1-Math.min(1,u*u));v.set(Math.cos(a)*p,u,Math.sin(a)*p);q.set(v.x*w*.57,v.y*h*.57,v.z*d*.57)}
   let nx=v.x+(r()-.5)*1.5,ny=v.y+(r()-.5)*1.5,nz=v.z+(r()-.5)*1.5,e=1/(Math.hypot(nx,ny,nz)||1);nx*=e;ny*=e;nz*=e;let tx=r()-.5,ty=r()-.5,tz=r()-.5;const g=tx*nx+ty*ny+tz*nz;tx-=g*nx;ty-=g*ny;tz-=g*nz;
   const l=bx?.42+r()*.2:z0*(.75+r()*.5),p=n*16;e=l/(Math.hypot(tx,ty,tz)||1);tx*=e;ty*=e;tz*=e;A[p]=tx;A[p+1]=ty;A[p+2]=tz;A[p+4]=ny*tz-nz*ty;A[p+5]=nz*tx-nx*tz;A[p+6]=nx*ty-ny*tx;A[p+8]=nx*l;A[p+9]=ny*l;A[p+10]=nz*l;A[p+12]=x+q.x;A[p+13]=y+q.y;A[p+14]=z+q.z;A[p+15]=1;
   const h1=.86+r()*.42+v.y*.1;K[n*3]=c.r*h1;K[n*3+1]=c.g*h1;K[n*3+2]=c.b*h1;n++}}
 shadeIn(E);m.userData.full=n;m.count=Math.floor(n*(L.leaf||0));m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true};

const N=220;let pts;
const D=ok?new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0},nt:{value:0},px:{value:500}},
 blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
 vertexShader:'uniform float tm,nt,px;attribute float ph;varying float a;void main(){vec3 b=vec3(40.,1.,40.),p=position;p.x+=sin(tm*.3+ph)*1.4+tm*.12*(1.-nt);p.z+=cos(tm*.27+ph)*1.4;vec2 o=cameraPosition.xz-20.;p.xz=mod(p.xz-o,40.)+o;p.y+=sin(tm*.5+ph*2.)*.5;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float z=-v.z;float w=mix(.5,pow(.5+.5*sin(tm*1.6+ph*5.),2.),nt);a=w*smoothstep(1.2,3.,z)*(1.-smoothstep(14.,20.,z));gl_PointSize=min(24.,mix(.075,.2,nt)*px*projectionMatrix[1][1]/max(z,.1));}',
 fragmentShader:'uniform float nt;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.,k=1.-smoothstep(.1,1.,r);if(k*a<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.95,.8)*.55,vec3(.85,1.,.42),nt)*k*k*a,nt*k*a);}'}):null;
const makePts=()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(N*3),h=new Float32Array(N);for(let i=0;i<N;i++){p[i*3]=Math.random()*40;p[i*3+1]=.6+Math.random()*5.5;p[i*3+2]=Math.random()*40;h[i]=Math.random()*6.283}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('ph',new THREE.BufferAttribute(h,1));pts=new THREE.Points(g,D);pts.frustumCulled=false;pts.renderOrder=5;G.scene.add(pts)};

let A=null,foot=0;
const sound=()=>{const c=G.audio();if(!c)return null;const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const gain=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},out=gain(0,c.destination),amb=gain(1,out);
 const noise=(type,f,q,v)=>{const s=c.createBufferSource(),k=c.createBiquadFilter(),g=gain(v,amb);s.buffer=b;s.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;s.connect(k).connect(g);s.start(0,Math.random());return g.gain};
 const osc=(f,to)=>{const o=c.createOscillator();o.frequency.value=f;o.connect(to);o.start()};
 const wind=noise('lowpass',400,.7,.1),car=noise('lowpass',120,.7,.12),water=noise('bandpass',1800,.6,0);const sw=c.createGain();sw.gain.value=.06;sw.connect(wind);osc(.07,sw);
 const bug=gain(0,amb),am=c.createGain();am.gain.value=0;am.connect(bug.gain);osc(28,am);osc(4300,bug);
 return{c,out:out.gain,amb:amb.gain,water,bug:am.gain,step(){const n=c.currentTime,s=c.createBufferSource(),k=c.createBiquadFilter(),g=gain(0,out);s.buffer=b;k.type='lowpass';k.frequency.value=600+Math.random()*250;g.gain.setValueAtTime(.3,n);g.gain.exponentialRampToValueAtTime(.001,n+.12);s.connect(k).connect(g);s.start(n,Math.random());s.stop(n+.15)}}};
const hear=(mode,me)=>{const play=mode=='fight'||mode=='count',vol=G.mute()||document.hidden?0:play?.45:mode=='quiz'?.16:0;
 if(!A){if(!vol||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{A=sound()}catch(e){}if(!A){A={off:1};return}}if(A.off)return;
 const n=A.c.currentTime,set=(p,v)=>p.setTargetAtTime(v,n,.25);if(t>=(A.at||0)){A.at=t+.2;set(A.out,vol);set(A.amb,L.amb?1:0);set(A.bug,P.night*.012);
  const w=(MAP[cur]||MAP.base).water;let k=0;if(w)for(const[x,z]of w)k=Math.max(k,Math.min(.4,4/(Math.hypot(me.x-x,me.z-z)+4)));set(A.water,k)}
 const f=Math.floor((me.bob||0)/Math.PI);if(f!=foot){foot=f;if(mode=='fight'&&!me.air&&vol)A.step()}};
document.addEventListener('visibilitychange',()=>{if(A?.out&&document.hidden)A.out.setTargetAtTime(0,A.c.currentTime,.05)});

let amp=0,was=0;const V=ok?new THREE.Vector3():null,O=ok?new THREE.Vector3():null;
const draw=(f,me,on)=>{const k=calm?0:L.sway||0,c=G.cam;if(!on||!k||amp<.01)return f();O.copy(c.position);V.set(1,0,0).applyQuaternion(c.quaternion).multiplyScalar(Math.sin((me.bob||0)*.5)*.03*k*amp);V.y+=Math.sin(me.bob||0)*.018*k*amp;c.position.add(V);try{f()}finally{c.position.copy(O);c.updateMatrixWorld()}};

const level=()=>arg('level')?cl(+arg('level'),0,2):want!='auto'?want:G.px.level<2?2:G.px.level<4?1:0;
const setLv=()=>{const v=level();if(v==lv)return;lv=v;L=LEVEL[v];pts.visible=!!L.n;pts.geometry.setDrawRange(0,L.n);shine();shadeIn()};
const shine=()=>P&&G.scene.traverse(o=>{const k=o.name;if(k=='pool')o.visible=!!L.pool&&P.lights>.02;else if(k=='dusk')o.visible=P.lights>.12;else if(k=='wet')o.visible=!!L.wet;else if(k=='jet')o.visible=!L.wet;else if(k=='leaf'){o.visible=!!L.leaf;o.count=Math.floor(o.userData.full*(L.leaf||0))}});
const init=o=>{G=o;moon=new THREE.Vector3(0,60,0);makeSky();makePts();if(arg('level'))want=+arg('level')};
let cw=null,clamps=[],fin=0;const map=(k,world,lamps)=>{cur=k;cw=world;lampAt=0;moon.copy(G.sun.position);len=moon.length();world.traverse(m=>{if(m.name=='sky')m.visible=false;if(m.name=='lamp')dim.add(m.material)});night(world,lamps);clamps=lamps||world.userData.lamps||[];light();if(lv<0)setLv();shine()};
const pick=v=>{want=v==='auto'?v:cl(+v|0,0,2);G.px.fix(want==='auto'?null:LEVEL[want].step||(touch?1:0));setLv()};
const step=(dt,mode,me,zoom)=>{t+=dt;D.uniforms.tm.value=t;D.uniforms.px.value=G.r3.domElement.height*.5;setLv();skyStep(mode);gotTex();if(texT&&mode!='fight'){PBR.photo(texT);texT=null}PBR.flow(t);wetU.tm.value=t;wetU.px.value=D.uniforms.px.value;lampStep();
 const b=me.bob||0;amp+=((mode=='fight'&&b!=was&&!me.air&&!zoom?1:0)-amp)*Math.min(1,dt*8);was=b;hear(mode,me);
 if(mode=='menu'&&performance.now()>next){next=performance.now()+3e5;if(tod().el<0!=P.el<0)G.rebuild();else light()}};
const final=on=>{fin=on;if(!P)return;if(on){PBR.lamps([],warm);lampOn=0}if(on){PBR.look({env:'day',sunCol:'#fff0d2',sun:1.05,amb:.55});G.px.night(false)}else{light();shine()}if(A?.out)A.out.setTargetAtTime(0,A.c.currentTime,.2)};
const ahead=()=>[['river expo',leafMat,'inst',1],['river',()=>water(),'',1],['expo',()=>water({transparent:true,opacity:.9}),'',1],['river expo',()=>dropM,'',0],['river expo',()=>ringM,'inst',0]];
return{ok,get leafInfo(){return leafInfo},init,ahead,water,spray,leaves,map,step,draw,pick,final,windows,now,fog:(c,far)=>new THREE.FogExp2(c,1.2/far),get LEVEL(){return lv},get tod(){return P}}})();
