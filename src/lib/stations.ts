import { withTtlCache } from "./cache";
import { applyHumidityCorrection } from "./naqi";
import { createClient } from "./supabase/server";

export type MeasurementLabel =
  | "Measured (Reference CAAQMS)"
  | "Measured (Low-Cost US-Derived RH)";

export interface ProviderHealthStatus {
  provider: "cpcb" | "openaq" | "purpleair" | "airgradient";
  label: string;
  status: "ok" | "degraded" | "unconfigured" | "empty";
  stationCount: number;
  error?: string;
}

export interface GroundStationReading {
  id: string;
  stationName: string;
  provider: string;
  measurementType: MeasurementLabel;
  valueKind: "concentration" | "aqi_sub_index";
  unitLabel: "µg/m³" | "CPCB AQI Sub-Index";
  lat: number;
  lon: number;
  distanceKm: number;
  pm25: number | null;
  pm25Raw?: number | null;
  pm25SubIndex?: number | null;
  pm10: number | null;
  pm10SubIndex?: number | null;
  no2: number | null;
  so2: number | null;
  o3: number | null;
  co: number | null;
  humidity?: number | null;
  lastUpdated: string;
  caveat: string;
}

export interface GroundStationsSummary {
  stations: GroundStationReading[];
  totalAvailableCount?: number;
  nearestMeasuredPm25: number | null;
  nearestStationName: string | null;
  nearestMeasurementType: MeasurementLabel | null;
  nearestCpcbSubIndex: number | null;
  nearestCpcbStationName: string | null;
  cpcbWarningPresent: boolean;
  providerStatus: ProviderHealthStatus[];
  providerErrors: string[];
  fetchedAt: string;
}

interface ProviderFetchResult {
  stations: GroundStationReading[];
  health: ProviderHealthStatus;
}

const FRESHNESS_MS = 48 * 3600 * 1000;

function isFreshTimestamp(isoOrDate: unknown): boolean {
  if (typeof isoOrDate !== "string" || !isoOrDate.trim()) return false;
  const parsed = Date.parse(isoOrDate);
  if (!Number.isFinite(parsed)) return false;
  return Date.now() - parsed <= FRESHNESS_MS;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

async function fetchAirGradientMapStations(
  lat: number,
  lon: number,
  fallbackRh: number
): Promise<ProviderFetchResult> {
  const delta = 0.45;
  const url = `https://map-data.airgradient.com/map/api/v1/measurements/current/area?xmin=${
    lon - delta
  }&ymin=${lat - delta}&xmax=${lon + delta}&ymax=${lat + delta}&limit=25`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        stations: [],
        health: {
          provider: "airgradient",
          label: "AirGradient Map",
          status: "degraded",
          stationCount: 0,
          error: `HTTP ${res.status}`,
        },
      };
    }

    const json = await res.json();
    const rows: Record<string, unknown>[] = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
      ? json.data
      : [];

    const out: GroundStationReading[] = [];
    for (const r of rows) {
      const sLat = Number(r.latitude ?? r.lat);
      const sLon = Number(r.longitude ?? r.lon ?? r.lng);
      if (!Number.isFinite(sLat) || !Number.isFinite(sLon)) continue;

      if (r.timestamp !== undefined && r.timestamp !== null) {
        const tsParsed = Date.parse(String(r.timestamp));
        if (Number.isFinite(tsParsed) && Date.now() - tsParsed > FRESHNESS_MS) {
          continue;
        }
      }

      const rawPm25 =
        r.pm02 !== undefined && r.pm02 !== null
          ? Number(r.pm02)
          : r.pm25 !== undefined && r.pm25 !== null
          ? Number(r.pm25)
          : null;
      const rh =
        r.rhum !== undefined && r.rhum !== null ? Number(r.rhum) : fallbackRh;
      const sourceName = String(r.dataSource ?? r.source ?? "AirGradient Map");
      const isRef =
        sourceName.toLowerCase().includes("openaq") ||
        sourceName.toLowerCase().includes("cpcb");

      out.push({
        id: `ag-${String(r.locationId ?? r.id ?? `${sLat}-${sLon}`)}`,
        stationName: String(r.locationName ?? r.name ?? "Outdoor Monitor"),
        provider: `AirGradient Map (${sourceName})`,
        measurementType: isRef
          ? "Measured (Reference CAAQMS)"
          : "Measured (Low-Cost US-Derived RH)",
        valueKind: "concentration",
        unitLabel: "µg/m³",
        lat: sLat,
        lon: sLon,
        distanceKm: haversineKm(lat, lon, sLat, sLon),
        pm25:
          rawPm25 !== null && Number.isFinite(rawPm25)
            ? isRef
              ? Number(rawPm25.toFixed(1))
              : applyHumidityCorrection(rawPm25, rh)
            : null,
        pm25Raw: rawPm25 !== null && Number.isFinite(rawPm25) ? rawPm25 : null,
        pm10:
          r.pm10 !== undefined && r.pm10 !== null && Number.isFinite(Number(r.pm10))
            ? Number(r.pm10)
            : null,
        no2: null,
        so2: null,
        o3: null,
        co: null,
        humidity: Number.isFinite(rh) ? rh : null,
        lastUpdated: String(r.timestamp ?? new Date().toISOString()),
        caveat: isRef
          ? "Reference network feed via AirGradient Map; live readings are unvalidated."
          : "US-derived RH correction (Barkjohn, built for PurpleAir); local Indian CAAQMS collocation is needed for AirGradient.",
      });
    }

    return {
      stations: out,
      health: {
        provider: "airgradient",
        label: "AirGradient Map",
        status: out.length > 0 ? "ok" : "empty",
        stationCount: out.length,
      },
    };
  } catch (err) {
    return {
      stations: [],
      health: {
        provider: "airgradient",
        label: "AirGradient Map",
        status: "degraded",
        stationCount: 0,
        error: err instanceof Error ? err.message : "Request failed",
      },
    };
  }
}

