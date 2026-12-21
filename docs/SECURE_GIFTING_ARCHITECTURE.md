# Little Happiness: secure gifting foundation

## Product decisions

- Hybrid Web2 fiat and Web3 stablecoin gifting.
- Recipients choose an eligible bank or wallet payout destination.
- Sender identity is hidden from recipients; the platform and regulated providers may still need limited sender data for fraud prevention, disputes and legal compliance.
- The platform should avoid custody of pooled user funds.

## Current implementation

The first database migration is in `supabase/migrations/202612220001_secure_gifting_foundation.sql`.

It creates:
- Public recipient profiles containing only deliberately public fields.
- Separate private recipient profile metadata.
- Gift intents and a unified recipient-safe gift ledger.
- Restricted provider transaction references and private sender metadata.
- Provider-token-based payout destinations and payout history.
- Webhook event idempotency records.
- Row-level security policies.

The migration intentionally does not create client-side write policies for gifts, payment transactions, private sender metadata, payout destinations or payout transactions. Trusted server-side functions must validate and write those records.

## Security rules

1. Never expose the Supabase service-role key in browser code.
2. Never store card numbers, CVVs, bank passwords, wallet seed phrases or private keys.
3. Store provider-issued destination tokens rather than raw bank credentials.
4. Do not include sender identity, wallet addresses, provider customer IDs or IP addresses in recipient-facing gift responses.
5. Verify fiat provider signatures and transaction details on the server before confirming a gift.
6. Verify Web3 chain, token contract, recipient, amount, transaction receipt and confirmation policy before confirming a gift.
7. Use unique provider event IDs and idempotent processing to prevent duplicate credits.
8. Treat public-chain wallet addresses and transaction amounts as public metadata, not anonymous data.
9. Define retention windows for restricted sender metadata and legally required financial records before launch.
10. Obtain provider and Nigerian legal approval before enabling live fiat payouts, stablecoin transfers, exchange or custody-related services.

## Environment configuration

Copy `.env.example` to a local environment file. Use only the Supabase project URL and anon/publishable key in browser code. Keep service-role and payment-provider secrets in server-side secret storage (Supabase Edge Function secrets or equivalent), never in Vite-prefixed variables.

## Not yet implemented

This migration is a schema and access-control foundation, not a live payment integration. The following still require setup and implementation:
- Supabase project creation and migration application.
- Email/phone authentication and profile onboarding.
- Server-side gift-intent and payment functions.
- Flutterwave sandbox onboarding and approved payout configuration.
- Base testnet contract and independent transaction verification.
- Wallet claim flow, contract review and security testing.
- Privacy notice, retention schedule, compliance and legal review.
