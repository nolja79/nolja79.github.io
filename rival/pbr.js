/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const PBR=(()=>{
const D=typeof PBR_ENV=='undefined'?null:PBR_ENV,touch=matchMedia('(pointer:coarse)').matches;
const ok=!!D&&!/[?&]pbr=off\b/.test(location.search)&&(()=>{try{const g=document.createElement('canvas').getContext('webgl2');return!!g&&!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))}catch(e){return false}})();
const KIND={plain:[0,1.6,.8,.6,.8,0],asphalt:[1,2.4,.9,.8,.92,0],grass:[2,1.7,1.1,1,.95,0],paver:[3,2,1,.9,.85,0],brick:[4,1.8,1,.9,.88,0],wood:[5,.9,.8,.9,.62,0],cloth:[6,.4,1.1,.9,.95,0],castle:[7,2.6,.8,.4,.86,0],bark:[8,1,1,.9,.95,0],
 skin:[6,.5,.12,.15,.55,0],leaf:[2,1.1,1.3,1,.78,0],metal:[0,.7,.25,.4,.34,.8],paint:[0,1.1,.25,.3,.36,0],stone:[8,1.6,.55,.6,.85,0],wall:[0,2.2,.5,.5,.78,0],sand:[1,1.2,.6,.45,.95,0],water:[0,1,0,0,1,0]};
const PHOTO={paver:[0,4.6,1],grass:[1,2.6,1],brick:[2,2.4,1],castle:[2,3.4,1],wall:[2,2.6,1],wood:[3,1.3,2]};
const KN=Object.keys(KIND),id=k=>Math.max(0,KN.indexOf(k)),f1=v=>v.toFixed(3);
const H={h:0,s:0,l:0},TC=ok?new THREE.Color():null;
const guess=(c,g)=>{TC.set(c).getHSL(H);const h=H.h*360,{s,l}=H;if(g=='leaf'||g=='cone')return'leaf';if(g=='rock')return'stone';
 if(h>62&&h<165&&s>.16&&l<.62)return'leaf';if(h>8&&h<46&&s>.16&&(s<.72||h>22&&h<40)&&l<.6)return g=='cyl'?'bark':'wood';if(s<.14)return l<.3?'metal':g=='cyl'&&l<.75?'metal':'plain';return s>.4?'paint':'plain'};
