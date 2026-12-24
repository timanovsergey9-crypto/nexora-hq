# TIMANOV Smart Shopping — MVP

A bilingual (English/Russian), mobile-first comparison workspace focused on the **real estimated purchase cost**.

## Current MVP
- Product/model label for a comparison.
- Manually add store offers and product links.
- Calculate item price + delivery + additional fees/taxes.
- Capture seller rating, delivery estimate, returns/warranty, model/SKU and a user-entered price-check date.
- Clearly label offers as user-entered and not independently verified.
- Warn when delivery or other fees are unknown; display the known subtotal without presenting it as a confirmed final price.
- Sort offers by total cost when currencies match.
- Warn when currencies differ instead of comparing unlike totals.
- Browser-local persistence; no account or backend.
- RU/EN interface.

## Important data integrity rules
- No fabricated prices, seller ratings, delivery promises, availability or reviews.
- Offers are user-entered and are **not independently verified**.
- A missing fee is not proof that the fee is zero.
- Totals are only directly comparable when currencies match.
- Model/SKU should be checked before comparing offers; similar names may describe different variants.
- Affiliate links, if introduced later, must be disclosed and must not silently affect ranking.

## Run locally
Open `index.html` in a modern browser. No build step, dependencies, API keys or paid services.

## Next engineering milestones
1. Add explicit data freshness/source fields and distinguish unknown from confirmed zero costs.
2. Add structured product identity (brand, model, GTIN/EAN) and variant matching.
3. Research and implement permitted free product-data sources/adapters; never scrape sites against their terms.
4. Add country, shipping destination and tax/duty assumptions.
5. Add price history only after a reliable source and update schedule exist.
6. Automated tests for totals, currencies, escaping, import/export and mobile layout.

## Current limitations
This is a comparison calculator, not yet an automatic product search engine. It does not verify seller reputation, warranty terms, returns, stock or prices. It does not place orders or collect payments.
