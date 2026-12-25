import "server-only";
import areasJson from "@/data/areas.json";
import listingsJson from "@/data/listings.json";
import type { Area, Listing } from "./types";
import { LIVE_ID } from "./link";
import { fetchLiveListing, type LiveError } from "./live-listing";

/**
 * The single place the app gets its data from.
 * To connect a real feed, replace the bodies of these functions and keep their return types.
 */
export async function getAreas(): Promise<Area[]> {
  return areasJson as Area[];
}

export async function getSampleListings(): Promise<Listing[]> {
  return listingsJson as Listing[];
}

export async function getListing(id: string): Promise<{ listing?: Listing; error?: LiveError }> {
  if (LIVE_ID.test(id)) {
    const r = await fetchLiveListing(id);
    return r.ok ? { listing: r.listing } : { error: r.error };
  }
  const listing = (await getSampleListings()).find((l) => l.id === id);
  return listing ? { listing } : { error: "notFound" };
}