let R3,scene,sun,hemi,q=0,amb=.5,cur='',envs={},key='',tick=0;
const all=new Set(),U={pT:{value:null},bD:{value:null},bM:{value:ok?new THREE.Matrix4():null},bA:{value:null},bR:{value:ok?new THREE.Vector3(0,0,1):null},bOn:{value:0},bPx:{value:1/2048},aC:{value:new Float32Array(18)},pX:{value:1},dOn:{value:1},eOn:{value:1},gT:{value:null},gOn:{value:0},wT:{value:null},wt:{value:0},lP:{value:ok?Array.from({length:6},()=>new THREE.Vector4()):null},lC:{value:ok?new THREE.Color(0,0,0):null},lN:{value:0}};
const VP=`
varying vec3 vPp,vPn,vW;varying float vKd;uniform float KD;
#ifdef USE_INSTANCING
attribute float pk;
#endif
#ifdef BOX
varying vec3 vBx,vAx,vAy;varying vec3 vHf;
#endif
`,VM=`
{
#ifdef USE_INSTANCING
 mat4 pm=modelMatrix*instanceMatrix;vKd=pk;
#else
 mat4 pm=modelMatrix;vKd=KD;
#endif
 vec3 ps=vec3(length(pm[0].xyz),length(pm[1].xyz),length(pm[2].xyz));vPp=position*ps;vPn=normalize(normal/ps);vW=(pm*vec4(position,1.)).xyz;
#ifdef USE_INSTANCING
 vPp+=fract(pm[3].zxy*.37+pm[3].yzx*.73)*3.;
#endif
#ifdef BOX
 vBx=position*ps;vHf=ps*.5;vAx=mat3(viewMatrix)*pm[0].xyz/ps.x;vAy=mat3(viewMatrix)*pm[1].xyz/ps.y;
#endif
}
`,FP=()=>`
varying vec3 vPp,vPn,vW;varying float vKd;
#ifdef BOX
varying vec3 vBx,vAx,vAy;varying vec3 vHf;
#endif
uniform highp sampler2DArray pT;uniform highp sampler2DShadow bD;uniform highp mat4 bM;uniform sampler2D bA;uniform vec3 bR;uniform float bOn,bPx,pX,dOn,eOn;uniform vec3 aC[6];uniform highp sampler2DArray gT;uniform float gOn;uniform vec4 lP[6];uniform vec3 lC;uniform int lN;
#ifdef WATER
uniform sampler2D wT;uniform float wt;
#endif

vec3 aCube(vec3 n){vec3 k=n*n;return k.x*(n.x>0.?aC[0]:aC[1])+k.y*(n.y>0.?aC[2]:aC[3])+k.z*(n.z>0.?aC[4]:aC[5]);}
const vec4 KA[${KN.length}]=vec4[${KN.length}](${KN.map(k=>'vec4('+KIND[k].slice(0,4).map(f1)+')')});
const vec2 KB[${KN.length}]=vec2[${KN.length}](${KN.map(k=>'vec2('+KIND[k].slice(4).map(f1)+')')});
const vec3 KG[${KN.length}]=vec3[${KN.length}](${KN.map(k=>'vec3('+(PHOTO[k]||[-1,1,1]).map(f1)+')')});
float bkSun(vec3 n){if(bOn<.5)return 1.;vec3 c=(bM*vec4(vW+n*.07,1.)).xyz;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;c.z-=.0004;
#if TAPS>4
 vec2 p=vec2(bPx*1.4,0.);return(${[[0,0],[1,.4],[-1,-.4],[-.4,1],[.4,-1]].map(([i,j])=>`textureLod(bD,vec3(c.xy+p.xx*vec2(${f1(i)},${f1(j)}),c.z),0.)`).join('+')})*.2;
#else
 float p=bPx*.85;return(${[[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>`textureLod(bD,vec3(c.xy+p*vec2(${f1(i)},${f1(j)}),c.z),0.)`).join('+')})*.25;
#endif
}
float bkAo(vec3 n){if(bOn<.5)return 1.;vec2 u=(vW.xz+n.xz*.5-bR.xy)/bR.z;float side=mix(.66,1.,smoothstep(0.,1.7,vW.y));if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return n.y>.5?1.:side;vec2 a=texture2D(bA,u).rg;float cv=smoothstep(.25,1.8,a.g*16.-vW.y);
 return n.y>.5?mix(a.r,.62,cv):side*mix(1.,.82,cv);}
`,FC=`
 int kd=int(vKd+.5);vec4 ka=KA[kd];vec2 kb=KB[kd];float gls=0.;
 if(kd==${id('wall')})gls=smoothstep(.035,.10,diffuseColor.b-diffuseColor.r);
 diffuseColor.rgb*=diffuseColor.rgb;
 if(kd==${id('grass')}||kd==${id('leaf')})diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74)*vec3(.82,.76,.7);
 vec3 dt=vec3(.5);float dl=1.,pr=-1.;
 if(dOn>.5){vec3 bw=abs(vPn);vec2 duv=bw.y>=max(bw.x,bw.z)?vPp.xz:bw.x>bw.z?vPp.zy:vPp.xy;
 vec3 kg=KG[kd];
 if(gOn>.5&&kg.x>=0.){
#ifdef BOX
  if(kd==${id('wood')}&&(bw.y>=max(bw.x,bw.z)?vHf.z>vHf.x:vHf.y>(bw.x>bw.z?vHf.z:vHf.x)))duv=duv.yx;
#endif
  duv/=vec2(kg.y*kg.z,kg.y);vec2 gx=dFdx(duv),gy=dFdy(duv);vec3 pc=textureGrad(gT,vec3(duv,kg.x),gx,gy).rgb*2.;dt=textureGrad(gT,vec3(duv,kg.x+4.),gx,gy).rgb;pr=dt.b;dl=dot(pc,vec3(.3,.59,.11));diffuseColor.rgb*=mix(vec3(1.),pc*sqrt(pc),(kd==${id('wall')}?.55:.9)*(1.-gls));
 }else{dt=texture(pT,vec3(duv/ka.y,ka.x)).rgb;dl=dt.b*2.;diffuseColor.rgb*=mix(1.,dl*sqrt(dl),ka.w*(1.-gls));}
 diffuseColor.rgb*=1.+.07*sin(vW.x*.33+2.*sin(vW.z*.21))*step(.5,vPn.y);}
`,FR=`
 roughnessFactor*=kb.x;metalnessFactor=max(metalnessFactor,kb.y);
 roughnessFactor*=pr<0.?mix(1.,1.25-.25*dl,ka.w):.55+.55*pr;
 roughnessFactor=mix(roughnessFactor,.1,gls);metalnessFactor=mix(metalnessFactor,.45,gls);
`,FN=`
 if(dOn>.5){
#ifdef BOX
 {float r=min(.05,.35*min(vHf.x,min(vHf.y,vHf.z)));vec3 b=sign(vBx)*(1.-smoothstep(0.,r,vHf-abs(vBx)))*(1.-abs(vPn))*clamp(r/(length(vViewPosition)*.003)-.4,0.,1.);b=vPn+b*.95;normal=normalize(b.x*vAx+b.y*vAy+b.z*cross(vAx,vAy));}
#endif
 {vec3 n=inverseTransformDirection(normal,viewMatrix),e=abs(n);vec2 d=(dt.rg*2.-1.)*ka.z*(1.-gls);if(e.y>=max(e.x,e.z))n.xz+=d;else if(e.x>e.z)n.zy+=d;else n.xy+=d;normal=normalize((viewMatrix*vec4(n,0.)).xyz);}}
 #ifdef WATER
 {float wf=1./(1.+length(vViewPosition)*.018);vec2 a=texture2D(wT,vW.xz*.17+wt*vec2(.024,.015)).rg+texture2D(wT,vW.zx*.061-wt*vec2(.012,.018)).rg-1.;vec3 n=normalize(vec3(a.x*.5*wf,1.,a.y*.5*wf));normal=normalize((viewMatrix*vec4(n,0.)).xyz);}
#endif
 vec3 wN=inverseTransformDirection(geometryNormal,viewMatrix);float bS=bkSun(wN);
`;
const patch=function(s){Object.assign(s.uniforms,U);s.uniforms.KD={value:id(this.kind)};const C=THREE.ShaderChunk,EV=C.envmap_physical_pars_fragment.replace('textureCubeUV( envMap, worldNormal, 1.0 )','vec4(aCube(worldNormal),1.)').replace('vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );','vec4 envMapColor=vec4(aCube(reflectVec),1.);if(eOn>.5&&roughness<.72)envMapColor=mix(textureCubeUV(envMap,reflectVec,roughness),envMapColor,smoothstep(.6,.72,roughness));');
 s.vertexShader=VP+s.vertexShader.replace('#include <worldpos_vertex>',VM+'#include <worldpos_vertex>');
 let f=FP()+s.fragmentShader;const r=(a,b)=>{f=f.replace(a,()=>b)};
 r('#include <color_fragment>','#include <color_fragment>\n'+FC);r('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+FR);
 r('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+FN);
 r('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=totalEmissiveRadiance;');
 r('#include <envmap_physical_pars_fragment>',EV);r('#include <lights_fragment_begin>',C.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ]','bS*getShadow( directionalShadowMap[ i ]'));
 r('#include <aomap_fragment>','#include <aomap_fragment>\n{float ao=bkAo(wN);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;}\n if(lN>0){vec3 q=vec3(0.);for(int i=0;i<6;i++){if(i>=lN)break;vec3 d=lP[i].xyz-vW;float e=dot(d,d),k=max(0.,1.-e/(lP[i].w*lP[i].w));q+=k*k*max(0.,dot(wN,d)*inversesqrt(e)*.7+.3);}reflectedLight.directDiffuse+=q*lC*diffuseColor.rgb;}');
 r('#include <output_fragment>','outgoingLight*=pX;outgoingLight=mix(outgoingLight,.75+.25*(1.-exp(-(outgoingLight-.75)*3.)),step(.75,outgoingLight));outgoingLight=sqrt(max(outgoingLight,0.));\n#include <output_fragment>');
 s.fragmentShader='precision highp sampler2DArray;\nprecision highp sampler2DShadow;\n'+f};
const defs=m=>{const d=m.defines;d.TAPS=touch?4:5};
const std=(p={},kind='plain',box)=>{const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,...p});m.kind=kind;m.onBeforeCompile=patch;if(box)m.defines.BOX='';if(kind=='water')m.defines.WATER='';defs(m);all.add(m);m.addEventListener('dispose',()=>all.delete(m));return m};
const inst=(m,L,g)=>{if(!ok||!m.material.isMeshStandardMaterial)return m;m.geometry=m.geometry.clone();m.geometry.setAttribute('pk',new THREE.InstancedBufferAttribute(new Float32Array(L.map(([c,k])=>id(k||guess(c,g)))),1));return m};
const RG={};
const round=(w,h,d)=>{const k=[w,h,d].map(v=>Math.abs(v).toFixed(3)).join();if(RG[k])return RG[k];const n=touch?1:2,s=[w,h,d].map(Math.abs),r=Math.min(.055,.15*Math.min(...s)),g=new THREE.BoxGeometry(1,1,1,n*2+1,n*2+1,n*2+1),p=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3(),c=new THREE.Vector3(),m=n*2+1;
 for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)].map((x,j)=>{const t=Math.round((x+.5)*m),e=s[j]/2,q=t<=n?-e+r*t/n:e-r*(m-t)/n;return q});v.set(...a);c.set(...a.map((x,j)=>Math.max(-s[j]/2+r,Math.min(s[j]/2-r,x))));v.sub(c);const face=[N.getX(i),N.getY(i),N.getZ(i)];if(v.lengthSq()<1e-9)v.set(...face);v.normalize();
  p.setXYZ(i,...[0,1,2].map(j=>(c.getComponent(j)+v.getComponent(j)*r)/s[j]));const o=v.clone().multiply(new THREE.Vector3(...s)).normalize();N.setXYZ(i,o.x,o.y,o.z)}
 return RG[k]=g};
