# NEXORA Trading Intelligence — Product Architecture

## Product decision: free for everyone

NEXORA Trading Intelligence is a permanently free, public, read-only market research terminal. No subscriptions, paid tiers, feature paywalls, registration requirement, or payment collection. Every feature shipped in this product is available to every visitor.

The owner's operating constraint is also zero budget: use free hosting tiers and public data sources where possible. Do not enable paid APIs, usage-based services, automatic top-ups, paid infrastructure or any action that can create a bill without explicit owner approval. If a free provider is unavailable, show a clear unavailable/stale state; never fabricate data.

## Current implementation

- Embedded TradingView Symbol Overview for NDX, SPX, DJI, DXY, gold and crude oil. This is a third-party widget, not a NEXORA-owned verified feed. Delays, exchange entitlements and availability depend on TradingView and the underlying venues.
- Binance public Spot scanner and crypto heatmap.
- Local candlestick charts for BTC, ETH, BNB, SOL and XRP, with supported intervals 15m, 1h, 4h and 1d.
- Binance Spot order-book depth overlay and short rolling browser-memory history. This is not a Coinglass liquidation heatmap.
- EMA20, RSI14 and ATR14, calculated from closed candles.
- Confirmed market structure, BOS/CHoCH, liquidity-sweep and FVG observations.
- Simplified SCALPING, SMART MONEY and IPDA/ICT context descriptions.
- Baseline EMA20/EMA50 backtest with execution assumptions and CSV export.
- Browser-local watchlist and indicator preferences.

## Data integrity rules

- Every market panel must identify its source, instrument, timestamp and freshness where available.
- Never label an ETF proxy as the underlying index. NDX is not QQQ.
- Never invent prices, volumes, liquidity, liquidation levels, historical data, strategy results or confidence scores.
- Show a clear unavailable/stale state when a provider fails or data is too old.
- Do not use third-party widget values as execution-grade data.
- Binance Spot order-book depth is not derivatives liquidation data; label it precisely.
- Respect provider terms, rate limits, CORS restrictions and regional availability. Do not scrape around paywalls or access controls.

## Free product experience

- Dashboard opens without registration.
- All implemented charting, scanner, market views, indicators, research tools and exports remain accessible to all visitors.
- Preferences and watchlists are stored locally in the user's browser; no cloud account is required.
- Do not add a Pro/paid mode, premium lock, subscription checkout, payment SDK or billing integration.
- Future features such as more indicators, configurable layouts, more local watchlists, comparison views and educational explanations should be added to the same free product when they can be supported reliably at zero operating cost.
- If a requested feature needs a paid feed or infrastructure, do not quietly activate it. First seek a genuinely free, licensed source; otherwise disclose the limitation and keep the existing product working.

## Quality and safety requirements

- Keep calculations in separate testable modules.
- Use closed candles for indicators and avoid look-ahead bias in structure events and backtests.
- Backtests must disclose period, market, timeframe, fees, slippage, sample size and limitations.
- Do not present heuristic observations as validated trading signals.
- No automatic trading, order placement, wallet connection, custody or exchange credentials.
- No claims of profitability or guaranteed accuracy.
- Preserve mobile usability: the first screen should explain the market state and provide a clear path to charts; advanced tools can remain collapsible.
- Use semantic labels, accessible controls, readable contrast, responsive layouts and clear loading/error states.
- Test data parsing, calculations, stale-data handling, network failures and mobile layouts.

## Privacy

- No account is required.
- No exchange credentials, wallet keys or trading permissions are requested.
- Keep watchlists and preferences in browser storage unless the owner later explicitly approves a privacy-reviewed, free sync design.
- Avoid collecting personal data. Explain third-party widget data handling and link to provider policies.

## Zero-budget delivery roadmap

1. Confirm all current product routes and visible controls work on desktop and mobile.
2. Run the existing automated test suite and fix regressions before adding features.
3. Validate Binance endpoints, CORS, timeouts, rate limits and stale-data behavior in a real browser.
4. Verify the embedded TradingView widget loads and clearly label its third-party data limitations.
5. Improve the liquidity visualization only with actual exchange data; do not imply liquidation levels without a suitable licensed feed.
6. Add additional free research tools only when data quality, calculations and automated tests are in place.
7. Confirm Cloudflare deployment independently of GitHub commits and CI.

## Non-negotiable principles

- Free for everyone; no paid tiers or paywalls.
- Zero owner spending unless the owner explicitly changes this decision.
- No fabricated data or misleading market labels.
- Transparent sources, timestamps, delays and limitations.
- Read-only by design; no trading or custody.
- Privacy by minimization.
- Quality and reliability take priority over a long feature list.
