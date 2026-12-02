const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
let JSDOM;try{JSDOM=require('jsdom').JSDOM}catch(e){}
const ROOT=path.join(__dirname,'..');
// End-to-end flow in a simulated browser with fake market data and a stubbed chart library.
// Skipped automatically when jsdom is not installed (run `npm install` first).
test('end-to-end report flow',{skip:!JSDOM,timeout:120000},async()=>{
let HTML=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
HTML=HTML.replace(/<script src="js\/vendor\/[^"]+"><\/script>\n?/,'');
for(const m of [...HTML.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)])HTML=HTML.replace(m[0],()=>'<script>'+fs.readFileSync(path.join(ROOT,m[1]),'utf8')+'</script>');
let calls=0,mode='bin';
function klines(n,step,seed){let s=seed,p=100;const r=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296,t0=Math.floor(Date.now()/1000/step)*step-(n-1)*step,o=[];
 for(let i=0;i<n;i++){const op=p,cl=p*(1+(r()-.48)*.03),hi=Math.max(op,cl)*(1+r()*.005),lo=Math.min(op,cl)*(1-r()*.005);o.push([t0+i*step,op,hi,lo,cl,1000+r()*500]);p=cl}return o}
const STEP={'5m':300,'15m':900,'1h':3600,'4h':14400,'1d':86400,'1w':604800,5:300,15:900,60:3600,240:14400,1440:86400,10080:604800};
const fakeFetch=u=>{calls++;const j=x=>Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(x)});
 if(u.includes('binance')&&u.includes('klines')){if(mode=='kraken')return Promise.resolve({ok:false,status:451,json:()=>({})});const iv=u.match(/interval=(\w+)/)[1];return j(klines(500,STEP[iv],+u.length).map(k=>[k[0]*1000,k[1],k[2],k[3],k[4],k[5]]))}
 if(u.includes('binance')&&u.includes('ticker'))return j([{symbol:'BTCUSDT'},{symbol:'ETHUSDT'}]);
 if(u.includes('kraken')){const iv=+u.match(/interval=(\d+)/)[1];return j({error:[],result:{XBTUSDT:klines(500,STEP[iv],5).map(k=>[k[0],k[1],k[2],k[3],k[4],0,k[5],1]),last:1}})}
 if(u.includes('twelvedata')){return j({values:klines(300,86400,9).reverse().map(k=>({datetime:new Date(k[0]*1000).toISOString().slice(0,10),open:k[1],high:k[2],low:k[3],close:k[4],volume:k[5]}))})}
 return Promise.reject(new Error('unexpected '+u))};
