# STAR Trade-Off Interview Scripts (60–90 Seconds)

- **Owner:** H. Joe Abudayyeh
- **Effective Date:** December 29, 2026
- **Usage:** Rehearsed, unvarnished answers for Lane A (W-2 Systems QA / Solutions Developer) and Lane B (`YouRadius.com`) interviews. Keep delivery direct and under 90 seconds each.

---

## Script 1: Zero-Runtime AI & Deterministic Pricing (`ADR-001`)
**Use when asked:** *"How do you integrate AI into production workflows?"* or *"Tell me about an architectural trade-off you made."*

- **Situation:** Small trade shops (HVAC, plumbing, electrical) rely on fragile spreadsheets for job quotes where rounding drift and misclassified tax lines (CDTFA Reg 1521 materials vs. labor) silently erode margins.
- **Task:** Build a browser-based quoting tool that eliminated manual formula errors without introducing API latency, token costs, or hallucinated math at quote time.
- **Action:** I enforced **ADR-001**: use generative AI strictly during development as a spec-driven prototyping accelerator, while setting `AI_ENABLED = false` at runtime. All pricing math was locked to integer-cent `ROUND_HALF_UP` arithmetic with explicit tax-separation rules and unit-test verification gates.
- **Result:** The resulting quote engine runs with zero ongoing LLM spend, zero rounding drift, and 100% auditable outputs—trading flashy runtime AI features for reliability and predictable unit economics.

---

## Script 2: Auditing Existing Workflows Before Writing Software
**Use when asked:** *"How do you approach a messy or ambiguous operational problem?"*

- **Situation:** Teams often jump straight into building new dashboards or buying software before understanding where friction actually lives in their day-to-day process.
- **Task:** Across deployments—from rolling out 500+ enterprise Windows workstations via PXE/SCCM at BMO and Old National Bank to public-health data QA for CDC/IDPH initiatives—the goal was reducing error rates without disrupting active operations.
- **Action:** I map the *existing* workflow first, isolate repeatable bottlenecks, write clear acceptance criteria (ISO/IEC/IEEE 29148-style), and implant minimal deterministic checks or automation only where failure costs are highest.
- **Result:** Faster onboarding, fewer manual rework loops, and documentation that any technician or QA reviewer can follow without guesswork.

---

## Script 3: Scope Discipline & Rejecting Inflated Complexity
**Use when asked:** *"How do you handle scope creep or limited engineering resources?"*

- **Situation:** Operating as a solo developer or small QA contributor means every extra moving part—microservices, complex cloud setups, or unverified dependencies—adds maintenance debt you can't afford.
- **Task:** Deliver team-grade engineering rigor (requirements traceability, automated CI checks, accessible light-mode UI) within a strict 10–18 hour/week execution cadence.
- **Action:** I separate strict compliance/math invariants from nice-to-have features, keep infrastructure browser- and edge-first, and rely on automated CI gates (lint, unit tests, build verification) instead of manual QA checklists.
- **Result:** Clean, maintainable repos with defensible trade-offs and zero unverified claims—built to ship reliably now and scale cleanly later if real demand justifies it.
