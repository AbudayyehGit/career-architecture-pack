import React, { useState } from "react";
import { BANNED_TITLE, SECRET_SMELL } from "../data/portfolio";

const INTAKE_KEY = "cap_intake_queue";
const ACCEPTED_EXTENSIONS = ".pdf,.md,.txt,.json,.png,.jpg,.jpeg";
const ALLOWED_EXT_SET = new Set([
  ".pdf",
  ".md",
  ".txt",
  ".json",
  ".png",
  ".jpg",
  ".jpeg",
]);

const SHELF_OPTIONS = [
  "Draft / Needs Work",
  "Reference & Archive",
  "Pro Bono",
  "Architecture Note",
] as const;

type IntakeShelf = (typeof SHELF_OPTIONS)[number];

interface LinkCandidate {
  kind: "link";
  url: string;
  shelf: IntakeShelf | string;
  note: string;
  addedAt: string;
}

interface FileCandidate {
  kind: "file";
  name: string;
  type: string;
  size: number;
  date: string;
  shelf: IntakeShelf | string;
  note: string;
}

type IntakeItem = LinkCandidate | FileCandidate;

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadQueue(): IntakeItem[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(INTAKE_KEY) || "[]"
    );
    if (!Array.isArray(parsed)) return [];
    const items: IntakeItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const obj = entry as Record<string, unknown>;
      if (obj.kind === "file" && typeof obj.name === "string") {
        items.push({
          kind: "file",
          name: obj.name,
          type: typeof obj.type === "string" && obj.type ? obj.type : "unknown",
          size: typeof obj.size === "number" && Number.isFinite(obj.size) ? obj.size : 0,
          date: typeof obj.date === "string" ? obj.date : "",
          shelf: typeof obj.shelf === "string" ? obj.shelf : "Draft / Needs Work",
          note: typeof obj.note === "string" ? obj.note : "",
        });
      } else if (typeof obj.url === "string" && isSafeHttpUrl(obj.url)) {
        items.push({
          kind: "link",
          url: obj.url,
          shelf: typeof obj.shelf === "string" ? obj.shelf : "Draft / Needs Work",
          note: typeof obj.note === "string" ? obj.note : "",
          addedAt:
            typeof obj.addedAt === "string"
              ? obj.addedAt
              : new Date().toISOString().slice(0, 10),
        });
      }
    }
    return items;
  } catch {
    return [];
  }
}

