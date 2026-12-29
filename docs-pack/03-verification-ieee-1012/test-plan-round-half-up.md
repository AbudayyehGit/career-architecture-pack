# Verification & Test Plan — `ROUND_HALF_UP` & CDTFA Reg 1521

- **Owner:** Joe (`YouRadius.com` — Solutions Analyst & Application Developer)
- **Standards Baseline:** IEEE 1012 (Verification & Validation) & ISO/IEC/IEEE 42010 (`ADR-001`)
- **Effective Date:** December 29, 2026
- **CI Execution:** Stage 2 (`npm test -- --run`) and Stage 3 (`scripts/verify-build.mjs`) in `.github/workflows/ci-quality-gate.yml` with `AI_ENABLED=false`.

---

## 1. Test Objectives
1. Prove that monetary calculations use integer-cent inputs and `ROUND_HALF_UP` without floating-point drift.
2. Prove that **CDTFA Reg 1521** tax separation applies sales tax only to taxable materials/buckets and excludes non-taxable installation labor.
3. Verify that production builds execute with `AI_ENABLED=false` and zero runtime AI fallback paths.

---

## 2. Required Test Matrix

| Test ID | Requirement | Scenario / Input | Expected Output | Gate |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | `REQ-02`, `REQ-03` | Exact half-cent tie (`+0.5` cent boundary, e.g., `$10.005` / integer-scaled half) | Rounds up away from zero (`ROUND_HALF_UP`), repeatable across 1,000 runs | Stage 2 |
| **TC-02** | `REQ-02`, `REQ-03` | Classic float trap (`0.1 + 0.2`, `19.99 * 3`, `1.005` scaled) | Exact integer-cent result; no `0.30000000000000004` leakage | Stage 2 |
| **TC-03** | `REQ-01`, `REQ-04` | Mixed HVAC/plumbing/electrical quote (materials + labor + flat fee) | Tax calculated strictly on taxable materials bucket; labor exempt unless flagged | Stage 2 |
| **TC-04** | `REQ-02`, `REQ-05` | Zero, empty, or invalid numeric inputs | Safe guard error or `0` cent total; no `NaN` or `Infinity` | Stage 2 |
| **TC-05** | `NFR-01`, `NFR-04` | CI/build environment with `AI_ENABLED=false` | Zero runtime AI invocations; `verify-build.mjs` exits `0` | Stage 3 |

---

## 3. Pass / Fail & Triage Rules
- Any failure in **TC-01** through **TC-05** blocks merge to `main`.
- Reproduce failures deterministically in CI before editing quote formulas; add a regression fixture for every bug caught during a **$49 Sheet & Quote Audit**.
