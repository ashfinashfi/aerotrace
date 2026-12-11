import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [citiesRes, invRes] = await Promise.all([
      supabase
        .from("saved_cities")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("investigations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    return NextResponse.json({
      savedCities: citiesRes.data ?? [],
      investigations: invRes.data ?? [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load history";
    return NextResponse.json({ error: message }, { status: 500 });
  }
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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { name, country = "", lat, lon } = body as Record<string, unknown>;
    if (
      typeof name !== "string" ||
      name.trim().length < 1 ||
      name.trim().length > 120 ||
      typeof country !== "string" ||
      country.length > 120 ||
      typeof lat !== "number" ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      typeof lon !== "number" ||
      !Number.isFinite(lon) ||
      lon < -180 ||
      lon > 180
    ) {
      return NextResponse.json(
        { error: "Invalid city fields (name, lat, lon)" },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanCountry = country.trim();

    const { data: existing } = await supabase
      .from("saved_cities")
      .select("*")
      .eq("user_id", user.id)
      .eq("name", cleanName)
      .eq("country", cleanCountry)
      .limit(1)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ city: existing, duplicate: true });
    }

    const { data, error } = await supabase
      .from("saved_cities")
      .insert({
        user_id: user.id,
        name: cleanName,
        country: cleanCountry,
        lat,
        lon,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ city: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save city";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id || id.length > 80) {
      return NextResponse.json({ error: "Missing or invalid type/id" }, { status: 400 });
    }

    if (type !== "city" && type !== "investigation") {
      return NextResponse.json({ error: "Invalid delete type" }, { status: 400 });
    }

    const table = type === "city" ? "saved_cities" : "investigations";
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
