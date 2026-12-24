# NEXORA HQ

**NEXORA** is an international digital product company in formation, focused initially on English-speaking customers and the US market.

Our goal is to research real customer problems and build useful digital products: downloadable resources, lightweight apps, and practical AI tools.

## Product divisions

- **NEXORA Digital** — guides, templates, planners, and other downloadable products.
- **NEXORA Apps** — focused web apps, calculators, and useful online tools.
- **NEXORA AI** — practical AI-powered tools and assistants.
- **NEXORA Studio** — research, experiments, and product development.
- **NEXORA HQ** — this central repository and company workspace.

## Principles

1. Start with a real customer problem, not an arbitrary product idea.
2. Validate demand before investing significant time or money.
3. Keep the initial operating budget at **$0**; use free tiers where practical.
4. Prefer simple, maintainable, mobile-friendly solutions.
5. Never claim a feature, integration, sale, or test exists unless verified.
6. Require owner approval for spending, publishing, legal commitments, and financial actions.
7. Protect customer data, credentials, and API keys.

## Repository map

| Path | Purpose |
| --- | --- |
| `docs/` | Strategy, architecture, and operating process |
| `products/` | Product briefs and catalog |
| `apps/` | Application projects |
| `ai-agents/` | Agent roles and workflow specifications |
| `infrastructure/` | Hosting and deployment notes |
| `website/` | Main website and public product pages |

## Current status

The public NEXORA website is hosted on Cloudflare Workers. The website portfolio includes browser-based products at different maturity levels: QuoteMaker, Invoice Control, NEXORA Wedding, and **NEXORA Trading Intelligence**. Trading Intelligence is a free, read-only research beta with embedded NASDAQ-100 / global-market TradingView widget, Binance Spot scanning and heatmap, closed-candle indicators, rule-based market-structure context, strategy-condition comparison, and a baseline historical backtest. Its crypto calculations use public Binance Spot data; index widgets are third-party visualizations and are not independently validated by NEXORA. It is not a validated trading system and does not execute trades. The other apps remain early browser-based products; data stays in the user's browser unless a product page explicitly says otherwise. No payment processing, paid accounts, or automated customer delivery is claimed. GitHub CI checks pass for the current Trading Intelligence, QuoteMaker, Invoice Control, and Wedding code, but this does not prove that the latest Cloudflare deployment or third-party widgets have passed live browser QA.

## Getting started

Read [the project overview](docs/OVERVIEW.md), then review [the operating workflow](docs/WORKFLOW.md).

## License

The MIT License applies to code and documentation unless a file states otherwise. Third-party assets and services remain subject to their own terms.
