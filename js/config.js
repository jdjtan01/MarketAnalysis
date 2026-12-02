/* Shared constants, settings and small helpers */
const $=s=>document.querySelector(s),ok=Number.isFinite;
const TFS={'5m':{w:.5,b:'5m',t:'5min'},'15m':{w:.75,b:'15m',t:'15min'},'1h':{w:1,b:'1h',t:'1h'},'4h':{w:1.5,b:'4h',t:'4h'},'1D':{w:2,b:'1d',t:'1day'},'1W':{w:2.5,b:'1w',t:'1week'}};
const CATW0={trend:.4,momentum:.3,volatility:.1,volume:.2};
const CATW={...CATW0,...(()=>{try{return JSON.parse(localStorage.getItem('catw'))||{}}catch(e){return{}}})()};
const PER={'5m':300,'15m':900,'1h':3600,'4h':14400,'1D':86400,'1W':604800};
const fmt=x=>!Number.isFinite(x)?'–':Math.abs(x)>=1000?x.toLocaleString('en-US',{maximumFractionDigits:2}):Math.abs(x)>=1?x.toFixed(4).replace(/\.?0+$/,''):Math.abs(x)>=.01?x.toFixed(5).replace(/\.?0+$/,''):x.toPrecision(4);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SYM_OK=/^[A-Za-z0-9.\/:_-]{1,24}$/;
const TFW0=Object.fromEntries(Object.entries(TFS).map(([k,v])=>[k,v.w]));
try{const w=JSON.parse(localStorage.getItem('tfw'));if(w)for(const t in w)if(TFS[t]&&Number.isFinite(+w[t]))TFS[t].w=+w[t]}catch(e){}
const CUT0={p:.15,s:.4},CUT={...CUT0,...(()=>{try{return JSON.parse(localStorage.getItem('cut'))||{}}catch(e){return{}}})()};
const arrow=(v,t=CUT.p)=>v>t?'▲ ':v<-t?'▼ ':'● ';
const setMsg=t=>{$('#msg').textContent=t};
const PRE={bin:['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','DOGEUSDT'],td:['AAPL','MSFT','NVDA','TSLA','EUR/USD','USD/JPY','XAU/USD']};
let R=null,sel=null,chart=null;

/* ---------- storage (safe) ---------- */
const st={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
