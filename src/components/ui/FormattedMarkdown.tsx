import React from "react";

function renderInline(text: string, isPrintLight = false): React.ReactNode[] {
  const tokenRegex =
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className={
            isPrintLight
              ? "text-sky-300 print:text-sky-700 underline underline-offset-2 break-words"
              : "text-sky-300 underline underline-offset-2 hover:text-sky-200 break-words"
          }
        >
          {linkMatch[1]}
        </a>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className={
            isPrintLight
              ? "rounded bg-zinc-900 print:bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300 print:text-emerald-800 border border-white/10 print:border-zinc-300"
              : "rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[12px] text-emerald-300 border border-white/10"
          }
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong
          key={idx}
          className={
            isPrintLight
              ? "text-zinc-50 print:text-black font-semibold"
              : "text-zinc-50 font-semibold"
          }
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function FormattedMarkdown({
  markdown,
  isPrintLight = false,
}: {
  markdown: string;
  isPrintLight?: boolean;
}) {
  const lines = markdown.split("\n");
  return (
    <div
      className={`space-y-2 text-xs md:text-sm leading-relaxed ${
        isPrintLight ? "text-zinc-200 print:text-zinc-800" : "text-zinc-200"
      }`}
    >
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (
          trimmed.startsWith("# ") ||
          trimmed.startsWith("## ") ||
          trimmed.startsWith("### ")
        ) {
          return (
            <h3
              key={i}
              className={`pt-2.5 first:pt-0 text-sm font-semibold tracking-tight border-b pb-1 ${
                isPrintLight
                  ? "text-emerald-300 print:text-emerald-800 border-white/[0.08] print:border-zinc-300"
                  : "text-emerald-300 border-white/[0.06]"
              }`}
            >
              {renderInline(trimmed.replace(/^#{1,3}\s+/, ""), isPrintLight)}
            </h3>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const content = trimmed.slice(2);
          return (
            <div
              key={i}
              className={`flex items-start gap-2 pl-1 ${
                isPrintLight
                  ? "text-zinc-300 print:text-zinc-800"
                  : "text-zinc-300"
              }`}
            >
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-400 print:bg-emerald-700 shrink-0" />
              <span>{renderInline(content, isPrintLight)}</span>
            </div>
          );
        }

        return (
          <p key={i}>{renderInline(trimmed, isPrintLight)}</p>
        );
      })}
    </div>
  );
}
