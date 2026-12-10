/**
 * Tests production helpers in src/lib/status-map.ts and src/lib/storage.ts
 * Run: node --import tsx scripts/test-status-map.ts
 */
import assert from "node:assert/strict";
import {
  canCreatorEditCampaign,
  statusAfterCreatorEdit,
  campaignStatusLabel,
  isPublicCampaign,
} from "../src/lib/status-map";
import type { DbCampaignStatus } from "../src/types/database";
import { isOwnedCampaignMediaPath, sanitizeStorageSegment } from "../src/lib/storage";

const ALL: DbCampaignStatus[] = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "paused",
  "completed",
];

assert.equal(canCreatorEditCampaign("draft"), true);
assert.equal(canCreatorEditCampaign("pending_review"), true);
assert.equal(canCreatorEditCampaign("published"), true);
assert.equal(canCreatorEditCampaign("rejected"), true);
assert.equal(canCreatorEditCampaign("paused"), false);
assert.equal(canCreatorEditCampaign("completed"), false);

assert.equal(statusAfterCreatorEdit("draft", false), "draft");
assert.equal(statusAfterCreatorEdit("draft", true), "pending_review");
assert.equal(statusAfterCreatorEdit("rejected", false), "rejected");
assert.equal(statusAfterCreatorEdit("rejected", true), "pending_review");
assert.equal(statusAfterCreatorEdit("pending_review", true), "pending_review");
assert.equal(statusAfterCreatorEdit("published", true), "published");
assert.equal(statusAfterCreatorEdit("paused", true), "paused");
assert.equal(statusAfterCreatorEdit("completed", false), "completed");

for (const s of ALL) {
  if (s === "published") {
    assert.equal(statusAfterCreatorEdit(s, true), "published");
    continue;
  }
  assert.notEqual(statusAfterCreatorEdit(s, true), "published");
  assert.notEqual(statusAfterCreatorEdit(s, false), "published");
}

for (const s of ALL) {
  assert.ok(campaignStatusLabel(s).length > 0);
}
assert.equal(isPublicCampaign("published"), true);
assert.equal(isPublicCampaign("draft"), false);

const uid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const cid = "11111111-2222-4333-8444-555555555555";
const prefix = `${sanitizeStorageSegment(uid)}/${sanitizeStorageSegment(cid)}/`;
assert.equal(isOwnedCampaignMediaPath(uid, cid, `${prefix}0-1.jpg`), true);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `other/${cid}/x.jpg`), false);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `${prefix}../secret`), false);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `/${prefix}x`), false);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `${prefix}`), true);

// Document expected RPC status matrix (must match SQL function)
const allowed = new Set([
  "draft->draft",
  "draft->pending_review",
  "rejected->rejected",
  "rejected->pending_review",
  "pending_review->pending_review",
  "published->published",
]);
for (const from of ALL) {
  for (const to of ALL) {
    const key = `${from}->${to}`;
    const appNext = statusAfterCreatorEdit(from, to === "pending_review");
    if (from === "draft" || from === "rejected") {
      // resubmit flag only requests pending_review; other targets not produced by helper
    }
    if (allowed.has(key)) {
      if (from === "draft" && to === "pending_review") {
        assert.equal(statusAfterCreatorEdit("draft", true), "pending_review");
      }
      if (from === "published" && to === "published") {
        assert.equal(statusAfterCreatorEdit("published", false), "published");
      }
    } else if (to === "published" && from !== "published") {
      assert.notEqual(appNext, "published");
    }
  }
}

console.log("All production status-map and media ownership tests passed.");
