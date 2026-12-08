-- FundUs: contact messages, notification preferences, saved campaigns
-- Run in Supabase SQL editor if tables do not already exist.
-- Adjust RLS as needed for your project policies.

-- Contact messages (public insert via authenticated or anon; no public read)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Allow inserts from anon/authenticated (contact form); no select for public
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(name) > 0
    and char_length(email) > 0
    and char_length(message) > 0
    and char_length(message) <= 5000
  );

-- Notification preferences (one row per user)
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  campaign_updates boolean not null default true,
  donation_receipts boolean not null default true,
  product_announcements boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;

drop policy if exists "Users manage own notification preferences" on public.notification_preferences;
create policy "Users manage own notification preferences"
  on public.notification_preferences for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Saved campaigns
create table if not exists public.saved_campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, campaign_id)
);

alter table public.saved_campaigns enable row level security;

drop policy if exists "Users manage own saved campaigns" on public.saved_campaigns;
create policy "Users manage own saved campaigns"
  on public.saved_campaigns for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
