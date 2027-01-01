/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const Sky=(()=>{
const W=World,{v3,scene}=W,HX=W.HX,HZ=W.HZ;
const R=45,LOW=4,HIGH=40,SOFT=5,
 BODY=.9,UP=1;
const boxes=[],cones=[];
const box=(x,y,z,w,h,d)=>boxes.push({a:[x-w/2,y-h/2,z-d/2],b:[x+w/2,y+h/2,z+d/2]});
const cone=(x,y,z,r,h)=>{cones.push({x,y,z,r,h});box(x,y+h+.35,z,.3,.9,.3)};
const twice=f=>{f(1);f(-1)};
for(const b of W.boxes)box(b.x,(b.y0+b.h)/2,b.z,b.w,b.h-b.y0,b.d);
box(0,5.1,0,1.6,3.4,1.6);
twice(s=>{for(const[x,z]of[[5.6,9.4],[-5.6,9.4],[5,4],[-9.6,1.6]]){box(x*s,5.1,z*s,1.7,.35,1.7);box(x*s,5.6,z*s,.5,.6,.5)}
 box((HX+.75)*s,4.05,0,1.8,8.1,HZ*2+3.3);box(0,4.05,(HZ+.75)*s,HX*2+3.3,8.1,1.8);
 box(0,6.6,(HZ+7)*s,20.6,13.3,8.6);for(let i=0;i<5;i++)box(0,13.8+i*1.15,(HZ+7)*s,20-i*2.5,1.2,8-i*1.4)});
const tower=(x,z,w,h)=>{box(x,h/2+.1,z,w+.1,h+.3,w+.1);cone(x,h+.2,z,w*.92,w*1.5)};
twice(s=>{tower((HX+1.5)*s,HZ+1.5,5,12);tower((HX+1.5)*s,-HZ-1.5,5,12);tower(-7.5,(HZ+9)*s,4.4,20);tower(7.5,(HZ+9)*s,4.4,18);tower(0,(HZ+13)*s,6,27)});
for(let i=0;i<34;i++){const a=i*2.399,r=48+(i*37%46),k=1.3+(i%4)*.35;if(r<R+8)box(Math.cos(a)*r,3.5*k,Math.sin(a)*r,4*k,7*k,4*k)}
const puff=(c,e)=>typeof PBR!='undefined'&&PBR.ok?PBR.std({color:c,emissive:e,emissiveIntensity:.42},'plain'):c,CL=puff('#ffffff','#cdbff5'),CL2=puff('#f3ecff','#bfaef0');
const isles=new THREE.Group();scene.add(isles);
const isle=(x,y,z,k)=>{const g=new THREE.Group();g.position.set(x,y,z);
 const put=(c,w,h,d,a,b,e)=>{W.cube(g,c,w*k,h*k,d*k,a*k,b*k,e*k);box(x+a*k,y+b*k,z+e*k,w*k,h*k,d*k)};
 put(CL,6.4,1.5,4.6,0,0,0);put(CL2,4.2,1.5,5.6,.5,-.35,0);put(CL,3,1.3,3,-2.4,.5,0);put(CL,2.2,1.1,2.4,3.1,.35,0);
 put('#7cc98a',3.4,.5,3,.9,.95,0);put('#d9cfe6',1.3,2.6,1.3,1,2.4,0);put('#5a49b0',1.8,.4,1.8,1,3.85,0);put('#ffcf4a',.5,.5,.5,1,4.3,0);
 isles.add(g)};
isle(0,23,0,1.25);
twice(s=>{isle(25*s,15,13,1);isle(25*s,15,-13,1);isle(33*s,27,0,1.1);isle(14*s,31,20,.9);isle(14*s,31,-20,.9)});
if(typeof PBR!='undefined'&&PBR.ok)PBR.merge(isles);
const edge=new THREE.Mesh(new THREE.CylinderGeometry(R+1,R+1,HIGH+6,72,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{me:{value:v3(0,0,0)}},
 vertexShader:'varying vec3 w;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:'varying vec3 w;varying vec2 u;uniform vec3 me;void main(){float d=distance(w,me),a=1.-smoothstep(4.,16.,d);vec2 g=abs(fract(vec2(u.x*144.,w.y*.5))-.5);float l=smoothstep(.44,.5,max(g.x,g.y));gl_FragColor=vec4(.78,.66,1.,a*(.16+.74*l));}'}));
edge.position.y=(HIGH+6)/2;edge.renderOrder=3;scene.add(edge);
const push=(p,nx,ny,nz,d)=>{p.x+=nx*d;p.y+=ny*d;p.z+=nz*d;const v=p.vx*nx+p.vy*ny+p.vz*nz;if(v<0){p.vx-=nx*v;p.vy-=ny*v;p.vz-=nz*v;return -v}return 0};
const hitBox=(p,o)=>{const Y=p.y+UP,A=o.a,Z=o.b,ex=p.x<A[0]?A[0]-p.x:p.x>Z[0]?p.x-Z[0]:0,ey=Y<A[1]?A[1]-Y:Y>Z[1]?Y-Z[1]:0,ez=p.z<A[2]?A[2]-p.z:p.z>Z[2]?p.z-Z[2]:0;if(ex*ex+ey*ey+ez*ez>=BODY*BODY)return 0;
 const c=[p.x,p.y+UP,p.z],q=c.map((v,i)=>Math.max(o.a[i],Math.min(o.b[i],v))),n=c.map((v,i)=>v-q[i]),l=Math.hypot(...n);if(l>=BODY)return 0;
 if(l>1e-6)return push(p,n[0]/l,n[1]/l,n[2]/l,BODY-l);
 let k=0,s=1,m=1e9;for(let i=0;i<3;i++){if(c[i]-o.a[i]<m){m=c[i]-o.a[i];k=i;s=-1}if(o.b[i]-c[i]<m){m=o.b[i]-c[i];k=i;s=1}}return push(p,k==0?s:0,k==1?s:0,k==2?s:0,m+BODY)};
const hitCone=(p,o)=>{const dx=p.x-o.x,dz=p.z-o.z,q=Math.hypot(dx,dz),y=p.y+UP-o.y;if(q>o.r+BODY||y<-BODY||y>o.h+BODY)return 0;const ux=q>1e-6?dx/q:1,uz=q>1e-6?dz/q:0,L=Math.hypot(o.r,o.h),side=((q-o.r)*o.h+y*o.r)/L;
 if(y>=0&&side<0)return push(p,ux*o.h/L,o.r/L,uz*o.h/L,BODY-side);
 let a,b;if(y<0&&q<o.r){a=q;b=0}else{const t=Math.max(0,Math.min(1,((o.r-q)*o.r+y*o.h)/(L*L)));a=o.r*(1-t);b=o.h*t}
 const na=q-a,nb=y-b,l=Math.hypot(na,nb);if(l>=BODY||l<1e-6)return 0;return push(p,ux*na/l,nb/l,uz*na/l,BODY-l)};
const CELL=6,HALF=54,CN=HALF*2/CELL,REACH=3,cells=new Map(),ALL={b:boxes,c:cones};
const nearBy=(p,l)=>{const i=Math.floor((p.x+HALF)/CELL),j=Math.floor((p.z+HALF)/CELL);if(l>REACH||i<0||j<0||i>=CN||j>=CN)return ALL;const k=j*CN+i;let c=cells.get(k);if(!c){const m=REACH+BODY+1,x0=i*CELL-HALF-m,x1=x0+CELL+m*2,z0=j*CELL-HALF-m,z1=z0+CELL+m*2;
 cells.set(k,c={b:boxes.filter(o=>o.a[0]<x1&&o.b[0]>x0&&o.a[2]<z1&&o.b[2]>z0),c:cones.filter(o=>o.x-o.r<x1&&o.x+o.r>x0&&o.z-o.r<z1&&o.z+o.r>z0)})}return c};
const move=(p,dt)=>{const len=Math.hypot(p.vx,p.vy,p.vz)*dt,n=Math.max(1,Math.ceil(len/.3)),h=dt/n,L=nearBy(p,len);let hit=0;
 for(let i=0;i<n;i++){p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;
  for(let k=0;k<3;k++){let any=0;for(const o of L.b){const f=hitBox(p,o);any=Math.max(any,f)}for(const o of L.c)any=Math.max(any,hitCone(p,o));hit=Math.max(hit,any);if(!any)break}
  const q=Math.hypot(p.x,p.z);if(q>R){p.x*=R/q;p.z*=R/q}p.y=Math.max(LOW,Math.min(HIGH,p.y))}
 return hit};
const bound=(p,dt)=>{const q=Math.hypot(p.x,p.z)||1,t=Math.max(0,Math.min(1,(q-R+SOFT)/SOFT)),ux=p.x/q,uz=p.z/q,out=p.vx*ux+p.vz*uz;
 if(t>0){const cut=Math.max(0,out-22*(1-t))+4*t*dt;p.vx-=ux*cut;p.vz-=uz*cut}
 if(p.vy>0)p.vy=Math.min(p.vy,Math.max(0,HIGH-p.y)*4);else p.vy=Math.max(p.vy,-Math.max(0,p.y-LOW)*4);return t};
const inside=(x,y,z)=>{const p={x,y,z,vx:0,vy:0,vz:0};for(const o of boxes)hitBox(p,o);for(const o of cones)hitCone(p,o);return Math.hypot(p.x-x,p.y-y,p.z-z)};
const O=[0,0,0],D=[0,0,0];
const rayBox=b=>{let t0=0,t1=Infinity;for(let k=0;k<3;k++){if(Math.abs(D[k])<1e-9){if(O[k]<b.a[k]||O[k]>b.b[k])return Infinity;continue}let p=(b.a[k]-O[k])/D[k],q=(b.b[k]-O[k])/D[k];if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return Infinity}return t0};
const rayCone=(o,d,c)=>{const x=o.x-c.x,y=o.y-c.y,z=o.z-c.z,k=c.r/c.h,m=c.r-k*y,A=d.x*d.x+d.z*d.z-k*k*d.y*d.y,B=x*d.x+z*d.z+m*k*d.y,C=x*x+z*z-m*m;if(y>=0&&y<=c.h&&C<=0)return 0;let best=Infinity;const ok=t=>{const h=y+d.y*t;if(t>=0&&h>=0&&h<=c.h)best=Math.min(best,t)};
 if(Math.abs(A)<1e-9){if(Math.abs(B)>1e-9)ok(-C/(2*B))}else{const q=B*B-A*C;if(q>=0){const r=Math.sqrt(q);ok((-B-r)/A);ok((-B+r)/A)}}
 if(d.y){const t=-y/d.y;if(t>=0&&Math.hypot(x+d.x*t,z+d.z*t)<=c.r)best=Math.min(best,t)}return best};
const ray=(o,d)=>{O[0]=o.x;O[1]=o.y;O[2]=o.z;D[0]=d.x;D[1]=d.y;D[2]=d.z;let t=d.y<0?Math.max(0,-o.y/d.y):Infinity;for(const b of boxes)t=Math.min(t,rayBox(b));for(const c of cones)t=Math.min(t,rayCone(o,d,c));return t};
const rayBall=(o,d,x,y,z,r)=>{const a=o.x-x,b=o.y-y,c=o.z-z,B=a*d.x+b*d.y+c*d.z,C=a*a+b*b+c*c-r*r;if(C<=0)return 0;const q=B*B-C;if(q<0||B>0)return Infinity;return -B-Math.sqrt(q)};
const sees=(a,b)=>{const d=v3(b.x-a.x,b.y-a.y,b.z-a.z),l=d.length();return l<.01||ray(a,d.divideScalar(l))>=l-.05};
let VM=null;const fuse=(g,sh)=>{if(!VM){const w=W.wizard('fire',0);VM=w.children.find(m=>m.baked&&!m.material.isMeshBasicMaterial)?.material;W.drop(w);if(!VM)return g}
 const P=[],N=[],C=[],old=[],M=new THREE.Matrix4(),Q=new THREE.Matrix3(),v=v3(0,0,0);g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();
 g.traverse(m=>{if(!m.isMesh||m.baked||m.material.isMeshBasicMaterial||m.material.transparent||!m.material.color||m.material.emissive&&m.material.emissive.getHex())return;const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,a=q.attributes.position,b=q.attributes.normal,c=m.material.color;M.multiplyMatrices(inv,m.matrixWorld);Q.getNormalMatrix(M);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(Q).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}old.push(m)});
 if(old.length<2)return g;for(const m of old)m.parent.remove(m);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(q,VM);m.castShadow=m.receiveShadow=!!sh;m.baked=true;g.add(m);return g};
const broom=(sh=true)=>{const g=new THREE.Group(),c=(k,w,h,d,x,y,z)=>W.cube(g,k,w,h,d,x,y,z,sh);
 c('#9a6240',.09,.09,2.1,0,0,.35);c('#ffcf4a',.13,.13,.1,0,0,1.36);c('#ffcf4a',.2,.2,.12,0,0,-.72);
 for(const[x,y,w,l]of[[0,0,.26,.95],[.14,.03,.15,.8],[-.14,.03,.15,.8],[0,.14,.18,.72],[0,-.13,.2,.84]])c(x||y>0?'#c98d4a':'#b57a3c',w,w,l,x,y,-.74-l/2);
 return fuse(g,sh)};
let HG=null;const trim=g=>g.traverse(m=>{if(!m.isMesh||!Array.isArray(m.material))return;if(!HG){HG=m.geometry.clone();const o=[];for(const q of m.geometry.groups){const l=o.at(-1);if(l&&l.start+l.count==q.start&&m.material[l.materialIndex]===m.material[q.materialIndex])l.count+=q.count;else o.push({...q})}HG.groups=o}m.geometry=HG});
const farOf=g=>{sit(g,0,.5);g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),M=new THREE.Matrix4(),Q=new THREE.Matrix3(),v=v3(0,0,0),P=[],N=[],C=[];
 g.traverse(m=>{if(!m.isMesh||m===g.bub||m.material.transparent)return;const t=Array.isArray(m.material)?m.material[0]:m.material,c=t.color,q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,a=q.attributes.position,b=q.attributes.normal,k=q.attributes.color;M.multiplyMatrices(inv,m.matrixWorld);Q.getNormalMatrix(M);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(Q).normalize();N.push(v.x,v.y,v.z);if(t.vertexColors&&k)C.push(k.getX(i),k.getY(i),k.getZ(i));else C.push(c.r,c.g,c.b)}});
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(q,VM);m.baked=true;m.visible=false;return m};
const setFar=(g,on)=>{if(!VM)return;if(on&&!g.far){g.near=g.children.filter(c=>c!==g.bub&&!c.isSprite);g.far=farOf(g);g.add(g.far)}if(!g.far||g.isFar===on)return;g.isFar=on;for(const c of g.near)c.visible=!on;g.far.visible=on};
const rider=(cls,robe,team)=>{const g=W.wizard(cls,robe,team),b=broom();trim(g);b.position.set(0,.56,0);g.add(b);g.broom=b;for(const q of[...g.legs,...g.arms])q.traverse(m=>{m.castShadow=false});return g};
const sit=(g,t,lean=0)=>{g.legs[0].rotation.x=-.95+Math.sin(t*2)*.04;g.legs[1].rotation.x=-.8-Math.sin(t*2)*.04;g.arms[0].rotation.x=-.75-lean*.3;g.arms[1].rotation.x=-1.35};
return{R,LOW,HIGH,SOFT,BODY,UP,boxes,cones,move,bound,inside,ray,rayBall,sees,fuse,broom,rider,setFar,sit,tick:()=>edge.material.uniforms.me.value.copy(W.cam.position)}})();
