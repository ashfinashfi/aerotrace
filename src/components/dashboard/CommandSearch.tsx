"use client";

import React, { useEffect, useState } from "react";
import { Search, MapPin, Loader2, X, GitCompare } from "lucide-react";
import { formatCoords } from "@/lib/utils";

export interface SelectedCity {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

const PRESET_CITIES: SelectedCity[] = [
  { name: "New Delhi", country: "India", lat: 28.6139, lon: 77.209 },
  { name: "Meerut", country: "India", lat: 28.9845, lon: 77.7064 },
  { name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777 },
  { name: "Bengaluru", country: "India", lat: 12.9716, lon: 77.5946 },
  { name: "Kolkata", country: "India", lat: 22.5726, lon: 88.3639 },
  { name: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278 },
];

interface CommandSearchProps {
  open: boolean;
  mode: "primary" | "compare";
  activeCityName?: string;
  onOpenChange: (open: boolean) => void;
  onSelectCity: (city: SelectedCity, mode: "primary" | "compare") => void;
}

export function CommandSearch({
  open,
  mode,
  activeCityName,
  onOpenChange,
  onSelectCity,
}: CommandSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SelectedCity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      const clearId = requestAnimationFrame(() => setResults([]));
      return () => cancelAnimationFrame(clearId);
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/air-quality?q=${encodeURIComponent(trimmed)}`
        );
        const data = await res.json();
        const mapped: SelectedCity[] = (data.cities ?? []).map(
          (c: {
            name: string;
            country: string;
            admin1?: string;
            latitude: number;
            longitude: number;
          }) => ({
            name: c.name,
            country: [c.admin1, c.country].filter(Boolean).join(", "),
            lat: c.latitude,
            lon: c.longitude,
          })
        );
        setResults(mapped);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const presets =
    mode === "compare" && activeCityName
      ? PRESET_CITIES.filter(
          (c) => c.name.toLowerCase() !== activeCityName.toLowerCase()
        )
      : PRESET_CITIES;
  const list = query.trim() ? results : presets;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-24 px-4 backdrop-blur-sm"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-white/15 bg-[#0c0d10] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          {mode === "compare" ? (
            <GitCompare className="h-4 w-4 text-sky-400 shrink-0" />
          ) : (
            <Search className="h-4 w-4 text-zinc-400 shrink-0" />
          )}
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === "compare"
                ? "Search comparison city (e.g. Mumbai, Pune)..."
                : "Search any city worldwide (e.g. Meerut, Delhi, Tokyo)..."
            }
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded p-1 text-zinc-500 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            {query.trim() ? "Open-Meteo Geocoding Results" : "Quick Cities"}
          </div>
          {list.length === 0 && !loading ? (
            <div className="px-3 py-6 text-center text-xs text-zinc-500">
              No matching cities found.
            </div>
          ) : (
            list.map((city, idx) => (
              <button
                key={`${city.name}-${city.lat}-${idx}`}
                type="button"
                onClick={() => {
                  onSelectCity(city, mode);
                  onOpenChange(false);
                  setQuery("");
                }}
                className="w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs text-zinc-200 hover:bg-zinc-800/80 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="font-medium">{city.name}</span>
                  <span className="text-zinc-500">{city.country}</span>
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  {formatCoords(city.lat, city.lon, 2)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
