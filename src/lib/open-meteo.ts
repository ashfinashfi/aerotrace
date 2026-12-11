import { withTtlCache } from "./cache";
import {
  computeIndianNaqi,
  getRuleBasedHealthAdvice,
  getUsAqiCategory,
  getUsAqiHealthAdvice,
  type NaqiResult,
  type UsAqiCategory,
} from "./naqi";

export interface GeoCity {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface HourlyTelemetryPoint {
  time: string;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  o3: number | null;
  so2: number | null;
  co: number | null;
  dust: number | null;
  aod: number | null;
  uvIndex: number | null;
  aqi: number | null;
  eaqi: number | null;
  windSpeed: number | null;
  windDirection: number | null;
  windGusts: number | null;
  boundaryLayerHeight: number | null;
  surfacePressure: number | null;
  precipitation: number | null;
  temperature: number | null;
  humidity: number | null;
}

export interface PollutionRoseSector {
  direction: string;
  avgPm25: number;
  maxPm25: number;
  hours: number;
}

export interface CbpfSector {
  direction: string;
  calmProbPct: number;
  moderateProbPct: number;
  strongProbPct: number;
  calmCount: number;
  moderateCount: number;
  strongCount: number;
  sampleCount: number;
}

export interface SourceSignal {
  label: string;
  confidence: "High" | "Moderate" | "Low";
  evidence: string;
}

export interface HealthGuidance {
  level: string;
  officialImpact: string;
  whoPm25Ratio: number;
  outdoorActivity: string;
  maskAdvice: string;
  ventilationAdvice: string;
  cleanestForecastWindow: string | null;
}

export interface WeatherAdvisory {
  inversionRisk: "High" | "Moderate" | "Low";
  pblHeightMeters: number;
  stagnationNote: string;
  precipitationWashout: boolean;
}

export interface PollutantBreakdownItem {
  name: string;
  value: number;
  unit: "µg/m³" | "mg/m³";
  sharePct: number | null;
}

export interface CityAirQualityPayload {
  city: {
    name: string;
    country: string;
    lat: number;
    lon: number;
    timezone: string;
    isIndia: boolean;
  };
  current: {
    aqi: number;
    usAqiCategory: UsAqiCategory;
    eaqi: number;
    naqi: NaqiResult;
    aqiDeltaPct: number;
    pm25: number;
    pm25_24hAvg: number;
    pm25DeltaPct: number;
    pm10: number;
    pm10_24hAvg: number;
    dust: number;
    aod: number;
    uvIndex: number;
    windSpeed: number;
    windGusts: number;
    windDirection: number;
    windCardinal: string;
    boundaryLayerHeight: number;
    surfacePressure: number;
    dominantPollutant: string;
    temperature: number;
    humidity: number;
    time: string;
  };
  hourly: HourlyTelemetryPoint[];
  forecast24h: HourlyTelemetryPoint[];
  breakdown: PollutantBreakdownItem[];
  pollutionRose: PollutionRoseSector[];
  cbpfPolar: {
    thresholdPm25: number;
    minBinCount: number;
    historyDays: number;
    isModelledCircular: boolean;
    sectors: CbpfSector[];
  };
  officialMetrics: {
    naaqsExceedanceDays: number;
    totalDaysEvaluated: number;
    dataCompletenessPct: number;
  };
  sourceAttribution: SourceSignal[];
  healthGuidance: HealthGuidance;
  weatherAdvisory: WeatherAdvisory;
  metadata: {
    modelAttribution: string;
    dataLabel: string;
    fetchedAt: string;
    cached: boolean;
  };
}

const COMPASS_DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function degToCardinal(deg: number | null): string {
  if (deg === null || Number.isNaN(deg)) return "N/A";
  return COMPASS_DIRS[Math.round((deg % 360) / 45) % 8];
}

export async function searchCities(query: string): Promise<GeoCity[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=6&language=en&format=json`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = await res.json();
  return (data.results ?? []).map((r: Record<string, unknown>) => ({
    id: Number(r.id),
    name: String(r.name ?? ""),
    country: String(r.country ?? ""),
    countryCode: r.country_code ? String(r.country_code) : undefined,
    admin1: r.admin1 ? String(r.admin1) : undefined,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    timezone: r.timezone ? String(r.timezone) : undefined,
  }));
}

function lastNonNull(arr: (number | null)[]): number {
  for (let i = arr.length - 1; i >= 0; i--) {
    const v = arr[i];
    if (v !== null && v !== undefined && !Number.isNaN(v)) return v;
  }
  return 0;
}

function rollingMean(values: (number | null)[]): number | null {
  const valid = values.filter(
    (v): v is number => v !== null && v !== undefined && Number.isFinite(v)
  );
  if (valid.length === 0) return null;
  return Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2));
}

function pctDelta(current: number, baseline: number): number {
  if (!baseline || baseline === 0) return 0;
  return Number((((current - baseline) / baseline) * 100).toFixed(1));
}

const MIN_CBPF_BIN_COUNT = 10;

function computeCbpfPolar(hourly: HourlyTelemetryPoint[]): {
  thresholdPm25: number;
  minBinCount: number;
  historyDays: number;
  isModelledCircular: boolean;
  sectors: CbpfSector[];
} {
  const validPm = hourly
    .map((h) => h.pm25)
    .filter((v): v is number => v !== null && Number.isFinite(v))
    .sort((a, b) => a - b);

  const p75 =
    validPm.length > 0
      ? validPm[Math.floor(validPm.length * 0.75)]
      : 60;
  const thresholdPm25 = Number(Math.max(15, p75).toFixed(1));

  const sectors: CbpfSector[] = COMPASS_DIRS.map((direction) => {
    const pts = hourly.filter(
      (h) =>
        h.windDirection !== null &&
        h.windSpeed !== null &&
        h.pm25 !== null &&
        degToCardinal(h.windDirection) === direction
    );

    const calcProb = (subset: HourlyTelemetryPoint[]) => {
      if (subset.length < MIN_CBPF_BIN_COUNT) return 0;
      const hits = subset.filter((h) => (h.pm25 ?? 0) >= thresholdPm25).length;
      return Math.round((hits / subset.length) * 100);
    };

    const calmPts = pts.filter((h) => (h.windSpeed ?? 0) < 6);
    const modPts = pts.filter(
      (h) => (h.windSpeed ?? 0) >= 6 && (h.windSpeed ?? 0) <= 14
    );
    const strongPts = pts.filter((h) => (h.windSpeed ?? 0) > 14);

    return {
      direction,
      calmProbPct: calcProb(calmPts),
      moderateProbPct: calcProb(modPts),
      strongProbPct: calcProb(strongPts),
      calmCount: calmPts.length,
      moderateCount: modPts.length,
      strongCount: strongPts.length,
      sampleCount: pts.length,
    };
  });

  return {
    thresholdPm25,
    minBinCount: MIN_CBPF_BIN_COUNT,
    historyDays: Math.max(1, Math.round(hourly.length / 24)),
    isModelledCircular: true,
    sectors,
  };
}

function computeSourceAttribution(params: {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
  dust: number;
  pbl: number;
  windSpeed: number;
  pollutionRose: PollutionRoseSector[];
}): SourceSignal[] {
  const signals: SourceSignal[] = [];
  const fineRatio = params.pm10 > 0 ? params.pm25 / params.pm10 : 0.5;
  const topSector = [...params.pollutionRose]
    .filter((s) => s.hours > 0)
    .sort((a, b) => b.avgPm25 - a.avgPm25)[0];

  if (fineRatio >= 0.6 && params.pm25 > 15) {
    signals.push({
      label: "Combustion, Traffic & Biomass Smoke (Modelled Signal)",
      confidence: params.no2 > 25 || params.co > 400 ? "High" : "Moderate",
      evidence: `Fine-particle ratio PM2.5/PM10 is ${(fineRatio * 100).toFixed(
        0
      )}% with NO₂ at ${params.no2.toFixed(1)} µg/m³${
        topSector ? `, peaking from ${topSector.direction}` : ""
      }.`,
    });
  }

  if (params.dust > 20 || (fineRatio < 0.45 && params.pm10 > 45)) {
    signals.push({
      label: "Windblown Mineral & Road Dust",
      confidence: params.dust > 50 ? "High" : "Moderate",
      evidence: `Coarse PM10 (${params.pm10.toFixed(
        1
      )} µg/m³) & surface dust (${params.dust.toFixed(
        1
      )} µg/m³) indicate resuspended road or arid dust.`,
    });
  }

  if (params.so2 > 20) {
    signals.push({
      label: "Industrial & Coal/Diesel Sulfur Plume",
      confidence: params.so2 > 40 ? "High" : "Moderate",
      evidence: `Elevated SO₂ (${params.so2.toFixed(
        1
      )} µg/m³) points to industrial boilers, power plants, or heavy diesel corridors.`,
    });
  }

  if (params.o3 > 100) {
    signals.push({
      label: "Photochemical Urban Smog (O₃)",
      confidence: "Moderate",
      evidence: `Ground-level ozone at ${params.o3.toFixed(
        1
      )} µg/m³ exceeds WHO 8h guideline (100 µg/m³).`,
    });
  }

  if (params.pbl > 0 && params.pbl < 450 && params.windSpeed < 9) {
    signals.push({
      label: "Boundary-Layer Thermal Inversion Trapping",
      confidence: params.pbl < 280 ? "High" : "Moderate",
      evidence: `Shallow mixing height (${Math.round(
        params.pbl
      )} m) and calm winds (${params.windSpeed.toFixed(
        1
      )} km/h) trap local emissions near ground level.`,
    });
  }

  if (signals.length === 0) {
    signals.push({
      label: "Background Urban Dispersion",
      confidence: "Low",
      evidence: `No acute plume signature detected; pollutants are dispersing under ${params.windSpeed.toFixed(
        1
      )} km/h winds.`,
    });
  }

  return signals.slice(0, 4);
}

export async function fetchCityAirQuality(
  lat: number,
  lon: number,
  name = "New Delhi",
  country = "India",
  bypassCache = false
): Promise<CityAirQualityPayload> {
  const cacheKey = `om:${lat.toFixed(2)}:${lon.toFixed(2)}`;
  const { data, cached } = await withTtlCache(cacheKey, 5 * 60 * 1000, async () => {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,aerosol_optical_depth,dust,uv_index,us_aqi,european_aqi&past_days=30&forecast_days=2&timezone=auto`;
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,boundary_layer_height&past_days=30&forecast_days=2&timezone=auto`;

    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl, { cache: "no-store", signal: AbortSignal.timeout(10000) }),
      fetch(wxUrl, { cache: "no-store", signal: AbortSignal.timeout(10000) }),
    ]);

    if (!aqRes.ok) throw new Error(`Open-Meteo Air Quality failed (${aqRes.status})`);
    if (!wxRes.ok) throw new Error(`Open-Meteo Weather failed (${wxRes.status})`);

    const aq = await aqRes.json();
    const wx = await wxRes.json();

    const times: string[] = aq.hourly?.time ?? [];
    const pm25Arr: (number | null)[] = aq.hourly?.pm2_5 ?? [];
    const pm10Arr: (number | null)[] = aq.hourly?.pm10 ?? [];
    const no2Arr: (number | null)[] = aq.hourly?.nitrogen_dioxide ?? [];
    const o3Arr: (number | null)[] = aq.hourly?.ozone ?? [];
    const so2Arr: (number | null)[] = aq.hourly?.sulphur_dioxide ?? [];
    const coArr: (number | null)[] = aq.hourly?.carbon_monoxide ?? [];
    const aodArr: (number | null)[] = aq.hourly?.aerosol_optical_depth ?? [];
    const dustArr: (number | null)[] = aq.hourly?.dust ?? [];
    const uvArr: (number | null)[] = aq.hourly?.uv_index ?? [];
    const aqiArr: (number | null)[] = aq.hourly?.us_aqi ?? [];
    const eaqiArr: (number | null)[] = aq.hourly?.european_aqi ?? [];

    const windSpeedArr: (number | null)[] = wx.hourly?.wind_speed_10m ?? [];
    const windDirArr: (number | null)[] = wx.hourly?.wind_direction_10m ?? [];
    const windGustsArr: (number | null)[] = wx.hourly?.wind_gusts_10m ?? [];
    const pblArr: (number | null)[] = wx.hourly?.boundary_layer_height ?? [];
    const pressArr: (number | null)[] = wx.hourly?.surface_pressure ?? [];
    const precipArr: (number | null)[] = wx.hourly?.precipitation ?? [];
    const tempArr: (number | null)[] = wx.hourly?.temperature_2m ?? [];
    const humArr: (number | null)[] = wx.hourly?.relative_humidity_2m ?? [];

    const utcOffsetSec = Number(aq.utc_offset_seconds ?? 0);
    const cityNowLocalIso = new Date(Date.now() + utcOffsetSec * 1000)
      .toISOString()
      .slice(0, 13);
    let splitIdx = times.findIndex((t) => t.slice(0, 13) > cityNowLocalIso);
    if (splitIdx === -1) splitIdx = times.length;
    splitIdx = Math.max(24, Math.min(splitIdx, times.length));

    const mapPoint = (i: number): HourlyTelemetryPoint => ({
      time: times[i],
      pm25: pm25Arr[i] ?? null,
      pm10: pm10Arr[i] ?? null,
      no2: no2Arr[i] ?? null,
      o3: o3Arr[i] ?? null,
      so2: so2Arr[i] ?? null,
      co: coArr[i] ?? null,
      dust: dustArr[i] ?? null,
      aod: aodArr[i] ?? null,
      uvIndex: uvArr[i] ?? null,
      aqi: aqiArr[i] ?? null,
      eaqi: eaqiArr[i] ?? null,
      windSpeed: windSpeedArr[i] ?? null,
      windDirection: windDirArr[i] ?? null,
      windGusts: windGustsArr[i] ?? null,
      boundaryLayerHeight: pblArr[i] ?? null,
      surfacePressure: pressArr[i] ?? null,
      precipitation: precipArr[i] ?? null,
      temperature: tempArr[i] ?? null,
      humidity: humArr[i] ?? null,
    });

    const allHourly: HourlyTelemetryPoint[] = [];
    for (let i = 0; i < splitIdx; i++) {
      allHourly.push(mapPoint(i));
    }
    const hourly = allHourly.slice(-168);

    // Compute 30-day NAAQS exceedance days & data completeness for officials
    const dayMap = new Map<string, { pm25: number[]; pm10: number[] }>();
    let validPmHours = 0;
    for (const pt of allHourly) {
      const d = pt.time.slice(0, 10);
      const entry = dayMap.get(d) ?? { pm25: [], pm10: [] };
      if (pt.pm25 !== null) {
        entry.pm25.push(pt.pm25);
        validPmHours++;
      }
      if (pt.pm10 !== null) entry.pm10.push(pt.pm10);
      dayMap.set(d, entry);
    }
    let naaqsExceedanceDays = 0;
    for (const vals of dayMap.values()) {
      const avg25 =
        vals.pm25.length > 0
          ? vals.pm25.reduce((a, b) => a + b, 0) / vals.pm25.length
          : 0;
      const avg10 =
        vals.pm10.length > 0
          ? vals.pm10.reduce((a, b) => a + b, 0) / vals.pm10.length
          : 0;
      if (avg25 > 60 || avg10 > 100) naaqsExceedanceDays++;
    }
    const officialMetrics = {
      naaqsExceedanceDays,
      totalDaysEvaluated: dayMap.size,
      dataCompletenessPct:
        allHourly.length > 0
          ? Math.round((validPmHours / allHourly.length) * 100)
          : 0,
    };

    const forecast24h: HourlyTelemetryPoint[] = [];
    for (let i = splitIdx; i < Math.min(splitIdx + 24, times.length); i++) {
      forecast24h.push(mapPoint(i));
    }

    const latest = hourly[hourly.length - 1] ?? mapPoint(0);
    const prev24 = hourly[Math.max(0, hourly.length - 25)] ?? latest;
    const last24 = hourly.slice(-24);
    const last8 = hourly.slice(-8);

    const pm25_24h = rollingMean(last24.map((h) => h.pm25)) ?? 0;
    const pm10_24h = rollingMean(last24.map((h) => h.pm10)) ?? 0;
    const no2_24h = rollingMean(last24.map((h) => h.no2));
    const so2_24h = rollingMean(last24.map((h) => h.so2));
    const o3_8h = rollingMean(last8.map((h) => h.o3));
    const co_8h_ug = rollingMean(last8.map((h) => h.co));
    const co_8h_mg = co_8h_ug !== null ? co_8h_ug / 1000 : null;

    const naqi = computeIndianNaqi({
      pm25_24h,
      pm10_24h,
      no2_24h,
      o3_8h,
      co_8h_mg,
      so2_24h,
      hoursAvailable24h: last24.filter((h) => h.pm25 !== null).length,
      sourceType: "modelled",
    });

    const curAqi = latest.aqi ?? lastNonNull(hourly.map((h) => h.aqi));
    const curEaqi = latest.eaqi ?? lastNonNull(hourly.map((h) => h.eaqi));
    const curPm25 = latest.pm25 ?? lastNonNull(hourly.map((h) => h.pm25));
    const curPm10 = latest.pm10 ?? lastNonNull(hourly.map((h) => h.pm10));
    const curNo2 = latest.no2 ?? lastNonNull(hourly.map((h) => h.no2));
    const curO3 = latest.o3 ?? lastNonNull(hourly.map((h) => h.o3));
    const curSo2 = latest.so2 ?? lastNonNull(hourly.map((h) => h.so2));
    const curCo = latest.co ?? lastNonNull(hourly.map((h) => h.co));
    const curDust = latest.dust ?? lastNonNull(hourly.map((h) => h.dust));
    const curAod = latest.aod ?? lastNonNull(hourly.map((h) => h.aod));
    const curUv = latest.uvIndex ?? 0;
    const curWind = latest.windSpeed ?? 0;
    const curGusts = latest.windGusts ?? curWind;
    const curDir = latest.windDirection ?? 0;
    const curPbl =
      latest.boundaryLayerHeight ??
      lastNonNull(hourly.map((h) => h.boundaryLayerHeight));
    const curPress = latest.surfacePressure ?? 1013;

    const ugBreakdown: { name: string; value: number; unit: "µg/m³" }[] = [
      { name: "PM2.5", value: Number(curPm25.toFixed(1)), unit: "µg/m³" },
      { name: "PM10", value: Number(curPm10.toFixed(1)), unit: "µg/m³" },
      { name: "NO₂", value: Number(curNo2.toFixed(1)), unit: "µg/m³" },
      { name: "O₃", value: Number(curO3.toFixed(1)), unit: "µg/m³" },
      { name: "SO₂", value: Number(curSo2.toFixed(1)), unit: "µg/m³" },
    ];
    const totalMass =
      ugBreakdown.reduce((acc, item) => acc + Math.max(0, item.value), 0) || 1;
    const breakdown: PollutantBreakdownItem[] = [
      ...ugBreakdown.map((item) => ({
        ...item,
        sharePct: Number(((Math.max(0, item.value) / totalMass) * 100).toFixed(1)),
      })),
      {
        name: "CO",
        value: Number((curCo / 1000).toFixed(2)),
        unit: "mg/m³",
        sharePct: null,
      },
    ];

    const sectorBuckets = new Map<string, number[]>();
    COMPASS_DIRS.forEach((d) => sectorBuckets.set(d, []));
    for (const pt of hourly) {
      if (pt.windDirection !== null && pt.pm25 !== null) {
        const dir = degToCardinal(pt.windDirection);
        sectorBuckets.get(dir)?.push(pt.pm25);
      }
    }
    const pollutionRose: PollutionRoseSector[] = COMPASS_DIRS.map((direction) => {
      const vals = sectorBuckets.get(direction) ?? [];
      const avg =
        vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      const max = vals.length > 0 ? Math.max(...vals) : 0;
      return {
        direction,
        avgPm25: Number(avg.toFixed(1)),
        maxPm25: Number(max.toFixed(1)),
        hours: vals.length,
      };
    });

    const cbpfPolar = computeCbpfPolar(allHourly);
    const sourceAttribution = computeSourceAttribution({
      pm25: curPm25,
      pm10: curPm10,
      no2: curNo2,
      so2: curSo2,
      o3: curO3,
      co: curCo,
      dust: curDust,
      pbl: curPbl,
      windSpeed: curWind,
      pollutionRose,
    });

    const isIndia =
      country.toLowerCase().includes("india") ||
      (lat >= 6.5 && lat <= 35.8 && lon >= 68.0 && lon <= 97.5);

    const usAqiRounded = Math.round(curAqi);
    const usAqiCategory = getUsAqiCategory(usAqiRounded);
    const ruleHealth = isIndia
      ? getRuleBasedHealthAdvice(naqi.category)
      : getUsAqiHealthAdvice(usAqiCategory);

    const validFc = forecast24h.filter((h) => h.aqi !== null);
    let cleanestForecastWindow: string | null = null;
    if (validFc.length > 0) {
      validFc.sort((a, b) => (a.aqi ?? 999) - (b.aqi ?? 999));
      const best = validFc[0];
      cleanestForecastWindow = `${best.time.slice(11, 16) || "00:00"} local (~US AQI ${Math.round(
        best.aqi ?? 0
      )})`;
    }

    const healthGuidance: HealthGuidance = {
      level: isIndia ? naqi.category : usAqiCategory,
      officialImpact: ruleHealth.officialImpact,
      whoPm25Ratio: Number((pm25_24h / 15).toFixed(1)),
      outdoorActivity: ruleHealth.outdoorActivity,
      maskAdvice: ruleHealth.maskAdvice,
      ventilationAdvice: ruleHealth.ventilationAdvice,
      cleanestForecastWindow,
    };

    const inversionRisk: WeatherAdvisory["inversionRisk"] =
      curPbl > 0 && curPbl < 400 && curWind < 9
        ? "High"
        : curPbl > 0 && curPbl < 750
        ? "Moderate"
        : "Low";

    const precipitationWashout = hourly
      .slice(-6)
      .some((h) => (h.precipitation ?? 0) > 0.3);

    const weatherAdvisory: WeatherAdvisory = {
      inversionRisk,
      pblHeightMeters: Math.round(curPbl),
      stagnationNote:
        inversionRisk === "High"
          ? `Low boundary layer (${Math.round(
              curPbl
            )} m) with weak winds (${curWind.toFixed(
              1
            )} km/h) creates strong vertical trapping.`
          : inversionRisk === "Moderate"
          ? `Moderate mixing depth (${Math.round(
              curPbl
            )} m); watch evening cooling for ground-level buildup.`
          : `Healthy atmospheric mixing (${Math.round(
              curPbl
            )} m PBL) aids pollutant dispersion.`,
      precipitationWashout,
    };

    return {
      city: {
        name,
        country,
        lat,
        lon,
        timezone: String(aq.timezone ?? "UTC"),
        isIndia,
      },
      current: {
        aqi: usAqiRounded,
        usAqiCategory,
        eaqi: Math.round(curEaqi),
        naqi,
        aqiDeltaPct: pctDelta(curAqi, prev24.aqi ?? curAqi),
        pm25: Number(curPm25.toFixed(1)),
        pm25_24hAvg: Number(pm25_24h.toFixed(1)),
        pm25DeltaPct: pctDelta(curPm25, prev24.pm25 ?? curPm25),
        pm10: Number(curPm10.toFixed(1)),
        pm10_24hAvg: Number(pm10_24h.toFixed(1)),
        dust: Number(curDust.toFixed(1)),
        aod: Number(curAod.toFixed(2)),
        uvIndex: Number(curUv.toFixed(1)),
        windSpeed: Number(curWind.toFixed(1)),
        windGusts: Number(curGusts.toFixed(1)),
        windDirection: Math.round(curDir),
        windCardinal: degToCardinal(curDir),
        boundaryLayerHeight: Math.round(curPbl),
        surfacePressure: Math.round(curPress),
        dominantPollutant: naqi.dominantPollutant,
        temperature: Number((latest.temperature ?? 0).toFixed(1)),
        humidity: Math.round(latest.humidity ?? 0),
        time: latest.time,
      },
      hourly,
      forecast24h,
      breakdown,
      pollutionRose,
      cbpfPolar,
      officialMetrics,
      sourceAttribution,
      healthGuidance,
      weatherAdvisory,
      metadata: {
        modelAttribution:
          "Modelled CAMS ENSEMBLE (11 km Europe / ~45 km Global) via Open-Meteo",
        dataLabel: "Modelled (CAMS Forecast)",
        fetchedAt: new Date().toISOString(),
        cached: false,
      },
    };
  }, bypassCache);

  return {
    ...data,
    metadata: {
      ...data.metadata,
      cached,
    },
  };
}