const merge=G=>{if(!ok)return;G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),by=new Map(),M=new THREE.Matrix4();
 G.traverse(m=>{const t=m.material;if(!m.isMesh||m.isInstancedMesh||m.children.length||!t.isMeshStandardMaterial||t.transparent||m.renderOrder||!m.visible||m.name)return;const k=t.uuid+m.castShadow+m.receiveShadow;(by.get(k)||by.set(k,[]).get(k)).push(m)});
 for(const L of by.values()){if(L.length<2)continue;const P=[],N=[],T=[],C=[],I=[],cl=L.some(m=>m.geometry.attributes.color);
  for(const m of L){const g=m.geometry.clone().applyMatrix4(M.multiplyMatrices(inv,m.matrixWorld)),a=g.attributes,n=a.position.count,o=P.length/3,push=(A,b,z,f)=>{for(let i=0;i<n;i++)for(let j=0;j<z;j++)A.push(b?b.array[i*b.itemSize+j]:f)};push(P,a.position,3,0);push(N,a.normal,3,0);push(T,a.uv,2,0);if(cl)push(C,a.color,3,1);
   const x=g.index?Array.from(g.index.array):Array.from({length:n},(_,i)=>i);if(m.matrixWorld.determinant()<0)for(let i=0;i<x.length;i+=3)[x[i],x[i+1]]=[x[i+1],x[i]];for(const i of x)I.push(i+o);g.dispose()}
  const g=new THREE.BufferGeometry(),F=(k,A,z)=>g.setAttribute(k,new THREE.Float32BufferAttribute(A,z));F('position',P,3);F('normal',N,3);F('uv',T,2);if(cl)F('color',C,3);g.setIndex(I);
  const o=new THREE.Mesh(g,L[0].material);o.castShadow=L[0].castShadow;o.receiveShadow=L[0].receiveShadow;for(const m of L)m.parent.remove(m);G.add(o)}};
