"use client";

import React from "react";
import { Activity, Wind, Flame, CloudFog, ArrowUp, ArrowDown } from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { GroundStationsSummary } from "@/lib/stations";
import { getLocalizedExtras, type UiStrings } from "@/lib/i18n";

interface KpiCardsProps {
  data: CityAirQualityPayload;
  stations: GroundStationsSummary | null;
  strings: UiStrings;
  language: string;
}

function getFallbackUsAqiCategory(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

function getDominantSeries(
  hourly: CityAirQualityPayload["hourly"],
  dominantPollutant: string
): number[] {
  const key = dominantPollutant.toLowerCase();
  if (key.includes("pm10")) return hourly.map((h) => h.pm10 ?? 0);
  if (key.includes("pm2.5") || key.includes("pm25")) {
    return hourly.map((h) => h.pm25 ?? 0);
  }
  if (key.includes("o3") || key.includes("o₃") || key.includes("ozone")) {
    return hourly.map((h) => h.o3 ?? 0);
  }
  if (key.includes("no2") || key.includes("no₂")) {
    return hourly.map((h) => h.no2 ?? 0);
  }
  if (key.includes("so2") || key.includes("so₂")) {
    return hourly.map((h) => h.so2 ?? 0);
  }
  if (key === "co" || key.startsWith("co ") || key.includes("carbon monoxide")) {
    return hourly.map((h) => (h.co !== null ? Number((h.co / 1000).toFixed(2)) : 0));
  }
  return hourly.map((h) => h.pm25 ?? 0);
}

function MiniSparkBars({ values, accent }: { values: number[]; accent: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-[3px] h-9 shrink-0">
      {values.map((v, idx) => {
        const heightPct = Math.max(18, Math.round((v / max) * 100));
        return (
          <div
            key={idx}
            className="w-1.5 rounded-t-[2px] bg-zinc-800 overflow-hidden flex flex-col justify-end h-full"
          >
            <div
              style={{ height: `${heightPct}%` }}
              className={`w-full rounded-t-[2px] ${accent}`}
            />
          </div>
        );
      })}
    </div>
  );
}

export function KpiCards({ data, stations, strings, language }: KpiCardsProps) {
  const ex = getLocalizedExtras(language);
  const recent = data.hourly.slice(-10);
  const aqiBars = recent.map((h) => h.aqi ?? 0);
  const pm25Bars = recent.map((h) => h.pm25 ?? 0);
  const windBars = recent.map((h) => h.windSpeed ?? 0);
  const dominantBars = getDominantSeries(recent, data.current.dominantPollutant);

  const isIndia = data.city.isIndia;
  const displayAqi = isIndia ? data.current.naqi.aqi : data.current.aqi;
  const displayCategory = isIndia
    ? data.current.naqi.category
    : data.current.usAqiCategory ?? getFallbackUsAqiCategory(data.current.aqi);

  const aqiTitle = isIndia
    ? data.current.naqi.label
    : strings.kpiAqi;

  const hasMeasured =
    stations?.nearestMeasuredPm25 !== null &&
    stations?.nearestMeasuredPm25 !== undefined;

  const hasCpcbSubIndex =
    isIndia &&
    stations?.nearestCpcbSubIndex !== null &&
    stations?.nearestCpcbSubIndex !== undefined;

  const whoRatio = (data.current.pm25_24hAvg / 15).toFixed(1);

  const windMeaning =
    data.current.windSpeed >= 15
      ? ex.windStrong
      : data.current.windSpeed >= 7
      ? ex.windMod
      : ex.windCalm;

  const locCategory = ex.categories[displayCategory] ?? displayCategory;

  const headlinePm25 = hasMeasured
    ? stations!.nearestMeasuredPm25!
    : data.current.pm25_24hAvg;
  const headlineWhoRatio = (headlinePm25 / 15).toFixed(1);

  const pm25Meaning = hasMeasured
    ? `${headlineWhoRatio}× WHO (15) · CAMS 24h: ${data.current.pm25_24hAvg} µg/m³${
        hasCpcbSubIndex ? ` · CPCB Sub-Index: ${stations!.nearestCpcbSubIndex}` : ""
      }`
    : hasCpcbSubIndex
    ? `CPCB Sub-Index: ${stations!.nearestCpcbSubIndex} · ${whoRatio}× WHO 15 µg/m³`
    : `24h avg (${whoRatio}× WHO) · Latest hr: ${data.current.pm25} µg/m³`;

  const cards = [
    {
      label: aqiTitle,
      badge: ex.modelledBadge,
      badgeStyle: "border-zinc-700 bg-zinc-900 text-zinc-400",
      icon: <Activity className="h-3.5 w-3.5 text-zinc-400 shrink-0" />,
      value: `${displayAqi} · ${locCategory}`,
      meaning: isIndia
        ? `US AQI: ${data.current.aqi} · EAQI: ${data.current.eaqi}`
        : `EAQI: ${data.current.eaqi} · ${whoRatio}× WHO 24h PM2.5`,
      sub: `${data.current.aqiDeltaPct >= 0 ? "+" : ""}${data.current.aqiDeltaPct}% vs 24h`,
      positiveGood: data.current.aqiDeltaPct <= 0,
      delta: data.current.aqiDeltaPct,
      bars: aqiBars,
      accent: displayAqi > 200 ? "bg-amber-400/80" : "bg-emerald-400/80",
    },
    {
      label: strings.kpiPm25,
      badge: hasMeasured ? ex.measuredBadge : ex.modelledBadge,
      badgeStyle: hasMeasured
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
        : "border-zinc-700 bg-zinc-900 text-zinc-400",
      icon: <CloudFog className="h-3.5 w-3.5 text-zinc-400 shrink-0" />,
      value: hasMeasured
        ? `${stations!.nearestMeasuredPm25} µg/m³`
        : `${data.current.pm25_24hAvg} µg/m³`,
      meaning: pm25Meaning,
      sub: `${data.current.pm25DeltaPct >= 0 ? "+" : ""}${data.current.pm25DeltaPct}% vs 24h`,
      positiveGood: data.current.pm25DeltaPct <= 0,
      delta: data.current.pm25DeltaPct,
      bars: pm25Bars,
      accent: "bg-zinc-300/80",
    },
    {
      label: strings.kpiWind,
      badge: "Modelled (CAMS)",
      badgeStyle: "border-zinc-700 bg-zinc-900 text-zinc-400",
      icon: <Wind className="h-3.5 w-3.5 text-zinc-400 shrink-0" />,
      value: `${data.current.windSpeed} km/h ${data.current.windCardinal}`,
      meaning: windMeaning,
      sub: `${data.current.temperature}°C · ${data.current.humidity}% RH`,
      positiveGood: true,
      delta: null as number | null,
      bars: windBars,
      accent: "bg-sky-400/80",
    },
    {
      label: strings.kpiDominant,
      badge: isIndia ? "NAQI Sub-Index" : "US AQI Driver",
      badgeStyle: "border-zinc-700 bg-zinc-900 text-zinc-400",
      icon: <Flame className="h-3.5 w-3.5 text-zinc-400 shrink-0" />,
      value: data.current.dominantPollutant,
      meaning: `PBL ceiling: ${data.current.boundaryLayerHeight} m`,
      sub: `Updated ${data.metadata.fetchedAt.slice(11, 16)} UTC`,
      positiveGood: true,
      delta: null as number | null,
      bars: dominantBars,
      accent: "bg-amber-300/80",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-4 flex items-end justify-between gap-3"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-1.5 text-xs text-zinc-400">
              <span className="mt-0.5">{c.icon}</span>
              <span className="leading-snug">{c.label}</span>
            </div>
            <span
              className={`mt-1.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-mono border ${c.badgeStyle}`}
            >
              {c.badge}
            </span>
            <div className="mt-1 text-lg sm:text-xl font-semibold tracking-tight text-zinc-50 leading-tight">
              {c.value}
            </div>
            <div className="mt-1 text-[11px] text-zinc-300 leading-snug">
              {c.meaning}
            </div>
            <div
              className={`mt-1 inline-flex items-center gap-1 text-[11px] font-mono ${
                c.delta === null
                  ? "text-zinc-500"
                  : c.positiveGood
                  ? "text-emerald-400"
                  : "text-rose-400"
              }`}
            >
              {c.delta !== null &&
                (c.delta >= 0 ? (
                  <ArrowUp className="h-3 w-3 shrink-0" />
                ) : (
                  <ArrowDown className="h-3 w-3 shrink-0" />
                ))}
              <span>{c.sub}</span>
            </div>
          </div>

          <MiniSparkBars values={c.bars} accent={c.accent} />
        </div>
      ))}
    </div>
  );
}
