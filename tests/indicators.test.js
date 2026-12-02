const test=require('node:test'),assert=require('node:assert'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({console,Math,Date,JSON,Number,Object,Array,Set,Map,String});
for(const f of ['config','indicators','scoring'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx,{filename:f});
const L=vm.runInContext('({rsi,ema,sma,macd,atr,adx,bb,stoch,srsi,cci,wr,mfi,obv,calc,scoreAt,lbl})',ctx);
const near=(a,b,e=.01)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`);
// Well-known RSI(14) worked example (StockCharts "RSI" calculation sheet)
const sc=[44.3389,44.0902,44.1497,43.6124,44.3278,44.8264,45.0955,45.4245,45.8433,46.0826,45.8931,46.0328,45.6140,46.2820,46.2820,46.0028,46.0328,46.4116,46.2222,45.6439,46.2122,46.2521,45.7137,46.4515,45.7835,45.3548,44.0288,44.1783,44.2181,44.5672,43.4205,42.6628,43.1314];
test('RSI matches the published worked example',()=>{const r=L.rsi(sc);near(r[14],70.53);near(r[15],66.32);near(r[16],66.55);near(r[17],69.41);near(r[18],66.36);near(r[19],57.97)});
function walk(n,seed=3){let s=seed,p=100;const r=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296,o={h:[],l:[],c:[],v:[]};for(let i=0;i<n;i++){const a=p,b=p*(1+(r()-.5)*.04);o.h.push(Math.max(a,b)*(1+r()*.01));o.l.push(Math.min(a,b)*(1-r()*.01));o.c.push(b);o.v.push(1000+r()*500);p=b}return o}
const D=walk(600),fin=a=>Array.from(a).filter(Number.isFinite);
test('EMA of a constant series is that constant',()=>assert.ok(fin(L.ema(Array(60).fill(5),20)).every(x=>Math.abs(x-5)<1e-12)));
test('SMA basic',()=>assert.deepStrictEqual(Array.from(L.sma([1,2,3,4,5],3)).slice(2),[2,3,4]));
test('RSI, Stochastic, StochRSI, MFI stay within 0..100',()=>{for(const a of [L.rsi(D.c),L.stoch(D.h,D.l,D.c).k,L.srsi(D.c).k,L.mfi(D.h,D.l,D.c,D.v)])fin(a).forEach(x=>assert.ok(x>=-1e-9&&x<=100+1e-9))});
test('Williams %R stays within -100..0',()=>fin(L.wr(D.h,D.l,D.c)).forEach(x=>assert.ok(x>=-100-1e-9&&x<=1e-9)));
test('MACD histogram equals line minus signal',()=>{const m=L.macd(D.c);m.hist.forEach((h,i)=>{if(Number.isFinite(h))near(h,m.line[i]-m.sig[i],1e-9)})});
test('ADX is within 0..100 and ATR is positive',()=>{fin(L.adx(D.h,D.l,D.c).adx).forEach(x=>assert.ok(x>=0&&x<=100));fin(L.atr(D.h,D.l,D.c)).forEach(x=>assert.ok(x>0))});
test('Bollinger bands bracket the average',()=>{const b=L.bb(D.c);b.m.forEach((m,i)=>{if(Number.isFinite(m))assert.ok(b.u[i]>=m&&b.l[i]<=m)})});
test('OBV adds volume on up closes and subtracts on down closes',()=>assert.deepStrictEqual(Array.from(L.obv([1,2,1],[10,20,30])),[0,20,-10]));
function build(dir){const C=[];let p=100;for(let i=0;i<400;i++){p*=1+dir*.004+(((i*7)%5)-2)*.0006;C.push({t:i*3600,o:p,h:p*1.003,l:p*.997,c:p,v:1000})}return C}
test('scores stay within -1..+1 and follow the trend direction',()=>{const up=L.calc(build(1)),dn=L.calc(build(-1)),a=L.scoreAt(up,399).total,b=L.scoreAt(dn,399).total;assert.ok(a>0.1,'uptrend '+a);assert.ok(b<-0.1,'downtrend '+b);for(const i of [250,300,399]){assert.ok(Math.abs(L.scoreAt(up,i).total)<=1);assert.ok(Math.abs(L.scoreAt(dn,i).total)<=1)}});
test('labels match thresholds',()=>{assert.strictEqual(L.lbl(.5),'Strong bullish');assert.strictEqual(L.lbl(.2),'Bullish');assert.strictEqual(L.lbl(0),'Neutral');assert.strictEqual(L.lbl(-.2),'Bearish');assert.strictEqual(L.lbl(-.5),'Strong bearish')});
test('in a strong trend, overbought readings are damped instead of cancelling the trend',()=>{const S=L.scoreAt(L.calc(build(1)),399);const rsi=S.rows.find(r=>r.name==='RSI 14');assert.strictEqual(rsi.s,-0.5);assert.ok(S.total>0.1)});
const H=vm.runInContext('({esc,SYM_OK})',ctx);
test('esc neutralises HTML',()=>assert.strictEqual(H.esc('<img onerror="x">&'),'&lt;img onerror=&quot;x&quot;&gt;&amp;'));
test('symbol validation accepts real tickers and rejects markup',()=>{for(const g of ['BTCUSDT','EUR/USD','BRK.B','AAPL','XAU/USD'])assert.ok(H.SYM_OK.test(g),g);for(const b of ['<x>','a b','','x'.repeat(30),'a;b','a\"b'])assert.ok(!H.SYM_OK.test(b),b)});
