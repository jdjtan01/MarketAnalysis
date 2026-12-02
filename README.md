# Market Analyzer

A static, no-backend web app that reads market data for crypto, stocks, ETFs and forex, runs a set of technical indicators on several timeframes, and turns them into a transparent bias report.

> Educational only, not financial advice. Indicators lag and often disagree in ranging markets. The score summarizes indicators; it is not a proven predictor (the report includes a "What happened next?" table so you can check it on each asset).

*Screenshot: run the app and save one as `assets/screenshot.png`, then add `![Market Analyzer](assets/screenshot.png)` here.*

## Features
- Choose a market (All, Crypto, Stocks, ETFs, Forex, Metals), search by ticker or name (`NVDA`, `nvidia`, `bitcoin`, `peso`) and analyze 5m, 15m, 1h, 4h, 1D and 1W.
- Indicators: EMA 20/50/200, MACD, ADX/DI, RSI, Stochastic RSI, Stochastic, CCI, Williams %R, Bollinger Bands, ATR, OBV, MFI.
- Report: overall bias gauge, per-timeframe scores (pinned while you scroll), indicator heatmap, strongest signals, ATR and swing levels, charts with RSI/MACD/StochRSI panels, a backtest (fees, equity curve, drawdown, adjustable entry/exit) and a forward-return check.
- Compare symbols, scan your saved watchlist, bias-change alerts, shareable links, Markdown export and PNG snapshot.
- Light/dark themes, keyboard navigation, and adjustable category weights, timeframe weights and label cut-offs.

## Run it
Open `index.html` in a browser, or serve the folder (`python3 -m http.server`) and visit `http://localhost:8000`. The chart library is bundled in `js/vendor/`, so it works offline apart from the data requests.

## Deploy on GitHub Pages
1. Push this folder to a GitHub repository (branch `main`).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Each push runs the tests and deploys. The workflow sets the absolute `og:image` URL for link previews automatically.

## Data sources
| Market | Source | Key needed |
|---|---|---|
| Crypto | Binance public market data, Kraken as automatic fallback (USDT, USDC, USD, BTC, ETH, EUR pairs) | No |
| Stocks, ETFs, forex, metals | [Twelve Data](https://twelvedata.com) | Yes. Free Basic plan: 8 requests/minute, 800/day, US markets, forex and crypto. Metals and non-US markets may need a paid plan. |

The key is pre-filled from `js/default-key.js` (or paste one in the app; it is then kept in your browser's `localStorage`). **Anything committed to a public repository or served on a public site is visible to everyone**, so if the repo or Pages site is public, delete `js/default-key.js` (or add it to `.gitignore`) and enter the key in the app instead, or make the repo private. If a key leaks, generate a new one in your Twelve Data dashboard. Philippine and other non-US stock exchanges are not covered by the free plan.

## How scoring works
Each indicator votes from -1 (bearish) to +1 (bullish). Votes are averaged per category (trend 40%, momentum 30%, volume 20%, volatility 10%), then timeframes are combined with higher timeframes weighted more. When ADX is 25 or higher, oscillator extremes that go against the trend count half. The MACD vote scales with the histogram size relative to ATR. All weights and the Bullish/Strong cut-offs can be changed in the in-app "How scoring works" panel, which also lists every rule.

## Project layout
```
index.html          page markup
css/style.css       styles
js/config.js        constants and helpers
js/indicators.js    indicator math
js/scoring.js       votes and composite score
js/data.js          providers, cache, retries, rate limiting
js/catalog.js       symbol catalog, names and search
js/app.js           UI, report, charts, backtest
js/vendor/          TradingView Lightweight Charts 4.1.3 (Apache-2.0)
tests/              unit tests and an end-to-end test
```
Scripts are plain files loaded in order, so there is no build step.

## Tests
`npm install` then `npm test` (Node 20+). Unit tests cover the indicator math (including a published RSI worked example) and scoring. The end-to-end test drives the page in jsdom with fake data. The indicators were also cross-checked against pandas reference implementations.

## Known limits
- Free data tiers are rate limited and some regions block Binance.
- The backtest is long-only and ignores everything except the fee you set; few trades say little.
- Symbol and name lists are static, so delisted or renamed assets can appear.
- Bias-change alerts only work while the tab stays open.
- Symbol mappings for the Kraken fallback and the Twelve Data metals symbols were checked against documentation, not against live responses.

## Credits
Charts by [TradingView Lightweight Charts™](https://www.tradingview.com/). Data from Binance, Kraken and Twelve Data.

## License
MIT (this project). The bundled charting library keeps its own Apache-2.0 license in `js/vendor/`.
