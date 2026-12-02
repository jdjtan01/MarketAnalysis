/* UI, report rendering, charts, backtest and event wiring */
/* ---------- analysis ---------- */
const INFO={EMA:'Exponential moving average: price above it suggests an uptrend.',MACD:'Momentum from two EMAs; a positive, rising histogram is bullish.',ADX:'Trend strength, not direction (above 25 = trending); DI lines give direction.',RSI:'Relative Strength Index: below 30 oversold, above 70 overbought.',StochRSI:'Stochastic applied to RSI. Faster; below 20 oversold, above 80 overbought.',Stochastic:'Close vs recent range; below 20 oversold, above 80 overbought.',CCI:'Deviation from average price; beyond ±100 marks a stretched move.',Williams:'Inverted stochastic; below -80 oversold, above -20 overbought.',Bollinger:'Position within volatility bands; below 0 means under the lower band.',OBV:'Cumulative volume flow; above its average suggests accumulation.',MFI:'Volume-weighted RSI; below 20 oversold, above 80 overbought.'};
const info=n=>INFO[Object.keys(INFO).find(k=>n.startsWith(k))]||'';
const pt=(v,r)=>{const t=Math.PI*(1-(v+1)/2);return[100+r*Math.cos(t),100-r*Math.sin(t)]};
function gauge(v){const seg=(a,b,c)=>{const[p,q]=pt(a,80),[u,w]=pt(b,80);return`<path d="M${p} ${q}A80 80 0 0 1 ${u} ${w}" stroke="var(--${c})" stroke-width="14" fill="none"/>`},[x,y]=pt(v,62);
 return`<svg viewBox="0 0 200 112" width="220" role="img" aria-label="Bias gauge">${seg(-1,-.15,'dn')}${seg(-.15,.15,'nt')}${seg(.15,1,'up')}<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="var(--tx)" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="var(--tx)"/></svg>`}
const heatBg=v=>`background:color-mix(in srgb,var(--${v>=0?'up':'dn'}) ${Math.round(Math.min(Math.abs(v),1)*70)}%,transparent)`;
function heat(){const tl=Object.keys(R.res),names=[];tl.forEach(t=>R.res[t].S.rows.forEach(r=>names.includes(r.name)||names.push(r.name)));
 $('#heat').innerHTML='<tr><th>Indicator</th>'+tl.map(t=>`<th class="hc">${t}</th>`).join('')+'</tr>'+names.map(n=>`<tr><td title="${info(n)}">${n}</td>`+tl.map(t=>{const r=R.res[t].S.rows.find(x=>x.name==n);return r?`<td class="hc" style="${heatBg(r.s)}" title="${r.val}">${sg(r.s)}</td>`:'<td class="hc nt">–</td>'}).join('')+'</tr>').join('')+'<tr><th>Composite</th>'+tl.map(t=>`<th class="hc" style="${heatBg(R.res[t].S.total)}">${sg(R.res[t].S.total)}</th>`).join('')+'</tr>'}
const agg=res=>{let ws=0,w=0;for(const tf in res){ws+=res[tf].S.total*TFS[tf].w;w+=TFS[tf].w}const overall=w?ws/w:0;return{overall,agree:Object.values(res).filter(x=>Math.sign(x.S.total)==Math.sign(overall)&&Math.abs(x.S.total)>.05).length,n:Object.keys(res).length}};
async function analyze(mkt,sym,key,tfs,prog){const res={},errs={};let k=0;
 for(const tf of tfs){try{if(!navigator.onLine)throw new Error('you appear to be offline');
   const{C:C0,src}=await fetchC(mkt,sym,tf,key),stk=mkt=='td'&&(tf=='1D'||tf=='1W'),fm=!stk&&C0.length&&C0[C0.length-1].t+PER[tf]>Date.now()/1000;let C=C0.slice();
   if(fm&&$('#closed').checked)C.pop();
   if(C.length<60)throw new Error(`only ${C.length} candles available`);
   const I=calc(C);res[tf]={I,S:scoreAt(I,C.length-1),src,stk,forming:fm&&C.length==C0.length}}
  catch(e){errs[tf]=e.message}
  prog&&prog(++k,tfs.length,tf)}
 if(!Object.keys(res).length)throw new Error(Object.entries(errs).map(([t,m])=>`${t}: ${m}`).join(' · ')||'No data');
 return{sym,mkt,res,errs,...agg(res),time:new Date().toISOString()}}
function needKey(){const w=$('#keyw'),k=$('#key');w.classList.remove('hide');w.classList.add('need');$('#ctl').open=true;
 $('#msg').innerHTML='<span class="err">This market needs a free Twelve Data API key.</span> <a href="https://twelvedata.com/register" target="_blank" rel="noopener">Get one here</a>, paste it in the highlighted box, then press Analyze.';
 k.scrollIntoView({behavior:'smooth',block:'center'});k.focus({preventScroll:true})}
async function run(auto){
 resolveSym();
 const mkt=$('#mkt').value,sym=$('#sym').value.trim(),key=$('#key').value.trim(),tfs=[...document.querySelectorAll('#tfs input:checked')].map(x=>x.value),extra=$('#cmp').value.split(',').map(x=>x.trim()).filter(x=>x&&SYM_OK.test(x));
 if(!sym||!tfs.length||$('#go').disabled)return;
 if(!SYM_OK.test(sym)){setMsg('Symbols can only contain letters, digits and . / : _ -');return}
 if(mkt=='td'){const n=(1+extra.length)*tfs.length;if(n>8)toast(`Heads-up: ${n} requests on Twelve Data’s free limit (8 per minute) will take about ${Math.ceil(n/8)} minutes.`)}
 if(mkt=='td'&&!key){needKey();return}
 if(mkt=='td')st.set('tdkey',key);
 $('#go').disabled=true;const pb=$('#pbar').parentElement;pb.classList.remove('hide');$('#pbar').style.width='0';if(!R)$('#skel').classList.remove('hide');
 try{R=await analyze(mkt,sym,key,tfs,(k,n,tf)=>{$('#pbar').style.width=(k/n*100)+'%';$('#msg').textContent=`Fetched ${tf} (${k}/${n})…`});
  {const ks=Object.keys(R.res);if(!sel||!R.res[sel])sel=ks.includes('1D')?'1D':ks[ks.length-1]}
  $('#msg').textContent='';render();addRecent();flipCheck();try{history.replaceState(null,'','?'+shareURL().split('?')[1])}catch(e){}if(!auto&&innerWidth<600)$('#ctl').open=false;
  await compare(extra,mkt,key,tfs)}
 catch(e){$('#msg').innerHTML='<span class="err">'+esc(e.message)+'</span> (check the symbol, key, or network/region restrictions)'}
 $('#skel').classList.add('hide');pb.classList.add('hide');$('#go').disabled=false}
