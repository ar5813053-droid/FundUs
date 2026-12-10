/**
 * Lightweight tests for creator edit status transitions (no framework).
 * Run: node scripts/test-status-map.mjs
 */
import assert from "node:assert/strict";

/** Mirror of src/lib/status-map.ts — keep in sync when changing product rules */
function canCreatorEditCampaign(status) {
  return (
    status === "draft" ||
    status === "pending_review" ||
    status === "published" ||
    status === "rejected"
  );
}

function statusAfterCreatorEdit(current, resubmitForReview) {
  if (current === "paused" || current === "completed") return current;
  if (current === "draft") return resubmitForReview ? "pending_review" : "draft";
  if (current === "rejected") return resubmitForReview ? "pending_review" : "rejected";
  return current;
}

assert.equal(canCreatorEditCampaign("draft"), true);
assert.equal(canCreatorEditCampaign("pending_review"), true);
assert.equal(canCreatorEditCampaign("published"), true);
assert.equal(canCreatorEditCampaign("rejected"), true);
assert.equal(canCreatorEditCampaign("paused"), false);
assert.equal(canCreatorEditCampaign("completed"), false);

assert.equal(statusAfterCreatorEdit("draft", false), "draft");
assert.equal(statusAfterCreatorEdit("draft", true), "pending_review");
assert.equal(statusAfterCreatorEdit("rejected", true), "pending_review");
assert.equal(statusAfterCreatorEdit("pending_review", true), "pending_review");
assert.equal(statusAfterCreatorEdit("published", true), "published");
assert.equal(statusAfterCreatorEdit("paused", true), "paused");
assert.equal(statusAfterCreatorEdit("completed", false), "completed");

// Never escalate to published via creator edit helper
for (const s of ["draft", "rejected", "pending_review", "paused"]) {
  assert.notEqual(statusAfterCreatorEdit(s, true), "published");
  assert.notEqual(statusAfterCreatorEdit(s, false), "published");
}

console.log("All status-map campaign edit tests passed.");
