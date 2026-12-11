import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  runAdaptionInvestigation,
  type AssistantMode,
  type ChatTurn,
} from "@/lib/adaption";
import {
  fetchCityAirQuality,
  searchCities,
  type HourlyTelemetryPoint,
} from "@/lib/open-meteo";
import { formatCoords } from "@/lib/utils";

export const maxDuration = 90;

const investigateRateMap = new Map<string, number[]>();

async function resolveExtraLocationDigest(
  question: string,
  currentCityName: string
): Promise<string | undefined> {
  try {
    // 1. Check explicit coordinates in question (e.g. "19.076, 72.878" or "28.6° N, 77.2° E")
    const coordMatch = question.match(
      /(-?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])?\s*[,\s]+\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?/i
    );
    if (coordMatch) {
      let qLat = Number(coordMatch[1]);
      let qLon = Number(coordMatch[3]);
      if (coordMatch[2]?.toUpperCase() === "S") qLat = -Math.abs(qLat);
      if (coordMatch[4]?.toUpperCase() === "W") qLon = -Math.abs(qLon);
      if (
        Number.isFinite(qLat) &&
        Number.isFinite(qLon) &&
        qLat >= -90 &&
        qLat <= 90 &&
        qLon >= -180 &&
        qLon <= 180
      ) {
        const aq = await fetchCityAirQuality(
          qLat,
          qLon,
          formatCoords(qLat, qLon, 2),
          ""
        );
        return `Coordinates ${formatCoords(qLat, qLon)}: NAQI=${
          aq.current.naqi.aqi
        } (${aq.current.naqi.category}), US AQI=${aq.current.aqi}, 24h PM2.5=${
          aq.current.pm25_24hAvg
        } µg/m³, Latest PM2.5=${aq.current.pm25} µg/m³, Wind=${
          aq.current.windSpeed
        } km/h ${aq.current.windCardinal}, PBL=${
          aq.current.boundaryLayerHeight
        } m`;
      }
    }

    // 2. Check city name after prepositions ("in Mumbai", "for Tokyo", "about London", "compare Pune")
    const cityMatch = question.match(
      /\b(?:in|for|about|at|compare|of|versus|vs)\s+([A-Z][a-zA-Z\s-]{2,24})/i
    );
    const candidate = cityMatch?.[1]?.trim();
    if (
      candidate &&
      candidate.toLowerCase() !== currentCityName.toLowerCase() &&
      !/^(today|now|tonight|morning|evening|english|hindi|tamil|bengali|marathi|malayalam)$/i.test(
        candidate
      )
    ) {
      const hits = await searchCities(candidate);
      const best = hits[0];
      if (
        best &&
        best.name.toLowerCase() !== currentCityName.toLowerCase()
      ) {
        const aq = await fetchCityAirQuality(
          best.latitude,
          best.longitude,
          best.name,
          best.country
        );
        return `City ${best.name}, ${best.country} (${formatCoords(
          best.latitude,
          best.longitude,
          2
        )}): NAQI=${aq.current.naqi.aqi} (${
          aq.current.naqi.category
        }), US AQI=${aq.current.aqi}, 24h PM2.5=${
          aq.current.pm25_24hAvg
        } µg/m³, Latest PM2.5=${aq.current.pm25} µg/m³, Wind=${
          aq.current.windSpeed
        } km/h ${aq.current.windCardinal}, PBL=${
          aq.current.boundaryLayerHeight
        } m`;
      }
    }
  } catch {
    // non-blocking fallback if external lookup fails
  }
  return undefined;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = Date.now();
    const recentCalls = (investigateRateMap.get(user.id) ?? []).filter(
      (ts) => now - ts < 10 * 60 * 1000
    );
    if (recentCalls.length >= 12) {
      return NextResponse.json(
        { error: "Rate limit exceeded (max 12 AI requests per 10 minutes)." },
        { status: 429 }
      );
    }
    recentCalls.push(now);
    investigateRateMap.set(user.id, recentCalls);

    const body = await request.json();
    const {
      cityName,
      country = "",
      lat,
      lon,
      language = "EN",
      question,
      hourly,
      metricsSnapshot = {},
      compareCityName,
      compareHourly,
      chatHistory,
      mode = "auto",
    } = body as {
      cityName: string;
      country?: string;
      lat: number;
      lon: number;
      language?: string;
      question: string;
      hourly: HourlyTelemetryPoint[];
      metricsSnapshot?: Record<string, unknown>;
      compareCityName?: string;
      compareHourly?: HourlyTelemetryPoint[];
      chatHistory?: ChatTurn[];
      mode?: AssistantMode;
    };

    if (!cityName || !question || !Array.isArray(hourly)) {
      return NextResponse.json(
        { error: "Missing required fields: cityName, question, hourly" },
        { status: 400 }
      );
    }

    const extraLocationDigest = await resolveExtraLocationDigest(
      question,
      cityName
    );

    const result = await runAdaptionInvestigation({
      cityName,
      country,
      lat,
      lon,
      language,
      question,
      hourly,
      metricsSnapshot,
      compareCityName,
      compareHourly,
      extraLocationDigest,
      chatHistory,
      mode,
    });

    let savedRow = null;
    if (user) {
      const { data, error: insertError } = await supabase
        .from("investigations")
        .insert({
          user_id: user.id,
          city_name: cityName,
          language,
          question,
          summary_markdown: result.summaryMarkdown,
          citations: result.citations,
          sandbox_runs: result.sandboxRuns,
          metrics_snapshot: metricsSnapshot,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Supabase insert error:", insertError);
      } else {
        savedRow = data;
      }
    }

    return NextResponse.json({
      investigation: savedRow ?? {
        id: crypto.randomUUID(),
        city_name: cityName,
        language,
        question,
        summary_markdown: result.summaryMarkdown,
        citations: result.citations,
        sandbox_runs: result.sandboxRuns,
        metrics_snapshot: metricsSnapshot,
        created_at: new Date().toISOString(),
      },
      model: result.model,
      modeUsed: result.modeUsed,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Investigation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
