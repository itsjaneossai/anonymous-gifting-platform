# Little Happiness — Anonymous Gifting

A privacy-first gifting platform with public recipient pages, anonymous-to-recipient gifts and planned hybrid fiat/stablecoin payments.

## Secure foundation

See [the secure gifting architecture](docs/SECURE_GIFTING_ARCHITECTURE.md) and the Supabase migrations under `supabase/migrations/`.

### Configure Supabase

1. Create a Supabase project.
2. Apply migrations in timestamp order:
   - `202612220001_secure_gifting_foundation.sql`
   - `202612220002_auth_profile_bootstrap.sql`
3. In Supabase Auth, configure email confirmation and allowed redirect URLs for your Vercel preview and production domains.
4. Add these browser-safe environment variables to Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Redeploy the preview. Never add the Supabase service-role key or payment secrets to Vite/browser environment variables.

### Current functionality

- Recipient email/password registration through Supabase Auth, once configured.
- Profile bootstrap through a database trigger.
- Sign-in and publish/update recipient profile.
- Public recipient pages at `/@username`.
- Recipient lookup from the sender journey.
- Database row-level security separating public profiles, private profile data and server-only financial records.

### Not live yet

- Fiat checkout, verified webhooks and bank payouts.
- USDC contract, wallet connection and on-chain gift verification.
- Recipient payout onboarding.
- Regulatory/provider approvals and independent security review.

Do not accept real funds until the payment and crypto flows have been approved, tested and reviewed.
