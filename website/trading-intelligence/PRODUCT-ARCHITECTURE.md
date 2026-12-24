# NEXORA Trading Intelligence — Product Architecture

Status: the free, read-only research beta is implemented in the repository. Current implementation includes an embedded TradingView Symbol Overview widget for NASDAQ-100 and selected global markets; Binance Spot scanning and crypto heatmap; EMA/RSI/ATR calculations; confirmed market-structure context; simplified SCALPING / SMART MONEY / IPDA comparison; a cost-aware EMA20/EMA50 baseline backtest; local watchlist/preferences; CSV exports; privacy/terms disclosures; and GitHub Actions validation. The roadmap below describes future extensions, not existing features.

## Current implementation boundaries

- NDX, SPX, DJI, DXY, gold and oil are displayed in an embedded third-party TradingView Symbol Overview widget inside the terminal (no page redirect). They are not independently ingested or calculated by NEXORA, and are not inputs to the crypto strategy-context engines. Quote delays, exchange entitlements and availability are controlled by TradingView and the underlying venues; do not treat the widget as a verified execution feed.
- Indicator, structure and baseline backtest calculations use public Binance Spot candles only.
- Strategy labels are descriptive heuristics; the baseline EMA crossover is a research example, not a validated strategy.
- Accounts, cloud-synced personal settings, subscriptions, alerts, private exchange connectivity and order execution are not implemented.
- Cloudflare publication and real-device browser QA must be confirmed separately from GitHub CI.

## Product goal

Build a multi-market, multi-strategy research workspace. The product explains which market conditions are present and why; it must not promise profitable signals or place trades.

Primary market: NASDAQ-100. Other planned markets: S&P 500, Dow Jones, DXY, Gold, Oil, and crypto. Each instrument must show its actual data source, exchange/session, timestamp, and whether quotes are delayed. Never label QQQ ETF data as NDX index data.

## Product modes

### Guest / Free
- Open market dashboard without registration.
- View supported market quotes and charts.
- Use standard presets for SMART MONEY, SCALPING, and IPDA/ICT.
- Compare strategy conditions with clear explanations.
- Save a small number of preferences locally in the browser.
- No exchange account connection, wallet connection, or trading permissions.

### Personal workspace (account)
- Secure sign-in and cloud-synced settings across devices.
- Watchlists, preferred markets, timeframes, layouts, and saved strategy profiles.
- Notification preferences and alert history.
- Export/import personal settings.
- Account data export and account deletion controls.

### Pro / paid personalization (later)
- Custom strategy parameters and user-defined filters.
- Multiple saved profiles per strategy and market.
- Advanced multi-strategy comparison and configurable alerts.
- Extended historical analysis and backtesting, subject to data availability.
- No paid tier should imply guaranteed accuracy, profit, or privileged exchange access.

Do not implement payment collection until seller-country eligibility, payout route, fees, refunds, tax obligations, and provider terms are verified for a Kazakhstan-based seller. Keep the product useful in free mode meanwhile.

## Is a personal account required?

Not for the first version of personalization:
- Anonymous users can save preferences in browser storage on that device.
- An account becomes necessary when users need cloud backup, cross-device sync, paid entitlements, or account-level alert delivery.
- A paid subscription requires an account so entitlements can be checked securely on the server. Never trust a browser-only isPro flag.

Recommended account approach when ready:
- Cloudflare Worker API + D1 database.
- Passwordless email sign-in (short-lived, single-use verification links or codes); do not store plaintext passwords.
- Secure, HttpOnly, SameSite cookies; CSRF protection; rate limits; session expiry and revocation.
- Store only necessary profile and entitlement data. Keep API secrets in server-side environment secrets, never in frontend code.
- Payment provider webhooks update entitlements server-side. Verify webhook signatures and make processing idempotent.
- Users can export/delete their profile. Do not collect exchange credentials.

## Strategy engines

Each strategy is a separate, testable module with the same input/output contract. A strategy returns observations, conditions met/not met, timeframe, invalidation level where objectively calculable, and a plain-language explanation. It must not manufacture a signal when conditions are incomplete.

### SMART MONEY
Candidate components:
- Swing structure and BOS/CHoCH.
- Liquidity pools and prior highs/lows.
- Sweep detection with explicit wick/close rules.
- Fair Value Gap detection.
- Order-block candidates with documented candle rules.
- Confluence display: show each condition separately rather than hiding them in an opaque score.

