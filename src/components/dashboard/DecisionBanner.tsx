"use client";

import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Clock,
  Sparkles,
  Scale,
} from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { GroundStationsSummary } from "@/lib/stations";
import type { GrapStageInfo } from "@/lib/grap-firms";
import { getLocalizedExtras } from "@/lib/i18n";

interface DecisionBannerProps {
  primary: CityAirQualityPayload;
  stations: GroundStationsSummary | null;
  grap: GrapStageInfo | null;
  language: string;
  onOpenAssistant: () => void;
}

const CATEGORY_THEME: Record<
  string,
  { border: string; bg: string; badge: string; icon: React.ReactNode }
> = {
  Good: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/[0.06]",
    badge: "bg-emerald-500/20 text-emerald-200 border-emerald-500/40",
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
  },
  Satisfactory: {
    border: "border-lime-500/30",
    bg: "bg-lime-500/[0.06]",
    badge: "bg-lime-500/20 text-lime-200 border-lime-500/40",
    icon: <CheckCircle2 className="h-5 w-5 text-lime-400" />,
  },
  "Moderately Polluted": {
    border: "border-amber-500/30",
    bg: "bg-amber-500/[0.07]",
    badge: "bg-amber-500/20 text-amber-200 border-amber-500/40",
    icon: <AlertTriangle className="h-5 w-5 text-amber-400" />,
  },
  Poor: {
    border: "border-orange-500/35",
    bg: "bg-orange-500/[0.08]",
    badge: "bg-orange-500/20 text-orange-200 border-orange-500/40",
    icon: <ShieldAlert className="h-5 w-5 text-orange-400" />,
  },
  "Very Poor": {
    border: "border-rose-500/40",
    bg: "bg-rose-500/[0.09]",
    badge: "bg-rose-500/20 text-rose-200 border-rose-500/40",
    icon: <ShieldAlert className="h-5 w-5 text-rose-400" />,
  },
  Severe: {
    border: "border-purple-500/45",
    bg: "bg-purple-500/[0.1]",
    badge: "bg-purple-500/20 text-purple-200 border-purple-500/40",
    icon: <ShieldAlert className="h-5 w-5 text-purple-400" />,
  },
};

export function DecisionBanner({
  primary,
  stations,
  grap,
  language,
  onOpenAssistant,
}: DecisionBannerProps) {
  const category = primary.current.naqi.category;
  const theme = CATEGORY_THEME[category] ?? CATEGORY_THEME["Moderately Polluted"];
  const ex = getLocalizedExtras(language);
  const locCat = ex.categories[category] ?? category;
  const locHealth = ex.healthByCategory[category];

  const measuredPm = stations?.nearestMeasuredPm25;
  const modelledPm = primary.current.pm25_24hAvg;
  const gapPct =
    measuredPm !== null && measuredPm !== undefined && modelledPm > 0
      ? Math.round((Math.abs(measuredPm - modelledPm) / modelledPm) * 100)
      : null;

  return (
    <div
      className={`rounded-xl border ${theme.border} ${theme.bg} p-4 md:p-5 space-y-3`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="mt-0.5 shrink-0">{theme.icon}</div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${theme.badge}`}
              >
                NAQI {primary.current.naqi.aqi} · {locCat}
              </span>
              {grap && grap.stage > 0 && (
                <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-mono text-amber-200">
                  {grap.label}
                </span>
              )}
              {primary.healthGuidance.cleanestForecastWindow && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-mono text-emerald-200">
                  <Clock className="h-3 w-3" />
                  {ex.bestNext24h}: {primary.healthGuidance.cleanestForecastWindow}
                </span>
              )}
            </div>

            <p className="text-sm font-medium text-zinc-100">
              {locHealth?.outdoor ?? primary.healthGuidance.outdoorActivity}
            </p>
            <p className="text-xs text-zinc-300">
              {locHealth?.mask ?? primary.healthGuidance.maskAdvice}{" "}
              {locHealth?.ventilation ?? primary.healthGuidance.ventilationAdvice}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAssistant}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-100 hover:bg-emerald-500/25 transition-colors shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span>{ex.askAiBtn}</span>
        </button>
      </div>

      {gapPct !== null && gapPct >= 25 && (
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/70 px-3 py-2 text-[11px] text-zinc-300">
          <Scale className="h-3.5 w-3.5 text-sky-400 shrink-0" />
          <span>
            <strong>Measured vs. Modelled Gap ({gapPct}%):</strong> Street-level
            station ({stations?.nearestStationName}) reads{" "}
            <strong className="font-mono text-emerald-300">
              {measuredPm} µg/m³
            </strong>{" "}
            while the 45 km CAMS grid estimates{" "}
            <strong className="font-mono text-zinc-200">
              {modelledPm} µg/m³
            </strong>
            . Rely on measured stations for hyper-local exposure.
          </span>
        </div>
      )}
    </div>
  );
}
