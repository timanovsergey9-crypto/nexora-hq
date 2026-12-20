# Initial Architecture

This repository is the source of truth for plans and product assets.

## Planned layers

- Public website: company overview and product directory.
- Product projects: independently testable apps and downloadable products.
- Data: only the minimum data required by each product.
- Automation: research and content workflows introduced incrementally.
- Commerce: an external storefront/payment provider selected after checking country eligibility, fees, tax handling, and payout options.

## Technical preferences

GitHub for source control. Cloudflare Pages/Workers may be evaluated for hosting and lightweight backend needs. Cloudflare D1 may be used only when a product needs a database.

No provider is connected or deployed by this document. Keep secrets in provider-managed environment variables; never commit them.
