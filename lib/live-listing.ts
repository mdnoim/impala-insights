import "server-only";
import areas from "@/data/areas.json";
import type { Area, City, Listing, PropertyType } from "./types";
import { LIVE_ID } from "./link";

export type LiveError = "notFound" | "rental" | "incomplete" | "unreachable";
export type LiveResult = { ok: true; listing: Listing } | { ok: false; error: LiveError };

const ORIGIN = "https://impalarealestate.com";
type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});
const str = (v: unknown, max = 160) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');

function findListing(html: string): Json | null {
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data: unknown = JSON.parse(m[1]);
      const nodes = Array.isArray(data) ? data : ((obj(data)["@graph"] as unknown[]) ?? [data]);
      const hit = nodes.map(obj).find((n) => n["@type"] === "RealEstateListing");
      if (hit) return hit;
    } catch {
      // A malformed block is skipped. The next one may hold the listing.
    }
  }
  return null;
}

/** Turns the structured data of an Impala listing page into our Listing type. */
export function parseListingPage(html: string, id: string): LiveResult {
  const node = findListing(html);
  if (!node) return { ok: false, error: "notFound" };
  const home = obj(node.mainEntity);
  const offer = obj(node.offers);
  const address = obj(home.address);
  if (/LeaseOut$/.test(str(offer.businessFunction))) return { ok: false, error: "rental" };

  const price = Number(offer.price);
  const sqft = Number(obj(home.floorSize).value);
  if (!(price > 0) || !(sqft > 0) || offer.priceCurrency !== "AED") return { ok: false, error: "incomplete" };

  const locality = str(address.addressLocality, 80);
  const region = str(address.addressRegion, 80).toLowerCase();
  const city: City = region === "abu dhabi" ? "abu-dhabi" : region === "dubai" ? "dubai" : "other";
  const area = (areas as Area[]).find((a) => a.city === city && a.aliases.includes(locality.toLowerCase()));
  const category = str(home.accommodationCategory).toLowerCase();
  const type: PropertyType = (["villa", "townhouse", "penthouse"] as const).find((t) => t === category) ?? "apartment";
  const title = decode(str(node.name)) || `Listing ${id.replace("live-", "")}`;
  const photos = (Array.isArray(node.image) ? node.image : [])
    .filter((p): p is string => typeof p === "string" && p.startsWith(`${ORIGIN}/r2/`))
    .slice(0, 10);

  return {
    ok: true,
    listing: {
      id, source: "live", title: { en: title, ar: title },
      areaId: area?.id ?? null, areaLabel: area?.name ?? { en: locality, ar: locality },
      city, type,
      beds: Number(home.numberOfBedrooms) || 0, baths: Number(home.numberOfBathroomsTotal) || 0,
      sqft, priceAed: price, photos, url: `${ORIGIN}/listing/${id.replace("live-", "")}/`,
    },
  };
}

/** The address is built from digits only, so this can never be pointed at another site. */
export async function fetchLiveListing(id: string): Promise<LiveResult> {
  const digits = id.match(LIVE_ID)?.[1];
  if (!digits) return { ok: false, error: "notFound" };
  try {
    const res = await fetch(`${ORIGIN}/listing/${digits}/`, {
      next: { revalidate: 3600 },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { "user-agent": "ImpalaInsights/1.0", accept: "text/html" },
    });
    if (res.status === 404 || res.status === 410) return { ok: false, error: "notFound" };
    if (!res.ok) return { ok: false, error: "unreachable" };
    return parseListingPage(await res.text(), id);
  } catch {
    return { ok: false, error: "unreachable" };
  }
}
