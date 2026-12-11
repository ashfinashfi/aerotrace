"use client";

import React, { useState } from "react";
import {
  Factory,
  HeartPulse,
  ShieldAlert,
  CloudRain,
  Clock,
  Layers,
  AlertCircle,
} from "lucide-react";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { GroundStationsSummary } from "@/lib/stations";
import { getLocalizedExtras, type UiStrings } from "@/lib/i18n";

interface AdvisoryCardsProps {
  data: CityAirQualityPayload;
  stations?: GroundStationsSummary | null;
  strings: UiStrings;
  language: string;
}

type HealthPersona = "general" | "sensitive" | "exercise" | "schools";

const CONFIDENCE_STYLES: Record<string, string> = {
  High: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  Moderate: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Low: "border-zinc-700 bg-zinc-900 text-zinc-400",
};

const INVERSION_STYLES: Record<string, string> = {
  High: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  Moderate: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
};

function getPersonaGuidance(
  persona: HealthPersona,
  data: CityAirQualityPayload
): { activity: string; mask: string } {
  const { healthGuidance, current } = data;
  const pm25 = current.pm25_24hAvg;
  const usAqi = current.aqi;
  const latestO3 = data.hourly.at(-1)?.o3 ?? 0;

  if (persona === "general") {
    return {
      activity: healthGuidance.outdoorActivity,
      mask: `${healthGuidance.maskAdvice} ${healthGuidance.ventilationAdvice}`,
    };
  }

  if (persona === "sensitive") {
    if (usAqi > 150 || pm25 > 55) {
      return {
        activity:
          "Asthma, COPD, and cardiac patients should avoid outdoor exertion, keep rescue medication accessible, and monitor symptoms closely.",
        mask: `Wear a snug N95/FFP2 respirator outdoors and run HEPA filtration indoors (PM2.5 is ${healthGuidance.whoPm25Ratio}× WHO 24h).`,
      };
    }
    if (usAqi > 50 || pm25 > 15) {
      return {
        activity:
          "Sensitive groups should shorten prolonged outdoor exertion and watch for coughing or shortness of breath.",
        mask: `Consider N95/FFP2 along busy roads; ventilate only during midday mixing (PBL ${current.boundaryLayerHeight} m).`,
      };
    }
    return {
      activity:
        "Air quality is currently low-risk for sensitive groups; maintain routine prescribed controller medication.",
      mask: healthGuidance.ventilationAdvice,
    };
  }

  if (persona === "exercise") {
    const windowNote = healthGuidance.cleanestForecastWindow
      ? ` Target ${healthGuidance.cleanestForecastWindow} for lower exposure.`
      : "";
    if (usAqi > 150 || pm25 > 55) {
      return {
        activity: `Move high-ventilation runs and cycling indoors—deep breathing multiplies inhaled particle dose.${windowNote}`,
        mask: `Skip heavy outdoor cardio; if commuting on foot/bike, use a valved/breathable FFP2.${
          latestO3 > 100 ? " Afternoon ozone is also elevated." : ""
        }`,
      };
    }
    if (usAqi > 100 || pm25 > 25 || latestO3 > 100) {
      return {
        activity: `Swap intense intervals for moderate-pace sessions away from arterial traffic.${windowNote}`,
        mask: `Prefer early afternoon when wind (${current.windSpeed} km/h) and PBL (${current.boundaryLayerHeight} m) peak.`,
      };
    }
    return {
      activity: `Conditions support normal outdoor training (wind ${current.windSpeed} km/h ${current.windCardinal}).${windowNote}`,
      mask: "No respirator needed for exercise; stay hydrated.",
    };
  }

  // schools
  if (usAqi > 150 || pm25 > 55) {
    return {
      activity:
        "Cancel outdoor P.E. and sports assemblies for children; move recess indoors with windows closed.",
      mask: "Use indoor air purifiers in classrooms and provide child-sized N95/KN95 masks for commutes.",
    };
  }
  if (usAqi > 100 || pm25 > 25) {
    return {
      activity:
        "Keep school recess light and shorten vigorous outdoor sports; monitor students with asthma.",
      mask: "Limit outdoor waiting near idling school buses and keep classroom doors closed during rush hour.",
    };
  }
  return {
    activity:
      "Safe for regular school outdoor play and sports; ensure standard hydration breaks.",
    mask: "Cross-ventilate classrooms while ambient PM2.5 remains low.",
  };
}