const TINT={day:[.45,[1.02,1,.97]],night:[.2,[.86,.92,1.2]],dusk:[.5,[1.04,.95,1.12]]},TONE={day:[.62,[1.04,1.05,1.06]],dusk:[.62,[1.12,.96,1.22]]};
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
const rgbe=(s,w,h)=>{const a=bytes(s),n=w*h,o=new Uint8Array(n*4);for(let c=0;c<4;c++)for(let i=0,v=0;i<n;i++)o[i*4+c]=v=i%w?(v+a[c*n+i])&255:(a[c*n+i]+(i?o[(i-w)*4+c]:0))&255;return o};
const env=(name,k)=>{const n=name+k;if(envs[n])return envs[n];const W=256,Hh=128,b=rgbe(D.env[name].d,W,Hh),o=new Uint16Array(W*Hh*4),h=THREE.DataUtils.toHalfFloat,A=[0,1,2,3,4,5].map(()=>new THREE.Vector3());
 for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((Hh-1-y)*W+x)*4,e=b[i+3]?Math.pow(2,b[i+3]-136)*k:0;const v=[0,1,2].map(c=>b[i+c]*e),L=v[0]*.3+v[1]*.6+v[2]*.1,[w,tn]=TINT[name],C=v.map((q,c)=>(L+(q-L)*w)*tn[c]);for(let c=0;c<3;c++)o[j+c]=h(C[c]);
   if(!(x&3)&&!(y&3)){const el=(.5-(y+.5)/Hh)*Math.PI,az=((x+.5)/W-.5)*2*Math.PI,ce=Math.cos(el),dir=[ce*Math.cos(az),Math.sin(el),ce*Math.sin(az)],s=16*ce*2*Math.PI/W*Math.PI/Hh/Math.PI;dir.forEach((q,a)=>{const V=A[a*2+(q<0?1:0)],t=Math.abs(q)*s;V.x+=C[0]*t;V.y+=C[1]*t;V.z+=C[2]*t})}
   o[j+3]=h(1)}
 const t=new THREE.DataTexture(o,W,Hh,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;
 const g=new THREE.PMREMGenerator(R3),r=g.fromEquirectangular(t).texture;g.dispose();t.dispose();r.cube=new Float32Array(A.flatMap(v=>v.toArray()));return envs[n]=r};
