# NEXORA Trading Intelligence

A free, read-only crypto market scanner MVP.

## Current functionality
- Loads public Binance Spot 24-hour ticker data.
- Displays BTC/USDT and ETH/USDT prices and 24-hour percentage changes.
- Scans the 100 highest-quote-volume USDT spot pairs.
- Sorts by quote volume, largest gain, or largest decline.
- Filters by asset symbol.
- Refreshes automatically every 60 seconds.

## Privacy and safety
- No exchange login, API key, wallet connection, or trading permission is requested.
- No orders are placed and no funds are accessed.
- Data is requested directly from Binance public market endpoints in the visitor's browser.
- No personal data is intentionally collected by this page.

## Known limitations
- The crypto scanner and indicator calculations use Binance Spot public data. A separate NASDAQ-100 constituents heatmap is embedded from TradingView; it is a third-party visual widget, not a NEXORA-calculated data feed. Other equities, indices, forex, gold, and oil are not yet independently analysed.\n- The 24-hour ticker statistics are rolling-window values, not calendar-day values. The Binance crypto heatmap is not an order-book liquidity map, order-flow map, or market-cap map. NASDAQ-100 tile values and coverage are supplied by TradingView and may be delayed.\n- A valid exchange response is not a guarantee of zero latency; the UI must show the source timestamp and must not present stale data as live.
- It does not provide order-book depth, liquidation feeds, whale attribution, arbitrage execution, or predictive/guaranteed signals.
- Availability depends on Binance API access and the visitor's network/region.
- It is an informational tool, not investment advice.

## Local preview
Open `index.html` in a modern browser with internet access.

## Cloudflare Pages
If the repository's existing Cloudflare Pages project is configured with `website` as its build output directory, this app is available at `/trading-intelligence/` after a successful deployment. This commit alone does not confirm that Cloudflare has deployed it.

## Next development steps
1. Add technical indicators calculated from public klines (RSI, EMA, ATR) with transparent formulas.
2. Add watchlists saved locally in the browser.
3. Add a configurable alert panel (browser notifications only after user permission).
4. Add tests for data parsing, sorting, empty/error states, and mobile layout.

## Technical indicator engine
- `indicators.js` contains pure, deterministic EMA, RSI (Wilder), and ATR (Wilder) calculations for Binance kline rows.
- The dashboard displays BTC/USDT 1-hour indicators using fully closed candles only; the currently forming candle is excluded.
- A freshness guard labels the snapshot stale when the latest closed candle is older than two hours. Stale values are not labelled as fresh.
- `indicator-tests.html` is a browser-based deterministic test harness. Open it through a static web server; ES modules may not load from a direct `file://` URL.
- Indicator values are descriptive measurements, not buy/sell signals. They are not yet backtested or used by strategy engines.

- Indicator controls support BTC, ETH, BNB, SOL and XRP against USDT, with 15m, 1h, 4h and 1d intervals. Selection is saved locally in the visitor's browser only.
- Freshness limits vary by timeframe (30m, 2h, 8h and 48h respectively); these are display safeguards, not guarantees of exchange availability.
- Automated Node.js unit tests run in GitHub Actions on changes to this product folder.

- The main equity-market visual now includes a TradingView Advanced Chart for `NASDAQ:NDX` (the NASDAQ-100 index itself, not QQQ) and a separate NASDAQ-100 constituents heatmap. Both are third-party visual widgets; neither is an independent NEXORA calculation source.
- A browser-local watchlist lets visitors star markets and filter the scanner to saved symbols. It stores only the selected market symbols in local storage; no account or cloud sync is used.

## Market structure context engine
- market-structure.js calculates confirmed swing highs/lows, close-based structure breaks (BOS/CHoCH), wick-and-close liquidity sweeps, and three-candle Fair Value Gaps.
- Swing pivots are not shown until the configured right-side confirmation candles have closed. The event is timestamped at the confirmation candle, not backdated to the pivot.
- The dashboard uses the same selected Binance Spot symbol and timeframe as the indicator panel, filters out the currently forming candle, and marks stale snapshots.
- These definitions are explicit rule-based heuristics. They are not universal definitions, do not predict outcomes, and are not trade instructions.
- CI runs deterministic unit tests for the structure engine as well as indicator tests and inline dashboard syntax checks.

## Strategy context comparison
- A transparent context panel compares SCALPING (EMA20 relationship, RSI14 momentum band and ATR as a percentage of price), SMART MONEY (directional agreement among recent structure break, liquidity sweep and FVG observations), and IPDA/ICT (price position relative to the midpoint of the latest confirmed swing range).
- These are simplified, documented heuristics. The IPDA/ICT range is a proxy, not a full institutional dealing-range implementation. No entry, exit, target or order is generated.
- Strategy-context rules have deterministic unit tests and share the same closed-candle data snapshot as the structure panel.

- A TradingView global-market board provides external daily views for NASDAQ:NDX, SP:SPX, DJ:DJI, TVC:DXY, OANDA:XAUUSD and TVC:USOIL. These are provider widgets, not NEXORA-verified feeds and not inputs to the Binance-based indicator or structure engines.
- Visitors can export the currently selected market/timeframe's closed Binance candles to CSV locally; no upload or server storage is involved.

## Historical backtest
- The optional baseline research test uses a long-only EMA20/EMA50 crossover. A signal is evaluated only after a candle closes and is executed at the next candle open.
- The model charges a configurable fee and slippage on entry and exit, uses no leverage, and reports a buy-and-hold benchmark, total return, maximum drawdown, trade count, win rate and profit factor.
- The current dashboard preset uses 0.10% fee and 0.05% slippage per side, starting notional of 10,000 quote units, and up to 1,000 most recent candles. This is a simplified simulation: it does not model spread, partial fills, market impact, funding, taxes or exchange-specific fee tiers.
- Backtest results are historical diagnostics, not a forecast or proof of future profitability. Results depend on the selected symbol, timeframe, period and cost assumptions.

## Historical backtest
- The optional baseline research test uses a long-only EMA20/EMA50 crossover. A signal is evaluated only after a candle closes and is executed at the next candle open.
- The model charges a configurable fee and slippage on entry and exit, uses no leverage, and reports a buy-and-hold benchmark, total return, maximum drawdown, trade count, win rate and profit factor.
- The current dashboard preset uses 0.10% fee and 0.05% slippage per side, starting notional of 10,000 quote units, and up to 1,000 most recent candles. This is a simplified simulation: it does not model spread, partial fills, market impact, funding, taxes or exchange-specific fee tiers.
- Backtest results are historical diagnostics, not a forecast or proof of future profitability. Results depend on the selected symbol, timeframe, period and cost assumptions.
