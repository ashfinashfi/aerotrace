"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Terminal,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Languages,
  Trash2,
  Bot,
  User,
  X,
} from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { GroundStationsSummary } from "@/lib/stations";
import type { FireHotspotSummary, GrapStageInfo } from "@/lib/grap-firms";
import type {
  CitationItem,
  InvestigationMode,
  SandboxRun,
} from "@/lib/adaption";
import type { UiStrings } from "@/lib/i18n";

export interface InvestigationRecord {
  id: string;
  city_name: string;
  language: string;
  question: string;
  summary_markdown: string;
  citations: CitationItem[];
  sandbox_runs: SandboxRun[];
  created_at: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language?: string;
  model?: string;
  tier?: string;
  latencyMs?: number;
  citations?: CitationItem[];
  sandboxRuns?: SandboxRun[];
}

interface InvestigationPanelProps {
  primary: CityAirQualityPayload;
  compare: CityAirQualityPayload | null;
  stations: GroundStationsSummary | null;
  grap: GrapStageInfo | null;
  firms: FireHotspotSummary | null;
  language: string;
  strings: UiStrings;
  isAuthenticated: boolean;
  activeInvestigation: InvestigationRecord | null;
  onInvestigationCreated: (record: InvestigationRecord) => void;
  onClose?: () => void;
  onClear?: () => void;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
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
          className="text-sky-300 underline underline-offset-2 hover:text-sky-200 break-words"
        >
          {linkMatch[1]}
        </a>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[12px] text-emerald-300 border border-white/10"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="text-zinc-50 font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function isTableSeparator(line: string): boolean {
  const cleaned = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  if (!cleaned) return false;
  return cleaned.split("|").every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((c) => c.trim());
}

function FormattedBrief({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      blocks.push(<div key={`sp-${i}`} className="h-1" />);
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-lg border border-white/10 bg-black/70 p-3 text-xs font-mono text-emerald-300"
        >
          {codeLines.join("\n")}
        </pre>
      );
      continue;
    }

    // Markdown table
    if (trimmed.startsWith("|") && trimmed.includes("|", 1)) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const header = parseTableRow(tableLines[0]);
        const startBody = isTableSeparator(tableLines[1]) ? 2 : 1;
        const bodyRows = tableLines
          .slice(startBody)
          .filter((r) => !isTableSeparator(r))
          .map(parseTableRow);

