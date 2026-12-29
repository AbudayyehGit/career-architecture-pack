# Requirements Traceability Matrix (RTM) — `YouRadius.com`

- **Owner:** Joe (`YouRadius.com` — Solutions Analyst & Application Developer)
- **Standards Baseline:** ISO/IEC/IEEE 29148 (Requirements), ISO/IEC/IEEE 42010 (Architecture), IEEE 1012 (Verification), ISO/IEC/IEEE 12207:2026 (Operations)
- **Effective Date:** December 29, 2026
- **CI Pipeline:** `.github/workflows/ci-quality-gate.yml`

---

## Traceability Mapping

| Req ID | Source Spec | Summary | Architecture / Control | Verification Case | CI Gate | Release / Ops Guard |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | `srs-youradius-quotes.md` | Explicit line-item classification (`materials`, `labor`, `fee`) | `ADR-001` (Reg 1521 separation) | `TC-03` | Stage 2 (`npm test -- --run`) | Pre-release checklist |
| **REQ-02** | `srs-youradius-quotes.md` | Integer-cent storage & no float accumulation | `ADR-001` (integer cents) | `TC-01`, `TC-02`, `TC-04` | Stage 2 (`npm test -- --run`) | Pre-release checklist |
| **REQ-03** | `srs-youradius-quotes.md` | Deterministic `ROUND_HALF_UP` rounding | `ADR-001` (`ROUND_HALF_UP`) | `TC-01`, `TC-02` | Stage 2 (`npm test -- --run`) | Pre-release checklist |
| **REQ-04** | `srs-youradius-quotes.md` | Separate taxable materials vs. exempt labor buckets | `ADR-001` (CDTFA Reg 1521) | `TC-03` | Stage 2 (`npm test -- --run`) | Audit fixture review |
| **REQ-05** | `srs-youradius-quotes.md` | Plain-English quote summary & export | UI / UX spec | `TC-04` | Stage 2 & Stage 3 | Release runbook |
| **NFR-01** | `srs-youradius-quotes.md` | Zero runtime AI (`AI_ENABLED = false`) | `ADR-001` | `TC-05` | Stage 2 & Stage 3 (`env`) | Release runbook §1.2 |
| **NFR-02** | `srs-youradius-quotes.md` | Light-mode `#F5F2EB` / `#1B365D`, WCAG 2.2, `48x48px` targets | Design / UI guardrails | Manual / lint checks | Stage 1 (`npm run lint`) | Pre-release checklist |
| **NFR-03** | `srs-youradius-quotes.md` | Same-origin CSP headers & zero third-party PII persistence | `ADR-001` | `TC-05` | Stage 3 (`verify-build.mjs`) | Release runbook §1.2 |
| **NFR-04** | `srs-youradius-quotes.md` | Merge blocked unless all 3 CI stages pass | `ci-quality-gate.yml` | `TC-01`–`TC-05` | Stages 1 → 2 → 3 | Branch protection / PR gate |

---

## Maintenance Rule
Update this matrix whenever a requirement ID is added, a test case changes, or a new ADR is accepted before tagging a release in `release-runbook.md`.
