import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchGroundStations } from "@/lib/stations";
import { fetchGrapStatus } from "@/lib/grap-firms";

const SEED_CITIES = [
  { name: "New Delhi", lat: 28.6139, lon: 77.209, isIndia: true },
  { name: "Mumbai", lat: 19.076, lon: 72.8777, isIndia: true },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, isIndia: true },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, isIndia: true },
];

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results: { city: string; stations: number }[] = [];
  for (const c of SEED_CITIES) {
    const summary = await fetchGroundStations({
      cityName: c.name,
      lat: c.lat,
      lon: c.lon,
      fallbackRh: 55,
      isIndia: c.isIndia,
      bypassCache: true,
    });
    results.push({ city: c.name, stations: summary.stations.length });
  }

  // Refresh Delhi-NCR GRAP status table
  const grap = await fetchGrapStatus(200, "New Delhi", 28.6139, 77.209, true);
  if (grap) {
    try {
      const supabase = await createClient();
      await supabase.from("grap_status").upsert({
        id: "delhi-ncr",
        stage: grap.stage,
        label: grap.label,
        source_note: grap.sourceNote,
        last_verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    } catch {
      // non-blocking
    }
  }

  return NextResponse.json({
    ok: true,
    ingested: results,
    grapStage: grap?.stage ?? null,
    timestamp: new Date().toISOString(),
  });
}