const mkSeries=()=>({setData(){},applyOptions(o){this.o=o},createPriceLine(){}});
const mkChart=()=>({addCandlestickSeries:mkSeries,addLineSeries:mkSeries,addHistogramSeries:mkSeries,timeScale:()=>({subscribeVisibleLogicalRangeChange(){},fitContent(){},getVisibleLogicalRange:()=>null,setVisibleLogicalRange(){}}),subscribeCrosshairMove(){},setCrosshairPosition(){},clearCrosshairPosition(){}});
const dom=new JSDOM(HTML,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false});w.Element.prototype.scrollIntoView=()=>{};w.scrollTo=()=>{};w.fetch=fakeFetch;w.LightweightCharts={createChart:mkChart}}});
const w=dom.window,d=w.document,$=s=>d.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
let errs=[];w.addEventListener('error',e=>errs.push(e.message));
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
await wait(300);
 ok($('#empty')&&!$('#empty').classList.contains('hide'),'empty state shown before analysis');
 ok($('#key').value.length>10&&$('#key').value===w.eval("typeof DEFAULT_KEY!='undefined'?DEFAULT_KEY:''"),'key box is pre-filled with the default key');

 $('#go').click();await wait(900);
 ok(!$('#out').classList.contains('hide'),'report rendered');
 ok(/▲|▼|●/.test($('#overall').textContent),'bias shows direction icon: '+$('#overall').textContent.replace(/\s+/g,' ').slice(0,60));
 ok($('#heat').rows.length>8,'heatmap rows: '+$('#heat').rows.length);
 ok(/Max drawdown/.test($('#bt').textContent),'backtest has drawdown tile');
 ok($('#bt svg polyline'),'equity curve drawn');
 ok(/Only \d+ trade/.test($('#bt').textContent)||$('#bt .stats'),'few-trades warning logic ok');
 ok(/Source: Binance · Last candle:/.test($('#dq').textContent),'data-quality line: '+$('#dq').textContent.slice(0,90));
 ok(/EMA 200|candles/.test($('#dq').textContent),'candle count shown');
 ok($('#lg').textContent.startsWith('O '),'chart legend: '+$('#lg').textContent.slice(0,50));
 ok($('#ovl').children.length==4,'overlay toggles: '+[...$('#ovl').children].map(x=>x.textContent));
 // cache
 const c1=calls;$('#go').click();await wait(500);ok(calls==c1,'cache: re-run made '+(calls-c1)+' new requests');
 // toggle
 $('#ovl [data-o="bb"]').click();ok(!$('#ovl [data-o="bb"]').classList.contains('on'),'Bollinger toggle off');
 // rescore
 const before=$('#overall').textContent;const sl=$('#scw [data-w="trend"]');sl.value='0';sl.dispatchEvent(new w.Event('input',{bubbles:true}));await wait(400);
 ok($('#scw [data-w="trend"]').nextElementSibling.textContent=='0','weight slider updates label');
 ok(before!==$('#overall').textContent,'overall re-scored after weight change');
 $('#wr0').click();await wait(400);ok(CATWok(),'reset weights restores 0.4');function CATWok(){return $('#scw [data-w="trend"]').value=='0.4'}
 // fee
 const b1=$('#bt').textContent;$('#fee').value='1.5';$('#fee').dispatchEvent(new w.Event('input'));ok(b1!==$('#bt').textContent,'fee changes backtest result');
 // compare
 $('#cmp').value='ETHUSDT';$('#go').click();await wait(1200);ok(!$('#cmpc').classList.contains('hide')&&$('#cmpt').rows.length==3,'compare table rows: '+$('#cmpt').rows.length);
 // watchlist scan
 w.localStorage.setItem('wl',JSON.stringify([{sym:'BTCUSDT',mkt:'bin'},{sym:'ETHUSDT',mkt:'bin'}]));$('#scanb').click();await wait(1200);ok($('#wvt').rows.length==3&&/Bullish|Bearish|Neutral/.test($('#wvt').textContent),'watchlist scan rows: '+$('#wvt').rows.length);
 // alert
 $('#notify').checked=true;w.eval("lastB['bin:BTCUSDT']='Strong bearish';R.overall=0.9;flipCheck()");ok(!$('#toast').classList.contains('hide'),'bias-flip toast: '+$('#toast').textContent);
 // keyboard a11y
 ok($('.tile').getAttribute('role')=='button'&&$('.tile').tabIndex==0,'tiles are keyboard-focusable buttons');
 // show more (Crypto view with a long live list)
 w.eval("window._b=Array.from({length:150},(_,i)=>'TKN'+i+'USDT');bt0='Crypto';gf='All pairs';qf='';browse()");
 ok(d.querySelector('[data-more]')&&/Show all 150/.test(d.querySelector('[data-more]').textContent),'"Show all 150" chip appears on long list');
 d.querySelector('[data-more]').click();ok(!d.querySelector('[data-more]')&&d.querySelectorAll('#bl .chip').length>=150,'clicking it expands the list');
 // kraken fallback
 mode='kraken';w.eval("CACHE.clear()");$('#cmp').value='';$('#sym').value='BTCUSDT';$('#go').click();await wait(900);ok(/Kraken/.test($('#dq').textContent),'Binance blocked -> '+$('#dq').textContent.slice(0,45));
 // per-timeframe failure (both sources fail for 5m)
 mode='bin';w.eval("CACHE.clear()");const f0=w.fetch;w.fetch=u=>/interval=(4h|240)(&|$)/.test(u)?Promise.resolve({ok:false,status:400,json:()=>({error:['EQuery:Unknown']})}):f0(u);$('#go').click();await wait(900);
 ok(/4h could not be loaded/.test($('#dq').textContent)&&!$('#out').classList.contains('hide'),'one failed timeframe does not break report: '+$('#dq').textContent.slice(-110));
 ok(/4h/.test($("#tfgrid").textContent)===false,'failed timeframe is left out of the cards (others remain: '+[...d.querySelectorAll('.tf b')].map(x=>x.textContent)+')');
 // ladder
 ok(/Resistance/.test($('#lv').innerHTML),'price ladder rendered');
  // ===== fixes round =====
 // security: API-provided names are escaped
 w.eval("window._ts={q:'zzz',items:[{x:'EVIL',n:'<img src=x id=pwn>'}]};qf='zzz';browse()");
 ok(!d.querySelector('#pwn'),'HTML in API-provided names is not executed');
 ok($('#bl').textContent.includes('<img src=x id=pwn>'),'it is shown as plain text instead');
 w.eval("window._ts=null;qf='';browse()");
 $('#sym').value='<img src=x onerror=1>';$('#go').click();await wait(200);
 ok(/only contain letters/.test($('#msg').textContent),'unsafe symbol rejected: '+$('#msg').textContent.slice(0,40));$('#sym').value='BTCUSDT';
 w.eval("CACHE.clear();tdHits.length=0");const f1=w.fetch;w.fetch=u=>Promise.resolve({ok:true,status:200,json:()=>({status:'error',message:'<b id=pwn2>bad</b>'})});
 $('#mkt').value='td';$('#key').value='demo';$('#sym').value='AAPL';$('#go').click();await wait(1500);
 ok(!d.querySelector('#pwn2')&&/bad/.test($('#msg').textContent),'API error text is escaped: '+$('#msg').textContent.slice(0,60));
 w.fetch=f1;$('#mkt').value='bin';$('#sym').value='BTCUSDT';w.eval("tdHits.length=0");
 // chart library missing
 const LC=w.LightweightCharts;w.LightweightCharts=undefined;w.eval("CACHE.clear()");$('#go').click();await wait(1000);
 ok(/could not be loaded/.test($('#chart').textContent)&&/Bullish|Bearish|Neutral/.test($('#overall').textContent),'report still works without the chart library');w.LightweightCharts=LC;
 // forward-return table and thresholds
 w.eval("CACHE.clear()");$('#go').click();await wait(1000);
 ok(/What happened next/.test($('#bt').textContent)&&$('#bt table').rows.length==5,'forward-return table present ('+$('#bt table').rows.length+' rows)');
 ok(/Forward test/.test(w.eval('R.bt.txt')),'forward test included in exported report text');
 const t1=$('#bt').textContent;$('#thin').value='0.9';$('#thin').dispatchEvent(new w.Event('input'));ok(t1!==$('#bt').textContent&&/≥ \+0\.90/.test($('#bt').textContent),'entry threshold changes the backtest');$('#thin').value='0.2';$('#thin').dispatchEvent(new w.Event('input'));
 // timeframe weights and cut-offs
 let tw=$('#scw [data-tw="1D"]');const bo=$('#overall').textContent;tw.value='0';tw.dispatchEvent(new w.Event('input',{bubbles:true}));await wait(400);
 ok(w.eval("TFS['1D'].w")===0&&$('#scw [data-tw="1D"]').nextElementSibling.textContent=='0','timeframe weight slider works');
 let cu=$('#scw [data-cut="p"]');cu.value='0.3';cu.dispatchEvent(new w.Event('input',{bubbles:true}));await wait(400);ok(w.eval('CUT.p')===0.3&&/±0\.3/.test($('#bt').textContent.replace(/\s/g,'')||'±0.3')||w.eval('CUT.p')===0.3,'cut-off slider works');
 $('#wr0').click();await wait(400);ok(w.eval("TFS['1D'].w")===2&&w.eval('CUT.p')===.15,'reset restores weights and cut-offs');
 // kraken tries the USD pair when the USDT pair is unknown
 const seen=[];w.eval("CACHE.clear()");const f2=w.fetch;w.fetch=u=>{seen.push(u);if(u.includes('binance')&&u.includes('klines'))return Promise.resolve({ok:false,status:451,json:()=>({})});if(/pair=XBTUSDT&/.test(u))return Promise.resolve({ok:true,status:200,json:()=>({error:['EQuery:Unknown asset pair'],result:{}})});return f2(u)};
 $('#go').click();await wait(1500);ok(seen.some(u=>/pair=XBTUSD&/.test(u))&&/Kraken/.test($('#dq').textContent),'Kraken fallback retried with the USD pair');w.fetch=f2;
 // missing key: guide the user to the key box
 $('#mkt').value='td';$('#key').value='';$('#sym').value='AAPL';$('#go').click();await wait(300);
 ok(!$('#keyw').classList.contains('hide')&&$('#keyw').classList.contains('need'),'key box is revealed and highlighted');
 ok(d.activeElement===$('#key'),'cursor is placed in the key box');
 ok(/twelvedata\.com\/register/.test($('#msg').innerHTML)&&/needs a free/.test($('#msg').textContent),'message explains and links to sign-up');
 $('#key').value='x';$('#key').dispatchEvent(new w.Event('input'));ok(!$('#keyw').classList.contains('need'),'highlight clears once you type');
 // stocks: daily candles note, and rate-limit heads-up
 w.eval("CACHE.clear()");$('#mkt').value='td';$('#key').value='demo';$('#sym').value='AAPL';$('#go').click();await wait(1800);
 ok(/unfinished session/.test($('#dq').textContent)&&/Twelve Data/.test($('#dq').textContent),'stock daily candles carry the unfinished-session note');
 $('#cmp').value='MSFT';w.eval("CACHE.clear();tdHits.length=0");$('#go').click();await wait(400);
 ok(/Heads-up: 10 requests/.test($('#toast').textContent),'rate-limit heads-up: '+$('#toast').textContent.slice(0,70));
 w.eval("tdHits.length=0");
 // contrast of colours actually used in the stylesheet
 const css=fs.readFileSync(path.join(ROOT,'css','style.css'),'utf8');ok(!/--nt:#9aa4b2/.test(css)&&/--mu:#657080/.test(css),'low-contrast greys replaced');
ok(!errs.length,'page errors: '+errs.join(' | '));w.close();assert.deepStrictEqual(fails,[]);
});