function tbl(rows,tfs){return'<tr><th>Symbol</th><th>Bias</th><th>Score</th><th>Agree</th>'+tfs.map(t=>`<th class="hc">${t}</th>`).join('')+'</tr>'+rows.map(r=>r.err?`<tr><td>${esc(r.sym)}</td><td colspan="${3+tfs.length}" class="${r.err=='loading…'?'muted':'err'}">${esc(r.err)}</td></tr>`:`<tr><td><b><a class="lk" data-s="${esc(r.sym)}" data-m="${esc(r.mkt)}" role="button" tabindex="0">${esc(r.sym)}</a></b></td><td><span class="pill ${cls(r.overall)}">${arrow(r.overall)}${lbl(r.overall)}</span></td><td>${sg(r.overall)}</td><td>${r.agree}/${r.n}</td>`+tfs.map(t=>r.res[t]?`<td class="hc" style="${heatBg(r.res[t].S.total)}">${sg(r.res[t].S.total)}</td>`:'<td class="hc nt">–</td>').join('')+'</tr>').join('')}
async function compare(list,mkt,key,tfs){const c=$('#cmpc');if(!list.length){c.classList.add('hide');return}
 c.classList.remove('hide');const rows=[R];
 for(const x of list){setMsg('Comparing '+x+'…');try{rows.push(await analyze(mkt,x,key,tfs))}catch(e){rows.push({sym:x,err:e.message})}}
 setMsg('');$('#cmpt').innerHTML=tbl(rows,tfs)}
async function scan(){const l=st.get('wl',[]),key=$('#key').value.trim(),tfs=[...document.querySelectorAll('#tfs input:checked')].map(x=>x.value);
 if(!l.length){$('#wvt').innerHTML='<tr><td class="muted">Save some symbols with ★ first.</td></tr>';return}
 const rows=[];$('#scanb').disabled=true;{const n=l.filter(x=>x.mkt=='td').length*tfs.length;if(n>8)toast(`Heads-up: ${n} requests on Twelve Data’s free limit (8 per minute) will take about ${Math.ceil(n/8)} minutes.`)}
 for(const x of l){rows.push({sym:x.sym,mkt:x.mkt,err:'loading…'});$('#wvt').innerHTML=tbl(rows,tfs);
  try{rows[rows.length-1]=await analyze(x.mkt,x.sym,key,tfs)}catch(e){rows[rows.length-1]={sym:x.sym,mkt:x.mkt,err:e.message}}$('#wvt').innerHTML=tbl(rows,tfs)}
 $('#scanb').disabled=false}

function bar(s){const w=Math.abs(s)*50;return`<div class="bar"><i style="left:${s>=0?50:50-w}%;width:${w}%;background:var(--${s>=0?'up':'dn'})"></i></div>`}
function render(){$('#out').classList.remove('hide');$('#empty').classList.add('hide');
 const{overall,agree,n,res,sym}=R,tfl=Object.keys(res);
 const hi=tfl.filter(t=>['1D','1W'].includes(t)),lo=tfl.filter(t=>['5m','15m','1h'].includes(t));
 const avg=a=>a.length?a.reduce((s,t)=>s+res[t].S.total,0)/a.length:null;
 let note='';const H=avg(hi),L=avg(lo);
 if(H!=null&&L!=null&&Math.sign(H)!=Math.sign(L)&&Math.abs(H)>.1&&Math.abs(L)>.1)note=` Higher timeframes lean ${lbl(H).toLowerCase()} while lower ones lean ${lbl(L).toLowerCase()}, so conditions are mixed: a possible pullback or early reversal.`;
 R.summary=`${sym}: overall bias ${lbl(overall).toLowerCase()} (score ${sg(overall)}). ${agree} of ${n} timeframes agree with this direction.${note}`;
 {const pc=$('#overall').parentElement.classList;pc.add('hero');pc.remove('up','dn','nt');pc.add(cls(overall))}
 $('#overall').innerHTML=`<div style="text-align:center">${gauge(overall)}</div><div class="big ${cls(overall)}">${arrow(overall)}${lbl(overall)} <span class="muted">${sg(overall)}</span></div><p>${R.summary}</p><p class="muted">Confluence: ${agree}/${n} timeframes. Higher timeframes carry more weight.</p>`;
 $('#tfgrid').innerHTML=tfl.map(t=>{const s=res[t].S.total;return`<div class="tf ${t==sel?'on':''}" data-t="${t}" role="button" tabindex="0" aria-pressed="${t==sel}"><b>${t}</b><div class="${cls(s)}">${arrow(s)}${lbl(s)}</div><div class="muted">${sg(s)}</div>${bar(s)}</div>`}).join('');
 document.querySelectorAll('.tf').forEach(e=>e.onclick=()=>{sel=e.dataset.t;render()});
 $('#sticky').innerHTML=`<b>${sym}</b><span class="${cls(overall)}"><b>${arrow(overall)}${lbl(overall)}</b> ${sg(overall)}</span><span class="muted">Updated ${new Date().toLocaleTimeString()}</span><nav class="nav">${NAV.map(([a,b])=>`<a data-j="${b}">${a}</a>`).join('')}</nav>`;heat();detail();requestAnimationFrame(stick)}

function detail(){const{I,S}=R.res[sel],C=I.C,i=C.length-1;
 $('#dtitle').textContent=`${R.sym} · ${sel} chart (candles, EMA 20/50, Bollinger)`;
 $('#ind').innerHTML='<tr><th>Category</th><th>Indicator</th><th>Value</th><th>Signal</th><th>Score</th></tr>'+S.rows.map(r=>`<tr data-c="${r.cat}"><td>${r.cat}</td><td title="${info(r.name)}">${r.name} ⓘ</td><td>${r.val}</td><td><span class="pill ${cls(r.s)}">${arrow(r.s,.25)}${sig(r.s)}</span></td><td>${sg(r.s)}</td></tr>`).join('')+
  '<tr><th colspan="5">Category averages</th></tr>'+Object.entries(S.cats).map(([k,v])=>`<tr><td>${k}</td><td colspan="2" class="muted">weight ${CATW[k]}</td><td class="${cls(v)}">${sig(v)}</td><td>${sg(v)}</td></tr>`).join('');
 const a=I.atr[i],c=I.c[i],sw=I.h.slice(-50),sl=I.l.slice(-50),f=fmt;
 R.lv=`<table><tr><td>Last close</td><td>${f(c)}</td></tr><tr><td>ATR 14</td><td>${f(a)} (${(a/c*100).toFixed(2)}% of price)</td></tr><tr><td>ATR-based range (±1.5 ATR)</td><td>${f(c-1.5*a)} to ${f(c+1.5*a)}</td></tr><tr><td>Swing resistance (50-bar high)</td><td>${f(Math.max(...sw))}</td></tr><tr><td>Swing support (50-bar low)</td><td>${f(Math.min(...sl))}</td></tr><tr><td>ADX (trend strength)</td><td>${I.adx.adx[i]?.toFixed(1)} ${I.adx.adx[i]>25?'(trending)':'(weak trend / ranging)'}</td></tr></table>`;
 $('#lv').innerHTML=ladder(I)+R.lv;
 R.bt=backtest(I);$('#bt').innerHTML=R.bt.html;
 extras(I,S);drawChart(I)}

