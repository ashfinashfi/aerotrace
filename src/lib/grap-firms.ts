import { withTtlCache } from "./cache";
import type { HourlyTelemetryPoint } from "./open-meteo";

export interface GrapStageInfo {
  stage: 0 | 1 | 2 | 3 | 4;
  label: string;
  revision: string;
  sourceNote: string;
  isProvisional: boolean;
  keyRestrictions: string[];
  actionCounts: { stage1: number; stage2: number; stage3: number; stage4: number };
  fetchedAt: string;
}

export interface FireHotspotSummary {
  available: boolean;
  regionScope: string;
  totalFires24h: number;
  upwindFiresCount: number;
  backTrajectoryBearing: string;
  estimatedUpwindKm24h: number;
  sourceLabel: string;
  caveats: string[];
  fetchedAt: string;
}

const GRAP_SEPT_2026_ACTIONS = {
  stage1: 25,
  stage2: 8,
  stage3: 10,
  stage4: 5,
};

const GRAP_STAGE_RESTRICTIONS: Record<number, string[]> = {
  0: [
    "No emergency GRAP restrictions active; routine dust-control and emission norms apply.",
  ],
  1: [
    "Stage I (25 actions): Strict dust mitigation at construction sites > 500 sq m.",
    "Mechanized road sweeping & water sprinkling on heavy-traffic corridors.",
    "Ban on open burning of biomass, municipal solid waste, and leaves.",
    "Zero tolerance for visibly polluting vehicles & strict PUC enforcement.",
  ],
  2: [
    "Stage II (+8 actions): Ban on coal/firewood tandoors & commercial diesel generator sets (except essential/emergency).",
    "Enhanced metro/bus frequency and hiked parking fees to discourage private cars.",
    "Daily water sprinkling with dust suppressants on identified hotspots.",
  ],
  3: [
    "Stage III (+10 actions): Ban on non-essential construction & demolition work across NCR.",
    "Restrictions on BS-III petrol & BS-IV diesel 4-wheelers in Delhi-NCR.",
    "Closure of stone crushers, brick kilns, and hot-mix plants not on clean fuel.",
  ],
  4: [
    "Stage IV (+5 actions): Ban on entry of non-essential trucks into Delhi (except LNG/CNG/EV/BS-VI).",
    "Ban on non-essential diesel medium/heavy goods vehicles and public linear projects.",
    "50% work-from-home advisory for public/private offices & hybrid schooling options.",
  ],
};

export function isDelhiNcrCity(cityName: string, lat: number, lon: number): boolean {
  const lower = cityName.toLowerCase();
  if (
    lower.includes("delhi") ||
    lower.includes("noida") ||
    lower.includes("gurugram") ||
    lower.includes("gurgaon") ||
    lower.includes("ghaziabad") ||
    lower.includes("faridabad")
  ) {
    return true;
  }
  return lat >= 28.2 && lat <= 28.9 && lon >= 76.8 && lon <= 77.6;
}

function detectLiveGrapOrderFromHtml(html: string): {
  stage: 1 | 2 | 3 | 4;
  snippet: string;
} | null {
  const currentYear = new Date().getFullYear();
  const textBlocks = html
    .replace(/<(?:br|\/tr|\/li|\/p|\/div|\/a)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 12);

  for (const line of textBlocks) {
    const lower = line.toLowerCase();
    // Ignore revoked, withdrawn, superseded, or archived orders
    if (
      lower.includes("revoked") ||
      lower.includes("revoke") ||
      lower.includes("withdrawn") ||
      lower.includes("withdraw") ||
      lower.includes("superseded") ||
      lower.includes("cancelled")
    ) {
      continue;
    }

    // Ignore lines referencing prior years (< currentYear)
    const years = line.match(/\b(20\d{2})\b/g) ?? [];
    if (years.length > 0 && !years.some((y) => Number(y) >= currentYear)) {
      continue;
    }
    if (years.length === 0) {
      // Require current year in the snippet so static/sidebar links don't trigger false positives
      continue;
    }

    const hasActiveVerb =
      lower.includes("invok") ||
      lower.includes("enforc") ||
      lower.includes("immediate effect") ||
      lower.includes("order");
    if (!hasActiveVerb) continue;

    if (/\bstage[-\s]*iv\b|\bstage[-\s]*4\b/.test(lower)) {
      return { stage: 4, snippet: line.slice(0, 120) };
    }
    if (/\bstage[-\s]*iii\b|\bstage[-\s]*3\b/.test(lower)) {
      return { stage: 3, snippet: line.slice(0, 120) };
    }
    if (/\bstage[-\s]*ii\b|\bstage[-\s]*2\b/.test(lower)) {
      return { stage: 2, snippet: line.slice(0, 120) };
    }
    if (/\bstage[-\s]*i\b|\bstage[-\s]*1\b/.test(lower)) {
      return { stage: 1, snippet: line.slice(0, 120) };
    }
  }

  return null;
}

