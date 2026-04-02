export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return Response.json({ error: "Missing coordinates" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`,
      {
        headers: {
          "User-Agent": "TravelRecommender/1.0",
          "Accept-Language": "en",
        },
      }
    );

    if (!res.ok) {
      throw new Error("Nominatim request failed");
    }

    const data = await res.json();
    const address = data.address || {};

    return Response.json({
      city:
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        address.county ||
        "",
      neighborhood:
        address.neighbourhood ||
        address.suburb ||
        address.quarter ||
        "",
      country: address.country || "",
      displayName: data.display_name?.split(",").slice(0, 3).join(",").trim() || "",
    });
  } catch {
    return Response.json(
      { city: "", neighborhood: "", country: "", displayName: "" },
      { status: 200 }
    );
  }
}
