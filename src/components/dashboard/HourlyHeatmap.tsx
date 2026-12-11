"use client";

import React, { useMemo } from "react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { UiStrings } from "@/lib/i18n";

interface HourlyHeatmapProps {
  data: CityAirQualityPayload;
  strings: UiStrings;
}

function getAqiColor(aqi: number | null): string {
  if (aqi === null) return "bg-zinc-900";
  if (aqi <= 50) return "bg-emerald-500/45";
  if (aqi <= 100) return "bg-amber-400/55";
  if (aqi <= 150) return "bg-orange-500/65";
  if (aqi <= 200) return "bg-rose-500/75";
  return "bg-purple-500/80";
}

export function HourlyHeatmap({ data, strings }: HourlyHeatmapProps) {
  const { grid, peakAqi } = useMemo(() => {
    const dayMap = new Map<string, (number | null)[]>();
    let maxAqi = 0;

    for (const pt of data.hourly) {
      const dateStr = pt.time.slice(0, 10);
      const hour = Number(pt.time.slice(11, 13));
      if (!dayMap.has(dateStr)) {
        dayMap.set(dateStr, Array(24).fill(null));
      }
      const row = dayMap.get(dateStr)!;
      row[hour] = pt.aqi;
      if ((pt.aqi ?? 0) > maxAqi) maxAqi = pt.aqi ?? 0;
    }

    const sortedDays = Array.from(dayMap.keys()).slice(-7);
    return {
      grid: sortedDays.map((d) => ({
        date: d,
        label: new Date(`${d}T00:00:00`).toLocaleDateString([], {
          weekday: "short",
          day: "numeric",
        }),
        hours: dayMap.get(d)!,
      })),
      peakAqi: Math.round(maxAqi),
    };
  }, [data.hourly]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-50">
            <span>{strings.heatmapTitle}</span>
            <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
              Hourly US AQI
            </span>
          </div>
          <div className="text-xs text-zinc-400 mt-0.5">
            Peak {peakAqi} US AQI · Green (≤50), amber (51–100), orange (101–150), red (151–200), purple (&gt;200) ({grid.length}d)
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
          <span>{strings.heatmapLegendLow}</span>
          <span
            title="Good (0–50)"
            className="h-2.5 w-2.5 rounded-[2px] bg-emerald-500/45"
          />
          <span
            title="Moderate (51–100)"
            className="h-2.5 w-2.5 rounded-[2px] bg-amber-400/55"
          />
          <span
            title="USG (101–150)"
            className="h-2.5 w-2.5 rounded-[2px] bg-orange-500/65"
          />
          <span
            title="Unhealthy (151–200)"
            className="h-2.5 w-2.5 rounded-[2px] bg-rose-500/75"
          />
          <span
            title="Very Unhealthy / Hazardous (>200)"
            className="h-2.5 w-2.5 rounded-[2px] bg-purple-500/80"
          />
          <span>{strings.heatmapLegendHigh}</span>
        </div>
      </div>

      <div className="space-y-1.5 overflow-x-auto">
        {grid.map((row) => (
          <div key={row.date} className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-[10px] font-mono text-zinc-500">
              {row.label}
            </span>
            <div
              className="grid gap-[3px] flex-1 min-w-[260px]"
              style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
            >
              {row.hours.map((aqi, hr) => (
                <div
                  key={hr}
                  title={`${row.date} ${String(hr).padStart(2, "0")}:00 — US AQI ${
                    aqi ?? "N/A"
                  }`}
                  className={`h-5 rounded-[3px] ${getAqiColor(
                    aqi
                  )} transition-transform hover:scale-110`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex justify-between pl-16 text-[10px] font-mono text-zinc-600">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
}
