"use client";
import { BedDouble, Heart, MapPin, Maximize, Scale } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useApp, useData } from "@/lib/app-context";
import { calculate } from "@/lib/metrics";
import { store, useStore } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { toast } from "./toast";
import { Chip, ScoreRing, cx } from "./ui";

export function DeltaChip({ pct }: { pct: number }) {
  const { t, pct: fmt } = useApp();
  if (Math.abs(pct) < 1) return <Chip>{t("card.atArea")}</Chip>;
  return <Chip tone={pct < 0 ? "good" : "ember"}><span aria-hidden>{pct < 0 ? "↓" : "↑"}</span>{t(pct < 0 ? "card.belowArea" : "card.aboveArea", { pct: fmt(Math.abs(pct)) })}</Chip>;
}

export function useBeds() {
  const { t } = useApp();
  return (l: Listing) => (l.beds === 0 ? t("unit.studio") : t("unit.beds", { n: l.beds }));
}

export function PropertyCard({ listing: l }: { listing: Listing }) {
  const { t, locale, money, num } = useApp();
  const { areaOf } = useData();
  const { favourites, compare } = useStore();
  const beds = useBeds();
  const m = calculate(l, areaOf(l));
  const fav = favourites.includes(l.id);
  const cmp = compare.includes(l.id);
  const action = "relative z-10 grid size-11 place-items-center rounded-full bg-white/95 shadow-[0_2px_8px_rgb(17_17_17/0.14)] transition-colors";
  return (
    <article className="card group relative flex h-full flex-col p-3 transition-shadow hover:shadow-lift focus-within:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-sand">
        {l.photos[0] && <Image src={l.photos[0]} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 300px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />}
        <span className="absolute start-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold">{t(l.source === "live" ? "label.live" : "label.sample")}</span>
        <div className="absolute end-3 top-3 flex flex-col gap-2">
          <button type="button" aria-pressed={fav} aria-label={`${t(fav ? "card.unsave" : "card.save")}: ${l.title[locale]}`} onClick={() => store.toggleFavourite(l.id)} className={action}>
            <Heart className={cx("size-5", fav ? "fill-ember text-ember-ink" : "text-ink")} aria-hidden />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="leading-snug font-bold" dir="auto">
              <Link href={`/report/${l.id}`} className="line-clamp-2 after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-royal">{l.title[locale]}</Link>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin className="size-4 shrink-0" aria-hidden /><span className="truncate">{l.areaLabel[locale]}</span></p>
          </div>
          <ScoreRing score={m?.score ?? null} size={52} />
        </div>
        <p className="mt-3 text-xl font-bold tracking-tight">{money(l.priceAed)}</p>
        <p className="mt-1 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5"><BedDouble className="size-4" aria-hidden />{beds(l)}</span>
          <span className="inline-flex items-center gap-1.5"><Maximize className="size-4" aria-hidden />{t("unit.sqft", { n: num(l.sqft) })}</span>
        </p>
        <div className="mt-auto flex min-h-10 items-center justify-between gap-2">
          {m ? <DeltaChip pct={m.vsAreaPct} /> : <span />}
          <button type="button" aria-pressed={cmp} aria-label={`${t(cmp ? "card.uncompare" : "card.compare")}: ${l.title[locale]}`} title={t(cmp ? "card.uncompare" : "card.compare")}
            onClick={() => { if (!store.toggleCompare(l.id)) toast(t("compare.full")); }}
            className={cx("relative z-10 grid size-10 shrink-0 place-items-center rounded-full border transition-colors", cmp ? "border-royal bg-royal text-white" : "border-line hover:border-ink/40")}>
            <Scale className="size-4.5" aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}

export const CardGrid = ({ four, children }: { four?: boolean; children: React.ReactNode }) => (
  <div className={cx("grid gap-5 sm:grid-cols-2", four ? "xl:grid-cols-4" : "xl:grid-cols-3")}>{children}</div>
);