function fwdStats(I){const n=I.c.length,H=10,s0=Math.min(200,n-60),B={bull:[],neu:[],bear:[],all:[]};
 for(let i=s0;i<n-H;i++){const v=scoreAt(I,i).total,r=I.c[i+H]/I.c[i]-1;B.all.push(r);(v>=CUT.p?B.bull:v<=-CUT.p?B.bear:B.neu).push(r)}
 const stt=a=>a.length?[a.length,a.reduce((x,y)=>x+y,0)/a.length,a.filter(x=>x>0).length/a.length]:[0,NaN,NaN],pc=v=>ok(v)?(v>=0?'+':'')+(v*100).toFixed(2)+'%':'–';
 const row=(t,a)=>{const[c,m,p]=stt(a);return`<tr><td>${t}</td><td>${c}</td><td class="${m>0?'up':m<0?'dn':''}">${pc(m)}</td><td>${ok(p)?(p*100).toFixed(0)+'%':'–'}</td></tr>`};
 const sm=(t,a)=>{const[c,m,p]=stt(a);return`${t} n=${c} avg ${pc(m)} up ${ok(p)?(p*100).toFixed(0)+'%':'–'}`};
 return{html:`<h3 style="font-size:14px;margin:14px 0 6px">What happened next? <span class="muted">(price move over the next ${H} bars after each reading)</span></h3><div class="scroll"><table><tr><th>Score was</th><th>Readings</th><th>Avg move</th><th>Up afterwards</th></tr>${row('Bullish (≥ '+sg(CUT.p)+')',B.bull)}${row('Neutral',B.neu)}${row('Bearish (≤ '+sg(-CUT.p)+')',B.bear)}${row('All bars (baseline)',B.all)}</table></div><p class="muted">Overlapping windows and small samples make this noisy. If bullish readings do not beat the baseline and bearish ones do not fall below it, the signal has shown no edge on this asset and timeframe.</p>`,
  txt:`Forward test (${H} bars): ${sm('bullish',B.bull)}; ${sm('bearish',B.bear)}; ${sm('baseline',B.all)}.`}}
function backtest(I){const fee=(+$('#fee').value||0)/100,th1=ok(parseFloat($('#thin').value))?parseFloat($('#thin').value):.2,th0=ok(parseFloat($('#thout').value))?parseFloat($('#thout').value):0,n=I.c.length,s0=Math.min(200,n-60);let pos=null,eq=1,ent=1;const tr=[],cv=[],bh=[];
 for(let i=s0;i<n;i++){const v=scoreAt(I,i).total;
  if(pos==null&&v>=th1&&i<n-1){pos=I.c[i];eq*=1-fee;ent=eq}
  else if(pos!=null&&(v<=th0||i==n-1)){eq=eq*(I.c[i]/pos)*(1-fee);tr.push(eq/ent-1);pos=null}
  cv.push(pos!=null?eq*(I.c[i]/pos):eq);bh.push(I.c[i]/I.c[s0]*(1-fee))}
 let pk=1,dd=0;cv.forEach(v=>{pk=Math.max(pk,v);dd=Math.min(dd,v/pk-1)});
 const w=tr.filter(x=>x>0).length,sr=cv[cv.length-1]-1,br=bh[bh.length-1]-1,mn=Math.min(...cv,...bh),mx=Math.max(...cv,...bh),X=i=>i/((cv.length-1)||1)*596+2,Y=v=>116-(v-mn)/((mx-mn)||1)*112,pl=a=>a.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' '),pc=v=>(v*100).toFixed(1)+'%';
 const warn=tr.length<10?`<p class="err">⚠ Only ${tr.length} trade${tr.length==1?'':'s'}: too few to say anything reliable about this signal.</p>`:'';
 const svg=`<svg viewBox="0 0 600 120" width="100%" height="120" preserveAspectRatio="none" role="img" aria-label="Equity curve of strategy versus buy and hold"><polyline points="${pl(bh)}" fill="none" stroke="var(--nt)" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/><polyline points="${pl(cv)}" fill="none" stroke="var(--ac)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="muted"><span style="color:var(--ac)">━</span> Strategy after fees &nbsp; <span>┅</span> Buy &amp; hold</div>`;
 const txt=`${tr.length} trades over ${cv.length} bars, win rate ${tr.length?(w/tr.length*100).toFixed(0)+'%':'n/a'}, strategy ${pc(sr)} vs buy & hold ${pc(br)}, max drawdown ${pc(dd)} (fees and slippage ${(fee*100).toFixed(2)}% per side; long-only; rule: enter at composite ≥ ${sg(th1)}, exit at ≤ ${sg(th0)}).`;
 const fw=fwdStats(I);return{html:`${warn}<div class="stats">${tile('Trades',tr.length)}${tile('Win rate',tr.length?(w/tr.length*100).toFixed(0)+'%':'–')}${tile('Strategy',pc(sr),sr>=0?'up':'dn')}${tile('Buy &amp; hold',pc(br),br>=0?'up':'dn')}${tile('Max drawdown',pc(dd),'dn')}</div>${svg}<p class="muted">Rule: long when composite ≥ ${sg(th1)}, exit at ≤ ${sg(th0)}, over ${cv.length} bars. No shorting; past results don’t predict future ones.</p>${fw.html}`,txt:txt+' '+fw.txt}}

