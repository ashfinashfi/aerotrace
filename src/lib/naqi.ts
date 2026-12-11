export type NaqiCategory =
  | "Good"
  | "Satisfactory"
  | "Moderately Polluted"
  | "Poor"
  | "Very Poor"
  | "Severe";

interface Breakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

const PM25_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
  { cLow: 30.0001, cHigh: 60, iLow: 51, iHigh: 100 },
  { cLow: 60.0001, cHigh: 90, iLow: 101, iHigh: 200 },
  { cLow: 90.0001, cHigh: 120, iLow: 201, iHigh: 300 },
  { cLow: 120.0001, cHigh: 250, iLow: 301, iHigh: 400 },
  { cLow: 250.0001, cHigh: 1000, iLow: 401, iHigh: 500 },
];

const PM10_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
  { cLow: 50.0001, cHigh: 100, iLow: 51, iHigh: 100 },
  { cLow: 100.0001, cHigh: 250, iLow: 101, iHigh: 200 },
  { cLow: 250.0001, cHigh: 350, iLow: 201, iHigh: 300 },
  { cLow: 350.0001, cHigh: 430, iLow: 301, iHigh: 400 },
  { cLow: 430.0001, cHigh: 1500, iLow: 401, iHigh: 500 },
];

const NO2_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
  { cLow: 40.0001, cHigh: 80, iLow: 51, iHigh: 100 },
  { cLow: 80.0001, cHigh: 180, iLow: 101, iHigh: 200 },
  { cLow: 180.0001, cHigh: 280, iLow: 201, iHigh: 300 },
  { cLow: 280.0001, cHigh: 400, iLow: 301, iHigh: 400 },
  { cLow: 400.0001, cHigh: 1200, iLow: 401, iHigh: 500 },
];

const O3_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
  { cLow: 50.0001, cHigh: 100, iLow: 51, iHigh: 100 },
  { cLow: 100.0001, cHigh: 168, iLow: 101, iHigh: 200 },
  { cLow: 168.0001, cHigh: 208, iLow: 201, iHigh: 300 },
  { cLow: 208.0001, cHigh: 748, iLow: 301, iHigh: 400 },
  { cLow: 748.0001, cHigh: 1500, iLow: 401, iHigh: 500 },
];

// CO in mg/m3 (8-hr average)
const CO_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 1.0, iLow: 0, iHigh: 50 },
  { cLow: 1.0001, cHigh: 2.0, iLow: 51, iHigh: 100 },
  { cLow: 2.0001, cHigh: 10.0, iLow: 101, iHigh: 200 },
  { cLow: 10.0001, cHigh: 17.0, iLow: 201, iHigh: 300 },
  { cLow: 17.0001, cHigh: 34.0, iLow: 301, iHigh: 400 },
  { cLow: 34.0001, cHigh: 100.0, iLow: 401, iHigh: 500 },
];

const SO2_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
  { cLow: 40.0001, cHigh: 80, iLow: 51, iHigh: 100 },
  { cLow: 80.0001, cHigh: 380, iLow: 101, iHigh: 200 },
  { cLow: 380.0001, cHigh: 800, iLow: 201, iHigh: 300 },
  { cLow: 800.0001, cHigh: 1600, iLow: 301, iHigh: 400 },
  { cLow: 1600.0001, cHigh: 3000, iLow: 401, iHigh: 500 },
];

const NH3_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 200, iLow: 0, iHigh: 50 },
  { cLow: 200.0001, cHigh: 400, iLow: 51, iHigh: 100 },
  { cLow: 400.0001, cHigh: 800, iLow: 101, iHigh: 200 },
  { cLow: 800.0001, cHigh: 1200, iLow: 201, iHigh: 300 },
  { cLow: 1200.0001, cHigh: 1800, iLow: 301, iHigh: 400 },
  { cLow: 1800.0001, cHigh: 3000, iLow: 401, iHigh: 500 },
];

