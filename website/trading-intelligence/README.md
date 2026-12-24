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
- This MVP uses Binance Spot public data only.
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