async function fetchPurpleAirStations(
  lat: number,
  lon: number,
  fallbackRh: number
): Promise<ProviderFetchResult> {
  const apiKey = process.env.PURPLE_AIR_API_KEY;
  if (!apiKey) {
    return {
      stations: [],
      health: {
        provider: "purpleair",
        label: "PurpleAir",
        status: "unconfigured",
        stationCount: 0,
      },
    };
  }

  const delta = 0.45;
  const url = `https://api.purpleair.com/v1/sensors?fields=name,latitude,longitude,pm2.5_atm,humidity,last_seen&nwlng=${
    lon - delta
  }&nwlat=${lat + delta}&selng=${lon + delta}&selat=${lat - delta}&max_age=7200`;

  try {
    const res = await fetch(url, {
      headers: { "X-API-Key": apiKey },
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });
    if (!res.ok) {
      let errMsg = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        if (errJson?.error === "ApiKeyTypeMismatchError") {
          errMsg = "READ key required (your key is WRITE)";
        } else if (errJson?.description) {
          errMsg = String(errJson.description).slice(0, 60);
        }
      } catch {
        // ignore parse failure
      }
      return {
        stations: [],
        health: {
          provider: "purpleair",
          label: "PurpleAir",
          status: "degraded",
          stationCount: 0,
          error: errMsg,
        },
      };
    }

    const json = await res.json();
    const fields: string[] = Array.isArray(json?.fields) ? json.fields : [];
    const rows: unknown[][] = Array.isArray(json?.data) ? json.data : [];

    const idx = (f: string) => fields.indexOf(f);
    const out: GroundStationReading[] = [];
    for (const row of rows.slice(0, 15)) {
      const sLat = Number(row[idx("latitude")]);
      const sLon = Number(row[idx("longitude")]);
      const rawPm25 = Number(row[idx("pm2.5_atm")]);
      if (!Number.isFinite(sLat) || !Number.isFinite(sLon) || !Number.isFinite(rawPm25)) {
        continue;
      }
      const rhVal = Number(row[idx("humidity")]);
      const rh = Number.isFinite(rhVal) ? rhVal : fallbackRh;
      const lastSeenSec = Number(row[idx("last_seen")]);

      out.push({
        id: `pa-${String(row[idx("sensor_index")] ?? `${sLat}-${sLon}`)}`,
        stationName: String(row[idx("name")] ?? "PurpleAir Sensor"),
        provider: "PurpleAir",
        measurementType: "Measured (Low-Cost US-Derived RH)",
        valueKind: "concentration",
        unitLabel: "µg/m³",
        lat: sLat,
        lon: sLon,
        distanceKm: haversineKm(lat, lon, sLat, sLon),
        pm25: applyHumidityCorrection(rawPm25, rh),
        pm25Raw: Number(rawPm25.toFixed(1)),
        pm10: null,
        no2: null,
        so2: null,
        o3: null,
        co: null,
        humidity: Number.isFinite(rh) ? rh : null,
        lastUpdated: Number.isFinite(lastSeenSec)
          ? new Date(lastSeenSec * 1000).toISOString()
          : new Date().toISOString(),
        caveat:
          "PurpleAir sensor with US-derived RH correction (Barkjohn); local/seasonal aerosol properties in India can affect calibration.",
      });
    }

    return {
      stations: out,
      health: {
        provider: "purpleair",
        label: "PurpleAir",
        status: out.length > 0 ? "ok" : "empty",
        stationCount: out.length,
      },
    };
  } catch (err) {
    return {
      stations: [],
      health: {
        provider: "purpleair",
        label: "PurpleAir",
        status: "degraded",
        stationCount: 0,
        error: err instanceof Error ? err.message : "Request failed",
      },
    };
  }
}