const OV={e20:1,e50:1,e200:0,bb:1};let SER={},syncing=0;const LT=t=>new Date(t*1000);
function drawChart(I){if(typeof LightweightCharts=='undefined'){['#chart','#p-rsi','#p-macd','#p-srsi'].forEach(id=>{$(id).innerHTML=''});$('#ovl').innerHTML='';$('#lg').textContent='';$('#chart').innerHTML='<p class="muted" style="padding:24px 8px">The chart library could not be loaded (blocked network or offline), so charts are hidden. All numbers, tables and the backtest still work.</p>';return}const cs=getComputedStyle(document.documentElement),g=k=>cs.getPropertyValue(k).trim(),
 mk=(id,vis)=>{const el=$(id);el.innerHTML='';const m=id=='#chart';return LightweightCharts.createChart(el,{autoSize:true,handleScroll:m,handleScale:m,layout:{background:{color:'transparent'},textColor:g('--mu')},grid:{vertLines:{color:g('--bd')},horzLines:{color:g('--bd')}},rightPriceScale:{minimumWidth:70},
  localization:{timeFormatter:t=>LT(t).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})},
  timeScale:{timeVisible:true,visible:vis,tickMarkFormatter:(t,ty)=>ty==0?String(LT(t).getFullYear()):ty<3?LT(t).toLocaleDateString([],{month:'short',day:'numeric'}):LT(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}})},
 sn=new Set(),keep=I.C.map((x,i)=>i).filter(i=>!sn.has(I.C[i].t)&&sn.add(I.C[i].t)),
 ser=(ch,a,col,o={})=>{const s=ch.addLineSeries({color:col,lineWidth:1,priceLineVisible:false,lastValueVisible:false,...o});s.setData(keep.map(i=>ok(a[i])?{time:I.C[i].t,value:a[i]}:{time:I.C[i].t}));return s},
 lv=(s,vals)=>vals.forEach(v=>s.createPriceLine({price:v,color:g('--nt'),lineWidth:1,lineStyle:2,axisLabelVisible:false}));
 const main=mk('#chart',true),cd=main.addCandlestickSeries({upColor:g('--up'),downColor:g('--dn'),borderVisible:false,wickUpColor:g('--up'),wickDownColor:g('--dn')});
 cd.setData(keep.map(i=>{const x=I.C[i];return{time:x.t,open:x.o,high:x.h,low:x.l,close:x.c}}));
 SER={e20:ser(main,I.ema20,'#f59e0b',{visible:!!OV.e20}),e50:ser(main,I.ema50,'#8b5cf6',{visible:!!OV.e50}),e200:ser(main,I.ema200,'#06b6d4',{visible:!!OV.e200}),bu:ser(main,I.bb.u,g('--nt'),{lineStyle:2,visible:!!OV.bb}),bl:ser(main,I.bb.l,g('--nt'),{lineStyle:2,visible:!!OV.bb})};
 const r=mk('#p-rsi',false),rs=ser(r,I.rsi,g('--ac'));lv(rs,[30,70]);
 const m=mk('#p-macd',false),h=m.addHistogramSeries({priceLineVisible:false,lastValueVisible:false});
 h.setData(keep.map(i=>ok(I.macd.hist[i])?{time:I.C[i].t,value:I.macd.hist[i],color:I.macd.hist[i]>=0?g('--up'):g('--dn')}:{time:I.C[i].t}));const ml=ser(m,I.macd.line,g('--ac'));ser(m,I.macd.sig,'#f59e0b');
 const q=mk('#p-srsi',true),qs=ser(q,I.srsi.k,g('--ac'));lv(qs,[20,80]);ser(q,I.srsi.d,'#f59e0b');
 const subs=[r,m,q],sync=rg=>{if(rg)try{subs.forEach(c=>c.timeScale().setVisibleLogicalRange(rg))}catch(e){}};
 main.timeScale().subscribeVisibleLogicalRangeChange(sync);
 const ix=new Map(keep.map(i=>[I.C[i].t,i])),last=keep[keep.length-1],
 leg=i=>{const x=I.C[i];$('#lg').textContent=`O ${fmt(x.o)}  H ${fmt(x.h)}  L ${fmt(x.l)}  C ${fmt(x.c)}  ·  EMA20 ${fmt(I.ema20[i])}  EMA50 ${fmt(I.ema50[i])}  ·  RSI ${ok(I.rsi[i])?I.rsi[i].toFixed(1):'–'}  ·  MACD hist ${fmt(I.macd.hist[i])}  ·  StochRSI ${ok(I.srsi.k[i])?I.srsi.k[i].toFixed(0):'–'}`},
 all=[[main,cd,i=>I.c[i]],[r,rs,i=>I.rsi[i]],[m,ml,i=>I.macd.line[i]],[q,qs,i=>I.srsi.k[i]]];
 leg(last);
 all.forEach(([ch])=>ch.subscribeCrosshairMove(p=>{if(syncing)return;const i=p.time!=null?ix.get(p.time):undefined;leg(i==null?last:i);syncing=1;
  try{all.forEach(([c2,s2,v])=>{if(c2===ch)return;if(i==null)c2.clearCrosshairPosition&&c2.clearCrosshairPosition();else c2.setCrosshairPosition&&c2.setCrosshairPosition(ok(v(i))?v(i):0,p.time,s2)})}catch(e){}syncing=0}));
 $('#ovl').innerHTML=[['e20','EMA 20'],['e50','EMA 50'],['e200','EMA 200'],['bb','Bollinger']].map(([k,n])=>`<span class="chip ${OV[k]?'on':''}" data-o="${k}" role="button" tabindex="0">${n}</span>`).join('');
 main.timeScale().fitContent();sync(main.timeScale().getVisibleLogicalRange());chart=main}

/* ---------- report export ---------- */
function mdReport(){const{res,sym,overall}=R,{S}=res[sel];
 return`# ${sym} technical report\nGenerated ${R.time}\n\n**Overall bias:** ${lbl(overall)} (${sg(overall)})\n\n${R.summary}\n\n## Timeframes\n| TF | Bias | Score |\n|---|---|---|\n${Object.keys(res).map(t=>`| ${t} | ${lbl(res[t].S.total)} | ${sg(res[t].S.total)} |`).join('\n')}\n\n## Indicators (${sel})\n| Indicator | Value | Signal |\n|---|---|---|\n${S.rows.map(r=>`| ${r.name} | ${r.val} | ${sig(r.s)} |`).join('\n')}\n\n## Backtest (${sel})\n${R.bt.txt}\n\n_Educational only, not financial advice._\n`}
$('#md').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([mdReport()],{type:'text/markdown'}));a.download=`${R.sym.replace(/\W/g,'')}-report.md`;a.click()};
$('#pr').onclick=()=>window.print();

