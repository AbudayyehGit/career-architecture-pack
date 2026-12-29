import React from "react";

interface MarkdownViewProps {
  content: string;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[#E7E1D4] px-1.5 py-0.5 font-mono text-[0.9em] text-[#1B365D]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#112440]">
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const safeHref = /^https?:\/\//i.test(href) ? href : undefined;
        if (safeHref) {
          nodes.push(
            <a
              key={key}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#1B365D]/60 underline-offset-2 hover:decoration-[#1B365D]"
            >
              {label}
            </a>
          );
        } else {
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-6 border-t border-[#1B365D]/20" />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const key = `h-${i}`;
      if (level === 1) {
        blocks.push(
          <h1
            key={key}
            className="mb-4 border-b-2 border-[#1B365D] pb-3 text-2xl font-bold tracking-tight text-[#1B365D] sm:text-3xl"
          >
            {renderInline(text, key)}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key}
            className="mt-8 mb-3 text-xl font-bold text-[#1B365D]"
          >
            {renderInline(text, key)}
          </h2>
        );
      } else if (level === 3) {
        blocks.push(
          <h3 key={key} className="mt-6 mb-2 text-lg font-semibold text-[#1B365D]">
            {renderInline(text, key)}
          </h3>
        );
      } else {
        blocks.push(
          <h4 key={key} className="mt-4 mb-2 text-base font-semibold text-[#1B365D]">
            {renderInline(text, key)}
          </h4>
        );
      }
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      const start = i;
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre
          key={`code-${start}`}
          className="my-4 overflow-x-auto rounded border border-[#1B365D]/20 bg-[#1B365D] p-4 font-mono text-sm leading-relaxed text-[#F5F2EB]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const start = i;
      const headers = splitTableRow(line);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${start}`}
          className="my-5 overflow-x-auto rounded border border-[#1B365D]/25 bg-white"
        >
          <table className="w-full border-collapse text-left text-sm leading-relaxed">
            <thead>
              <tr className="border-b-2 border-[#1B365D] bg-[#1B365D] text-[#F5F2EB]">
                {headers.map((header, hIdx) => (
                  <th key={hIdx} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {renderInline(header, `th-${start}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    rIdx % 2 === 0
                      ? "border-b border-[#1B365D]/15 bg-white"
                      : "border-b border-[#1B365D]/15 bg-[#F5F2EB]/60"
                  }
                >
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 align-top text-[#1B365D]">
                      {renderInline(row[cIdx] ?? "", `td-${start}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      const start = i;
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${start}`}
          className="my-4 border-l-4 border-[#1B365D] bg-[#ECE7DC] px-4 py-3 text-[#1B365D]"
        >
          {renderInline(quoteLines.join(" "), `bq-${start}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list (supports one nested indent level)
    if (/^\s*[-*]\s+/.test(line)) {
      const start = i;
      const items: { text: string; depth: number }[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const leadingSpaces = lines[i].match(/^(\s*)/)?.[1].length ?? 0;
        const depth = leadingSpaces >= 2 ? 1 : 0;
        const text = lines[i].replace(/^\s*[-*]\s+/, "");
        items.push({ text, depth });
        i++;
      }
      blocks.push(
        <ul key={`ul-${start}`} className="my-3 space-y-2 pl-5 text-base leading-relaxed">
          {items.map((item, idx) => (
            <li
              key={idx}
              className={
                item.depth > 0
                  ? "ml-6 list-[circle] marker:text-[#1B365D]"
                  : "list-disc marker:text-[#1B365D]"
              }
            >
              {renderInline(item.text, `ul-${start}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const start = i;
      const items: { text: string; depth: number }[] = [];
      while (
        i < lines.length &&
        (/^\s*\d+\.\s+/.test(lines[i]) || /^\s{2,}[-*]\s+/.test(lines[i]))
      ) {
        const isNestedBullet = /^\s{2,}[-*]\s+/.test(lines[i]);
        const text = lines[i].replace(/^\s*(\d+\.|[-*])\s+/, "");
        items.push({ text, depth: isNestedBullet ? 1 : 0 });
        i++;
      }
      blocks.push(
        <ol key={`ol-${start}`} className="my-3 space-y-2 pl-5 text-base leading-relaxed">
          {items.map((item, idx) => (
            <li
              key={idx}
              className={
                item.depth > 0
                  ? "ml-6 list-disc marker:text-[#1B365D]"
                  : "list-decimal marker:font-semibold marker:text-[#1B365D]"
              }
            >
              {renderInline(item.text, `ol-${start}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Plain paragraph
    const paraLines: string[] = [];
    const start = i;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${start}`} className="my-3 text-base leading-relaxed text-[#1B365D]">
        {renderInline(paraLines.join(" "), `p-${start}`)}
      </p>
    );
  }

  return <article className="max-w-none">{blocks}</article>;
};
