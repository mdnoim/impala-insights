import type { Area, Listing, Segment } from "./types";

/**
 * Every number in a report is calculated here, with fixed formulas.
 * The AI only explains these results. It never produces them.
 */
export const ASSUMPTIONS = {
  years: 5,
  /** Share of holiday-home income spent on management, cleaning, utilities and platform fees. */
  shortTermCostShare: 0.35,
  /** Share of long-term rent spent on management, upkeep and empty weeks. */
  longTermCostShare: 0.08,
  agencyFee: 0.02,
  /** Government transfer fee: Dubai 4%, Abu Dhabi 2%. */
  transferFee: { dubai: 0.04, "abu-dhabi": 0.02, other: 0.04 },
  sellingFee: 0.02,
} as const;

export const SCORE_WEIGHTS = { value: 0.3, yield: 0.25, shortTerm: 0.15, growth: 0.15, demand: 0.15 } as const;
export type ScorePart = keyof typeof SCORE_WEIGHTS;

const TYPICAL_SQFT = [450, 800, 1250, 1800, 2800, 4500, 6500];

export interface Metrics {
  ppsf: number;
  segment: Segment;
  areaPpsf: number;
  /** Percent above (+) or below (-) the area average. */
  vsAreaPct: number;
  shortTerm: { nightly: number; occupancyPct: number; yearlyGross: number; yearlyNet: number; netYieldPct: number };
  longTerm: { yearlyRent: number; grossYieldPct: number; netYieldPct: number };
  roi: { totalPct: number; growth: number; netRent: number; costs: number; futurePrice: number; growthPct: number };
  yoyPct: number;
  score: number;
  parts: Record<ScorePart, number>;
}

export type RiskKey = "abovePremium" | "belowDiscount" | "lowYield" | "serviceCharge" | "newBuild" | "older" | "largeTicket";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round1 = (n: number) => Math.round(n * 10) / 10;

export const segmentOf = (l: Pick<Listing, "type">): Segment =>
  l.type === "villa" || l.type === "townhouse" ? "villa" : "apartment";

export function yearChangePct(area: Area, segment: Segment): number {
  const h = area.history[segment];
  return round1((h[h.length - 1].ppsf / h[h.length - 13].ppsf - 1) * 100);
}

export const pricePerSqft = (l: Listing) => Math.round(l.priceAed / l.sqft);

/** Returns null when there is no benchmark data for the listing's area. */
export function calculate(listing: Listing, area: Area | undefined): Metrics | null {
  if (!area) return null;
  const { priceAed: price, sqft } = listing;
  const segment = segmentOf(listing);
  const ppsf = price / sqft;
  const areaPpsf = area.avgPpsf[segment];
  const vsArea = ppsf / areaPpsf - 1;
  const service = area.serviceChargePerSqft * sqft * (segment === "villa" ? 0.35 : 1);

  const bed = clamp(listing.beds, 0, 6);
  const sizeFactor = clamp(Math.pow(sqft / TYPICAL_SQFT[bed], 0.25), 0.85, 1.2);
  const nightly = Math.round((area.nightlyRateByBeds[bed] * sizeFactor) / 5) * 5;
  const stGross = nightly * 365 * (area.occupancyPct / 100);
  const stNet = stGross * (1 - ASSUMPTIONS.shortTermCostShare) - service;

  // Rent follows the area more than the asking price, so an expensive unit gets a lower yield.
  const rentBase = 0.6 * areaPpsf * sqft + 0.4 * price;
  const rent = rentBase * (area.rentalYieldPct[segment] / 100);
  const ltNet = rent * (1 - ASSUMPTIONS.longTermCostShare) - service;

  const growthRate = area.growthAssumptionPct / 100;
  const futurePrice = price * Math.pow(1 + growthRate, ASSUMPTIONS.years);
  const growth = futurePrice - price;
  const netRent = ltNet * ASSUMPTIONS.years;
  const buyCosts = price * (ASSUMPTIONS.agencyFee + ASSUMPTIONS.transferFee[listing.city]);
  const costs = buyCosts + futurePrice * ASSUMPTIONS.sellingFee;
  const totalPct = ((growth + netRent - costs) / (price + buyCosts)) * 100;

  const grossYieldPct = (rent / price) * 100;
  const stNetYield = (stNet / price) * 100;
  const parts: Metrics["parts"] = {
    value: round1(clamp(7 - vsArea * 16, 1, 10)),
    yield: round1(clamp(grossYieldPct * 1.2, 1, 10)),
    shortTerm: round1(clamp(2.5 + stNetYield, 1, 10)),
    growth: round1(clamp(4 + area.growthAssumptionPct * 1.05, 1, 10)),
    demand: area.demandScore,
  };
  const score = (Object.keys(SCORE_WEIGHTS) as ScorePart[]).reduce((s, k) => s + parts[k] * SCORE_WEIGHTS[k], 0);

  return {
    ppsf: Math.round(ppsf),
    segment,
    areaPpsf,
    vsAreaPct: round1(vsArea * 100),
    shortTerm: {
      nightly, occupancyPct: area.occupancyPct,
      yearlyGross: Math.round(stGross), yearlyNet: Math.round(stNet), netYieldPct: round1(stNetYield),
    },
    longTerm: { yearlyRent: Math.round(rent), grossYieldPct: round1(grossYieldPct), netYieldPct: round1((ltNet / price) * 100) },
    roi: {
      totalPct: round1(totalPct), growth: Math.round(growth), netRent: Math.round(netRent),
      costs: Math.round(costs), futurePrice: Math.round(futurePrice), growthPct: area.growthAssumptionPct,
    },
    yoyPct: yearChangePct(area, segment),
    score: round1(score),
    parts,
  };
}

export function riskKeys(listing: Listing, m: Metrics, area: Area): RiskKey[] {
  const out: RiskKey[] = [];
  if (m.vsAreaPct >= 8) out.push("abovePremium");
  if (m.vsAreaPct <= -15) out.push("belowDiscount");
  if (m.longTerm.netYieldPct < 4) out.push("lowYield");
  if (area.serviceChargePerSqft >= 20) out.push("serviceCharge");
  if (listing.yearBuilt && listing.yearBuilt >= 2025) out.push("newBuild");
  if (listing.yearBuilt && listing.yearBuilt <= 2015) out.push("older");
  if (listing.priceAed >= 10_000_000) out.push("largeTicket");
  return out;
}
