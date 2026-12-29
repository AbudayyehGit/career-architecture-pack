export interface PortfolioItem {
  name: string;
  tag: string;
  boundary: string;
}

export interface PortfolioTier {
  title: string;
  items: PortfolioItem[];
}

export interface PortfolioData {
  tiers: PortfolioTier[];
}

export interface ValidatedPortfolioResult {
  tiers: PortfolioTier[];
  warnings: string[];
}

export const BANNED_TITLE = /\b(architect|full-stack|senior|principal|lead)\b/i;
export const SECRET_SMELL = /\b(ghp_|github_pat_|rk_live_|sk_live_|bearer\s+[a-z0-9._-]{10,})\b/i;

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  tiers: [
    {
      title: "Verified Dual-Lane Releases",
      items: [
        {
          name: "youradius.com",
          tag: "v0.1.0-baseline",
          boundary: "ADR-001 zero-AI math; MANIFEST.sha256.",
        },
        {
          name: "peernotebook.com",
          tag: "v0.1.0-overlay",
          boundary: "Manifest V3 CalAIM H0038 overlay; no EHR claims.",
        },
      ],
    },
    {
      title: "Reference & Archive",
      items: [
        {
          name: "scholastic-writers.vercel.app",
          tag: "Archive",
          boundary: "Historical sample; unpinned from release tags.",
        },
        {
          name: "data-quality-ecru.vercel.app",
          tag: "Archive",
          boundary: "Reference UI; unpinned from manifests.",
        },
      ],
    },
    {
      title: "Pro Bono & Needs Work",
      items: [
        {
          name: "twinrayjstudios.com",
          tag: "Pro Bono",
          boundary: "Static modernization & admin (Mar 2025–Present).",
        },
        {
          name: "Draft Prototypes",
          tag: "Draft / Needs Work",
          boundary: "Excluded from dual-lane tags until smoke-checked.",
        },
      ],
    },
  ],
};

function safeString(value: unknown): string {
  return value == null ? "" : String(value);
}

export function validatePortfolioData(input: unknown): ValidatedPortfolioResult {
  if (!input || typeof input !== "object") {
    throw new Error("Portfolio JSON must be an object with a tiers array.");
  }

  const rawTiers = (input as { tiers?: unknown }).tiers;
  if (!Array.isArray(rawTiers)) {
    throw new Error("Portfolio JSON is missing a valid tiers array.");
  }

  const warnings: string[] = [];
  const tiers: PortfolioTier[] = [];

  for (const rawTier of rawTiers) {
    if (!rawTier || typeof rawTier !== "object") continue;
    const tierObj = rawTier as { title?: unknown; items?: unknown };
    const title = safeString(tierObj.title);
    const rawItems = Array.isArray(tierObj.items) ? tierObj.items : [];
    const items: PortfolioItem[] = [];

    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== "object") continue;
      const itemObj = rawItem as {
        name?: unknown;
        tag?: unknown;
        boundary?: unknown;
      };
      const name = safeString(itemObj.name);
      const tag = safeString(itemObj.tag);
      const boundary = safeString(itemObj.boundary);
      const blob = `${name} ${tag} ${boundary}`;

      if (SECRET_SMELL.test(blob)) {
        const label = SECRET_SMELL.test(name) || !name ? "entry" : name;
        warnings.push(`Blocked secret-like entry: ${label}`);
        continue;
      }

      if (BANNED_TITLE.test(blob)) {
        warnings.push(`Blocked inflated title: ${name || "entry"}`);
        continue;
      }

      items.push({ name, tag, boundary });
    }

    tiers.push({ title, items });
  }

  return { tiers, warnings };
}