const ST={};
const sky=(name,r,at)=>{const t=ST[name]=ST[name]||(()=>{const t=new THREE.Texture(),i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=D.env[name].sky;t.wrapS=THREE.RepeatWrapping;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return{t,m:new Set()}})();
 const g=new THREE.SphereGeometry(r,48,32),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,Math.max(.004,(u.getY(i)-.45)/.55));const mt=new THREE.MeshBasicMaterial({map:t.t,side:THREE.BackSide,fog:false,depthWrite:false}),m=new THREE.Mesh(g,mt),[pw,tc]=TONE[name];mt.color.setRGB(...tc);mt.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 sk=texture2D(map,vUv);diffuseColor.rgb*=pow(sk.rgb,vec3('+f1(pw)+'));')};mt.customProgramCacheKey=()=>'sky'+name;m.name='sky';t.m.add(mt);mt.addEventListener('dispose',()=>t.m.delete(mt));m.renderOrder=-1;
 if(at){const a=D.env[name].sun*Math.PI*2;m.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a))-Math.atan2(at.z,at.x)}return m};
let LK=null;
const look=o=>{if(!ok)return;LK=o;sun.color.set(o.sunCol);sun.intensity=o.sun;amb=o.amb;U.pX.value=o.ex||1;lit()};
const lit=()=>{if(!LK)return;const t=env(LK.env,amb);U.aC.value=t.cube;for(const s of scenes)s.environment=t;hemi.intensity=0};
const scenes=[];
const quality=l=>{const n=l<4?0:l<5?1:2;if(!ok||n==q)return;q=n;U.dOn.value=n<1?1:0;U.eOn.value=n<2?1:0};
let SD=null,HT=null,AO=null,qs,qc,qm;const LAY=5;
const depthRT=(n,f)=>{const t=new THREE.WebGLRenderTarget(n,n,{generateMipmaps:false});t.depthTexture=new THREE.DepthTexture(n,n,THREE.UnsignedIntType);t.depthTexture.minFilter=t.depthTexture.magFilter=f;return t};
const bake=roots=>{const S=touch?2048:3072,gl=R3.getContext();
 if(!SD){SD=depthRT(S,THREE.LinearFilter);HT=depthRT(768,THREE.NearestFilter);AO=new THREE.WebGLRenderTarget(512,512,{depthBuffer:false});
  qm=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 u;uniform highp sampler2D t;float h(vec2 p){return 80.*(1.-texture2D(t,p).r);}void main(){float a=h(u),o=0.;for(int i=0;i<32;i++){float k=(float(i)+.5)/32.,r=.25+k*3.,g=float(i)*2.4;o+=clamp((h(u+vec2(cos(g),sin(g))*r/80.)-a)/r-.06,0.,1.);}gl_FragColor=vec4(1.-min(.62,o/32.*1.25),clamp(a/16.,0.,1.),0.,1.);}',depthTest:false});
  qs=new THREE.Scene();qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm);m.frustumCulled=false;qs.add(m)}
 const flat=bake.m=bake.m||new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false});
 for(const r of roots)r.traverse(m=>{if(!m.isMesh||m.userData.dyn)return;if(m.castShadow){m.castShadow=false;m.userData.bk=true}if(m.userData.bk)m.layers.enable(LAY);else m.layers.disable(LAY)});
 scene.updateMatrixWorld(true);sun.updateMatrixWorld();sun.target.updateMatrixWorld();
 const c=sun.shadow.camera,k=1.35,L=new THREE.OrthographicCamera(c.left*k,c.right*k,c.top*k,c.bottom*k,.5,c.far*1.25),p=new THREE.Vector3().setFromMatrixPosition(sun.matrixWorld),t=new THREE.Vector3().setFromMatrixPosition(sun.target.matrixWorld);L.position.copy(p);L.lookAt(t);
 const T=new THREE.OrthographicCamera(-40,40,40,-40,0,80);T.position.set(0,80,0);T.up.set(0,0,-1);T.lookAt(0,0,0);
 const bg=scene.background,ov=scene.overrideMaterial,sm=R3.shadowMap,en=sm.enabled,au=R3.autoClear,rt=R3.getRenderTarget(),ev=scene.environment;scene.background=null;scene.overrideMaterial=flat;scene.environment=null;sm.enabled=false;R3.autoClear=true;
 for(const[C,r]of[[L,SD],[T,HT]]){C.layers.set(LAY);C.updateMatrixWorld(true);C.updateProjectionMatrix();R3.setRenderTarget(r);R3.render(scene,C)}
 scene.background=bg;scene.overrideMaterial=ov;scene.environment=ev;
 qm.uniforms.t.value=HT.depthTexture;R3.setRenderTarget(AO);R3.render(qs,qc);R3.setRenderTarget(rt);sm.enabled=en;R3.autoClear=au;
 R3.state.bindTexture(gl.TEXTURE_2D,R3.properties.get(SD.depthTexture).__webglTexture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 U.bM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(L.projectionMatrix).multiply(L.matrixWorldInverse);U.bD.value=SD.depthTexture;U.bA.value=AO.texture;U.bR.value.set(-40,-40,80);U.bPx.value=1/S;sm.needsUpdate=true};
