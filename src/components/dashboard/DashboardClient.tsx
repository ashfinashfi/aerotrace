"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  GitCompare,
  BookmarkPlus,
  Globe2,
  Loader2,
  X,
  Trash2,
  RefreshCw,
  Share2,
  LogIn,
  Menu,
  Download,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCoords } from "@/lib/utils";
import type { CityAirQualityPayload } from "@/lib/open-meteo";
import type { GroundStationsSummary } from "@/lib/stations";
import type { FireHotspotSummary, GrapStageInfo } from "@/lib/grap-firms";
import { LANGUAGES, getUiStrings, getLocalizedExtras } from "@/lib/i18n";
import { Sidebar, type SavedCityItem } from "./Sidebar";
import { CommandSearch, type SelectedCity } from "./CommandSearch";
import { DecisionBanner } from "./DecisionBanner";
import { KpiCards } from "./KpiCards";
import { TrendChart } from "./TrendChart";
import { ForecastPlanner } from "./ForecastPlanner";
import { HourlyHeatmap } from "./HourlyHeatmap";
import { PollutantBreakdown } from "./PollutantBreakdown";
import { PollutionRose } from "./PollutionRose";
import { AdvisoryCards } from "./AdvisoryCards";
import { GroundStationsAndGrap } from "./GroundStationsAndGrap";
import {
  InvestigationPanel,
  type InvestigationRecord,
} from "./InvestigationPanel";

