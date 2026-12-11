import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "@/components/report/PrintButton";
import { FormattedMarkdown } from "@/components/ui/FormattedMarkdown";
import { formatCoords } from "@/lib/utils";
import { getUsAqiCategory } from "@/lib/naqi";

interface ReportPayload {
  primary?: {
    city?: {
      isIndia?: boolean;
    };
    current?: {
      aqi?: number;
      usAqiCategory?: string;
      eaqi?: number;
      pm25?: number;
      pm25_24hAvg?: number;
      pm10_24hAvg?: number;
      windSpeed?: number;
      windCardinal?: string;
      boundaryLayerHeight?: number;
      dominantPollutant?: string;
      naqi?: {
        aqi?: number;
        category?: string;
        dominantPollutant?: string;
        isProvisional?: boolean;
        caveat?: string;
      };
    };
    healthGuidance?: {
      level?: string;
      whoPm25Ratio?: number;
      officialImpact?: string;
      outdoorActivity?: string;
      maskAdvice?: string;
      ventilationAdvice?: string;
    };
    metadata?: {
      modelAttribution?: string;
      fetchedAt?: string;
    };
  };
  stations?: {
    nearestMeasuredPm25?: number | null;
    nearestStationName?: string | null;
    nearestMeasurementType?: string | null;
    nearestCpcbSubIndex?: number | null;
    nearestCpcbStationName?: string | null;
    cpcbWarningPresent?: boolean;
    stations?: {
      stationName: string;
      provider: string;
      measurementType: string;
      valueKind?: "concentration" | "aqi_sub_index";
      unitLabel?: string;
      distanceKm: number;
      pm25: number | null;
      pm25SubIndex?: number | null;
      pm10: number | null;
      lastUpdated: string;
      caveat: string;
    }[];
  };
  grap?: {
    label?: string;
    revision?: string;
    sourceNote?: string;
    keyRestrictions?: string[];
  } | null;
  firms?: {
    available?: boolean;
    regionScope?: string;
    totalFires24h?: number;
    upwindFiresCount?: number;
    backTrajectoryBearing?: string;
    estimatedUpwindKm24h?: number;
    sourceLabel?: string;
    caveats?: string[];
  } | null;
  briefMarkdown?: string | null;
  citations?: { title: string; url: string }[];
}

