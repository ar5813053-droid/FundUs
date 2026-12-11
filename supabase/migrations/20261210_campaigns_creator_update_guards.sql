-- FundUs: campaign update guards + atomic creator update RPC
-- ---------------------------------------------------------------------------
-- UNAPPLIED BY DEFAULT. Review and apply manually in Supabase SQL editor.
-- Does not modify production until explicitly executed.
--
-- Role model: public.profiles.role = 'admin' (never JWT user_metadata).
-- Backend exemption requires auth.role() = 'service_role' (never null UID alone;
-- anon also has null UID).
-- ---------------------------------------------------------------------------

-- 1) BEFORE UPDATE trigger: block forbidden status / creator_id mutations
create or replace function public.enforce_campaign_creator_update_guards()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_is_admin boolean := false;
  jwt_role text := coalesce(auth.role(), '');
  caller uuid := auth.uid();
begin
  -- Immutable ownership for every context (including admin UI).
  if new.creator_id is distinct from old.creator_id then
    raise exception 'campaign creator_id cannot be changed'
      using errcode = '42501';
  end if;

  -- Trusted backend only: explicit JWT role, never "null UID" (anon also has null UID).
  if jwt_role = 'service_role' then
    return new;
  end if;

  -- Fail closed for anonymous / missing identity
  if jwt_role = 'anon' or caller is null then
    if new.status is distinct from old.status then
      raise exception 'anonymous campaign status changes are not allowed'
        using errcode = '42501';
    end if;
    return new;
  end if;

  select exists (
    select 1
    from public.profiles as p
    where p.id = caller
      and p.role = 'admin'
  )
  into caller_is_admin;

  if caller_is_admin then
    return new;
  end if;

  -- Authenticated non-admin (campaign creators and other users)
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

-- Trigger functions are invoked by the table owner, not by GRANT EXECUTE to users.
revoke all on function public.enforce_campaign_creator_update_guards() from public;
revoke all on function public.enforce_campaign_creator_update_guards() from anon;
revoke all on function public.enforce_campaign_creator_update_guards() from authenticated;
-- Keep execute for postgres/supabase_admin owners implicitly; do not grant to clients.

drop trigger if exists trg_campaigns_creator_update_guards on public.campaigns;

create trigger trg_campaigns_creator_update_guards
  before update on public.campaigns
  for each row
  execute function public.enforce_campaign_creator_update_guards();

comment on function public.enforce_campaign_creator_update_guards() is
  'SECURITY DEFINER guard: non-admin creators cannot publish or alter terminal statuses; creator_id is immutable.';

