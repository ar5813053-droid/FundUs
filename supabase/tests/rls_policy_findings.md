# RLS policy findings (repository migrations only)

**Production policies were not queried live.** Findings below are limited to SQL under `supabase/migrations/`.

## campaigns

| Operation | Present in repo? | Source |
|-----------|------------------|--------|
| ENABLE RLS | Yes | `20261209_campaigns_location_rls_insert.sql` |
| INSERT | Yes — `campaigns_insert_own` | Same file: `auth.uid() = creator_id` and `status in ('draft','pending_review')` |
| SELECT | **Not defined in repo migrations** | Unknown in production |
| UPDATE | **Not defined in repo migrations** | Unknown in production; trigger/RPC intended as defense in depth |
| DELETE | **Not defined in repo migrations** | Unknown in production |

## campaign_payment_methods

| Operation | Present in repo? |
|-----------|------------------|
| All policies | **Not found in repository migrations** |

## campaign_media

| Operation | Present in repo? |
|-----------|------------------|
| All policies | **Not found in repository migrations** |

## Required for secure creator editing (must be verified in production)

These are **requirements to verify**, not invented policies applied by this PR:

1. **campaigns SELECT**: creator can read own rows; public may read `published` only (if product requires).
2. **campaigns UPDATE**: creator can update own non-terminal rows **or** only via RPC under invoker RLS; must not allow setting `status = published` without admin (trigger also enforces).
3. **campaign_payment_methods**: SELECT/UPDATE/INSERT limited to payment rows for campaigns the user owns (or admin).
4. **campaign_media**: INSERT/SELECT for owned campaigns; public read of published campaign media if product requires.

**Cannot claim production is correctly configured** until these are inspected in the live project.