/* ---------- UI wiring ---------- */
function presets(){const m=$('#mkt').value;$('#presets').innerHTML=PRE[m].map(x=>`<option value="${x}" label="${nameOf(x)}">`).join('');$('#keyw').classList.toggle('hide',m!='td');if(m=='bin')loadSyms();
 $('#hint').textContent=m=='bin'?'Uses Binance public market data (no key). If blocked in your region, a VPN or another exchange adapter is needed.':'Twelve Data’s free Basic plan allows 8 requests per minute and 800 per day, and covers US stocks, forex and crypto; metals and other markets may need a paid plan. Your key stays in your browser only.'}
function wl(){const l=st.get('wl',[]);$('#wl').innerHTML=l.map((x,i)=>`<span class="chip sy" style="--k:${CLS[clsOf(x.sym,x.mkt)].col}" data-i="${i}" role="button" tabindex="0">★ ${esc(x.sym)} <b data-x="${i}">×</b></span>`).join('');
 document.querySelectorAll('#wl .chip').forEach(e=>e.onclick=ev=>{const i=+e.dataset.i;if(ev.target.dataset.x!=null){l.splice(i,1);st.set('wl',l);wl()}else{$('#mkt').value=l[i].mkt;presets();$('#sym').value=l[i].sym;bt0=clsOf(l[i].sym,l[i].mkt);gf='all';qf='';browse();run()}})}
$('#tfs').innerHTML=Object.keys(TFS).map(t=>`<label class="chk"><input type="checkbox" value="${t}" ${['15m','1h','4h','1D','1W'].includes(t)?'checked':''}>${t}</label>`).join('');
$('#mkt').onchange=()=>{presets();$('#sym').value=PRE[$('#mkt').value][0]};
$('#go').onclick=()=>run();
$('#save').onclick=()=>{const l=st.get('wl',[]),m=$('#mkt').value,s=$('#sym').value.trim();if(s&&!l.some(x=>x.sym==s&&x.mkt==m)){l.push({sym:s,mkt:m});st.set('wl',l);wl()}};
const NAV=[['Summary','overall'],['Timeframes','tfgrid'],['Why','why'],['Heatmap','heat'],['Chart','chart'],['Indicators','ind'],['Levels','lv'],['Backtest','bt']];
$('#sticky').onclick=e=>{const j=e.target.dataset.j;if(j){const c=$('#'+j).closest('.card');c.classList.remove('shut');c.scrollIntoView({behavior:'smooth'})}};
const tile=(a,b,c,d)=>`<div class="stat"><div class="muted">${a}</div><div class="big ${c||''}">${b}</div><div class="muted">${d||'&nbsp;'}</div></div>`;
let catF='all';
function ladder(I){const i=I.c.length-1,c=I.c[i],a=I.atr[i],res=Math.max(...I.h.slice(-50)),sup=Math.min(...I.l.slice(-50)),a1=c-1.5*a,a2=c+1.5*a,lo=Math.min(sup,a1),hi=Math.max(res,a2),p=v=>6+(v-lo)/((hi-lo)||1)*88,
 mk=(v,n,pos,col)=>`<span class="mk ${pos}" style="left:${p(v).toFixed(1)}%;color:${col}"><b>${n}</b><br>${fmt(v)}</span>`,crowd=Math.abs(p(res)-p(sup))<18;
 return`<div class="lad" style="height:${crowd?132:96}px"><div class="line"></div><div class="band" style="left:${p(a1).toFixed(1)}%;width:${(p(a2)-p(a1)).toFixed(1)}%"></div>${mk(c,'Price','top','var(--tx)')}${mk(res,'Resistance','bot','var(--dn)')}${mk(sup,'Support',crowd?'bot2':'bot','var(--up)')}</div><p class="muted">Shaded band = price ± 1.5 ATR. Support and resistance are the 50-bar low and high.</p>`}
function extras(I,S){const i=I.c.length-1,c=I.c[i],pc=(c/I.c[i-1]-1)*100,ad=I.adx.adx[i],r=I.rsi[i],at=I.atr[i]/c*100,up=I.adx.pdi[i]>I.adx.mdi[i];
 $('#stats').innerHTML=tile(`Price · ${sel}`,fmt(c),pc>=0?'up':'dn',(pc>=0?'+':'')+pc.toFixed(2)+'% last bar')+tile('Bias · '+sel,arrow(S.total)+lbl(S.total),cls(S.total),'score '+sg(S.total))+
  tile('Trend strength',ok(ad)?ad.toFixed(0):'–',ok(ad)&&ad>=20?(up?'up':'dn'):'nt',ok(ad)?(ad>25?'Trending':ad<20?'Ranging':'Developing')+(ad>=20?(up?' up':' down'):''):'')+
  tile('RSI 14',ok(r)?r.toFixed(0):'–',r>70?'dn':r<30?'up':'',r>70?'Overbought':r<30?'Oversold':'Neutral zone')+tile('Volatility',ok(at)?at.toFixed(2)+'%':'–','','ATR as % of price')+tile('Confluence',`${R.agree}/${R.n}`,'','timeframes agree');
 const X=R.res[sel],lastT=new Date(I.C[i].t*1000).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}),W=[];
 Object.entries(R.errs||{}).forEach(([t,m])=>W.push(`⚠ ${t} could not be loaded: ${esc(m)}`));
 if(I.C.length<200)W.push(`⚠ Only ${I.C.length} candles here, so EMA 200 is unavailable and long-term signals are weaker.`);
 $('#dq').innerHTML=`Source: ${X.src} · Last candle: ${lastT}${X.forming?' (latest candle may still be forming)':''}${X.stk?' (daily/weekly stock candles can include an unfinished session)':''} · ${I.C.length} candles`+W.map(t=>`<div class="err">${t}</div>`).join('');
 const rows=[...S.rows].sort((a,b)=>b.s-a.s),bull=rows.filter(x=>x.s>.25).slice(0,3),bear=rows.filter(x=>x.s<-.25).slice(-3).reverse(),
  li=(a,k)=>a.length?a.map(x=>`<li class="${k}">${k=='up'?'▲':'▼'} ${x.name} <span class="muted">(${x.val})</span></li>`).join(''):'<li class="muted">None</li>',n=[],cv=Object.values(S.cats);
 if(ok(ad)&&ad<20)n.push(`Trend strength is low (ADX ${ad.toFixed(0)}), so trend-following signals are less reliable in a range.`);
 if(r>70||r<30)n.push('RSI is at an extreme, so a pullback or bounce is more likely than usual.');
 if(I.bb.pb[i]>1||I.bb.pb[i]<0)n.push('Price is outside its Bollinger band, which marks a stretched move.');
 if(cv.some(v=>v>.15)&&cv.some(v=>v<-.15))n.push('Indicator categories disagree, which lowers confidence in the bias.');
 $('#why').innerHTML=`<div class="why"><div><b class="up">Strongest bullish signals</b><ul>${li(bull,'up')}</ul></div><div><b class="dn">Strongest bearish signals</b><ul>${li(bear,'dn')}</ul></div><div><b>Category scores</b>${Object.entries(S.cats).map(([k,v])=>`<div class="catr"><span>${k}</span><span class="${cls(v)}">${sg(v)}</span>${bar(v)}</div>`).join('')}</div></div>`+(n.length?`<b>Watch out</b><ul class="notes">${n.map(x=>`<li>${x}</li>`).join('')}</ul>`:'');
 if(catF!='all'&&!S.cats[catF])catF='all';
 $('#catf').innerHTML=['all',...Object.keys(S.cats)].map(k=>`<span class="chip ${k==catF?'on':''}" data-c="${k}" role="button" tabindex="0">${k}</span>`).join('');
 const ap=()=>document.querySelectorAll('#ind tr[data-c]').forEach(t=>t.style.display=catF=='all'||t.dataset.c==catF?'':'none');
 document.querySelectorAll('#catf .chip').forEach(e=>e.onclick=()=>{catF=e.dataset.c;document.querySelectorAll('#catf .chip').forEach(x=>x.classList.toggle('on',x.dataset.c==catF));ap()});ap()}
