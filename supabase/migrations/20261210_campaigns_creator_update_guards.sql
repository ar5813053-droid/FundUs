-- Creator update guards for public.campaigns
-- Enforce at the database layer so direct Supabase client calls cannot bypass app checks.
-- NOT applied automatically to production from this repo — apply in Supabase SQL editor after review.

-- Prevent non-admins from:
--   * changing creator_id
--   * transitioning status TO published (manual review)
--   * changing status away from paused/completed
--   * setting paused/completed themselves
-- Admins (profiles.role = 'admin') are unrestricted for moderation workflows.

create or replace function public.enforce_campaign_creator_update_guards()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_admin boolean := false;
begin
  if new.creator_id is distinct from old.creator_id then
    raise exception 'campaign creator_id cannot be changed'
      using errcode = '42501';
  end if;

  if auth.uid() is not null then
    select exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
    into caller_is_admin;
  end if;

  if caller_is_admin then
    return new;
  end if;

  -- Non-admin / service contexts without admin profile:
  if new.status = 'published' and old.status is distinct from 'published' then
    raise exception 'only administrators can publish campaigns'
      using errcode = '42501';
  end if;

  if old.status = 'paused' and new.status is distinct from 'paused' then
    raise exception 'suspended campaigns cannot have status changed by creators'
      using errcode = '42501';
  end if;

  if old.status = 'completed' and new.status is distinct from 'completed' then
    raise exception 'completed campaigns cannot have status changed by creators'
      using errcode = '42501';
  end if;

  if new.status in ('paused', 'completed') and new.status is distinct from old.status then
    raise exception 'only administrators can set paused or completed status'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_campaign_creator_update_guards() from public;
grant execute on function public.enforce_campaign_creator_update_guards() to authenticated;
grant execute on function public.enforce_campaign_creator_update_guards() to service_role;

drop trigger if exists trg_campaigns_creator_update_guards on public.campaigns;

create trigger trg_campaigns_creator_update_guards
  before update on public.campaigns
  for each row
  execute function public.enforce_campaign_creator_update_guards();

comment on function public.enforce_campaign_creator_update_guards() is
  'Blocks non-admin creators from publishing campaigns or altering creator_id / terminal statuses.';
