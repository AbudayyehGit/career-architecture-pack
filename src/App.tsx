import React, { useMemo, useState } from "react";
import { ALL_DOCS, groupDocs, type DocEntry } from "./data/docs";
import { MarkdownView } from "./components/MarkdownView";
import {
  PortfolioGateForm,
  PortfolioOverview,
  readGateUnlocked,
  writeGateUnlocked,
} from "./components/PortfolioPreviewGate";

export const App: React.FC = () => {
  const [unlocked, setUnlocked] = useState<boolean>(() => readGateUnlocked());
  const [view, setView] = useState<"portfolio" | "docs">("portfolio");
  const [selectedId, setSelectedId] = useState<string>(ALL_DOCS[0]?.id ?? "");
  const [query, setQuery] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const filteredDocs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return ALL_DOCS;
    return ALL_DOCS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(trimmed) ||
        doc.path.toLowerCase().includes(trimmed) ||
        doc.groupLabel.toLowerCase().includes(trimmed) ||
        doc.content.toLowerCase().includes(trimmed)
    );
  }, [query]);

  const groupedDocs = useMemo(() => groupDocs(filteredDocs), [filteredDocs]);

  const activeDoc: DocEntry | undefined = useMemo(
    () => ALL_DOCS.find((doc) => doc.id === selectedId) ?? ALL_DOCS[0],
    [selectedId]
  );

  const activeIndex = activeDoc
    ? ALL_DOCS.findIndex((doc) => doc.id === activeDoc.id)
    : -1;
  const prevDoc = activeIndex > 0 ? ALL_DOCS[activeIndex - 1] : undefined;
  const nextDoc =
    activeIndex >= 0 && activeIndex < ALL_DOCS.length - 1
      ? ALL_DOCS[activeIndex + 1]
      : undefined;

  const handleSelect = (docId: string) => {
    setSelectedId(docId);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleLock = () => {
    writeGateUnlocked(false);
    setUnlocked(false);
    setView("portfolio");
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  if (!unlocked) {
    return (
      <PortfolioGateForm
        onUnlock={() => {
          setUnlocked(true);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (view === "portfolio") {
    return (
      <PortfolioOverview
        onLock={handleLock}
        onOpenDocs={() => {
          setView("docs");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1B365D]">
      <header className="sticky top-0 z-20 border-b-2 border-[#1B365D] bg-[#1B365D] text-[#F5F2EB] print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="docs-sidebar"
              className="flex min-h-12 min-w-12 items-center justify-center rounded border border-[#F5F2EB]/40 px-3 text-sm font-semibold text-[#F5F2EB] hover:bg-[#F5F2EB]/15 lg:hidden"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
            <div className="min-w-0">
              <p className="truncate text-base font-bold sm:text-lg">
                Career Positioning &amp; Architecture Pack
              </p>
              <p className="truncate text-xs text-[#F5F2EB]/85">
                AbudayyehGit / career-architecture-pack
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setView("portfolio");
                setMenuOpen(false);
                window.scrollTo({ top: 0 });
              }}
              className="min-h-12 shrink-0 rounded border border-[#F5F2EB]/50 px-3 text-sm font-semibold text-[#F5F2EB] hover:bg-[#F5F2EB]/15"
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-12 min-w-12 shrink-0 rounded border border-[#F5F2EB]/50 bg-[#F5F2EB] px-4 text-sm font-semibold text-[#1B365D] hover:bg-[#ECE7DC]"
            >
              Print
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="min-h-12 shrink-0 rounded border border-[#F5F2EB]/50 bg-[#142947] px-3 text-sm font-semibold text-[#F5F2EB] hover:bg-[#0F1F36]"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside
          id="docs-sidebar"
          className={`${
            menuOpen ? "block" : "hidden"
          } w-full shrink-0 border-b border-[#1B365D]/20 bg-[#ECE7DC] lg:block lg:min-h-[calc(100vh-66px)] lg:w-80 lg:border-r lg:border-b-0 print:hidden`}
        >
          <div className="p-4">
            <label
              htmlFor="doc-search"
              className="mb-1.5 block text-xs font-bold tracking-wide text-[#1B365D] uppercase"
            >
              Filter Documents
            </label>
            <input
              id="doc-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, REQ-01, ADR-001..."
              className="min-h-12 w-full rounded border-2 border-[#1B365D]/40 bg-white px-3 text-sm text-[#1B365D] placeholder:text-[#1B365D]/55 focus:border-[#1B365D]"
            />
          </div>

          <nav aria-label="Documentation index" className="px-3 pb-6">
            {groupedDocs.length === 0 ? (
              <p className="px-2 py-4 text-sm text-[#1B365D]/80">
                No documents match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <div className="space-y-4">
                {groupedDocs.map((group) => (
                  <section key={group.id}>
                    <h2 className="px-2 pb-1 text-xs font-bold tracking-wide text-[#1B365D]/80 uppercase">
                      {group.label}
                    </h2>
                    <ul className="space-y-1">
                      {group.items.map((doc) => {
                        const isActive = activeDoc?.id === doc.id;
                        return (
                          <li key={doc.id}>
                            <button
                              type="button"
                              onClick={() => handleSelect(doc.id)}
                              aria-current={isActive ? "page" : undefined}
                              className={`flex min-h-12 w-full items-center rounded px-3 py-2 text-left text-sm leading-snug transition-colors ${
                                isActive
                                  ? "bg-[#1B365D] font-semibold text-[#F5F2EB]"
                                  : "text-[#1B365D] hover:bg-[#1B365D]/10"
                              }`}
                            >
                              {doc.title}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-8">
          {activeDoc ? (
            <div className="mx-auto max-w-4xl">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#1B365D]/20 pb-3">
                <p className="font-mono text-xs text-[#1B365D]/80 break-all">
                  {activeDoc.path}
                </p>
                <span className="text-xs font-semibold text-[#1B365D]/80">
                  {activeDoc.groupLabel}
                </span>
              </div>

              {activeDoc.kind === "markdown" ? (
                <MarkdownView content={activeDoc.content} />
              ) : (
                <section>
                  <h1 className="mb-4 border-b-2 border-[#1B365D] pb-3 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl">
                    {activeDoc.title}
                  </h1>
                  <pre className="overflow-x-auto rounded border border-[#1B365D]/25 bg-[#1B365D] p-5 font-mono text-sm leading-relaxed text-[#F5F2EB]">
                    <code>{activeDoc.content}</code>
                  </pre>
                </section>
              )}

              <nav
                aria-label="Previous and next document"
                className="mt-10 flex flex-col gap-3 border-t border-[#1B365D]/20 pt-6 sm:flex-row sm:justify-between print:hidden"
              >
                {prevDoc ? (
                  <button
                    type="button"
                    onClick={() => handleSelect(prevDoc.id)}
                    className="flex min-h-12 flex-col items-start justify-center rounded border-2 border-[#1B365D]/40 bg-white px-4 py-2 text-left text-sm text-[#1B365D] hover:border-[#1B365D] hover:bg-[#ECE7DC]"
                  >
                    <span className="text-xs font-semibold uppercase text-[#1B365D]/70">
                      Previous
                    </span>
                    <span className="font-semibold">{prevDoc.title}</span>
                  </button>
                ) : (
                  <span />
                )}

                {nextDoc ? (
                  <button
                    type="button"
                    onClick={() => handleSelect(nextDoc.id)}
                    className="flex min-h-12 flex-col items-start justify-center rounded border-2 border-[#1B365D] bg-[#1B365D] px-4 py-2 text-left text-sm text-[#F5F2EB] hover:bg-[#142947] sm:items-end sm:text-right"
                  >
                    <span className="text-xs font-semibold uppercase text-[#F5F2EB]/80">
                      Next
                    </span>
                    <span className="font-semibold">{nextDoc.title}</span>
                  </button>
                ) : (
                  <span />
                )}
              </nav>
            </div>
          ) : (
            <p className="text-base text-[#1B365D]">No documents found in docs-pack.</p>
          )}
        </main>
      </div>
    </div>
  );
};
