# TIMANOV Smart Shopping — Premium Product Plan

## Product promise
Help people choose the genuinely better purchase, not merely the lowest displayed price. The product must show what is known, what is missing, where information came from, and when it was checked.

## Access model (approved)
- Smart Shopping: full functionality is free for users signed in to a TIMANOV account.
- Visitors who are not signed in: limited demo.
- Other TIMANOV / NEXORA products: sold separately; a TIMANOV account does not unlock them.
- Payments are out of scope for the current zero-budget phase.
- Do not modify the public TIMANOV/NEXORA website as part of this app work unless separately authorized.

## Premium quality requirements

### 1. Trustworthy comparison
- Match exact products using manufacturer model number and, where available, EAN/GTIN.
- Never merge variants (capacity, size, colour, region, generation) without an explicit match.
- Keep item price, delivery, tax/duty and other fees separate.
- Unknown costs must remain unknown, never silently become zero.
- Only compare totals in the same currency. Do not invent exchange rates.
- Do not award a best-value label when essential costs or product identity are uncertain.
- Show seller, source URL, last-checked timestamp and confidence for every sourced fact.
- Clearly distinguish verified data, seller-provided data and user-entered data.

### 2. Shopping experience
- Mobile-first, fast, accessible interface with polished loading, empty, error and success states.
- Search by product name, model number and barcode where supported.
- Product detail view with normalized specifications and variant selection.
- Comparison cards plus a clear side-by-side comparison.
- Explain why an offer ranks higher; allow sorting by total cost, delivery speed and seller score.
- Saved products, comparison history and favourites for signed-in users.
- RU/EN language support throughout, including validation and account flows.

### 3. TIMANOV account
- One secure TIMANOV ID for Smart Shopping.
- Full Smart Shopping access only after authentication; demo limits for signed-out visitors.
- Account state and entitlements must be enforced server-side, not only hidden in the browser.
- Secure password handling, email verification, password recovery, session expiry and abuse protection.
- Do not build fake front-end-only authentication or store passwords in localStorage.
- Keep the account architecture capable of serving other products later, but do not grant them free access.

### 4. Data and infrastructure
- Start with permitted free/open product catalogues and documented APIs; respect provider terms and rate limits.
- Do not scrape sites in ways that violate terms or bypass access controls.
- No paid APIs, subscriptions or infrastructure commitments in the zero-budget phase.
- Cache public catalogue data responsibly and show data freshness.
- Keep secrets server-side; never put API keys in browser code.
- If a source cannot provide reliable live prices, offer user-submitted links/details and label them accordingly.

## Delivery sequence

### Phase A — Trust and comparison correctness
- [x] Fix unknown-cost handling: missing delivery/fees stay unknown and are excluded from the known subtotal.
- [x] Add a user-entered price-check date and explicit not-independently-verified labeling.
- [x] Keep best-offer ranking disabled when costs are incomplete or currencies differ.
- [x] Add structured brand, exact model number and variant fields; disable lowest-total badge unless identity matches across offers.
- [ ] Add source confidence metadata.
- [ ] Add automated tests for ranking, totals, currencies and malformed links (JavaScript syntax has been checked; functional browser tests remain pending).

### Phase B — Premium interface
- Refine responsive layout and accessibility.
- Add search results, product detail and side-by-side comparison states.
- Add clear loading, empty, offline and error states.
- [x] Add saved comparison export/import as a user-controlled JSON fallback.

### Phase C — Real product discovery
- Evaluate free, permitted catalogue sources for electronics and appliances.
- Integrate only sources with stable access and clear terms.
- Keep manual URL entry as a fallback; never fabricate offers.

### Phase D — TIMANOV ID and demo/full access
- Select a secure auth option based on current free-tier limits, data region, terms and operational constraints.
- Implement server-verified sessions and entitlement checks.
- Full Smart Shopping for signed-in accounts; limited demo for guests.
- No cross-product free entitlements.

### Phase E — Release readiness
- Automated functional and security checks.
- Mobile browser QA and accessibility review.
- Privacy notice, data retention and account deletion flow.
- Clear limitations and source attribution.
- Publish the app separately from the public marketing site only after release checks.

## Current implementation status
- Offer entry now captures brand, required exact model number and optional variant/configuration.
- Comparison data can be exported/imported as JSON; imports validate format, size, currencies, costs and product URLs.
- The inline JavaScript passes a syntax compilation check; interactive browser testing remains outstanding. A lowest-total badge is withheld unless all offers have matching, explicitly entered identity details, known delivery/fees and the same currency.
- Standalone bilingual browser MVP exists at `apps/smart-shopping/index.html`.
- It currently supports manual offer entry and browser-local storage.
- It does not yet have real product search, live retailer feeds, accounts, server storage or production access control.
- The app is not yet a production-ready premium service.
- The current Cloudflare Worker serves `website/`; this app folder is not automatically deployed by that Worker.
