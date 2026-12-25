# TIMANOV Smart Shopping API adapter

Separate Cloudflare Worker for optional live retailer search. It does not replace or modify the existing NEXORA website or its Worker.

## Deployment and current status

Worker URL: https://timanov-smart-shopping-api.eda123.workers.dev/

The Worker source is deployed as a separate service. The frontend is published separately through GitHub Pages. GitHub Actions validation and Pages deployment passed for the latest app commit.

A successful end-to-end PriceAPI search has not yet been independently verified. Production secrets are not readable through the repository and must never be committed or pasted into chat. If the Worker responds with `service_not_configured`, check its production variables, secrets and Rate Limiting binding in the Cloudflare dashboard.

## Security

- Keep `PRICEAPI_KEY` and `TURNSTILE_SECRET` as Cloudflare Worker secrets only.
- Set `ALLOWED_ORIGIN` to `https://timanovsergey9-crypto.github.io`.
- Set `TURNSTILE_SITE_KEY` to the public site key used by the app.
- Every search requires a Turnstile token validated server-side; hostname and action are checked.
- Cloudflare Rate Limiting caps each IP at 5 calls per 60 seconds (approximate, per Cloudflare location).
- One store and one query per request; retailer domains are allowlisted; query length is capped at 200 characters.
- Provider results are reduced to an allowlisted schema and product links are restricted to the requested retailer domain.
- Provider errors and secrets are never returned to the browser.

## Request

POST `/search` with JSON:

```json
{ "site": "ozon.ru", "query": "Sony WH-1000XM5", "turnstileToken": "<single-use token>" }
```

The app should request one store at a time. Provider quota and cost are limited; avoid automatic polling or broad multi-store searches.

## Local checks

Run `node --test tests/smart-shopping-api.test.cjs`. These tests do not require a provider key or live account.
