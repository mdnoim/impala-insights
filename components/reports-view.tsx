"use client";
import { ArrowRight, FileText, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useApp, useData } from "@/lib/app-context";
import { calculate } from "@/lib/metrics";
import { store, useHydrated, useStore } from "@/lib/store";
import { ReportStarter } from "./report-starter";
import { Chip, EmptyState, PageHead, Rise, ScoreRing } from "./ui";

export function ReportsView() {
  const { t, locale, money } = useApp();
  const { find, areaOf } = useData();
  const { reports } = useStore();
  const ready = useHydrated();
  const rows = reports.flatMap((r) => { const l = find(r.id); return l ? [{ ...r, l }] : []; });
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <div className="space-y-6">
      <PageHead title={t("reports.title")} sub={t("reports.sub")}><Chip tone="ember">{t("label.indicative")}</Chip></PageHead>
      {!ready ? <div className="skeleton h-28 rounded-card!" /> : rows.length ? (
        <ul className="space-y-3">
          {rows.map(({ id, at, l }, i) => {
            const m = calculate(l, areaOf(l));
            return (
              <li key={id}><Rise i={i} className="card relative flex items-center gap-4 p-3 pe-4 transition-shadow hover:shadow-lift sm:gap-5">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-22 sm:w-32">{l.photos[0] && <Image src={l.photos[0]} alt="" fill sizes="128px" className="object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold"><Link href={`/report/${id}`} className="line-clamp-2 after:absolute after:inset-0 after:rounded-card sm:line-clamp-1"><bdi>{l.title[locale]}</bdi></Link></h2>
                  <p className="truncate text-sm text-muted">{l.areaLabel[locale]} · {t("reports.created", { date: date(at) })}</p>
                  <p className="mt-1 font-bold">{money(l.priceAed)}</p>
                </div>
                <Chip className="max-md:hidden!">{t(l.source === "live" ? "label.live" : "label.sample")}</Chip>
                <ScoreRing score={m?.score ?? null} size={52} />
                <button type="button" onClick={() => store.removeReport(id)} aria-label={`${t("reports.remove")}: ${l.title[locale]}`} className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-sand hover:text-ink"><Trash2 className="size-5" aria-hidden /></button>
                <ArrowRight className="flip-rtl size-5 text-muted max-sm:hidden" aria-hidden />
              </Rise></li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={<FileText className="size-6" aria-hidden />} title={t("reports.empty")} body={t("reports.emptyBody")}>
          <div className="w-full max-w-xl text-start"><ReportStarter /></div>
        </EmptyState>
      )}
    </div>
  );
}
