# TIMANOV Smart Shopping API adapter (not deployed)

Isolated Cloudflare Worker for optional live retailer search. It does not change the existing NEXORA website or the static Smart Shopping app.

## Security
- PriceAPI bearer key and Turnstile secret are server-side Worker secrets only.
- Browser requests must come from the exact configured ALLOWED_ORIGIN.
- Every search requires a Turnstile token validated server-side; hostname and action are checked.
- Cloudflare Rate Limiting caps each IP at 5 calls per 60 seconds (approximate, per Cloudflare location).
- One store and one query per request; store is selected from a fixed allowlist; query is capped at 200 characters.
- Provider results are reduced to an allowlisted schema. Only HTTPS product links on the exact requested retailer domain (or its subdomains) are retained; credentials, foreign hosts, unsafe schemes, negative prices, invalid currencies and out-of-range ratings are discarded. Provider error bodies and secrets are never returned.
- Search uses page 1, max_age 600 seconds and wait 0. Provider cost and checked_at are returned.
- The adapter fails closed when any required secret/configuration is missing.

## Configure only when ready
1. Create a Turnstile widget for the exact Smart Shopping app hostname. Set its action to smart-shopping-search; use its public site key in the browser app.
2. Deploy this Worker as a separate service, not as the existing NEXORA Worker.
3. Add Worker secrets with Wrangler: wrangler secret put PRICEAPI_KEY and wrangler secret put TURNSTILE_SECRET.
4. Set ALLOWED_ORIGIN to the exact HTTPS origin hosting Smart Shopping, and TURNSTILE_SITE_KEY to the public site key.
5. Confirm the Cloudflare Rate Limiting binding, then deploy.
6. Only after explicit user approval, create/verify the PriceAPI account and add the API key as a Worker secret. Never paste the key into chat or GitHub.

## Request
POST /search with JSON: { "site":"ozon.ru", "query":"Sony WH-1000XM5", "turnstileToken":"<single-use token>" }

Supported stores are listed in src/index.mjs. The app should request one store at a time and display provider cost before offering more searches.

## Local checks
Run node --test tests/smart-shopping-api.test.cjs. Tests need no provider key, account or deployment.