const PB_BP: Breakpoint[] = [
  { cLow: 0, cHigh: 0.5, iLow: 0, iHigh: 50 },
  { cLow: 0.5001, cHigh: 1.0, iLow: 51, iHigh: 100 },
  { cLow: 1.0001, cHigh: 2.0, iLow: 101, iHigh: 200 },
  { cLow: 2.0001, cHigh: 3.0, iLow: 201, iHigh: 300 },
  { cLow: 3.0001, cHigh: 3.5, iLow: 301, iHigh: 400 },
  { cLow: 3.5001, cHigh: 10.0, iLow: 401, iHigh: 500 },
];

export function computeSubIndex(value: number | null | undefined, bps: Breakpoint[]): number | null {
  if (value === null || value === undefined || !Number.isFinite(value) || value < 0) {
    return null;
  }
  const bp = bps.find((b) => value >= b.cLow && value <= b.cHigh) ?? bps[bps.length - 1];
  const clamped = Math.min(value, bp.cHigh);
  const idx =
    ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (clamped - bp.cLow) + bp.iLow;
  return Math.round(idx);
}

export function getNaqiCategory(aqi: number): NaqiCategory {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderately Polluted";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
}

export interface NaqiInputAverages {
  pm25_24h?: number | null;
  pm10_24h?: number | null;
  no2_24h?: number | null;
  o3_8h?: number | null;
  co_8h_mg?: number | null;
  so2_24h?: number | null;
  nh3_24h?: number | null;
  pb_24h?: number | null;
  hoursAvailable24h?: number;
  sourceType?: "cpcb" | "modelled";
}

export interface NaqiResult {
  aqi: number;
  category: NaqiCategory;
  dominantPollutant: string;
  subIndices: Record<string, number>;
  validPollutantCount: number;
  isProvisional: boolean;
  label: string;
  caveat: string;
}

export function coUgToMg(coUgPerM3: number | null | undefined): number | null {
  if (
    coUgPerM3 === null ||
    coUgPerM3 === undefined ||
    !Number.isFinite(coUgPerM3) ||
    coUgPerM3 < 0
  ) {
    return null;
  }
  return Number((coUgPerM3 / 1000).toFixed(3));
}

export function computeIndianNaqi(input: NaqiInputAverages): NaqiResult {
  const candidates: [string, number | null][] = [
    ["PM2.5", computeSubIndex(input.pm25_24h, PM25_BP)],
    ["PM10", computeSubIndex(input.pm10_24h, PM10_BP)],
    ["NO₂", computeSubIndex(input.no2_24h, NO2_BP)],
    ["O₃", computeSubIndex(input.o3_8h, O3_BP)],
    ["CO", computeSubIndex(input.co_8h_mg, CO_BP)],
    ["SO₂", computeSubIndex(input.so2_24h, SO2_BP)],
    ["NH₃", computeSubIndex(input.nh3_24h, NH3_BP)],
    ["Pb", computeSubIndex(input.pb_24h, PB_BP)],
  ];

  const subIndices: Record<string, number> = {};
  let maxVal = 0;
  let dominantPollutant = "PM2.5";

  for (const [name, val] of candidates) {
    if (val !== null) {
      subIndices[name] = val;
      if (val >= maxVal) {
        maxVal = val;
        dominantPollutant = name;
      }
    }
  }

  const validPollutantCount = Object.keys(subIndices).length;
  const hasParticulate = subIndices["PM2.5"] !== undefined || subIndices["PM10"] !== undefined;
  const hours = input.hoursAvailable24h ?? 24;
  const isProvisional = hours < 16 || validPollutantCount < 3 || !hasParticulate;
  const isCpcb = input.sourceType === "cpcb";

  const label = !isCpcb
    ? "NAQI-method estimate (Modelled)"
    : isProvisional
    ? "Provisional CPCB NAQI"
    : "Official CPCB NAQI";

  const caveat = !isCpcb
    ? `NAQI-method estimate on CAMS modelled data (${validPollutantCount} pollutants; Open-Meteo lacks NH₃ & Pb).`
    : isProvisional
    ? `Provisional NAQI (${hours}/24h valid hours, ${validPollutantCount} pollutants). CPCB requires ≥16h & ≥3 pollutants incl. PM2.5/PM10.`
    : `Official CPCB NAQI methodology (24h PM/NO₂/SO₂/NH₃/Pb, 8h CO/O₃; ${validPollutantCount} pollutants).`;

  return {
    aqi: maxVal,
    category: getNaqiCategory(maxVal),
    dominantPollutant,
    subIndices,
    validPollutantCount,
    isProvisional,
    label,
    caveat,
  };
}

