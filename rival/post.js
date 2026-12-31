/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const Post=(()=>{
const P=window.POSTPROCESSING,ask=(/[?&]fx=(off|[0-6])\b/.exec(location.search)||[])[1];
try{delete window.require}catch(e){}
const STEP=[{r:1.75,ms:4,b:540,l:7,s:1},{r:1.4,ms:0,b:360,l:6,s:1},{r:1.15,ms:0,b:270,l:5,s:2},{r:1,ms:0,b:200,l:4,s:2},{r:.9,ms:0,b:0,s:2},{r:.7,ms:0,b:0,s:3},{r:.65,off:true,s:3}];
const LOOK=[{i:.8,th:.93,w:.15,e:1.08,sat:.1,con:.04},{i:1.6,th:.8,w:.3,e:1.1,sat:.12,con:.04}];
const opt={cap:9,aces:false},ACES=[{e:1.2,sat:.32,con:.03},{e:1.55,sat:.2,con:.02}];
const ok=!!P&&ask!='off'&&(()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch(e){return false}})();
const mk={value:0},mark=m=>{if(ok&&!m.transparent)m.onBeforeCompile=s=>{s.uniforms.mk=mk;s.fragmentShader='uniform float mk;\n'+s.fragmentShader.replace('#include <output_fragment>','#include <output_fragment>\ngl_FragColor.a=mk;')};return m};
const conv=(n,f)=>new P.Effect(n,'void mainImage(const in vec4 c,const in vec2 uv,out vec4 o){o=vec4('+f+',1.0);}',{blendFunction:P.BlendFunction.SRC});
const pick=b=>{b.setFragmentShader(b.getFragmentShader().replace(/\}\s*$/,'outputColor.rgb*=mix(0.18,1.0,inputColor.a);}'));const m=b.luminanceMaterial;m.uniforms.wide={value:0};m.fragmentShader='uniform float wide;\n'+m.fragmentShader.replace(/gl_FragColor=.*?;/g,'gl_FragColor=vec4(texel.rgb*max(l*wide,1.0-texel.a),1.0);')};
const make=(R3,touch)=>{
 let lv=ask?+ask:!touch?0:(navigator.deviceMemory||4)<=3?3:1,look=LOOK[0],comp=null,old=null,spare=[],rp,bloom,tone,hs,bc,box='',n=0;
 const first=lv;
 const drop=()=>{if(comp){old?.dispose();old=comp;comp=null}R3.autoClear=true;mk.value=1};
 const paint=()=>{if(!comp)return;if(bloom){bloom.intensity=look.i;bloom.luminanceMaterial.threshold=look.th;bloom.luminanceMaterial.uniforms.wide.value=look.w}const c=opt.aces?ACES[LOOK.indexOf(look)]:look;R3.toneMappingExposure=c.e;hs.saturation=c.sat;bc.contrast=c.con};
 const build=quiet=>{drop();const c=STEP[lv];R3.setPixelRatio(Math.min(devicePixelRatio,c.r,opt.cap));if(!quiet&&typeof PBR!='undefined')PBR.quality(lv);if(c.off)return;
  try{comp=new P.EffectComposer(R3,{multisampling:c.ms});rp=new P.RenderPass(new THREE.Scene(),new THREE.PerspectiveCamera());comp.addPass(rp);
   const fx=c.ms?[]:[new P.FXAAEffect()];bloom=null;
   if(c.b)fx.push(bloom=new P.BloomEffect({blendFunction:P.BlendFunction.ADD,mipmapBlur:true,luminanceSmoothing:.06,radius:.72,levels:c.l,resolutionY:c.b}));if(bloom)pick(bloom);
   tone=new P.ToneMappingEffect({mode:opt.aces?P.ToneMappingMode.ACES_FILMIC:P.ToneMappingMode.UNCHARTED2,whitePoint:1.25});hs=new P.HueSaturationEffect();bc=new P.BrightnessContrastEffect();hs.inputColorSpace=bc.inputColorSpace='srgb-linear';
   fx.push(conv('ToLight','c.rgb*c.rgb'),tone,conv('ToScreen','sqrt(max(c.rgb,0.0))'),hs,bc);
   comp.addPass(new P.EffectPass(null,...fx));mk.value=0;box='';paint()}
  catch(e){console.warn('화면 효과를 끕니다',e);lv=6;drop()}};
 const size=()=>{if(comp){comp.setSize();box=''}};
 const draw=(sc,cam,rc)=>{const sm=R3.shadowMap,au=sm.autoUpdate,s=STEP[lv].s;if(au&&s>1){sm.autoUpdate=false;if(n++%s==0)sm.needsUpdate=true}
  else if(s>2&&sm.needsUpdate&&n++%2)sm.needsUpdate=false;
  if(comp){const b=comp.inputBuffer,q=R3.getPixelRatio(),k=rc?rc.join():'-';
   if(k!=box){box=k;b.scissorTest=false;b.viewport.set(0,0,b.width,b.height);R3.setRenderTarget(b);R3.clear();R3.setRenderTarget(null)}
   if(rc){const v=rc.map(x=>Math.floor(x*q));b.viewport.set(...v);b.scissor.set(...v)}b.scissorTest=!!rc;
   rp.mainScene=sc;rp.mainCamera=cam;comp.render(1/60);if(old){old.dispose();old=null}}
  else{if(old){old.dispose();old=null}if(rc){R3.setScissorTest(true);R3.setScissor(...rc);R3.setViewport(...rc)}R3.render(sc,cam)}
  sm.autoUpdate=au};
 let ms=[],sum=0,skip=500,was=0,done=!!ask,chg=()=>{};
 const go=l=>{lv=l;ms=[];sum=0;skip=500;build();chg()};
 const tune=t=>{if(done||t>200||document.hidden)return;if(skip>0)return void(skip-=t);ms.push(t);sum+=t;if(ms.length<60&&(sum<1200||ms.length<12))return;
  const k=Math.ceil(ms.length*.9),a=ms.sort((x,y)=>x-y).slice(0,k).reduce((x,y)=>x+y,0)/k;ms=[];sum=0;if(a<18.2)return;
  if(lv==first)was=a;else if(lv>=first+3&&Math.abs(was-33.3)<.8&&Math.abs(a-33.3)<.8){done=true;return go(first+1)}
  if(lv<6)go(Math.min(6,lv+(a>28.5?2:1)));else done=true};
 let held=false;const fix=v=>{if(ask||v===null&&!held)return;held=v!==null;done=held;const l=held?v:first;if(l!=lv)go(l)};
 const warm=()=>{if(warm.on||ask||!comp)return;warm.on=true;const keep=[comp,rp,bloom,tone,hs,bc,old,lv,R3.getPixelRatio()],kind=c=>(c.ms?1:0)+(c.b?2:0),seen=[kind(STEP[lv])],ratio=R3.setPixelRatio;
  try{R3.setPixelRatio=()=>{};for(let i=lv+1;i<6;i++){const c=STEP[i],k=kind(c);if(seen.includes(k))continue;seen.push(k);old=null;comp=null;lv=i;build(true);if(!comp)break;comp.render(1/60);spare.push(comp);comp.inputBuffer.dispose();comp.outputBuffer.dispose()}}
  catch(e){console.warn(e)}R3.setPixelRatio=ratio;[comp,rp,bloom,tone,hs,bc,old,lv]=keep;R3.autoClear=!comp;mk.value=comp?0:1;box='';paint()};
 build();
 return Post.cur={warm,fix,draw,size,tune,night:v=>{look=LOOK[v?1:0];paint()},onChange:f=>{chg=f},get level(){return lv}}};
return{ok,opt,make,mark}})();