async function fetchDataGovInCpcbStations(
  cityName: string,
  lat: number,
  lon: number
): Promise<ProviderFetchResult> {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) {
    return {
      stations: [],
      health: {
        provider: "cpcb",
        label: "CPCB CAAQMS (data.gov.in)",
        status: "unconfigured",
        stationCount: 0,
      },
    };
  }

  const cleanCity = cityName.replace(/^New\s+/i, "").trim();
  const url = `https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69?api-key=${encodeURIComponent(
    apiKey
  )}&format=json&limit=500&filters[city]=${encodeURIComponent(cleanCity)}`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        stations: [],
        health: {
          provider: "cpcb",
          label: "CPCB CAAQMS (data.gov.in)",
          status: "degraded",
          stationCount: 0,
          error: `HTTP ${res.status}`,
        },
      };
    }

    const json = await res.json();
    const records: Record<string, unknown>[] = Array.isArray(json?.records)
      ? json.records
      : [];

    const byStation = new Map<string, GroundStationReading>();
    for (const r of records) {
      const stName = String(r.station ?? "CPCB Station");
      const sLat = Number(r.latitude ?? lat);
      const sLon = Number(r.longitude ?? lon);
      const pollId = String(r.pollutant_id ?? "").toUpperCase();
      const avgVal = Number(r.avg_value ?? r.pollutant_avg);
      if (!Number.isFinite(avgVal)) continue;

      const resolvedLat = Number.isFinite(sLat) ? sLat : lat;
      const resolvedLon = Number.isFinite(sLon) ? sLon : lon;

      const existing = byStation.get(stName) ?? {
        id: `cpcb-${stName}`,
        stationName: stName,
        provider: "CPCB CAAQMS (data.gov.in)",
        measurementType: "Measured (Reference CAAQMS)" as const,
        valueKind: "aqi_sub_index" as const,
        unitLabel: "CPCB AQI Sub-Index" as const,
        lat: resolvedLat,
        lon: resolvedLon,
        distanceKm: haversineKm(lat, lon, resolvedLat, resolvedLon),
        pm25: null,
        pm25SubIndex: null,
        pm10: null,
        pm10SubIndex: null,
        no2: null,
        so2: null,
        o3: null,
        co: null,
        lastUpdated: String(r.last_update ?? new Date().toISOString()),
        caveat:
          "CPCB data.gov.in feed reports 0–500 AQI sub-indices (not µg/m³) without human QC and may contain abnormal spikes.",
      };

      if (pollId === "PM2.5") existing.pm25SubIndex = avgVal;
      else if (pollId === "PM10") existing.pm10SubIndex = avgVal;
      else if (pollId === "NO2") existing.no2 = avgVal;
      else if (pollId === "SO2") existing.so2 = avgVal;
      else if (pollId === "OZONE" || pollId === "O3") existing.o3 = avgVal;
      else if (pollId === "CO") existing.co = avgVal;

      byStation.set(stName, existing);
    }

    const out = Array.from(byStation.values());
    return {
      stations: out,
      health: {
        provider: "cpcb",
        label: "CPCB CAAQMS (data.gov.in)",
        status: out.length > 0 ? "ok" : "empty",
        stationCount: out.length,
      },
    };
  } catch (err) {
    return {
      stations: [],
      health: {
        provider: "cpcb",
        label: "CPCB CAAQMS (data.gov.in)",
        status: "degraded",
        stationCount: 0,
        error: err instanceof Error ? err.message : "Request failed",
      },
    };
  }
}

