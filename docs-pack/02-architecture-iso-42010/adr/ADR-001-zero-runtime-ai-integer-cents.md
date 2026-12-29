# ADR-001: Zero Runtime AI & Integer-Cent `ROUND_HALF_UP` Arithmetic

- **Status:** Accepted (In Force)
- **Date:** December 29, 2026
- **Owner:** Joe (`YouRadius.com` — Solutions Analyst & Application Developer)
- **Standards Baseline:** ISO/IEC/IEEE 42010 (Architecture Decision Record)
- **Applies To:** **$49 Sheet & Quote Audit** utilities and **DIY Custom Quote Builder** (`youradius.com`)

---

## 1. Context
Small California trade shops (3–25 truck HVAC, plumbing, and electrical contractors) frequently rely on brittle spreadsheets where floating-point rounding drift and misclassified tax lines (taxable materials vs. non-taxable installation labor under **CDTFA Reg 1521**) silently erode job margins.

While generative LLMs accelerate development-time specification and prototyping, invoking an LLM at runtime inside a quoting engine introduces unacceptable risks: non-deterministic arithmetic, network latency, recurring token costs, and data-privacy exposure.

## 2. Decision
1. **Zero Runtime AI (`AI_ENABLED = false`):** Generative AI is strictly excluded from production quote execution. All runtime pricing, markup, discount, and tax calculations are executed purely by deterministic client/edge code.
2. **Integer-Cent Arithmetic (`ROUND_HALF_UP`):** All monetary values are stored and calculated internally as integers (cents) rather than floating-point numbers. Rounding operations explicitly apply `ROUND_HALF_UP` before formatting for display.
3. **Explicit Tax-Line Separation (CDTFA Reg 1521):** Taxable materials and non-taxable installation labor are modeled as distinct line-item categories with separate subtotal buckets before applying jurisdiction tax rates.
4. **CI Enforcement:** Both `.github/workflows/ci-quality-gate.yml` Stages 2 and 3 enforce `AI_ENABLED: "false"` in the environment and block merges if any `ROUND_HALF_UP` or CDTFA Reg 1521 unit test fails.

## 3. Consequences
- **Positive:** Zero ongoing LLM API cost; instant offline/edge-capable calculations; 100% repeatable and auditable totals; simplified privacy and CSP posture.
- **Trade-Off:** No free-form natural-language quote parsing at runtime; structured form inputs are required instead (aligned with plain-English trade-shop UX and 48×48px field touch targets).

## 4. Verification
- Automated unit tests in Stage 2 (`npm test -- --run`) validating boundary rounding cases and CDTFA Reg 1521 splits.
- Build gate (`scripts/verify-build.mjs`) in Stage 3 verifying production bundle integrity with `AI_ENABLED = false`.
