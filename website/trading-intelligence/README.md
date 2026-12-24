# NEXORA Trading Intelligence

**Status: free, read-only research beta.** This is a working product implementation with automated code tests; it is not a validated trading system or a paid commercial release.

## What is included

### NASDAQ-100 and global markets
- The dashboard currently provides clearly labelled external TradingView links for NASDAQ-100 and its constituents heatmap.
- S&P 500, Dow Jones, DXY, gold and oil do not yet have integrated NEXORA quote panels or calculation feeds.
- Opening an external link takes the user to the provider. NEXORA does not independently verify those quotes or use them in its calculation engines.

### Binance Spot research
- Public Binance Spot data only; no API key or account connection.
- Scanner of up to 100 highest-quote-volume eligible USDT Spot pairs.
- BTC/USDT and ETH/USDT summary cards.
- Sort by quote volume, largest gain or largest decline; search by symbol.
- Crypto heatmap for up to 60 markets: tile colour represents rolling 24-hour price change; tile size is a relative quote-volume band, not market capitalization or order-book liquidity.
- Scanner refreshes every 60 seconds and displays a source timestamp and freshness state.
- Browser-local watchlist; symbols only are stored in local storage.

### Order-book liquidity view
- Current Binance Spot order-book depth is requested for the same selected symbol as the candle chart.
- Bid and ask levels are overlaid on the local candlestick chart, with a relative-size bar for each displayed level.
- A rolling, browser-memory-only history view accumulates snapshots while the page remains open (up to 15 minutes; refresh starts a new history).
- This is order-book depth, not a liquidation heatmap, historical exchange-wide liquidity map, footprint chart or prediction of future price movement. Orders can be cancelled or changed.

### Technical indicators
- EMA 20, RSI 14 and ATR 14 from Binance klines.
- Markets: BTC, ETH, BNB, SOL and XRP against USDT.
- Timeframes: 15m, 1h, 4h and 1d.
- Calculations use closed candles only. Freshness limits vary by timeframe and stale snapshots are marked.
- EMA uses an SMA seed and standard exponential smoothing; RSI and ATR use Wilder smoothing. ATR seeds from the first candle's high-low range.

### Market structure and strategy context
- Confirmed swing highs and lows with a 3-left / 3-right confirmation window.
- Close-based structure breaks (BOS/CHoCH), wick-through-and-close-back liquidity sweeps, and three-candle FVG observations.
- Swing events are timestamped when confirmation is available; pivots are not backdated as if they were known earlier.
- Strategy comparison cards summarize simplified SCALPING, SMART MONEY and IPDA/ICT conditions. IPDA premium/discount is a midpoint proxy using the latest confirmed swing high and low.
- These are explicit heuristics, not universal definitions, validated strategies or buy/sell signals.

### Historical backtest
- Baseline long-only EMA 20 / EMA 50 crossover research simulation.
- Signals are confirmed at candle close and executed at the next candle open.
- Default assumptions: 10,000 quote units starting capital, 0.10% fee and 0.05% slippage per side, no leverage, up to 1,000 most recent closed candles.
- Reports strategy return, buy-and-hold benchmark, maximum drawdown, trade count, win rate and profit factor.
- Trade and closed-candle CSV exports are generated locally in the browser.

## Privacy and safety
- No exchange login, API key, wallet connection, trading permission or private portfolio data.
- No orders are placed and no funds are accessed.
- Watchlist and indicator preferences stay in browser local storage.
- CSV exports are generated locally; no upload or NEXORA database storage.
- TradingView widgets load third-party scripts and are subject to TradingView's own privacy policy and data entitlements.
- Market data and backtests are informational only. They are not investment advice or a guarantee of results.

## Automated validation
GitHub Actions runs deterministic tests for indicator formulas, market-structure events, strategy-context classifications and backtest execution/cost handling, plus syntax checks for the dashboard's inline JavaScript. The current suite contains 41 unit tests.

## Known limitations — not yet a paid release
- NDX is currently available only through an external TradingView link; SPX, DJI, DXY, gold and oil are not yet integrated. NEXORA does not yet have independent, entitlement-verified calculation feeds for these instruments.
- The calculation engines currently operate on Binance Spot crypto candles only.
- No Coinglass-style liquidation heatmap, order-flow/footprint engine, historical exchange-wide liquidity archive, derivatives liquidation feed or whale attribution.
- The strategy cards are simplified context heuristics; the EMA crossover is a baseline backtest, not a proven profitable strategy. The backtest does not model spread, market impact, partial fills, funding, taxes or exchange-specific fee tiers.
- No user accounts, cloud sync, paid personalization, subscription billing, push alerts or trade execution.
- A successful GitHub test run does not prove that the Cloudflare deployment or third-party widgets have loaded in a real browser. Live deployment and mobile browser QA remain to be confirmed.

## Local preview
From this directory, run a static server (for example `python -m http.server 8000`) and open `http://localhost:8000/`. Do not open the page directly with `file://`; ES module imports require HTTP.

## Deployment
The repository's `wrangler.toml` serves static assets from `website`, so the expected route after a successful Cloudflare deployment is `/trading-intelligence/`. This repository change alone does not confirm that Cloudflare has published the latest commit.

## Architecture
See [PRODUCT-ARCHITECTURE.md](./PRODUCT-ARCHITECTURE.md) for the longer-term account, market-data and commercial roadmap.
