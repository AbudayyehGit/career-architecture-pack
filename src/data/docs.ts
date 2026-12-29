import ciWorkflowRaw from "../../.github/workflows/ci-quality-gate.yml?raw";
import verifyBuildRaw from "../../scripts/verify-build.mjs?raw";

export type DocKind = "markdown" | "yaml" | "javascript";

export interface DocEntry {
  id: string;
  title: string;
  path: string;
  groupId: string;
  groupLabel: string;
  order: number;
  kind: DocKind;
  content: string;
}

export interface DocGroup {
  id: string;
  label: string;
  order: number;
  items: DocEntry[];
}

const markdownModules = import.meta.glob<string>("../../docs-pack/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const GROUP_META: Record<string, { label: string; order: number }> = {
  overview: { label: "Overview", order: 0 },
  "00-charter": { label: "00 — Charter", order: 1 },
  "01-requirements-iso-29148": { label: "01 — Requirements (ISO 29148)", order: 2 },
  "02-architecture-iso-42010": { label: "02 — Architecture (ISO 42010)", order: 3 },
  "03-verification-ieee-1012": { label: "03 — Verification (IEEE 1012)", order: 4 },
  "04-operations-12207-2026": { label: "04 — Operations (12207:2026)", order: 5 },
  "05-career-and-interviews": { label: "05 — Career & Interviews", order: 6 },
  "ci-and-build": { label: "CI & Build Gate", order: 7 },
};

const FILE_TITLES: Record<string, string> = {
  "docs-pack/README.md": "README — Pack Index",
  "docs-pack/00-charter/project-initiation.md": "Project Initiation Charter",
  "docs-pack/00-charter/positioning-lanes.md": "Dual-Lane Positioning Rules",
  "docs-pack/01-requirements-iso-29148/srs-youradius-quotes.md": "SRS — Quote Engine",
  "docs-pack/01-requirements-iso-29148/rtm-traceability.md": "RTM — Traceability Matrix",
  "docs-pack/02-architecture-iso-42010/adr/ADR-001-zero-runtime-ai-integer-cents.md":
    "ADR-001: Zero Runtime AI & Integer Cents",
  "docs-pack/03-verification-ieee-1012/test-plan-round-half-up.md":
    "Test Plan — ROUND_HALF_UP & Reg 1521",
  "docs-pack/04-operations-12207-2026/ci-gates-overview.md": "CI Gates Overview",
  "docs-pack/04-operations-12207-2026/release-runbook.md": "Release & Archival Runbook",
  "docs-pack/05-career-and-interviews/lane-a-qa-solutions-notes.md":
    "Lane A — QA & Solutions Notes",
  "docs-pack/05-career-and-interviews/lane-b-youradius-notes.md":
    "Lane B — YouRadius.com Notes",
  "docs-pack/05-career-and-interviews/star-tradeoff-scripts.md": "STAR Trade-Off Scripts",
};

function cleanRelativePath(globKey: string): string {
  return globKey.replace(/^(\.\.\/)+/, "");
}

function inferTitle(relPath: string, content: string): string {
  if (FILE_TITLES[relPath]) {
    return FILE_TITLES[relPath];
  }
  const headingMatch = content.match(/^#\s+(.+)$/m);
  if (headingMatch) {
    return headingMatch[1].replace(/`/g, "").trim();
  }
  const filename = relPath.split("/").pop() ?? relPath;
  return filename.replace(/\.md$/, "");
}

function inferGroupId(relPath: string): string {
  const parts = relPath.split("/");
  if (parts[0] === "docs-pack" && parts.length === 2) {
    return "overview";
  }
  if (parts[0] === "docs-pack" && parts.length >= 3) {
    return parts[1];
  }
  return "ci-and-build";
}

function buildDocs(): DocEntry[] {
  const markdownDocs: DocEntry[] = Object.entries(markdownModules).map(([globKey, raw]) => {
    const relPath = cleanRelativePath(globKey);
    const groupId = inferGroupId(relPath);
    const meta = GROUP_META[groupId] ?? { label: groupId, order: 99 };
    const content = raw.replace(/\u200B/g, "");
    return {
      id: relPath,
      title: inferTitle(relPath, content),
      path: relPath,
      groupId,
      groupLabel: meta.label,
      order: meta.order,
      kind: "markdown",
      content,
    };
  });

  const extraFiles: DocEntry[] = [
    {
      id: ".github/workflows/ci-quality-gate.yml",
      title: "CI Quality Gate Workflow",
      path: ".github/workflows/ci-quality-gate.yml",
      groupId: "ci-and-build",
      groupLabel: GROUP_META["ci-and-build"].label,
      order: GROUP_META["ci-and-build"].order,
      kind: "yaml",
      content: ciWorkflowRaw,
    },
    {
      id: "scripts/verify-build.mjs",
      title: "Build Verification Script",
      path: "scripts/verify-build.mjs",
      groupId: "ci-and-build",
      groupLabel: GROUP_META["ci-and-build"].label,
      order: GROUP_META["ci-and-build"].order,
      kind: "javascript",
      content: verifyBuildRaw,
    },
  ];

  return [...markdownDocs, ...extraFiles].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.path.localeCompare(b.path);
  });
}

export const ALL_DOCS: DocEntry[] = buildDocs();

export function groupDocs(docs: DocEntry[]): DocGroup[] {
  const map = new Map<string, DocGroup>();
  for (const doc of docs) {
    const existing = map.get(doc.groupId);
    if (existing) {
      existing.items.push(doc);
    } else {
      map.set(doc.groupId, {
        id: doc.groupId,
        label: doc.groupLabel,
        order: doc.order,
        items: [doc],
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.order - b.order);
}
