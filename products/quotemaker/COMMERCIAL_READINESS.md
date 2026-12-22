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
- No account or subscription required to use the hosted demo.

## Honest limitations
This is a static browser app, not a hosted SaaS:
- no accounts, server storage, cloud sync or team collaboration;
- no payment collection, proposal email delivery or e-signature;
- no technical license enforcement or access control;
- no guarantee of tax/legal compliance;
- data can be lost if browser storage is cleared or the user changes devices without exporting a backup.

## Commercial format
The proposed first offer is a one-time downloadable bilingual ZIP package, not a subscription SaaS. The public download page builds the ZIP in the visitor's browser, and GitHub Actions independently builds a release artifact after the automated tests pass. The package includes:
- standalone English and Russian HTML apps;
- English and Russian user guides;
- the bilingual plain-language license draft.

Public download page: https://nexora-hq.eda123.workers.dev/quotemaker/download/ (Russian interface: add `?lang=ru`). The hosted version remains a public demo. The public bilingual download page builds the offline ZIP in the visitor's browser. The package includes standalone English and Russian HTML apps, a quick-start file, bilingual user guides and a bilingual plain-language license draft. Customers must be told plainly that their data stays on their own device. The license is not proof of legal compliance or technical copy protection.

## Initial audience
Freelancers and solo service providers who regularly send small project estimates: web/design studios, developers, marketers, consultants and independent creative professionals.

## Pricing hypothesis — not validated
Test a one-time price around US$9.99 for the bilingual package. This is only a hypothesis; willingness to pay has not been validated. Gather voluntary feedback before treating the price as established.

## Launch requirements
- [x] Automated browser tests for both languages, calculations, local persistence, draft editing and deletion, backup import/export, print/PDF output, mobile layout, ZIP integrity and offline use of both extracted app files.
- [x] Prepare the downloadable package and include the bilingual license draft.
- [ ] Manually inspect print/PDF output and mobile layout on physical devices/browsers; automated Chromium coverage is passing.
- [ ] Review seller identity, applicable law, consumer cancellation/refund rights and license enforceability for the actual seller jurisdiction.
- [ ] Confirm the seller's payout account and marketplace eligibility.
- [ ] Approve the final product listing, price and refund terms.
- [ ] Publish only after owner approval. Do not use unsolicited cold outreach; use voluntary feedback and public launch posts.

## Payment provider note
Gumroad is the leading candidate for a first one-time digital download because it has no monthly fee. Its current payout documentation lists Kazakhstan bank payouts in KZT with a standard US$100 minimum balance. This confirms public country support, not this seller account's approval: identity, tax and bank details still need to be completed and accepted in the account. Provider eligibility and fees can change.

## Payment platform research (checked 22 Dec 2026)
Gumroad's current fee page lists 10% + US$0.50 for direct sales, with card processing charged separately; Discover marketplace sales are 30%. Its payout documentation lists Kazakhstan bank payouts in KZT; the usual minimum payout is US$100 and identity/residency or business documentation may be required. Confirm the actual payout country and settings in the seller account before choosing it.

- Fees: https://gumroad.com/help/article/66-gumroads-fees
- Payouts: https://gumroad.com/help/article/13-getting-paid

Lemon Squeezy is not a suitable new-store choice according to the current research: it stopped accepting new sign-ups on 16 Nov 2026 and plans to stop processing transactions on 31 Mar 2027. Recheck provider policies before launch.
