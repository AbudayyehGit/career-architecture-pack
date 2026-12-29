# Release & Archival Runbook (`YouRadius.com`)

- **Owner:** Joe (`YouRadius.com` — Solutions Analyst & Application Developer)
- **Standards Baseline:** ISO/IEC/IEEE 12207:2026 (Release & Maintenance)
- **Effective Date:** December 29, 2026
- **Scope:** Production releases, tagging, rollback, and quarterly cold archival to Google Drive.

---

## 1. Pre-Release Checklist (Before Tagging)
1. **CI Gate Green:** Confirm all 3 stages in `.github/workflows/ci-quality-gate.yml` pass on `main`:
   - Stage 1: Lint & static checks
   - Stage 2: Unit tests (`ROUND_HALF_UP` integer-cent math & CDTFA Reg 1521 tax separation) with `AI_ENABLED=false`
   - Stage 3: Production build & `verify-build.mjs`
2. **ADR-001 Verification:** Confirm `AI_ENABLED` remains `false` in production runtime configuration and no API keys/secrets are committed.
3. **Traceability Sync:** Update `docs-pack/01-requirements-iso-29148/rtm-traceability.md` if any requirements or test cases changed.
4. **Checksum Manifest (optional for major milestones):** Update `docs-pack/MANIFEST.sha256` before tagging.

---

## 2. Creating a GitHub Release Snapshot
1. Open the **`youradius.com`** repository on GitHub.
2. Click **Releases** (right sidebar) → **Draft a new release**.
3. Create a tag following `vYYYY.MM-baseline` (e.g., `v2026.12-baseline`).
4. Set the release title to match the tag, summarize changes in 3–5 bullet points, and click **Publish release**.

---

## 3. Google Drive Cold Archive (30-Day / Milestone Cadence)
1. From the published GitHub Release page, download the auto-generated **Source code (zip)** archive.
2. Upload the `.zip` to your read-only Google Drive archive folder (no two-way sync).
3. Keep prior milestone zips untouched so you can always restore a verified point-in-time snapshot.

---

## 4. Rollback Procedure
1. **Vercel Deployment Rollback:** In Vercel → **Deployments**, locate the previous green production build, click **⋯ → Promote to Production**.
2. **GitHub Revert:** On `main`, revert the offending commit via PR rather than force-pushing, keeping audit history intact.
3. **Post-Rollback Verification:** Re-run `ci-quality-gate.yml` manually (`workflow_dispatch`) to confirm the restored state passes all gates.
