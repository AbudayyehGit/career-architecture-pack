import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_PORTFOLIO_DATA,
  validatePortfolioData,
  type PortfolioData,
} from "../data/portfolio";
import { ArtifactIntakeSection } from "./ArtifactIntakeSection";

// SHA-256 hex digest of the 8-digit preview passcode (client-side only; not secret security)
export const EXPECTED_PASSCODE_HASH =
  "615ed7fb1504b0c724a296d7a69e6c7b2f9ea2c57c1d8206c5afdf392ebdfd25";
export const PORTFOLIO_SESSION_KEY = "portfolio_gate_ok";

export function readGateUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(PORTFOLIO_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeGateUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(PORTFOLIO_SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(PORTFOLIO_SESSION_KEY);
    }
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

async function sha256Hex(value: string): Promise<string> {
  const buf = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

interface PortfolioGateFormProps {
  onUnlock: () => void;
}

export const PortfolioGateForm: React.FC<PortfolioGateFormProps> = ({
  onUnlock,
}) => {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!window.crypto?.subtle) {
      setError("Secure hashing is unavailable in this browser context.");
      return;
    }

    setChecking(true);
    try {
      const hash = await sha256Hex(passcode.trim());
      if (hash === EXPECTED_PASSCODE_HASH) {
        writeGateUnlocked(true);
        setPasscode("");
        onUnlock();
      } else {
        setError("Invalid passcode.");
        inputRef.current?.select();
      }
    } catch {
      setError("Unable to verify passcode.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] px-4 py-12 text-[#1B365D]">
      <section
        id="gate"
        aria-labelledby="gate-title"
        className="mx-auto max-w-[820px] rounded-[10px] border border-[#C9C3B8] bg-[#FBF9F5] p-7"
      >
        <h1
          id="gate-title"
          className="mt-0 mb-3 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl"
        >
          Portfolio Preview Gate
        </h1>
        <p className="mb-4 text-base leading-relaxed text-[#1B365D]">
          H. Joe Abudayyeh — Systems QA Analyst / Solutions Developer (Applied LLM
          Integration &amp; Deterministic Workflows).
        </p>
        <p className="my-4 border-l-[3px] border-[#4A7C59] pl-3 text-[0.9rem] leading-relaxed text-[#3A5273]">
          Preview curtain only: client-side passcode checks do not provide real
          access control. Never place tokens, PATs, or internal governance logs
          behind this gate.
        </p>

        <form id="gate-form" onSubmit={handleSubmit} className="mt-5">
          <label
            htmlFor="passcode"
            className="mb-2 block font-semibold text-[#1B365D]"
          >
            Passcode
          </label>
          <div className="flex flex-wrap gap-3">
            <input
              ref={inputRef}
              id="passcode"
              name="passcode"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              required
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              className="min-h-12 flex-[1_1_220px] rounded-[6px] border border-[#1B365D] bg-white px-3.5 py-2.5 text-base text-[#1B365D]"
            />
            <button
              type="submit"
              disabled={checking}
              className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border-0 bg-[#F97316] px-5 text-base font-semibold text-[#112440] transition-colors hover:bg-[#EA650D] disabled:opacity-60"
            >
              {checking ? "Checking..." : "Unlock"}
            </button>
          </div>
          <div
            id="gate-error"
            role="status"
            aria-live="polite"
            className="mt-2.5 min-h-6 font-semibold text-[#8A1C1C]"
          >
            {error}
          </div>
        </form>
      </section>
    </div>
  );
};

interface PortfolioOverviewProps {
  onLock: () => void;
  onOpenDocs: () => void;
}

export const PortfolioOverview: React.FC<PortfolioOverviewProps> = ({
  onLock,
  onOpenDocs,
}) => {
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(
    DEFAULT_PORTFOLIO_DATA
  );
  const [isCustomData, setIsCustomData] = useState(false);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validated = useMemo(
    () => validatePortfolioData(portfolioData),
    [portfolioData]
  );

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImportError("");
    try {
      const parsed: unknown = JSON.parse(await file.text());
      validatePortfolioData(parsed);
      setPortfolioData(parsed as PortfolioData);
      setIsCustomData(true);
    } catch (err) {
      setImportError(
        err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON file."
      );
    }
  };

  const handleReset = () => {
    setPortfolioData(DEFAULT_PORTFOLIO_DATA);
    setIsCustomData(false);
    setImportError("");
  };

  const statusText = importError
    ? importError
    : validated.warnings.length > 0
      ? validated.warnings.join(" · ")
      : "Guardrail OK: 0 inflated titles, 0 token patterns.";

  return (
    <div className="min-h-screen bg-[#F5F2EB] px-4 py-12 text-[#1B365D]">
      <main
        id="portfolio"
        aria-labelledby="port-title"
        className="mx-auto max-w-[820px] rounded-[10px] border border-[#C9C3B8] bg-[#FBF9F5] p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1
            id="port-title"
            className="m-0 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl"
          >
            Portfolio — H. Joe Abudayyeh
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Import portfolio JSON file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border border-[#1B365D] bg-white px-4 text-base font-semibold text-[#1B365D] transition-colors hover:bg-[#ECE7DC]"
            >
              Import JSON
            </button>
            {isCustomData ? (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border border-[#1B365D] bg-white px-4 text-base font-semibold text-[#1B365D] transition-colors hover:bg-[#ECE7DC]"
              >
                Reset
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenDocs}
              className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border border-[#1B365D] bg-white px-4 text-base font-semibold text-[#1B365D] transition-colors hover:bg-[#ECE7DC]"
            >
              Architecture Pack
            </button>
            <button
              type="button"
              id="lock-btn"
              onClick={onLock}
              className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border-0 bg-[#1B365D] px-5 text-base font-semibold text-white transition-colors hover:bg-[#142947]"
            >
              Lock
            </button>
          </div>
        </div>

        <header className="mt-5 border-t border-[#C9C3B8] pt-4">
          <p className="m-0 text-lg font-bold text-[#1B365D]">
            Systems QA Analyst / Solutions Developer
          </p>
          <p className="mt-1.5 mb-3 text-sm leading-relaxed text-[#1B365D]">
            Builds deterministic web utilities and browser overlays verified
            against ADR-001 integer-cent <code>ROUND_HALF_UP</code> math, CDTFA
            Reg 1521 tax separation, <code>MANIFEST.sha256</code> baselines,
            Dexie.js row-by-row wipe-on-sync queues, and zero-DOM-secret checks.
          </p>
          <dl className="m-0 space-y-1.5 text-sm leading-relaxed text-[#3A5273]">
            <div>
              <dt className="inline font-semibold text-[#1B365D]">Clients: </dt>
              <dd className="inline">
                Solutions Analyst &amp; Application Developer (plain storefront
                attribution: <strong>Joe</strong> where applicable).
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#1B365D]">
                Recruiters &amp; ATS:{" "}
              </dt>
              <dd className="inline">
                Systems QA Analyst (secondary: Applied Workflow / Solutions
                Developer).
              </dd>
            </div>
          </dl>
          <p className="mt-3 mb-0 border-l-[3px] border-[#4A7C59] pl-3 text-[0.875rem] leading-relaxed text-[#3A5273]">
            Boundary note: <strong>Archive</strong> hosted samples and{" "}
            <strong>Draft / Needs Work</strong> items are kept outside verified
            dual-lane release tags and manifests until smoke-checked and scoped.
          </p>
        </header>

        <p
          id="guard-status"
          role="status"
          aria-live="polite"
          className={`mt-4 mb-0 rounded-[6px] border px-3.5 py-2 text-sm font-semibold ${
            importError || validated.warnings.length > 0
              ? "border-[#8A1C1C]/40 bg-[#FDF2F2] text-[#8A1C1C]"
              : "border-[#4A7C59]/40 bg-[#E6ECE8] text-[#2F5D3E]"
          }`}
        >
          {statusText}
        </p>

        <div id="tiers-root">
          {validated.tiers.map((tier, tierIndex) => (
            <section
              key={`${tier.title}-${tierIndex}`}
              className="mt-5 border-t border-[#C9C3B8] pt-4"
            >
              <h2 className="mt-0 mb-3 text-xl font-bold text-[#1B365D]">
                {tier.title}
              </h2>
              <div className="space-y-3">
                {tier.items.map((item, itemIndex) => (
                  <div
                    key={`${item.name}-${itemIndex}`}
                    className="rounded-[6px] border border-[#C9C3B8] bg-white px-4 py-3"
                  >
                    <strong className="text-[#1B365D]">{item.name}</strong>{" "}
                    <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#2F5D3E]">
                      {item.tag}
                    </span>
                    <p className="mt-1 mb-0 text-sm leading-relaxed text-[#3A5273]">
                      {item.boundary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <ArtifactIntakeSection />
      </main>
    </div>
  );
};