const before=(sc,roots)=>{if(!ok)return;if(sc!==scene){U.bOn.value=0;return}
 const w=roots[0],k=[w.uuid,...w.position.toArray(),w.rotation.y,...sun.position.toArray(),sun.shadow.camera.left].join();if(k!=key){key=k;bake(roots)}U.bOn.value=1};
const init=(r,sc,s,h)=>{if(!ok)return;R3=r;scene=sc;sun=s;hemi=h;scenes.push(sc);
 r.domElement.addEventListener('webglcontextrestored',()=>{envs={};SD=HT=AO=null;key='';U.pT.value.needsUpdate=true;lit()});
 const t=new THREE.DataArrayTexture(new Uint8Array(4*LAYERS).fill(128),1,1,LAYERS);t.format=THREE.RGBAFormat;t.needsUpdate=true;U.pT.value=t;
 const g=new THREE.DataArrayTexture(new Uint8Array(4).fill(128),1,1,1);g.format=THREE.RGBAFormat;g.needsUpdate=true;U.gT.value=g};
const LAYERS=9;let texAt=0;
const tex=async()=>{if(!ok||!R3||typeof PBR_TEX=='undefined'||typeof KTX2=='undefined')return;try{
 for(const n in PBR_TEX.sky){const t=await KTX2.load(PBR_TEX.sky[n],R3),o=ST[n];t.wrapS=THREE.RepeatWrapping;ST[n]={t,m:o?o.m:new Set()};if(o){for(const m of o.m)m.map=t;o.t.dispose()}}
 const t=await KTX2.load(PBR_TEX.tiles,R3),o=U.pT.value;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=touch?2:4;U.pT.value=t;o.dispose();PBR_TEX.tiles=PBR_TEX.sky=null;texAt=performance.now()}catch(e){console.warn('재질 사진 없이 그립니다',e)}};
const photo=t=>{U.gT.value=t;U.gOn.value=1},wave=t=>{U.wT.value=t},flow=t=>{U.wt.value=t},lamps=(L,c)=>{L.forEach((a,i)=>U.lP.value[i].set(...a));U.lN.value=L.length;U.lC.value.copy(c)};
return{ok,photo,wave,flow,lamps,init,tex,get texAt(){return texAt},std,merge,inst,round,guess,sky,look,quality,before,off:()=>{U.bOn.value=0},expo:v=>{U.pX.value=v},get ex(){return U.pX.value},addScene:s=>{if(ok&&!scenes.includes(s)){scenes.push(s);lit()}},get q(){return q}}})();
