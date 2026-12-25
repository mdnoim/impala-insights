"use client";
import { useEffect, useId, useState } from "react";
import { useApp, useData } from "@/lib/app-context";
import { yearChangePct } from "@/lib/metrics";
import type { Area, City, Segment } from "@/lib/types";
import { AreaCard } from "./area-card";
import { CardGrid } from "./property-card";
import { Chip, PageHead, Rise, Segmented } from "./ui";

type Sort = "growth" | "yield" | "low" | "high";

export function TrendsView({ highlight }: { highlight?: string }) {
  const { t } = useApp();
  const { areas } = useData();
  const [city, setCity] = useState<City | "all">("all");
  const [segment, setSegment] = useState<Segment>("apartment");
  const [sort, setSort] = useState<Sort>("growth");
  const id = useId();
  useEffect(() => { if (highlight) document.getElementById(`area-${highlight}`)?.scrollIntoView({ block: "center" }); }, [highlight]);

  const order: Record<Sort, (a: Area, b: Area) => number> = {
    growth: (a, b) => yearChangePct(b, segment) - yearChangePct(a, segment),
    yield: (a, b) => b.rentalYieldPct[segment] - a.rentalYieldPct[segment],
    low: (a, b) => a.avgPpsf[segment] - b.avgPpsf[segment],
    high: (a, b) => b.avgPpsf[segment] - a.avgPpsf[segment],
  };
  const list = areas.filter((a) => city === "all" || a.city === city).sort(order[sort]);
  return (
    <div className="space-y-6">
      <PageHead title={t("trends.title")} sub={t("trends.sub")}><Chip tone="ember">{t("label.indicative")}</Chip></PageHead>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label={t("trends.city")} value={city} onChange={setCity} options={[{ value: "all", label: t("city.all") }, { value: "abu-dhabi", label: t("city.abu-dhabi") }, { value: "dubai", label: t("city.dubai") }]} />
        <Segmented label={t("trends.type")} value={segment} onChange={setSegment} options={[{ value: "apartment", label: t("trends.apartments") }, { value: "villa", label: t("trends.villas") }]} />
        <div className="flex items-center gap-2 lg:ms-auto">
          <label htmlFor={id} className="text-sm text-muted">{t("trends.sort")}</label>
          <select id={id} value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-full border border-field bg-white px-4 text-sm font-semibold">
            <option value="growth">{t("trends.sortGrowth")}</option><option value="yield">{t("trends.sortYield")}</option><option value="low">{t("trends.sortPriceLow")}</option><option value="high">{t("trends.sortPriceHigh")}</option>
          </select>
        </div>
      </div>
      <p className="text-sm text-muted" role="status">{t("trends.count", { n: list.length })}</p>
      <CardGrid>{list.map((a, i) => <Rise key={a.id} i={i}><AreaCard area={a} segment={segment} highlight={a.id === highlight} /></Rise>)}</CardGrid>
    </div>
  );
}
