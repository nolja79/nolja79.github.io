/* 수호천사의 수학라이벌. Copyright © 2026 BYTAION by GiL. All rights reserved. */
const KTX2=(()=>{
const INT=[[2,8],[5,17],[9,29],[13,42],[18,60],[24,80],[33,106],[47,183]],W4=[0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64],ORD=[17,18,19,20,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15,16];
const near=t=>{let b=0;for(let i=1;i<16;i++)if(Math.abs(W4[i]-t*64)<Math.abs(W4[b]-t*64))b=i;return b},MID=INT.map(([a,b])=>near((1-a/b)/2)),cl=v=>v<0?0:v>255?255:v;
const reader=(u,p,n)=>{const e=p+n;let b=0,c=0;
 const bits=k=>{while(c<k){b|=(p<e?u[p++]:0)<<c;c+=8}const v=b&((1<<k)-1);b>>>=k;c-=k;return v};
 const sym=t=>{while(c<16){b|=(p<e?u[p++]:0)<<c;c+=8}const k=t.l[b&t.m],s=k>>>16;b>>>=s;c-=s;return k&65535};
 const vlc=k=>{let v=0,o=0,s;do{s=bits(k+1);v|=(s&((1<<k)-1))<<o;o+=k}while(s>>k);return v};
 const make=z=>{let mx=0,code=0;for(const s of z)if(s>mx)mx=s;const l=new Uint32Array(1<<mx),cnt=Array(18).fill(0),nx=[];for(const s of z)if(s)cnt[s]++;for(let i=1;i<=mx;i++){nx[i]=code;code=(code+cnt[i])<<1}
  z.forEach((s,i)=>{if(!s)return;let q=nx[s]++,r=0;for(let j=0;j<s;j++){r=r<<1|q&1;q>>=1}for(;r<l.length;r+=1<<s)l[r]=s<<16|i});return{l,m:l.length-1}};
 const table=()=>{const n=bits(14);if(!n)return null;const z=Array(21).fill(0),k=bits(5);for(let i=0;i<k;i++)z[ORD[i]]=bits(3);const t=make(z),o=[];
  while(o.length<n){const c=sym(t);if(c<17)o.push(c);else{let r=c==17?bits(3)+3:c==18?bits(7)+11:c==19?bits(2)+3:bits(7)+7;const v=c<19?0:o[o.length-1];while(r--)o.push(v)}}return make(o)};
 return{bits,sym,vlc,table}};
const open=u=>{const d=new DataView(u.buffer,u.byteOffset,u.byteLength),i4=o=>d.getUint32(o,true),w=i4(20),h=i4(24),n=Math.max(1,i4(32)),lv=i4(40);
 if(i4(0)!=0x58544bab||i4(44)!=1)throw Error('지원하지 않는 KTX2');const g=i4(64),nE=d.getUint16(g,true),nS=d.getUint16(g+2,true),lE=i4(g+4),lS=i4(g+8),lT=i4(g+12);let p=g+20+20*n*lv;
 const E=new Uint8Array(nE*4),L=new Uint8Array(nS*4);let r=reader(u,p,lE);{const t=[r.table(),r.table(),r.table()],q=r.table(),gray=r.bits(1),c=[16,16,16];let v=0;for(let i=0;i<nE;i++){E[i*4+3]=v=(v+r.sym(q))&7;for(let k=0;k<(gray?1:3);k++)c[k]=(c[k]+r.sym(t[c[k]<10?0:c[k]<22?1:2]))&31;for(let k=0;k<3;k++)E[i*4+k]=c[gray?0:k]}}
 p+=lE;r=reader(u,p,lS);{if(r.bits(2))throw Error('지원하지 않는 KTX2');const raw=r.bits(1),q=raw?null:r.table();for(let i=0;i<nS;i++)for(let j=0;j<4;j++)L[i*4+j]=raw||!i?r.bits(8):r.sym(q)^L[i*4-4+j]}
 p+=lS;r=reader(u,p,lT);const M={pred:r.table(),delta:r.table(),sel:r.table(),rle:r.table(),hist:r.bits(13)};
 return{w,h,n,lv,E,L,nE,nS,M,at:(l,k)=>{const o=g+20+20*(l*n+k);return[i4(80+24*l)+i4(o+4),i4(o+8)]}}};
const slice=(u,f,l,k,bx,by,put)=>{const{M,nE,nS}=f,r=reader(u,...f.at(l,k)),H=new Int32Array(M.hist),half=M.hist>>1,up=new Uint16Array(bx),pb=new Uint8Array(bx);let rov=half,run=0,bit=0,ps=0,rep=0,pe=0;
 for(let y=0;y<by;y++){let ul=0;for(let x=0;x<bx;x++){
  if(!(x&1)){if(y&1)bit=pb[x];else{if(rep){rep--;bit=ps}else{bit=r.sym(M.pred);if(bit==256){rep=r.vlc(4)+2;bit=ps}else ps=bit}pb[x]=bit>>4}}
  const q=bit&3;bit>>=2;let e=q==0?pe:q==1?up[x]:q==2?ul:r.sym(M.delta)+pe;if(e>=nE)e-=nE;ul=up[x];up[x]=pe=e;
  let s;if(run){run--;s=nS}else{s=r.sym(M.sel);if(s==nS+M.hist){const z=r.sym(M.rle);run=(z==63?r.vlc(7):z)+2;s=nS}}
  if(s>=nS){const i=s-nS;s=H[i];if(i){H[i]=H[i>>1];H[i>>1]=s}}else{H[rov++]=s;if(rov==M.hist)rov=half}
  put(y*bx+x,e,s)}}};
const PUT={
 etc:f=>{const A=new Uint32Array(f.nE),B=new Uint32Array(f.nS),{E,L}=f;for(let i=0;i<f.nE;i++){const j=i*4,t=E[j+3];A[i]=(E[j]<<3|E[j+1]<<11|E[j+2]<<19|(t<<5|t<<2|2)<<24)>>>0}
  for(let i=0;i<f.nS;i++){let m=0,n=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=[3,2,0,1][L[i*4+y]>>x*2&3],b=x*4+y;m|=(v>>1)<<b;n|=(v&1)<<b}B[i]=(m>>8|(m&255)<<8|(n>>8)<<16|(n&255)<<24)>>>0}return o=>{const d=new Uint32Array(o.buffer,o.byteOffset);return(i,e,s)=>{d[i*2]=A[e];d[i*2+1]=B[s]}}},
 bc7:f=>{const{E,L}=f,C=new Uint8Array(f.nE*6);for(let i=0;i<f.nE;i++)for(let k=0;k<3;k++){const c=E[i*4+k],v=c<<3|c>>2,b=INT[E[i*4+3]][1];C[i*6+k]=cl(v-b)>>1;C[i*6+3+k]=cl(v+b)>>1}
  const I=new Uint32Array(f.nS*4),fl=new Uint8Array(f.nS);for(let i=0;i<f.nS;i++){const v=fl[i]=(L[i*4]&3)>1?1:0;for(let m=0;m<2;m++){const T=[0,5+m,10-m,15],w=[0,0];for(let j=0;j<16;j++){let t=T[L[i*4+(j>>2)]>>(j&3)*2&3];if(v)t=15-t;w[j>>3]|=t<<(j&7)*4}
    I[i*4+m*2]=((w[0]&~15)|(w[0]&7)<<1|1)>>>0;I[i*4+m*2+1]=w[1]>>>0}}
  return o=>{const d=new Uint32Array(o.buffer,o.byteOffset);return(i,e,s)=>{const v=fl[s]*3,a=e*6+v,b=e*6+3-v,m=MID[E[e*4+3]]-5,j=i*4,q=s*4+m*2,g=C[b+1];d[j]=(64|C[a]<<7|C[b]<<14|C[a+1]<<21|g<<28)>>>0;d[j+1]=(g>>4|C[a+2]<<3|C[b+2]<<10|127<<17|127<<24|1<<31)>>>0;d[j+2]=I[q];d[j+3]=I[q+1]}}},
 rgba:f=>(d,bx,w,h)=>{const{E,L}=f;return(i,e,s)=>{const X=(i%bx)*4,Y=(i/bx|0)*4,[a,b]=INT[E[e*4+3]],T=[-b,-a,a,b];for(let y=0;y<4&&Y+y<h;y++)for(let x=0;x<4&&X+x<w;x++){const t=T[L[s*4+y]>>x*2&3],p=((Y+y)*w+X+x)*4;for(let k=0;k<3;k++){const c=E[e*4+k];d[p+k]=cl((c<<3|c>>2)+t)}d[p+3]=255}}}};
const decode=async(u,kind,rest=()=>new Promise(r=>setTimeout(r)))=>{const f=open(u),pen=PUT[kind](f),out=[];for(let l=0;l<f.lv;l++){const w=Math.max(1,f.w>>l),h=Math.max(1,f.h>>l),bx=w+3>>2,by=h+3>>2,z=kind=='rgba'?w*h*4:bx*by*(kind=='etc'?8:16),data=new Uint8Array(z*f.n);
  for(let k=0;k<f.n;k++){slice(u,f,l,k,bx,by,pen(data.subarray(k*z,(k+1)*z),bx,w,h));if(!l)await rest()}out.push({data,width:w,height:h})}return{w:f.w,h:f.h,n:f.n,mips:out}};
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
let used='';
const load=async(s,R3)=>{const x=R3.extensions,kind=(/[?&]tex=(etc|bc7|rgba)\b/.exec(location.search)||[])[1]||(x.has('EXT_texture_compression_bptc')?'bc7':x.has('WEBGL_compressed_texture_etc')?'etc':'rgba'),{w,h,n,mips}=await decode(bytes(s),kind);used=kind;let t;
 if(kind=='rgba'){t=n>1?new THREE.DataArrayTexture(mips[0].data,w,h,n):new THREE.DataTexture(mips[0].data,w,h);t.generateMipmaps=mips.length>1}
 else{const fm=kind=='etc'?THREE.RGB_ETC2_Format:THREE.RGBA_BPTC_Format;t=n>1?new THREE.CompressedArrayTexture(mips,w,h,n,fm):new THREE.CompressedTexture(mips,w,h,fm)}
 t.magFilter=THREE.LinearFilter;t.minFilter=mips.length>1?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.needsUpdate=true;return t};
return{load,decode,get used(){return used}}})();
if(typeof module!='undefined')module.exports=KTX2;
