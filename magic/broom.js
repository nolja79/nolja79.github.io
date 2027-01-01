/* Copyright © 2026 BYTAION by GiL. All rights reserved. */
(()=>{
'use strict';
const FLY={
 SPEED:18,
 UP:13,
 GRIP:5,
 STOP:3,
 BOOST:36, TIME:.55, RATE:COMMON.dash.rate,
 ROLL:.07,
 STAR:2.4
};
const AIR={
 FAST:1.7,
 LIFE:1.7,
 BIG:1.3,
 PAD:.35,
 FUSE:1,
 BLINK:16,
 PUSH:{fire:4,q:11}
};
const TARGETS=[[22,18,0,0,4,0],[10,11,-6,6,1,0],[10,13,9,5,2,0],[-6,20,16,7,2,1],[-8,17,-14,4,3,0],[-26,18,4,0,5,0],[-30,24,-16,6,2,1],[2,35,8,8,1,0],[30,11,-26,4,3,0]];
const SHOT={n:'표적의 마법',dmg:8,speed:30,size:.2,every:2.6,far:42};
const BOT={
 SPEED:FLY.SPEED/CFG.SPEED,
 NEAR:.72,
 DIST:16,
 ERR:[2,.09],
 RANGE:46
};
const LINE={y:23.5,z:27,gap:4.6};
const START=[37,19,0,Math.PI/2];
const STARS=[[24,20,0],[11,9,0],[0,13,10],[-12,20,18],[-24,12,24],[-36,20,6],[-26,31,-10],[0,39,-22],[22,24,-27],[30,9,-14]];
const $=s=>document.querySelector(s),W=World,{v3,cam,scene}=W,S=Store.S,save=Store.save;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isTouch=()=>document.body.classList.contains('touch');
const shell=window!==parent&&/[?&]in=1/.test(location.search);
const KEY='magic-rivals-broom-1',B={best:0,help:false};try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Number.isFinite(d.best)&&d.best>0)B.best=d.best;if(d?.help===true)B.help=true}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),rnd=(a,b)=>a+Math.random()*(b-a),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
let mode='menu';
let room=null;
const net=()=>G?.type=='net',match=()=>G?.type=='bot'||net(),auth=()=>!net()||!!room?.host,alive=(g,ph)=>G===g&&g.ph===ph;
const toHost=d=>room?.peers[0]?.send(d),tell=(d,no)=>{if(net()&&room?.host)room.all(d,no)};
const num=(v,l)=>Number.isFinite(v)?clamp(v,-l,l):0,r2=v=>Math.round(v*100)/100;
let me=null,men=[],G=null,hand=null,show=null,clock=0,shots=[],zones=[],puffs=[],targets=[];
const key={},touch={x:0,z:0,up:0,fire:false};let noLock=false,firing=false;
let ac,wind=null;const audio=()=>{ac=ac||new AudioContext();return ac};
const beep=(f,t=.1,type='sine',at=0,to=f,v=.06)=>{if(S.mute)return;try{const a=audio(),o=a.createOscillator(),g=a.createGain(),n=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(a.destination);o.start(n);o.stop(n+t)}catch(e){}};
let sndT=0;const sndOk=p=>{if(!near(p))return false;if(p===me)return true;const t=performance.now();if(t-sndT<90)return false;sndT=t;return true};
const snd={star:n=>{beep(620+n*60,.12,'triangle');beep(930+n*90,.2,'triangle',.08)},boost:()=>beep(200,.4,'triangle',0,760,.07),bump:()=>beep(150,.14,'sine',0,70,.09),ok:()=>{beep(660,.1,'triangle');beep(990,.18,'triangle',.1)},fire:k=>k=='fire'?beep(420,.16,'sawtooth',0,130,.04):(beep(1300,.12,'triangle',0,700,.05),beep(2100,.08,'sine',.03,1500,.02)),q:()=>{beep(200,.35,'sawtooth',0,520,.05);beep(400,.3,'triangle',.05,900,.05)},boom:()=>beep(130,.35,'sawtooth',0,35,.08),hit:()=>beep(1150,.06,'square',0,1150,.04),head:()=>{beep(1300,.06,'square');beep(1850,.1,'square',.05)},no:()=>beep(240,.28,'triangle',0,130),tick:()=>beep(560,.07,'triangle'),book:()=>[523,784].forEach((f,i)=>beep(f,.12,'triangle',i*.07)),hurt:()=>beep(170,.18,'sawtooth',0,75,.07),block:()=>{beep(900,.12,'triangle',0,1500,.08);beep(600,.15,'triangle',.04,1000,.05)},guard:()=>beep(330,.25,'sine',0,760,.07),blink:()=>beep(1500,.2,'sine',0,280,.07),lose:()=>[392,330,262].forEach((f,i)=>beep(f,.24,'triangle',i*.17)),win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',i*.12))};
const blow=v=>{try{if(!wind){if(!v||S.mute||!ac||ac.state!='running')return;const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=.6;g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();wind={f,g}}
 const k=S.mute?0:clamp(v/FLY.BOOST,0,1);wind.g.gain.setTargetAtTime(k*k*.09,ac.currentTime,.12);wind.f.frequency.setTargetAtTime(260+k*900,ac.currentTime,.12)}catch(e){}};
const buzz=p=>{if(S.vib&&isTouch())try{navigator.vibrate?.(p)}catch(e){}};
const PT=typeof FX!='undefined'&&FX.ok?FX:null;PT?.init(scene,cam,()=>W.level!==null&&W.level<6);
const starGeo=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.42:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});g.translate(0,0,-.15);return g})(),beam=new THREE.CylinderGeometry(.07,.07,90,6,1,true);
let stars=[];const clearStars=()=>{for(const s of stars)scene.remove(s.g);stars=[]};
const layStars=()=>{clearStars();stars=STARS.map(([x,y,z])=>{const g=new THREE.Group(),m=new THREE.Mesh(starGeo,W.glow('#ffcf4a'));g.add(m);g.add(new THREE.Mesh(beam,W.clear('#ffe9a8',.3)));g.position.set(x,y,z);scene.add(g);return{g,m,x,y,z}})};
let sayT=0;const say=(t,ms=1200,sub='')=>{const e=$('#say');e.innerHTML=t+(sub?`<small>${sub}</small>`:'');clearTimeout(sayT);if(ms)sayT=setTimeout(()=>e.textContent='',ms)};
const modal=(h,c='')=>{const o=$('#ov');o.hidden=false;o.innerHTML=`<div role="dialog" aria-modal="true" class="${c}">${h}</div>`;o.scrollTop=0};
const shut=()=>{$('#ov').hidden=true;$('#ov').innerHTML=''};
const help=()=>isTouch()?'<div class="ctl"><span><b>왼손</b>밀면 보는 쪽으로 날기</span><span><b>오른손</b>밀어서 둘러보기</span><span><b>올라가기</b>누르고 있기</span><span><b>내려가기</b>누른 채 아래로 밀기</span><span><b>급가속</b>잠깐 아주 빠르게</span><span><b>빨간 버튼</b>마법 발사</span><span><b>마법책</b>문제 풀고 강화</span></div>'
 :'<div class="ctl"><span><b>마우스</b>둘러보기</span><span><b>W</b>보는 쪽으로 날기</span><span><b>A S D</b>옆으로, 뒤로</span><span><b>Space</b>올라가기</span><span><b>C</b>내려가기</span><span><b>Shift</b>급가속</span><span><b>좌클릭</b>마법 발사</span><span><b>우클릭</b>방어막</span><span><b>Q</b>특수 주문</span><span><b>E</b>순간이동</span><span><b>F</b>마법책 (답은 1~4)</span><span><b>Esc</b>멈춤</span></div>';
const IC={guard:'M50 8L86 22V50Q82 78 50 92Q18 78 14 50V22Z',e:'M50 6L60 38L94 50L60 62L50 94L40 62L6 50L40 38Z',dash:'M8 26H40L62 50L40 74H8L32 50ZM46 26H70L92 50L70 74H46L70 50Z',book:'M10 20Q32 12 48 24V84Q32 72 10 80ZM90 20Q68 12 52 24V84Q68 72 90 80Z',
 qf:'M50 4Q56 28 76 42Q92 70 68 90Q76 66 56 56Q58 76 42 92Q12 82 20 52Q26 58 32 60Q30 28 50 4Z',qi:'M45 6H55V34L79 20L84 29L60 43V57L84 71L79 80L55 66V94H45V66L21 80L16 71L40 57V43L16 29L21 20L45 34Z'};
