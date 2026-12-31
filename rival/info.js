/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
window.INFO=(()=>{
const KEY='rivals-info',T=window.LOADT||{};let on=/[?&]info=1\b/.test(location.search),box=null,id=0;
try{on=on||localStorage.getItem(KEY)=='1'}catch(e){}
const touch=matchMedia('(pointer:coarse)').matches,ua=navigator.userAgent;
const kind=!touch?'PC':/iPad|Tablet/i.test(ua)||Math.min(screen.width,screen.height)>=600?'태블릿':'폰';
const sec=t=>t?((t-T.zero)/1000).toFixed(1)+'초':'';
const got=()=>{if(location.protocol=='file:')return'';const n=performance.getEntriesByType('resource').reduce((a,r)=>a+(r.transferSize||0),0);return n<2e5?'저장된 파일 사용':'받은 양 '+(n/1048576).toFixed(1)+'MB'};
let n=0,at=0,past=[],fps=0;
const paint=()=>{const lv=typeof Post!='undefined'&&Post.cur?Post.cur.level:null;
 box.textContent=[kind,T.ready?'시작 '+sec(T.ready):'',T.full?'그림까지 '+sec(T.full):'',got(),fps?fps+'fps'+(past.length>2?' (최저 '+Math.min(...past)+')':''):'',lv===null?'':'화질 단계 '+lv].filter(Boolean).join('\n')};
const tick=t=>{if(!on)return;id=requestAnimationFrame(tick);if(!at){at=t;return}n++;const d=t-at;if(d<1000)return;
 if(d<3000){fps=Math.round(n*1000/d);past.push(fps);if(past.length>10)past.shift();paint()}else past=[];n=0;at=t};
const show=()=>{if(!box){box=document.createElement('div');box.id='perf';box.style.cssText='position:fixed;left:0;top:50%;transform:translateY(-50%);width:max-content;z-index:9999;box-sizing:border-box;padding:3px 9px;border-radius:0 7px 7px 0;background:rgba(10,16,30,.78);color:#fff;font:600 11px/1.45 system-ui,sans-serif;white-space:pre-line;pointer-events:none;font-variant-numeric:tabular-nums';document.body.append(box)}
 box.hidden=!on;cancelAnimationFrame(id);n=at=fps=0;past=[];if(on){paint();id=requestAnimationFrame(tick)}
 for(const b of document.querySelectorAll('[data-info]'))b.classList.toggle('on',(b.dataset.info=='1')==on)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-info]');if(!b)return;on=b.dataset.info=='1';try{localStorage.setItem(KEY,on?'1':'0')}catch(x){}show()});
show();
return{get on(){return on},kind,get text(){return box.textContent}}})();