const shareURL=()=>location.href.split(/[?#]/)[0]+'?'+new URLSearchParams({m:$('#mkt').value,s:$('#sym').value.trim(),t:[...document.querySelectorAll('#tfs input:checked')].map(x=>x.value).join(',')});
const copy=async(b,t)=>{const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied ✓'}catch(e){b.textContent='Copy failed'}setTimeout(()=>b.textContent=o,1400)};
$('#lk').onclick=e=>copy(e.target,shareURL());$('#cp').onclick=e=>copy(e.target,mdReport());
let bt0='Crypto',gf='all',qf='';const showMore=new Set();
const clsOf=(x,m)=>Object.keys(CAT).find(k=>CAT[k].mkt==m&&flat(k).includes(x))||(m=='bin'?'Crypto':'Stocks');
function chipH(x,k,n,cur){return`<span class="chip sy ${x==cur?'on':''}" style="--k:${CLS[k].col}" data-s="${esc(x)}" data-m="${CAT[k].mkt}" role="button" tabindex="0"><b>${esc(disp(x,k))}</b>${n?` <small>· ${esc(n)}</small>`:''}</span>`}
function browse(){const cur=$('#sym').value.trim().toUpperCase(),q=qf.trim(),live=window._b||[],all=bt0=='All';
 $('#picker').style.setProperty('--k',CLS[bt0].col);
 const cnt=k=>k=='All'?Object.keys(CAT).reduce((n,c)=>n+flat(c).length,0):k=='Crypto'&&live.length?live.length:flat(k).length;
 $('#tiles').innerHTML=Object.keys(CLS).map(k=>`<div class="tile ${k==bt0?'on':''}" data-k="${k}" style="--k:${CLS[k].col}" role="button" tabindex="0"><span class="ti">${CLS[k].ico}</span><b>${k}</b><small>${CLS[k].d}</small><small>${cnt(k)} symbols</small></div>`).join('');
 if(q){const r=search(q),ts=window._ts&&window._ts.q==q?window._ts.items.filter(o=>!r.some(y=>y.x==o.x)):[];$('#gpills').innerHTML='';
  $('#bl').innerHTML=(r.length?`<div class="lab">Search results · ${r.length}${r.length==80?'+':''}</div><div class="chips">${r.map(o=>chipH(o.x,o.k,o.n,cur)).join('')}</div>`:'')+(ts.length?`<div class="lab">More from Twelve Data</div><div class="chips">${ts.map(o=>chipH(o.x,'Stocks',o.n,cur)).join('')}</div>`:'')||'<p class="muted">No match. You can still type an exact symbol and press Analyze.</p>'}
 else{const g=[];
  (all?Object.keys(CAT):[bt0]).forEach(k=>Object.entries(CAT[k].groups).forEach(([n,a])=>{g.push([all?`${k} · ${n}`:n,k=='Crypto'&&live.length&&!all?a.filter(x=>live.includes(x)):a,k])}));
  if(bt0=='Crypto'&&live.length)g.push(['All pairs',live,'Crypto']);
  $('#gpills').innerHTML=['all',...(all?Object.keys(CAT):g.map(x=>x[0]))].map(n=>`<span class="chip gp ${n==gf?'on':''}" data-g="${n}" role="button" tabindex="0">${n=='all'?'All groups':n}</span>`).join('');
  $('#bl').innerHTML=g.filter(([n,a,k])=>gf=='all'?n!='All pairs':all?k==gf:n==gf).map(([n,a,k])=>{const lim=showMore.has(n)?a.length:60,m=a.slice(0,lim);return m.length?`<div class="lab">${n} · ${a.length}</div><div class="chips">${m.map(x=>chipH(x,k,nameOf(x),cur)).join('')}${a.length>lim?`<span class="chip gp" data-more="${n}" role="button" tabindex="0">Show all ${a.length}</span>`:''}</div>`:''}).join('')}
 $('#go').textContent=`Analyze ${$('#sym').value.trim()||'…'} ▶`}
function recent(){const l=st.get('recent',[]);$('#rc').innerHTML=l.length?'<span class="lab" style="align-self:center;margin:0">Recent:</span>'+l.map(x=>`<span class="chip sy" style="--k:${CLS[clsOf(x.sym,x.mkt)].col}" data-s="${esc(x.sym)}" data-m="${esc(x.mkt)}" role="button" tabindex="0">${esc(x.sym)}</span>`).join(''):''}
function addRecent(){const m=$('#mkt').value,x=$('#sym').value.trim();st.set('recent',[{sym:x,mkt:m},...st.get('recent',[]).filter(r=>!(r.sym==x&&r.mkt==m))].slice(0,6));recent()}
$('#sym').addEventListener('input',()=>{qf=$('#sym').value;browse();suggest()});
$('#picker').onclick=e=>{const t=e.target.closest('[data-k],[data-g],[data-s],[data-more]');if(!t)return;const d=t.dataset;
 if(d.k){bt0=d.k;gf='all';qf='';if(d.k!='All'){$('#mkt').value=CAT[d.k].mkt;$('#sym').value=flat(d.k)[0];presets()}}
 else if(d.g!=null)gf=d.g;
 else if(d.more!=null)showMore.add(d.more);
 else if(d.s){if(d.m){const ch=$('#mkt').value!=d.m;$('#mkt').value=d.m;bt0=bt0=='All'?'All':clsOf(d.s,d.m);gf='all';if(ch)presets()}$('#sym').value=d.s;qf=''}
 browse()};
browse();
let sgItems=[],sgA=-1;
function suggest(zero){const el=$('#sg'),q=zero?'':$('#sym').value.trim();
 if(document.activeElement!=$('#sym')){el.classList.add('hide');return}
 let it;
 if(!q)it=st.get('recent',[]).map(r=>{const k=clsOf(r.sym,r.mkt);return{x:r.sym,k,d:disp(r.sym,k),n:nameOf(r.sym),rc:1}});
 else{it=search(q).slice(0,8);const ts=window._ts&&window._ts.q==q?window._ts.items:[];ts.filter(o=>!it.some(y=>y.x==o.x)).slice(0,4).forEach(o=>it.push({x:o.x,k:'Stocks',d:o.x,n:o.n}))}
 sgItems=it;sgA=-1;
 el.innerHTML=it.map((o,i)=>`<div data-i="${i}" style="--k:${CLS[o.k].col}"><i></i><b>${esc(o.d)}</b><small>${esc(o.n||'')}</small><small class="r">${o.rc?'recent':o.k}</small></div>`).join('');
 el.classList.toggle('hide',!it.length)}
function pick(o){const m=CAT[o.k].mkt;if($('#mkt').value!=m){$('#mkt').value=m;presets()}if(bt0!='All')bt0=o.k;$('#sym').value=o.x;qf='';gf='all';$('#sg').classList.add('hide');browse()}
const mark=()=>[...$('#sg').children].forEach((c,i)=>{c.classList.toggle('a',i==sgA);if(i==sgA)c.scrollIntoView({block:'nearest'})});
$('#sym').addEventListener('focus',e=>{e.target.select();suggest(true)});
$('#sym').addEventListener('blur',()=>$('#sg').classList.add('hide'));
$('#sym').onkeydown=e=>{const n=sgItems.length,open=!$('#sg').classList.contains('hide');
 if(e.key=='ArrowDown'&&open){e.preventDefault();sgA=(sgA+1)%n;mark()}
 else if(e.key=='ArrowUp'&&open){e.preventDefault();sgA=(sgA-1+n)%n;mark()}
 else if(e.key=='Escape')$('#sg').classList.add('hide');
 else if(e.key=='Enter'){if(open&&sgA>=0)pick(sgItems[sgA]);$('#sg').classList.add('hide');run()}};
$('#sg').onmousedown=e=>{e.preventDefault();const d=e.target.closest('[data-i]');if(d)pick(sgItems[+d.dataset.i])};
/* frozen timeframe bar */
function stick(){if($('#out').classList.contains('hide'))return;const sh=$('#sticky').offsetHeight;document.documentElement.style.setProperty('--sh',sh+'px');
 const c=$('#tfc'),on=$('#tfz').getBoundingClientRect().top<sh+16&&!c.classList.contains('shut');
 if(on!=c.classList.contains('stuck')){if(!on){c.classList.remove('stuck');c.style.marginBottom=''}else{const h0=c.offsetHeight;c.classList.add('stuck');c.style.marginBottom=(14+h0-c.offsetHeight)+'px'}}}
let tick=0;const sk=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;stick()})};
addEventListener('scroll',sk,{passive:true});addEventListener('resize',sk);
/* ---------- scoring panel, notifications, image export, misc */
function buildScoring(){$('#scw').innerHTML=`<p class="muted">Each indicator votes from −1 (bearish) to +1 (bullish). Votes are averaged within a category, categories are combined with the weights below, then timeframes are combined with weights ${Object.entries(TFS).map(([t,v])=>t+' '+v.w).join(', ')} (higher timeframes count more). Labels use the cut-offs below.</p>
 <ul class="muted"><li><b>Trend:</b> price vs EMA 20/50/200, MACD histogram, ADX with DI direction.</li><li><b>Momentum:</b> RSI (30/70), StochRSI and Stochastic (20/80), CCI (±100), Williams %R (−80/−20).</li><li><b>Volatility:</b> Bollinger %B (below 0 or above 1 means stretched).</li><li><b>Volume:</b> OBV vs its 20-bar average, MFI (20/80).</li><li><b>Trend filter:</b> when ADX is 25 or higher, overbought/oversold votes that go against the trend direction count half, because oscillators can stay extreme for a long time in strong trends.</li></ul>
 <p><b>Category weights</b> <span class="muted">(your changes re-score instantly and are remembered)</span></p>`+Object.keys(CATW0).map(k=>`<label class="sl">${k}<input type="range" min="0" max="1" step=".05" value="${CATW[k]}" data-w="${k}" aria-label="${k} weight"><b>${CATW[k]}</b></label>`).join('')+'<p><b>Timeframe weights</b> <span class="muted">(how much each timeframe counts in the overall bias)</span></p>'+Object.keys(TFS).map(t=>`<label class="sl">${t}<input type="range" min="0" max="3" step=".25" value="${TFS[t].w}" data-tw="${t}" aria-label="${t} weight"><b>${TFS[t].w}</b></label>`).join('')+'<p><b>Label cut-offs</b> <span class="muted">(score needed for Bullish/Bearish, and for Strong)</span></p>'+[['p','Bullish / Bearish at ±',.05,.3],['s','Strong at ±',.2,.8]].map(([k,n,a,b])=>`<label class="sl">${n}<input type="range" min="${a}" max="${b}" step=".05" value="${CUT[k]}" data-cut="${k}" aria-label="${n}"><b>${CUT[k]}</b></label>`).join('')+'<button id="wr0">Reset weights and cut-offs</button>'}
