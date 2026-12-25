# TIMANOV Smart Shopping — MVP

A bilingual (English/Russian), mobile-first comparison workspace focused on the **real estimated purchase cost**.

## Current MVP
- Product/model label for a comparison.
- Free-text product search label: users can compare any kind of product rather than being restricted to predefined categories.
- Manually add store offers and product links.
- One-click outbound product searches for Ozon, Wildberries, Yandex Market and DNS (Russia), plus Google Shopping and eBay (international); these open retailer search pages and do not claim to fetch or verify live prices.
- Filter saved offers by store name, minimum/maximum price, seller rating and whether delivery/fees are known; sort by price only when currencies match and all costs are known, or by seller rating.
- Calculate item price + delivery + additional fees/taxes.
- Capture brand, exact model number, variant/configuration, delivery destination, seller rating, delivery estimate, returns/warranty, additional SKU and a user-entered price-check date.
- Clearly label offers as user-entered and not independently verified.
- Show a warning when a price-check date is missing or older than 7 days; do not highlight a lowest-total offer unless all compared prices have recent explicit check dates.
- Warn when delivery or other fees are unknown; display the known subtotal without presenting it as a confirmed final price.
- Sort offers only when currencies match and every offer has complete cost data; show a lowest-total badge only when all costs are known and every offer has the same explicitly entered brand, exact model number and variant.
- Warn when currencies differ instead of comparing unlike totals.
- Browser-local persistence; no account or backend.
- Optional barcode recall lookup through ProductGuru's public read-only API. Shows source-linked authority notices when listed; a missing record is not proof of safety.
- Export/import comparisons as JSON, with file-size, format, currency, cost and URL validation.
- Export a spreadsheet-ready CSV report with product identity, seller, price breakdown, delivery, fees, warranty, destination and price-check date. Unknown delivery/fee values stay blank; text cells are quoted and formula-like text is neutralized to reduce spreadsheet formula injection risk.
- RU/EN interface.

## Store search links

The app builds search links from the user's product query for Ozon, Wildberries, Yandex Market, DNS, Google Shopping and eBay. These are ordinary outbound links to retailer/search pages, not marketplace APIs or scraping. Users must verify the exact model, current price, shipping, seller, stock and terms on the destination site before entering an offer.

## Important data integrity rules
- No fabricated prices, seller ratings, delivery promises, availability or reviews.
- Offers are user-entered and are **not independently verified**.
- A missing fee is not proof that the fee is zero.
- Totals are only directly comparable when currencies match.
- Brand, exact model number and variant/configuration must match before offers receive a lowest-total badge; missing or different identity details disable that badge. Similar names may describe different variants.
- Affiliate links, if introduced later, must be disclosed and must not silently affect ranking.

## Run locally
Open `index.html` in a modern browser. No build step, dependencies, API keys or paid services.

## Remaining release requirements
1. Deploy this folder as a **separate** Cloudflare Pages project (root directory `apps/smart-shopping`; build command empty; output directory `.`). The `_headers` file applies baseline browser security headers when served by Pages. This keeps the existing NEXORA site and Worker untouched. The repository code is ready for that separate static deployment, but the live URL is not created from this repository alone.
2. Run real-device browser checks for mobile layout, form workflows, import/export round trips and barcode lookup. CI currently checks JavaScript parsing and regression guards; it is not a substitute for browser automation.
3. Optional live retailer prices require a provider account/key, a Turnstile site key and a separately deployed server-side Worker. Do not enable until credentials and provider quota are configured; manual entry and store-search links remain the working MVP.
4. Taxes/duties, delivery estimates, seller reputation, returns and warranty are not independently verified or calculated. Keep unknown values visibly unknown.

## External data and attribution

Barcode recall checks use the ProductGuru consumer recall dataset API (`https://myproduct.guru`), licensed CC BY 4.0. The UI links to the issuing authority's notice when a record exists. ProductGuru documents browser CORS access and fair-use limits; the app makes one request only after the user enters a barcode. A clean or missing result is not a safety certification. ProductGuru provides recall notices, not retailer prices or purchase offers.

## Automated checks

GitHub Actions runs dependency-free Node.js regression checks for JavaScript syntax, safe text rendering, import validation and conservative offer ranking when Smart Shopping files change. These checks do not replace real-browser usability testing.

## Live retailer search integration

A separate Cloudflare Worker is deployed at https://timanov-smart-shopping-api.eda123.workers.dev/. The browser UI sends one user-triggered, single-store request to its /search endpoint and uses a public Turnstile site key. The Worker source and deployment configuration are in apps/smart-shopping-api/.

The PriceAPI bearer key and Turnstile secret are intended to be stored only as Cloudflare Worker secrets. Their production presence and a successful end-to-end search have not been independently verified. Do not treat live search as operational until a real request returns valid retailer results. Never put secrets in this repository or browser code.

## Retail data-source constraints
- Ozon Seller API is designed for a seller's own account and requires seller credentials; Ozon describes independent market-wide Statistics API access as a commercial request process.
- Wildberries price endpoints return a seller's own catalog/prices and require a seller API token.
- Yandex Market Partner API is for seller business/campaign data and requires partner access.
- These seller APIs are not treated as public buyer-side search APIs. Do not request seller credentials from ordinary shoppers or claim that marketplace-wide live prices are connected until a permitted source is confirmed.

## Live retailer search adapter status

The frontend and isolated Cloudflare Worker integration are present. The Worker has an allowlisted retailer set, server-side Turnstile verification, an IP rate limit, sanitized results and fail-closed configuration checks. The Worker URL is https://timanov-smart-shopping-api.eda123.workers.dev/.

GitHub Actions validation and the standalone GitHub Pages deployment both passed for the current app commit. This does not prove that PriceAPI credentials, Turnstile secrets or the live provider request work in production. A successful end-to-end retailer search is still required.

## Current limitations
This is a comparison calculator with user-controlled filters, not yet an automatic product search engine. It does not verify seller reputation, warranty terms, returns, stock or prices. It does not place orders or collect payments.