-- 2) Atomic creator update of campaign + payment method (single transaction)
-- SECURITY INVOKER so RLS still applies under the caller's identity.
create or replace function public.creator_update_campaign_and_payment(
  p_campaign_id uuid,
  p_expected_status text,
  p_next_status text,
  p_title text,
  p_summary text,
  p_description text,
  p_category text,
  p_goal_amount numeric,
  p_currency text,
  p_country_code text,
  p_location text,
  p_beneficiary_name text,
  p_provider text,
  p_method_label text,
  p_recipient_name text,
  p_payment_link text,
  p_payment_instructions text,
  p_qr_storage_path text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.campaigns%rowtype;
  v_pay_id uuid;
  v_allowed_next boolean := false;
  v_rows integer := 0;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'code', 'unauthenticated', 'message', 'Sign in required.');
  end if;

  if p_campaign_id is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Invalid campaign.');
  end if;

  -- Lock the campaign row for the duration of this transaction
  select *
  into v_row
  from public.campaigns as c
  where c.id = p_campaign_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'message', 'Campaign not found.');
  end if;

  if v_row.creator_id is distinct from v_uid then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'Campaign not found.');
  end if;

  -- Optimistic concurrency: admin may have changed status since the form loaded
  if v_row.status::text is distinct from p_expected_status then
    return jsonb_build_object(
      'ok', false,
      'code', 'conflict',
      'message', 'This campaign was updated by a moderator while you were editing. Refresh and try again.',
      'current_status', v_row.status::text
    );
  end if;

  if p_expected_status in ('paused', 'completed') then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This campaign cannot be edited in its current status.');
  end if;

  -- Allowed creator transitions only (never auto-publish)
  if p_expected_status = 'draft' and p_next_status in ('draft', 'pending_review') then
    v_allowed_next := true;
  elsif p_expected_status = 'rejected' and p_next_status in ('rejected', 'pending_review') then
    v_allowed_next := true;
  elsif p_expected_status = 'pending_review' and p_next_status = 'pending_review' then
    v_allowed_next := true;
  elsif p_expected_status = 'published' and p_next_status = 'published' then
    v_allowed_next := true;
  else
    v_allowed_next := false;
  end if;

  if not v_allowed_next then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'Status transition is not allowed.');
  end if;

  if p_title is null or length(trim(p_title)) = 0 or length(p_title) > 200 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Valid title is required.');
  end if;
  if p_summary is null or length(trim(p_summary)) = 0 or length(p_summary) > 500 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Short description is required.');
  end if;
  if p_description is null or length(trim(p_description)) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Campaign story is required.');
  end if;
  if p_goal_amount is null or p_goal_amount <= 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Goal must be greater than zero.');
  end if;
  if p_currency is null or length(p_currency) <> 3 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'A valid currency is required.');
  end if;
  if p_provider is null or length(trim(p_provider)) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Payment provider is required.');
  end if;
  if p_method_label is null or length(trim(p_method_label)) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Payment method is required.');
  end if;
  if p_recipient_name is null or length(trim(p_recipient_name)) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Recipient display name is required.');
  end if;
  if (p_payment_link is null or length(trim(p_payment_link)) = 0)
     and (p_payment_instructions is null or length(trim(p_payment_instructions)) = 0) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Provide a payment link or payment instructions.');
  end if;

  -- QR path must be under the caller's campaign folder with a non-empty filename
  if p_qr_storage_path is not null and length(trim(p_qr_storage_path)) > 0 then
    if position('..' in p_qr_storage_path) > 0 or left(trim(p_qr_storage_path), 1) = '/' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Invalid QR media path.');
    end if;
    if left(
         trim(p_qr_storage_path),
         length(
           regexp_replace(v_uid::text, '[^a-zA-Z0-9_]', '', 'g')
           || '/'
           || regexp_replace(p_campaign_id::text, '[^a-zA-Z0-9_]', '', 'g')
           || '/'
         )
       ) is distinct from (
         regexp_replace(v_uid::text, '[^a-zA-Z0-9_]', '', 'g')
         || '/'
         || regexp_replace(p_campaign_id::text, '[^a-zA-Z0-9_]', '', 'g')
         || '/'
       ) then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Invalid QR media path.');
    end if;
    -- Reject folder prefix alone (no filename)
    if length(trim(p_qr_storage_path)) <= length(
         regexp_replace(v_uid::text, '[^a-zA-Z0-9_]', '', 'g')
         || '/'
         || regexp_replace(p_campaign_id::text, '[^a-zA-Z0-9_]', '', 'g')
         || '/'
       )
       or right(trim(p_qr_storage_path), 1) = '/' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Invalid QR media path.');
    end if;
  end if;

  -- From this point, any failure MUST raise so the whole transaction rolls back.
  -- Returning JSON after a successful write would leave partial payment updates committed.

  -- Payment method: update active row or insert
  select pm.id
  into v_pay_id
  from public.campaign_payment_methods as pm
  where pm.campaign_id = p_campaign_id
    and coalesce(pm.is_active, true) = true
  order by pm.created_at desc nulls last
  limit 1;

  if v_pay_id is not null then
    update public.campaign_payment_methods as pm
    set
      provider = p_provider,
      method_label = p_method_label,
      recipient_name = p_recipient_name,
      payment_link = nullif(trim(coalesce(p_payment_link, '')), ''),
      payment_instructions = nullif(trim(coalesce(p_payment_instructions, '')), ''),
      qr_storage_path = case
        when p_qr_storage_path is not null and length(trim(p_qr_storage_path)) > 0
          then trim(p_qr_storage_path)
        else pm.qr_storage_path
      end
    where pm.id = v_pay_id
      and pm.campaign_id = p_campaign_id;

    get diagnostics v_rows = row_count;
    if v_rows <> 1 then
      raise exception 'payment_update_failed'
        using errcode = 'P0001',
              detail = 'conflict',
              hint = 'Could not update payment details.';
    end if;
  else
    insert into public.campaign_payment_methods (
      campaign_id,
      provider,
      method_label,
      recipient_name,
      payment_link,
      payment_instructions,
      qr_storage_path,
      is_active
    ) values (
      p_campaign_id,
      p_provider,
      p_method_label,
      p_recipient_name,
      nullif(trim(coalesce(p_payment_link, '')), ''),
      nullif(trim(coalesce(p_payment_instructions, '')), ''),
      nullif(trim(coalesce(p_qr_storage_path, '')), ''),
      true
    );

    get diagnostics v_rows = row_count;
    if v_rows <> 1 then
      raise exception 'payment_insert_failed'
        using errcode = 'P0001',
              detail = 'error',
              hint = 'Could not save payment details.';
    end if;
  end if;

  update public.campaigns as c
  set
    title = trim(p_title),
    summary = trim(p_summary),
    description = p_description,
    category = p_category,
    goal_amount = p_goal_amount,
    currency = upper(p_currency),
    country_code = nullif(upper(trim(coalesce(p_country_code, ''))), ''),
    location = nullif(trim(coalesce(p_location, '')), ''),
    beneficiary_name = nullif(trim(coalesce(p_beneficiary_name, '')), ''),
    status = p_next_status,
    updated_at = now()
  where c.id = p_campaign_id
    and c.creator_id = v_uid
    and c.status::text = p_expected_status;

  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    -- Rolls back payment write in the same transaction
    raise exception 'campaign_update_conflict'
      using errcode = 'P0001',
            detail = 'conflict',
            hint = 'This campaign was updated by a moderator while you were editing. Refresh and try again.';
  end if;

  return jsonb_build_object(
    'ok', true,
    'campaign_id', p_campaign_id,
    'status', p_next_status,
    'slug', v_row.slug
  );
end;
$$;

revoke all on function public.creator_update_campaign_and_payment(
  uuid, text, text, text, text, text, text, numeric, text, text, text, text, text, text, text, text, text, text
) from public;
revoke all on function public.creator_update_campaign_and_payment(
  uuid, text, text, text, text, text, text, numeric, text, text, text, text, text, text, text, text, text, text
) from anon;
grant execute on function public.creator_update_campaign_and_payment(
  uuid, text, text, text, text, text, text, numeric, text, text, text, text, text, text, text, text, text, text
) to authenticated;

comment on function public.creator_update_campaign_and_payment is
  'Atomic creator update of campaign + payment; ownership and status checked via auth.uid().';
