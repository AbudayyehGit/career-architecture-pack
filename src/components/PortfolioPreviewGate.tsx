import React, { useEffect, useRef, useState } from "react";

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
            <button
              type="button"
              onClick={onOpenDocs}
              className="min-h-12 cursor-pointer rounded-[6px] border border-[#1B365D] bg-white px-4 text-base font-semibold text-[#1B365D] transition-colors hover:bg-[#ECE7DC]"
            >
              Architecture Pack
            </button>
            <button
              type="button"
              id="lock-btn"
              onClick={onLock}
              className="min-h-12 cursor-pointer rounded-[6px] border-0 bg-[#1B365D] px-5 text-base font-semibold text-white transition-colors hover:bg-[#142947]"
            >
              Lock
            </button>
          </div>
        </div>

        <section className="mt-5 border-t border-[#C9C3B8] pt-4">
          <h2 className="mt-0 mb-3 text-xl font-bold text-[#1B365D]">
            Verified Dual-Lane Releases
          </h2>
          <p className="mb-3 leading-relaxed">
            <strong>youradius.com</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              v0.1.0-baseline
            </span>{" "}
            — Zero-AI-by-default trade-shop utilities (ADR-001: integer-cent
            ROUND_HALF_UP, CDTFA Reg 1521 tax separation, MANIFEST.sha256).
          </p>
          <p className="mb-0 leading-relaxed">
            <strong>peernotebook.com</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              v0.1.0-overlay
            </span>{" "}
            — Manifest V3 CalAIM H0038 peer-support overlay (Dexie.js queue,
            row-by-row wipe-on-sync Supabase, 4-part stencils, client-peer
            Location-Alias, zero-DOM-secret check).
          </p>
        </section>

        <section className="mt-5 border-t border-[#C9C3B8] pt-4">
          <h2 className="mt-0 mb-3 text-xl font-bold text-[#1B365D]">
            Reference &amp; Archive
          </h2>
          <p className="mb-3 leading-relaxed">
            <strong>scholastic-writers.vercel.app</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              Archive · Hosted Sample
            </span>{" "}
            — Historical editorial/web sample tied to prior Scholastic Writers
            work.
          </p>
          <p className="mb-0 leading-relaxed">
            <strong>data-quality-ecru.vercel.app</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              Archive · Hosted Sample
            </span>{" "}
            — Hosted data-quality reference/prototype UI.
          </p>
        </section>

        <section className="mt-5 border-t border-[#C9C3B8] pt-4">
          <h2 className="mt-0 mb-3 text-xl font-bold text-[#1B365D]">
            Pro Bono &amp; Needs Work
          </h2>
          <p className="mb-3 leading-relaxed">
            <strong>twinrayjstudios.com</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              Pro Bono · Site Administration
            </span>{" "}
            — Static HTML5/CSS3/vanilla JS modernization and ongoing
            administration (March 2025–Present; prior dev October 2020–March
            2021).
          </p>
          <p className="mb-0 leading-relaxed">
            <strong>Unfinished / Draft Prototypes</strong>{" "}
            <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#4A7C59]">
              Draft / Needs Work
            </span>{" "}
            — Kept outside dual-lane tags and manifests until smoke-checked and
            scoped.
          </p>
        </section>
      </main>
    </div>
  );
};
