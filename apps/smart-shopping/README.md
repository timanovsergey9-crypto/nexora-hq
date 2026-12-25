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

## Candidate for live retailer prices (not connected yet)

PriceAPI documents a buyer-side search endpoint for Ozon, Wildberries, Yandex Market, DNS and other Russian/international stores. Its published free allowance is 1,000 successful responses in the first month after email verification and 100 per month afterward; a paid plan is optional once the free quota is exhausted. Search results consume quota by result count (one response per 10 products), so a broad multi-store search can use the allowance quickly. The provider requires a bearer API key and explicitly says not to put that key in browser code.

Integration decision:
- Treat PriceAPI as a candidate, not an active data source. No account or API key has been created or connected.
- Do not place a provider key in `index.html`, browser storage, public GitHub files or query-string URLs.
- A secure server-side proxy is required before connecting it; the proxy must keep the key as a server secret, validate allowed store domains and queries, limit request volume, and return provider cost and checked_at metadata.
- Search should be user-triggered and single-store by default; show the quota cost before expanding to more stores. Never silently consume credits.
- Keep the existing manual-entry and outbound-search workflow available if the provider is unavailable or the free quota is exhausted.

Provider documentation: https://priceapi.ru/docs (authorization, search endpoint, result schema, quota accounting and error codes); https://priceapi.ru/ (published free allowance and plans). Free usage is limited, not an unlimited free API.

## Retail data-source constraints
- Ozon Seller API is designed for a seller's own account and requires seller credentials; Ozon describes independent market-wide Statistics API access as a commercial request process.
- Wildberries price endpoints return a seller's own catalog/prices and require a seller API token.
- Yandex Market Partner API is for seller business/campaign data and requires partner access.
- These seller APIs are not treated as public buyer-side search APIs. Do not request seller credentials from ordinary shoppers or claim that marketplace-wide live prices are connected until a permitted source is confirmed.

## Live retailer search adapter status

A separate server-side Cloudflare Worker scaffold now exists at `apps/smart-shopping-api/`. It keeps the PriceAPI key off the browser, requires server-validated Turnstile, restricts searches to documented retailer domains, and applies an IP rate limit. It is **not deployed or connected**: no PriceAPI account/key, Turnstile widget, production hostname or Worker secrets have been configured. The existing manual comparison and retailer links remain the active workflow. See the adapter README before enabling it.

## Current limitations
This is a comparison calculator with user-controlled filters, not yet an automatic product search engine. It does not verify seller reputation, warranty terms, returns, stock or prices. It does not place orders or collect payments.
