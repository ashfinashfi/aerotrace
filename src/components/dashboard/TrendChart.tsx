"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { UiStrings } from "@/lib/i18n";

interface TrendChartProps {
  primary: CityAirQualityPayload;
  compare: CityAirQualityPayload | null;
  strings: UiStrings;
}

type TrendView = "48H" | "7D" | "FORECAST24H";
type CompareScaleMode = "raw" | "normalized";

interface WhoLabelProps {
  viewBox?: { x?: number; y?: number; width?: number; height?: number };
  text: string;
}

function WhoReferenceLabel({ viewBox, text }: WhoLabelProps) {
  const x = (viewBox?.x ?? 0) + 8;
  const y = Math.max(4, (viewBox?.y ?? 20) - 20);
  const pillWidth = text.length * 6.2 + 14;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={pillWidth}
        height={16}
        rx={4}
        fill="#0c0d10"
        fillOpacity={0.92}
        stroke="rgba(16, 185, 129, 0.55)"
        strokeWidth={1}
      />
      <text
        x={x + 7}
        y={y + 11.5}
        fill="#34d399"
        fontSize={10}
        fontFamily="monospace"
      >
        {text}
      </text>
    </g>
  );
}

export function TrendChart({ primary, compare, strings }: TrendChartProps) {
  const [range, setRange] = useState<TrendView>("7D");
  const [compareMode, setCompareMode] = useState<CompareScaleMode>("raw");

  const isNormalized = Boolean(compare && compareMode === "normalized");
  const isForecast = range === "FORECAST24H";

  const chartData = useMemo(() => {
    if (range === "FORECAST24H") {
      const base = primary.forecast24h ?? [];
      const compMap = new Map(
        (compare?.forecast24h ?? []).map((h) => [h.time.slice(0, 13), h])
      );
      return base.map((h) => {
        const comp = compMap.get(h.time.slice(0, 13));
        const dt = new Date(h.time);
        const label = dt.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        const pm25Val = Number((h.pm25 ?? 0).toFixed(1));
        const compPm25Val = comp ? Number((comp.pm25 ?? 0).toFixed(1)) : undefined;
        return {
          label,
          fullTime: `${h.time.replace("T", " ")} (Forecast)`,
          pm25: isNormalized ? Number(((pm25Val / 15) * 100).toFixed(0)) : pm25Val,
          pm10Extra: isNormalized
            ? 0
            : Number(Math.max(0, (h.pm10 ?? 0) - (h.pm25 ?? 0)).toFixed(1)),
          windSpeed: Number((h.windSpeed ?? 0).toFixed(1)),
          comparePm25:
            compPm25Val !== undefined
              ? isNormalized
                ? Number(((compPm25Val / 15) * 100).toFixed(0))
                : compPm25Val
              : undefined,
        };
      });
    }

    const sliceCount = range === "48H" ? 48 : 168;
    const base = primary.hourly.slice(-sliceCount);
    const compMap = new Map(
      (compare?.hourly ?? []).map((h) => [h.time.slice(0, 13), h])
    );

    const step = range === "7D" ? 3 : 1;
    const rows = [];
    for (let i = 0; i < base.length; i += step) {
      const h = base[i];
      const comp = compMap.get(h.time.slice(0, 13));
      const dt = new Date(h.time);
      const label =
        range === "48H"
          ? dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : dt.toLocaleDateString([], { month: "short", day: "numeric" });

      const pm25Val = Number((h.pm25 ?? 0).toFixed(1));
      const compPm25Val = comp ? Number((comp.pm25 ?? 0).toFixed(1)) : undefined;

      rows.push({
        label,
        fullTime: h.time.replace("T", " "),
        pm25: isNormalized ? Number(((pm25Val / 15) * 100).toFixed(0)) : pm25Val,
        pm10Extra: isNormalized
          ? 0
          : Number(Math.max(0, (h.pm10 ?? 0) - (h.pm25 ?? 0)).toFixed(1)),
        windSpeed: Number((h.windSpeed ?? 0).toFixed(1)),
        comparePm25:
          compPm25Val !== undefined
            ? isNormalized
              ? Number(((compPm25Val / 15) * 100).toFixed(0))
              : compPm25Val
            : undefined,
      });
    }
    return rows;
  }, [primary, compare, range, isNormalized]);

  const refValue = isNormalized ? 100 : 15;
  const refLabel = isNormalized ? "WHO 24h (100%)" : "WHO 24h (15)";

  const dailyTicks = useMemo(() => {
    if (range !== "7D") return undefined;
    const seen = new Set<string>();
    const ticks: string[] = [];
    for (const row of chartData) {
      const dayKey = row.fullTime.slice(0, 10);
      if (!seen.has(dayKey)) {
        seen.add(dayKey);
        ticks.push(row.fullTime);
      }
    }
    return ticks;
  }, [chartData, range]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-lg font-semibold tracking-tight text-zinc-50">
            <span>{primary.current.pm25} µg/m³</span>
            <span className="text-xs font-normal text-zinc-400">
              {isNormalized
                ? "PM2.5 (% of WHO 15 µg/m³ limit)"
                : "PM2.5 & PM10 vs Wind Speed"}
            </span>
            {isForecast && (
              <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-mono text-sky-300">
                Forecast
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            {isForecast
              ? `Next 24H CAMS forecast for ${primary.city.name} vs. WHO 24h safe line (15 µg/m³).`
              : strings.trendSubtitle}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-zinc-200" />
              PM2.5 ({primary.city.name})
            </span>
            {!isNormalized && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-600" />
                Coarse PM10
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              Wind (km/h)
            </span>
            {compare && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {compare.city.name} PM2.5
                {compareMode === "raw" ? " (Right Axis)" : " (% WHO)"}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {compare && (
            <div className="flex items-center rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCompareMode("raw")}
                className={`rounded-md px-2 py-1 font-mono transition-colors ${
                  compareMode === "raw"
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {strings.chartCompareRaw}
              </button>
              <button
                type="button"
                onClick={() => setCompareMode("normalized")}
                className={`rounded-md px-2 py-1 font-mono transition-colors ${
                  compareMode === "normalized"
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {strings.chartCompareNormalized}
              </button>
            </div>
          )}

          <div className="flex items-center rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-xs">
            {(
              [
                { id: "48H", label: strings.chartView48h },
                { id: "7D", label: strings.chartView7d },
                { id: "FORECAST24H", label: strings.chartViewForecast24h },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-md px-2.5 py-1 font-mono transition-colors ${
                  range === opt.id
                    ? "bg-zinc-800 text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{
              top: 22,
              right: compare && compareMode === "raw" ? 4 : 8,
              left: -14,
              bottom: 0,
            }}
          >
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="fullTime"
              ticks={dailyTicks}
              tickFormatter={(v: string) => {
                if (range === "7D") {
                  const dt = new Date(v.slice(0, 10) + "T00:00:00");
                  return dt.toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                  });
                }
                return v.slice(11, 16);
              }}
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit={isNormalized ? "%" : ""}
            />
            <YAxis
              yAxisId="compare"
              orientation="right"
              hide={!compare || compareMode !== "raw"}
              tick={{ fill: "#34d399", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <YAxis yAxisId="wind" orientation="right" hide />
            <Tooltip
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullTime ?? ""
              }
              contentStyle={{
                backgroundColor: "#0c0d10",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#f4f4f5",
              }}
            />
            <ReferenceLine
              yAxisId="left"
              y={refValue}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
              label={<WhoReferenceLabel text={refLabel} />}
            />
            <Bar
              yAxisId="left"
              dataKey="pm25"
              name={
                isNormalized
                  ? `${primary.city.name} PM2.5 (% WHO)`
                  : `${primary.city.name} PM2.5 (µg/m³)`
              }
              stackId="pm"
              fill="#e4e4e7"
              radius={isNormalized ? [2, 2, 2, 2] : [0, 0, 2, 2]}
              barSize={10}
            />
            {!isNormalized && (
              <Bar
                yAxisId="left"
                dataKey="pm10Extra"
                name="Coarse PM10"
                stackId="pm"
                fill="#3f3f46"
                radius={[2, 2, 0, 0]}
                barSize={10}
              />
            )}
            <Line
              yAxisId="wind"
              type="monotone"
              dataKey="windSpeed"
              name="Wind (km/h)"
              stroke="#38bdf8"
              strokeWidth={1.75}
              dot={false}
            />
            {compare && (
              <Line
                yAxisId={compareMode === "raw" ? "compare" : "left"}
                type="monotone"
                dataKey="comparePm25"
                name={
                  isNormalized
                    ? `${compare.city.name} PM2.5 (% WHO)`
                    : `${compare.city.name} PM2.5 (µg/m³)`
                }
                stroke="#34d399"
                strokeWidth={2}
                dot={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
