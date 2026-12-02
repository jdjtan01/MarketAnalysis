/* Turns indicator readings into -1..+1 votes and a composite score */
/* ---------- scoring ---------- */
const cl=x=>Math.max(-1,Math.min(1,x));
function scoreAt(I,i){const rows=[],add=(cat,name,val,s,fmt=2)=>{if(ok(val)&&ok(s))rows.push({cat,name,val:val.toFixed(fmt),s:cl(cat!='trend'&&!name.startsWith('OBV')&&trd&&Math.sign(s)==-trd?s*.5:s)})};
 const c=I.c[i],trd=ok(I.adx.adx[i])&&I.adx.adx[i]>=25?(I.adx.pdi[i]>I.adx.mdi[i]?1:-1):0; // strong trend: oscillator extremes against it count half
 [['EMA 20',I.ema20],['EMA 50',I.ema50],['EMA 200',I.ema200]].forEach(([n,a])=>ok(a[i])&&add('trend',n+' (price vs)',a[i],c>a[i]?.8:-.8));
 if(ok(I.macd.hist[i])&&ok(I.atr[i]))add('trend','MACD hist',I.macd.hist[i],3*I.macd.hist[i]/I.atr[i]+(I.macd.hist[i]>I.macd.hist[i-1]?.2:-.2),4);
 if(ok(I.adx.adx[i]))add('trend','ADX / DI',I.adx.adx[i],(I.adx.pdi[i]>I.adx.mdi[i]?1:-1)*Math.min(I.adx.adx[i]/40,1),1);
 const r=I.rsi[i];add('momentum','RSI 14',r,r<30?1:r>70?-1:(r-50)/50*.6,1);
 [['StochRSI',I.srsi],['Stochastic',I.st]].forEach(([n,s])=>{const k=s.k[i],d=s.d[i];add('momentum',n+' %K',k,k<20?.9:k>80?-.9:(k>d?.3:-.3),1)});
 add('momentum','CCI 20',I.cci[i],I.cci[i]<-100?.8:I.cci[i]>100?-.8:I.cci[i]/250,1);
 add('momentum','Williams %R',I.wr[i],I.wr[i]<-80?.8:I.wr[i]>-20?-.8:0,1);
 const pb=I.bb.pb[i];add('volatility','Bollinger %B',pb,pb<0?.9:pb>1?-.9:(.5-pb)*.5);
 add('volume','OBV vs SMA20',I.obv[i],I.obv[i]>I.obvS[i]?.5:-.5,0);
 const m=I.mfi[i];add('volume','MFI 14',m,m<20?.8:m>80?-.8:0,1);
 const cats={};let tw=0,ts=0;
 for(const k in CATW){const a=rows.filter(x=>x.cat==k);if(a.length){cats[k]=a.reduce((s,x)=>s+x.s,0)/a.length;ts+=cats[k]*CATW[k];tw+=CATW[k]}}
 return{rows,cats,total:tw?ts/tw:0}}
const lbl=s=>s>CUT.s?'Strong bullish':s>CUT.p?'Bullish':s<-CUT.s?'Strong bearish':s<-CUT.p?'Bearish':'Neutral';
const cls=s=>s>CUT.p?'up':s<-CUT.p?'dn':'nt';
const sig=s=>s>.25?'Bullish':s<-.25?'Bearish':'Neutral';
const sg=x=>(x>0?'+':'')+x.toFixed(2);