        blocks.push(
          <div
            key={`tbl-${i}`}
            className="overflow-x-auto rounded-lg border border-white/10 bg-[#0a0b0e]"
          >
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-zinc-900/90 text-zinc-200 border-b border-white/10">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-3 py-2 font-semibold">
                      {renderInlineMarkdown(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-zinc-300">
                {bodyRows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-white/[0.02]">
                    {header.map((_, ci) => (
                      <td key={ci} className="px-3 py-2 align-top">
                        {renderInlineMarkdown(row[ci] ?? "")}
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
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="border-white/[0.08] my-2" />
      );
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    if (trimmed.startsWith("# ")) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="pt-2 first:pt-0 text-base font-semibold text-zinc-50 tracking-tight border-b border-white/[0.08] pb-1.5"
        >
          {renderInlineMarkdown(trimmed.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h23-${i}`}
          className="pt-2.5 first:pt-0 text-sm font-semibold text-emerald-300 tracking-tight border-b border-white/[0.06] pb-1"
        >
          {renderInlineMarkdown(trimmed.replace(/^#{2,3}\s+/, ""))}
        </h3>
      );
      i++;
      continue;
    }

    // Numbered list
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      const listItems: { num: string; text: string }[] = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
        if (!m) break;
        listItems.push({ num: m[1], text: m[2] });
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="space-y-1.5 pl-1">
          {listItems.map((item, li) => (
            <li key={li} className="flex items-start gap-2 text-zinc-200">
              <span className="font-mono text-xs text-emerald-400 mt-0.5 shrink-0">
                {item.num}.
              </span>
              <span>{renderInlineMarkdown(item.text)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet list
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const content = trimmed.slice(2);
      blocks.push(
        <div key={`li-${i}`} className="flex items-start gap-2 pl-1 text-zinc-300">
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span>{renderInlineMarkdown(content)}</span>
        </div>
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-zinc-200">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
    i++;
  }

  return <div className="space-y-2 text-sm leading-relaxed text-zinc-200">{blocks}</div>;
}

export function InvestigationPanel({
  primary,
  compare,
  stations,
  grap,
  firms,
  language,
  strings,
  isAuthenticated,
  activeInvestigation,
  onInvestigationCreated,
  onClose,
  onClear,
}: InvestigationPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<InvestigationMode>("auto");
  const [loading, setLoading] = useState(false);
  const [streamStatus, setStreamStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openSandboxIds, setOpenSandboxIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastCreatedIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cityKey = `${primary.city.name}|${primary.city.lat.toFixed(3)}|${primary.city.lon.toFixed(3)}`;

  // Abort in-flight stream and reset ephemeral messages when city switches
  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (
      activeInvestigation &&
      activeInvestigation.id === lastCreatedIdRef.current &&
      activeInvestigation.city_name.toLowerCase() ===
        primary.city.name.toLowerCase()
    ) {
      return;
    }

    const raf = requestAnimationFrame(() => {
      setLoading(false);
      setStreamStatus(null);
      setError(null);
      if (
        activeInvestigation &&
        activeInvestigation.city_name.toLowerCase() ===
          primary.city.name.toLowerCase()
      ) {
        setMessages([
          {
            id: `${activeInvestigation.id}-u`,
            role: "user",
            content: activeInvestigation.question,
            language: activeInvestigation.language,
          },
          {
            id: `${activeInvestigation.id}-a`,
            role: "assistant",
            content: activeInvestigation.summary_markdown,
            language: activeInvestigation.language,
            citations: activeInvestigation.citations,
            sandboxRuns: activeInvestigation.sandbox_runs,
          },
        ]);
      } else {
        setMessages([]);
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [cityKey, activeInvestigation, primary.city.name]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, streamStatus]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      language,
    };

    const nextHistory = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const streamMsgId = `a-stream-${Date.now()}`;
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput("");
    setLoading(true);
    setStreamStatus("Routing query...");
    setError(null);

    try {
      const res = await fetch("/api/investigate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream, application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          cityName: primary.city.name,
          country: primary.city.country,
          lat: primary.city.lat,
          lon: primary.city.lon,
          isIndia: primary.city.isIndia,
          language,
          question: text,
          mode,
          stream: true,
          hourly: primary.hourly.slice(-192),
          forecast24h: (primary.forecast24h ?? []).slice(0, 48),
          metricsSnapshot: primary.current,
          stationsSummary: stations,
          grapSummary: grap,
          firmsSummary: firms,
          compareCityName: compare?.city.name,
          compareHourly: compare?.hourly?.slice(-192),
          chatHistory: nextHistory.slice(0, -1).slice(-10),
        }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream")) {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Adaption assistant request failed");
        }
        const inv: InvestigationRecord = data.investigation;
        lastCreatedIdRef.current = inv.id;
        const assistantMsg: ChatMessage = {
          id: `a-${inv.id}`,
          role: "assistant",
          content: inv.summary_markdown,
          language: inv.language,
          model: data.model,
          tier: data.tier,
          latencyMs: data.latencyMs,
          citations: inv.citations,
          sandboxRuns: inv.sandbox_runs,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        onInvestigationCreated(inv);
        return;
      }

      if (!res.body) {
        throw new Error("Streaming response body missing");
      }

      // Add placeholder streaming assistant message
      setMessages((prev) => [
        ...prev,
        {
          id: streamMsgId,
          role: "assistant",
          content: "",
          language,
        },
      ]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let accumulated = "";
      let receivedDone = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        let sepIdx = buffer.indexOf("\n\n");

        while (sepIdx !== -1) {
          const block = buffer.slice(0, sepIdx);
          buffer = buffer.slice(sepIdx + 2);
          sepIdx = buffer.indexOf("\n\n");

          if (!block.trim()) continue;
          let eventName = "message";
          const dataLines: string[] = [];

          for (const rawLine of block.split("\n")) {
            if (rawLine.startsWith("event:")) {
              eventName = rawLine.slice(6).trim();
            } else if (rawLine.startsWith("data:")) {
              dataLines.push(rawLine.slice(5).trimStart());
            }
          }

          if (dataLines.length === 0) continue;
          const payloadStr = dataLines.join("\n");
          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(payloadStr) as Record<string, unknown>;
          } catch {
            continue;
          }

          if (eventName === "status") {
            const msg = String(
              parsed.message ?? `${parsed.tier ?? "ai"} · ${parsed.phase ?? ""}`
            );
            setStreamStatus(msg);
          } else if (eventName === "delta") {
            const deltaText = String(parsed.text ?? "");
            if (deltaText) {
              accumulated += deltaText;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === streamMsgId ? { ...m, content: accumulated } : m
                )
              );
            }
          } else if (eventName === "done") {
            receivedDone = true;
            const inv = parsed.investigation as InvestigationRecord;
            lastCreatedIdRef.current = inv.id;
            const finalContent = inv.summary_markdown || accumulated;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamMsgId
                  ? {
                      id: `a-${inv.id}`,
                      role: "assistant",
                      content: finalContent,
                      language: inv.language,
                      model: parsed.model ? String(parsed.model) : undefined,
                      tier: parsed.tier ? String(parsed.tier) : undefined,
                      latencyMs:
                        typeof parsed.latencyMs === "number"
                          ? parsed.latencyMs
                          : undefined,
                      citations: inv.citations,
                      sandboxRuns: inv.sandbox_runs,
                    }
                  : m
              )
            );
            onInvestigationCreated(inv);
          } else if (eventName === "error") {
            throw new Error(String(parsed.error || "Adaption stream failed"));
          }
        }
      }

      if (!receivedDone && !accumulated) {
        setMessages((prev) => prev.filter((m) => m.id !== streamMsgId));
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setMessages((prev) =>
        prev.filter((m) => !(m.id === streamMsgId && !m.content))
      );
      setError(
        err instanceof Error ? err.message : "Failed to get Adaption response"
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
        setStreamStatus(null);
      }
    }
  };

  const toggleSandbox = (id: string) => {
    setOpenSandboxIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const lastAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");
  const lastUserBeforeAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "user");
  const languageMismatch =
    lastAssistant && lastAssistant.language && lastAssistant.language !== language;

  const modes: { id: InvestigationMode; label: string }[] = [
    { id: "auto", label: strings.aiModeAuto },
    { id: "fast", label: strings.aiModeFast },
    { id: "web", label: strings.aiModeWeb },
    { id: "deep", label: strings.aiModeDeep },
  ];

  return (
    <section className="rounded-2xl border border-white/[0.12] bg-[#0c0d10] shadow-2xl flex flex-col overflow-hidden h-full max-h-[85vh]">
      {/* Chat Header */}
      <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4 bg-zinc-950/60">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-zinc-50">
            <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{strings.briefTitle}</span>
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
              Adaptive AI · {language}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Ask any question about {primary.city.name} telemetry, forecasts, wind
            correlations, local policy advisories, or health guidance.
            {!isAuthenticated && (
              <span className="ml-1 text-zinc-500">
                (Guest session — sign in to save history)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mode Selector */}
          <div
            className="flex items-center rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-[11px]"
            role="group"
            aria-label="Assistant execution mode"
          >
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                disabled={loading}
                className={`rounded-md px-2.5 py-1 font-mono transition-colors ${
                  mode === m.id
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {languageMismatch && lastUserBeforeAssistant && (
            <button
              type="button"
              onClick={() =>
                sendMessage(
                  `Please answer in ${language}: ${lastUserBeforeAssistant.content}`
                )
              }
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{strings.regenerateInLang}</span>
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setMessages([]);
                setError(null);
                setLoading(false);
                setStreamStatus(null);
                onClear?.();
              }}
              title="Clear conversation"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close AI Assistant"
              aria-label="Close AI Assistant"
              className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-zinc-950 p-1.5 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[320px] max-h-[560px] overflow-y-auto p-5 space-y-5"
      >
        {messages.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-zinc-950">
              <Bot className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="max-w-md space-y-1">
              <div className="text-sm font-medium text-zinc-100">
                Investigate {primary.city.name} with Adaption AI
              </div>
              <p className="text-xs text-zinc-400">
                Smart-routes quick telemetry answers (&lt;10s), live web advisories,
                and Python statistical analysis (<span className="font-mono">code_execution</span>) in{" "}
                <span className="font-mono text-zinc-200">{language}</span>.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
              {strings.aiPresets.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:border-emerald-500/40 hover:text-white transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 mt-0.5">
                <Bot className="h-4 w-4 text-emerald-400" />
              </div>
            )}

            <div
              className={`max-w-[88%] space-y-3 rounded-xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-zinc-800/90 text-zinc-100 border border-white/10 text-sm"
                  : "bg-zinc-950/80 border border-white/[0.08] flex-1"
              }`}
            >
              {msg.role === "user" ? (
                <p>{msg.content}</p>
              ) : (
                <>
                  {(msg.model || msg.tier) && (
                    <div className="text-[10px] font-mono text-zinc-500">
                      {msg.model ? `Model: ${msg.model}` : "Adaption AI"}
                      {msg.tier ? ` · Mode: ${msg.tier}` : ""}
                      {msg.latencyMs
                        ? ` · ${(msg.latencyMs / 1000).toFixed(1)}s`
                        : ""}
                      {` · ${msg.language ?? language}`}
                    </div>
                  )}

                  {msg.content ? (
                    <FormattedBrief markdown={msg.content} />
                  ) : (
                    <div className="text-xs font-mono text-zinc-400">
                      {streamStatus ?? "Generating response..."}
                    </div>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                        Cited Local Advisories &amp; Sources
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.citations.map((c, idx) => (
                          <a
                            key={`${c.url}-${idx}`}
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0c0d10] px-2.5 py-1 text-[11px] text-sky-300 hover:border-sky-400/40 transition-colors"
                          >
                            <span className="max-w-[240px] truncate">{c.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.sandboxRuns && msg.sandboxRuns.length > 0 && (
                    <div className="rounded-lg border border-white/10 bg-[#0c0d10] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleSandbox(msg.id)}
                        className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-mono text-zinc-300 hover:bg-zinc-900/80 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                          <span>
                            Adaption Python Sandbox ({msg.sandboxRuns.length} run
                            {msg.sandboxRuns.length === 1 ? "" : "s"})
                          </span>
                        </span>
                        {openSandboxIds[msg.id] ? (
                          <ChevronUp className="h-3.5 w-3.5 text-zinc-500" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                        )}
                      </button>

                      {openSandboxIds[msg.id] && (
                        <div className="border-t border-white/10 p-3 space-y-2.5">
                          {msg.sandboxRuns.map((run, idx) => (
                            <div key={idx} className="space-y-1.5">
                              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                                Run {idx + 1} {run.status ? `· ${run.status}` : ""}
                              </div>
                              <pre className="overflow-x-auto rounded bg-black/70 p-2.5 text-[11px] font-mono text-emerald-300 border border-white/5">
                                {run.code || "# (empty)"}
                              </pre>
                              {run.stdout && (
                                <pre className="overflow-x-auto rounded bg-black/70 p-2.5 text-[11px] font-mono text-zinc-200 border border-white/5">
                                  {run.stdout}
                                </pre>
                              )}
                              {run.stderr && (
                                <pre className="overflow-x-auto rounded bg-red-950/30 p-2.5 text-[11px] font-mono text-red-300 border border-red-500/20">
                                  {run.stderr}
                                </pre>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {msg.role === "user" && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-zinc-900 mt-0.5">
                <User className="h-4 w-4 text-zinc-300" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-zinc-950/80 px-4 py-2.5 text-xs font-mono text-zinc-400">
              {streamStatus || `Analyzing ${primary.city.name} telemetry in ${language}...`}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* Chat Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="border-t border-white/[0.08] bg-zinc-950/70 p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask AeroTrace AI about ${primary.city.name} (${language})...`}
          className="flex-1 rounded-lg border border-white/10 bg-[#0c0d10] px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{strings.analyzingBtn}</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>{strings.investigateBtn}</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
