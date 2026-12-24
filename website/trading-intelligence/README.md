# NEXORA Trading Intelligence

**Public promise: free for everyone.** No subscriptions, paid tiers, registration wall, API keys, or trading permissions. The product is a read-only market research terminal. Free access is the permanent product direction, not a time-limited trial.

## Current features

### Global markets
- Embedded TradingView Symbol Overview for NASDAQ-100 (NDX), S&P 500 (SPX), Dow Jones (DJI), US Dollar Index (DXY), gold and crude oil.
- The widget is a third-party source. Availability, delays, exchange entitlements and display are controlled by TradingView and the underlying venues. These quotes are not independently ingested by NEXORA and are not execution-grade data.

### Binance Spot market overview
- Public Binance Spot endpoints; no exchange account or API key.
- Scanner of up to 100 eligible USDT Spot pairs, refreshed every 60 seconds.
- BTC/USDT and ETH/USDT overview cards.
- Search, sorting, and browser-local watchlist.
- Crypto heatmap for up to 60 markets. Colour represents rolling 24-hour price change; tile area is a relative quote-volume band, not market capitalization or order-book liquidity.
- Source timestamps and freshness warnings; unavailable or stale data is not replaced with fabricated values.

### Charts and liquidity
- Local candlestick chart for BTC, ETH, BNB, SOL and XRP against USDT, with 15m, 1h, 4h and 1d intervals.
- Binance Spot order-book depth overlay for the selected symbol.
- Rolling browser-memory history of order-book snapshots (up to 15 minutes while the page remains open).
- This is order-book depth, not a Coinglass liquidation heatmap, historical exchange-wide liquidity archive, footprint chart or prediction. Orders can be cancelled or changed.

### Indicators and market structure
- EMA 20, RSI 14 and ATR 14 calculated from closed Binance candles.
- Confirmed swing highs/lows, close-based BOS/CHoCH, liquidity-sweep observations and three-candle FVG observations.
- Simplified SCALPING, SMART MONEY and IPDA/ICT context descriptions.
- These are transparent heuristics, not universal definitions, validated strategies or buy/sell signals.

### Backtesting
- Baseline long-only EMA 20 / EMA 50 crossover research simulation.
- Signals confirmed at candle close and executed at the next candle open.
- Fees and slippage assumptions are configurable in the research model; no leverage.
- Reports returns, buy-and-hold benchmark, drawdown, trade count, win rate and profit factor; local CSV export.
- Historical results do not predict future performance.

## Free-access commitment
- All features shipped in this product are available to every visitor without payment.
- No paid plan, premium lock, subscription billing or feature paywall is part of the product.
- No account is required. Preferences and watchlists stay in the user's browser.
- Future improvements must preserve free access. Do not add paid tiers or payment collection unless the owner explicitly changes this product decision.
- Keep infrastructure on free tiers and public data sources where possible. Never enable paid APIs, usage-based services, automatic top-ups or billable infrastructure without explicit owner approval.
- A third-party data provider may impose its own access limits or delays; NEXORA must disclose those limits rather than promise data it cannot legally or technically provide.

## Privacy and safety
- No exchange login, API key, wallet connection, trading permission or private portfolio data.
- No orders are placed and no funds are accessed.
- Watchlist and indicator preferences stay in browser local storage.
- CSV exports are generated locally; no upload or NEXORA database storage.
- TradingView widgets load third-party scripts and are subject to TradingView's privacy policy and data entitlements.
- Market data and backtests are informational only, not investment advice or a guarantee of results.

## Quality gates and known limitations
- Automated unit tests cover indicator formulas, market-structure events, strategy-context classifications and backtest execution/cost handling; the current documented suite contains 41 tests. A successful test run must be confirmed from an actual GitHub Actions run before claiming CI passed.
- NDX, SPX, DJI, DXY, gold and oil use the embedded third-party TradingView widget, not a NEXORA-owned verified feed.
- Crypto calculation engines use Binance Spot candles only.
- No Coinglass-style liquidation heatmap, derivatives liquidation feed, whale attribution, trade execution, cloud accounts, cloud sync or push alerts.
- Strategy cards are simplified context heuristics; the EMA crossover is a baseline research backtest, not a proven profitable strategy. The backtest does not model every real-world execution cost or market impact.
- GitHub code changes do not prove that Cloudflare has published the latest commit. Deployment and real-device mobile QA must be confirmed separately.

## Local preview
From this directory, run `python -m http.server 8000` and open `http://localhost:8000/`. Do not open the page directly with `file://`; ES module imports require HTTP.

## Deployment
The repository's `wrangler.toml` serves static assets from `website`, so the expected route after deployment is `/trading-intelligence/`. A repository commit alone does not confirm Cloudflare publication.

See [PRODUCT-ARCHITECTURE.md](./PRODUCT-ARCHITECTURE.md) for product boundaries and the free-first quality roadmap.