### SCALPING
Candidate components:
- EMA 9/21 and configurable moving averages.
- RSI and ATR.
- VWAP only where reliable intraday volume data is available.
- Volume/momentum and volatility filters.
- Spread/liquidity filters when the data source provides them.
- Session/timeframe constraints and explicit cooldown rules.

### IPDA / ICT
Candidate components:
- Dealing range and premium/discount.
- Previous day/week highs and lows.
- FVG / imbalance and other selected PD arrays.
- Liquidity pools and session windows/killzones.
- All concepts must be defined as measurable rules in code; avoid presenting subjective chart interpretation as objective fact.

### Strategy comparison
For the same instrument and timeframe, display:
- What each engine detected.
- Which conditions agree and which conflict.
- Missing data and reasons for no setup.
- Historical performance only after a reproducible backtest.
Do not invent a consensus percentage or confidence score before calibration and out-of-sample validation.

## Market data plan

- Crypto: public exchange endpoints can support an initial read-only feed, subject to regional availability, CORS, and rate limits.
- NASDAQ-100 and other indices: do not imply Binance provides these quotes. Start with a clearly labelled chart/embed or a vetted public data source. If only QQQ is available, label it as the QQQ ETF proxy, not NDX.
- For strategy calculations, use OHLCV candles from a source whose terms permit the intended use. Record symbol mapping, timezone, session calendar, quote currency, update time, and delay.
- Build a provider adapter so the UI and strategies do not depend on one vendor.
- Display stale-data warnings and disable calculations when required candles are missing.
- Do not scrape websites or bypass paywalls/rate limits. Do not claim real-time data unless the provider contract and feed support it.

## Backtesting and quality controls

- Include fees, spread, slippage, session rules, and realistic order execution assumptions.
- Avoid look-ahead bias, survivorship bias, and tuning on the test period.
- Separate in-sample, validation, and out-of-sample periods; use walk-forward checks.
- Report sample size, period, market, timeframe, assumptions, drawdown, and limitations alongside results.
- Unit-test indicator calculations and strategy rules against known candle fixtures.
- A backtest is historical research, not a forecast or guarantee.

## Suggested information architecture

1. Markets — instrument selector, quote status, chart, timeframe.
2. Strategy Lab — SMART MONEY / SCALPING / IPDA tabs and settings.
3. Compare — side-by-side conditions and agreement/conflict.
4. Watchlist — saved instruments.
5. Alerts — user-defined conditions and delivery preferences.
6. My Workspace — saved layouts and profiles.
7. Account & Plan — only after secure authentication exists.

## Delivery roadmap (zero-budget first)

### Phase 1 — Foundations
- Preserve the existing working Binance read-only scanner.
- Add a market/provider abstraction and quote metadata.
- Add local-only preferences and watchlist.
- Build the strategy settings interface with documented defaults.

### Phase 2 — Real strategy calculations
- Add historical candles for the first supported instruments.
- Implement indicator utilities and strategy modules separately.
- Add transparent condition explanations and automated tests.
- Add comparison view; no unvalidated predictive score.

### Phase 3 — NASDAQ and other markets
- Validate a free data path for NDX and clearly disclose delay/limitations.
- Add SPX, DJI, DXY, Gold, and Oil only when reliable source coverage exists.
- Use ETF proxies only with explicit labels.

### Phase 4 — Accounts
- Add passwordless accounts, secure sessions, D1-backed profile sync, privacy controls.
- Keep guest mode available.

### Phase 5 — Paid personalization
- Define plan limits and benefits from actual operating costs.
- Verify a payment provider that supports a Kazakhstan-based seller and payout to a Kazakhstan bank account.
- Add server-side entitlements and signed payment webhooks.
- Launch paid plans only after end-to-end payment, refund, and access tests.

## Non-negotiable principles

- Zero-budget development until the owner explicitly chooses otherwise.
- No automatic trading, no custody, no wallet or exchange API keys.
- No fabricated quotes, signals, performance, or feature availability.
- Clear data-source and delay labels.
- Privacy by minimization: collect only what is needed.
- The free product must remain useful; paid features add customization and convenience, not false promises.
