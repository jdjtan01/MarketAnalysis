/* Symbol catalog, names and search */
const sp=t=>t.split(' ');
const CAT={
Crypto:{mkt:'bin',groups:{
'Majors':sp('BTC ETH BNB SOL XRP ADA DOGE TRX AVAX LINK DOT TON LTC BCH XLM ATOM ETC HBAR').map(x=>x+'USDT'),
'Layer 1':sp('NEAR APT SUI SEI ALGO ICP FIL VET EGLD FLOW KAVA XTZ EOS NEO ZIL KAS TIA INJ').map(x=>x+'USDT'),
'Layer 2 & scaling':sp('ARB OP POL STRK IMX MANTA METIS ZK').map(x=>x+'USDT'),
'DeFi':sp('UNI AAVE MKR CRV SNX LDO COMP SUSHI 1INCH DYDX PENDLE RUNE GMX CAKE JUP ENA ONDO').map(x=>x+'USDT'),
'AI & data':sp('FET RENDER TAO WLD GRT AR OCEAN AKT ARKM IO').map(x=>x+'USDT'),
'Infra & oracles':sp('PYTH API3 BAND QNT THETA ANKR').map(x=>x+'USDT'),
'Meme':sp('SHIB PEPE WIF BONK FLOKI TRUMP PENGU').map(x=>x+'USDT'),
'Gaming & metaverse':sp('SAND MANA AXS GALA ENJ APE CHZ PIXEL BEAM').map(x=>x+'USDT')}},
Stocks:{mkt:'td',groups:{
'Mega-cap tech':sp('AAPL MSFT NVDA GOOGL AMZN META TSLA AVGO ORCL ADBE CRM NFLX AMD INTC CSCO QCOM TXN IBM NOW INTU AMAT MU LRCX KLAC PANW SNPS CDNS'),
'Software & cloud':sp('SNOW PLTR DDOG NET CRWD ZS MDB SHOP UBER ABNB WDAY TEAM HUBS TWLO DOCU OKTA U RBLX'),
'Semis & hardware':sp('TSM ASML ARM MRVL ON NXPI ADI SMCI DELL HPQ WDC STX ANET'),
'Financials':sp('JPM BAC WFC C GS MS BLK SCHW AXP V MA PYPL COF USB PNC BRK.B SPGI MCO COIN HOOD SOFI'),
'Healthcare':sp('UNH JNJ LLY PFE MRK ABBV TMO ABT DHR BMY AMGN GILD CVS ISRG VRTX REGN MRNA'),
'Consumer':sp('WMT COST HD LOW TGT NKE SBUX MCD KO PEP PG DIS CMG LULU TJX BKNG MAR F GM'),
'Energy & industrials':sp('XOM CVX COP SLB OXY EOG BA CAT DE GE HON LMT RTX UPS FDX UNP MMM'),
'Telecom & media':sp('T VZ TMUS CMCSA WBD SPOT'),
'ETFs & indices':sp('SPY QQQ DIA IWM VTI VOO VGT XLF XLE XLK XLV ARKK GLD SLV TLT HYG EEM EFA VXX SOXX SMH')}},
Forex:{mkt:'td',groups:{
'Majors':sp('EUR/USD GBP/USD USD/JPY USD/CHF AUD/USD USD/CAD NZD/USD'),
'Crosses':sp('EUR/GBP EUR/JPY GBP/JPY AUD/JPY EUR/CHF EUR/AUD EUR/CAD GBP/CHF GBP/AUD GBP/CAD CAD/JPY CHF/JPY NZD/JPY AUD/NZD AUD/CAD'),
'Emerging & Asia':sp('USD/SGD USD/HKD USD/MXN USD/ZAR USD/TRY USD/PHP USD/CNY USD/INR USD/SEK USD/NOK'),
'Metals & commodities':sp('XAU/USD XAG/USD WTI/USD')}}};
const flat=k=>[...new Set(Object.values(CAT[k].groups).flat())];
PRE.bin=flat('Crypto');PRE.td=[...flat('Stocks'),...flat('Forex')];
CAT.ETFs={mkt:'td',groups:{'ETFs & indices':CAT.Stocks.groups['ETFs & indices']}};delete CAT.Stocks.groups['ETFs & indices'];
CAT.Metals={mkt:'td',groups:{'Metals & commodities':CAT.Forex.groups['Metals & commodities']}};delete CAT.Forex.groups['Metals & commodities'];
PRE.td=['Stocks','ETFs','Forex','Metals'].flatMap(flat);
const CLS={All:{ico:'🌐',col:'#8b5cf6',d:'Everything in one place'},Crypto:{ico:'₿',col:'#f59e0b',d:'Digital assets via Binance'},Stocks:{ico:'📈',col:'#3b82f6',d:'US shares'},ETFs:{ico:'🧺',col:'#14b8a6',d:'Funds &amp; indices'},Forex:{ico:'💱',col:'#22c55e',d:'Currency pairs'},Metals:{ico:'🥇',col:'#eab308',d:'Gold, silver, oil (plan-dependent)'}};
const NM=Object.fromEntries("BTC=Bitcoin|ETH=Ethereum|BNB=BNB|SOL=Solana|XRP=XRP Ripple|ADA=Cardano|DOGE=Dogecoin|TRX=TRON|AVAX=Avalanche|LINK=Chainlink|DOT=Polkadot|TON=Toncoin|LTC=Litecoin|BCH=Bitcoin Cash|XLM=Stellar|ATOM=Cosmos|ETC=Ethereum Classic|HBAR=Hedera|NEAR=NEAR Protocol|APT=Aptos|SUI=Sui|SEI=Sei|ALGO=Algorand|ICP=Internet Computer|FIL=Filecoin|VET=VeChain|EGLD=MultiversX|FLOW=Flow|KAVA=Kava|XTZ=Tezos|EOS=EOS|NEO=Neo|ZIL=Zilliqa|KAS=Kaspa|TIA=Celestia|INJ=Injective|ARB=Arbitrum|OP=Optimism|POL=Polygon|STRK=Starknet|IMX=Immutable|MANTA=Manta Network|METIS=Metis|ZK=ZKsync|UNI=Uniswap|AAVE=Aave|MKR=Maker|CRV=Curve|SNX=Synthetix|LDO=Lido DAO|COMP=Compound|SUSHI=SushiSwap|1INCH=1inch|DYDX=dYdX|PENDLE=Pendle|RUNE=THORChain|GMX=GMX|CAKE=PancakeSwap|JUP=Jupiter|ENA=Ethena|ONDO=Ondo|FET=Fetch.ai|RENDER=Render|TAO=Bittensor|WLD=Worldcoin|GRT=The Graph|AR=Arweave|OCEAN=Ocean Protocol|AKT=Akash|ARKM=Arkham|IO=io.net|PYTH=Pyth Network|API3=API3|BAND=Band Protocol|QNT=Quant|THETA=Theta|ANKR=Ankr|SHIB=Shiba Inu|PEPE=Pepe|WIF=dogwifhat|BONK=Bonk|FLOKI=Floki|TRUMP=Official Trump|PENGU=Pudgy Penguins|SAND=The Sandbox|MANA=Decentraland|AXS=Axie Infinity|GALA=Gala|ENJ=Enjin|APE=ApeCoin|CHZ=Chiliz|PIXEL=Pixels|BEAM=Beam|AAPL=Apple|MSFT=Microsoft|NVDA=NVIDIA|GOOGL=Alphabet Google|AMZN=Amazon|META=Meta Facebook|TSLA=Tesla|AVGO=Broadcom|ORCL=Oracle|ADBE=Adobe|CRM=Salesforce|NFLX=Netflix|AMD=AMD|INTC=Intel|CSCO=Cisco|QCOM=Qualcomm|TXN=Texas Instruments|IBM=IBM|NOW=ServiceNow|INTU=Intuit|AMAT=Applied Materials|MU=Micron|LRCX=Lam Research|KLAC=KLA|PANW=Palo Alto Networks|SNPS=Synopsys|CDNS=Cadence|SNOW=Snowflake|PLTR=Palantir|DDOG=Datadog|NET=Cloudflare|CRWD=CrowdStrike|ZS=Zscaler|MDB=MongoDB|SHOP=Shopify|UBER=Uber|ABNB=Airbnb|WDAY=Workday|TEAM=Atlassian|HUBS=HubSpot|TWLO=Twilio|DOCU=DocuSign|OKTA=Okta|U=Unity|RBLX=Roblox|TSM=TSMC|ASML=ASML|ARM=Arm Holdings|MRVL=Marvell|ON=onsemi|NXPI=NXP|ADI=Analog Devices|SMCI=Super Micro|DELL=Dell|HPQ=HP|WDC=Western Digital|STX=Seagate|ANET=Arista|JPM=JPMorgan|BAC=Bank of America|WFC=Wells Fargo|C=Citigroup|GS=Goldman Sachs|MS=Morgan Stanley|BLK=BlackRock|SCHW=Schwab|AXP=American Express|V=Visa|MA=Mastercard|PYPL=PayPal|COF=Capital One|USB=U.S. Bancorp|PNC=PNC|BRK.B=Berkshire Hathaway|SPGI=S&P Global|MCO=Moody's|COIN=Coinbase|HOOD=Robinhood|SOFI=SoFi|UNH=UnitedHealth|JNJ=Johnson & Johnson|LLY=Eli Lilly|PFE=Pfizer|MRK=Merck|ABBV=AbbVie|TMO=Thermo Fisher|ABT=Abbott|DHR=Danaher|BMY=Bristol Myers|AMGN=Amgen|GILD=Gilead|CVS=CVS Health|ISRG=Intuitive Surgical|VRTX=Vertex|REGN=Regeneron|MRNA=Moderna|WMT=Walmart|COST=Costco|HD=Home Depot|LOW=Lowe's|TGT=Target|NKE=Nike|SBUX=Starbucks|MCD=McDonald's|KO=Coca-Cola|PEP=PepsiCo|PG=Procter & Gamble|DIS=Disney|CMG=Chipotle|LULU=Lululemon|TJX=TJX|BKNG=Booking|MAR=Marriott|F=Ford|GM=General Motors|XOM=Exxon Mobil|CVX=Chevron|COP=ConocoPhillips|SLB=Schlumberger|OXY=Occidental|EOG=EOG Resources|BA=Boeing|CAT=Caterpillar|DE=Deere|GE=GE Aerospace|HON=Honeywell|LMT=Lockheed Martin|RTX=RTX Raytheon|UPS=UPS|FDX=FedEx|UNP=Union Pacific|MMM=3M|T=AT&T|VZ=Verizon|TMUS=T-Mobile|CMCSA=Comcast|WBD=Warner Bros. Discovery|SPOT=Spotify|SPY=S&P 500 ETF|QQQ=Nasdaq-100 ETF|DIA=Dow Jones ETF|IWM=Russell 2000 ETF|VTI=Total US Market|VOO=Vanguard S&P 500|VGT=Vanguard Tech|XLF=Financials Sector|XLE=Energy Sector|XLK=Technology Sector|XLV=Health Care Sector|ARKK=ARK Innovation|GLD=Gold ETF|SLV=Silver ETF|TLT=20+ Yr Treasury|HYG=High Yield Bonds|EEM=Emerging Markets|EFA=Developed ex-US|VXX=Volatility ETN|SOXX=Semiconductors ETF|SMH=Semiconductor ETF|XAU/USD=Gold|XAG/USD=Silver|WTI/USD=Crude Oil WTI".split("|").map(x=>x.split("=")));
const CUR={EUR:'Euro',USD:'US Dollar',GBP:'British Pound',JPY:'Japanese Yen',CHF:'Swiss Franc',AUD:'Australian Dollar',CAD:'Canadian Dollar',NZD:'New Zealand Dollar',SGD:'Singapore Dollar',HKD:'Hong Kong Dollar',MXN:'Mexican Peso',ZAR:'South African Rand',TRY:'Turkish Lira',PHP:'Philippine Peso',CNY:'Chinese Yuan',INR:'Indian Rupee',SEK:'Swedish Krona',NOK:'Norwegian Krone'};
const nameOf=x=>{const b=x.replace(/USDT$/,'');if(NM[x])return NM[x];if(b!=x&&NM[b])return NM[b];const m=x.match(/^([A-Z]{3})\/([A-Z]{3})$/);return m&&CUR[m[1]]&&CUR[m[2]]?CUR[m[1]]+' / '+CUR[m[2]]:''};
const disp=(x,k)=>k=='Crypto'?x.replace(/USDT$/,''):x;
const scr=(t,q,nm)=>{t=t.toLowerCase();return t==q?0:t.startsWith(q)?1:nm&&t.split(/[^a-z0-9]+/).some(w=>w.startsWith(q))?2:t.includes(q)?3:9};
function search(raw){const q=raw.trim().toLowerCase();if(!q)return[];const out=[],seen=new Set();
 for(const k of Object.keys(CAT)){const arr=k=='Crypto'?[...new Set([...flat(k),...(window._b||[])])]:flat(k);
  for(const x of arr){if(seen.has(k+x))continue;seen.add(k+x);const d=disp(x,k),n=nameOf(x),sc=Math.min(scr(d,q),scr(x,q),scr(n,q,1));if(sc<9)out.push({x,k,d,n,sc})}}
 return out.sort((a,b)=>a.sc-b.sc||a.d.length-b.d.length).slice(0,80)}
function resolveSym(){const raw=$('#sym').value.trim();if(!raw)return;const up=raw.toUpperCase(),live=window._b||[],
 k=Object.keys(CAT).find(c=>flat(c).includes(up))||(live.includes(up)?'Crypto':null);
 if(k){$('#sym').value=up;if($('#mkt').value!=CAT[k].mkt){$('#mkt').value=CAT[k].mkt;presets()}if(bt0!='All')bt0=k;browse();return}
 const r=search(raw)[0];if(r&&r.sc<=2){$('#sym').value=r.x;qf='';if($('#mkt').value!=CAT[r.k].mkt){$('#mkt').value=CAT[r.k].mkt;presets()}if(bt0!='All')bt0=r.k;browse()}}
