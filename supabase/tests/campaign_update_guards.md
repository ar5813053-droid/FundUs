# Campaign update guard / RPC test plan (manual or disposable DB)

**Do not run against production data.** Apply migration to a disposable project first.

## Trigger cases
1. Creator updates own draft title → allowed.
2. Creator sets status published on draft → rejected.
3. Creator sets paused/completed → rejected.
4. Creator changes creator_id → rejected.
5. Admin (`profiles.role = 'admin'`) publishes pending_review → allowed.
6. Admin pauses published → allowed.
7. service_role (auth.uid null) status change → allowed by design for backend ops.

## RPC cases
1. Unauthenticated call → `unauthenticated`.
2. Other user’s campaign id → `forbidden` / not found.
3. Stale `p_expected_status` → `conflict`, payment unchanged (transaction).
4. Valid draft save → campaign + payment updated together.
5. Invalid QR path → `invalid`, no writes.
6. draft → pending_review with resubmit → ok.

## RLS note
Repo migrations only define `campaigns_insert_own`. Production SELECT/UPDATE/DELETE policies were not verified in CI. Confirm creators cannot UPDATE `status` to `published` via direct client if trigger is not yet applied.

## Trigger role matrix (auth.role())

| Context | auth.role() | auth.uid() | Status change to published |
|---------|-------------|------------|----------------------------|
| Anon key, logged out | anon | null | **Denied** |
| Authenticated creator | authenticated | user uuid | **Denied** (unless already published keep) |
| Authenticated admin | authenticated | admin uuid | **Allowed** |
| Service role key | service_role | null | **Allowed** (backend only) |

Null UID alone must never grant the service_role exemption.
