/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
const VERSION='1.1.0';
const CFG={
 WIN:3,
 SEG:20,
 SEGS:3,
 TSEGS:6, BACK:3, SAFE:1.5,
 MISS:10,
 LOCK:3,
 QTIME:20,
 ARMOR:30, ARMOR_MAX:50,
 BOOK_CD:15, POWER:8, POWER_X:1.5,
 HP:100, SPEED:6.6, JUMP:8.8, GRAV:24, EYE:1.62, HEAD:1.5
};
const CLASSES={
 fire:{n:'불꽃 마법사',role:'공격형',staff:'화염 지팡이',t:'맞은 곳이 작게 폭발해서 주변까지 아파요. 대신 마법이 조금 느려요.',col:'#ff6a2a',lit:'#ffc04a',robe:'#c8402e',
  fire:{n:'화염탄',dmg:16,rate:.42,speed:36,splash:2.2,sdmg:8,size:.17},
  q:{n:'대화염구',dmg:38,rate:9,speed:25,splash:4.6,sdmg:26,size:.42}},
 ice:{n:'서리 마법사',role:'제어형',staff:'얼음 지팡이',t:'맞은 상대가 잠깐 느려져요. 빠르고 정확하지만 한 방은 약해요.',col:'#29b6e8',lit:'#c4f4ff',robe:'#2a6fb8',
  fire:{n:'얼음 조각',dmg:12,rate:.34,speed:46,slow:1.1,size:.14},
  q:{n:'서리 구역',dmg:14,rate:10,speed:22,zone:4,zt:5,zdps:7,slow:1.5,lob:9,size:.3}}};
const COMMON={guard:{n:'방어막',rate:7,time:1.6},e:{n:'순간이동',rate:10,dist:7},dash:{n:'회피',rate:2.6,time:.17,speed:21}};
const ROBES=[['기본',null,1],['보라','#7a48c8',1],['숲','#2f8f56',2],['분홍','#e0669c',3],['밤하늘','#2b2f5e',4],['황금','#d9a11e',6]];
const DIFF=[
 {n:'쉬움',sp:3.6,every:2.4,dmg:.55,err:.075,lead:.4,react:.7,def:.1,quiz:.3,xp:40},
 {n:'보통',sp:4.8,every:1.6,dmg:.75,err:.045,lead:.8,react:.4,def:.3,quiz:.5,xp:55},
 {n:'어려움',sp:5.9,every:1.15,dmg:1,err:.028,lead:1,react:.22,def:.55,quiz:.7,xp:75}];
const NICK_A=['용감한','빠른','씩씩한','똑똑한','반짝이는','신나는','힘센','날쌘','침착한','유쾌한','멋진','별빛','든든한','재빠른','당당한','행복한'];
const NICK_B=['호랑이','독수리','돌고래','판다','여우','사자','펭귄','고래','다람쥐','치타','부엉이','곰','토끼','용','고양이','수달'];
const Store=(()=>{
 const KEY='magic-rivals-1';
 const S={cls:'fire',robe:0,xp:0,nick:null,diff:0,pack:PACKS[0].id,unit:12,seen:[],mute:false,sens:1,fov:75,fx:1,shake:true,vib:true,help:false,np:1,nn:1,win:0,play:0,day:'',dayN:0,dayGot:false};
 try{const d=JSON.parse(localStorage.getItem(KEY));if(d)for(const k in S)if(k in d&&(S[k]===null||typeof d[k]==typeof S[k]))S[k]=d[k]}catch(e){}
 if(!CLASSES[S.cls])S.cls='fire';if(!ROBES[S.robe])S.robe=0;if(!DIFF[S.diff])S.diff=0;if(!Array.isArray(S.seen))S.seen=[];for(const k of['np','nn'])if(!(Number.isInteger(S[k])&&S[k]>=1&&S[k]<=5))S[k]=1;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
 const newNick=()=>{S.nick=[R(0,NICK_A.length-1),R(0,NICK_B.length-1)];save()};
 if(!Array.isArray(S.nick))newNick();
 const today=()=>{const d=new Date(),t=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(S.day!=t){S.day=t;S.dayN=0;S.dayGot=false}return S};
 return{S,save,newNick,today,DAY:5,DAY_XP:60,level:()=>1+Math.floor(S.xp/100)}})();
const Quiz=(()=>{
 const S=Store.S,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;let bag=[],again=[];
 const seeded=(sd,f)=>{const o=Math.random;let a=sd>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=o}};
 const plain=s=>String(s).replace(/<[^>]*>/g,'');
 const pack=()=>PACKS.find(p=>p.id==S.pack)||PACKS[0];
 const from=d=>{const p=d&&PACKS.find(p=>p.id===d.k);if(!p||!int(d.u,0,p.units.length-1)||!int(d.g,0,p.units[d.u].g.length-1)||!int(d.s,0,4294967295))return null;
  const keep=U;try{U=p.units;return seeded(d.s,()=>make(d.u,d.g))}finally{U=keep}};
 const key=(d,q)=>{const s=[d.k,d.u,d.g,plain(q.q),q.a].join('|');let h=5381,k=52711;for(let i=0;i<s.length;i++){h=h*33^s.charCodeAt(i);k=k*31^s.charCodeAt(i)}return((h>>>0)*1024+(k>>>22)).toString(36)};
 const spec=(u,g)=>({k:pack().id,u,g,s:crypto.getRandomValues(new Uint32Array(1))[0]});
 const short=q=>!q.fig&&!/<(table|svg|img)/.test(q.q)&&plain(q.q).length<=60&&q.c.every(x=>plain(x).length<=18);
 const next=small=>{const us=pack().units,all=!us[S.unit];
  for(let i=0;i<120;i++){let u,g;
   if(!small&&again.length&&Math.random()<.35)[u,g]=again.shift();
   else{if(!bag.length)bag=mix(all?us.map((x,i)=>[i,R(0,x.g.length-1)]):us[S.unit].g.map((_,g)=>[S.unit,g]));[u,g]=bag.pop();if(!us[u]||!us[u].g[g])continue}
   const d=spec(u,g),q=from(d);if(!q||small&&!short(q)&&i<110)continue;const k=key(d,q);if(S.seen.includes(k)&&i<60)continue;
   S.seen.push(k);if(S.seen.length>2000)S.seen.splice(0,S.seen.length-2000);return d}
  return spec(0,0)};
 const time=q=>{const n=plain(q.q+q.c.join('')).length;return n>200?CFG.QTIME*2:n>90?CFG.QTIME+10:CFG.QTIME};
 return{next,from,time,pack,reset(){bag=[];again=[]},miss(d){if(d.k==pack().id)again.push([d.u,d.g])},
  name:()=>{const p=pack();return p.n+' · '+(p.units[S.unit]?.n||'전 단원')},unit:(q,x)=>fmt(x)+(q.u&&/\d/.test(x)?' '+q.u:'')}})();
