# NEXORA — release readiness (23 December 2026)

This is the release-control record for the three current browser products. It separates verified engineering checks from work that still requires a human seller account, physical-device review, legal decisions, or a real payment provider.

## Current release decision

**Engineering beta: ready for controlled review. Paid public launch: not ready.**

The automated GitHub Actions checks on commit `d163ab68381042196b36ed18881f2c956fe88aca` completed successfully:

- QuoteMaker validation: [run 51406521273](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51406521273) — passed.
- Invoice Control validation: [run 51406521266](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51406521266) — passed.
- NEXORA Wedding validation: [run 51406521235](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51406521235) — passed.
- Markdown check: [run 51406521163](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51406521163) — passed.

These are automated repository/browser checks, not independent security, legal, accessibility, or physical-device certification.

## Product status

| Product | Verified in automated tests | Still required before paid listing |
| --- | --- | --- |
| QuoteMaker | EN/RU calculations, seller profile, local save/reload/edit, backup import/export, print mode, single-price mode, standalone/offline storage, 375px viewport, ZIP integrity and package contents | Genuine product screenshots/demo; physical-device print/mobile review; seller/legal/refund details; payout eligibility; uploaded final package; test purchase and delivery |
| Invoice Control | JavaScript syntax, backup controls/logic, currency handling and browser regression workflow passed | Final manual EN/RU journey and device review; genuine screenshots; sales terms; seller/payout setup; payment and delivery test |
| NEXORA Wedding | JavaScript syntax, backup controls/logic and browser restore journey workflow passed | Final manual EN/RU journey and device review; genuine screenshots; sales terms; seller/payout setup; payment and delivery test |

## Product information pages

Dedicated English and Russian product pages are now in the repository for Invoice Control and NEXORA Wedding. The portfolio cards in both languages link to product information pages instead of dropping visitors directly into the apps. QuoteMaker already has its own EN/RU product pages. Each page explains the main use cases, local data storage, limitations and a link to try the browser prototype. These source changes are committed, but the live Cloudflare deployment has not yet been verified.

## Latest automated checks

On the portfolio update commit, the following checks completed successfully:

- Invoice Control validation: [run 51415941947](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51415941947) — passed.
- NEXORA Wedding validation: [run 51415941917](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51415941917) — passed.
- QuoteMaker validation and bilingual package build: [run 51415941774](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51415941774) — passed.
- Invoice Control + Wedding bilingual ZIP build: [run 51415941951](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51415941951) — passed.
- Markdown check: [run 51415942091](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51415942091) — passed.

## Downloadable beta packages

A GitHub Actions workflow now builds bilingual ZIP packages for Invoice Control and NEXORA Wedding, including their guides and draft licenses. Wedding's package includes its local CSS and JavaScript assets. The workflow verifies archive integrity and required files before publishing temporary build artifacts. These are beta review packages, not marketplace-approved releases. QuoteMaker's separate bilingual package workflow also passed on commit `e05af3abeeed5252697536034e87cb87cb97fd3a` (run [51406875302](https://github.com/timanovsergey9-crypto/nexora-hq/actions/runs/51406875302)).

## Product limitations that must be disclosed

All three are browser-based tools, not production SaaS subscriptions. Do not promise user accounts, cloud sync, server-side storage, team collaboration, payment collection, email sending, or integrations unless a feature is separately implemented and verified. Users should be told where their data is stored and how to back it up.

QuoteMaker's downloadable package is a one-time digital product candidate. Its current license is explicitly a draft and is not legal advice or confirmation of compliance.

## Launch blockers

The following cannot be honestly marked complete by repository code changes alone:

1. Seller identity, tax information, and payout account must be completed and accepted by the selected marketplace. Kazakhstan bank payout support in public provider documentation does not prove this individual seller account is approved.
2. The seller must review and approve the final price, product listing, seller disclosures, license, and refund/cancellation terms.
3. Genuine screenshots and a short demonstration must be captured from the actual product; no fabricated product imagery should be used.
4. Final downloadable files must be uploaded to the chosen marketplace and automatic post-payment delivery verified.
5. A test purchase must be completed only through an authorized test flow or with the owner's explicit approval. Never make a real charge or incur a fee without approval.
6. Confirm the current public deployment serves the exact reviewed commit before announcing a launch.

## Zero-budget rule

Do not buy a domain, subscription, advertising, or paid marketplace service on the owner's behalf. Do not enable a paid checkout or publish a paid listing without explicit owner approval. If a marketplace requires an upfront payment or seller verification that cannot be completed without the owner, leave that step clearly blocked rather than pretending it is complete.

## Next release gate

A product may be marked **paid-launch ready** only after its product checks, public deployment, seller/legal review, payment acceptance, and automatic file delivery have all been verified end to end.
