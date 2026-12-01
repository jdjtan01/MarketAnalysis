# Market Analyzer

A static, no-backend web app that reads market data for crypto, stocks, ETFs and forex, runs a set of technical indicators on several timeframes, and turns them into a transparent bias report.

> Educational only, not financial advice. Indicators lag and often disagree in ranging markets.

*(Add a screenshot here: save it as `assets/screenshot.png` and reference it with `![Market Analyzer](assets/screenshot.png)`.)*

## Features
- Choose a market (All, Crypto, Stocks, ETFs, Forex, Metals), search by ticker or name (`NVDA`, `nvidia`, `bitcoin`, `peso`) and analyze 5m, 15m, 1h, 4h, 1D and 1W.
- Indicators: EMA 20/50/200, MACD, ADX/DI, RSI, Stochastic RSI, Stochastic, CCI, Williams %R, Bollinger Bands, ATR, OBV, MFI.
- Report: overall bias with gauge, per-timeframe scores (pinned while you scroll), an indicator heatmap, strongest signals, ATR and swing levels, a backtest with fees and an equity curve, charts with RSI/MACD/StochRSI panels.
- Compare symbols, scan your saved watchlist, bias-change alerts, shareable links, Markdown export and PNG snapshot.
- Light and dark themes, keyboard navigation, and adjustable category weights.

## Run it
Open `index.html` in a browser, or serve the folder (`python3 -m http.server`) and visit `http://localhost:8000`.

## Deploy on GitHub Pages
1. Push this folder to a GitHub repository (branch `main`).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Each push runs the tests and deploys the site. For link previews, set the full URL in the `og:image` tag in `index.html`.

## Data sources
| Market | Source | Key needed |
|---|---|---|
| Crypto | Binance public market data, with Kraken as an automatic fallback | No |
| Stocks, ETFs, forex, metals | [Twelve Data](https://twelvedata.com) | Yes, free tier (about 8 requests/minute) |

The Twelve Data key is pasted in the app and stored only in your browser's `localStorage`. Never commit a key to the repository.

## How scoring works
Each indicator votes from -1 (bearish) to +1 (bullish). Votes are averaged per category (trend 40%, momentum 30%, volume 20%, volatility 10%, adjustable in the app), then timeframes are combined with higher timeframes weighted more. When ADX is 25 or higher, oscillator extremes that go against the trend count half. The in-app "How scoring works" panel lists every rule.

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
tests/              unit tests (node --test)
```
Scripts are plain files loaded in order, so there is no build step.

## Tests
`node --test` (Node 20+). The indicator math was also cross-checked against pandas reference implementations and the RSI against a published worked example.

## Known limits
- Free data tiers are rate limited and some regions block Binance.
- The backtest is long-only, ignores everything except the fee you set, and says little with few trades.
- Symbol and name lists are static, so delisted or renamed assets can appear.

## License
MIT
