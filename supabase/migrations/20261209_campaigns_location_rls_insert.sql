-- FundUs production parity: campaign location/beneficiary columns + insert RLS
-- Mirrors fixes already applied on fundus-production.
-- Safe to re-run: uses IF NOT EXISTS / drop-policy-if-exists patterns.

-- 1) Nullable location + beneficiary_name on public.campaigns
alter table public.campaigns
  add column if not exists location text;

alter table public.campaigns
  add column if not exists beneficiary_name text;

comment on column public.campaigns.location is 'Optional campaign location / organizer location display text';
comment on column public.campaigns.beneficiary_name is 'Optional beneficiary display name';

-- 2) Insert policy: authenticated users may insert only their own rows,
--    and only with status draft or pending_review (not published/rejected/etc.)
--    Does not allow inserting on behalf of another creator_id.
alter table public.campaigns enable row level security;

drop policy if exists "campaigns_insert_own" on public.campaigns;

create policy "campaigns_insert_own"
  on public.campaigns
  for insert
  to authenticated
  with check (
    auth.uid() = creator_id
    and status in ('draft', 'pending_review')
  );

-- Note: existing select/update/delete policies are intentionally left unchanged.
