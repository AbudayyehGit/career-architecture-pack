# Career Positioning & Architecture Pack (Private)

- **Owner:** H. Joe Abudayyeh
- **Positioning Anchor:** `Systems QA Analyst / Solutions Developer | Applied LLM Integration / Deterministic Workflows`
- **Cadence:** 10–18 focused hours/week (2–3 hrs/day, 5–6 days/week)
- **Visibility:** **Private Repository** — keep strictly separated from public client/product repositories.

## Directory Index

### `00-charter/`
- `project-initiation.md` — 90-day charter, constraints, and phase exit criteria.
- `positioning-lanes.md` — Dual-lane separation rules:
  - **Lane A:** W-2 / Enterprise Systems QA Analyst & Solutions Developer
  - **Lane B:** YouRadius.com — Solutions Analyst & Application Developer

### `05-career-and-interviews/`
- `lane-a-qa-solutions-notes.md` — Role mapping and resume guardrails for regulated/workflow-driven W-2 roles (no inflated titles, no raw hour counts).
- `lane-b-youradius-notes.md` — Plain-English trade-shop positioning and offer notes.
- `star-tradeoff-scripts.md` — 60–90 second STAR interview narratives covering deterministic runtime trade-offs, team-grade SOPs/QA, and workflow friction removal.

## Storage & Preservation
- **GitHub:** Live versioned source of truth.
- **Google Drive:** Occasional read-only `.zip` snapshot downloaded from GitHub Releases at each 30-day milestone.
- **Privacy Rule:** Do not commit government IDs, raw credentials, or unredacted third-party contact data.

## Dual-Lane App Expansion Intake Table

### Career Lane (`career-architecture-pack`)
| App Name | Artifact Path | Verified Metric / Gate |
| :--- | :--- | :--- |
| `youradius.com` | `docs-pack/05-career-and-interviews/star-ci-quality-gate.md` | `v0.1.0-baseline`; CI Stages 1–3 green (`ADR-001`, `AI_ENABLED=false`) |
| `peernotebook.com` | `docs-pack/05-career-and-interviews/star-peer-notebook.md` | Offline-first MV3 + 4-part stencil + wipe-on-sync verified (CalAIM H0038 workflow scope, non-EHR) |

### App Lane Reference
| App Name | Runtime Rule | Tests Path | Manifest Entry |
| :--- | :--- | :--- | :--- |
| `youradius.com` | `AI_ENABLED=false`, integer-cent `ROUND_HALF_UP`, CDTFA Reg 1521 | `tests/quote-math.test.mjs` | `docs-pack/MANIFEST.sha256` |
| `peernotebook.com` | Encrypted Dexie.js local queue + Supabase row-by-row wipe-on-sync | `tests/stencil.test.mjs` | `docs-pack/MANIFEST.sha256` |
