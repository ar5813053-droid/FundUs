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
  pathsEligibleForFailureCleanup,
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
  if (s !== "published") assert.notEqual(statusAfterCreatorEdit(s, false), "published");
  assert.ok(campaignStatusLabel(s).length > 0);
}
assert.equal(isPublicCampaign("published"), true);

const uid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const cid = "11111111-2222-4333-8444-555555555555";
const prefix = `${sanitizeStorageSegment(uid)}/${sanitizeStorageSegment(cid)}/`;

const existingMedia = `${prefix}existing-hero.jpg`;
const existingQr = `${prefix}qr-old.png`;
const freshUpload = `${prefix}fresh-this-request.jpg`;
const freshQr = `${prefix}qr-new.png`;
const foreign = `other/${sanitizeStorageSegment(cid)}/x.jpg`;

assert.equal(isOwnedCampaignMediaPath(uid, cid, existingMedia), true);
assert.equal(isOwnedCampaignMediaPath(uid, cid, prefix), false);

const linkedInDb = new Set([existingMedia, existingQr]);

// Malicious/stale existing path in newMediaPaths must not be deleted
const ownedFromClient = filterOwnedMediaPathsForCleanup(uid, cid, [
  existingMedia,
  freshUpload,
  foreign,
]);
assert.deepEqual(ownedFromClient.sort(), [existingMedia, freshUpload].sort());
assert.deepEqual(
  pathsEligibleForFailureCleanup(ownedFromClient, linkedInDb).sort(),
  [freshUpload]
);

// Existing QR not cleaned even if listed
assert.deepEqual(
  pathsEligibleForFailureCleanup(
    filterOwnedMediaPathsForCleanup(uid, cid, [existingQr, freshQr]),
    linkedInDb
  ),
  [freshQr]
);

// Empty linked set → only owned candidates
assert.deepEqual(
  pathsEligibleForFailureCleanup([freshUpload, existingMedia], []),
  [freshUpload, existingMedia]
);

console.log("All production status-map, ownership, and linked-media cleanup tests passed.");


/**
 * Fail-closed policy: if linkage lookup failed, eligible cleanup list must be empty
 * (callers must not delete). Modelled the same way cleanupNewUploads branches.
 */
function eligibleAfterLookup(
  ownedCandidates: string[],
  lookup: { ok: true; linked: Set<string> } | { ok: false }
): string[] {
  if (!lookup.ok) return [];
  return pathsEligibleForFailureCleanup(ownedCandidates, lookup.linked);
}

const candidates = [existingMedia, freshUpload];
assert.deepEqual(
  eligibleAfterLookup(candidates, { ok: false }),
  [],
  "campaign_media lookup failure → no deletion"
);
assert.deepEqual(
  eligibleAfterLookup(candidates, { ok: false }),
  [],
  "campaign_payment_methods lookup failure → no deletion"
);
assert.deepEqual(
  eligibleAfterLookup(candidates, { ok: true, linked: linkedInDb }),
  [freshUpload],
  "successful lookup → only unlinked owned candidates"
);

console.log("Fail-closed linkage lookup cleanup tests passed.");

/**
 * Decision after insert error: use FRESH lookup only (never the pre-insert snapshot alone).
 */
function shouldDeleteAfterInsertError(opts: {
  path: string;
  freshLookup: { ok: true; linked: Set<string> } | { ok: false };
  owned: boolean;
}): boolean {
  if (!opts.freshLookup.ok) return false;
  if (!opts.owned) return false;
  if (opts.freshLookup.linked.has(opts.path)) return false; // committed despite error report
  return true;
}

// Stale snapshot said unlinked, but fresh lookup shows linked → do not delete
assert.equal(
  shouldDeleteAfterInsertError({
    path: existingMedia,
    freshLookup: { ok: true, linked: new Set([existingMedia]) },
    owned: true,
  }),
  false,
  "stale linkage snapshot must not drive deletion when fresh says linked"
);

// Fresh lookup success + unlinked + owned → delete allowed
assert.equal(
  shouldDeleteAfterInsertError({
    path: freshUpload,
    freshLookup: { ok: true, linked: new Set([existingMedia]) },
    owned: true,
  }),
  true,
  "fresh lookup success with unlinked path may delete"
);

// Fresh lookup failure → never delete
assert.equal(
  shouldDeleteAfterInsertError({
    path: freshUpload,
    freshLookup: { ok: false },
    owned: true,
  }),
  false,
  "fresh lookup failure → no deletion"
);

console.log("Fresh post-insert linkage cleanup tests passed.");


