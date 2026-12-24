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
- This MVP uses Binance Spot public data only. The heatmap is crypto-only; it does not yet include NASDAQ-100, equities, indices, forex, gold, or oil.\n- The 24-hour ticker statistics are rolling-window values, not calendar-day values. The heatmap is not an order-book liquidity map, order-flow map, or market-cap map.\n- A valid exchange response is not a guarantee of zero latency; the UI must show the source timestamp and must not present stale data as live.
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