/**
 * Rule-based deterministic health & exposure guidance strictly from official CPCB NAQI category.
 * Never generated or altered by an LLM.
 */
export function getRuleBasedHealthAdvice(category: NaqiCategory): {
  outdoorActivity: string;
  maskAdvice: string;
  ventilationAdvice: string;
  officialImpact: string;
} {
  switch (category) {
    case "Good":
      return {
        officialImpact: "Minimal health impact.",
        outdoorActivity: "Safe for all outdoor activities and exercise.",
        maskAdvice: "No mask needed.",
        ventilationAdvice: "Open windows for fresh cross-ventilation.",
      };
    case "Satisfactory":
      return {
        officialImpact: "Minor breathing discomfort to sensitive people.",
        outdoorActivity:
          "Acceptable for most; asthma/COPD patients should carry rescue inhalers.",
        maskAdvice: "Optional for highly sensitive commuters.",
        ventilationAdvice:
          "Ventilate normally; note CPCB Satisfactory PM2.5 (60 µg/m³) is 4× WHO 24h limit (15 µg/m³).",
      };
    case "Moderately Polluted":
      return {
        officialImpact:
          "Breathing discomfort to people with lung/heart disease, children, and older adults.",
        outdoorActivity:
          "Children, seniors, and cardiopulmonary patients should shorten prolonged outdoor exertion.",
        maskAdvice: "N95/FFP2 recommended along high-traffic corridors.",
        ventilationAdvice: "Ventilate briefly midday when mixing height peaks.",
      };
    case "Poor":
      return {
        officialImpact:
          "Breathing discomfort to most people on prolonged exposure.",
        outdoorActivity:
          "Move vigorous workouts indoors; sensitive groups should avoid outdoor exertion.",
        maskAdvice: "Wear a well-fitted N95/FFP2 respirator outdoors.",
        ventilationAdvice:
          "Keep windows closed during morning/evening inversions; run HEPA filtration.",
      };
    case "Very Poor":
      return {
        officialImpact:
          "Respiratory illness on prolonged exposure; pronounced effect on heart/lung patients.",
        outdoorActivity:
          "Avoid outdoor exercise; keep children and elderly indoors.",
        maskAdvice: "Mandatory N95/FFP2 respirator for any essential outdoor travel.",
        ventilationAdvice:
          "Seal exterior drafts and run indoor HEPA purifiers continuously.",
      };
    case "Severe":
      return {
        officialImpact:
          "Affects healthy people and seriously impacts those with existing diseases.",
        outdoorActivity:
          "Stay indoors; avoid all outdoor physical activity.",
        maskAdvice: "Fitted N95/FFP2 required if stepping outside.",
        ventilationAdvice:
          "Keep all windows/doors sealed; run clean-air filtration on high.",
      };
  }
}

/**
 * Barkjohn et al. / US EPA-style RH correction for low-cost optical PM2.5 sensors
 * (PurpleAir / AirGradient Plantower PMS5003). Clamped >= 0.
 * Caveat: Local/seasonal aerosol properties in India can shift calibration slope.
 */
