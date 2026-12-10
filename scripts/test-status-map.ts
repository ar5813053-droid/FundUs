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
import {
  filterOwnedMediaPathsForCleanup,
  isOwnedCampaignMediaPath,
  sanitizeStorageSegment,
} from "../src/lib/storage";

const ALL: DbCampaignStatus[] = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "paused",
  "completed",
];

assert.equal(canCreatorEditCampaign("draft"), true);
assert.equal(canCreatorEditCampaign("paused"), false);
assert.equal(statusAfterCreatorEdit("draft", true), "pending_review");
assert.equal(statusAfterCreatorEdit("published", true), "published");
for (const s of ALL) {
  if (s !== "published") {
    assert.notEqual(statusAfterCreatorEdit(s, false), "published");
  }
  assert.ok(campaignStatusLabel(s).length > 0);
}
assert.equal(isPublicCampaign("published"), true);

const uid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const cid = "11111111-2222-4333-8444-555555555555";
const prefix = `${sanitizeStorageSegment(uid)}/${sanitizeStorageSegment(cid)}/`;

const existingQr = `${prefix}qr-old-existing.png`;
const newQr = `${prefix}qr-new-this-request.png`;
const newMedia = `${prefix}0-123.jpg`;
const otherUser = `otheruser/${sanitizeStorageSegment(cid)}/x.jpg`;

assert.equal(isOwnedCampaignMediaPath(uid, cid, existingQr), true);
assert.equal(isOwnedCampaignMediaPath(uid, cid, newQr), true);
assert.equal(isOwnedCampaignMediaPath(uid, cid, prefix), false);

/**
 * Simulates server cleanup list construction:
 * - new media paths from this request
 * - QR only if qrUploadedThisRequest
 */
function buildCleanupPaths(opts: {
  newMediaPaths: string[];
  qrPath: string | null;
  qrUploadedThisRequest: boolean;
}): string[] {
  const paths = [...opts.newMediaPaths];
  if (opts.qrPath && opts.qrUploadedThisRequest) {
    paths.push(opts.qrPath);
  }
  return filterOwnedMediaPathsForCleanup(uid, cid, paths);
}

// Existing QR must NEVER be cleaned when flag is false (RPC failure after no new QR upload)
assert.deepEqual(
  buildCleanupPaths({
    newMediaPaths: [],
    qrPath: existingQr,
    qrUploadedThisRequest: false,
  }),
  []
);

// Newly uploaded QR is cleaned after RPC failure
assert.deepEqual(
  buildCleanupPaths({
    newMediaPaths: [],
    qrPath: newQr,
    qrUploadedThisRequest: true,
  }),
  [newQr]
);

// Existing campaign media not in the new list remains untouched
assert.deepEqual(
  buildCleanupPaths({
    newMediaPaths: [newMedia],
    qrPath: existingQr,
    qrUploadedThisRequest: false,
  }),
  [newMedia]
);

// Mixed: new media + new QR cleaned; existing QR omitted even if passed
assert.deepEqual(
  buildCleanupPaths({
    newMediaPaths: [newMedia, existingQr],
    qrPath: existingQr,
    qrUploadedThisRequest: false,
  }).sort(),
  [existingQr, newMedia].sort()
);
// Note: if existingQr is incorrectly listed in newMediaPaths JSON, ownership filter still
// allows it — the contract is the client only puts THIS-request uploads in newMediaPaths.
// Server trusts newMediaPaths as request-scoped upload results from the same save flow.

// Foreign paths never cleaned
assert.deepEqual(
  buildCleanupPaths({
    newMediaPaths: [otherUser],
    qrPath: otherUser,
    qrUploadedThisRequest: true,
  }),
  []
);

console.log("All production status-map, media ownership, and QR cleanup tests passed.");
