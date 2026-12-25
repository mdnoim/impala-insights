"use client";
import { Heart } from "lucide-react";
import { useApp, useData } from "@/lib/app-context";
import { useHydrated, useStore } from "@/lib/store";
import { CardGrid, PropertyCard } from "./property-card";
import { EmptyState, PageHead, Rise } from "./ui";

export function FavouritesView() {
  const { t } = useApp();
  const { find, samples } = useData();
  const { favourites } = useStore();
  const ready = useHydrated();
  const saved = favourites.flatMap((id) => find(id) ?? []);
  return (
    <div className="space-y-6">
      <PageHead title={t("fav.title")} sub={t("fav.sub")} />
      {!ready ? <div className="skeleton h-72 rounded-card!" /> : saved.length
        ? <CardGrid>{saved.map((l, i) => <Rise key={l.id} i={i}><PropertyCard listing={l} /></Rise>)}</CardGrid>
        : <>
          <EmptyState icon={<Heart className="size-6" aria-hidden />} title={t("fav.empty")} body={t("fav.emptyBody")} />
          <h2 className="pt-4 text-2xl font-bold tracking-tight">{t("fav.browse")}</h2>
          <CardGrid>{samples.filter((_, i) => i % 4 === 2).map((l, i) => <Rise key={l.id} i={i}><PropertyCard listing={l} /></Rise>)}</CardGrid>
        </>}
    </div>
  );
}