const magic=()=>G?.type=='magic'||match();
const svg=k=>`<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const skills=()=>{$('#sk').innerHTML=[['dash','Shift','급가속'],...magic()?[['guard','우클릭','방어막'],['q','Q',CLASSES[me.cls].q.n],['e','E','순간이동'],['book','F','마법책']]:[]].map(([k,b,n])=>`<button data-k="${k}" class="${k=='book'?'bk':''}" aria-label="${n}"><kbd>${b}</kbd>${svg(k=='q'?'q'+me.cls[0]:k)}${n}<span class="cd"></span><b></b></button>`).join('');
 document.querySelectorAll('#sk button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();myCast(b.dataset.k)}});
 $('#tip').textContent=isTouch()?'마법책: 문제 풀고 강화!':'F 마법책: 문제 풀고 강화!';$('#keys').innerHTML='<b>W</b>보는 쪽으로 날기<br><b>A S D</b>옆으로, 뒤로<br><b>Space</b>올라가기 <b style="margin-left:6px">C</b>내려가기<br>'+(magic()?'<b>좌클릭</b>마법 발사 (누르고 있기)<br>':'')+'<b>Esc</b>멈춤'};
const TASKS={star:[['go','앞으로 날기'],['up','올라가기'],['down','내려가기'],['dash','급가속 쓰기']],magic:[['fire','표적 3번 맞히기'],['q','특수 주문으로 맞히기'],['guard','방어막으로 막기'],['e','순간이동하기'],['book','마법책 문제 맞히기'],['ko','표적 5개 터뜨리기']]};
const taskShow=()=>{const li=(ok,t)=>`<li class="${ok?'ok':''}">${ok?'✔':'·'} ${t}</li>`;$('#task').innerHTML=`<h3>${magic()?'마법 연습':'날기 연습'}</h3><ul>`+TASKS[G.type].map(([k,n])=>li(G.task[k],n)).join('')+(magic()?'':li(G.got>=STARS.length,'별 모으기 '+G.got+' / '+STARS.length))+'</ul>'};
const did=k=>{if(!G||match()||G.task[k]||!TASKS[G.type].some(t=>t[0]==k))return;G.task[k]=1;taskShow();snd.ok();if(magic()&&TASKS.magic.every(t=>G.task[t[0]]))say('마법 연습 끝!',2500,'이제 하늘에서 겨룰 준비가 됐어요')};
const text=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const rateOf=(p,k)=>k=='book'?CFG.BOOK_CD:(k=='fire'||k=='q'?CLASSES[p.cls][k].rate:k=='dash'?FLY.RATE:COMMON[k].rate)*(p.every&&k=='fire'?p.every:1);
const pct=(e,v)=>{e.style.width=clamp(v,0,100)+'%'};
const board=()=>{if(!match())return;const T=G.n>1,a=G.sc[me.side],b=G.sc[1-me.side],pip=n=>T?'<em>'+n+'점</em>':Array.from({length:CFG.WIN},(_,i)=>'<s class="'+(i<n?'on':'')+'"></s>').join('');
 $('#na').textContent=T?'우리 팀':'나';$('#nb').textContent=T?'상대 팀':men.find(m=>m.side!=me.side).name;$('#pa').innerHTML=pip(a);$('#pb').innerHTML=pip(b);$('#rd').textContent=T?(G.seg<CFG.TSEGS?G.seg+1+' / '+CFG.TSEGS+' 구간':'연장전'):G.round+'라운드'};
const wayFind=()=>{const e=$('#way');let b=null,bd=1e9;if(match()&&mode=='fly'&&me.hp>0)for(const f of men)if(f.side!=me.side&&f.hp>0){const d=Math.hypot(f.x-me.x,f.y-me.y,f.z-me.z);if(d<bd){bd=d;b=f}}
 if(b){const v=mid(b).applyMatrix4(cam.matrixWorldInverse),h=Math.tan(cam.fov*Math.PI/360)*-v.z;if(v.z<0&&Math.abs(v.y)<h*.92&&Math.abs(v.x)<h*cam.aspect*.94){if(bd<20)b=null;else{const q=innerHeight/2/h;e.style.transform=`translate(${v.x*q}px,${-(v.y+2.2)*q-50}px)`;e.firstChild.style.transform='rotate(180deg) scale(.7)';text(e.lastChild,Math.round(bd)+'m')}}else{const a=Math.atan2(v.x,v.y),r=Math.min(innerWidth,innerHeight)*.31;e.style.transform=`translate(${Math.sin(a)*r}px,${-Math.cos(a)*r}px)`;e.firstChild.style.transform=`rotate(${a}rad)`;text(e.lastChild,Math.round(bd)+'m')}}e.hidden=!b};
const hud=()=>{text($('#alt'),String(Math.round(me.y)));text($('#spd'),String(Math.round(Math.hypot(me.vx,me.vy,me.vz))));text($('#sec'),G.t.toFixed(0));
 $('#hp').style.width=clamp(me.hp,0,100)+'%';$('#ar').style.width=clamp(me.arm*2,0,100)+'%';text($('#hpn'),String(Math.ceil(me.hp)));$('#life').classList.toggle('low',me.hp<=30);$('#frost').classList.toggle('on',me.slow>0);text($('#arn'),me.arm>0?'보호막 '+Math.ceil(me.arm):'');
 $('#pow').hidden=!(me.pow>0);if(me.pow>0)text($('#pow'),`강화 마법 ${Math.ceil(me.pow)}초`);$('#tip').hidden=!(magic()&&mode=='fly'&&!BK&&me.hp>0&&!(me.cd.book>0)&&G.used!==2);wayFind();
 if(match()){text($('#tm'),String(Math.max(0,Math.ceil(G.left))));for(const[k,own]of[['a',true],['b',false]]){let h=0,a=0,n=0;for(const m of men)if((m.side==me.side)==own){h+=m.hp;a+=m.arm*2;n++}pct($('#h'+k),h/n);pct($('#a'+k),a/n)}}
 document.querySelectorAll('#sk button').forEach(b=>{const k=b.dataset.k,c=me.cd[k]||0;b.children[2].style.height=clamp(c/rateOf(me,k)*100,0,100)+'%';text(b.lastChild,c>0?String(Math.ceil(c)):'');if(k=='book')b.classList.toggle('rdy',c<=0)})};
const hitMark=h=>{const e=$('#mark');e.classList.remove('on');e.classList.toggle('hd',!!h);void e.offsetWidth;e.classList.add('on');h?snd.head():snd.hit()};
let dirT=0,dirAt=null;const hurtFx=(x,z,q)=>{if(!q){snd.hurt();buzz(40);if(S.shake)shk=Math.max(shk,.2)}$('#hurt').classList.add('on');dirAt=[x,z];dirT=q?.35:.8};
let want=false,asking=false;
const free=()=>{want=false;if(document.pointerLockElement)document.exitPointerLock()};
const lock=()=>{if(isTouch()||document.hidden||!document.hasFocus())return;want=true;if(asking||document.pointerLockElement)return;asking=true;const end=()=>{asking=false;if(!want)free()};try{const p=$('#c').requestPointerLock();if(p?.then)p.then(end,()=>{asking=false;noLock=!document.pointerLockElement});else setTimeout(end,300)}catch(e){asking=false;noLock=true}};
const unlock=()=>{firing=touch.fire=false;touch.x=touch.z=touch.up=0;for(const k in key)key[k]=false;free()};
const holdBroom=()=>{W.drop(hand);hand=new THREE.Group();const b=Sky.broom(false);b.rotation.y=Math.PI;hand.add(b);const r=ROBES[S.robe][1]||CLASSES[S.cls].robe,both=!magic();
 for(const s of both?[1,-1]:[-1]){W.cube(hand,'#ffdcb4',.1,.1,.12,.03*s,.03,-.72-.1*s,false);const a=W.cube(hand,r,.13,.13,.34,.14*s,-.05,-.52-.1*s,false);a.rotation.set(.22,.5*s,0)}
 if(!both){const w=hand.wand=new THREE.Group(),g=W.staff(S.cls,false);g.rotation.set(.28,.1,0);g.position.z=-.15;w.add(g);W.cube(w,'#ffdcb4',.13,.13,.15,0,-.02,.12,false);W.cube(w,r,.18,.18,.36,.02,-.06,.36,false);w.gem=g.gem;w.kick=0;Sky.fuse(w)}
 Sky.fuse(hand);if(hand.wand)hand.add(hand.wand);cam.add(hand)};
const clearFx=()=>{PT?.clear();for(const s of shots)scene.remove(s.m);for(const z of zones)scene.remove(z.g);for(const q of puffs){scene.remove(q.m);q.m.geometry.dispose()}shots=[];zones=[];puffs=[]};
const spot=()=>{const[x,y,z,yaw]=START;return{x,y,z,vx:0,vy:0,vz:0,yaw,pitch:-.12,hp:CFG.HP,arm:0,guard:0,slow:0,pow:0,safe:1.5,bt:0,d:null,roll:0,hit:0}};
const clean=()=>{closeBook();clearFx();clearStars();clearTargets();men.forEach(m=>W.drop(m.g));men=[];$('#feed').textContent='';QK=onAct=null};
const open=(type,n=1)=>{clean();G={type,n,t:0,got:0,task:{},edge:0,hit:0,ko:0,diff:S.diff,round:0,seg:0,ph:0,left:CFG.SEG,sc:[0,0],st:{hit:0,dmg:0,ok:0,n:0,xp:0}};dirT=0;rankWas=0;firing=touch.fire=false;W.drop(show);show=null;PT?.soft(!S.fx)};
const ready=()=>{holdBroom();skills();shut();$('#menu').hidden=true;$('#hud').hidden=false;$('#score').hidden=!match();$('#task').hidden=match();const c=document.body.classList;c.toggle('calm',!S.fx);c.toggle('magic',magic());c.toggle('match',match());cam.clearViewOffset();cam.fov=S.fov;W.size();W.warm()};
const start=type=>{type=type||G?.type||'star';open(type);me={side:0,cls:S.cls,robe:S.robe,ok:0,cd:{},...spot()};men=[me];
 type=='star'?layStars():layTargets();ready();taskShow();mode='fly';hud();type=='star'?say('날아 볼까요?',1800,'노란 별 '+STARS.length+'개를 모아요'):say('마법 연습',1800,'떠 있는 표적을 맞혀 보세요');lock()};
const pause=()=>{if(mode!='fly')return;if(!net())mode='pause';else closeBook();unlock();modal(`<header>${net()?'경기는 계속되고 있어요!':'잠시 멈춤'}</header><section>${help()}<div class="line"><button class="go" data-a="resume">돌아가기</button>${match()?'':'<button data-a="again">처음부터</button>'}<button data-a="set">설정</button><button data-a="menu">그만하기</button></div></section>`)};
const resume=()=>{shut();if(mode=='pause')mode='fly';if(mode=='fly')lock()};
const starEnd=()=>{mode='end';unlock();const t=Math.round(G.t*10)/10,rec=!B.best||t<B.best;if(rec){B.best=t;keep()}snd.win();
 modal(`<header class="w">별을 모두 모았어요!</header><section><p class="big code">${t.toFixed(1)}초</p><p>${rec?'<b>가장 빠른 기록이에요!</b>':'가장 빠른 기록은 '+B.best.toFixed(1)+'초예요.'}</p><div class="line"><button class="go" data-a="again">한 번 더</button><button data-a="menu">처음 화면</button></div></section>`,'mid')};
const menu=()=>{if(room){room.close();room=null}toMenu()};
const toMenu=()=>{mode='menu';unlock();blow(0);clean();W.drop(hand);hand=null;me=G=null;say('',0);shut();$('#hud').hidden=true;$('#menu').hidden=false;lobby()};
const lobby=()=>{Store.today();const c=CLASSES[S.cls],lv=Store.level();$('#nav').innerHTML=`<button class="main" data-a="bot"><strong>컴퓨터와 공중전</strong><span>1:1부터 5:5까지, 지금 ${S.np}:${S.np}</span></button><button class="wide" data-a="net"><strong>친구와 공중전</strong><span>온라인 1:1부터 5:5까지</span></button><button data-a="shoot"><strong>마법 연습</strong><span>떠 있는 표적 맞히기</span></button><button data-a="go"><strong>날기 연습</strong><span>별 ${STARS.length}개 모으기${B.best?' · 기록 '+B.best.toFixed(1)+'초':''}</span></button><button data-a="quiz"><strong>문제 고르기</strong><span>${Quiz.name()}</span></button><button data-a="set"><strong>설정</strong><span>빗자루 타는 법</span></button><button data-a="home"><strong>결투 로비로</strong></button>`;
 $('#side').innerHTML=`<h2>마법사 고르기</h2><div class="cls">${Object.entries(CLASSES).map(([k,x])=>`<button data-c="${k}" class="${k==S.cls?'on':''}" style="--k:${x.robe}">${svg('q'+k[0])}${x.n}</button>`).join('')}</div><p><b>${c.role} · ${c.staff}</b><br>${c.t}</p><p class="lab">의상 (레벨이 오르면 열려요)</p><div class="robes">${ROBES.map((r,i)=>`<button data-r="${i}" class="${i==S.robe?'on':''}" style="--k:${r[1]||c.robe}" ${r[2]>lv?'disabled':''} aria-label="${r[0]}${r[2]>lv?' 레벨 '+r[2]+'에 열려요':''}">${r[2]>lv?'Lv'+r[2]:''}</button>`).join('')}</div><div class="day"><b>오늘의 도전</b> 문제 ${Store.DAY}개 맞히기 ${S.dayGot?'성공!':`(${Math.min(S.dayN,Store.DAY)}/${Store.DAY})`}<div class="xp"><i style="width:${Math.min(100,S.dayN/Store.DAY*100)}%"></i></div></div>`;W.drop(show);show=Sky.rider(S.cls,S.robe);scene.add(show)};
const seg=(k,o)=>`<div class="seg">${o.map(([v,n])=>`<button data-s="${k}" data-v="${v}" class="${String(+S[k])==v?'on':''}">${n}</button>`).join('')}</div>`;
const viewNow=()=>{try{return localStorage.getItem('magic-rivals-view')||''}catch(e){return''}};
const setView=()=>modal(`<header>설정</header><section><div class="set"><span class="lab">소리</span>${seg('mute',[['0','켜기'],['1','끄기']])}<span class="lab">둘러보기 속도</span>${seg('sens',[['0','느리게'],['1','보통'],['2','빠르게'],['3','아주 빠르게']])}<span class="lab">시야각</span>${seg('fov',[['65','좁게'],['75','보통'],['88','넓게']])}<span class="lab">마법 효과</span>${seg('fx',[['1','보통'],['0','약하게']])}<span class="lab">화면 흔들림, 기울기</span>${seg('shake',[['1','켜기'],['0','끄기']])}${navigator.vibrate&&isTouch()?`<span class="lab">진동</span>${seg('vib',[['1','켜기'],['0','끄기']])}`:''}${window.INFO?`<span class="lab">로딩·fps 표시</span><div class="seg"><button data-info="1" class="${INFO.on?'on':''}">켜기</button><button data-info="0" class="${INFO.on?'':'on'}">끄기</button></div>`:''}${shell?`<span class="lab">화면 방향</span><div class="seg"><button data-view="land" class="${viewNow()=='land'?'on':''}">가로</button><button data-view="port" class="${viewNow()=='port'?'on':''}">세로</button></div>`:''}</div><p class="lab">어지러우면 "화면 흔들림, 기울기"를 꺼 보세요.</p>${G?'':help()}<div class="line"><button class="go" data-a="close">닫기</button></div></section>`);
const askView=()=>{if(shell&&!viewNow())modal('<header>휴대폰을 어떻게 들고 할까요?</header><section><div class="pick"><button data-view="land">가로</button><button data-view="port">세로</button></div><p>설정에서 언제든 바꿀 수 있어요.</p></section>','mid')};
const wide=()=>{if(shell)parent.postMessage({full:1},'*')};
const diffView=()=>modal(`<header>컴퓨터와 공중전</header><section><p class="lab">몇 명이 겨룰까요?</p><div class="seg">${[1,2,3,4,5].map(n=>`<button data-np="${n}" class="${n==S.np?'on':''}">${n} : ${n}</button>`).join('')}</div><p>${S.np==1?`먼저 ${CFG.WIN}라운드를 이기면 승리해요.`:`같은 편도 컴퓨터예요. 쓰러져도 ${CFG.BACK}초 뒤 다시 나오고, 더 많이 쓰러뜨린 팀이 이겨요.`}</p><p class="lab">실력을 고르면 바로 시작해요</p><div class="line">${DIFF.map((d,i)=>`<button class="${i==S.diff?'go':''}" data-d="${i}">${d.n}</button>`).join('')}<button data-a="close" style="margin-left:auto">닫기</button></div></section>`);
const quizView=()=>{const p=Quiz.pack();modal(`<header>문제 고르기</header><section><div class="seg">${PACKS.map(x=>`<button data-p="${x.id}" class="${x.id==p.id?'on':''}">${x.n}</button>`).join('')}</div><div class="units"><button data-u="12" class="${p.units[S.unit]?'':'on'}">전 단원</button>${p.units.map((u,i)=>`<button data-u="${i}" class="${i==S.unit?'on':''}">${u.n}</button>`).join('')}</div><div class="line"><button class="go" data-a="close">다 골랐어요</button></div></section>`)};
const firstHelp=()=>new Promise(r=>{B.help=true;keep();modal(`<header>공중전 방법</header><section>${help()}<p>라운드를 시작할 때, 그리고 ${CFG.SEG}초마다 <b>모두에게 같은 문제</b>가 나와요. 맞히면 아이템을 하나 고르고, 틀리면 체력이 ${CFG.MISS} 줄어요.</p><p>상대가 안 보이면 화면의 <b>화살표</b> 쪽을 보세요. <b>마법책</b> 문제를 맞히면 ${CFG.POWER}초 동안 마법이 ${CFG.POWER_X}배 강해져요.</p><div class="line"><button class="go" data-a="ok">알겠어요!</button></div></section>`);onAct=a=>{if(a=='ok'){onAct=null;shut();r()}}});
const TEAM=['#3f7df0','#f0557c'];
const nickOf=n=>Array.isArray(n)&&int(n[0],0,NICK_A.length-1)&&int(n[1],0,NICK_B.length-1)?NICK_A[n[0]]+' '+NICK_B[n[1]]:'친구';
const card=()=>({n:S.nick,c:S.cls,r:S.robe}),botCard=()=>({n:[R(0,NICK_A.length-1),R(0,NICK_B.length-1)],c:P(Object.keys(CLASSES)),r:R(0,ROBES.length-1),b:1});
const readCard=d=>({n:d?.n,name:nickOf(d?.n),c:Object.prototype.hasOwnProperty.call(CLASSES,d?.c)?d.c:'fire',r:int(d?.r,0,ROBES.length-1)?d.r:0});
const newMan=(i,d)=>({i,side:i%2,cls:d.c,robe:d.r,name:d.name,ok:0,ko:0,life:0,bot:null,peer:null,cd:{},nx:{},roll:0});
const botMind=m=>{const D=DIFF[S.diff];m.peer=null;m.mul=D.dmg;m.every=D.every;m.bot={tt:0,lt:0,et:0,err:[0,0],seen:0,bk:rnd(12,26),t:null,goal:null}};
const place=p=>{const s=p.side?-1:1,k=p.i>>1;Object.assign(p,{x:(k%2?1:-1)*Math.ceil(k/2)*LINE.gap*s,y:LINE.y,z:LINE.z*s,vx:0,vy:0,vz:0,yaw:p.side?Math.PI:0,pitch:0,hp:CFG.HP,arm:0,guard:0,slow:0,pow:0,fast:0,haste:0,safe:0,bt:0,d:null,hit:0,dead:0,flash:0,gift:false,way:null,tg:null,room:30,bk:null});for(const k in p.cd)if(k!='book')p.cd[k]=0;for(const k in p.nx)if(k!='book')p.nx[k]=0;if(p.bot)Object.assign(p.bot,{tt:0,goal:null,seen:0,t:null})};
const model=p=>{const ally=p.side==me.side,c=TEAM[ally?0:1];p.g=Sky.rider(p.cls,p.robe,c);p.tag=W.tag(p.name,c,ally);p.g.add(p.tag);scene.add(p.g)};
const setup=(type,n,cards,my)=>{open(type,n);men=cards.map((d,i)=>newMan(i,readCard(d)));me=men[my];for(const m of men)if(m!==me){model(m);if(auth()&&cards[m.i].b)botMind(m)}men.forEach(place);ready();mode='over';board();hud()};
const startBot=async()=>{const n=S.np,c=Array.from({length:n*2},(_,i)=>i?botCard():card());if(n==1)c[1].c=S.cls=='fire'?'ice':'fire';setup('bot',n,c,0);S.play++;save();Count.play();const g=G;if(!B.help)await firstHelp();if(G===g)startRound()};
const startRound=()=>{G.round++;G.seg=0;G.ph++;tell({t:'round',ph:G.ph,r:G.round,s:G.sc});beginRound();startQuiz()};
const beginRound=()=>{shut();closeBook();clearFx();men.forEach(place);G.left=CFG.SEG;dirT=0;mode='over';G.fresh=true;board();hud()};
const count=async()=>{const g=G,ph=G.ph;mode='count';shut();lock();for(const n of[3,2,1]){if(!alive(g,ph)||mode!='count')return;say(n,0);snd.tick();await wait(650)}if(alive(g,ph)&&mode=='count'&&auth()){tell({t:'go',ph});goFight()}};
const goFight=()=>{mode='fly';const up=rankUp();say('시작!',up?1300:600,up);snd.ok();if(document.hidden||!isTouch()&&(!document.hasFocus()||want&&!document.pointerLockElement&&!noLock&&!asking))pause()};
const timeUp=()=>{G.seg++;if(G.n>1){if(G.seg>=CFG.TSEGS&&G.sc[0]!=G.sc[1])return endMatch();return startQuiz()}const a=men[0].hp+men[0].arm,b=men[1].hp+men[1].arm;if(G.seg>=CFG.SEGS&&Math.abs(a-b)>.5)return endRound(a>b?0:1);startQuiz()};
const endMatch=async()=>{const g=G,w=G.sc[0]>G.sc[1]?0:1;G.ph++;tell({t:'end',ph:G.ph,w,s:G.sc});showEnd(w);await wait(2300);if(G!==g)return;tell({t:'fin'});finish()};
const endRound=async w=>{if(mode!='fly')return;const g=G;G.ph++;G.sc[w]++;tell({t:'end',ph:G.ph,w,s:G.sc});showEnd(w);await wait(2300);if(G!==g)return;if(g.sc[w]>=CFG.WIN){tell({t:'fin'});finish()}else startRound()};
const koFx=(t,by)=>PT?PT.ko(t.x,t.y,t.z,by.cls,rankOf(by),t):puff(t.x,t.y+1,t.z,'#ffcf4a',2.5);
const showEnd=w=>{const win=w==me.side,T=G.n>1;mode='over';shut();closeBook();firing=touch.fire=false;if(!T){const p=men.find(m=>m.side!=w);p.hp=0;koFx(p,men.find(m=>m.side==w))}board();hud();say(T?(win?'우리 팀 승리!':'상대 팀 승리'):win?'라운드 승리!':'라운드 패배',2100,win?'':T?'멋진 대결이었어요':'다음 라운드에서 되갚아 줘요');win?snd.win():snd.lose()};
const knockOut=(t,by)=>{G.sc[by.side]++;by.ko++;t.dead=CFG.BACK;tell({t:'ko',ph:G.ph,i:t.i,by:by.i,s:G.sc});showKo(t,by)};
const showKo=(t,by)=>{t.hp=0;koFx(t,by);board();feed(t,by);if(t===me){closeBook();firing=touch.fire=false;snd.lose();buzz(120);say('쓰러졌어요',CFG.BACK*1000,CFG.BACK+'초 뒤에 다시 나가요')}else if(by===me){snd.ok();say('쓰러뜨렸다!',900,t.name)}};
const revive=t=>{t.life++;place(t);t.safe=CFG.SAFE;tell({t:'re',ph:G.ph,i:t.i,l:t.life});if(t===me)say('다시 출발!',700)};
const feed=(t,by)=>{const e=document.createElement('p');for(const p of[by,t]){const b=document.createElement('b');b.textContent=p.name;b.style.color=p.side==me.side?'#9cc4ff':'#ffa3b8';e.append(b);if(p===by)e.append(document.createElement('i'))}const f=$('#feed');f.append(e);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>e.remove(),5000)};
const addXp=n=>{S.xp+=n;G.st.xp+=n;save()};
const finish=()=>{mode='end';unlock();const win=G.sc[me.side]>G.sc[1-me.side],lv=Store.level();if(win)S.win++;addXp(win?(net()?70:DIFF[G.diff].xp):25);const up=Store.level()>lv,s=G.st,nw=ROBES.filter(r=>r[2]>lv&&r[2]<=Store.level());win?snd.win():snd.lose();
 modal(`<header class="${win?'w':'l'}">${win?'승리!':'아쉬워요, 다시 겨뤄요!'}</header><section><p class="big code">${G.sc[me.side]} : ${G.sc[1-me.side]}</p><div class="res"><div><b>${G.n>1?me.ko:s.hit}</b>${G.n>1?'쓰러뜨림':'명중'}</div><div><b>${Math.round(s.dmg)}</b>준 피해</div><div><b>${s.ok} / ${s.n}</b>맞힌 문제</div><div><b>+${s.xp}</b>경험치</div></div>${up?`<p class="note"><b>레벨 ${Store.level()}이 됐어요!</b>${nw.length?'새 의상: '+nw.map(r=>r[0]).join(', '):''}</p>`:''}${net()&&!room?.host?'<p>방장이 시작하면 다음 판이 바로 열려요.</p>':''}<div class="line">${net()&&!room?.host?'':'<button class="go" data-a="again">한 판 더</button>'}${net()&&room?.host?'<button data-a="toroom">방으로</button>':''}<button data-a="menu">로비로</button></div></section>`,'mid')};
let QK=null,onAct=null;
const ITEMS={
 heal:{n:'회복 물약',t:'체력 +40',col:'#d23a55',ic:'M40 16H60V40H84V60H60V84H40V60H16V40H40Z',give:m=>m.hp=Math.min(125,m.hp+40)},
 shield:{n:'보호막',t:'보호막 +'+CFG.ARMOR,col:'#2f6fe0',ic:IC.guard,give:m=>m.arm=Math.min(CFG.ARMOR_MAX,m.arm+CFG.ARMOR)},
 power:{n:'강화 마법',t:'다음 문제까지 '+CFG.POWER_X+'배',col:'#c75a00',ic:'M58 6L20 56H46L38 94L80 40H54Z',give:m=>m.pow=Math.max(m.pow,CFG.SEG)},
 speed:{n:'바람 빗자루',t:'다음 문제까지 빠르게',col:'#157a3a',ic:IC.dash,give:m=>m.fast=CFG.SEG},
 haste:{n:'주문 모래시계',t:'특수 주문이 2배 빨리 돌아와요',col:'#6d3fc0',ic:'M22 8H78V20Q74 38 56 50Q74 62 78 80V92H22V80Q26 62 44 50Q26 38 22 20Z',give:m=>{m.haste=CFG.SEG;m.cd.q=m.cd.e=m.nx.q=m.nx.e=0}},
 ice:{n:'얼음 바람',t:'상대가 6초 동안 느려져요',col:'#0b7fa3',ic:IC.qi,give:m=>men.forEach(f=>{if(f.side!=m.side)f.slow=6})}};
const judge=(m,i)=>{const q=G.cur,ok=!!q&&q.c[i]!==undefined&&q.c[i]===q.a;G.ans[m.i]=i;m.gift=ok;if(ok&&m!==me)m.ok++;if(!ok)m.hp=Math.max(1,m.hp-CFG.MISS);return ok};
const gift=(m,k)=>{if(!m.gift||!Object.prototype.hasOwnProperty.call(ITEMS,k))return;m.gift=false;ITEMS[k].give(m)};
const startQuiz=()=>{for(const m of men)if(m.dead>0)revive(m);const g=G,d=Quiz.next();G.ph++;G.set=false;G.cur=Quiz.from(d);G.ans=men.map(()=>null);G.rdy=men.map(()=>false);tell({t:'quiz',ph:G.ph,q:d});const ph=G.ph;
 if(net())setTimeout(()=>{if(alive(g,ph)&&!g.set)allReady()},(CFG.LOCK+Quiz.time(G.cur||{q:'',c:[]})+18)*1000);for(const m of men)if(m.bot&&G.cur&&judge(m,Math.random()<DIFF[G.diff].quiz?G.cur.c.indexOf(G.cur.a):-1))gift(m,P(Object.keys(ITEMS)));askAll(d)};
const check=()=>{if(G?.rdy&&!G.set&&mode!='fly'&&mode!='pause'&&men.every(m=>m.bot||G.rdy[m.i]))allReady()};
const allReady=()=>{G.set=true;for(const m of men)if(!m.bot&&G.ans[m.i]===null)judge(m,-1);tell({t:'res',ph:G.ph});resumeFight()};
const resumeFight=()=>{QK=onAct=null;G.set=true;G.cur=null;G.left=CFG.SEG;board();hud();count()};
const tally=(ok,d)=>{G.st.n++;if(ok){me.ok=++G.st.ok;PT?.right(rankOf(me));addXp(5);const t=Store.today();t.dayN++;if(t.dayN>=Store.DAY&&!t.dayGot){t.dayGot=true;addXp(Store.DAY_XP);say('오늘의 도전 성공!',1500,'경험치 +'+Store.DAY_XP)}save()}else if(d)Quiz.miss(d)};
const askAll=async d=>{const g=G,ph=G.ph,first=g.fresh,off=()=>!alive(g,ph)||g.set||mode!='quiz';g.fresh=false;mode='over';closeBook();clearFx();firing=touch.fire=false;blow(0);
 say(first?(g.n>1?'팀전 시작!':g.round+'라운드'):'마법 수업 시간!',1100,'모두 같은 문제를 풀어요');snd.book();await wait(1100);if(!alive(g,ph)||g.set)return;mode='quiz';unlock();
 if(g.cur)await askOne(g.cur,d,off);if(off())return;if(auth()){g.rdy[me.i]=true;check()}else toHost({t:'rdy',ph});
 if(!off())modal('<header>준비 끝!</header><section class="mid"><p>친구들이 문제를 풀고 있어요. 잠깐만 기다려요.</p></section>')};
const askOne=async(q,d,off)=>{const T=Quiz.time(q);
 modal(`<header>문제를 맞히면 아이템 획득!</header><section class="qz"><div><div id="q">${fmt(q.q)}</div><div class="fig">${q.fig||''}</div></div><div><div class="clock"><span><i id="qb"></i></span><b id="qs">${T}초</b></div><p class="lab" id="warn">${T>CFG.QTIME?'글이 길어서 '+T+'초를 줘요. ':''}조심! 틀리거나 시간이 지나면 체력이 ${CFG.MISS} 줄어요.</p><div class="ans">${q.c.map((x,i)=>`<button data-q="${i}" disabled><em>${i+1}</em><span>${Quiz.unit(q,x)}</span></button>`).join('')}</div><div class="line"><button data-a="hint">힌트 보기</button></div><div id="msg" aria-live="polite"><p class="lab">문제를 읽어 보세요</p></div></div></section>`);
 await wait(CFG.LOCK*1000);if(off())return;const bs=[...document.querySelectorAll('#ov .ans button')];bs.forEach(b=>b.disabled=false);if($('#msg .lab'))$('#msg').innerHTML='';
 const i=await new Promise(done=>{const end=performance.now()+T*1000;let was=T;const tm=setInterval(()=>{if(off()){clearInterval(tm);return done(null)}const l=end-performance.now(),n=Math.max(0,Math.ceil(l/1000));pct($('#qb'),l/T/10);if(n!=was){was=n;$('#qs').textContent=n+'초';if(n<=5&&n){$('.clock').classList.add('hurry');snd.tick()}}if(l<=0)QK?.pick(-1)},100);
  QK={pick:i=>{if(!int(i,-1,q.c.length-1))return;QK=null;clearInterval(tm);done(i)}}});if(i===null||off())return;
 if(!auth())toHost({t:'ans',ph:G.ph,i});const ok=judge(me,i);tally(ok,d);hud();$('#warn')?.remove();$('[data-a=hint]')?.parentNode.remove();
 bs.forEach((b,j)=>{b.disabled=true;if(q.c[j]===q.a)b.classList.add('ok');else if(j==i)b.classList.add('no')});
 if(ok){snd.ok();$('#msg').innerHTML='<div class="note"><b>정답!</b> 마법 '+(rankOf(me)+1)+'단계 '+rankBar(rankOf(me))+'</div>';await wait(700);if(off())return;return pickItem(off)}
 snd.no();$('#msg').innerHTML=`<div class="note"><b>${i<0?'시간이 다 됐어요! ':''}정답은 ${Quiz.unit(q,q.a)}</b>${fmt(q.e||'')}</div><p class="lab">체력이 ${CFG.MISS} 줄었어요. 지금 체력 ${Math.ceil(me.hp)}</p><div class="line"><button class="go" data-a="got" disabled>알겠어요!</button></div>`;$('#msg').scrollIntoView({block:'end'});
 await wait(1500);if(off())return;const b=$('[data-a=got]');b.disabled=false;if(net())b.textContent='알겠어요! (10초 뒤 자동)';await new Promise(r=>{onAct=a=>{if(a=='got'){onAct=null;r()}};if(net())setTimeout(r,10000)})};
const pickItem=async off=>{const ks=mix(Object.keys(ITEMS)).slice(0,3);modal('<header class="w">정답! 아이템을 하나 고르세요</header><section><div class="items">'+ks.map((k,i)=>'<button data-q="'+i+'" disabled style="background:'+ITEMS[k].col+'"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="'+ITEMS[k].ic+'"/></svg><strong>'+(i+1)+'. '+ITEMS[k].n+'</strong><span>'+ITEMS[k].t+'</span></button>').join('')+'</div></section>');
 await wait(800);if(off())return;document.querySelectorAll('.items button').forEach(b=>b.disabled=false);const i=await new Promise(r=>{QK={pick:i=>{if(!ks[i])return;QK=null;r(i)}};if(net())setTimeout(()=>r(0),10000)});if(off())return;QK=null;gift(me,ks[i]);if(!auth())toHost({t:'item',ph:G.ph,k:ks[i]});snd.win();hud()};
let BK=null;
const openBook=()=>{if(BK){closeBook();me.cd.book=4;return}if(me.cd.book>0)return;if(!auth()){me.cd.book=1;toHost({t:'bk',ph:G.ph});return}showBook(Quiz.next(true))};
const showBook=d=>{const q=Quiz.from(d);if(!q||mode!='fly'||me.hp<=0)return;BK={d,q};G.used=Math.min(2,(G.used||0)+1);snd.book();const b=$('#book');b.hidden=false;b.innerHTML=`<button class="x" data-bx aria-label="마법책 닫기">닫기</button><p>${fmt(q.q)}</p><div class="ans">${q.c.map((x,i)=>`<button data-b="${i}"><em>${i+1}</em><span>${Quiz.unit(q,x)}</span></button>`).join('')}</div>`};
const closeBook=()=>{BK=null;$('#book').hidden=true;$('#book').textContent=''};
const answerBook=i=>{const b=BK;if(!b||b.done||b.q.c[i]===undefined)return;b.done=true;const ok=b.q.c[i]===b.q.a;tally(ok,b.d);me.cd.book=CFG.BOOK_CD;if(!auth())toHost({t:'ba',ph:G.ph,i});
 document.querySelectorAll('#book .ans button').forEach((x,j)=>{x.disabled=true;if(b.q.c[j]===b.q.a)x.classList.add('ok');else if(j==i)x.classList.add('no')});
 if(ok){me.pow=Math.max(me.pow,CFG.POWER);snd.win();const up=rankUp();say('강화 마법!',up?1500:900,`${CFG.POWER}초 동안 ${CFG.POWER_X}배`+(up?'<br>'+up:''));did('book')}else snd.no();
 setTimeout(()=>{if(BK===b)closeBook()},ok?500:1800)};
const BV=1,hello=()=>({...card(),m:'broom',bv:BV});
let seats=[],info=null,idle=0;
const goNet=code=>{room?.close();seats=[];info=null;const r=room=Net.open(code,hello,{ready:()=>{if(room!==r)return;seats=Array(S.nn*2).fill(null);seats[0]={me:1};rest();netView('room')},slow:()=>room===r&&netView('slow'),
 fail:t=>{if(room===r){room=null;netView('home',t)}},
 may:()=>G&&mode!='end'?'play':seats.includes(null)?'':'full',
 join:(p,d)=>{if(room!==r)return;const other=d.m!=='broom'?'mode':d.bv!==BV?'ver':'';
  if(!r.host){if(!other)return netView('met');room=null;r.close();return netView('home',other=='mode'?'이 번호는 공중전이 아니라 지상 결투 방이에요. 결투 로비의 "친구와 결투"에서 들어가 주세요.':'게임 버전이 서로 달라요. 두 사람 모두 새로고침해 주세요.')}
  if(other){p.send({t:'bye'});return r.kick(p)}
  const a=seats.map((s,i)=>s?-1:i).filter(i=>i>=0);if(!a.length){p.send({t:'bye'});return r.kick(p)}const cnt=t=>seats.filter((s,i)=>s&&i%2==t).length,t=cnt(0)<=cnt(1)?0:1,i=a.find(i=>i%2==t)??a[0];seats[i]={p,card:readCard(d)};rest();snd.win();sync()},
 msg:(p,d)=>{if(room===r)r.host?hostMsg(p,d):netMsg(d)},
 lost:(p,bye)=>{if(room!==r)return;
  if(r.host){const i=seats.findIndex(s=>s?.p===p);if(i<0)return;seats[i]=null;sync();const m=men.find(m=>m.peer===p);if(G&&m){botMind(m);if(mode!='end'){say(m.name+' 나감',1300,'컴퓨터가 이어받아요');if(G.ans&&mode!='fly')check()}}return}
  room=null;r.close();if(!G&&!bye)return goNet(r.code);if(!G)return netView('home',bye?'방장이 방을 닫았어요.':'방장과 연결이 끊어졌어요.');
  G.ph=-1;mode='end';QK=onAct=null;closeBook();unlock();modal('<header class="l">방장과 연결이 끊어졌어요</header><section><p>방장이 나갔거나 인터넷이 끊겼어요. 모은 경험치는 그대로예요.</p><div class="line"><button class="go" data-a="menu">로비로</button></div></section>','mid')}});netView(r.host?'open':'find')};
let lamp=null;setInterval(async()=>{if(!room){try{await lamp?.release?.()}catch(e){}lamp=null;return}if(lamp||document.hidden||!navigator.wakeLock)return;lamp={};try{const w=lamp=await navigator.wakeLock.request('screen');w.onrelease=()=>{if(lamp===w)lamp=null}}catch(e){}},3000);
const rest=()=>{clearTimeout(idle);const r=room;idle=setTimeout(()=>{if(room!==r||!r)return;if(G&&mode!='end')return rest();room=null;r.close();if(G)toMenu();netView('home','10분 동안 반응이 없어서 방을 닫았어요.')},600000)};
const seatInfo=()=>seats.map(s=>!s?0:s.me?card():{n:s.card.n,c:s.card.c,r:s.card.r});
const sync=()=>{if(!room?.host)return;const l=seatInfo();seats.forEach((s,i)=>s?.p?.send({t:'room',s:l,i,q:Quiz.name()}));if(!G)netView('room')};
const swap=i=>{const s=seats[i],j=seats.findIndex((x,k)=>!x&&k%2!=i%2);if(!s||j<0)return false;seats[i]=null;seats[j]=s;sync();return true};
const resize=n=>{const l=seats.filter(Boolean);if(l.length>n*2)return;S.nn=n;save();const old=seats;seats=Array(n*2).fill(null);const left=[];old.forEach((s,i)=>{if(!s)return;if(i<n*2)seats[i]=s;else left.push(s)});for(const s of left)seats[seats.indexOf(null)]=s;sync()};
const startNet=()=>{if(!room?.host)return;rest();const list=seats.map(s=>!s?botCard():s.me?card():{n:s.card.n,c:s.card.c,r:s.card.r}),my=seats.findIndex(s=>s?.me);seats.forEach((s,i)=>s?.p?.send({t:'match',m:list,i}));setup('net',seats.length/2,list,my);seats.forEach((s,i)=>{if(s?.p)men[i].peer=s.p});S.play++;save();Count.play();startRound()};
const guestCast=(p,d)=>{const k=d.k;if(!['fire','q','e','guard'].includes(k)||mode!='fly'||p.hp<=0)return;const now=clock,n=p.nx[k]||0;if(now<n-.45)return;if(p.guard>.45&&(k=='fire'||k=='q'))return;p.nx[k]=Math.max(n,now-.45)+rateOf(p,k)*(p.haste>0&&(k=='q'||k=='e')?.5:1);
 let o=null,v=null,sp=0;if(k=='fire'||k=='q'){if(!Array.isArray(d.o)||!Array.isArray(d.d))return;o=v3(num(d.o[0],60),num(d.o[1],60),num(d.o[2],60));v=v3(num(d.d[0],1),num(d.d[1],1),num(d.d[2],1));if(v.lengthSq()<.2)return;v.normalize();const t=p.tg||[p.x,p.y,p.z];if(Math.hypot(o.x-t[0],o.y-t[1]-1.4,o.z-t[2])>8)o=eye(p);const w=CLASSES[p.cls][k].speed*AIR.FAST;sp=clamp(num(d.v,200),w,w+FLY.BOOST)}
 tell(castMsg(p,k,o,v,sp),p.peer);doCast(p,k,o,v,sp)};
const hostMsg=(p,d)=>{if(d.t=='sw'){if(!G||mode=='end'){rest();swap(seats.findIndex(s=>s?.p===p))}return}
 const m=men.find(m=>m.peer===p);if(!G||!m||d.ph!==G.ph)return;
 switch(d.t){
 case'p':if(d.l===m.life&&m.hp>0)m.tg=[num(d.x,Sky.R),clamp(num(d.y,60),Sky.LOW,Sky.HIGH),num(d.z,Sky.R),num(d.w,1e4),num(d.v,1.5)];return;
 case'c':return guestCast(m,d);
 case'ans':if(mode!='fly'&&G.ans&&G.ans[m.i]===null&&!G.set)judge(m,int(d.i,-1,9)?d.i:-1);return;
 case'item':if(mode!='fly'&&!G.set)gift(m,d.k);return;
 case'rdy':if(mode!='fly'&&G.rdy&&!G.set&&G.ans[m.i]!==null){G.rdy[m.i]=true;check()}return;
 case'bk':if(mode=='fly'&&m.hp>0&&!(clock<(m.nx.book||0)-.5)){m.nx.book=clock+1;m.bq=Quiz.next(true);p.send({t:'bq',ph:G.ph,q:m.bq})}return;
 case'ba':if(m.bq){const q=Quiz.from(m.bq);m.bq=null;m.nx.book=clock+CFG.BOOK_CD-1;if(mode=='fly'&&m.hp>0&&q&&q.c[d.i]===q.a){m.pow=Math.max(m.pow,CFG.POWER);m.ok++;puff(m.x,m.y+1,m.z,CLASSES[m.cls].col,2)}}}};
const score=s=>{if(!Array.isArray(s)||!int(s[0],0,9999)||!int(s[1],0,9999))return false;G.sc=[s[0],s[1]];return true};
const netMsg=d=>{
 if(d.t=='room'){if(Array.isArray(d.s)&&d.s.length>=2&&d.s.length<=10&&d.s.length%2==0&&int(d.i,0,d.s.length-1)){info={s:d.s.map(x=>x?readCard(x):null),i:d.i,q:String(d.q).slice(0,40)};if(!G)netView('room');else if(mode=='end'&&d.back)leaveGame()}return}
 if(d.t=='match'){if(Array.isArray(d.m)&&d.m.length>=2&&d.m.length<=10&&d.m.length%2==0&&int(d.i,0,d.m.length-1)&&(!G||mode=='end')){setup('net',d.m.length/2,d.m,d.i);S.play++;save()}return}
 if(!net())return;const cur=d.ph===G.ph,who=i=>int(i,0,men.length-1)?men[i]:null;
 switch(d.t){
 case'p':if(!cur||!Array.isArray(d.m))return;if(mode=='fly')G.left=num(d.f,999);d.m.forEach((a,i)=>{const m=men[i];if(!m||!Array.isArray(a))return;a=a.map(v=>num(v,1e4));if(m!==me)m.tg=a.slice(0,5);if(mode!='fly')return;const was=m.hp;[m.hp,m.arm,m.pow,m.slow]=a.slice(5,9);if(m!==me){m.guard=a[9];m.ok=a[11]}m.safe=a[10];if(was<=0&&m.hp>0&&m!==me){m.x=a[0];m.y=a[1];m.z=a[2]}});return;
 case'c':{const m=cur&&mode=='fly'&&who(d.i);if(!m||m===me||!['fire','q','e','guard'].includes(d.k))return;const o=Array.isArray(d.o)?v3(...[0,1,2].map(i=>num(d.o[i],60))):eye(m),v=Array.isArray(d.d)?v3(...[0,1,2].map(i=>num(d.d[i],1))):dirOf(m);if(v.lengthSq()>.2)doCast(m,d.k,o,v.normalize(),clamp(num(d.v,200),10,200));return}
 case'round':if(int(d.r,1,99)&&int(d.ph,1,1e5)&&score(d.s)){G.ph=d.ph;G.round=d.r;beginRound()}return;
 case'go':if(cur&&mode!='fly'&&mode!='end'){shut();lock();goFight()}return;
 case'quiz':if(int(d.ph,1,1e5)){for(const m of men)if(m.hp<=0)m.hp=1;G.ph=d.ph;G.cur=Quiz.from(d.q);G.ans=[];G.set=false;if(!G.fresh)G.seg++;askAll(d.q)}return;
 case'res':if(cur)resumeFight();return;
 case'ko':{const t=cur&&who(d.i),b=who(d.by);if(t&&b&&score(d.s)){b.ko++;showKo(t,b)}return}
 case're':{const m=who(d.i);if(cur&&m&&int(d.l,0,1e5)){m.life=d.l;place(m);m.safe=CFG.SAFE;if(m===me)say('다시 출발!',700)}return}
 case'end':if(int(d.w,0,1)&&int(d.ph,1,1e5)&&score(d.s)){G.ph=d.ph;showEnd(d.w)}return;
 case'fin':if(mode!='end')finish();return;
 case'bq':if(cur)showBook(d.q);return;
 case'ev':if(d.k=='hit'){hitMark(d.h);if(!d.q)G.st.hit++;G.st.dmg+=clamp(num(d.n,200),0,200)}else if(d.k=='hurt')hurtFx(num(d.x,60),num(d.z,60),d.q);else if(d.k=='push'&&Array.isArray(d.v)&&mode=='fly'&&me.hp>0){me.vx+=num(d.v[0],15);me.vy+=num(d.v[1],15);me.vz+=num(d.v[2],15)}}};
const leaveGame=()=>{toMenu();netView('room')};
const toRoom=()=>{if(!room?.host)return;rest();const l=seatInfo();seats.forEach((s,i)=>s?.p?.send({t:'room',s:l,i,q:Quiz.name(),back:1}));leaveGame()};
let nt=0;const stepNet=dt=>{nt-=dt;if(nt>0)return;nt=.05;if(mode!='fly'&&mode!='count')return;
 if(!room.host){const p=room.peers[0];if(p&&!p.busy()&&me.hp>0)p.send({t:'p',ph:G.ph,l:me.life,x:r2(me.x),y:r2(me.y),z:r2(me.z),w:r2(me.yaw),v:r2(me.pitch)});return}
 const d={t:'p',ph:G.ph,f:r2(G.left),m:men.map(m=>[m.x,m.y,m.z,m.yaw,m.pitch,m.hp,m.arm,m.pow,m.slow,m.guard,m.safe,m.ok].map(r2))};for(const m of men)if(m.peer&&!m.peer.busy())m.peer.send(d)};
const stepPeer=(m,dt)=>{const t=m.tg,x=m.x,y=m.y,z=m.z;if(room?.host)m.room=Math.min(30,m.room+FLY.SPEED*1.35*1.3*dt);
 if(t){const g=[t[0]-x,t[1]-y,t[2]-z],l=Math.hypot(...g);let s=l*(l>9?1:Math.min(1,dt*15));if(room?.host){s=Math.min(s,m.room);m.room-=s}if(l>.001){m.x+=g[0]/l*s;m.y+=g[1]/l*s;m.z+=g[2]/l*s}const q=Math.hypot(m.x,m.z);if(q>Sky.R){m.x*=Sky.R/q;m.z*=Sky.R/q}const a=t[3]-m.yaw;m.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*15);m.pitch=t[4]}
 const k=Math.min(1,dt*10),e=Math.max(dt,.001),v=q=>clamp(q/e,-FLY.BOOST,FLY.BOOST);m.vx+=(v(m.x-x)-m.vx)*k;m.vy+=(v(m.y-y)-m.vy)*k;m.vz+=(v(m.z-z)-m.vz)*k};
const hintTop=t=>{const s=$('#ov section');if(!s||s.querySelector('.err'))return;s.insertAdjacentHTML('afterbegin','<p class="err"></p>');s.firstChild.textContent=t};
const sizes=(k,v,max=1)=>'<div class="seg">'+[1,2,3,4,5].map(n=>'<button data-'+k+'="'+n+'" class="'+(n==v?'on':'')+'"'+(n<max?' disabled':'')+'>'+n+' : '+n+'</button>').join('')+'</div>';
const roomHtml=()=>{const h=room.host,list=h?seats.map(s=>!s?null:s.me?readCard(card()):s.card):info.s,my=h?seats.findIndex(s=>s?.me):info.i,n=list.length/2,web=/^http/.test(location.protocol),c=room.code,cnt=list.filter(Boolean).length;
 const col=t=>'<div class="tm" style="--k:'+(t==my%2?TEAM[0]:TEAM[1])+'"><b>'+(t==my%2?'우리 팀':'상대 팀')+'</b>'+list.map((p,i)=>i%2!=t?'':'<span class="'+(i==my?'me':'')+'">'+(p?svg('q'+p.c[0])+p.name+(i==my?' (나)':''):'<i>빈자리 (컴퓨터)</i>')+'</span>').join('')+'</div>';
 return'<header>'+n+' : '+n+' 공중전 방</header><section>'+(h?'<p class="lab">친구에게 이 번호를 알려 주세요. 친구도 "빗자루 공중전"에서 들어와야 해요</p>':'')+'<p class="big code mid">'+c.slice(0,3)+' '+c.slice(3)+'</p>'+(h?sizes('nn',n,Math.ceil(cnt/2)):'')+'<div class="tms">'+col(my%2)+col(1-my%2)+'</div><p class="lab">문제: '+(h?Quiz.name():info.q.replace(/[<>&]/g,''))+(h?' · 컴퓨터 실력: '+DIFF[S.diff].n:'')+'</p>'+(h?(cnt<2?'<p>친구가 들어오면 위에 별명이 보여요. 이 화면을 켜 두세요.</p>':''):'<p>방장이 시작하기를 기다리고 있어요.</p>')+'<div class="line">'+(h?'<button class="go" data-a="ngo"'+(cnt<2?' disabled':'')+'>공중전 시작</button>':'')+(n>1||!h?'<button data-a="swap">팀 바꾸기</button>':'')+(h&&web?'<button data-a="link">초대 주소 보내기</button>':'')+(h?'<button data-a="quiz">문제 고르기</button>':'')+'<button data-a="cancel">나가기</button></div></section>'};
const netView=(v,err)=>{const c=room?.code||'';
 modal(v=='room'?(room.host||info?roomHtml():'<header>들어가는 중</header>'):v=='home'?'<header>친구와 공중전</header><section>'+(err?'<p class="err">'+err+'</p>':'')+'<p>한 사람이 방을 만들고 번호를 알려 주면, 친구들이 그 번호로 들어와요. 1:1부터 5:5까지 할 수 있고 빈자리는 컴퓨터가 채워요.</p><p>친구에게는 <b>'+nickOf(S.nick)+'</b>로 보여요. 이름이나 대화는 오가지 않아요.</p><p class="lab">몇 명이 겨룰까요?</p>'+sizes('nh',S.nn)+'<div class="line"><button class="go" data-a="make">방 만들기</button><span class="lab">또는</span><input id="ncode" inputmode="numeric" maxlength="7" placeholder="방 번호" aria-label="방 번호 6자리"><button data-a="join">들어가기</button><button data-a="close" style="margin-left:auto">로비로</button></div></section>'
 :v=='slow'?'<header>친구를 찾고 있어요</header><section class="mid"><p class="big code">'+c.slice(0,3)+' '+c.slice(3)+'</p><p>아직 이어지지 않았어요. 번호가 맞는지, <b>방장이 게임 화면을 켜 두었는지</b> 확인해 주세요.</p><button data-a="cancel">취소</button></section>'
 :'<header>'+({open:'방을 만들고 있어요',find:'친구를 찾고 있어요',met:'방에 들어가고 있어요'})[v]+'</header><section class="mid"><p>잠깐만 기다려요.</p><button data-a="cancel">취소</button></section>')};
const ACT={bot:diffView,net:()=>netView('home'),make:()=>{wide();goNet()},join:()=>{const c=$('#ncode').value.replace(/\D/g,'');if(c.length!=6)return netView('home','방 번호는 숫자 6자리예요.');wide();goNet(c)},cancel:()=>{room?.close();room=null;netView('home')},ngo:()=>{wide();startNet()},swap:()=>{if(!room)return;if(!room.host)return toHost({t:'sw'});if(!swap(seats.findIndex(s=>s?.me)))hintTop('상대 팀에 빈자리가 없어요')},toroom:()=>toRoom(),
 link:()=>{const u=location.href.split(/[?#]/)[0]+'?r='+room.code,b=$('[data-a=link]');if(isTouch()&&navigator.share)navigator.share({title:'율율이의 매직라이벌',text:'나랑 빗자루 공중전 하자! 방 번호 '+room.code,url:u}).catch(()=>{});else navigator.clipboard?.writeText(u).then(()=>b.textContent='주소를 복사했어요',()=>b.textContent=u)},quiz:quizView,hint:()=>{const q=G?.cur;if(q&&$('#msg')&&!G.set)$('#msg').innerHTML=`<div class="note"><b>힌트</b>${fmt(q.h||'천천히 다시 읽어 보세요.')}</div>`},go:()=>{wide();start('star')},shoot:()=>{wide();start('magic')},again:()=>net()?startNet():match()?startBot():start(),resume,set:setView,menu,home:()=>{try{if(shell)parent.LT0=performance.timeOrigin+performance.now()}catch(e){}location.href='index.html'+(shell?'?in=1':'')},close:()=>{if(mode=='pause'){mode='fly';pause()}else{shut();if(mode=='menu'){lobby();if(room&&!G)sync()}else if(mode=='fly')lock()}}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.a){if(onAct&&(d.a=='ok'||d.a=='got'))return onAct(d.a);return ACT[d.a]?.()}
 if(d.q)return QK?.pick(+d.q);if(d.b)return answerBook(+d.b);if('bx'in d){closeBook();me.cd.book=4;return}
 if(d.nh){S.nn=+d.nh;save();const c=$('#ncode').value;netView('home');$('#ncode').value=c;return}if(d.nn)return resize(+d.nn);
 if(d.np){S.np=+d.np;save();return diffView()}if(d.d){S.diff=+d.d;save();wide();return startBot()}
 if(d.c){S.cls=d.c;save();snd.tick();return lobby()}if(d.r){S.robe=+d.r;save();return lobby()}
 if(d.p){S.pack=d.p;S.unit=12;Quiz.reset();save();return quizView()}if(d.u){S.unit=+d.u;Quiz.reset();save();return quizView()}
 if(d.s){S[d.s]=typeof S[d.s]=='boolean'?d.v=='1':+d.v;save();if(d.s=='mute')blow(0);if(d.s=='fx'&&G){PT?.soft(!S.fx);document.body.classList.toggle('calm',!S.fx)}if(d.s=='fov'&&G){cam.fov=S.fov;cam.updateProjectionMatrix()}return setView()}
 if(d.view){try{localStorage.setItem('magic-rivals-view',d.view)}catch(x){}parent.postMessage({view:d.view},'*');if(mode=='menu'){shut();lobby()}else setView()}});
addEventListener('keydown',e=>{if(e.target.id=='ncode'){if(e.key=='Enter')ACT.join();return}if(e.altKey||e.metaKey||e.ctrlKey)return;const n=/^(Digit|Numpad)([1-4])$/.exec(e.code);if(n&&!e.repeat){if(QK)return QK.pick(n[2]-1);if(BK&&mode=='fly')return answerBook(n[2]-1)}
 if(mode!='fly'&&mode!='count'||!$('#ov').hidden)return;if(/^(Key[WASDCQEF]|Space|Shift|Arrow)/.test(e.code))e.preventDefault();if(e.code=='Escape')return pause();key[e.code]=true;if(e.repeat)return;if(/^Shift/.test(e.code))boost();if(e.code=='KeyQ')myCast('q');if(e.code=='KeyE')myCast('e');if(e.code=='KeyF')myCast('book')});
addEventListener('keyup',e=>{key[e.code]=false});
addEventListener('blur',()=>{if(!isTouch())pause();else unlock()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();blow(0)}});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){noLock=false;if(!want||!$('#ov').hidden)free()}else if(want&&mode=='fly'&&$('#ov').hidden){want=false;pause()}});
document.addEventListener('pointerlockerror',()=>{noLock=true});
addEventListener('pagehide',()=>{free();room?.all({t:'bye'})});
const look=(x,y)=>{if(!me)return;me.yaw-=x;me.pitch=clamp(me.pitch-y,-1.45,1.45)};
const turning=()=>mode=='fly'||mode=='count';
addEventListener('mousemove',e=>{if(turning()&&(document.pointerLockElement||noLock)&&!isTouch()){const k=[.0013,.0021,.0032,.0046][S.sens]||.0021;look(clamp(e.movementX,-200,200)*k,clamp(e.movementY,-200,200)*k)}});
$('#c').addEventListener('mousedown',e=>{if(mode!='fly'||isTouch()||!$('#ov').hidden)return;if(!document.pointerLockElement){lock();if(!noLock)return}if(e.button==0)firing=true;if(e.button==2)myCast('guard')});
addEventListener('mouseup',e=>{if(e.button==0)firing=false});
addEventListener('contextmenu',e=>e.preventDefault());
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')document.body.classList.add('touch');try{if(audio().state=='suspended')ac.resume()}catch(x){}},true);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>3)document.body.classList.remove('touch')},true);
const sk=$('#stick'),kn=$('#stick i'),lz=$('#lz');const stick=e=>{const r=sk.getBoundingClientRect();let x=(e.clientX-r.left-65)/34,y=(e.clientY-r.top-65)/34;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}touch.x=x;touch.z=y;kn.style.transform=`translate(${x*38}px,${y*38}px)`};
lz.onpointerdown=e=>{const r=sk.getBoundingClientRect(),z=lz.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-65,e.clientY-r.top-65)>65){sk.style.left=Math.max(0,e.clientX-z.left-65)+'px';sk.style.bottom=Math.max(0,z.bottom-e.clientY-65)+'px'}lz.setPointerCapture(e.pointerId);stick(e)};
lz.onpointermove=e=>{if(lz.hasPointerCapture(e.pointerId))stick(e)};lz.onpointerup=lz.onpointercancel=()=>{touch.x=touch.z=0;kn.style.transform=sk.style.left=sk.style.bottom=''};
const drag=(el,down,up,dz=0)=>{let id=null,x,y,at,far;el.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||id!==null)return;id=e.pointerId;far=!dz;x=e.clientX;y=e.clientY;at=e.timeStamp;el.setPointerCapture(id);down?.()});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const a=e.clientX-x,b=e.clientY-y;if(!far){if(Math.hypot(a,b)<dz)return;far=true}else if(turning()){const v=Math.hypot(a,b)/clamp(e.timeStamp-at,4,60),k=([.006,.01,.015,.021][S.sens]||.01)*(.6+Math.min(1,v/1.2)*.9);look(a*k,b*k*.7)}x=e.clientX;y=e.clientY;at=e.timeStamp});
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(e.pointerId===id){id=null;up?.()}})};
drag($('#c'));drag($('#tF'),()=>touch.fire=true,()=>touch.fire=false,9);
{const b=$('#tJ');let y=0;const set=v=>{touch.up=v;b.classList.toggle('on',v>0);b.classList.toggle('dn',v<0)};b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);y=e.clientY;set(1)};b.onpointermove=e=>{if(!touch.up)return;const d=e.clientY-y;if(touch.up>0){if(d<0)y=e.clientY;else if(d>16){y=e.clientY;set(-1)}}else if(d>0)y=e.clientY;else if(d<-16){y=e.clientY;set(1)}};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(0)}
$('#tP').onclick=()=>pause();
const dirOf=p=>v3(-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch)),eye=p=>v3(p.x,p.y+CFG.EYE,p.z);
const mid=t=>v3(t.x,t.y+(t.dummy?0:Sky.UP),t.z),rad=t=>t.dummy?1.05:1;
const enemies=p=>(match()?men.filter(m=>m.side!=p.side):p.side?[me]:targets).filter(t=>t.hp>0&&!(t.safe>0));
const HEAD={y:1.8,r:.4},headHit=(o,d,t,w)=>!t.dummy&&Sky.rayBall(o,d,t.x,t.y+HEAD.y,t.z,HEAD.r+w*.6)<Infinity;
const RANK=[1,2,4,6],rankOf=p=>RANK.filter(n=>(p.ok||0)>=n).length,rankBar=k=>'★'.repeat(k+1)+'☆'.repeat(RANK.length-k);let rankWas=0;
const rankUp=()=>{const k=rankOf(me);if(k<=rankWas)return'';rankWas=k;PT?.up(tip(me),k,me.cls);return'마법 '+(k+1)+'단계 '+rankBar(k)};
const tip=p=>{const g=p===me?hand.wand.gem:p.g?.gem;if(g){g.updateWorldMatrix(true,false);return g.getWorldPosition(v3(0,0,0))}return v3(p.x+Math.cos(p.yaw)*.5-Math.sin(p.yaw)*.9,p.y+1.45,p.z-Math.sin(p.yaw)*.5-Math.cos(p.yaw)*.9)};
const near=(p,l=34)=>p===me||Math.hypot(p.x-me.x,p.y-me.y,p.z-me.z)<l;
const puff=(x,y,z,c,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),W.clear(c,S.fx?.35:.16));m.position.set(x,y,z);m.scale.setScalar(.1);scene.add(m);puffs.push({m,r,t:.3})};
const stepPuffs=dt=>{for(let i=puffs.length-1;i>=0;i--){const q=puffs[i];q.t-=dt;if(q.t<=0){scene.remove(q.m);q.m.geometry.dispose();puffs.splice(i,1)}else q.m.scale.setScalar(q.r*(1-q.t/.3*.75))}};
const speedOf=(p,w,d)=>w.speed*AIR.FAST+Math.max(0,p.vx*d.x+p.vy*d.y+p.vz*d.z);
const shoot=(p,w,o,d,big,v)=>{const c=CLASSES[p.cls],m=new THREE.Group(),core=W.gem(p.cls,w.size*1.25);if(p.cls=='ice')core.rotation.x=Math.PI/2;m.add(core);m.position.copy(o);m.lookAt(o.x+d.x,o.y+d.y,o.z+d.z);scene.add(m);
 shots.push({p,w,m,big,c,pow:(p.pow>0?CFG.POWER_X:1)*(p.mul||1),x:o.x,y:o.y,z:o.z,vx:d.x*v,vy:d.y*v,vz:d.z*v,t:big?AIR.BIG:AIR.LIFE})};
const front=(t,x,y,z)=>{const c=mid(t),a=v3(x-c.x,y-c.y,z-c.z);return a.lengthSq()<1e-6||a.normalize().dot(dirOf(t))>.25};
const shove=(t,x,y,z,v)=>{if(t.dummy||!auth())return;const l=Math.hypot(x,y,z)||1;if(t.peer){t.peer.send({t:'ev',k:'push',v:[x,y,z].map(q=>r2(q/l*v))});t.room+=v/2;return}t.vx+=x/l*v;t.vy+=y/l*v;t.vz+=z/l*v};
const damage=(t,n,by,{x,z,quiet,head}={})=>{if(!auth()||mode!='fly'||t.hp<=0)return;const a=Math.min(t.arm,n);t.arm-=a;t.hp=Math.max(0,t.hp-(n-a));t.flash=.12;
 if(by===me){hitMark(head);G.st.dmg+=n;if(!quiet){G.st.hit++;if(++G.hit>=3)did('fire')}}else by.peer?.send({t:'ev',k:'hit',h:head?1:0,q:quiet?1:0,n:r2(n)});
 if(t===me)hurtFx(x??by.x,z??by.z,quiet);else t.peer?.send({t:'ev',k:'hurt',x:r2(x??by.x),z:r2(z??by.z),q:quiet?1:0});
 if(t.hp>0)return;if(match())return G.n>1?knockOut(t,by):endRound(by.side);if(t.dummy){t.back=2.2;G.ko++;PT?PT.ko(t.x,t.y-1.1,t.z,by.cls,rankOf(by),t):puff(t.x,t.y,t.z,'#ffcf4a',2.5);snd.ok();if(G.ko>=5)did('ko')}else{snd.lose();buzz(120);clearFx();Object.assign(me,spot());say('쓰러졌어요',1600,'처음 자리에서 다시 날아요')}};
const blocked=(t,s)=>{if(near(t))snd.block();PT?PT.block(t,rankOf(t),t===me,s):puff(t.x,t.y+1,t.z,'#ffffff',1.6);if(t===me){say('막았다!',500);did('guard')}};
const blast=(s,x,y,z,skip)=>{const w=s.w;PT?PT.blast(s,x,y,z,rankOf(s.p),s.p===me):puff(x,y,z,s.c.col,w.splash?w.splash*.8:.8);if(s.big){if(Math.hypot(me.x-x,me.y-y,me.z-z)<40)snd.boom();if(S.shake)shk=Math.max(shk,.3*clamp(1-Math.hypot(me.x-x,me.y-y,me.z-z)/16,0,1))}
 if(w.splash&&auth()){const L=Math.hypot(s.vx,s.vy,s.vz)||1,from=v3(x-s.vx/L*.2,y-s.vy/L*.2,z-s.vz/L*.2);for(const t of enemies(s.p)){if(t===skip)continue;const c=mid(t),d=Math.max(0,c.distanceTo(from)-rad(t)*.6);if(d>w.splash||!Sky.sees(from,c))continue;if(t.guard>0&&front(t,x,y,z)){blocked(t,s);continue}const k=1-.5*clamp(d/w.splash,0,1);shove(t,c.x-x,c.y-y,c.z-z,AIR.PUSH[s.big?'q':'fire']*.7*k);damage(t,w.sdmg*k*s.pow,s.p);if(s.big&&s.p===me)did('q')}}
 if(w.zone)addZone(s,x,y,z)};
const stepShots=dt=>{for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(!s)continue;s.t-=dt;const o=v3(s.x,s.y,s.z),d=v3(s.vx,s.vy,s.vz),L=d.length()*dt;d.normalize();let hit=Sky.ray(o,d),who=null;
 for(const t of enemies(s.p)){const c=mid(t),q=Sky.rayBall(o,d,c.x,c.y,c.z,rad(t)+s.w.size*.6+(s.p.bot||s.p.dummy?0:s.big?AIR.FUSE:AIR.PAD));if(q<hit&&q<=L){hit=q;who=t}}
 if(hit<=L||s.t<=0){const q=Math.min(hit,L),x=s.x+d.x*q,y=s.y+d.y*q,z=s.z+d.z*q,end=hit>L;scene.remove(s.m);shots.splice(i,1);PT?.gone(s);if(end&&!s.big)continue;
  if(who&&who.guard>0&&front(who,s.x-d.x,s.y-d.y,s.z-d.z)){blocked(who,s);continue}
  if(who){if(s.w.slow&&auth())who.slow=Math.max(who.slow||0,s.w.slow);shove(who,d.x,d.y,d.z,AIR.PUSH[s.big?'q':'fire']);const head=headHit(o,d,who,s.w.size);damage(who,s.w.dmg*(head?CFG.HEAD:1)*s.pow,s.p,{head});if(s.big&&s.p===me)did('q');if(!shots.length&&who===me&&me.safe>0)return}
  if(mode!='fly'){PT?.blast(s,x,y,z,rankOf(s.p),s.p===me);return}blast(s,x,y,z,who);if(mode!='fly')return;continue}
 s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.m.position.set(s.x,s.y,s.z);s.m.children[0].rotation.z+=dt*9;PT?.trail(s,dt,rankOf(s.p),s.p===me)}};
const ice=new THREE.OctahedronGeometry(1);
const addZone=(s,x,y,z)=>{const g=new THREE.Group(),r=s.w.zone;g.add(new THREE.Mesh(new THREE.SphereGeometry(r,24,16),W.clear('#8fe4ff',.16)));g.add(new THREE.Mesh(new THREE.SphereGeometry(r*.55,18,12),W.clear('#c4f4ff',.14)));
 for(let k=0;k<2;k++){const n=S.fx?34:16,m=new THREE.InstancedMesh(ice,W.glow(k?'#ffffff':'#8fe4ff'),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.4+k,q=Math.sqrt(1-u*u),R=r*(.45+.5*((i*7+k*3)%10)/10);o.position.set(Math.cos(a)*q*R,u*R,Math.sin(a)*q*R);o.rotation.set(i,i*2,0);const e=.05+.05*(i%3);o.scale.set(e,e*(k?1:2.4),e);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;g.add(m)}
 g.position.set(x,y,z);g.scale.setScalar(.1);scene.add(g);if(!PT)puff(x,y,z,'#8fe4ff',r);zones.push({g,x,y,z,r,t:s.w.zt,l:s.w.zt,p:s.p,w:s.w,n:0,mul:s.pow})};
const stepZones=dt=>{for(let i=zones.length-1;i>=0;i--){const z=zones[i];if(!z)continue;z.t-=dt;if(z.t<=0){scene.remove(z.g);z.g.children.forEach(m=>{m.isInstancedMesh?m.dispose():m.geometry.dispose()});zones.splice(i,1);continue}
 z.g.scale.setScalar(Math.min(1,(z.l-z.t)*5+.1,z.t*3));z.g.children[2].rotation.y+=dt*1.6;z.g.children[3].rotation.y-=dt*2.3;z.g.children[3].rotation.x+=dt*.5;
 z.n-=dt;const go=z.n<=0;if(go)z.n=.5;if(auth())for(const t of enemies(z.p)){if(mid(t).distanceTo(z.g.position)>z.r+rad(t)*.5)continue;t.slow=Math.max(t.slow||0,.35);if(go)damage(t,z.w.zdps*.5*z.mul,z.p,{x:z.x,z:z.z,quiet:true});if(mode!='fly')return}}};
const muzzle=()=>{const f=dirOf(me),o=eye(me);let q=Math.min(Sky.ray(o,f),70);for(const e of enemies(me)){const c=mid(e);q=Math.min(q,Sky.rayBall(o,f,c.x,c.y,c.z,rad(e)))}
 const a=o.clone().addScaledVector(f,Math.max(q,5)),m=o.clone().addScaledVector(v3(Math.cos(me.yaw),0,-Math.sin(me.yaw)),.25).addScaledVector(f,.6);m.y-=.15;if(Sky.ray(o,f)<1)m.copy(o);return[m,a.sub(m).normalize()]};
const assist=(o,d,w)=>{if(!isTouch())return d;let best=null,ba=.12;const v=speedOf(me,w,d);for(const e of enemies(me)){const c=mid(e),l=c.distanceTo(o)/v*.9;c.x+=(e.vx||0)*l;c.y+=(e.vy||0)*l;c.z+=(e.vz||0)*l;const q=c.clone().sub(o).normalize(),a=q.angleTo(d);if(a<ba&&Sky.sees(o,mid(e))){ba=a;best=q}}return best?d.clone().lerp(best,.75).normalize():d};
const fxm=p=>{const m=p.fxm=p.fxm||new THREE.Matrix4();return m.makeRotationY(p.yaw).setPosition(p.x,p.y,p.z)};
const blink=p=>{const k=p===me&&!p.bot?wish():{w:p.way||[0,0,0]},l=Math.hypot(...k.w),f=dirOf(p),d=l>.1?k.w.map(v=>v/l):[f.x,f.y,f.z],from={x:p.x,y:p.y,z:p.z},v=[p.vx,p.vy,p.vz];PT?.leave(p.x,p.y,p.z,rankOf(p));[p.vx,p.vy,p.vz]=d.map(q=>q*AIR.BLINK*10);Sky.move(p,.1);[p.vx,p.vy,p.vz]=v;PT?PT.arrive(p.x,p.y,p.z,rankOf(p),p===me,from):puff(p.x,p.y+1,p.z,'#c79bff',1.6);if(near(p))snd.blink()};
const cast=(p,k,o,d)=>{if(mode!='fly'||p.hp<=0||p.cd[k]>0||p.guard>0&&(k=='fire'||k=='q'))return false;p.cd[k]=rateOf(p,k);const v=k=='fire'||k=='q'?speedOf(p,CLASSES[p.cls][k],d):0;if(net()){const m=castMsg(p,k,o,d,v);room?.host?tell(m):toHost(m)}doCast(p,k,o,d,v);return true};
const castMsg=(p,k,o,d,v)=>({t:'c',ph:G.ph,i:p.i,k,o:o&&[r2(o.x),r2(o.y),r2(o.z)],d:d&&[d.x,d.y,d.z].map(q=>Math.round(q*1e4)/1e4),v:r2(v)});
const doCast=(p,k,o,d,v)=>{const own=p===me;
 if(k=='guard'){p.guard=COMMON.guard.time;if(near(p))snd.guard();PT?.shield(p,rankOf(p),own,COMMON.guard.time,fxm(p));return true}
 if(k=='e'){if(own||p.bot){blink(p);if(own)did('e')}else{PT?.leave(p.x,p.y,p.z,rankOf(p));p.bk={x:p.x,y:p.y,z:p.z,t:.8};p.room+=AIR.BLINK+3;if(near(p))snd.blink()}return true}
 const w=CLASSES[p.cls][k];shoot(p,w,o,d,k=='q',v);PT?.cast(tip(p),d,p.cls,rankOf(p),k=='q',own);if(k=='q'?near(p):sndOk(p))k=='q'?snd.q():snd.fire(p.cls);if(own)hand.wand.kick=k=='q'?1.6:1;return true};
const myCast=k=>{if(mode!='fly'||!me||me.hp<=0)return;if(k=='dash')return boost();if(!magic())return;if(k=='book')return openBook();if(me.cd[k]>0)return;if(k!='fire'&&k!='q')return cast(me,k);
 const[o,d]=muzzle();cast(me,k,o,assist(o,d,CLASSES[me.cls][k]))};
const cool=(p,dt)=>{for(const k in p.cd)p.cd[k]=Math.max(0,p.cd[k]-dt*(p.haste>0&&(k=='q'||k=='e')?2:1));for(const k of['guard','slow','pow','safe','fast','haste'])p[k]=Math.max(0,(p[k]||0)-dt);p.flash=(p.flash||0)-dt};
const clearTargets=()=>{for(const t of targets)scene.remove(t.g);targets=[]};
const layTargets=()=>{clearTargets();targets=TARGETS.map(([x,y,z,a,b,gun],i)=>{const g=new THREE.Group();
 for(const[r,c,o]of[[1.05,gun?'#7a48c8':'#ffffff',0],[.74,gun?'#ffffff':'#e0596b',.05],[.4,'#ffcf4a',.1]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.2,24),W.mat(c));m.rotation.x=Math.PI/2;m.position.z=o;g.add(m)}
 const wings=[1,-1].map(s=>{const w=new THREE.Group();w.position.set(s,.25,-.1);W.cube(w,'#ffffff',.8,.14,.42,s*.42,0,0);W.cube(w,'#e6daf2',.5,.12,.34,s*.95,.02,0);g.add(w);return w});let gem=null;if(gun){gem=W.gem(S.cls=='fire'?'ice':'fire',.26);gem.position.set(0,1.45,0);g.add(gem)}scene.add(g);
 return{dummy:true,side:1,cls:S.cls=='fire'?'ice':'fire',ok:0,g,wings,gem,gun,bx:x,by:y,bz:z,a,b,ph:i*1.3,x,y,z,vx:0,vy:0,vz:0,hp:40,arm:0,guard:0,slow:0,flash:0,cd:2+i*.3}})};
const stepTargets=dt=>{for(const t of targets){if(t.hp<=0){t.g.visible=false;t.back-=dt;if(t.back<=0){t.hp=40;t.slow=0;t.cd=2;t.g.visible=true;t.born=0}continue}
 t.slow=Math.max(0,t.slow-dt);t.flash-=dt;t.born=(t.born??1)+dt*3;t.ph+=dt*(t.slow>0?.35:1);const x=t.x,y=t.y,z=t.z;t.x=t.bx+Math.sin(t.ph*.9)*t.a*.5;t.z=t.bz+Math.cos(t.ph*.7)*t.a*.5;t.y=t.by+Math.sin(t.ph*1.1)*t.b*.5;t.vx=(t.x-x)/dt;t.vy=(t.y-y)/dt;t.vz=(t.z-z)/dt;
 t.g.position.set(t.x,t.y,t.z);t.g.lookAt(cam.position);t.g.scale.setScalar(Math.min(1,t.born)*(t.flash>0?1.15:1));t.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(.25+Math.sin(clock*9+t.ph)*.45));
 if(!t.gun)continue;t.cd-=dt*(t.slow>0?.5:1);t.gem.scale.setScalar(t.cd<.7?1+(.7-t.cd)*1.6:1);if(t.cd>0)continue;t.cd=.4;const c=mid(me),o=v3(t.x,t.y+1.45,t.z),l=c.distanceTo(o);if(l>SHOT.far||me.safe>0||!Sky.sees(o,c))continue;t.cd=SHOT.every;
 const k=l/SHOT.speed*.6;c.x+=me.vx*k;c.y+=me.vy*k;c.z+=me.vz*k;const d=c.sub(o).normalize();shoot(t,SHOT,o,d,false,SHOT.speed);PT?.cast(o,d,t.cls,0,false,false);if(l<25)snd.fire(t.cls)}};
const wish=()=>{let x=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+touch.x,z=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+touch.z;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 const u=clamp((key.Space?1:0)-(key.KeyC?1:0)+touch.up,-1,1),s=Math.sin(me.yaw),c=Math.cos(me.yaw),p=Math.cos(me.pitch),q=Math.sin(me.pitch),v=FLY.SPEED*(me.slow>0?.55:1)*(me.fast>0?1.35:1)*(me.guard>0?.7:1);
 const w=[(s*p*z+c*x)*v,-q*z*v+u*FLY.UP,(c*p*z-s*x)*v],n=Math.hypot(...w);if(n>v)for(let i=0;i<3;i++)w[i]*=v/n;return{w,x,z,u,n}};
const boost=()=>{if(mode!='fly'||me.hp<=0||me.cd.dash>0)return;const{w,n}=wish(),p=Math.cos(me.pitch),l=Math.hypot(...w);me.d=n>1?w.map(v=>v/l):[-Math.sin(me.yaw)*p,Math.sin(me.pitch),-Math.cos(me.yaw)*p];me.cd.dash=FLY.RATE;me.bt=FLY.TIME;snd.boost();buzz(25);did('dash')};
const glide=(p,t,g,dt)=>{if(p.bt>0){p.bt-=dt;t=p.d.map(v=>v*FLY.BOOST);g=9}const f=1-Math.exp(-g*dt);p.vx+=(t[0]-p.vx)*f;p.vy+=(t[1]-p.vy)*f;p.vz+=(t[2]-p.vz)*f;const e=Sky.bound(p,dt);return[e,Sky.move(p,dt)]};
const stepMe=dt=>{const k=wish(),oy=me.y,[e,hit]=glide(me,k.w,k.n>.5?FLY.GRIP:FLY.STOP,dt);
 if(hit>4&&clock-me.hit>.4){me.hit=clock;me.bt=0;snd.bump();buzz(20);if(S.shake)shk=Math.min(.35,hit*.02)}
 if(e>.75&&clock-G.edge>6&&G.t>1){G.edge=clock;say('경기장 끝이에요',1100)}
 const v=Math.hypot(me.vx,me.vy,me.vz);G.go=(G.go||0)+(k.z<-.5&&v>6?dt:0);if(G.go>1)did('go');if(k.u>0)G.up=(G.up||0)+Math.max(0,me.y-oy);if(G.up>3)did('up');if(me.y<oy&&(k.u<0||k.z<0&&me.pitch<-.2))G.dn=(G.dn||0)+oy-me.y;if(G.dn>3)did('down');
 G.t+=dt;for(let i=stars.length-1;i>=0;i--){const s=stars[i];if(Math.hypot(s.x-me.x,s.y-me.y-Sky.UP,s.z-me.z)>FLY.STAR)continue;scene.remove(s.g);stars.splice(i,1);G.got++;PT?.up(v3(s.x,s.y,s.z),2,S.cls);snd.star(G.got);buzz(15);taskShow();say(G.got+' / '+STARS.length,700);if(!stars.length)return starEnd()}
 if(magic()&&(firing||touch.fire)&&!(me.cd.fire>0))myCast('fire');blow(v)};
const step=dt=>{for(const m of men){cool(m,dt);if(m.dead>0&&auth()){m.dead-=dt;if(m.dead<=0)revive(m)}}
 for(const m of men)if(m.hp>0){if(m.bot)stepBot(m,dt);else if(m===me)stepMe(dt);else stepPeer(m,dt);if(mode!='fly')return}
 if(magic()){stepTargets(dt);stepShots(dt);if(mode=='fly')stepZones(dt)}
 if(match()&&mode=='fly'){G.left-=dt;if(auth()&&G.left<=0)timeUp()}};
const stepBot=(b,dt)=>{const A=b.bot,D=DIFF[G.diff],E=eye(b),C=mid(b),es=men.filter(m=>m.side!=b.side&&m.hp>0);if(!es.length){glide(b,[0,0,0],FLY.STOP,dt);return}
 A.lt-=dt;if(A.lt<=0||!A.t||A.t.hp<=0){A.lt=rnd(.4,.8);let bs=1e9;for(const m of es){const s=mid(m).distanceTo(C)+(Sky.sees(E,mid(m))?0:20)-(m===A.t?4:0);if(s<bs){bs=s;A.t=m}}}
 const T=A.t,c=mid(T),dist=c.distanceTo(E),see=Sky.sees(E,c);A.seen=see?A.seen+dt:0;
 A.tt-=dt;const v=Math.hypot(b.vx,b.vy,b.vz);if(A.goal&&v<2&&A.tt<1&&!(b.slow>0))A.tt=0;
 if(A.tt<=0||!A.goal||A.goal.distanceTo(C)<2.5){let best=null,bs=-1e9;for(let i=0;i<12;i++){const a=rnd(0,6.283),u=rnd(-.5,.6),r=rnd(.6,1.4)*BOT.DIST,p=v3(c.x+Math.cos(a)*r,c.y+u*r,c.z+Math.sin(a)*r),q=Math.hypot(p.x,p.z),m=Sky.R-5;if(q>m){p.x*=m/q;p.z*=m/q}p.y=clamp(p.y,Sky.LOW+3,Sky.HIGH-3);if(Sky.inside(p.x,p.y-Sky.UP,p.z)>0)continue;
   let s=rnd(0,5)-Math.abs(p.distanceTo(c)-BOT.DIST)*.6-Math.max(0,p.distanceTo(C)-20)*.3-Math.max(0,8-p.distanceTo(C));if(!Sky.sees(C,p))s-=14;if(Sky.sees(p,c))s+=b.hp<30?-4:6;if(zones.some(z=>z.p.side!=b.side&&p.distanceTo(z.g.position)<z.r+1.5))s-=9;if(s>bs){bs=s;best=p}}
  A.goal=best||v3(0,32,b.z>0?12:-12);A.tt=rnd(1.3,2.8)}
 const w=A.goal.clone().sub(C),l=w.length()||1;w.divideScalar(l);
 const h=Sky.ray(C,w);if(h<Math.min(5,l)){w.y+=1.1;w.normalize();A.tt=Math.min(A.tt,.5)}
 for(const m of men)if(m!==b&&m.hp>0){const p=C.clone().sub(mid(m)),q=p.length();if(q<4&&q>.01)w.addScaledVector(p,(4-q)/4/q)}
 const sp=D.sp*BOT.SPEED*(see&&dist<BOT.DIST*1.8?BOT.NEAR:1)*(b.slow>0?.55:1)*(b.fast>0?1.35:1)*(b.guard>0?.7:1);b.way=[w.x,w.y,w.z];glide(b,b.way.map(x=>x*sp),FLY.GRIP*.7,dt);
 const f=CLASSES[b.cls].fire,to=c.clone().sub(E).normalize(),t=dist/speedOf(b,f,to)*D.lead,ax=c.x+T.vx*t-E.x,ay=c.y+T.vy*t-E.y,az=c.z+T.vz*t-E.z;let a=Math.atan2(-ax,-az)+(see?0:Math.sin(clock)*.4)-b.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));b.yaw+=clamp(a,-6*dt,6*dt);const up=Math.atan2(ay,Math.hypot(ax,az))-b.pitch;b.pitch+=clamp(up,-5*dt,5*dt);
 A.et-=dt;if(A.et<=0){A.et=rnd(.3,.7);const r=D.err*BOT.ERR[0]+BOT.ERR[1];A.err=[rnd(-1,1)*r,rnd(-1,1)*r*.8]}
 if(A.seen>D.react&&!(T.safe>0)&&dist<BOT.RANGE&&Math.abs(a)<.25&&Math.abs(up)<.25){const d=dirOf({yaw:b.yaw+A.err[0],pitch:b.pitch+A.err[1]}),o=E.clone().addScaledVector(d,.6);o.y-=.14;cast(b,!(b.cd.q>0)&&dist>7&&dist<28&&Math.random()<dt*.6?'q':'fire',o,d)}
 for(const s of shots)if(s.p.side!=b.side&&!s.dodge?.has(b)&&Math.hypot(s.x-C.x,s.y-C.y,s.z-C.z)<15){(s.dodge=s.dodge||new Set).add(b);if(Math.random()<D.def*(s.big?1.6:.5))cast(b,'guard');else if(Math.random()<D.def*.5&&!(b.cd.dash>0)){b.cd.dash=3;b.bt=FLY.TIME*.6;b.d=b.way.map(x=>x/(Math.hypot(...b.way)||1))}}
 if(b.hp<45&&see&&Math.random()<dt*D.def)cast(b,'e');
 A.bk-=dt;if(A.bk<=0){A.bk=rnd(22,34);if(Math.random()<D.quiz){b.pow=Math.max(b.pow,CFG.POWER*.6);b.ok++;puff(b.x,b.y+1,b.z,CLASSES[b.cls].col,2);if(G.n==1)say('라이벌이 강해졌어요!',900)}}};
let shk=0;const others=dt=>{for(const f of men){if(f===me)continue;f.g.visible=f.hp>0;if(!f.g.visible)continue;const s=(f.vx*Math.cos(f.yaw)-f.vz*Math.sin(f.yaw))/FLY.SPEED,v=Math.hypot(f.vx,f.vy,f.vz);f.roll=(f.roll||0)+(clamp(s,-1.2,1.2)*.3-(f.roll||0))*Math.min(1,dt*5);
  f.g.position.set(f.x,f.y+Math.sin(clock*1.9+f.i*2)*.08,f.z);f.g.rotation.set(0,f.yaw+Math.PI,f.roll);f.g.head.rotation.x=-f.pitch*.7;f.g.bub.visible=f.guard>0;Sky.sit(f.g,clock+f.i,clamp(v/FLY.SPEED,0,1));f.g.scale.setScalar(f.safe>0?.92+Math.sin(clock*20)*.05:f.flash>0?1.07:1);
  const d=Math.hypot(f.x-me.x,f.y-me.y,f.z-me.z),k=clamp(d/13,1,3);if(isTouch()||W.level>=3)Sky.setFar(f.g,d>(f.g.isFar?15:18));f.tag.scale.set(1.7*k,.425*k,1);f.tag.position.y=3.15+.25*k;
  if(f.bk){if(Math.hypot(f.x-f.bk.x,f.y-f.bk.y,f.z-f.bk.z)>8){PT?PT.arrive(f.x,f.y,f.z,rankOf(f),false,f.bk):puff(f.x,f.y+1,f.z,'#c79bff',1.6);f.bk=null}else if((f.bk.t-=dt)<0)f.bk=null}
  if(f.guard>0)fxm(f);if(PT&&f.pow>0&&mode=='fly')PT.hold(f,tip(f),dt,f.cls,rankOf(f),true)}};
const view=dt=>{others(dt);hand.visible=me.hp>0;const side=(me.vx*Math.cos(me.yaw)-me.vz*Math.sin(me.yaw))/FLY.SPEED,v=Math.hypot(me.vx,me.vy,me.vz),calm=!S.shake;me.roll+=((calm?0:-clamp(side,-1.3,1.3)*FLY.ROLL)-me.roll)*Math.min(1,dt*5);shk=Math.max(0,shk-dt*.9);const r=()=>(Math.random()*2-1)*shk*.3;
 cam.position.set(me.x+r(),me.y+(me.hp>0?CFG.EYE:3.2)+(calm?0:Math.sin(clock*1.7)*.05)+r(),me.z);cam.rotation.set(me.pitch,me.yaw,me.roll);
 const fv=S.fov+(calm?0:clamp((v-FLY.SPEED)/(FLY.BOOST-FLY.SPEED),0,1)*9);if(Math.abs(fv-cam.fov)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*7);cam.updateProjectionMatrix()}
 const n=cam.aspect<1;hand.scale.setScalar(n?.62:.85);hand.position.set(0,-.5+(calm?0:Math.sin(clock*2.1)*.008),-.42);hand.rotation.set(.1-clamp(me.vy,-13,13)*.004,0,-me.roll*1.4);
 const w=hand.wand;if(w){w.kick=Math.max(0,w.kick-dt*6);w.position.set(n?.27:.5,.14-(me.guard>0?.14:0),-.13+w.kick*.1);w.rotation.x=-.1+w.kick*.18;w.scale.setScalar(n?.5:.6);w.gem.scale.x=1+(me.pow>0?.5+Math.sin(clock*14)*.2:0);if(PT&&me.hp>0&&mode=='fly')PT.hold(me,tip(me),dt,me.cls,rankOf(me),me.pow>0,true)}
 dirT-=dt;const e=$('#dir');e.classList.toggle('on',dirT>0);if(dirT<.6)$('#hurt').classList.remove('on');if(dirT>0&&dirAt){const a=Math.atan2(-(dirAt[0]-me.x),-(dirAt[1]-me.z))-me.yaw;e.style.transform=`rotate(${-a}rad)`}};
const lobbyCam=()=>{const w=innerWidth,h=innerHeight,p=w<=640;cam.fov=p?56:40;cam.position.set(37,20.6,0);cam.rotation.set(-.07,Math.PI/2,0);cam.aspect=w/h;const nr=$('#nav').getBoundingClientRect(),sr=$('#side').getBoundingClientRect(),top=p?100:50,bot=p?Math.max(0,h-nr.top):20,l=p?0:nr.right,r=p?0:w-sr.left;cam.setViewOffset(w,h,(r-l)/2,(bot-top)/2,w,h);
 if(show){const k=clamp((h-top-bot)/h*1.35,.45,1);show.scale.setScalar(k);show.position.set(30,19.05+(1-k)*1.2+Math.sin(clock*1.3)*.12,0);show.rotation.set(0,Math.PI/2-.85+Math.sin(clock*.5)*.25,Math.sin(clock*.9)*.05);Sky.sit(show,clock)}cam.updateProjectionMatrix()};
let last=0,hudT=0;const loop=t=>{requestAnimationFrame(loop);const ms=t-last,dt=Math.min(.13,ms/1000||0);last=t;if(mode!='pause')clock+=dt;W.tick(clock);
 if(mode=='menu')lobbyCam();else{if(mode=='fly'){const n=Math.ceil(dt/.05)||1;for(let i=0;i<n&&mode=='fly';i++)step(dt/n)}else blow(0);if(net()&&room&&!(room.host&&mode=='count'))stepNet(dt);view(dt);if((hudT-=dt)<=0||mode!='fly'){hudT=.08;hud()}else wayFind()}
 for(const s of stars)s.m.rotation.y=clock*2+s.x;if(mode!='pause')stepPuffs(dt);if(mode!='pause')PT?.step(dt,ms,W.level);Sky.tick();W.draw();W.watch(dt,ms)};
$('#ver').textContent='v'+VERSION;lobby();askView();{const c=/^#r(\d{6})$/.exec(location.hash);if(c){netView('home');$('#ncode').value=c[1];history.replaceState(null,'',location.href.split('#')[0])}}requestAnimationFrame(loop);Count.visit();
})();
