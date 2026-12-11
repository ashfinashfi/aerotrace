import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Simple in-memory sliding window rate limit: max 5 reports per 10 minutes per IP
const reportRateMap = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const now = Date.now();
    const recent = (reportRateMap.get(ip) ?? []).filter(
      (ts) => now - ts < 10 * 60 * 1000
    );
    if (recent.length >= 5) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait before creating another report." },
        { status: 429 }
      );
    }
    recent.push(now);
    reportRateMap.set(ip, recent);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { cityName, country = "", lat, lon, payload } = body as {
      cityName: string;
      country?: string;
      lat: number;
      lon: number;
      payload: Record<string, unknown>;
    };

    if (!cityName || !payload) {
      return NextResponse.json(
        { error: "Missing cityName or payload" },
        { status: 400 }
      );
    }

    const parsedLat = Number(lat);
    const parsedLon = Number(lon);
    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLon)) {
      return NextResponse.json(
        { error: "Invalid coordinates" },
        { status: 400 }
      );
    }

    // Coarse city-level coordinates (2 decimals ~ 1.1 km) to strip any precise reporter location
    const coarseLat = Number(parsedLat.toFixed(2));
    const coarseLon = Number(parsedLon.toFixed(2));

    const { data, error } = await supabase
      .from("public_reports")
      .insert({
        user_id: user.id,
        city_name: cityName,
        country,
        lat: coarseLat,
        lon: coarseLon,
        payload,
      })
      .select("id")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to create report" },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: data.id, url: `/report/${data.id}` });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Report creation failed" },
      { status: 500 }
    );
  }
}
