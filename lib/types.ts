export type Locale = "en" | "ar";
export type Currency = "AED" | "USD";
export type City = "abu-dhabi" | "dubai" | "other";
export type PropertyType = "apartment" | "villa" | "townhouse" | "penthouse";
export type Segment = "apartment" | "villa";
export type Text = Record<Locale, string>;

export type AmenityType =
  | "mall" | "school" | "business" | "park" | "hospital" | "airport"
  | "leisure" | "beach" | "golf" | "culture" | "metro";

export interface Listing {
  id: string;
  /** "sample" = fictional demo listing. "live" = read from impalarealestate.com. */
  source: "sample" | "live";
  title: Text;
  /** null when we hold no benchmark data for the area. */
  areaId: string | null;
  areaLabel: Text;
  city: City;
  type: PropertyType;
  beds: number;
  baths: number;
  sqft: number;
  priceAed: number;
  yearBuilt?: number;
  photos: string[];
  url?: string;
}

export interface HistoryPoint { month: string; ppsf: number }

export interface Area {
  id: string;
  aliases: string[];
  name: Text;
  city: City;
  avgPpsf: Record<Segment, number>;
  rentalYieldPct: Record<Segment, number>;
  /** AED per night, index = bedrooms (0 = studio … 6). */
  nightlyRateByBeds: number[];
  occupancyPct: number;
  serviceChargePerSqft: number;
  growthAssumptionPct: number;
  demandScore: number;
  history: Record<Segment, HistoryPoint[]>;
  amenities: { type: AmenityType; name: Text; minutes: number }[];
  riskNote: Text;
}
