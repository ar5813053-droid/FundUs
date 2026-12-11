/**
 * Contract tests for creator_update_campaign_and_payment expected outcomes.
 * These do NOT execute against a database. They lock the product rules the SQL must implement.
 * Run: node scripts/test-rpc-contract.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sql = readFileSync(
  join(root, "supabase/migrations/20261210_campaigns_creator_update_guards.sql"),
  "utf8"
);

// Atomicity: post-write failures must raise, not return ok:false
assert.match(sql, /get diagnostics v_rows = row_count/i);
assert.match(sql, /raise exception 'campaign_update_conflict'/i);
assert.match(sql, /raise exception 'payment_update_failed'/i);
assert.match(sql, /raise exception 'payment_insert_failed'/i);
assert.doesNotMatch(
  sql,
  /if not found then\s+return jsonb_build_object\(\s*'ok',\s*false,\s*'code',\s*'conflict'/s
);

// Ownership + invoker
assert.match(sql, /security invoker/i);
assert.match(sql, /auth\.uid\(\)/);
assert.match(sql, /v_row\.creator_id is distinct from v_uid/);

// Optimistic concurrency
assert.match(sql, /c\.status::text = p_expected_status/);
assert.match(sql, /v_row\.status::text is distinct from p_expected_status/);

// Forbidden publish transition for creators is enforced in allowed matrix
assert.match(sql, /p_expected_status = 'published' and p_next_status = 'published'/);
assert.match(sql, /Status transition is not allowed/);

// Trigger: no anon null-UID bypass
assert.match(sql, /jwt_role = 'service_role'/);
assert.match(sql, /jwt_role = 'anon' or caller is null/);
assert.match(sql, /creator_id cannot be changed/);

// Product transition matrix (mirrors SQL allowed_next logic)
function allowedTransition(expected, next) {
  if (expected === "draft" && (next === "draft" || next === "pending_review")) return true;
  if (expected === "rejected" && (next === "rejected" || next === "pending_review")) return true;
  if (expected === "pending_review" && next === "pending_review") return true;
  if (expected === "published" && next === "published") return true;
  return false;
}

assert.equal(allowedTransition("draft", "published"), false);
assert.equal(allowedTransition("draft", "pending_review"), true);
assert.equal(allowedTransition("pending_review", "published"), false);
assert.equal(allowedTransition("published", "published"), true);
assert.equal(allowedTransition("paused", "draft"), false);

console.log("RPC SQL contract and transition rule tests passed (static; no live database).");