export function applyHumidityCorrection(
  rawPm25: number,
  relativeHumidityPct: number | null | undefined
): number {
  if (!Number.isFinite(rawPm25) || rawPm25 <= 0) return 0;
  const rh =
    relativeHumidityPct !== null &&
    relativeHumidityPct !== undefined &&
    Number.isFinite(relativeHumidityPct)
      ? Math.max(0, Math.min(100, relativeHumidityPct))
      : 50;
  const corrected = 0.52 * rawPm25 - 0.086 * rh + 5.75;
  return Number(Math.max(0, corrected).toFixed(1));
}

export type UsAqiCategory =
  | "Good"
  | "Moderate"
  | "Unhealthy for Sensitive Groups"
  | "Unhealthy"
  | "Very Unhealthy"
  | "Hazardous";

export function getUsAqiCategory(usAqi: number): UsAqiCategory {
  if (!Number.isFinite(usAqi) || usAqi <= 50) return "Good";
  if (usAqi <= 100) return "Moderate";
  if (usAqi <= 150) return "Unhealthy for Sensitive Groups";
  if (usAqi <= 200) return "Unhealthy";
  if (usAqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

export function getUsAqiHealthAdvice(category: UsAqiCategory): {
  officialImpact: string;
  outdoorActivity: string;
  maskAdvice: string;
  ventilationAdvice: string;
} {
  switch (category) {
    case "Good":
      return {
        officialImpact:
          "Air quality is satisfactory under US EPA AQI standards and poses little or no risk.",
        outdoorActivity: "Safe for all outdoor activities and vigorous exercise.",
        maskAdvice: "No mask needed.",
        ventilationAdvice:
          "Open windows for fresh cross-ventilation while outdoor PM2.5 remains low.",
      };
    case "Moderate":
      return {
        officialImpact:
          "Acceptable air quality; a small number of unusually sensitive individuals may experience minor symptoms.",
        outdoorActivity:
          "Unusually sensitive people should monitor symptoms during prolonged outdoor exertion.",
        maskAdvice:
          "Optional for highly sensitive individuals near high-traffic roads.",
        ventilationAdvice:
          "Ventilate normally; note WHO 24h PM2.5 guideline is 15 µg/m³ even when US AQI is Moderate.",
      };
    case "Unhealthy for Sensitive Groups":
      return {
        officialImpact:
          "Members of sensitive groups (children, older adults, asthma/COPD or heart disease) may experience health effects.",
        outdoorActivity:
          "Sensitive groups should reduce prolonged or heavy outdoor exertion and take frequent breaks.",
        maskAdvice:
          "Consider a well-fitted N95/FFP2 respirator for sensitive commuters outdoors.",
        ventilationAdvice:
          "Limit window opening during rush-hour peaks; ventilate during cleaner forecast windows.",
      };
    case "Unhealthy":
      return {
        officialImpact:
          "Everyone may begin to experience health effects; sensitive groups may experience more serious symptoms.",
        outdoorActivity:
          "Sensitive groups should avoid prolonged outdoor exertion; general public should move intense workouts indoors.",
        maskAdvice: "Wear a well-fitted N95/FFP2 respirator outdoors.",
        ventilationAdvice:
          "Keep exterior windows closed during inversion/peak hours and run indoor HEPA filtration.",
      };
    case "Very Unhealthy":
      return {
        officialImpact:
          "Health alert: risk of respiratory and cardiovascular effects increases for everyone.",
        outdoorActivity:
          "Avoid all strenuous outdoor activity; keep children, seniors, and cardiopulmonary patients indoors.",
        maskAdvice:
          "N95/FFP2 respirator strongly recommended for any essential outdoor travel.",
        ventilationAdvice:
          "Seal exterior drafts and run indoor HEPA air purifiers continuously.",
      };
    case "Hazardous":
      return {
        officialImpact:
          "Health warning of emergency conditions: the entire population is more likely to be affected.",
        outdoorActivity:
          "Remain indoors and avoid all outdoor physical exertion.",
        maskAdvice:
          "Fitted N95/FFP2 respirator required if stepping outdoors is unavoidable.",
        ventilationAdvice:
          "Keep all windows and doors sealed; run indoor clean-air filtration on high.",
      };
  }
}