export function AdvisoryCards({
  data,
  stations,
  strings,
  language,
}: AdvisoryCardsProps) {
  const [persona, setPersona] = useState<HealthPersona>("general");
  const { sourceAttribution, healthGuidance, weatherAdvisory, current } = data;
  const ex = getLocalizedExtras(language);

  const pblMeaning =
    weatherAdvisory.pblHeightMeters < 400
      ? ex.pblLowNote
      : weatherAdvisory.pblHeightMeters < 750
      ? ex.pblModNote
      : ex.pblHighNote;

  const measuredPm25 = stations?.nearestMeasuredPm25;
  const hasDivergence =
    measuredPm25 !== null &&
    measuredPm25 !== undefined &&
    Math.abs(measuredPm25 - current.pm25_24hAvg) >= 10 &&
    Math.abs(measuredPm25 - current.pm25_24hAvg) /
      Math.max(1, current.pm25_24hAvg) >=
      0.25;

  const locHealth = ex.healthByCategory[data.current.naqi.category];
  const tailored =
    persona === "general" && locHealth
      ? {
          activity: locHealth.outdoor,
          mask: `${locHealth.mask} ${locHealth.ventilation}`,
        }
      : getPersonaGuidance(persona, data);
  const locLevel = ex.categories[healthGuidance.level] ?? healthGuidance.level;

  const personas: { id: HealthPersona; label: string }[] = [
    { id: "general", label: strings.personaGeneral },
    { id: "sensitive", label: strings.personaSensitive },
    { id: "exercise", label: strings.personaExercise },
    { id: "schools", label: strings.personaSchools },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. Probable Source Attribution */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
            <Factory className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{strings.sourceAttributionTitle}</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500">
            AOD {current.aod} · Dust {current.dust} µg/m³
          </span>
        </div>

        <div className="space-y-2.5">
          {sourceAttribution.map((sig) => (
            <div
              key={sig.label}
              className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-100">
                  {sig.label}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-mono border ${
                    CONFIDENCE_STYLES[sig.confidence]
                  }`}
                >
                  {sig.confidence}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                {sig.evidence}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Local Policy & Weather Advisories */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
            <ShieldAlert className="h-4 w-4 text-sky-400 shrink-0" />
            <span>{strings.policyWeatherTitle}</span>
          </div>
          <span
            className={`rounded px-2 py-0.5 text-[10px] font-mono border ${
              INVERSION_STYLES[weatherAdvisory.inversionRisk]
            }`}
          >
            Inversion: {weatherAdvisory.inversionRisk}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>{ex.boundaryLayer}</span>
            </div>
            <div className="mt-1 text-base font-semibold text-zinc-100 font-mono">
              {weatherAdvisory.pblHeightMeters} m
            </div>
            <div className="mt-0.5 text-[10px] text-zinc-400">{pblMeaning}</div>
          </div>

          <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <CloudRain className="h-3.5 w-3.5 text-emerald-400" />
              <span>{ex.rainWashout}</span>
            </div>
            <div className="mt-1 text-base font-semibold text-zinc-100 font-mono">
              {weatherAdvisory.precipitationWashout ? ex.active : ex.dry}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3 text-[11px] leading-relaxed text-zinc-300">
          {weatherAdvisory.stagnationNote}
        </div>

        <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3 text-[11px] leading-relaxed text-zinc-400">
          Surface pressure{" "}
          <span className="font-mono text-zinc-200">
            {current.surfacePressure} hPa
          </span>{" "}
          · Gusts{" "}
          <span className="font-mono text-zinc-200">{current.windGusts} km/h</span>{" "}
          · European AQI{" "}
          <span className="font-mono text-zinc-200">{current.eaqi}</span>. Use{" "}
          <span className="text-emerald-300 font-medium">Ask AeroTrace AI</span>{" "}
          at the top of the dashboard for live policy alerts &amp; news citations.
        </div>
      </div>

      {/* 3. Actionable Health & Exposure Guidance */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
            <HeartPulse className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{strings.healthGuidanceTitle}</span>
          </div>
          <span className="rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[10px] font-mono text-zinc-300 shrink-0">
            {healthGuidance.whoPm25Ratio}× WHO 24h
          </span>
        </div>

        {/* 4-Pill Health Persona Toggle */}
        <div className="flex flex-wrap gap-1.5">
          {personas.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPersona(p.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium border transition-colors ${
                persona === p.id
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-white/10 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 text-[11px] leading-relaxed">
          <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              {ex.outdoorActivity} ({locLevel})
            </div>
            <div className="mt-1 text-zinc-200">{tailored.activity}</div>
          </div>

          <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              {ex.maskFiltration}
            </div>
            <div className="mt-1 text-zinc-300">{tailored.mask}</div>
          </div>

          {hasDivergence && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-amber-200">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong>{strings.measuredVsModelledTitle}:</strong> Nearest station (
                {stations?.nearestStationName ?? "Ground"}) reads{" "}
                <strong className="font-mono">{measuredPm25} µg/m³</strong> vs. CAMS
                modelled 24h{" "}
                <strong className="font-mono">{current.pm25_24hAvg} µg/m³</strong>.{" "}
                {measuredPm25! >= current.pm25_24hAvg
                  ? "Local street-level plumes exceed the regional grid average."
                  : "Nearby sensor reads lower than the 45 km CAMS grid; verify with reference stations."}
              </span>
            </div>
          )}

          {healthGuidance.cleanestForecastWindow && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-200">
              <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>
                {ex.cleanestWindow}:{" "}
                <strong className="font-mono">
                  {healthGuidance.cleanestForecastWindow}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