let rt;function rescore(){clearTimeout(rt);rt=setTimeout(()=>{if(!R)return;for(const tf in R.res){const I=R.res[tf].I;R.res[tf].S=scoreAt(I,I.C.length-1)}Object.assign(R,agg(R.res));render()},150)}
$('#scw').oninput=e=>{const D=e.target.dataset,k=D.w,t=D.tw,c=D.cut;if(!k&&!t&&!c)return;if(k){CATW[k]=+e.target.value;st.set('catw',CATW)}else if(t){TFS[t].w=+e.target.value;st.set('tfw',Object.fromEntries(Object.entries(TFS).map(([a,v])=>[a,v.w])))}else{CUT[c]=+e.target.value;st.set('cut',CUT)}e.target.nextElementSibling.textContent=e.target.value;rescore()};
$('#scw').onclick=e=>{if(e.target.id=='wr0'){Object.assign(CATW,CATW0);Object.assign(CUT,CUT0);Object.keys(TFS).forEach(t=>TFS[t].w=TFW0[t]);st.set('catw',CATW);st.set('cut',CUT);st.set('tfw',TFW0);buildScoring();rescore()}};
buildScoring();
$('#fee').oninput=$('#thin').oninput=$('#thout').oninput=()=>{if(R){R.bt=backtest(R.res[sel].I);$('#bt').innerHTML=R.bt.html}};
$('#ovl').onclick=e=>{const k=e.target.dataset.o;if(!k)return;OV[k]=!OV[k];e.target.classList.toggle('on',!!OV[k]);(k=='bb'?[SER.bu,SER.bl]:[SER[k]]).forEach(x=>x&&x.applyOptions({visible:!!OV[k]}))};
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('[role=button]')){e.preventDefault();e.target.click()}});
addEventListener('offline',()=>setMsg('You appear to be offline. Recently loaded data may still work.'));addEventListener('online',()=>setMsg(''));
const lastB={};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hide'),8000)}
function flipCheck(){const k=R.mkt+':'+R.sym,now=lbl(R.overall),prev=lastB[k];lastB[k]=now;
 if(prev&&prev!=now&&$('#notify').checked){const t=`${R.sym}: bias changed from ${prev.toLowerCase()} to ${now.toLowerCase()}`;toast(t);try{if(Notification.permission=='granted')new Notification('Market Analyzer',{body:t})}catch(e){}}}
