"use client";
import { ArrowRight, ChartNoAxesColumn, FileText, Link2 } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useApp, useData } from "@/lib/app-context";
import { EXAMPLE_REPORTS, HERO_LISTING } from "@/lib/config";
import { calculate } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { AreaCard } from "./area-card";
import { CardGrid, PropertyCard } from "./property-card";
import { ReportStarter } from "./report-starter";
import { Rise, ScoreRing } from "./ui";

const STEPS = [{ key: "hero.step1", icon: Link2 }, { key: "hero.step2", icon: FileText }, { key: "hero.step3", icon: ChartNoAxesColumn }] as const;

function HeroPreview() {
  const { t, locale, money, pct } = useApp();
  const { find, areaOf } = useData();
  const l = find(HERO_LISTING);
  const m = l && calculate(l, areaOf(l));
  if (!l || !m) return null;
  const float = (delay: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] as const } });
  return (
    <div className="relative mx-auto hidden h-[340px] w-full max-w-[400px] xl:block">
      <motion.div {...float(0.1)} className="absolute end-0 top-0 h-[250px] w-[330px] overflow-hidden rounded-card border-4 border-white/90">
        <Image src={l.photos[0]} alt="" fill sizes="330px" priority className="object-cover" />
      </motion.div>
      <motion.div {...float(0.25)} className="absolute start-0 top-[150px] flex items-center gap-4 rounded-card bg-white p-4 text-ink shadow-lift">
        <ScoreRing score={m.score} size={76} stroke={7} />
        <div><p className="text-sm text-muted">{t("report.overall")}</p><p className="max-w-32 leading-tight font-bold">{l.areaLabel[locale]}</p></div>
      </motion.div>
      <motion.div {...float(0.4)} className="absolute end-4 bottom-0 flex gap-7 rounded-card bg-white px-6 py-4 text-ink shadow-lift">
        <div><p className="text-sm text-muted">{t("report.ppsf")}</p><p className="text-xl font-bold">{money(m.ppsf)}</p></div>
        <div><p className="text-sm text-muted">{t("trends.yield")}</p><p className="text-xl font-bold">{pct(m.longTerm.grossYieldPct)}</p></div>
      </motion.div>
    </div>
  );
}

const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-royal hover:underline">{children}<ArrowRight className="flip-rtl size-4" aria-hidden /></Link>
);

export function HomeView() {
  const { t } = useApp();
  const { find, areas } = useData();
  const { reports } = useStore();
  const mine = reports.flatMap((r) => { const l = find(r.id); return l ? [l] : []; }).slice(0, 4);
  const cards = mine.length ? mine : EXAMPLE_REPORTS.flatMap((id) => { const l = find(id); return l ? [l] : []; });
  const snapshot = ["saadiyat", "yas", "dubai-marina", "jvc"].flatMap((id) => areas.find((a) => a.id === id) ?? []);
  return (
    <div className="space-y-12">
      <section className="hero-gradient grid items-center gap-10 rounded-[32px] p-6 text-white sm:p-10 xl:grid-cols-[1.25fr_1fr] xl:p-12">
        <div className="min-w-0">
          <h1 className="max-w-[16ch] text-[34px] leading-[1.08] font-bold tracking-tight sm:text-5xl">{t("hero.title")}</h1>
          <p className="mt-4 max-w-[46ch] text-lg text-white">{t("hero.sub")}</p>
          <div className="mt-7 max-w-xl"><ReportStarter onDark /></div>
          <ol className="mt-7 flex flex-wrap items-center gap-2">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex items-center gap-2">
                {i > 0 && <ArrowRight className="flip-rtl hidden size-4 sm:block" aria-hidden />}
                <span className="inline-flex items-center gap-2 rounded-full bg-royal-deep/45 px-3.5 py-2 text-sm font-medium"><s.icon className="size-4" aria-hidden />{t(s.key)}</span>
              </li>
            ))}
          </ol>
        </div>
        <HeroPreview />
      </section>

      <section aria-labelledby="searches">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div><h2 id="searches" className="text-2xl font-bold tracking-tight">{t("home.searches")}</h2>{!mine.length && <p className="mt-1 text-muted">{t("home.exampleNote")}</p>}</div>
          <More href="/reports">{t("home.goReports")}</More>
        </div>
        <CardGrid four>{cards.map((l, i) => <Rise key={l.id} i={i}><PropertyCard listing={l} /></Rise>)}</CardGrid>
      </section>

      <section aria-labelledby="market">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div><h2 id="market" className="text-2xl font-bold tracking-tight">{t("home.marketTitle")}</h2><p className="mt-1 text-muted">{t("label.indicative")}</p></div>
          <More href="/trends">{t("home.goTrends")}</More>
        </div>
        <CardGrid four>{snapshot.map((a, i) => <Rise key={a.id} i={i}><AreaCard area={a} segment="apartment" /></Rise>)}</CardGrid>
      </section>
    </div>
  );
}
