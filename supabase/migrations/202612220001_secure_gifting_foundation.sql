-- Little Happiness secure gifting foundation
-- Apply with Supabase SQL editor or Supabase CLI migrations.
-- Money movement is deliberately server-authoritative: clients cannot insert or update gift/payment rows.

create extension if not exists pgcrypto;

create type public.gift_rail as enum ('fiat', 'usdc');
create type public.gift_status as enum ('pending', 'confirmed', 'available', 'claimed', 'refunded', 'failed');
create type public.payout_method as enum ('bank', 'wallet');
create type public.payout_status as enum ('pending', 'processing', 'paid', 'failed', 'cancelled');

-- Public profile contains only information intentionally shown on a recipient page.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 2 and 40),
  page_message text not null default '' check (char_length(page_message) <= 180),
  theme text not null default 'sunday-brunch',
  avatar_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_published_username_idx on public.profiles(username) where is_published = true;

-- Private recipient contact and verification metadata. Never expose through public page APIs.
create table public.private_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  contact_email text,
  contact_phone text,
  verification_state text not null default 'unverified'
    check (verification_state in ('unverified','pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Gift intent is created server-side before redirecting to a payment rail.
create table public.gift_intents (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.profiles(id),
  rail public.gift_rail not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency in ('NGN','USD','GBP','EUR','USDC')),
  message text not null default '' check (char_length(message) <= 500),
  anonymous boolean not null default true,
  status public.gift_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '30 minutes'),
  created_at timestamptz not null default now()
);
create index gift_intents_recipient_idx on public.gift_intents(recipient_user_id, created_at desc);

-- Unified ledger. Only trusted server functions may create or mutate records.
-- Recipient-visible columns intentionally contain no sender identity or wallet address.
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  intent_id uuid unique references public.gift_intents(id),
  recipient_user_id uuid not null references public.profiles(id),
  rail public.gift_rail not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null check (currency in ('NGN','USD','GBP','EUR','USDC')),
  message text not null default '' check (char_length(message) <= 500),
  sender_label text not null default 'Anonymous' check (sender_label = 'Anonymous'),
  status public.gift_status not null default 'pending',
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);
create index gifts_recipient_created_idx on public.gifts(recipient_user_id, created_at desc);

-- Provider references only. Never store raw card numbers, CVVs, bank passwords or wallet seed phrases.
create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null unique references public.gifts(id),
  provider text not null check (provider in ('flutterwave','other')),
  provider_reference text not null unique,
  provider_transaction_id text,
  provider_status text not null default 'initialized',
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- Sender identity, if legally/operationally required, is isolated from recipient-readable records.
-- Access is service-role only; retain only the minimum required by provider and law.
create table public.private_sender_metadata (
  gift_id uuid primary key references public.gifts(id) on delete cascade,
  provider_customer_reference text,
  sender_contact_ciphertext bytea,
  retention_until timestamptz,
  created_at timestamptz not null default now()
);

-- Store provider-issued payout tokens, not raw bank credentials.
create table public.payout_destinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  method public.payout_method not null,
  currency text not null check (currency in ('NGN','USD','GBP','EUR','USDC')),
  provider text,
  provider_destination_token text not null,
  display_label text not null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, method, currency, provider_destination_token)
);
create index payout_destinations_user_idx on public.payout_destinations(user_id);

create table public.payout_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  destination_id uuid not null references public.payout_destinations(id),
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null,
  status public.payout_status not null default 'pending',
  provider_reference text unique,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Webhook idempotency: provider event IDs are unique and processed server-side.
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  processed_at timestamptz,
  received_at timestamptz not null default now(),
  unique(provider, provider_event_id)
);

-- RLS is enabled everywhere. No anonymous access to private tables.
alter table public.profiles enable row level security;
alter table public.private_profiles enable row level security;
alter table public.gift_intents enable row level security;
alter table public.gifts enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.private_sender_metadata enable row level security;
alter table public.payout_destinations enable row level security;
alter table public.payout_transactions enable row level security;
alter table public.webhook_events enable row level security;

-- Published profile fields are public; unpublished profiles are visible only to their owner.
create policy "published profiles are publicly readable"
on public.profiles for select
using (is_published = true or auth.uid() = id);

create policy "owners create their profile"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "owners update their profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "owners read private profile"
on public.private_profiles for select
to authenticated
using (auth.uid() = user_id);

create policy "owners create private profile"
on public.private_profiles for insert
to authenticated
with check (auth.uid() = user_id);

create policy "owners update private profile"
on public.private_profiles for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Recipients can read only their own gifts. No sender identifiers exist in this table.
create policy "recipients read their gifts"
on public.gifts for select
to authenticated
using (auth.uid() = recipient_user_id);

-- Recipients can read their own payout destinations and payout history.
create policy "owners read payout destinations"
on public.payout_destinations for select
to authenticated
using (auth.uid() = user_id);

create policy "owners read payout history"
on public.payout_transactions for select
to authenticated
using (auth.uid() = user_id);

-- Deliberately no client write policies for gift/payment/payout/webhook tables.
-- Edge Functions using the service role perform validated, idempotent mutations.
-- Never expose the Supabase service-role key in browser code.

comment on table public.profiles is 'Public recipient profile fields only; do not add contact or payout details.';
comment on table public.gifts is 'Recipient-safe ledger projection. Sender identity and payment references are stored separately.';
comment on table public.private_sender_metadata is 'Restricted server-only metadata; minimise and expire according to retention policy.';
comment on table public.payout_destinations is 'Provider tokens only; do not store raw bank credentials or wallet secrets.';
