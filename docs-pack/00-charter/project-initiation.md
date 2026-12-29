# Project Initiation Charter — Career Positioning & Architecture Rigor

- **Owner:** H. Joe Abudayyeh *(public storefront attribution: Joe)*
- **Effective Date:** December 29, 2026
- **Positioning Anchor:** `Systems QA Analyst / Solutions Developer | Applied LLM Integration / Deterministic Workflows`
- **Operating Cadence:** 10–18 focused hours/week (2–3 hrs/day, 5–6 days/week; zero overnight shifts)

---

## 1. Objective & Dual-Lane Scope

Establish verifiable, team-grade engineering artifacts and zero-dilution career positioning without inflated titles or overclaimed hyperscale experience.

- **Lane A — W-2 / Enterprise Track:** Systems QA Analyst & Solutions Developer (workflow auditing, deterministic requirements, regulatory/HIPAA/CalAIM compliance, enterprise deployment QA).
- **Lane B — Micro-Studio Track (`YouRadius.com`):** Solutions Analyst & Application Developer delivering the **$49 Sheet & Quote Audit** and **DIY Custom Quote Builder** for 3–25 truck HVAC, plumbing, and electrical shops.

## 2. Core Constraints & Guardrails

- **Standards Baseline:** ISO/IEC/IEEE 12207:2026 (Lifecycle), 29148 (Requirements), 42010 (Architecture).
- **Runtime Rule (`ADR-001`):** `AI_ENABLED = false` in production; integer-cent `ROUND_HALF_UP` math; CDTFA Reg 1521 tax separation; strict same-origin CSP headers.
- **UI Standard:** Light-mode sandstone/navy palette (`#F5F2EB` / `#1B365D`), WCAG 2.2 AA/AAA contrast, 48x48px minimum touch targets.
- **Title Discipline:** No "Architect," "Principal," "Senior," "Full-Stack," or raw hour totals on public resumes.

---

## 3. Phase Plan & Exit Criteria (90-Day Runway)

| Phase | Timeline | Weekly Budget | Key Deliverables | Done When |
| :--- | :--- | :--- | :--- | :--- |
| **1. Foundation & CI Gate** | Days 1–30 | 5–6 sessions (2–3 hrs) | Target-specific resume lanes; committed `SRS`, `SAD`, `ADR-001`; 3-stage GitHub Actions pipeline (lint -> unit tests -> `verify-build.mjs`). | Every PR on the flagship repo passes automated checks with zero manual overrides. |
| **2. Governance & Telemetry** | Days 31–60 | 5–6 sessions (2–3 hrs) | Dependency/SAST scanning (CodeQL/Semgrep), error telemetry (Sentry/OpenTelemetry), `CONTRIBUTING.md` PR checklist, 2 additional ADRs. | Flagship repo demonstrates team-grade review, security, and observability hygiene. |
| **3. Scale Literacy & Rehearsal** | Days 61–90 | 5–6 sessions (2–3 hrs) | One reference scaling diagram (queue/worker, caching, idempotency, retry/backoff) + 3 rehearsed 60–90s STAR interview narratives. | You can defend trade-offs unassisted in both trade-shop and enterprise interviews. |

---

## 4. Storage & Archival Rules

- **GitHub (`career-architecture-pack`):** Live, private versioned source of truth for career/charter docs.
- **GitHub (`youradius.com`):** Public/product technical specs (`SRS`, `SAD`, `ADR-001`, verification plans, CI gates).
- **Google Drive:** Occasional read-only `.zip` snapshot downloaded from GitHub Releases at each 30-day milestone.
