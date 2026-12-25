/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const Count=(()=>{
 const U='https://abacus.jasoncameron.dev/',NS='bytaion-magicrivals',KEY='magic-rivals-cnt',BK=3e5;
 const on=location.host==='nolja79.github.io';
 const today=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
 const hit=async k=>{try{return(await fetch(U+'hit/'+NS+'/'+k,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})).ok}catch(e){return false}};
 const play=()=>{if(on){hit('play');hit('play-'+today())}};
 const visit=async()=>{if(!on)return;
  if(!document.hidden){let c={};try{c=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
   const d=today(),b=Math.floor(Date.now()/BK),one=async(f,v,k)=>{if(c[f]!==v&&await hit(k))c[f]=v};
   await Promise.all([one('t',1,'total'),one('d',d,'day-'+d),one('b',b,'on-'+b)]);try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
  setTimeout(visit,BK-Date.now()%BK+3000+Math.random()*25000)};
 return{play,visit}})();
