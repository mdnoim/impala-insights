"use client";
import { MapPin } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { yearChangePct } from "@/lib/metrics";
import type { Area, Segment } from "@/lib/types";
import { Sparkline } from "./charts";
import { Chip, cx } from "./ui";

export function AreaCard({ area, segment, highlight }: { area: Area; segment: Segment; highlight?: boolean }) {
  const { t, locale, money, pct } = useApp();
  const points = area.history[segment].slice(-13);
  const change = yearChangePct(area, segment);
  return (
    <article id={`area-${area.id}`} className={cx("card flex h-full scroll-mt-6 flex-col p-5", highlight && "outline-3 outline-royal")}>
      <h3 className="font-bold">{area.name[locale]}</h3>
      <div className="mt-1 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1 text-sm whitespace-nowrap text-muted"><MapPin className="size-4" aria-hidden />{t(`city.${area.city}`)}</p>
        <Chip tone={change >= 0 ? "good" : "ember"} className="shrink-0"><span aria-hidden>{change >= 0 ? "↑" : "↓"}</span><bdi>{pct(Math.abs(change))}</bdi><span className="font-normal">{t("trends.change")}</span></Chip>
      </div>
      <div className="my-4" role="img" aria-label={t("trends.spark", { from: money(points[0].ppsf), to: money(points[points.length - 1].ppsf) })}>
        <Sparkline points={points} />
      </div>
      <dl className="mt-auto flex items-end justify-between gap-3">
        <div><dt className="text-sm text-muted">{t("trends.avg")}</dt><dd className="text-2xl font-bold tracking-tight">{money(area.avgPpsf[segment])}</dd></div>
        <div className="text-end"><dt className="text-sm text-muted">{t("trends.yield")}</dt><dd className="text-2xl font-bold tracking-tight">{pct(area.rentalYieldPct[segment])}</dd></div>
      </dl>
    </article>
  );
}
