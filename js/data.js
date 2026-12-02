/* Data providers: Binance, Kraken fallback, Twelve Data, caching, retries */
/* ---------- data ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function getJ(u,tries=2){let e;for(let i=0;i<=tries;i++){try{const r=await fetch(u);if(r.status==429||r.status>=500)throw new Error('HTTP '+r.status);if(!r.ok){const x=new Error('HTTP '+r.status);x.fatal=1;throw x}return await r.json()}catch(x){e=x;if(x.fatal||i==tries)break;await sleep(1200*(i+1))}}throw e}
const tdHits=[];
async function tdGate(){for(;;){const now=Date.now();while(tdHits.length&&now-tdHits[0]>60000)tdHits.shift();if(tdHits.length<8)break;setMsg(`Waiting for Twelve Data rate limit (${Math.ceil((60000-(now-tdHits[0]))/1000)}s)…`);await sleep(1000)}tdHits.push(Date.now())}
const KI={'5m':5,'15m':15,'1h':60,'4h':240,'1D':1440,'1W':10080};
async function kraken(sym,tf){const Q=sym.match(/(USDT|USDC|BTC|ETH|EUR)$/),q=Q?Q[1]:'USDT',b=sym.slice(0,sym.length-(Q?q.length:0)),K=x=>({BTC:'XBT',DOGE:'XDG'}[x]||x),pairs=[...new Set([K(b)+K(q),K(b)+'USD'])];let last;
 for(const p of pairs){try{const d=await getJ(`https://api.kraken.com/0/public/OHLC?pair=${p}&interval=${KI[tf]}`);if(d.error&&d.error.length)throw new Error(d.error[0]);const k=Object.keys(d.result).find(x=>x!='last');return d.result[k].map(r=>({t:+r[0],o:+r[1],h:+r[2],l:+r[3],c:+r[4],v:+r[6]}))}catch(e){last=e}}throw last}
const CACHE=new Map();
async function fetchC(mkt,sym,tf,key){const ck=[mkt,sym,tf].join('|'),h=CACHE.get(ck);if(h&&Date.now()-h.t<45000)return h.r;let r;
 if(mkt=='bin'){try{const d=await getJ(`https://data-api.binance.vision/api/v3/klines?symbol=${encodeURIComponent(sym.toUpperCase())}&interval=${TFS[tf].b}&limit=1000`);r={src:'Binance',C:d.map(k=>({t:k[0]/1000,o:+k[1],h:+k[2],l:+k[3],c:+k[4],v:+k[5]}))}}
  catch(e){try{r={src:'Kraken (Binance unavailable)',C:await kraken(sym.toUpperCase(),tf)}}catch(e2){throw new Error(`${e.message}; Kraken fallback: ${e2.message}`)}}}
 else{await tdGate();const d=await getJ(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(sym)}&interval=${TFS[tf].t}&outputsize=500&apikey=${encodeURIComponent(key)}`);
  if(d.status=='error'||!d.values)throw new Error(d.message||'No data');
  r={src:'Twelve Data',C:d.values.slice().reverse().map(k=>({t:Date.parse(k.datetime.replace(' ','T')+'Z')/1000,o:+k.open,h:+k.high,l:+k.low,c:+k.close,v:+(k.volume||0)}))}}
 CACHE.set(ck,{t:Date.now(),r});return r}