$('#notify').onchange=e=>{if(e.target.checked&&'Notification' in window&&Notification.permission=='default')Notification.requestPermission()};
['#wvt','#cmpt'].forEach(id=>$(id).onclick=e=>{const d=e.target.closest('[data-s]');if(!d)return;const m=d.dataset.m,x=d.dataset.s;$('#mkt').value=m;presets();$('#sym').value=x;bt0=clsOf(x,m);qf='';gf='all';browse();scrollTo({top:0,behavior:'smooth'});run()});
$('#scanb').onclick=scan;
function png(){const{res,sym,overall}=R,W=1200,H=720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),g=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim(),col=v=>g(v>.15?'--up':v<-.15?'--dn':'--nt'),F='system-ui,sans-serif',
 T=(t,X,Y,f,c)=>{x.font=f+' '+F;x.fillStyle=c;x.fillText(t,X,Y)};
 x.fillStyle=g('--bg');x.fillRect(0,0,W,H);x.fillStyle=g('--card');x.fillRect(24,24,W-48,H-48);x.textBaseline='top';
 T('Market Analyzer',48,44,'600 18px',g('--mu'));T(sym,48,74,'700 46px',g('--tx'));T(arrow(overall)+lbl(overall),48,134,'700 34px',col(overall));
 T(`score ${sg(overall)} · ${R.agree}/${R.n} timeframes agree`,48,180,'16px',g('--mu'));
 Object.keys(res).forEach((t,i)=>{const v=res[t].S.total,y=232+i*44,w=Math.abs(v)*120;T(t,48,y,'600 18px',g('--tx'));x.fillStyle=g('--bd');x.fillRect(110,y+8,240,8);x.fillStyle=col(v);x.fillRect(v>=0?230:230-w,y+8,w,8);T(sg(v),368,y,'16px',col(v))});
 try{const sc=chart.takeScreenshot(),dw=690,dh=Math.min(400,sc.height/sc.width*dw);x.drawImage(sc,460,56,dw,dh)}catch(e){}
 const rows=[...res[sel].S.rows].sort((a,b)=>b.s-a.s);T(`Strongest signals (${sel})`,460,480,'600 15px',g('--tx'));
 rows.filter(r=>r.s>.25).slice(0,3).forEach((r,i)=>T('▲ '+r.name,460,508+i*24,'15px',g('--up')));rows.filter(r=>r.s<-.25).slice(-3).reverse().forEach((r,i)=>T('▼ '+r.name,810,508+i*24,'15px',g('--dn')));
 T('Educational only, not financial advice · '+new Date(R.time).toLocaleString(),48,H-62,'13px',g('--mu'));
 cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=sym.replace(/\W/g,'')+'-analysis.png';a.click()})}
$('#png').onclick=png;
$('#key').addEventListener('input',()=>$('#keyw').classList.remove('need'));
async function loadSyms(){if(!window._b){try{const d=await getJ('https://data-api.binance.vision/api/v3/ticker/price');window._b=d.map(x=>x.symbol).filter(x=>x.endsWith('USDT')&&!/(UP|DOWN)USDT$/.test(x)).sort()}catch(e){window._b=[]}}
 if($('#mkt').value=='bin')$('#presets').innerHTML=[...new Set([...PRE.bin,...window._b])].map(x=>`<option value="${x}" label="${nameOf(x)}">`).join('');browse()}
let sd,ar;$('#sym').oninput=()=>{if($('#mkt').value!='td')return;clearTimeout(sd);sd=setTimeout(async()=>{const q=$('#sym').value.trim();if(q.length<2)return;try{const d=await getJ('https://api.twelvedata.com/symbol_search?outputsize=10&symbol='+encodeURIComponent(q));window._ts={q,items:(d.data||[]).slice(0,10).map(x=>({x:x.symbol,n:x.instrument_name+' · '+x.exchange}))};browse();suggest();$('#presets').innerHTML=(d.data||[]).map(x=>`<option value="${esc(x.symbol)}" label="${esc(x.instrument_name)} · ${esc(x.exchange)}">`).join('')}catch(e){}},350)};
$('#ar').onchange=()=>{clearInterval(ar);const n=+$('#ar').value;if(n)ar=setInterval(()=>R&&run(true),n*1000)};
document.querySelectorAll('#out .card>h2').forEach(h=>h.onclick=()=>{h.parentElement.classList.toggle('shut');requestAnimationFrame(stick)});
function setTheme(t){document.documentElement.dataset.theme=t;$('#theme').textContent=t=='dark'?'☀ Light':'🌙 Dark';st.set('theme',t);if(R)drawChart(R.res[sel].I)}
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme=='dark'?'light':'dark');
setTheme(st.get('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#key').value=st.get('tdkey','')||(typeof DEFAULT_KEY!='undefined'?DEFAULT_KEY:'');presets();wl();recent();browse();
{const q=new URLSearchParams(location.search);if(q.get('s')){if(q.get('m'))$('#mkt').value=q.get('m');presets();$('#sym').value=q.get('s');bt0=clsOf(q.get('s'),$('#mkt').value);browse();if(q.get('t')){const t=q.get('t').split(',');document.querySelectorAll('#tfs input').forEach(x=>x.checked=t.includes(x.value))}setTimeout(run,0)}}
