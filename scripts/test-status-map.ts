/**
 * Tests the actual production helpers in src/lib/status-map.ts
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
import { isOwnedCampaignMediaPath } from "../src/lib/storage";

const ALL: DbCampaignStatus[] = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "paused",
  "completed",
];

// canCreatorEditCampaign
assert.equal(canCreatorEditCampaign("draft"), true);
assert.equal(canCreatorEditCampaign("pending_review"), true);
assert.equal(canCreatorEditCampaign("published"), true);
assert.equal(canCreatorEditCampaign("rejected"), true);
assert.equal(canCreatorEditCampaign("paused"), false);
assert.equal(canCreatorEditCampaign("completed"), false);

// statusAfterCreatorEdit — every status
assert.equal(statusAfterCreatorEdit("draft", false), "draft");
assert.equal(statusAfterCreatorEdit("draft", true), "pending_review");
assert.equal(statusAfterCreatorEdit("rejected", false), "rejected");
assert.equal(statusAfterCreatorEdit("rejected", true), "pending_review");
assert.equal(statusAfterCreatorEdit("pending_review", false), "pending_review");
assert.equal(statusAfterCreatorEdit("pending_review", true), "pending_review");
assert.equal(statusAfterCreatorEdit("published", false), "published");
assert.equal(statusAfterCreatorEdit("published", true), "published");
assert.equal(statusAfterCreatorEdit("paused", true), "paused");
assert.equal(statusAfterCreatorEdit("paused", false), "paused");
assert.equal(statusAfterCreatorEdit("completed", true), "completed");
assert.equal(statusAfterCreatorEdit("completed", false), "completed");

// Creators cannot auto-publish via this helper
for (const s of ALL) {
  if (s === "published") {
    assert.equal(statusAfterCreatorEdit(s, true), "published");
    continue;
  }
  assert.notEqual(
    statusAfterCreatorEdit(s, true),
    "published",
    `resubmit from ${s} must not publish`
  );
  assert.notEqual(
    statusAfterCreatorEdit(s, false),
    "published",
    `save from ${s} must not publish`
  );
}

// Labels exist for all
for (const s of ALL) {
  assert.ok(campaignStatusLabel(s).length > 0);
}
assert.equal(isPublicCampaign("published"), true);
assert.equal(isPublicCampaign("pending_review"), false);

// Media path ownership
const uid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const cid = "11111111-2222-4333-8444-555555555555";
assert.equal(
  isOwnedCampaignMediaPath(uid, cid, `${uid.replace(/-/g, "").slice(0, 0)}`),
  false
);
// sanitize strips non-alphanumeric from uuid? sanitize keeps alphanumeric and _-
const path = `${uid}/${cid}/0-123.jpg`;
// sanitizeStorageSegment keeps a-zA-Z0-9_- so UUID hyphens are stripped!
// Check actual behavior:
import { sanitizeStorageSegment } from "../src/lib/storage";
const expectedPrefix = `${sanitizeStorageSegment(uid)}/${sanitizeStorageSegment(cid)}/`;
assert.ok(expectedPrefix.length > 2);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `${expectedPrefix}0-1.jpg`), true);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `other/${cid}/x.jpg`), false);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `${expectedPrefix}../secret`), false);
assert.equal(isOwnedCampaignMediaPath(uid, cid, `/${expectedPrefix}x`), false);

console.log("All production status-map and media ownership tests passed.");
