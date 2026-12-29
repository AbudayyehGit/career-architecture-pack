
Stage Execution Order
​lint → unit-tests → verify-build
​A failure in an earlier stage halts downstream jobs immediately, preserving CI minutes and surfacing the exact failure boundary.
​3. Core Invariants Enforced
​1. Zero Runtime AI (ADR-001): Both unit-tests and verify-build explicitly inject AI_ENABLED="false" at the job environment level so runtime LLM paths remain disabled during verification.
​2. Deterministic Integer-Cent Math: Unit tests verify that all currency calculations avoid floating-point drift and round strictly using ROUND_HALF_UP integer-cent arithmetic.
​3. CDTFA Reg 1521 Compliance: Test suites verify the strict separation of taxable materials from non-taxable installation labor across quote builder scenarios.
​4. Build Gate Integrity: scripts/verify-build.mjs validates the compiled production output before any release tag is cut.
​4. Triggers & Branch Protection
​Triggers:
​push to main
​pull_request targeting main
​workflow_dispatch (manual browser-based re-run)
​Branch Protection Recommendation:
​Enable Require status checks to pass before merging on main in GitHub Settings → Branches, selecting all three jobs (Stage 1: Lint & Static Checks, Stage 2: Deterministic Math & Tax Tests, Stage 3: Build & Gate Verification).
​5. Maintenance & Troubleshooting Notes
​Test Runner Changes: If the repository switches test runners (e.g., Vitest, Jest, or Node's built-in node --test), update the npm test -- --run command in .github/workflows/ci-quality-gate.yml.
​Script Location: If verify-build.mjs resides at the repository root rather than inside scripts/, update the Stage 3 step to node verify-build.mjs.
​Zero-Secret Rule: This CI workflow requires zero API keys or repository secrets.
