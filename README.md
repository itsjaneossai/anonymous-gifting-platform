# Little Happiness — Anonymous Gifting

A privacy-first gifting platform with public recipient pages, anonymous-to-recipient gifts and planned hybrid fiat/stablecoin payments.

## Supabase setup

1. Create/connect a Supabase project.
2. Apply migrations in timestamp order:
   - `supabase/migrations/202612220001_secure_gifting_foundation.sql`
   - `supabase/migrations/202612220002_auth_profile_bootstrap.sql`
3. Configure Supabase Auth email confirmation and allowed redirect URLs for your Vercel preview and production domains.
4. Set Vercel browser environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_FIAT_CURRENCIES=NGN`
5. Deploy the Edge Functions and set their secrets:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FLW_SECRET_KEY`
   - `FLW_WEBHOOK_HASH`
   - `SITE_URL`
   - `FLW_ALLOWED_CURRENCIES=NGN`

Use `supabase secrets set NAME=value` for Edge Function secrets. Never put the service-role key, Flutterwave secret key or webhook hash in Vite variables or browser code.

## Current implementation

- Recipient email/password registration and sign-in through Supabase Auth, once configured.
- Profile bootstrap through a database trigger.
- Profile editing and publishing.
- Public recipient pages at `/@username`.
- Recipient lookup from the sender journey.
- Recipient dashboard at `/dashboard` with recipient-safe gift history and separate totals per currency.
- Withdrawal choices shown separately for bank and recipient-controlled wallet; payout execution is intentionally not enabled yet.
- Recipient-safe gift ledger with sender metadata kept separate.
- Hosted fiat checkout initialization through a server-side Edge Function.
- Flutterwave webhook signature check and server-side transaction verification.
- Payment-return verification endpoint; browser redirects alone never confirm gifts.
- Fiat currency options are configurable per deployment. NGN is the safe default; enable USD, GBP or EUR only after provider approval and confirmation of the merchant's collection/settlement setup.

## Deploying Edge Functions

With the Supabase CLI authenticated and linked to the project:

```sh
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy create-fiat-checkout --no-verify-jwt
supabase functions deploy flutterwave-webhook --no-verify-jwt
supabase functions deploy verify-fiat-payment --no-verify-jwt
```

Configure the Flutterwave webhook URL as:
`https://YOUR_PROJECT_REF.supabase.co/functions/v1/flutterwave-webhook`

Set the webhook secret hash in Flutterwave Dashboard to the same value as `FLW_WEBHOOK_HASH`. Enable payment events. Do not enable live collections until the business model and recipient payout flow are approved by Flutterwave.

## Current payment behavior

The sender is redirected to Flutterwave-hosted checkout. Card/bank details are entered on the provider's page, not Little Happiness. The sender's email is supplied to the payment provider for receipt/checkout purposes and is not exposed to the recipient.

The Edge Function defaults to NGN only. Additional fiat currencies require explicit configuration and provider approval. A Nigerian naira-card payment may settle in NGN even when another purchase currency is displayed; settlement currency must be confirmed for the actual account.

## Web3 privacy gate

See [Web3 privacy decisions](docs/WEB3_PRIVACY_DECISIONS.md). Direct wallet-to-contract payments expose public sender wallet metadata and are not compatible with a strong anonymity promise. No mainnet contract is enabled; a privacy-preserving flow and legal/security review must be completed first.

## Not live yet

- Actual Supabase project connection, migrations and Edge Function deployment.
- Flutterwave sandbox credentials and approved marketplace/subaccount/settlement arrangement.
- Recipient bank payout onboarding and withdrawal processing.
- USDC/Base contract, wallet integration and independent on-chain verification.
- Rate limiting, anti-abuse controls, security review and regulatory/legal approval.

Do not accept real funds until provider approval, test transactions, payout controls and security review are complete.
