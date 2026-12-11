import { degToCardinal, type HourlyTelemetryPoint } from "./open-meteo";

export interface CitationItem {
  title: string;
  url: string;
}

export interface SandboxRun {
  code: string;
  stdout: string;
  stderr?: string;
  status?: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export type AssistantMode = "auto" | "fast" | "web" | "deep";
export type InvestigationMode = AssistantMode;

export interface InvestigationResult {
  model: string;
  modeUsed: "fast" | "deep";
  summaryMarkdown: string;
  citations: CitationItem[];
  sandboxRuns: SandboxRun[];
}

const LANGUAGE_NAMES: Record<string, string> = {
  EN: "English",
  HI: "Hindi (हिन्दी)",
  BN: "Bengali (বাংলা)",
  TA: "Tamil (தமிழ்)",
  MR: "Marathi (मराठी)",
  ML: "Malayalam (മലയാളം)",
};

function resolveToolsMode(
  question: string,
  mode: AssistantMode
): "fast" | "web" | "deep" {
  if (mode === "fast" || mode === "web" || mode === "deep") return mode;
  const q = question.toLowerCase();
  if (/\b(python|correlat|regression|calculate|compute|stat)\b/.test(q)) {
    return "deep";
  }
  if (/\b(news|latest|today|policy|grap|caqm|search|cite|citation|source|web|advisories|burning|firms)\b/.test(q)) {
    return "web";
  }
  return "fast";
}

function buildTelemetryDigest(params: {
  cityName: string;
  country: string;
  hourly: HourlyTelemetryPoint[];
  metricsSnapshot?: Record<string, unknown>;
}): string {
  const recent24 = params.hourly.slice(-24);
  const pmVals = recent24
    .map((h) => h.pm25)
    .filter((v): v is number => v !== null && Number.isFinite(v));
  const avgPm25 =
    pmVals.length > 0
      ? (pmVals.reduce((a, b) => a + b, 0) / pmVals.length).toFixed(1)
      : "N/A";
  const maxPm25 = pmVals.length > 0 ? Math.max(...pmVals).toFixed(1) : "N/A";
  const minPm25 = pmVals.length > 0 ? Math.min(...pmVals).toFixed(1) : "N/A";
  const whoExceed = pmVals.filter((v) => v > 15).length;

  const latest = recent24[recent24.length - 1];
  const snap = params.metricsSnapshot ?? {};

  return [
    `City: ${params.cityName}, ${params.country}`,
    `24h PM2.5: avg=${avgPm25} µg/m³, min=${minPm25}, max=${maxPm25}, WHO(>15) hours=${whoExceed}/${pmVals.length}`,
    `Latest Hour (${latest?.time ?? "N/A"}): PM2.5=${latest?.pm25 ?? "N/A"} µg/m³, PM10=${
      latest?.pm10 ?? "N/A"
    } µg/m³, NO2=${latest?.no2 ?? "N/A"}, O3=${latest?.o3 ?? "N/A"}, SO2=${
      latest?.so2 ?? "N/A"
    }`,
    `Weather: Wind=${latest?.windSpeed ?? "N/A"} km/h ${degToCardinal(
      latest?.windDirection ?? null
    )}, PBL=${latest?.boundaryLayerHeight ?? "N/A"} m, Temp=${
      latest?.temperature ?? "N/A"
    }°C, RH=${latest?.humidity ?? "N/A"}%`,
    Object.keys(snap).length > 0 ? `Snapshot: ${JSON.stringify(snap)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function runAdaptionInvestigation(params: {
  cityName: string;
  country: string;
  lat: number;
  lon: number;
  language: string;
  question: string;
  hourly: HourlyTelemetryPoint[];
  metricsSnapshot?: Record<string, unknown>;
  compareCityName?: string;
  compareHourly?: HourlyTelemetryPoint[];
  extraLocationDigest?: string;
  chatHistory?: ChatTurn[];
  mode?: AssistantMode;
}): Promise<InvestigationResult> {
  const apiKey = process.env.ADAPTION_API_KEY;
  if (!apiKey) {
    throw new Error("ADAPTION_API_KEY is not configured in environment.");
  }

  const targetLanguage = LANGUAGE_NAMES[params.language] ?? "English";
  const resolvedMode = resolveToolsMode(params.question, params.mode ?? "auto");
  const useDeep = resolvedMode === "deep";
  const useWeb = resolvedMode === "web" || resolvedMode === "deep";
  const digest = buildTelemetryDigest({
    cityName: params.cityName,
    country: params.country,
    hourly: params.hourly,
    metricsSnapshot: params.metricsSnapshot,
  });

  const compareBlock =
    params.compareCityName && params.compareHourly?.length
      ? `\nComparison City (${params.compareCityName}):\n${buildTelemetryDigest({
          cityName: params.compareCityName,
          country: "",
          hourly: params.compareHourly,
        })}`
      : "";

  const historyBlock =
    params.chatHistory && params.chatHistory.length > 0
      ? `\nConversation History:\n${params.chatHistory
          .slice(-6)
          .map((m) => `${m.role.toUpperCase()}: ${m.content.slice(0, 500)}`)
          .join("\n")}\n`
      : "";

  const compactSeries = useDeep
    ? `\n24h Hourly Data:\n${JSON.stringify(
        params.hourly.slice(-24).map((h) => ({
          t: h.time.slice(11, 16),
          pm25: h.pm25,
          pm10: h.pm10,
          aqi: h.aqi,
          ws: h.windSpeed,
          wd: h.windDirection,
          pbl: h.boundaryLayerHeight,
        }))
      )}`
    : "";

  const extraBlock = params.extraLocationDigest
    ? `\nRequested Other Location Telemetry:\n${params.extraLocationDigest}`
    : "";

  const prompt = `Live Telemetry Summary:
${digest}${compareBlock}${extraBlock}${compactSeries}
${historyBlock}
User Question: ${params.question}

Answer directly, practically, and concisely in **${targetLanguage}**. Cite exact numbers from the summary above. Never invent measurements.`;

  const modelsToTry = ["deepseek-v4-flash", "glm-5.3-flash", "qwen3.5-397b"];
  let lastError = "";

  for (const model of modelsToTry) {
    try {
      const bodyPayload: Record<string, unknown> = {
        model,
        instructions: useDeep
          ? `You are AeroTrace AI, a practical air-quality assistant. Run at most 1 Python code_execution call and 1 web_search call if needed, then give a clear, actionable answer in ${targetLanguage}.`
          : `You are AeroTrace AI, a fast, practical air-quality assistant for citizens, journalists, and officials. Answer any user question directly and clearly in ${targetLanguage} using the provided telemetry summary.`,
        input: prompt,
      };

      if (useWeb) {
        bodyPayload.max_tool_calls = 3;
        bodyPayload.tools = useDeep
          ? [
              { type: "code_execution" },
              { type: "web_search", search_context_size: "low" },
            ]
          : [{ type: "web_search", search_context_size: "low" }];
      }

      const response = await fetch(
        "https://api.prod.adaptionlabs.ai/api/v1/responses",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          signal: AbortSignal.timeout(useWeb ? 90000 : 25000),
          body: JSON.stringify(bodyPayload),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        lastError = `${model} (${response.status}): ${errText.slice(0, 240)}`;
        continue;
      }

      const data = await response.json();
      const outputItems: Record<string, unknown>[] = Array.isArray(data.output)
        ? data.output
        : [];

      const textParts: string[] = [];
      const citationsMap = new Map<string, CitationItem>();
      const sandboxRuns: SandboxRun[] = [];

      for (const item of outputItems) {
        const type = String(item.type ?? "");

        if (type === "code_execution_call" || type === "code_interpreter_call") {
          const code = String(item.code ?? item.input ?? "");
          const stdoutParts: string[] = [];
          const stderrParts: string[] = [];

          if (typeof item.stdout === "string" && item.stdout.trim()) {
            stdoutParts.push(item.stdout);
          }
          if (typeof item.stderr === "string" && item.stderr.trim()) {
            stderrParts.push(item.stderr);
          }
          if (typeof item.output === "string" && item.output.trim()) {
            stdoutParts.push(item.output);
          }

          const results = Array.isArray(item.results) ? item.results : [];
          for (const r of results) {
            const rec = r as Record<string, unknown>;
            if (rec.logs) stdoutParts.push(String(rec.logs));
            if (rec.stdout) stdoutParts.push(String(rec.stdout));
            if (rec.text) stdoutParts.push(String(rec.text));
            if (rec.stderr) stderrParts.push(String(rec.stderr));
          }

          sandboxRuns.push({
            code,
            stdout: stdoutParts.join("\n").trim(),
            stderr: stderrParts.join("\n").trim() || undefined,
            status: item.status ? String(item.status) : undefined,
          });
        }

        if (type === "web_search_call" && Array.isArray(item.results)) {
          for (const r of item.results as Record<string, unknown>[]) {
            if (typeof r.url === "string" && !citationsMap.has(r.url)) {
              citationsMap.set(r.url, {
                title: String(r.title ?? r.url),
                url: r.url,
              });
            }
          }
        }

        if (type === "message" && Array.isArray(item.content)) {
          for (const block of item.content as Record<string, unknown>[]) {
            if (block.type === "output_text" || block.type === "text") {
              if (typeof block.text === "string") {
                textParts.push(block.text);
              }
              const annotations = Array.isArray(block.annotations)
                ? block.annotations
                : [];
              for (const ann of annotations as Record<string, unknown>[]) {
                if (ann.type === "url_citation" && typeof ann.url === "string") {
                  citationsMap.set(ann.url, {
                    title: String(ann.title ?? ann.url),
                    url: ann.url,
                  });
                }
              }
            }
          }
        }
      }

      if (textParts.length === 0 && typeof data.output_text === "string") {
        textParts.push(data.output_text);
      }

      if (textParts.length > 0) {
        return {
          model,
          modeUsed: useDeep ? "deep" : "fast",
          summaryMarkdown: textParts.join("\n\n").trim(),
          citations: Array.from(citationsMap.values()),
          sandboxRuns,
        };
      }

      lastError = `${model}: empty response output`;
    } catch (err) {
      lastError = `${model}: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  throw new Error(`Adaption Responses API failed: ${lastError}`);
}
