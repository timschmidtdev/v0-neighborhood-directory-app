"use server";

export interface CollectionAlert {
  headline: string;
}

export async function getCollectionAlert(): Promise<CollectionAlert | null> {
  const res = await fetch(
    "https://www.minneapolismn.gov/resident-services/garbage-recycling-cleanup/",
    { next: { revalidate: 86400 } } // check for new alerts once per day
  );
  if (!res.ok) return null;
  const html = await res.text();

  // Extract the inline-alert section first so we never match headings outside it
  const sectionMatch = html.match(/<section[^>]*inline-alert[^>]*>([\s\S]*?)<\/section>/i);
  if (!sectionMatch) return null;
  const h3Match = sectionMatch[1].match(/<h3[^>]*headline[^>]*>([\s\S]*?)<\/h3>/i);
  if (!h3Match) return null;
  const headline = h3Match[1].replace(/<[^>]+>/g, "").trim();
  return headline ? { headline } : null;
}

export interface YardWasteSeason {
  start: string; // e.g. "April 6, 2026"
  end: string;   // e.g. "December 4, 2026"
}

export async function getYardWasteSeason(): Promise<YardWasteSeason | null> {
  const res = await fetch(
    "https://www.minneapolismn.gov/resident-services/garbage-recycling-cleanup/yard-waste/",
    { next: { revalidate: 604800 } } // cache for one week; page updates once a year
  );
  if (!res.ok) return null;
  const html = await res.text();

  // "Yard waste season began the week of April 6, 2026."
  // Period anchor removed — matches regardless of trailing punctuation
  const startMatch = html.match(/Yard waste season[^.]*week of ([A-Za-z]+ \d+, \d{4})/i);
  // "the week of November 30 - December 4, 2026."
  const endMatch = html.match(/week of [A-Za-z]+ \d+ - ([A-Za-z]+ \d+, \d{4})/i);

  if (!startMatch || !endMatch) return null;
  return { start: startMatch[1], end: endMatch[1] };
}

export async function getCollectionPid(address: string): Promise<string | null> {
  if (!address.trim()) return null;

  // Strip city/state suffix (e.g. ", Minneapolis, MN 55401") before appending our own
  const street = address.split(",")[0].trim();

  // Step 1: geocode address to projected coordinates (EPSG:26915)
  const geoUrl = new URL(
    "https://gis.hennepin.us/arcgis/rest/services/Locators/HC_COMPOSITE/GeocodeServer/findAddressCandidates"
  );
  geoUrl.searchParams.set("SingleLine", `${street} Minneapolis MN`);
  geoUrl.searchParams.set("outFields", "X,Y");
  geoUrl.searchParams.set("f", "json");

  const geoRes = await fetch(geoUrl.toString(), { next: { revalidate: 86400 } });
  if (!geoRes.ok) return null;
  const geoData = await geoRes.json();
  const loc = geoData.candidates?.[0]?.location;
  if (!loc) return null;

  // Step 2: spatial query for Hennepin County parcel PID
  const parcelUrl = new URL(
    "https://gis.hennepin.us/arcgis/rest/services/HennepinData/LAND_PROPERTY/MapServer/1/query"
  );
  parcelUrl.searchParams.set("geometry", `${loc.x},${loc.y}`);
  parcelUrl.searchParams.set("geometryType", "esriGeometryPoint");
  parcelUrl.searchParams.set("inSR", "26915");
  parcelUrl.searchParams.set("spatialRel", "esriSpatialRelIntersects");
  parcelUrl.searchParams.set("outFields", "PID");
  parcelUrl.searchParams.set("returnGeometry", "false");
  parcelUrl.searchParams.set("f", "json");

  const parcelRes = await fetch(parcelUrl.toString(), { next: { revalidate: 86400 } });
  if (!parcelRes.ok) return null;
  const parcelData = await parcelRes.json();
  return parcelData.features?.[0]?.attributes?.PID ?? null;
}