interface DashboardClientProps {
  userEmail: string;
  isAuthenticated: boolean;
}

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function DashboardClient({
  userEmail,
  isAuthenticated,
}: DashboardClientProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "cities" | "history">(
    "overview"
  );

  const [primaryCity, setPrimaryCity] = useState<SelectedCity>({
    name: "New Delhi",
    country: "India",
    lat: 28.6139,
    lon: 77.209,
  });
  const [compareCity, setCompareCity] = useState<SelectedCity | null>(null);
  const [language, setLanguage] = useState("EN");
  const strings = getUiStrings(language);
  const ex = getLocalizedExtras(language);

  const [primaryData, setPrimaryData] = useState<CityAirQualityPayload | null>(
    null
  );
  const [compareData, setCompareData] = useState<CityAirQualityPayload | null>(
    null
  );
  const [stationsData, setStationsData] =
    useState<GroundStationsSummary | null>(null);
  const [grapData, setGrapData] = useState<GrapStageInfo | null>(null);
  const [firmsData, setFirmsData] = useState<FireHotspotSummary | null>(null);
  const [sharingReport, setSharingReport] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [loadingTelemetry, setLoadingTelemetry] = useState(true);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchMode, setSearchMode] = useState<"primary" | "compare">("primary");

  const [savedCities, setSavedCities] = useState<SavedCityItem[]>([]);
  const [investigations, setInvestigations] = useState<InvestigationRecord[]>(
    []
  );
  const [activeInvestigation, setActiveInvestigation] =
    useState<InvestigationRecord | null>(null);
  const [savingCity, setSavingCity] = useState(false);

  const requestSeqRef = useRef(0);
  const telemetryAbortRef = useRef<AbortController | null>(null);

  const loadTelemetry = useCallback(
    async (city: SelectedCity, comp: SelectedCity | null, forceRefresh = false) => {
      const seq = ++requestSeqRef.current;
      telemetryAbortRef.current?.abort();
      const controller = new AbortController();
      telemetryAbortRef.current = controller;

      setLoadingTelemetry(true);
      setTelemetryError(null);
      setShareUrl(null);

      try {
        const qs = new URLSearchParams({
          lat: String(city.lat),
          lon: String(city.lon),
          name: city.name,
          country: city.country,
        });
        if (comp) {
          qs.set("compareLat", String(comp.lat));
          qs.set("compareLon", String(comp.lon));
          qs.set("compareName", comp.name);
          qs.set("compareCountry", comp.country);
        }
        if (forceRefresh) {
          qs.set("refresh", "1");
        }

        const res = await fetch(`/api/air-quality?${qs.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (seq !== requestSeqRef.current) return;
        if (!res.ok) throw new Error(data.error || "Failed to load telemetry");
        setPrimaryData(data.primary);
        setCompareData(data.compare ?? null);
        setStationsData(data.stations ?? null);
        setGrapData(data.grap ?? null);
        setFirmsData(data.firms ?? null);
        setShareUrl(null);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        if (seq !== requestSeqRef.current) return;
        setTelemetryError(
          err instanceof Error ? err.message : "Failed to load telemetry"
        );
      } finally {
        if (seq === requestSeqRef.current) {
          setLoadingTelemetry(false);
        }
      }
    },
    []
  );

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch("/api/history");
      if (!res.ok) return;
      const data = await res.json();
      setSavedCities(data.savedCities ?? []);
      setInvestigations(data.investigations ?? []);
      if (data.investigations?.length && !activeInvestigation) {
        setActiveInvestigation(data.investigations[0]);
      }
    } catch {
      // ignore initial history load error
    }
  }, [activeInvestigation, isAuthenticated]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadTelemetry(primaryCity, compareCity);
    });
    return () => {
      cancelAnimationFrame(raf);
      telemetryAbortRef.current?.abort();
    };
  }, [primaryCity, compareCity, loadTelemetry]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const raf = requestAnimationFrame(() => {
      void loadHistory();
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleSelectCity = (city: SelectedCity, mode: "primary" | "compare") => {
    if (mode === "primary") {
      setPrimaryCity(city);
      const matching = investigations.find(
        (inv) => inv.city_name.toLowerCase() === city.name.toLowerCase()
      );
      setActiveInvestigation(matching ?? null);
    } else {
      setCompareCity(city);
    }
  };

  const handlePinCity = async () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/dashboard");
      return;
    }
    setSavingCity(true);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(primaryCity),
      });
      if (res.status === 401) {
        router.push("/login?redirect=/dashboard");
        return;
      }
      const data = await res.json();
      if (res.ok && data.city && !data.duplicate) {
        setSavedCities((prev) => [data.city, ...prev]);
      }
    } finally {
      setSavingCity(false);
    }
  };

  const handleDeleteRecord = async (
    type: "city" | "investigation",
    id: string
  ) => {
    if (!isAuthenticated) return;
    const res = await fetch(
      `/api/history?type=${type}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (type === "city") {
        setSavedCities((prev) => prev.filter((c) => c.id !== id));
      } else {
        setInvestigations((prev) => prev.filter((i) => i.id !== id));
        if (activeInvestigation?.id === id) setActiveInvestigation(null);
      }
    }
  };

  const handleShareReport = async () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/dashboard");
      return;
    }
    if (!primaryData || sharingReport) return;
    setSharingReport(true);
    setShareUrl(null);
    setTelemetryError(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityName: primaryData.city.name,
          country: primaryData.city.country,
          lat: primaryData.city.lat,
          lon: primaryData.city.lon,
          payload: {
            primary: primaryData,
            stations: stationsData,
            grap: grapData,
            firms: firmsData,
            briefMarkdown: activeInvestigation?.summary_markdown ?? null,
            citations: activeInvestigation?.citations ?? [],
          },
        }),
      });
      if (res.status === 401) {
        router.push("/login?redirect=/dashboard");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        setShareUrl(data.url);
        if (typeof window !== "undefined" && navigator.clipboard) {
          navigator.clipboard
            .writeText(`${window.location.origin}${data.url}`)
            .catch(() => {});
        }
      } else {
        setTelemetryError(
          data?.error ?? `Failed to create shareable report (HTTP ${res.status}).`
        );
      }
    } catch (err) {
      setTelemetryError(
        err instanceof Error ? err.message : "Failed to create shareable report."
      );
    } finally {
      setSharingReport(false);
    }
  };

  const handleExportJson = () => {
    if (!primaryData) return;
    const slug = primaryData.city.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const bundle = {
      exportedAt: new Date().toISOString(),
      primary: primaryData,
      compare: compareData,
      stations: stationsData,
      grap: grapData,
      firms: firmsData,
    };
    triggerDownload(
      `aerotrace-${slug || "telemetry"}.json`,
      JSON.stringify(bundle, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const handleExportCsv = () => {
    if (!primaryData) return;
    const slug = primaryData.city.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const headers = [
      "record_type",
      "city",
      "time",
      "pm25_ugm3",
      "pm10_ugm3",
      "no2_ugm3",
      "o3_ugm3",
      "so2_ugm3",
      "co_ugm3",
      "us_aqi",
      "eaqi",
      "wind_speed_kmh",
      "wind_direction_deg",
      "pbl_m",
      "temperature_c",
      "humidity_pct",
    ];
    const rows = [
      ...primaryData.hourly.map((pt) => ({ kind: "historical", pt })),
      ...(primaryData.forecast24h ?? []).map((pt) => ({ kind: "forecast_24h", pt })),
    ].map(({ kind, pt }) =>
      [
        kind,
        primaryData.city.name,
        pt.time,
        pt.pm25,
        pt.pm10,
        pt.no2,
        pt.o3,
        pt.so2,
        pt.co,
        pt.aqi,
        pt.eaqi,
        pt.windSpeed,
        pt.windDirection,
        pt.boundaryLayerHeight,
        pt.temperature,
        pt.humidity,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    triggerDownload(
      `aerotrace-${slug || "telemetry"}.csv`,
      [headers.join(","), ...rows].join("\n"),
      "text/csv;charset=utf-8"
    );
  };

  const handleOpenAssistant = () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/dashboard");
      return;
    }
    setAssistantOpen(true);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCities={savedCities}
        onSelectCity={(c) =>
          setPrimaryCity({
            name: c.name,
            country: c.country,
            lat: c.lat,
            lon: c.lon,
          })
        }
        onDeleteCity={(id) => handleDeleteRecord("city", id)}
        onSignOut={handleSignOut}
        userEmail={userEmail}
        isAuthenticated={isAuthenticated}
        strings={strings}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Command Bar */}
        <header className="h-14 border-b border-white/[0.08] bg-[#0a0b0e]/90 backdrop-blur px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs text-zinc-400 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center rounded-lg border border-white/10 bg-zinc-950 p-1.5 text-zinc-300 hover:text-white shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden lg:inline font-medium text-zinc-200 shrink-0">
              {activeTab === "overview"
                ? strings.overview
                : activeTab === "cities"
                ? strings.savedCities
                : strings.aiHistory}
            </span>
            <span className="hidden lg:inline text-zinc-700 shrink-0">/</span>
            <span className="truncate text-zinc-200 font-medium sm:font-normal sm:text-zinc-300">
              {primaryCity.name}
              {primaryCity.country ? `, ${primaryCity.country}` : ""}
            </span>
            {compareCity && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-mono text-emerald-300 shrink-0">
                vs {compareCity.name}
                <button
                  type="button"
                  onClick={() => setCompareCity(null)}
                  className="hover:text-white"
                  title="Clear comparison city"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Cmd+K Search */}
            <button
              type="button"
              onClick={() => {
                setSearchMode("primary");
                setSearchOpen(true);
              }}
              aria-label={strings.searchCity}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2 sm:px-3 py-1.5 text-xs text-zinc-400 hover:border-white/25 hover:text-zinc-200 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{strings.searchCity}</span>
              <kbd className="hidden sm:inline rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 border border-white/10">
                ⌘K
              </kbd>
            </button>

            {/* Compare Toggle */}
            <button
              type="button"
              onClick={() => {
                setSearchMode("compare");
                setSearchOpen(true);
              }}
              aria-label={strings.compare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2 sm:px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/25 hover:text-white transition-colors"
            >
              <GitCompare className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden lg:inline">
                {compareCity ? "Change Compare" : strings.compare}
              </span>
            </button>

            {/* Language Selector */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-950 px-2 py-1.5 text-xs">
              <Globe2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Investigation output language"
                className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer max-w-[82px] sm:max-w-none"
              >
                {LANGUAGES.map((l) => (
                  <option
                    key={l.code}
                    value={l.code}
                    className="bg-[#0c0d10] text-zinc-100"
                  >
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Open AI Assistant Overlay (Sign-in Required) */}
            <button
              type="button"
              onClick={handleOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 sm:px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden md:inline">{ex.aiAssistantBtn}</span>
            </button>

            {/* Share Report */}
            <button
              type="button"
              onClick={handleShareReport}
              disabled={!primaryData || sharingReport}
              aria-label={strings.shareReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2 sm:px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/25 hover:text-white transition-colors disabled:opacity-50"
            >
              <Share2 className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden lg:inline">
                {sharingReport ? "Creating..." : strings.shareReport}
              </span>
            </button>

            {/* Pin City / Sign In */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handlePinCity}
                disabled={savingCity}
                aria-label={strings.saveCity}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors disabled:opacity-50"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{strings.saveCity}</span>
              </button>
            ) : (
              <Link
                href="/login?redirect=/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{strings.signInToSave}</span>
              </Link>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 md:p-6 space-y-5 max-w-[1600px] w-full mx-auto">
          {activeTab === "overview" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-50">
                    {primaryCity.name} {strings.telemetryTitle}
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Measured Ground Stations + Modelled CAMS ·{" "}
                    {formatCoords(primaryCity.lat, primaryCity.lon)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={!primaryData}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/25 hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{strings.exportCsv}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    disabled={!primaryData}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-300 hover:border-white/25 hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-400" />
                    <span>{strings.exportJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTelemetry(primaryCity, compareCity, true)}
                    disabled={loadingTelemetry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 hover:text-white transition-colors"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        loadingTelemetry ? "animate-spin" : ""
                      }`}
                    />
                    <span>{strings.refresh}</span>
                  </button>
                </div>
              </div>

              {telemetryError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
                  {telemetryError}
                </div>
              )}

              {shareUrl && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
                  <span>Incident report created and link copied to clipboard (ready to share or print as PDF).</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined" && navigator.clipboard) {
                          navigator.clipboard
                            .writeText(`${window.location.origin}${shareUrl}`)
                            .catch(() => {});
                        }
                      }}
                      className="font-mono underline text-emerald-200 hover:text-white cursor-pointer"
                    >
                      Copy Link
                    </button>
                    <Link
                      href={shareUrl}
                      target="_blank"
                      className="font-mono underline text-emerald-100 hover:text-white"
                    >
                      Open {shareUrl} ↗
                    </Link>
                  </div>
                </div>
              )}

              {loadingTelemetry && !primaryData ? (
                <div className="h-64 rounded-xl border border-white/[0.08] bg-[#0c0d10] flex items-center justify-center gap-2 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Fetching live Open-Meteo telemetry...</span>
                </div>
              ) : (
                primaryData && (
                  <>
                    <DecisionBanner
                      primary={primaryData}
                      stations={stationsData}
                      grap={grapData}
                      language={language}
                      onOpenAssistant={handleOpenAssistant}
                    />

                    <KpiCards
                      data={primaryData}
                      stations={stationsData}
                      strings={strings}
                      language={language}
                    />

                    {/* Compare KPI Summary Strip */}
                    {compareData && (
                      <div className="rounded-xl border border-emerald-500/25 bg-[#0c0d10] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                          <GitCompare className="h-4 w-4 shrink-0" />
                          <span>
                            {strings.compareStripLabel}: {primaryData.city.name} vs{" "}
                            {compareData.city.name}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono text-zinc-300">
                          <span>
                            AQI:{" "}
                            <strong className="text-zinc-100">
                              {primaryData.city.isIndia
                                ? `${primaryData.current.naqi.aqi} NAQI`
                                : `${primaryData.current.aqi} US`}
                            </strong>{" "}
                            vs{" "}
                            <strong className="text-emerald-300">
                              {compareData.city.isIndia
                                ? `${compareData.current.naqi.aqi} NAQI`
                                : `${compareData.current.aqi} US`}
                            </strong>
                          </span>
                          <span>
                            PM2.5 24h:{" "}
                            <strong className="text-zinc-100">
                              {primaryData.current.pm25_24hAvg}
                            </strong>{" "}
                            vs{" "}
                            <strong className="text-emerald-300">
                              {compareData.current.pm25_24hAvg} µg/m³
                            </strong>
                          </span>
                          <span>
                            Wind:{" "}
                            <strong className="text-zinc-100">
                              {primaryData.current.windSpeed} km/h
                            </strong>{" "}
                            vs{" "}
                            <strong className="text-emerald-300">
                              {compareData.current.windSpeed} km/h
                            </strong>
                          </span>
                          <span>
                            Driver:{" "}
                            <strong className="text-zinc-100">
                              {primaryData.current.dominantPollutant}
                            </strong>{" "}
                            vs{" "}
                            <strong className="text-emerald-300">
                              {compareData.current.dominantPollutant}
                            </strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCompareCity(null)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-400 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                          <span>Clear</span>
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-6">
                        <ForecastPlanner data={primaryData} language={language} />
                      </div>
                      <div className="lg:col-span-6">
                        <HourlyHeatmap data={primaryData} strings={strings} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-7">
                        <TrendChart
                          primary={primaryData}
                          compare={compareData}
                          strings={strings}
                        />
                      </div>
                      <div className="lg:col-span-5">
                        <PollutantBreakdown
                          data={primaryData}
                          strings={strings}
                        />
                      </div>
                    </div>

                    <PollutionRose data={primaryData} strings={strings} language={language} />

                    <GroundStationsAndGrap
                      stations={stationsData}
                      grap={grapData}
                      firms={firmsData}
                      officialMetrics={primaryData.officialMetrics}
                      isIndia={primaryData.city.isIndia}
                      strings={strings}
                      language={language}
                    />

                    <AdvisoryCards
                      data={primaryData}
                      stations={stationsData}
                      strings={strings}
                      language={language}
                    />

                    <footer className="border-t border-white/[0.08] pt-4 text-[11px] text-zinc-500 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Attribution: {primaryData.metadata.modelAttribution}. Ground data:{" "}
                        {primaryData.city.isIndia ? "CPCB / " : ""}
                        OpenAQ / PurpleAir / AirGradient. Fires: NASA FIRMS.
                      </span>
                      <span className="font-mono">
                        Freshness:{" "}
                        {primaryData.metadata.fetchedAt
                          .slice(0, 19)
                          .replace("T", " ")}{" "}
                        UTC
                        {primaryData.metadata.cached ? " (cached)" : ""}
                      </span>
                    </footer>
                  </>
                )
              )}
            </>
          )}

          {activeTab === "cities" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-semibold text-zinc-50">
                  {strings.savedCities}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setSearchMode("primary");
                    setSearchOpen(true);
                  }}
                  className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-white"
                >
                  + {strings.searchCity}
                </button>
              </div>
              {savedCities.length === 0 ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-8 text-center text-xs text-zinc-400 space-y-3">
                  <p>
                    {isAuthenticated
                      ? strings.emptySavedCitiesAuth
                      : strings.emptySavedCitiesGuest}
                  </p>
                  {!isAuthenticated && (
                    <Link
                      href="/login?redirect=/dashboard"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>{strings.signIn}</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {savedCities.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-4 flex items-center justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPrimaryCity({
                            name: c.name,
                            country: c.country,
                            lat: c.lat,
                            lon: c.lon,
                          });
                          setActiveTab("overview");
                        }}
                        className="text-left"
                      >
                        <div className="text-sm font-medium text-zinc-100">
                          {c.name}
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          {c.country} · {c.lat.toFixed(2)}, {c.lon.toFixed(2)}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord("city", c.id)}
                        className="p-1.5 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-4">
              <h1 className="text-xl font-semibold text-zinc-50">
                {strings.aiHistory}
              </h1>
              {investigations.length === 0 ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-8 text-center text-xs text-zinc-400 space-y-3">
                  <p>
                    {isAuthenticated
                      ? strings.emptyHistoryAuth
                      : strings.emptyHistoryGuest}
                  </p>
                  {!isAuthenticated && (
                    <Link
                      href="/login?redirect=/dashboard"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>{strings.signIn}</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {investigations.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0c0d10] p-4 flex items-start justify-between gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveInvestigation(inv);
                          setActiveTab("overview");
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                          <span>{inv.city_name}</span>
                          <span>·</span>
                          <span>{inv.language}</span>
                          <span className="text-zinc-600">
                            · {new Date(inv.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-medium text-zinc-100 truncate">
                          {inv.question}
                        </div>
                        <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                          {inv.summary_markdown}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteRecord("investigation", inv.id)
                        }
                        className="p-1.5 text-zinc-500 hover:text-red-400 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Floating Overlay AI Assistant Window */}
      {assistantOpen && primaryData && isAuthenticated && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 md:p-8 backdrop-blur-sm"
          onClick={() => setAssistantOpen(false)}
        >
          <div
            className="w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <InvestigationPanel
              primary={primaryData}
              compare={compareData}
              stations={stationsData}
              grap={grapData}
              firms={firmsData}
              language={language}
              strings={strings}
              isAuthenticated={isAuthenticated}
              activeInvestigation={activeInvestigation}
              onClose={() => setAssistantOpen(false)}
              onClear={() => setActiveInvestigation(null)}
              onInvestigationCreated={(rec) => {
                setActiveInvestigation(rec);
                setInvestigations((prev) => [rec, ...prev]);
              }}
            />
          </div>
        </div>
      )}

      <CommandSearch
        open={searchOpen}
        mode={searchMode}
        activeCityName={primaryCity.name}
        onOpenChange={setSearchOpen}
        onSelectCity={handleSelectCity}
      />
    </div>
  );
}
