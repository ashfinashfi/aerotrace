"use client";

import React, { useMemo } from "react";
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
import { CalendarClock } from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import { getLocalizedExtras } from "@/lib/i18n";

interface ForecastPlannerProps {
  data: CityAirQualityPayload;
  language: string;
}

export function ForecastPlanner({ data, language }: ForecastPlannerProps) {
  const ex = getLocalizedExtras(language);
  const chartData = useMemo(() => {
    return data.forecast24h.map((h) => ({
      hour: h.time.slice(11, 16),
      pm25: Number((h.pm25 ?? 0).toFixed(1)),
      aqi: Math.round(h.aqi ?? 0),
      wind: Number((h.windSpeed ?? 0).toFixed(1)),
    }));
  }, [data.forecast24h]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-50">
            <CalendarClock className="h-4 w-4 text-emerald-400" />
            <span>{ex.forecastTitle}</span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            {ex.forecastSubtitle}
          </p>
        </div>
        {data.healthGuidance.cleanestForecastWindow && (
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-mono text-emerald-300">
            {ex.bestNext24h}: {data.healthGuidance.cleanestForecastWindow}
          </span>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-zinc-500">
          24-hour forecast unavailable for this location.
        </div>
      ) : (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                stroke="rgba(255,255,255,0.05)"
                vertical={false}
              />
              <XAxis
                dataKey="hour"
                tick={{ fill: "#71717a", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                yAxisId="left"
                domain={[0, (dataMax: number) => Math.ceil((dataMax + 25) / 20) * 20]}
                tick={{ fill: "#71717a", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis yAxisId="right" orientation="right" hide />
              <Tooltip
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
                y={15}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeOpacity={0.65}
              />
              <Bar
                yAxisId="left"
                dataKey="pm25"
                name="Forecast PM2.5 (µg/m³)"
                fill="#a1a1aa"
                radius={[3, 3, 0, 0]}
                barSize={10}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="wind"
                name="Wind (km/h)"
                stroke="#38bdf8"
                strokeWidth={1.75}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
