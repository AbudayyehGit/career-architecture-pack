import test from "node:test";
import assert from "node:assert/strict";

/**
 * Pure reference helpers for Peer Notebook (peernotebook.com) contract tests.
 * Zero runtime DOM access, zero CI/token/governance metadata leakage.
 */

const LOCATION_ALIAS_MAP = Object.freeze({
  "123 Main St": "SITE-A",
  "456 Oak Ave": "SITE-B",
  "Community Center": "SITE-C",
});

function resolveLocationAlias(rawLocation, aliasMap = LOCATION_ALIAS_MAP) {
  if (typeof rawLocation !== "string") return "SITE-UNASSIGNED";
  const key = rawLocation.trim();
  if (!key) return "SITE-UNASSIGNED";
  return Object.hasOwn(aliasMap, key) ? aliasMap[key] : "SITE-OTHER";
}

function assembleFourPartStencil(parts, aliasMap = LOCATION_ALIAS_MAP) {
  const required = ["header", "serviceContext", "peerAction", "nextStep"];
  for (const key of required) {
    if (!parts || typeof parts[key] !== "string" || parts[key].trim() === "") {
      throw new TypeError(`Missing required stencil section: ${key}`);
    }
  }

  const locationAlias = resolveLocationAlias(parts.location, aliasMap);
  const assembled = [
    `[1] ${parts.header.trim()} (${locationAlias})`,
    `[2] ${parts.serviceContext.trim()}`,
    `[3] ${parts.peerAction.trim()}`,
    `[4] ${parts.nextStep.trim()}`,
  ].join("\n");

  return { locationAlias, text: assembled };
}

/**
 * Minimal in-memory model mirroring Dexie.js local queue semantics
 * and row-by-row wipe-on-sync acknowledgement handling.
 */
function createLocalQueue() {
  const rows = new Map();
  let nextSeq = 1;

  return {
    enqueue(payload) {
      if (!payload || typeof payload.text !== "string" || payload.text.trim() === "") {
        throw new TypeError("Queue payload requires non-empty text");
      }
      const id = `row-${nextSeq++}`;
      const record = {
        id,
        seq: nextSeq - 1,
        locationAlias: payload.locationAlias ?? "SITE-UNASSIGNED",
        text: payload.text,
        status: "pending",
      };
      rows.set(id, record);
      return record;
    },
    listPending() {
      return Array.from(rows.values())
        .filter((r) => r.status === "pending")
        .sort((a, b) => a.seq - b.seq);
    },
    size() {
      return rows.size;
    },
    has(id) {
      return rows.has(id);
    },
    async syncRowByRow(syncFn) {
      const syncedIds = [];
      const failedIds = [];

      for (const record of this.listPending()) {
        const result = await syncFn({ ...record });
        if (result && result.ok === true) {
          // Wipe row strictly after confirmed remote acknowledgement
          rows.delete(record.id);
          syncedIds.push(record.id);
        } else {
          failedIds.push(record.id);
        }
      }

      return { syncedIds, failedIds, remaining: rows.size };
    },
  };
}

test("PN-01: 4-part stencil assembly emits ordered sections and requires all parts", () => {
  const result = assembleFourPartStencil({
    header: "CalAIM H0038 Peer Support Check-In",
    location: "123 Main St",
    serviceContext: "Scheduled community wellness follow-up.",
    peerAction: "Reviewed coping plan and self-advocacy goals.",
    nextStep: "Confirm follow-up check-in next week.",
  });

  assert.equal(result.locationAlias, "SITE-A");
  const lines = result.text.split("\n");
  assert.equal(lines.length, 4);
  assert.match(lines[0], /^\[1\] /);
  assert.match(lines[1], /^\[2\] /);
  assert.match(lines[2], /^\[3\] /);
  assert.match(lines[3], /^\[4\] /);

  assert.throws(
    () =>
      assembleFourPartStencil({
        header: "Check-In",
        serviceContext: "Context",
        peerAction: "",
        nextStep: "Next",
      }),
    TypeError
  );
});

test("PN-02: client-peer Location-Alias strips raw street addresses and fails safe", () => {
  assert.equal(resolveLocationAlias("123 Main St"), "SITE-A");
  assert.equal(resolveLocationAlias("  456 Oak Ave  "), "SITE-B");
  assert.equal(resolveLocationAlias("Unlisted Private Address 999"), "SITE-OTHER");
  assert.equal(resolveLocationAlias(""), "SITE-UNASSIGNED");
  assert.equal(resolveLocationAlias(null), "SITE-UNASSIGNED");

  const stencil = assembleFourPartStencil({
    header: "Peer Session",
    location: "Unlisted Private Address 999",
    serviceContext: "Field outreach.",
    peerAction: "Active listening and resource referral.",
    nextStep: "Follow up by phone.",
  });

  assert.equal(stencil.text.includes("Unlisted Private Address 999"), false);
  assert.equal(stencil.text.includes("SITE-OTHER"), true);
});

test("PN-03: Dexie-style local queue preserves FIFO order and rejects empty payloads", () => {
  const queue = createLocalQueue();
  const r1 = queue.enqueue({ locationAlias: "SITE-A", text: "First note" });
  const r2 = queue.enqueue({ locationAlias: "SITE-B", text: "Second note" });

  assert.equal(queue.size(), 2);
  assert.deepEqual(
    queue.listPending().map((r) => r.id),
    [r1.id, r2.id]
  );
  assert.throws(() => queue.enqueue({ locationAlias: "SITE-A", text: "   " }), TypeError);
});

test("PN-04: row-by-row wipe-on-sync deletes only acknowledged rows and leaks no CI metadata", async () => {
  const queue = createLocalQueue();
  const r1 = queue.enqueue(
    assembleFourPartStencil({
      header: "Session 1",
      location: "123 Main St",
      serviceContext: "CalAIM H0038 peer workflow.",
      peerAction: "Goal check-in.",
      nextStep: "Schedule next session.",
    })
  );
  const r2 = queue.enqueue(
    assembleFourPartStencil({
      header: "Session 2",
      location: "456 Oak Ave",
      serviceContext: "CalAIM H0038 peer workflow.",
      peerAction: "Community linkage.",
      nextStep: "Confirm appointment.",
    })
  );
  const r3 = queue.enqueue(
    assembleFourPartStencil({
      header: "Session 3",
      location: "Community Center",
      serviceContext: "CalAIM H0038 peer workflow.",
      peerAction: "Self-care planning.",
      nextStep: "Weekly check-in.",
    })
  );

  const delivered = [];
  const outcome = await queue.syncRowByRow(async (row) => {
    delivered.push(row.id);
    if (row.id === r2.id) {
      return { ok: false }; // simulate transient failure on row 2
    }
    return { ok: true };
  });

  assert.deepEqual(outcome.syncedIds, [r1.id, r3.id]);
  assert.deepEqual(outcome.failedIds, [r2.id]);
  assert.equal(outcome.remaining, 1);
  assert.equal(queue.has(r1.id), false);
  assert.equal(queue.has(r2.id), true);
  assert.equal(queue.has(r3.id), false);
  assert.deepEqual(delivered, [r1.id, r2.id, r3.id]);

  // Verify no CI/token/governance markers leak into assembled note text
  const remainingText = queue.listPending()[0].text;
  for (const forbidden of [
    "GITHUB_TOKEN",
    "YOURADIUS_REPO_READ_TOKEN",
    "PEERNOTEBOOK_REPO_READ_TOKEN",
    "ci-quality-gate",
    "MANIFEST.sha256",
  ]) {
    assert.equal(remainingText.includes(forbidden), false);
  }
});
