"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { UiStrings } from "@/lib/i18n";

interface PollutantBreakdownProps {
  data: CityAirQualityPayload;
  strings: UiStrings;
}

const POLLUTANT_COLORS: Record<string, string> = {
  "PM2.5": "#f4f4f5",
  PM10: "#a1a1aa",
  "NO₂": "#38bdf8",
  "O₃": "#34d399",
  "SO₂": "#fbbf24",
  CO: "#71717a",
  "CO (×100)": "#71717a",
};

const FALLBACK_COLORS = [
  "#f4f4f5",
  "#a1a1aa",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#71717a",
];

const FRIENDLY_NAMES: Record<string, string> = {
  "PM2.5": "PM2.5 (Fine Smoke)",
  PM10: "PM10 (Coarse Dust)",
  "NO₂": "NO₂ (Traffic Gas)",
  "O₃": "O₃ (Ground Ozone)",
  "SO₂": "SO₂ (Industrial)",
  CO: "CO (Exhaust)",
  "CO (×100)": "CO (Exhaust)",
};

export function PollutantBreakdown({ data, strings }: PollutantBreakdownProps) {
  const pieItems = data.breakdown.filter(
    (item) => item.sharePct !== null && item.sharePct !== undefined
  );

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 flex flex-col justify-between">
      <div className="mb-3">
        <div className="text-base font-semibold tracking-tight text-zinc-50">
          {strings.pollutantMixTitle}
        </div>
        <div className="text-xs text-zinc-400">
          Mass share across µg/m³ pollutants in {data.city.name} (CO shown separately in mg/m³)
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 items-center gap-4">
        <div className="h-44 w-full xl:col-span-5">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieItems}
                dataKey="value"
                nameKey="name"
                innerRadius={42}
                outerRadius={70}
                paddingAngle={2}
                stroke="#0c0d10"
                strokeWidth={2}
              >
                {pieItems.map((item, idx) => (
                  <Cell
                    key={item.name}
                    fill={
                      POLLUTANT_COLORS[item.name] ??
                      FALLBACK_COLORS[idx % FALLBACK_COLORS.length]
                    }
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value} µg/m³`, String(name)]}
                contentStyle={{
                  backgroundColor: "#0c0d10",
                  borderColor: "rgba(255,255,255,0.12)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#f4f4f5",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 xl:col-span-7">
          {data.breakdown.map((item, idx) => {
            const color =
              POLLUTANT_COLORS[item.name] ??
              FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
            const isShare = item.sharePct !== null && item.sharePct !== undefined;
            return (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs gap-3"
              >
                <span className="flex items-center gap-2 text-zinc-300">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="leading-snug">
                    {FRIENDLY_NAMES[item.name] ?? item.name}
                  </span>
                </span>
                <span className="font-mono text-zinc-300 shrink-0">
                  {isShare ? (
                    <>
                      {item.sharePct}%{" "}
                      <span className="text-zinc-500">
                        ({item.value} {item.unit})
                      </span>
                    </>
                  ) : (
                    <span>
                      {item.value} {item.unit}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
