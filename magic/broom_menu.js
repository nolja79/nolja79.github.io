/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
(()=>{
 const nav=document.getElementById('nav');if(!nav)return;
 const st=document.createElement('style');st.textContent='@media(max-height:520px) and (min-width:641px){#nav{display:grid;grid-template-columns:1fr 1fr;gap:6px}#nav .main,#nav [data-a=set]{grid-column:1/-1}#nav button{padding:5px 8px 5px 12px;min-height:0}#nav button:not(.main) strong{font-size:17px;white-space:nowrap}#nav button:not(.main) span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}#nav button{min-width:0}}@media(max-width:640px){#nav{grid-template-columns:repeat(6,1fr)}#nav button{grid-column:span 3}#nav .main{grid-column:1/-1}#nav [data-a=practice],#nav [data-a=quiz],#nav [data-a=set]{grid-column:span 2;padding-left:10px;padding-right:6px}#nav [data-a=practice] span{display:none}#nav button strong{white-space:nowrap}}@media(max-width:640px) and (max-height:700px){#nav button{min-height:0;padding-top:5px;padding-bottom:5px}#nav [data-a=quiz] span{display:none}}';document.head.append(st);
 const inner=/[?&]in=1/.test(location.search);
 const go=()=>{
  try{if(inner&&parent!==window)parent.LT0=performance.timeOrigin+performance.now()}catch(e){}
  location.href='broom.html'+(inner?'?in=1':'')};
 const put=()=>{const net=nav.querySelector('[data-a=net]');if(!net||nav.querySelector('[data-broom]'))return;
  const b=document.createElement('button');b.dataset.broom='';b.innerHTML='<strong>빗자루 공중전</strong><span>하늘에서 1:1~5:5</span>';b.onclick=go;net.after(b)};
 new MutationObserver(put).observe(nav,{childList:true});put();
})();
