import { NextRequest, NextResponse } from "next/server";
import { fetchCityAirQuality, searchCities } from "@/lib/open-meteo";
import { fetchGroundStations } from "@/lib/stations";
import { fetchFirmsAndTrajectory, fetchGrapStatus } from "@/lib/grap-firms";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (query !== null) {
      const cities = await searchCities(query);
      return NextResponse.json({ cities });
    }

    const lat = Number(searchParams.get("lat") ?? "28.6139");
    const lon = Number(searchParams.get("lon") ?? "77.209");
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return NextResponse.json(
        { error: "Invalid latitude or longitude" },
        { status: 400 }
      );
    }

    const name = searchParams.get("name") ?? "New Delhi";
    const country = searchParams.get("country") ?? "India";

    const compareLatRaw = searchParams.get("compareLat");
    const compareLonRaw = searchParams.get("compareLon");
    const compareName = searchParams.get("compareName") ?? "Mumbai";
    const compareCountry = searchParams.get("compareCountry") ?? "India";

    const refresh = searchParams.get("refresh") === "1";
    const primary = await fetchCityAirQuality(lat, lon, name, country, refresh);

    let compare = null;
    if (compareLatRaw && compareLonRaw) {
      const cLat = Number(compareLatRaw);
      const cLon = Number(compareLonRaw);
      if (
        !Number.isFinite(cLat) ||
        !Number.isFinite(cLon) ||
        cLat < -90 ||
        cLat > 90 ||
        cLon < -180 ||
        cLon > 180
      ) {
        return NextResponse.json(
          { error: "Invalid comparison latitude or longitude" },
          { status: 400 }
        );
      }
      compare = await fetchCityAirQuality(
        cLat,
        cLon,
        compareName,
        compareCountry,
        refresh
      );
    }

    const [stations, grap, firms] = await Promise.all([
      fetchGroundStations({
        cityName: name,
        lat,
        lon,
        fallbackRh: primary.current.humidity,
        isIndia: primary.city.isIndia,
        bypassCache: refresh,
      }),
      fetchGrapStatus(primary.current.naqi.aqi, name, lat, lon, refresh),
      fetchFirmsAndTrajectory({
        lat,
        lon,
        hourly: primary.hourly,
        bypassCache: refresh,
      }),
    ]);

    return NextResponse.json({
      primary,
      compare,
      stations,
      grap,
      firms,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch air quality";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
