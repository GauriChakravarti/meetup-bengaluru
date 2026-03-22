import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon)
    return NextResponse.json({ error: "lat and lon required" }, { status: 400 });

  const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=json`;

  let data;
  try {
    const resp = await fetch(url, {
      headers: {
        "User-Agent": "meetup-bengaluru/1.0 (contact@youremail.com)",
        "Accept-Language": "en",
      },
    });
    data = await resp.json();
  } catch {
    return NextResponse.json({ error: "Could not reach geocoding service." }, { status: 502 });
  }

  const neighbourhood =
    data.address?.suburb ??
    data.address?.city_district ??
    data.address?.neighbourhood ??
    "";

  return NextResponse.json({ neighbourhood });
}
