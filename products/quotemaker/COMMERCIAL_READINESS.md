# QuoteMaker — commercial readiness

## Product definition
A lightweight, bilingual (English/Russian), browser-based proposal and estimate builder for freelancers and small service businesses.

## Current value
- Itemized estimates and one-total project pricing.
- Automatic subtotal, discount, tax and total calculations.
- Seller profile saved in the current browser.
- Editable local drafts.
- JSON export/import backup.
- Browser print / Save as PDF.
- No account or subscription required to use the hosted prototype.

## Honest limitations
This is a static browser app, not a hosted SaaS:
- no accounts, server storage, cloud sync or team collaboration;
- no payment collection, proposal email delivery or e-signature;
- no enforceable digital license/access control;
- no guarantee of tax/legal compliance;
- data can be lost if browser storage is cleared or the user changes devices without exporting a backup.

## Recommended first commercial format
Do not sell it as a subscription SaaS. A bilingual beta package is now built automatically by GitHub Actions. It contains the standalone English and Russian HTML apps and the user guides. Chromium tests verify that both files also save drafts when opened locally. This is not yet a final paid release: add and approve a plain-language license, validate demand, and set up the seller account before listing it. Keep the public hosted version as a demo or free trial. Customers must be told plainly that their data stays on their own device.

## Initial audience
Freelancers and solo service providers who regularly send small project estimates: web/design studios, developers, marketers, consultants and independent creative professionals.

## Pricing hypothesis — not validated
Test a one-time price around US$9.99 for the bilingual package. Do not treat this as proven willingness to pay. First gather voluntary feedback and confirm that users complete and reuse proposals.

## Launch requirements
- Pass automated browser tests for both languages, calculations, local persistence, draft editing, backup import/export and print mode.
- Manually inspect print/PDF output and mobile layout in real browsers.
- [x] Prepare the downloadable package and a bilingual plain-language license draft.
- Include `LICENSE_BILINGUAL.md` in every downloadable package; review legal details before paid launch.
- Confirm the seller's payout account and marketplace eligibility before publishing a paid listing.
- Publish only after owner approval. Do not use unsolicited cold outreach; use voluntary feedback and public launch posts.

## Payment provider note
Gumroad's current payout documentation lists Kazakhstan bank payouts in KZT and requires a payout method before a product can be published. Verify the seller's actual payout country, identity and bank details in the account before relying on this route. Provider eligibility and fees can change.


## Payment platform research (checked 22 Dec 2026)
Gumroad is a candidate for a first one-time digital download because it has no monthly fee. Its current fee page lists 10% + US$0.50 for direct sales, with card processing charged separately; Discover marketplace sales are 30%. Its payout documentation lists Kazakhstan bank payouts in KZT, but the usual minimum payout is US$100 and identity/residency or business documentation may be required. Confirm the actual payout country and settings in the seller account before choosing it.

- Fees: https://gumroad.com/help/article/66-gumroads-fees
- Payouts: https://gumroad.com/help/article/13-getting-paid

Lemon Squeezy is not a suitable new-store choice: it stopped accepting new sign-ups on 16 Nov 2026 and plans to stop processing transactions on 31 Mar 2027.
