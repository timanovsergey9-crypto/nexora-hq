# TIMANOV ID — implementation notes

## Selected authentication architecture
Use Supabase Auth as the managed identity provider for the first release, with Cloudflare Worker remaining the public web host. This avoids implementing password hashing inside the 10 ms Workers Free CPU budget and delegates password storage, email confirmation, recovery and session issuance to a maintained auth service.

Current public pricing indicates Supabase Free includes 50,000 monthly active users and a 500 MB database, but free projects pause after one week of inactivity. Treat it as an MVP/staging tier, not a guaranteed always-on production SLA. Cloudflare Workers Free has a 10 ms CPU limit per request. Sources:
- https://supabase.com/pricing
- https://developers.cloudflare.com/workers/platform/limits/

## Access rules
- Signed-in TIMANOV ID users receive full Smart Shopping access only.
- Signed-out visitors receive the limited Smart Shopping demo.
- QuoteMaker, Invoice Control, Wedding and other TIMANOV/NEXORA products remain separately purchasable.
- No payment integration in this phase.

## Current code
- `website/account/index.html`: English account page.
- `website/ru/account/index.html`: Russian account page.
- `website/js/auth.js`: signup, password login, email confirmation, password reset and session UI using Supabase Auth.
- `website/js/auth-config.js`: public Supabase URL and anon key placeholders only. Never put a service-role key here.
- Auth pages are not yet production-ready until Supabase project configuration and custom SMTP are completed.

## Required external setup
1. Create a Supabase project on the Free plan.
2. Enable email/password sign-up and require email confirmation.
3. Set Site URL and allowed redirect URLs to:
   - `https://timanov.online/account/`
   - `https://timanov.online/ru/account/`
   - temporary Cloudflare Worker host equivalents if needed for testing.
4. Configure custom SMTP. Supabase's default email service only sends to project team members and is limited to 2 emails/hour. For real registrations, custom SMTP is required.
5. Resend's `onboarding@resend.dev` test sender cannot send to arbitrary users. Verify a sender domain in Resend and use a sender on that domain. Use the domain DNS records shown in Resend; do not guess them.
6. Copy only the Supabase Project URL and publishable/anon key into `website/js/auth-config.js`. Never share or publish the service_role/secret key.
7. Deploy the site and test signup, email confirmation, login, logout, password recovery and mobile layout.

## Security / release gates
- Do not disable email confirmation for public signup.
- Do not treat frontend visibility as the final authorization boundary. Before Smart Shopping stores or serves private data, verify Supabase access tokens server-side and enforce access on the API/database.
- Apply Row Level Security to every user-owned table; users must only read/write their own rows.
- Add abuse protection / rate limits and review privacy notice and account deletion before public launch.
- No password or secret key is stored in this repository.
