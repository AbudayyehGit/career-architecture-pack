# STAR Note — Peer Notebook (`peernotebook.com`) Offline-First Workflow

- **Owner:** H. Joe Abudayyeh *(Role scope: Systems QA Analyst / Solutions Developer)*
- **Effective Date:** December 29, 2026
- **Delivery Target:** 60–90 seconds, unassisted (Lane A W-2 interviews)
- **Workflow Scope:** CalAIM H0038 peer-support note-drafting workflow (browser-local helper only — **not an EHR** and not a system of record).

---

## Situation
Peer-support staff documenting community check-ins in the field needed a fast, structured note-drafting aid compatible with intermittent connectivity, without storing raw client street addresses in draft text or relying on a full EHR integration.

## Task
Design and verify a Manifest V3 browser extension (`peernotebook.com`) supporting CalAIM H0038 structured drafting while minimizing local data retention, isolating runtime UI from CI/governance metadata, and keeping verification automated.

## Action
- **Structured 4-part stencils & Location-Alias:** Built deterministic 4-part stencil assembly (`header`, `serviceContext`, `peerAction`, `nextStep`) paired with client-peer Location-Alias mapping so raw addresses are replaced with short site tokens before queue storage.
- **Offline-first queue with row-by-row wipe-on-sync:** Modeled local persistence on Dexie.js in FIFO order and enforced row-by-row wipe-on-sync—each local record is deleted strictly after its individual remote sync acknowledgement succeeds (partial failures retain only unacknowledged rows for retry).
- **CI & scope isolation:** Added standalone Node contract tests (`tests/stencil.test.mjs`) run via an isolated read-only cross-repo workflow job (`PEERNOTEBOOK_REPO_READ_TOKEN`, Contents & Metadata Read-only, 30-day rotation, separate from `YOURADIUS_REPO_READ_TOKEN`). Kept CI/token/governance docs completely out of extension runtime and DOM injection code.

## Result
Automated checks verify stencil completeness, Location-Alias stripping, FIFO queue ordering, row-by-row wipe-on-sync failure safety, and zero CI metadata leakage—supporting practical CalAIM H0038 peer-support drafting without claiming EHR scope or inflated architecture.

---

## Factual Resume Bullets (Lane A Ready)
- Built and verified an offline-first Manifest V3 browser extension (`peernotebook.com`) supporting CalAIM H0038 peer-support drafting workflows (non-EHR helper) with 4-part stencils and client-peer Location-Alias address redaction.
- Implemented Dexie.js local queueing with row-by-row wipe-on-sync acknowledgements and automated `node:test` verification covering partial-failure retention, FIFO ordering, and strict separation of runtime DOM code from CI/governance metadata.
