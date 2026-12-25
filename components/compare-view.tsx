"use client";
import { Plus, Scale, Trophy, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useApp, useData, type MessageKey } from "@/lib/app-context";
import { MAX_COMPARE } from "@/lib/config";
import { calculate, pricePerSqft, type Metrics } from "@/lib/metrics";
import { store, useHydrated, useStore } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { useBeds } from "./property-card";
import { Button, Chip, EmptyState, PageHead, ScoreRing, cx } from "./ui";

interface RowDef { key: MessageKey; better: "high" | "low"; value: (l: Listing, m: Metrics | null) => number | null; show: (n: number) => string }

function Picker({ exclude }: { exclude: string[] }) {
  const { t, locale } = useApp();
  const { samples } = useData();
  const { live } = useStore();
  const options = [...Object.values(live), ...samples].filter((l) => !exclude.includes(l.id));
  return (
    <label className="relative inline-flex min-h-11 items-center gap-2 rounded-full bg-royal px-5 font-semibold text-white hover:bg-royal-deep has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-royal">
      <Plus className="size-5" aria-hidden />{t("compare.add")}
      <select value="" onChange={(e) => store.toggleCompare(e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0">
        <option value="" disabled>{t("compare.choose")}</option>
        {options.map((l) => <option key={l.id} value={l.id}>{`${l.title[locale]} · ${l.areaLabel[locale]}`}</option>)}
      </select>
    </label>
  );
}

export function CompareView() {
  const { t, locale, money, num, pct } = useApp();
  const { find, areaOf } = useData();
  const { compare } = useStore();
  const ready = useHydrated();
  const beds = useBeds();
  const cols = compare.flatMap((id) => { const l = find(id); return l ? [{ l, m: calculate(l, areaOf(l)) }] : []; });

  const rows: RowDef[] = [
    { key: "compare.score", better: "high", value: (_, m) => m?.score ?? null, show: (n) => n.toFixed(1) },
    { key: "compare.price", better: "low", value: (l) => l.priceAed, show: (n) => money(n) },
    { key: "compare.size", better: "high", value: (l) => l.sqft, show: (n) => t("unit.sqft", { n: num(n) }) },
    { key: "report.ppsf", better: "low", value: (l) => pricePerSqft(l), show: (n) => money(n) },
    { key: "compare.vsArea", better: "low", value: (_, m) => m?.vsAreaPct ?? null, show: (n) => (n > 0 ? `+${pct(n)}` : pct(n)) },
    { key: "report.nightly", better: "high", value: (_, m) => m?.shortTerm.nightly ?? null, show: (n) => money(n) },
    { key: "report.occupancy", better: "high", value: (_, m) => m?.shortTerm.occupancyPct ?? null, show: pct },
    { key: "compare.shortTermIncome", better: "high", value: (_, m) => m?.shortTerm.yearlyGross ?? null, show: (n) => money(n) },
    { key: "report.longTerm", better: "high", value: (_, m) => m?.longTerm.grossYieldPct ?? null, show: pct },
    { key: "report.roi", better: "high", value: (_, m) => m?.roi.totalPct ?? null, show: pct },
  ];
  const table = rows.map((r) => {
    const values = cols.map(({ l, m }) => r.value(l, m));
    const known = values.filter((v): v is number => v !== null);
    const best = known.length > 1 ? (r.better === "high" ? Math.max(...known) : Math.min(...known)) : null;
    // A value every property shares is not a win.
    const wins = values.map((v) => best !== null && v === best && known.some((k) => k !== best));
    return { ...r, values, wins };
  });
  const score = cols.map((_, i) => table.filter((r) => r.wins[i]).length);
  const top = Math.max(...score, 0);
  const leaders = score.flatMap((s, i) => (s === top && top > 0 ? [i] : []));

  if (!ready) return <div className="space-y-6"><PageHead title={t("compare.title")} sub={t("compare.sub")} /><div className="skeleton h-96 rounded-card!" /></div>;
  return (
    <div className="space-y-6">
      <PageHead title={t("compare.title")} sub={t("compare.sub")}>{cols.length < MAX_COMPARE && <Picker exclude={compare} />}</PageHead>
      {cols.length < 2 && (
        <EmptyState icon={<Scale className="size-6" aria-hidden />} title={t("compare.empty")} body={t("compare.emptyBody")}>
          <Button variant="soft" onClick={() => store.setCompare(["imp-s01", "imp-s13", "imp-s20"])}>{t("compare.suggest")}</Button>
        </EmptyState>
      )}
      {cols.length > 0 && (
        <section className="card overflow-hidden" aria-label={t("compare.title")}>
          {cols.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <p className="flex items-center gap-2 font-bold"><Trophy className="size-5 text-ember-ink" aria-hidden />{leaders.length === 1 ? t("compare.leader", { title: cols[leaders[0]].l.title[locale] }) : t("compare.tie")}</p>
              <Chip tone="ember">{t("label.indicative")}</Chip>
            </div>
          )}
          <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={t("compare.title")}>
            <table className="w-full table-fixed border-collapse" style={{ minWidth: 120 + cols.length * 180 }}>
              <colgroup><col className="w-30 sm:w-52" />{cols.map((c) => <col key={c.l.id} />)}</colgroup>
              <thead>
                <tr>
                  <th scope="col" className="sticky start-0 z-10 bg-white p-4 text-start align-bottom text-sm font-medium text-muted sm:p-5">{t("compare.metric")}</th>
                  {cols.map(({ l, m }, i) => (
                    <th key={l.id} scope="col" className="p-3 text-start align-top font-normal sm:p-4">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-sand">
                        {l.photos[0] && <Image src={l.photos[0]} alt="" fill sizes="320px" loading="eager" className="object-cover" />}
                        <button type="button" onClick={() => store.toggleCompare(l.id)} aria-label={t("compare.remove", { title: l.title[locale] })} className="absolute end-2 top-2 grid size-10 place-items-center rounded-full bg-white/95 hover:bg-white"><X className="size-4.5" aria-hidden /></button>
                      </div>
                      <div className="mt-3 flex items-start justify-between gap-2">
                        <div className="min-w-0"><Link href={`/report/${l.id}`} className="line-clamp-2 font-bold hover:underline"><bdi>{l.title[locale]}</bdi></Link><p className="mt-0.5 text-sm text-muted">{l.areaLabel[locale]} · {beds(l)}</p></div>
                        <div className="max-sm:hidden"><ScoreRing score={m?.score ?? null} size={52} /></div>
                      </div>
                      {cols.length > 1 && <Chip tone={leaders.length === 1 && leaders[0] === i ? "ember" : "plain"} className="mt-2.5">{t("compare.wins", { n: score[i], total: table.length })}</Chip>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((r) => (
                  <tr key={r.key} className="border-t border-line">
                    <th scope="row" className="sticky start-0 z-10 bg-white px-4 py-3.5 text-start text-sm font-medium text-muted sm:px-5 sm:text-[15px]">{t(r.key)}</th>
                    {r.values.map((v, i) => (
                      <td key={cols[i].l.id} className="px-2 py-1.5 sm:px-3">
                        <span className={cx("flex min-h-10 items-center justify-between gap-2 rounded-xl px-2 text-[15px] sm:text-[17px]", r.wins[i] ? "bg-royal-soft font-bold text-royal-deep" : "font-medium")}>
                          <bdi>{v === null ? <span className="text-sm text-muted">{t("compare.none")}</span> : r.show(v)}</bdi>
                          {r.wins[i] && <span className="inline-flex items-center gap-1 text-xs"><Trophy className="size-4" aria-hidden /><span className="max-md:sr-only">{t("compare.best")}</span></span>}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
