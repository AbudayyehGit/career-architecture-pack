# Software Requirements Specification (SRS) — `YouRadius.com` Quote Engine

- **Owner:** Joe (`YouRadius.com` — Solutions Analyst & Application Developer)
- **Standards Baseline:** ISO/IEC/IEEE 29148 (Requirements Engineering) & ISO/IEC/IEEE 42010 (`ADR-001`)
- **Effective Date:** December 29, 2026
- **Target Scope:** **$49 Sheet & Quote Audit** helpers and **DIY Custom Quote Builder** (Calc & LogOps Toolbox) for 3–25 truck HVAC, plumbing, and electrical shops.

---

## 1. Functional Requirements

- **REQ-01 — Line-Item Classification:** Every quote line item MUST be explicitly tagged as `materials` (taxable) or `labor` (exempt installation labor where applicable under CDTFA Reg 1521) or `fee` (with explicit taxability flag).
- **REQ-02 — Integer-Cent Storage & Arithmetic:** Monetary inputs MUST be normalized to integer cents before calculation; floating-point values MUST NOT be used to accumulate subtotals, discounts, or taxes.
- **REQ-03 — Deterministic Rounding:** Rounding operations MUST apply `ROUND_HALF_UP` explicitly and produce identical outputs across repeated runs with identical inputs.
- **REQ-04 — Separate Tax Buckets:** Quotes MUST compute taxable-material subtotals and non-taxable labor subtotals independently before applying jurisdiction tax rates.
- **REQ-05 — Quote Summary & Export:** Users MUST be able to review line-by-line subtotals, tax totals, and final totals in plain trade-shop terms and export/print a clean quote summary.

## 2. Non-Functional & Compliance Requirements

- **NFR-01 — Zero Runtime AI (`ADR-001`):** Production quote calculation paths MUST run with `AI_ENABLED = false` and make zero runtime LLM API calls.
- **NFR-02 — Accessibility & Field Ergonomics:** Interfaces MUST use the light-mode sandstone/navy palette (`#F5F2EB` / `#1B365D`), meet WCAG 2.2 AA/AAA contrast, and provide at least `48x48px` touch targets for phone/tablet estimators.
- **NFR-03 — Security & Privacy Headers:** Deployments MUST enforce strict same-origin Content Security Policy (CSP) headers and avoid persisting customer PII in third-party analytics stores.
- **NFR-04 — Build & CI Gate:** No pull request may merge to `main` unless `.github/workflows/ci-quality-gate.yml` passes all three stages (lint, deterministic math/tax unit tests, and `verify-build.mjs`).

## 3. Acceptance Criteria

- Boundary rounding tests (`0.5` cent half-up ties, negative/zero guards, multi-line discounts) pass deterministically.
- Mixed HVAC/plumbing/electrical quote fixtures with materials + labor verify exact CDTFA Reg 1521 tax isolation.
- Production build succeeds with `AI_ENABLED=false` and zero console/CSP violations on verification checks.
