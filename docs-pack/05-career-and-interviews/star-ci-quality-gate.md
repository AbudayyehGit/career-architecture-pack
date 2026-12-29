# STAR Note — Dual-Lane CI Quality Gate & `ADR-001` Enforcement

- **Owner:** H. Joe Abudayyeh *(Role scope: Systems QA Analyst / Solutions Developer)*
- **Effective Date:** December 29, 2026
- **Delivery Target:** 60–90 seconds, unassisted (Lane A W-2 interviews)
- **Related Artifacts:** `ADR-001`, `.github/workflows/ci-quality-gate.yml`, `tests/quote-math.test.mjs`, `scripts/verify-build.mjs`

---

## Situation
A quoting workflow for California trade shops (`YouRadius.com`) needed repeatable verification for currency rounding and sales-tax separation while keeping private career/governance documents isolated from the application repository.

## Task
Separate the career/governance pack from the `YouRadius.com` application repository and build a three-stage CI gate enforcing `ADR-001` (`AI_ENABLED=false`, integer-cent `ROUND_HALF_UP`, CDTFA Reg 1521 tax separation) without over-engineering or sharing broad credentials.

## Action
- **Dual-lane repository split:** Kept private career/charter notes in `career-architecture-pack` and isolated runtime code and math tests (`tests/quote-math.test.mjs`) in `youradius.com`.
- **Cross-repo CI checkout:** Configured Stage 2 (`unit-tests`) in `.github/workflows/ci-quality-gate.yml` to check out `youradius.com` (`main`) into `app-repo` using a fine-grained, read-only secret (`YOURADIUS_REPO_READ_TOKEN`, Contents and Metadata Read-only, stored only in the workflow repo with `persist-credentials: false`).
- **Deterministic math & zero-runtime-AI gate:** Injected `AI_ENABLED: "false"` across Stages 2 and 3, executed Node's built-in test runner (`node --test tests/*.test.mjs`) verifying half-cent ties (1,000x repeatability), integer-cent drift immunity, CDTFA Reg 1521 taxable-materials vs. exempt-labor/fee isolation, and zero/invalid-input guards, then validated build output and required docs via `scripts/verify-build.mjs`.
- **Baseline release control:** Added `docs-pack/MANIFEST.sha256` to lock critical code and spec digests before tagging `v0.1.0-baseline`.

## Result
Stages 1–3 (lint, cross-repo deterministic unit tests, and `verify-build.mjs`) pass with zero runtime AI dependencies, zero secrets exposed, and a clean audit trail mapping requirements directly to automated checks—built with clear, scoped ownership and no inflated complexity.