async function ReportContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_reports")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data || data.is_taken_down) {
    notFound();
  }

  const p = (data.payload ?? {}) as ReportPayload;
  const cur = p.primary?.current;
  const isIndia = p.primary?.city?.isIndia ?? true;
  const usAqiCategory =
    cur?.usAqiCategory ?? getUsAqiCategory(cur?.aqi ?? 0);
  const guidanceCategory = isIndia
    ? cur?.naqi?.category ?? p.primary?.healthGuidance?.level ?? "Unknown"
    : usAqiCategory;

  const whoRatio =
    p.primary?.healthGuidance?.whoPm25Ratio ??
    (cur?.pm25_24hAvg !== undefined
      ? Number((cur.pm25_24hAvg / 15).toFixed(1))
      : null);

  const safeCitations = (p.citations ?? []).filter(
    (c) =>
      typeof c?.url === "string" &&
      /^https?:\/\//i.test(c.url.trim())
  );

  const hasCpcbRows = (p.stations?.stations ?? []).some(
    (s) => s.valueKind === "aqi_sub_index"
  );

  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 print:bg-white print:text-black py-8 px-4 md:px-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 print:border-zinc-300 pb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 print:text-emerald-700">
              AeroTrace Air Quality Incident Report
            </div>
            <h1 className="text-2xl font-bold mt-1">
              {data.city_name}
              {data.country ? `, ${data.country}` : ""}
            </h1>
            <p className="text-xs text-zinc-400 print:text-zinc-600 font-mono mt-1">
              Coordinates: {formatCoords(Number(data.lat), Number(data.lon))} ·
              Generated: {new Date(data.created_at).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Link
              href="/dashboard"
              className="rounded-lg border border-white/15 px-3.5 py-2 text-xs text-zinc-300 hover:text-white"
            >
              Back to Dashboard
            </Link>
            <PrintButton />
          </div>
        </div>

        {/* Probabilistic Attribution Disclaimer */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 print:bg-amber-50 print:border-amber-400 px-4 py-3 text-xs text-amber-200 print:text-amber-900">
          <strong>Disclaimer:</strong> Source attribution in this report is
          probabilistic and derived from meteorological wind sectors, chemical
          ratios, and modelled/unvalidated feeds. It does not constitute legal
          proof against any specific facility or entity.
        </div>

        {/* Summary Metrics: Measured vs Modelled */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isIndia ? (
            <div className="rounded-xl border border-white/10 print:border-zinc-300 p-4">
              <div className="text-[11px] font-mono text-zinc-400 print:text-zinc-600">
                Indian NAQI (24h/8h Rolling)
              </div>
              <div className="text-2xl font-bold mt-1">
                {cur?.naqi?.aqi ?? "N/A"} · {cur?.naqi?.category ?? ""}
              </div>
              <div className="text-[11px] text-zinc-400 print:text-zinc-600 mt-1">
                Dominant: {cur?.naqi?.dominantPollutant ?? cur?.dominantPollutant ?? "PM2.5"} · US AQI:{" "}
                {cur?.aqi ?? "N/A"} · EAQI: {cur?.eaqi ?? "N/A"}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 print:border-zinc-300 p-4">
              <div className="text-[11px] font-mono text-zinc-400 print:text-zinc-600">
                US EPA AQI (Regional Headline)
              </div>
              <div className="text-2xl font-bold mt-1">
                {cur?.aqi ?? "N/A"} · {usAqiCategory}
              </div>
              <div className="text-[11px] text-zinc-400 print:text-zinc-600 mt-1">
                EAQI: {cur?.eaqi ?? "N/A"}
                {whoRatio !== null ? ` · ${whoRatio}× WHO 24h PM2.5 (15 µg/m³)` : ""}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-4">
            <div className="text-[11px] font-mono text-zinc-400 print:text-zinc-600">
              Measured Ground Station
            </div>
            <div className="text-2xl font-bold mt-1">
              {p.stations?.nearestMeasuredPm25 !== null &&
              p.stations?.nearestMeasuredPm25 !== undefined
                ? `${p.stations.nearestMeasuredPm25} µg/m³`
                : isIndia &&
                  p.stations?.nearestCpcbSubIndex !== null &&
                  p.stations?.nearestCpcbSubIndex !== undefined
                ? `${p.stations.nearestCpcbSubIndex} Sub-Index`
                : "No live station"}
            </div>
            <div className="text-[11px] text-zinc-400 print:text-zinc-600 mt-1">
              {p.stations?.nearestMeasuredPm25 !== null &&
              p.stations?.nearestMeasuredPm25 !== undefined
                ? `${p.stations?.nearestStationName ?? "Nearest monitor"} (${
                    p.stations?.nearestMeasurementType ?? "N/A"
                  })`
                : isIndia && p.stations?.nearestCpcbStationName
                ? `${p.stations.nearestCpcbStationName} (CPCB AQI Sub-Index)`
                : "Nearest concentration monitor unavailable"}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-4">
            <div className="text-[11px] font-mono text-zinc-400 print:text-zinc-600">
              Modelled CAMS Estimate
            </div>
            <div className="text-2xl font-bold mt-1">
              {cur?.pm25_24hAvg ?? cur?.pm25 ?? "N/A"} µg/m³
            </div>
            <div className="text-[11px] text-zinc-400 print:text-zinc-600 mt-1">
              Wind: {cur?.windSpeed} km/h {cur?.windCardinal} · PBL: {cur?.boundaryLayerHeight} m
            </div>
          </div>
        </div>

        {/* Rule-Based Health Guidance */}
        {p.primary?.healthGuidance && (
          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-5 space-y-2">
            <h2 className="text-sm font-semibold">
              Rule-Based Health &amp; Exposure Guidance ({guidanceCategory})
            </h2>
            <p className="text-xs text-zinc-300 print:text-zinc-800">
              {p.primary.healthGuidance.officialImpact} {p.primary.healthGuidance.outdoorActivity}{" "}
              {p.primary.healthGuidance.maskAdvice} {p.primary.healthGuidance.ventilationAdvice}
            </p>
          </div>
        )}

        {/* GRAP Status (Delhi-NCR India only) */}
        {isIndia && p.grap && (
          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-5 space-y-2">
            <h2 className="text-sm font-semibold">
              Delhi-NCR Official GRAP Status: {p.grap.label} ({p.grap.revision})
            </h2>
            <p className="text-xs text-zinc-400 print:text-zinc-600">{p.grap.sourceNote}</p>
            <ul className="list-disc pl-5 text-xs space-y-1 text-zinc-300 print:text-zinc-800">
              {p.grap.keyRestrictions?.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Ground Stations Table */}
        {p.stations?.stations && p.stations.stations.length > 0 && (
          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-5 space-y-3">
            <h2 className="text-sm font-semibold">
              Ground Stations &amp; Low-Cost Sensors (Measured)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-white/10 print:border-zinc-300 text-zinc-400">
                  <tr>
                    <th className="py-2 pr-3">Station</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Distance</th>
                    <th className="py-2 pr-3">PM2.5</th>
                    <th className="py-2 pr-3">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {p.stations.stations.slice(0, 12).map((s, idx) => (
                    <tr key={idx} className="border-b border-white/5 print:border-zinc-200">
                      <td className="py-2 pr-3 font-medium">{s.stationName}</td>
                      <td className="py-2 pr-3">{s.measurementType}</td>
                      <td className="py-2 pr-3 font-mono">{s.distanceKm} km</td>
                      <td className="py-2 pr-3 font-mono">
                        {s.valueKind === "aqi_sub_index"
                          ? `${s.pm25SubIndex ?? "N/A"} (${s.unitLabel ?? "CPCB AQI Sub-Index"})`
                          : s.pm25 !== null
                          ? `${s.pm25} µg/m³`
                          : "N/A"}
                      </td>
                      <td className="py-2 pr-3 font-mono">
                        {s.lastUpdated.slice(0, 16).replace("T", " ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-zinc-500">
              {isIndia || hasCpcbRows
                ? "Note: Live CPCB CAAQMS data reports 0–500 AQI sub-indices without human quality checks and may contain sensor errors. Low-cost optical sensors use Barkjohn RH correction."
                : "Note: Live reference station feeds are near-real-time and unvalidated. Low-cost optical sensors use Barkjohn RH correction."}
            </p>
          </div>
        )}

        {/* FIRMS Fire Hotspots */}
        {p.firms && (
          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-5 space-y-2">
            <h2 className="text-sm font-semibold">
              NASA FIRMS 24h Active Fires &amp; Back-Trajectory
            </h2>
            {p.firms.available === false ? (
              <p className="text-xs text-zinc-400 print:text-zinc-600">
                {p.firms.sourceLabel ??
                  "NASA FIRMS active fire count unavailable for this region without NASA_FIRMS_MAP_KEY."}
                {p.firms.backTrajectoryBearing
                  ? ` · 24h upwind trajectory: ${p.firms.backTrajectoryBearing} (~${p.firms.estimatedUpwindKm24h ?? 0} km/24h)`
                  : ""}
              </p>
            ) : (
              <p className="text-xs text-zinc-300 print:text-zinc-800">
                Regional 24h fires detected: <strong>{p.firms.totalFires24h}</strong> · Upwind fires along{" "}
                <strong>{p.firms.backTrajectoryBearing}</strong> (~{p.firms.estimatedUpwindKm24h} km/24h):{" "}
                <strong>{p.firms.upwindFiresCount}</strong>
              </p>
            )}
            <ul className="list-disc pl-5 text-[11px] text-zinc-400 print:text-zinc-600 space-y-1">
              {(p.firms.caveats ?? [])
                .filter((c) => isIndia || !/punjab|delhi/i.test(c))
                .map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
            </ul>
          </div>
        )}

        {/* AI Brief & Citations */}
        {p.briefMarkdown && (
          <div className="rounded-xl border border-white/10 print:border-zinc-300 p-5 space-y-3">
            <h2 className="text-sm font-semibold">AI Investigation Summary</h2>
            <FormattedMarkdown markdown={p.briefMarkdown} isPrintLight />
            {safeCitations.length > 0 && (
              <div className="border-t border-white/10 print:border-zinc-300 pt-3 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 print:text-zinc-600">
                  Cited Sources
                </div>
                <ul className="list-disc pl-5 text-xs space-y-1">
                  {safeCitations.map((c, i) => (
                    <li key={i}>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:underline print:text-emerald-700 break-all"
                      >
                        {c.title || c.url}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Mandatory Attributions */}
        <footer className="border-t border-white/10 print:border-zinc-300 pt-4 text-[11px] text-zinc-500 space-y-1">
          <div>
            Model Attribution: {p.primary?.metadata?.modelAttribution ?? "CAMS ENSEMBLE via Open-Meteo"}
          </div>
          <div>
            {isIndia
              ? `NAQI Caveat: ${cur?.naqi?.caveat ?? "Official CPCB NAQI methodology."}`
              : "Guideline Reference: US EPA AQI / European EAQI / WHO 24h PM2.5 guideline (15 µg/m³)."}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07080a] flex items-center justify-center text-xs font-mono text-zinc-400">
          Loading Incident Report...
        </div>
      }
    >
      <ReportContent params={params} />
    </Suspense>
  );
}
