"use client";

import React from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { Compass } from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import { getLocalizedExtras, type UiStrings } from "@/lib/i18n";

interface PollutionRoseProps {
  data: CityAirQualityPayload;
  strings: UiStrings;
  language: string;
}

export function PollutionRose({ data, strings, language }: PollutionRoseProps) {
  const { thresholdPm25, minBinCount, historyDays, isModelledCircular, sectors } =
    data.cbpfPolar;
  const ex = getLocalizedExtras(language);
  const lowSampleCount = sectors.filter(
    (s) =>
      s.calmCount < minBinCount ||
      s.moderateCount < minBinCount ||
      s.strongCount < minBinCount
  ).length;

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-50">
            <Compass className="h-4 w-4 text-sky-400" />
            <span>{strings.pollutionRoseTitle} (CBPF Polar)</span>
          </div>
          <div className="text-xs text-zinc-400 mt-0.5">
            {historyDays}-day probability (%) of PM2.5 ≥ {thresholdPm25} µg/m³ ·
            Bins with &lt;{minBinCount} hrs excluded
          </div>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            {ex.cbpfCalm}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            {ex.cbpfMod}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {ex.cbpfStrong}
          </span>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={sectors} outerRadius="68%">
            <PolarGrid stroke="rgba(255,255,255,0.08)" />
            <PolarAngleAxis
              dataKey="direction"
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tickCount={4}
              tick={{ fill: "#71717a", fontSize: 9 }}
              axisLine={false}
            />
            <Radar
              name="Calm (<6 km/h) %"
              dataKey="calmProbPct"
              stroke="#fb7185"
              fill="#fb7185"
              fillOpacity={0.22}
              strokeWidth={1.75}
            />
            <Radar
              name="Moderate (6-14 km/h) %"
              dataKey="moderateProbPct"
              stroke="#38bdf8"
              fill="#38bdf8"
              fillOpacity={0.18}
              strokeWidth={1.75}
            />
            <Radar
              name="Strong (>14 km/h) %"
              dataKey="strongProbPct"
              stroke="#34d399"
              fill="#34d399"
              fillOpacity={0.15}
              strokeWidth={1.75}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0c0d10",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#f4f4f5",
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-1 text-[10px] text-zinc-500">
        {ex.cbpfNote}{" "}
        {isModelledCircular
          ? `(${historyDays}d CAMS modelled history; ${lowSampleCount}/8 sectors have <${minBinCount}h in at least one speed bin — station-level wind+PM needed for non-circular proof.)`
          : ""}
      </p>
    </div>
  );
}
