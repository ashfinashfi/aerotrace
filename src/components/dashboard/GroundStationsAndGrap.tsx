"use client";

import React from "react";
import {
  Radio,
  ShieldAlert,
  Flame,
  AlertTriangle,
  Clock,
  Info,
} from "lucide-react";
import type { GroundStationsSummary } from "@/lib/stations";
import type { FireHotspotSummary, GrapStageInfo } from "@/lib/grap-firms";
import { getLocalizedExtras, type UiStrings } from "@/lib/i18n";

interface GroundStationsAndGrapProps {
  stations: GroundStationsSummary | null;
  grap: GrapStageInfo | null;
  firms: FireHotspotSummary | null;
  officialMetrics?: {
    naaqsExceedanceDays: number;
    totalDaysEvaluated: number;
    dataCompletenessPct: number;
  };
  isIndia: boolean;
  strings: UiStrings;
  language: string;
}

const PROVIDER_STATUS_STYLES: Record<string, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  degraded: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  unconfigured: "border-zinc-700 bg-zinc-900 text-zinc-400",
  empty: "border-zinc-700 bg-zinc-900 text-zinc-400",
};

export function GroundStationsAndGrap({
  stations,
  grap,
  firms,
  officialMetrics,
  isIndia,
  strings,
  language,
}: GroundStationsAndGrapProps) {
  const ex = getLocalizedExtras(language);
  const providerStatus = stations?.providerStatus ?? [];
  const providerErrors = stations?.providerErrors ?? [];
  const stationList = stations?.stations ?? [];

  return (
    <div className="space-y-4">
      {/* Ground Stations + FIRMS Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Ground Stations (Measured) */}
        <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
              <Radio className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{strings.stationsTitle}</span>
              {stationList.length > 0 && (
                <span className="rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[10px] font-mono text-zinc-300">
                  {stations?.totalAvailableCount &&
                  stations.totalAvailableCount > stationList.length
                    ? `Showing ${stationList.length} of ${stations.totalAvailableCount}`
                    : `${stationList.length} total`}
                </span>
              )}
            </div>
            {stations?.fetchedAt && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                <Clock className="h-3 w-3" />
                {stations.fetchedAt.slice(11, 19)} UTC
              </span>
            )}
          </div>

          {providerStatus.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {providerStatus.map((p) => (
                <span
                  key={p.provider}
                  title={p.error ? `${p.label}: ${p.error}` : p.label}
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-mono border ${
                    PROVIDER_STATUS_STYLES[p.status] ??
                    PROVIDER_STATUS_STYLES.empty
                  }`}
                >
                  <span>{p.label}</span>
                  <span>·</span>
                  <span>
                    {p.status === "degraded"
                      ? `Degraded${p.error ? ` (${p.error})` : ""}`
                      : p.status === "unconfigured"
                      ? "No Key"
                      : `${p.stationCount}`}
                  </span>
                </span>
              ))}
            </div>
          )}

          {providerErrors.length > 0 && (
            <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-[11px] text-rose-200/90 space-y-0.5">
              {providerErrors.map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
            </div>
          )}

          {!stations || stationList.length === 0 ? (
            <div className="rounded-lg border border-white/[0.06] bg-zinc-950/70 p-4 text-xs text-zinc-400">
              No fresh ground stations returned within 50 km for this coordinate.
              All primary charts above are marked{" "}
              <strong className="text-zinc-200">Modelled (CAMS Forecast)</strong>.
              {isIndia ? (
                <>
                  {" "}
                  Configure <code className="font-mono">OPENAQ_API_KEY</code> or{" "}
                  <code className="font-mono">DATA_GOV_IN_API_KEY</code> in{" "}
                  <code className="font-mono">.env.local</code> for CPCB CAAQMS
                  and OpenAQ stations.
                </>
              ) : (
                <>
                  {" "}
                  Configure <code className="font-mono">OPENAQ_API_KEY</code> or{" "}
                  <code className="font-mono">PURPLEAIR_API_KEY</code> in{" "}
                  <code className="font-mono">.env.local</code> to augment
                  AirGradient Map coverage.
                </>
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {stationList.map((s) => {
                const isSubIndex =
                  s.valueKind === "aqi_sub_index" ||
                  (s.pm25 === null &&
                    s.pm25SubIndex !== undefined &&
                    s.pm25SubIndex !== null);

                return (
                  <div
                    key={s.id}
                    className="rounded-lg border border-white/[0.06] bg-zinc-950/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-zinc-100">
                          {s.stationName}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-mono border ${
                            s.measurementType.includes("Reference")
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : "border-sky-500/30 bg-sky-500/10 text-sky-300"
                          }`}
                        >
                          {s.measurementType}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        {s.provider} · {s.distanceKm} km away ·{" "}
                        {s.lastUpdated.slice(0, 16).replace("T", " ")}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {isSubIndex ? (
                        <>
                          <div className="text-sm font-semibold font-mono text-amber-200">
                            {s.pm25SubIndex !== null &&
                            s.pm25SubIndex !== undefined
                              ? `${s.pm25SubIndex}`
                              : "N/A"}
                          </div>
                          <div className="text-[10px] font-mono text-zinc-400">
                            {s.unitLabel ?? "CPCB AQI Sub-Index"}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-sm font-semibold font-mono text-zinc-100">
                            {s.pm25 !== null ? `${s.pm25} µg/m³` : "Metadata only"}
                          </div>
                          {s.pm25Raw !== undefined &&
                            s.pm25Raw !== null &&
                            s.pm25Raw !== s.pm25 && (
                              <div className="text-[10px] font-mono text-zinc-500">
                                Raw: {s.pm25Raw} (RH-corr)
                              </div>
                            )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200/90">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-400" />
            <span>
              {isIndia
                ? "Live CPCB CAAQMS values report 0–500 AQI Sub-Indices (not raw µg/m³) and are unvalidated. Low-cost sensors (PurpleAir/AirGradient) use Barkjohn RH correction, which can vary with local Indian aerosol properties."
                : "Reference monitors (OpenAQ) report fresh (≤48h) µg/m³ concentrations. Low-cost sensors (PurpleAir/AirGradient) use Barkjohn RH correction and may diverge near localized traffic or wood-smoke plumes."}
            </span>
          </div>
        </div>

        {/* NASA FIRMS + Back-Trajectory */}
        <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0c0d10] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
              <Flame className="h-4 w-4 text-orange-400 shrink-0" />
              <span>Upwind Fire Hotspots (NASA FIRMS)</span>
            </div>
            {firms?.fetchedAt && (
              <span className="text-[10px] font-mono text-zinc-500">
                {firms.fetchedAt.slice(11, 19)} UTC
              </span>
            )}
          </div>

          {firms && (
            <>
              {firms.available === false ? (
                <div className="rounded-lg border border-white/[0.08] bg-zinc-950/80 p-3.5 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-zinc-200">
                    <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{firms.sourceLabel}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Upwind surface wind sector:{" "}
                    <span className="font-mono text-zinc-200">
                      {firms.backTrajectoryBearing}
                    </span>{" "}
                    · 24h parcel travel:{" "}
                    <span className="font-mono text-sky-300">
                      {firms.estimatedUpwindKm24h} km
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
                    <div className="text-[10px] font-mono text-zinc-500">
                      {ex.fires24h}
                    </div>
                    <div className="mt-1 text-lg font-semibold font-mono text-zinc-100">
                      {firms.totalFires24h}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
                    <div className="text-[10px] font-mono text-zinc-500">
                      24h Vector Upwind ({firms.backTrajectoryBearing})
                    </div>
                    <div className="mt-1 text-lg font-semibold font-mono text-orange-300">
                      {firms.upwindFiresCount}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-zinc-950/80 p-3">
                    <div className="text-[10px] font-mono text-zinc-500">
                      {ex.airParcel24h}
                    </div>
                    <div className="mt-1 text-lg font-semibold font-mono text-sky-300">
                      {firms.estimatedUpwindKm24h} km
                    </div>
                  </div>
                </div>
              )}

              <div className="text-[11px] text-zinc-400 space-y-1">
                {firms.caveats.map((c, i) => (
                  <p key={i} className="leading-relaxed">
                    • {c}
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Official GRAP Status for Delhi-NCR */}
      {isIndia && grap && (
        <div className="rounded-xl border border-amber-500/25 bg-[#0c0d10] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-zinc-50">
              <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                {strings.grapTitle}: {grap.label}
              </span>
              {grap.isProvisional && (
                <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-300">
                  Provisional Estimate
                </span>
              )}
            </div>
            <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-mono text-amber-200">
              {grap.revision} (I:{grap.actionCounts.stage1} · II:
              {grap.actionCounts.stage2} · III:{grap.actionCounts.stage3} · IV:
              {grap.actionCounts.stage4}) · Last verified:{" "}
              {grap.fetchedAt.slice(0, 16).replace("T", " ")} UTC
            </span>
          </div>
          <p className="text-xs text-zinc-400">{grap.sourceNote}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {grap.keyRestrictions.map((r, i) => (
              <div
                key={i}
                className="rounded-lg border border-white/[0.06] bg-zinc-950/80 px-3 py-2 text-xs text-zinc-200"
              >
                • {r}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Official NAAQS Exceedance & Completeness Summary */}
      {officialMetrics && (
        <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-zinc-200">
            {officialMetrics.totalDaysEvaluated}-Day Compliance &amp; Uptime Summary
          </span>
          <div className="flex flex-wrap items-center gap-4 font-mono text-zinc-300">
            <span>
              NAAQS Exceedance Days:{" "}
              <strong className="text-amber-300">
                {officialMetrics.naaqsExceedanceDays} / {officialMetrics.totalDaysEvaluated}
              </strong>
            </span>
            <span>
              Data Completeness:{" "}
              <strong className="text-emerald-300">
                {officialMetrics.dataCompletenessPct}%
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