export async function fetchGrapStatus(
  naqi: number,
  cityName: string,
  lat: number,
  lon: number,
  bypassCache = false
): Promise<GrapStageInfo | null> {
  if (!isDelhiNcrCity(cityName, lat, lon)) return null;

  const cacheKey = `grap:delhi:${Math.round(naqi / 25)}`;
  const { data } = await withTtlCache(cacheKey, 15 * 60 * 1000, async () => {
    let detectedStage: 0 | 1 | 2 | 3 | 4 = 0;
    let isProvisional = true;
    let sourceNote =
      "Provisional estimate from NAQI (caqm.nic.in live order not verified). CAQM invokes stages based on 3-day IITM/IMD forecasts.";

    try {
      const res = await fetch("https://caqm.nic.in/landingpage/pages/grap/grap-orders", {
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      if (res.ok) {
        const html = await res.text();
        const matched = detectLiveGrapOrderFromHtml(html);
        if (matched) {
          detectedStage = matched.stage;
          isProvisional = false;
          sourceNote = `Matched active ${new Date().getFullYear()} CAQM order on caqm.nic.in: "${matched.snippet}"`;
        }
      }
    } catch {
      // Fallback to NAQI-aligned provisional advisory if caqm.nic.in is unreachable
    }

    if (detectedStage === 0) {
      if (naqi > 450) detectedStage = 4;
      else if (naqi > 400) detectedStage = 3;
      else if (naqi > 300) detectedStage = 2;
      else if (naqi > 200) detectedStage = 1;
    }

    const activeRestrictions: string[] = [];
    if (detectedStage === 0) {
      activeRestrictions.push(...GRAP_STAGE_RESTRICTIONS[0]);
    } else {
      for (let s = 1; s <= detectedStage; s++) {
        activeRestrictions.push(...GRAP_STAGE_RESTRICTIONS[s]);
      }
    }

    return {
      stage: detectedStage,
      label:
        detectedStage === 0
          ? "No Active GRAP Stage"
          : `GRAP Stage ${["", "I", "II", "III", "IV"][detectedStage]} ${
              isProvisional ? "(Provisional)" : "Active"
            }`,
      revision: "CAQM September 2026 GRAP Revision",
      sourceNote,
      isProvisional,
      keyRestrictions: activeRestrictions,
      actionCounts: GRAP_SEPT_2026_ACTIONS,
      fetchedAt: new Date().toISOString(),
    };
  }, bypassCache);

  return data;
}

export async function fetchFirmsAndTrajectory(params: {
  lat: number;
  lon: number;
  hourly: HourlyTelemetryPoint[];
  bypassCache?: boolean;
}): Promise<FireHotspotSummary> {
  const cacheKey = `firms:${params.lat.toFixed(1)}:${params.lon.toFixed(1)}`;
  const { data } = await withTtlCache(cacheKey, 15 * 60 * 1000, async () => {
    const recent24 = params.hourly.slice(-24);
    let totalKm = 0;
    let sumSin = 0;
    let sumCos = 0;
    let count = 0;

    for (const pt of recent24) {
      if (pt.windSpeed !== null && pt.windDirection !== null) {
        totalKm += pt.windSpeed;
        const rad = (pt.windDirection * Math.PI) / 180;
        sumSin += Math.sin(rad);
        sumCos += Math.cos(rad);
        count++;
      }
    }

    const avgBearingDeg =
      count > 0
        ? ((Math.atan2(sumSin, sumCos) * 180) / Math.PI + 360) % 360
        : 295;
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const backTrajectoryBearing = dirs[Math.round(avgBearingDeg / 45) % 8];

    const isSouthAsia =
      params.lat >= 5 && params.lat <= 38 && params.lon >= 65 && params.lon <= 98;
    const isNorthIndia =
      params.lat >= 20 && params.lat <= 35 && params.lon >= 70 && params.lon <= 88;
    const regionScope = isNorthIndia
      ? "North India / Indo-Gangetic Plain"
      : isSouthAsia
      ? "South Asia"
      : "Global Regional Box";

    const mapKey = process.env.NASA_FIRMS_MAP_KEY;
    const caveats: string[] = [];
    if (isNorthIndia) {
      caveats.push(
        "Historical attribution note (Nov 8, 2026 study): fire counts do not scale linearly with PM2.5 share — on 8 Nov 2026 regional fire counts spiked while contributing ~5% of Delhi PM2.5."
      );
    }
    caveats.push(
      "Upwind-sector surface wind projection only (not a 3D HYSPLIT dispersion trajectory).",
      "Late-afternoon burning shifts can miss NASA/NOAA polar-orbiting VIIRS/MODIS satellite overpass windows."
    );

    if (!isSouthAsia && !mapKey) {
      return {
        available: false,
        regionScope,
        totalFires24h: 0,
        upwindFiresCount: 0,
        backTrajectoryBearing,
        estimatedUpwindKm24h: Math.round(totalKm),
        sourceLabel: "NASA FIRMS regional query requires NASA_FIRMS_MAP_KEY outside South Asia",
        caveats,
        fetchedAt: new Date().toISOString(),
      };
    }

    const minLon = (params.lon - 3.5).toFixed(2);
    const minLat = (params.lat - 2.5).toFixed(2);
    const maxLon = (params.lon + 3.5).toFixed(2);
    const maxLat = (params.lat + 3.5).toFixed(2);

    let available = false;
    let totalFires24h = 0;
    let upwindFiresCount = 0;
    let sourceLabel = "NASA FIRMS VIIRS S-NPP (24h NRT)";

    try {
      const url = mapKey
        ? `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(
            mapKey
          )}/VIIRS_SNPP_NRT/${minLon},${minLat},${maxLon},${maxLat}/1`
        : "https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_South_Asia_24h.csv";

      const res = await fetch(url, {
        signal: AbortSignal.timeout(7000),
        cache: "no-store",
      });

      if (res.ok) {
        available = true;
        const csv = await res.text();
        const lines = csv.split(/\r?\n/).slice(1);
        for (const line of lines) {
          if (!line.trim()) continue;
          const cols = line.split(",");
          const fLat = Number(cols[0]);
          const fLon = Number(cols[1]);
          if (!Number.isFinite(fLat) || !Number.isFinite(fLon)) continue;
          if (
            fLat >= Number(minLat) &&
            fLat <= Number(maxLat) &&
            fLon >= Number(minLon) &&
            fLon <= Number(maxLon)
          ) {
            totalFires24h++;
            const bearingToFire =
              ((Math.atan2(fLon - params.lon, fLat - params.lat) * 180) /
                Math.PI +
                360) %
              360;
            const diff = Math.abs(bearingToFire - avgBearingDeg);
            if (Math.min(diff, 360 - diff) <= 45) {
              upwindFiresCount++;
            }
          }
        }
      } else {
        sourceLabel = `NASA FIRMS (feed temporarily unavailable: HTTP ${res.status})`;
      }
    } catch {
      sourceLabel = "NASA FIRMS (feed unreachable)";
    }

    return {
      available,
      regionScope,
      totalFires24h,
      upwindFiresCount,
      backTrajectoryBearing,
      estimatedUpwindKm24h: Math.round(totalKm),
      sourceLabel,
      caveats,
      fetchedAt: new Date().toISOString(),
    };
  }, params.bypassCache);

  return data;
}