async function fetchOpenAqStations(
  lat: number,
  lon: number
): Promise<ProviderFetchResult> {
  const apiKey = process.env.OPENAQ_API_KEY;
  if (!apiKey) {
    return {
      stations: [],
      health: {
        provider: "openaq",
        label: "OpenAQ v3",
        status: "unconfigured",
        stationCount: 0,
      },
    };
  }

  const url = `https://api.openaq.org/v3/locations?coordinates=${lat},${lon}&radius=25000&limit=20`;
  try {
    const res = await fetch(url, {
      headers: { "X-API-Key": apiKey },
      signal: AbortSignal.timeout(7000),
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        stations: [],
        health: {
          provider: "openaq",
          label: "OpenAQ v3",
          status: "degraded",
          stationCount: 0,
          error: `HTTP ${res.status}`,
        },
      };
    }

    const json = await res.json();
    const locs: Record<string, unknown>[] = Array.isArray(json?.results)
      ? json.results
      : [];

    const freshCandidates = locs
      .map((loc) => {
        const coords = (loc.coordinates ?? {}) as Record<string, unknown>;
        const sLat = Number(coords.latitude);
        const sLon = Number(coords.longitude);
        const lastUtc = (loc.datetimeLast as Record<string, unknown> | undefined)?.utc;
        if (!Number.isFinite(sLat) || !Number.isFinite(sLon)) return null;
        if (!isFreshTimestamp(lastUtc)) return null;
        return {
          loc,
          sLat,
          sLon,
          lastUtc: String(lastUtc),
          distanceKm: haversineKm(lat, lon, sLat, sLon),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 8);

    const latestResponses = await Promise.allSettled(
      freshCandidates.map(async (cand) => {
        const locId = String(cand.loc.id ?? "");
        const latestRes = await fetch(
          `https://api.openaq.org/v3/locations/${encodeURIComponent(locId)}/latest`,
          {
            headers: { "X-API-Key": apiKey },
            signal: AbortSignal.timeout(7000),
            cache: "no-store",
          }
        );
        if (!latestRes.ok) return { cand, measurements: [] as Record<string, unknown>[] };
        const latestJson = await latestRes.json();
        const measurements: Record<string, unknown>[] = Array.isArray(latestJson?.results)
          ? latestJson.results
          : [];
        return { cand, measurements };
      })
    );

    const out: GroundStationReading[] = [];
    for (let i = 0; i < freshCandidates.length; i++) {
      const cand = freshCandidates[i];
      const settledLatest = latestResponses[i];
      const measurements =
        settledLatest?.status === "fulfilled" ? settledLatest.value.measurements : [];

      const sensorsArr = Array.isArray(cand.loc.sensors)
        ? (cand.loc.sensors as Record<string, unknown>[])
        : [];
      const sensorParamMap = new Map<number, { name: string; units: string }>();
      for (const s of sensorsArr) {
        const sid = Number(s.id);
        const param = (s.parameter ?? {}) as Record<string, unknown>;
        const pName = String(param.name ?? "").toLowerCase();
        const pUnits = String(param.units ?? "").toLowerCase();
        if (Number.isFinite(sid) && pName) {
          sensorParamMap.set(sid, { name: pName, units: pUnits });
        }
      }

      let pm25: number | null = null;
      let pm10: number | null = null;
      let no2: number | null = null;
      let so2: number | null = null;
      let o3: number | null = null;
      let co: number | null = null;
      let latestMeasurementUtc = cand.lastUtc;

      for (const m of measurements) {
        const mUtc = (m.datetime as Record<string, unknown> | undefined)?.utc;
        if (mUtc !== undefined && !isFreshTimestamp(mUtc)) continue;

        const sensorId = Number(m.sensorsId ?? m.sensorId);
        const val = Number(m.value);
        if (!Number.isFinite(sensorId) || !Number.isFinite(val) || val < 0) continue;

        const paramInfo = sensorParamMap.get(sensorId);
        if (!paramInfo) continue;

        if (typeof mUtc === "string" && mUtc > latestMeasurementUtc) {
          latestMeasurementUtc = mUtc;
        }

        const pName = paramInfo.name;
        const pUnits = paramInfo.units;
        const isMassUnit =
          !pUnits || pUnits.includes("µg") || pUnits.includes("ug/m") || pUnits.includes("ugm");

        if ((pName === "pm25" || pName === "pm2.5") && isMassUnit) {
          pm25 = Number(val.toFixed(1));
        } else if (pName === "pm10" && isMassUnit) {
          pm10 = Number(val.toFixed(1));
        } else if (pName === "no2") {
          no2 = Number(val.toFixed(1));
        } else if (pName === "so2") {
          so2 = Number(val.toFixed(1));
        } else if (pName === "o3") {
          o3 = Number(val.toFixed(1));
        } else if (pName === "co") {
          co = Number(val.toFixed(2));
        }
      }

      out.push({
        id: `oaq-${String(cand.loc.id)}`,
        stationName: String(cand.loc.name ?? "OpenAQ Station"),
        provider: `OpenAQ (${String(
          (cand.loc.provider as Record<string, unknown> | undefined)?.name ?? "CAAQMS"
        )})`,
        measurementType: "Measured (Reference CAAQMS)",
        valueKind: "concentration",
        unitLabel: "µg/m³",
        lat: cand.sLat,
        lon: cand.sLon,
        distanceKm: cand.distanceKm,
        pm25,
        pm10,
        no2,
        so2,
        o3,
        co,
        lastUpdated: latestMeasurementUtc,
        caveat:
          "Live reference concentration feed via OpenAQ v3 (<=48h fresh); unvalidated near-real-time readings may contain spikes.",
      });
    }

    return {
      stations: out,
      health: {
        provider: "openaq",
        label: "OpenAQ v3",
        status: out.length > 0 ? "ok" : "empty",
        stationCount: out.length,
      },
    };
  } catch (err) {
    return {
      stations: [],
      health: {
        provider: "openaq",
        label: "OpenAQ v3",
        status: "degraded",
        stationCount: 0,
        error: err instanceof Error ? err.message : "Request failed",
      },
    };
  }
}

export async function fetchGroundStations(params: {
  cityName: string;
  lat: number;
  lon: number;
  fallbackRh: number;
  isIndia: boolean;
  bypassCache?: boolean;
}): Promise<GroundStationsSummary> {
  const cacheKey = `stations:${params.isIndia ? "in" : "gl"}:${params.lat.toFixed(
    2
  )}:${params.lon.toFixed(2)}`;

  const { data } = await withTtlCache(cacheKey, 5 * 60 * 1000, async () => {
    if (!params.bypassCache) {
      try {
        const supabase = await createClient();
        const { data: cachedRow } = await supabase
          .from("station_readings_cache")
          .select("*")
          .eq("city_key", cacheKey)
          .maybeSingle();
        if (cachedRow?.fetched_at) {
          const ageMs = Date.now() - new Date(cachedRow.fetched_at).getTime();
          if (ageMs < 10 * 60 * 1000 && Array.isArray(cachedRow.stations)) {
            const st = cachedRow.stations as GroundStationReading[];
            const ps = (cachedRow.provider_status ?? []) as ProviderHealthStatus[];
            const isValidReading = (s: GroundStationReading) =>
              s.valueKind === "concentration" &&
              s.pm25 !== null &&
              s.pm25 > 0 &&
              (s.measurementType === "Measured (Reference CAAQMS)" ||
                s.pm25Raw === undefined ||
                s.pm25Raw === null ||
                s.pm25Raw > 0.5);
            const nearestWithPm =
              st.find(
                (s) =>
                  isValidReading(s) &&
                  s.measurementType === "Measured (Reference CAAQMS)"
              ) ??
              st.find(isValidReading) ??
              null;
            const nearestCpcb =
              st.find((s) => s.pm25SubIndex !== null && s.pm25SubIndex !== undefined) ??
              null;
            return {
              stations: st,
              nearestMeasuredPm25: nearestWithPm?.pm25 ?? null,
              nearestStationName: nearestWithPm?.stationName ?? null,
              nearestMeasurementType: nearestWithPm?.measurementType ?? null,
              nearestCpcbSubIndex: nearestCpcb?.pm25SubIndex ?? null,
              nearestCpcbStationName: nearestCpcb?.stationName ?? null,
              cpcbWarningPresent: st.some(
                (s) => s.measurementType === "Measured (Reference CAAQMS)"
              ),
              providerStatus: ps,
              providerErrors: [],
              fetchedAt: String(cachedRow.fetched_at),
            };
          }
        }
      } catch {
        // fallback to live fetch
      }
    }

    const tasks: Promise<ProviderFetchResult>[] = [];
    if (params.isIndia) {
      tasks.push(fetchDataGovInCpcbStations(params.cityName, params.lat, params.lon));
    }
    tasks.push(
      fetchOpenAqStations(params.lat, params.lon),
      fetchPurpleAirStations(params.lat, params.lon, params.fallbackRh),
      fetchAirGradientMapStations(params.lat, params.lon, params.fallbackRh)
    );

    const results = await Promise.all(tasks);
    const all: GroundStationReading[] = [];
    const providerStatus: ProviderHealthStatus[] = [];
    const providerErrors: string[] = [];

    for (const res of results) {
      all.push(...res.stations);
      providerStatus.push(res.health);
      if (res.health.status === "degraded" && res.health.error) {
        providerErrors.push(`${res.health.label}: ${res.health.error}`);
      }
    }

    const isValidConc = (s: GroundStationReading) =>
      s.valueKind === "concentration" &&
      s.pm25 !== null &&
      s.pm25 > 0 &&
      (s.measurementType === "Measured (Reference CAAQMS)" ||
        s.pm25Raw === undefined ||
        s.pm25Raw === null ||
        s.pm25Raw > 0.5);

    const stationRank = (s: GroundStationReading): number => {
      if (isValidConc(s) && s.measurementType === "Measured (Reference CAAQMS)") {
        return 0;
      }
      if (isValidConc(s)) return 1;
      if (
        s.valueKind === "aqi_sub_index" &&
        s.pm25SubIndex !== null &&
        s.pm25SubIndex !== undefined
      ) {
        return 2;
      }
      return 3;
    };

    all.sort((a, b) => {
      const rankDiff = stationRank(a) - stationRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.distanceKm - b.distanceKm;
    });

    const stations = all.slice(0, 20);
    const nearestWithPm =
      stations.find(
        (s) =>
          isValidConc(s) &&
          s.measurementType === "Measured (Reference CAAQMS)"
      ) ??
      stations.find(isValidConc) ??
      null;
    const nearestCpcb =
      stations.find(
        (s) =>
          s.valueKind === "aqi_sub_index" &&
          s.pm25SubIndex !== null &&
          s.pm25SubIndex !== undefined
      ) ?? null;

    const fetchedAt = new Date().toISOString();
    try {
      const supabase = await createClient();
      await supabase.from("station_readings_cache").upsert({
        city_key: cacheKey,
        stations,
        provider_status: providerStatus,
        fetched_at: fetchedAt,
      });
    } catch {
      // non-blocking cache write
    }

    return {
      stations,
      totalAvailableCount: all.length,
      nearestMeasuredPm25: nearestWithPm?.pm25 ?? null,
      nearestStationName: nearestWithPm?.stationName ?? null,
      nearestMeasurementType: nearestWithPm?.measurementType ?? null,
      nearestCpcbSubIndex: nearestCpcb?.pm25SubIndex ?? null,
      nearestCpcbStationName: nearestCpcb?.stationName ?? null,
      cpcbWarningPresent: stations.some(
        (s) => s.measurementType === "Measured (Reference CAAQMS)"
      ),
      providerStatus,
      providerErrors,
      fetchedAt,
    };
  }, params.bypassCache);

  return data;
}
