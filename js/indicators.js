/* Pure indicator math (RSI, MACD, Stochastic RSI, ADX, Bollinger, ...) */
/* ---------- indicator math ---------- */
const NA=n=>Array(n).fill(NaN);
function sma(a,p){const o=NA(a.length);for(let i=p-1;i<a.length;i++){let s=0,g=1;for(let j=i-p+1;j<=i;j++){if(!ok(a[j])){g=0;break}s+=a[j]}if(g)o[i]=s/p}return o}
function ema(a,p){const o=NA(a.length),k=2/(p+1),s=a.findIndex(ok);if(s<0||a.length<s+p)return o;let v=0;for(let i=s;i<s+p;i++)v+=a[i];v/=p;o[s+p-1]=v;for(let i=s+p;i<a.length;i++){v=a[i]*k+v*(1-k);o[i]=v}return o}
function rsi(c,p=14){const o=NA(c.length);let g=0,l=0;for(let i=1;i<c.length;i++){const d=c[i]-c[i-1],G=Math.max(d,0),L=Math.max(-d,0);if(i<=p){g+=G;l+=L;if(i==p){g/=p;l/=p;o[i]=100-100/(1+g/(l||1e-9))}}else{g=(g*(p-1)+G)/p;l=(l*(p-1)+L)/p;o[i]=100-100/(1+g/(l||1e-9))}}return o}
function rawStoch(x,hi,lo,p){const o=NA(x.length);for(let i=p-1;i<x.length;i++){let H=-1e99,L=1e99,g=1;for(let j=i-p+1;j<=i;j++){if(!ok(hi[j])||!ok(lo[j])){g=0;break}H=Math.max(H,hi[j]);L=Math.min(L,lo[j])}if(g&&ok(x[i]))o[i]=H==L?50:(x[i]-L)/(H-L)*100}return o}
function stoch(h,l,c,p=14){const k=sma(rawStoch(c,h,l,p),3);return{k,d:sma(k,3)}}
function srsi(c){const r=rsi(c),k=sma(rawStoch(r,r,r,14),3);return{k,d:sma(k,3)}}
function macd(c){const a=ema(c,12),b=ema(c,26),line=a.map((v,i)=>v-b[i]),sig=ema(line,9);return{line,sig,hist:line.map((v,i)=>v-sig[i])}}
function atr(h,l,c,p=14){const o=NA(c.length);let s=0;for(let i=1;i<c.length;i++){const tr=Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1]));if(i<=p){s+=tr;if(i==p)o[i]=s/p}else o[i]=(o[i-1]*(p-1)+tr)/p}return o}
function adx(h,l,c,p=14){const n=c.length,A=NA(n),P=NA(n),M=NA(n);let t=0,pp=0,mm=0,ds=0;for(let i=1;i<n;i++){const up=h[i]-h[i-1],dn=l[i-1]-l[i],pd=up>dn&&up>0?up:0,md=dn>up&&dn>0?dn:0,tr=Math.max(h[i]-l[i],Math.abs(h[i]-c[i-1]),Math.abs(l[i]-c[i-1]));if(i<=p){t+=tr;pp+=pd;mm+=md}else{t+=tr-t/p;pp+=pd-pp/p;mm+=md-mm/p}if(i>=p){P[i]=100*pp/t;M[i]=100*mm/t;const dx=100*Math.abs(P[i]-M[i])/((P[i]+M[i])||1);if(i<2*p)ds+=dx;if(i==2*p-1){A[i]=ds/p}else if(i>=2*p)A[i]=(A[i-1]*(p-1)+dx)/p}}return{adx:A,pdi:P,mdi:M}}
function bb(c,p=20){const m=sma(c,p),u=NA(c.length),lo=NA(c.length),pb=NA(c.length);for(let i=p-1;i<c.length;i++){let s=0;for(let j=i-p+1;j<=i;j++)s+=(c[j]-m[i])**2;const sd=Math.sqrt(s/p);u[i]=m[i]+2*sd;lo[i]=m[i]-2*sd;pb[i]=(c[i]-lo[i])/((u[i]-lo[i])||1)}return{m,u,l:lo,pb}}
function obv(c,v){const o=[0];for(let i=1;i<c.length;i++)o.push(o[i-1]+(c[i]>c[i-1]?v[i]:c[i]<c[i-1]?-v[i]:0));return o}
function mfi(h,l,c,v,p=14){const n=c.length,o=NA(n),tp=c.map((x,i)=>(h[i]+l[i]+x)/3);for(let i=p;i<n;i++){let a=0,b=0;for(let j=i-p+1;j<=i;j++){const f=tp[j]*v[j];tp[j]>tp[j-1]?a+=f:b+=f}if(a+b>0)o[i]=100-100/(1+a/(b||1e-9))}return o}
function cci(h,l,c,p=20){const tp=c.map((x,i)=>(h[i]+l[i]+x)/3),m=sma(tp,p),o=NA(c.length);for(let i=p-1;i<c.length;i++){let d=0;for(let j=i-p+1;j<=i;j++)d+=Math.abs(tp[j]-m[i]);d/=p;o[i]=d?(tp[i]-m[i])/(.015*d):0}return o}
function wr(h,l,c,p=14){return rawStoch(c,h,l,p).map(v=>v-100)}
function calc(C){const h=C.map(x=>x.h),l=C.map(x=>x.l),c=C.map(x=>x.c),v=C.map(x=>x.v),o=obv(c,v),hasV=v.some(x=>x>0);
 return{C,h,l,c,ema20:ema(c,20),ema50:ema(c,50),ema200:ema(c,200),macd:macd(c),adx:adx(h,l,c),rsi:rsi(c),srsi:srsi(c),st:stoch(h,l,c),cci:cci(h,l,c),wr:wr(h,l,c),bb:bb(c),atr:atr(h,l,c),obv:hasV?o:NA(c.length),obvS:hasV?sma(o,20):NA(c.length),mfi:hasV?mfi(h,l,c,v):NA(c.length)}}
