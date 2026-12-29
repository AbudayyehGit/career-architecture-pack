import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

// 1. Enforce ADR-001: runtime AI must be explicitly disabled in CI/build verification
if (process.env.AI_ENABLED === "true") {
  errors.push("ADR-001 violation: AI_ENABLED must not be 'true' during build verification.");
}

// 2. Verify production build output exists (adjust to 'build' or '.next' if your bundler differs)
const candidateDirs = ["dist", "build", ".next"];
const distDir = candidateDirs
  .map((dir) => path.join(root, dir))
  .find((fullPath) => fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory());

if (!distDir) {
  errors.push(`Missing build output directory. Expected one of: ${candidateDirs.join(", ")}.`);
} else {
  const entries = fs.readdirSync(distDir);
  if (entries.length === 0) {
    errors.push(`Build output directory '${path.basename(distDir)}' is empty.`);
  }
}

// 3. Verify required governance & requirements artifacts exist
const requiredDocs = [
  "docs-pack/01-requirements-iso-29148/srs-youradius-quotes.md",
  "docs-pack/01-requirements-iso-29148/rtm-traceability.md",
  "docs-pack/02-architecture-iso-42010/adr/ADR-001-zero-runtime-ai-integer-cents.md",
  "docs-pack/03-verification-ieee-1012/test-plan-round-half-up.md",
  "docs-pack/04-operations-12207-2026/release-runbook.md"
];

for (const relPath of requiredDocs) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required documentation artifact: ${relPath}`);
  }
}

if (errors.length > 0) {
  console.error("VERIFY-BUILD FAILED:");
  for (const err of errors) {
    console.error(` - ${err}`);
  }
  process.exit(1);
}

console.log(`VERIFY-BUILD PASSED (AI_ENABLED=${process.env.AI_ENABLED ?? "unset"}, output=${path.basename(distDir)})`);