function saveQueue(items: IntakeItem[]): void {
  try {
    window.localStorage.setItem(INTAKE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

export const ArtifactIntakeSection: React.FC = () => {
  const [items, setItems] = useState<IntakeItem[]>(() => loadQueue());
  const [url, setUrl] = useState("");
  const [shelf, setShelf] = useState<IntakeShelf>("Draft / Needs Work");
  const [note, setNote] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<{
    text: string;
    tone: "error" | "success" | "idle";
  }>({ text: "", tone: "idle" });

  const stageFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const trimmedNote = note.trim();
    if (SECRET_SMELL.test(trimmedNote)) {
      setStatus({
        text: "Blocked: note looks like a token or secret.",
        tone: "error",
      });
      return;
    }
    if (BANNED_TITLE.test(trimmedNote)) {
      setStatus({
        text: "Blocked: remove inflated title wording before queuing.",
        tone: "error",
      });
      return;
    }

    const accepted: FileCandidate[] = [];
    const blocked: string[] = [];

    for (const file of Array.from(fileList)) {
      const ext = getFileExtension(file.name);
      if (!ALLOWED_EXT_SET.has(ext)) {
        blocked.push("unsupported file type");
        continue;
      }
      if (SECRET_SMELL.test(file.name)) {
        blocked.push("filename matches token/secret pattern");
        continue;
      }
      if (BANNED_TITLE.test(file.name)) {
        blocked.push(`filename contains inflated title (${file.name})`);
        continue;
      }
      // Capture metadata only — file bytes are never read or transmitted.
      accepted.push({
        kind: "file",
        name: file.name,
        type: file.type || ext.replace(/^\./, "") || "unknown",
        size: file.size,
        date: new Date(file.lastModified || Date.now()).toISOString().slice(0, 10),
        shelf,
        note: trimmedNote,
      });
    }

    if (accepted.length > 0) {
      const next = [...accepted, ...loadQueue()];
      saveQueue(next);
      setItems(next);
      setNote("");
    }

    if (blocked.length > 0) {
      setStatus({
        text:
          accepted.length > 0
            ? `Staged ${accepted.length} file metadata item(s); blocked ${blocked.length}: ${blocked.join(", ")}.`
            : `Blocked ${blocked.length} file(s): ${blocked.join(", ")}.`,
        tone: "error",
      });
    } else if (accepted.length > 0) {
      setStatus({
        text: `Staged metadata locally for ${accepted.length} file(s). No file bytes leave this browser.`,
        tone: "success",
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedUrl = url.trim();
    const trimmedNote = note.trim();

    if (!trimmedUrl) {
      setStatus({
        text: "Enter an http:// or https:// URL, or pick local file(s) below.",
        tone: "error",
      });
      return;
    }

    if (!isSafeHttpUrl(trimmedUrl)) {
      setStatus({
        text: "Blocked: enter a valid http:// or https:// URL.",
        tone: "error",
      });
      return;
    }

    const blob = `${trimmedUrl} ${trimmedNote}`;
    if (SECRET_SMELL.test(blob)) {
      setStatus({
        text: "Blocked: looks like a token or secret.",
        tone: "error",
      });
      return;
    }

    if (BANNED_TITLE.test(blob)) {
      setStatus({
        text: "Blocked: remove inflated title wording before queuing.",
        tone: "error",
      });
      return;
    }

    const next: IntakeItem[] = [
      {
        kind: "link",
        url: trimmedUrl,
        shelf,
        note: trimmedNote,
        addedAt: new Date().toISOString().slice(0, 10),
      },
      ...loadQueue(),
    ];
    saveQueue(next);
    setItems(next);
    setUrl("");
    setShelf("Draft / Needs Work");
    setNote("");
    setStatus({ text: "Queued locally for review.", tone: "success" });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    stageFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    stageFiles(event.dataTransfer.files);
  };

  const handleRemove = (index: number) => {
    const next = items.filter((_, idx) => idx !== index);
    saveQueue(next);
    setItems(next);
  };

  return (
    <section
      aria-labelledby="intake-title"
      className="mt-5 border-t border-[#C9C3B8] pt-4"
    >
      <h2
        id="intake-title"
        className="mt-0 mb-2 text-xl font-bold text-[#1B365D]"
      >
        Suggest an Artifact / Upload
      </h2>
      <p className="mt-0 mb-3 text-sm leading-relaxed text-[#3A5273]">
        Queue a link or stage local file metadata for review. Title &amp; secret
        checks run before saving locally; file bytes never leave this browser.
      </p>

      <form id="intake-form" onSubmit={handleSubmit} className="mt-3 space-y-2.5">
        <div className="flex flex-wrap gap-3">
          <input
            id="intake-url"
            type="url"
            placeholder="https://..."
            aria-label="Artifact URL"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            className="min-h-12 flex-[2_1_260px] rounded-[6px] border border-[#1B365D] bg-white px-3.5 py-2.5 text-base text-[#1B365D]"
          />
          <select
            id="intake-shelf"
            aria-label="Target shelf"
            value={shelf}
            onChange={(event) => setShelf(event.target.value as IntakeShelf)}
            className="min-h-12 flex-[1_1_180px] rounded-[6px] border border-[#1B365D] bg-white px-3 py-2.5 text-base text-[#1B365D]"
          >
            {SHELF_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            id="intake-note"
            type="text"
            placeholder="Optional label or 1-line note"
            aria-label="Optional label or note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="min-h-12 flex-[2_1_260px] rounded-[6px] border border-[#1B365D] bg-white px-3.5 py-2.5 text-base text-[#1B365D]"
          />
          <button
            type="submit"
            className="min-h-12 min-w-12 cursor-pointer rounded-[6px] border-0 bg-[#F97316] px-5 text-base font-semibold text-[#112440] transition-colors hover:bg-[#EA650D]"
          >
            Add Candidate
          </button>
        </div>

        <label
          htmlFor="intake-files"
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex min-h-12 cursor-pointer items-center justify-center rounded-[6px] border-2 border-dashed px-4 py-3 text-center text-sm font-semibold transition-colors ${
            isDragging
              ? "border-[#4A7C59] bg-[#E6ECE8] text-[#1B365D]"
              : "border-[#1B365D]/60 bg-white text-[#1B365D] hover:bg-[#ECE7DC]"
          }`}
        >
          <span>
            Drop files here or click to stage metadata locally (.pdf, .md, .txt,
            .json, .png, .jpg, .jpeg)
          </span>
          <input
            id="intake-files"
            type="file"
            multiple
            accept={ACCEPTED_EXTENSIONS}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <div
          id="intake-status"
          role="status"
          aria-live="polite"
          className={`min-h-6 text-sm font-semibold ${
            status.tone === "success" ? "text-[#2F5D3E]" : "text-[#8A1C1C]"
          }`}
        >
          {status.text}
        </div>
      </form>

      <div className="mt-4">
        <h3 className="mt-0 mb-2 text-base font-bold text-[#1B365D]">
          Submitted Candidates
        </h3>
        {items.length === 0 ? (
          <p className="m-0 text-sm text-[#3A5273]">
            No candidates queued locally yet.
          </p>
        ) : (
          <div id="intake-list" className="space-y-2.5">
            {items.map((item, index) => (
              <div
                key={
                  item.kind === "file"
                    ? `file-${item.name}-${item.size}-${item.date}-${index}`
                    : `link-${item.url}-${item.addedAt}-${index}`
                }
                className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#C9C3B8] bg-white px-4 py-3"
              >
                <div className="min-w-0 flex-1 break-words">
                  {item.kind === "file" ? (
                    <>
                      <strong className="text-[#1B365D]">{item.name}</strong>{" "}
                      <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#2F5D3E]">
                        {item.shelf}
                      </span>
                      <p className="mt-1 mb-0 text-sm text-[#3A5273]">
                        {`File metadata · ${item.type} · ${formatBytes(item.size)} · ${item.date}`}
                        {item.note ? ` — ${item.note}` : ""}
                      </p>
                    </>
                  ) : (
                    <>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#1B365D] underline decoration-[#1B365D]/50 underline-offset-2 hover:decoration-[#1B365D]"
                      >
                        {item.note || item.url}
                      </a>{" "}
                      <span className="ml-1.5 inline-block rounded-[4px] bg-[#E6ECE8] px-2 py-0.5 text-[0.8rem] font-bold text-[#2F5D3E]">
                        {item.shelf}
                      </span>
                      <p className="mt-1 mb-0 text-sm text-[#3A5273]">
                        {`Link · ${item.addedAt}`}
                      </p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="min-h-12 min-w-12 shrink-0 cursor-pointer rounded-[6px] border-0 bg-[#1B365D] px-4 text-base font-semibold text-white transition-colors hover:bg-[#142947]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
