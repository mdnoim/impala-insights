"use client";
import {
  Building2, CalendarDays, Bath, BedDouble, Check, ChevronLeft, ChevronRight, ExternalLink, FileDown, GraduationCap, Heart, Landmark,
  MapPin, Maximize, MessageCircle, Moon, Plane, Scale, ShoppingBag, Sparkles, Stethoscope, TrainFront, TreePine, TriangleAlert, Trophy,
  TrendingUp, Umbrella, FerrisWheel, LoaderCircle, SearchX, Info,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useApp, useData, type MessageKey } from "@/lib/app-context";
import { WHATSAPP_NUMBER } from "@/lib/config";
import { LIVE_ID } from "@/lib/link";
import { calculate, riskKeys, pricePerSqft, SCORE_WEIGHTS, segmentOf, type Metrics, type ScorePart } from "@/lib/metrics";
import { store, useStore, type AiText } from "@/lib/store";
import type { AmenityType, Area, Listing } from "@/lib/types";
import { AskPanel } from "./ask-panel";
import { AreaBars, HistoryChart, type AreaBar } from "./charts";
import { useBeds } from "./property-card";
import { toast } from "./toast";
import { Button, Chip, EmptyState, LinkButton, Rise, ScoreRing, cx } from "./ui";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------- loading ---------- */

function ReportSkeleton() {
  const { t } = useApp();
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, 2)), 750);
    return () => clearInterval(id);
  }, []);
  return (
    <div aria-busy="true">
      <div role="status" className="card mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
        <p className="text-lg font-bold">{t("gen.title")}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(["gen.step1", "gen.step2", "gen.step3"] as const).map((k, i) => (
            <li key={k} className={cx("flex items-center gap-2", i > step ? "text-muted" : "font-semibold")}>
              {i < step ? <Check className="size-4 text-good" aria-hidden /> : i === step ? <LoaderCircle className="size-4 animate-spin text-royal" aria-hidden /> : <span className="size-4 rounded-full border-2 border-line" />}
              {t(k)}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]" aria-hidden>
        <div className="skeleton h-72 rounded-card! sm:h-[420px]" />
        <div className="card space-y-4 p-6"><div className="skeleton h-7 w-3/4" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-10 w-2/3" /><div className="skeleton h-24 w-full" /><div className="skeleton h-11 w-full" /></div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((i) => <div key={i} className="card space-y-4 p-6"><div className="skeleton h-4 w-1/2" /><div className="skeleton h-9 w-3/4" /><div className="skeleton h-4 w-full" /></div>)}
      </div>
    </div>
  );
}

/* ---------- pieces ---------- */

function Gallery({ listing }: { listing: Listing }) {
  const { t, locale } = useApp();
  const [i, setI] = useState(0);
  const photos = listing.photos;
  const go = (d: number) => setI((i + d + photos.length) % photos.length);
  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow-lift hover:bg-white print:hidden";
  if (!photos.length) return <div className="card grid min-h-64 place-items-center text-muted"><Building2 className="size-12" aria-hidden /></div>;
  return (
    <section aria-label={t("report.photos")} className="avoid-break flex min-w-0 flex-col gap-3">
      <div className="relative aspect-[3/2] flex-1 overflow-hidden rounded-card bg-sand print:aspect-[16/8]"
        onKeyDown={(e) => { const next = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight"; if (e.key === next) go(1); else if (e.key === "ArrowLeft" || e.key === "ArrowRight") go(-1); }}>
        <AnimatePresence initial={false}>
          <motion.div key={photos[i]} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Image src={photos[i]} alt={`${listing.title[locale]}. ${t("report.photo", { n: i + 1, total: photos.length })}`} fill sizes="(max-width: 1024px) 94vw, 700px" loading="eager" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        {photos.length > 1 && <>
          <button type="button" onClick={() => go(-1)} aria-label={t("report.prev")} className={cx(arrow, "start-4")}><ChevronLeft className="flip-rtl size-5" aria-hidden /></button>
          <button type="button" onClick={() => go(1)} aria-label={t("report.next")} className={cx(arrow, "end-4")}><ChevronRight className="flip-rtl size-5" aria-hidden /></button>
          <span className="absolute end-4 bottom-4 rounded-full bg-black/75 px-3 py-1 text-sm font-medium text-white print:hidden" dir="ltr" aria-live="polite">{i + 1} / {photos.length}</span>
        </>}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-1 print:hidden">
          {photos.map((p, n) => (
            <button key={p} type="button" onClick={() => setI(n)} aria-label={t("report.photo", { n: n + 1, total: photos.length })} aria-current={n === i}
              className={cx("relative h-16 w-22 shrink-0 overflow-hidden rounded-xl transition-opacity", n === i ? "outline-3 outline-royal" : "opacity-75 hover:opacity-100")}>
              <Image src={p} alt="" fill sizes="88px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Actions({ listing }: { listing: Listing }) {
  const { t, locale } = useApp();
  const { favourites, compare } = useStore();
  const fav = favourites.includes(listing.id), cmp = compare.includes(listing.id);
  const message = t("report.agentMessage", { title: listing.title[locale], area: listing.areaLabel[locale], link: listing.url ?? listing.id.toUpperCase() }).trim();
  return (
    <div className="space-y-2.5 print:hidden">
      <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-royal px-5 font-semibold text-white hover:bg-royal-deep"><MessageCircle className="size-5" aria-hidden />{t("report.agent")}</a>
      <div className="grid grid-cols-3 gap-2">
        <Button variant={fav ? "active" : "soft"} aria-pressed={fav} onClick={() => store.toggleFavourite(listing.id)} className="px-2! text-sm!"><Heart className={cx("size-4", fav && "fill-current")} aria-hidden />{t(fav ? "report.saved" : "report.save")}</Button>
        <Button variant={cmp ? "active" : "soft"} aria-pressed={cmp} onClick={() => { if (!store.toggleCompare(listing.id)) toast(t("compare.full")); }} className="px-2! text-sm!"><Scale className="size-4" aria-hidden />{t(cmp ? "report.inCompare" : "report.compare")}</Button>
        <Button variant="soft" onClick={() => window.print()} className="px-2! text-sm!"><FileDown className="size-4" aria-hidden />{t("report.pdf")}</Button>
      </div>
    </div>
  );
}

function AiSummary({ listing }: { listing: Listing }) {
  const { t, locale } = useApp();
  const { summaries } = useStore();
  const saved = summaries[`${listing.id}:${locale}`];
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (saved) return;
    const ctl = new AbortController();
    fetch("/api/analyze", { method: "POST", signal: ctl.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ id: listing.id, mode: "summary", locale }) })
      .then((r) => (r.ok ? (r.json() as Promise<AiText>) : Promise.reject(new Error(String(r.status)))))
      .then((s) => { setFailed(false); store.saveSummary(listing.id, locale, s); })
      .catch(() => { if (!ctl.signal.aborted) setFailed(true); });
    return () => ctl.abort();
  }, [saved, listing.id, locale]);
  return (
    <section className="card avoid-break p-6" aria-labelledby="ai-summary">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="grid size-9 place-items-center rounded-full bg-royal-soft text-royal"><Sparkles className="size-4.5" aria-hidden /></span>
        <h2 id="ai-summary" className="text-lg font-bold">{t("report.summary")}</h2>
        {saved && <Chip>{t(saved.by === "claude" ? "report.byClaude" : "report.byDemo")}</Chip>}
      </div>
      <div aria-live="polite" className="mt-4">
        {saved ? <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[80ch] text-[17px] leading-relaxed">{saved.text}</motion.p>
          : failed ? <p className="text-muted">{t("ask.error")}</p>
          : <div className="space-y-2.5"><span className="sr-only">{t("report.summaryLoading")}</span><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-11/12" /><div className="skeleton h-4 w-2/3" /></div>}
      </div>
    </section>
  );
}

const Metric = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <section className="card avoid-break flex h-full flex-col p-6">
    <h2 className="flex items-center gap-2.5 text-[15px] font-medium text-muted"><span className="text-royal">{icon}</span>{title}</h2>
    {children}
  </section>
);
const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 py-1.5 text-[15px]"><dt className="text-muted">{label}</dt><dd className="font-semibold"><bdi>{value}</bdi></dd></div>
);

function ScoreCard({ m }: { m: Metrics }) {
  const { t, pct } = useApp();
  const verdict = m.score >= 7.5 ? "high" : m.score >= 6 ? "mid" : "low";
  return (
    <section className="card avoid-break flex h-full flex-col p-6" aria-labelledby="score">
      <div className="flex items-center gap-6">
        <ScoreRing score={m.score} size={128} stroke={11} big />
        <div><h2 id="score" className="text-[15px] font-medium text-muted">{t("report.overall")}</h2><p className="mt-1 text-xl leading-tight font-bold">{t(`report.verdict.${verdict}`)}</p></div>
      </div>
      <h3 className="mt-6 mb-3 text-sm font-semibold">{t("report.scoreHow")}</h3>
      <ul className="flex flex-1 flex-col justify-between gap-3">
        {(Object.keys(SCORE_WEIGHTS) as ScorePart[]).map((k) => (
          <li key={k}>
            <div className="flex items-baseline justify-between gap-3 text-sm"><span>{t(`report.part.${k}`)} <span className="text-muted">({t("report.weight", { pct: pct(SCORE_WEIGHTS[k] * 100) })})</span></span><b>{m.parts[k].toFixed(1)}</b></div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-royal-soft"><motion.div className="h-full rounded-full bg-royal" initial={{ width: 0 }} animate={{ width: `${m.parts[k] * 10}%` }} transition={{ duration: 0.7, delay: 0.2 }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const AMENITY_ICON: Record<AmenityType, typeof ShoppingBag> = {
  mall: ShoppingBag, school: GraduationCap, business: Building2, park: TreePine, hospital: Stethoscope, airport: Plane,
  leisure: FerrisWheel, beach: Umbrella, golf: Trophy, culture: Landmark, metro: TrainFront,
};

/* ---------- report ---------- */

function MetricCards({ m }: { m: Metrics }) {
  const { t, money, pct } = useApp();
  const near = Math.abs(m.vsAreaPct) < 1;
  return (
    <>
      <Metric title={t("report.ppsf")} icon={<Maximize className="size-5" aria-hidden />}>
        <p className="mt-3 text-[34px] leading-none font-bold tracking-tight">{money(m.ppsf)}</p>
        <div className="mt-4"><Chip tone={near ? "plain" : m.vsAreaPct < 0 ? "good" : "ember"}>{!near && <span aria-hidden>{m.vsAreaPct < 0 ? "↓" : "↑"}</span>}{near ? t("report.equal") : t(m.vsAreaPct < 0 ? "report.below" : "report.above", { pct: pct(Math.abs(m.vsAreaPct)) })}</Chip></div>
        <dl className="mt-auto pt-4"><Row label={t("report.areaAverage")} value={money(m.areaPpsf)} /></dl>
      </Metric>
      <Metric title={t("report.longTerm")} icon={<CalendarDays className="size-5" aria-hidden />}>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-[34px] leading-none font-bold tracking-tight">{pct(m.longTerm.grossYieldPct)}<span className="text-base font-normal tracking-normal text-muted">{t("report.gross")}</span></p>
        <div className="mt-4"><Chip tone="royal">{t("report.netYield", { pct: pct(m.longTerm.netYieldPct) })}</Chip></div>
        <dl className="mt-auto pt-4"><Row label={t("report.yearlyIncome")} value={money(m.longTerm.yearlyRent)} /></dl>
      </Metric>
      <Metric title={t("report.shortTerm")} icon={<Moon className="size-5" aria-hidden />}>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-[34px] leading-none font-bold tracking-tight">{money(m.shortTerm.nightly)}<span className="text-base font-normal tracking-normal text-muted">{t("unit.perNight")}</span></p>
        <p className="mt-2 text-sm text-muted">{t("report.afterCosts", { amount: money(m.shortTerm.yearlyNet) })}</p>
        <dl className="mt-auto pt-4"><Row label={t("report.occupancy")} value={pct(m.shortTerm.occupancyPct)} /><Row label={t("report.yearlyIncome")} value={money(m.shortTerm.yearlyGross)} /></dl>
      </Metric>
      <Metric title={t("report.roi")} icon={<TrendingUp className="size-5" aria-hidden />}>
        <p className="mt-3 text-[34px] leading-none font-bold tracking-tight">{pct(m.roi.totalPct)}</p>
        <p className="mt-2 text-sm text-muted">{t("report.roiSub")}</p>
        <dl className="mt-auto pt-3">
          <Row label={t("report.roiGrowth")} value={money(m.roi.growth, { compact: true })} />
          <Row label={t("report.roiRent")} value={money(m.roi.netRent, { compact: true })} />
          <Row label={t("report.roiCosts")} value={money(-m.roi.costs, { compact: true })} />
        </dl>
        <p className="mt-1 text-sm text-muted">{t("report.roiAssume", { pct: pct(m.roi.growthPct) })}</p>
      </Metric>
    </>
  );
}

function Report({ listing: l }: { listing: Listing }) {
  const { t, locale, money, num } = useApp();
  const { areas, areaOf } = useData();
  const beds = useBeds();
  const area: Area | undefined = areaOf(l);
  const m = calculate(l, area);
  const segment = segmentOf(l);
  const minutes = new Intl.NumberFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en", { style: "unit", unit: "minute", unitDisplay: locale === "ar" ? "long" : "short" });
  const facts = [
    { icon: BedDouble, text: beds(l) },
    ...(l.baths ? [{ icon: Bath, text: t("unit.baths", { n: l.baths }) }] : []),
    { icon: Maximize, text: t("unit.sqft", { n: num(l.sqft) }) },
    { icon: Building2, text: t(`type.${l.type}`) },
    ...(l.yearBuilt ? [{ icon: CalendarDays, text: t("report.builtIn", { year: l.yearBuilt }) }] : []),
  ];
  const bars: AreaBar[] = area && m ? [
    { name: t("report.thisProperty"), ppsf: m.ppsf, kind: "property" as const },
    ...areas.filter((a) => a.city === l.city).sort((a, b) => (a.id === area.id ? -1 : b.id === area.id ? 1 : b.avgPpsf[segment] - a.avgPpsf[segment]))
      .map((a) => ({ name: a.name[locale], ppsf: a.avgPpsf[segment], kind: a.id === area.id ? ("area" as const) : ("other" as const) })),
  ] : [];
  const risks = m && area ? [...riskKeys(l, m, area).map((k) => t(`risk.${k}`)), area.riskNote[locale], t("risk.shortTermRules")] : [];

  const disclaimer = <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-muted">{t("report.disclaimer")} {l.source === "live" && t("report.disclaimerLive")}</p>;

  return (
    <article className="space-y-5">
      <div className="hidden items-center justify-between border-b border-line pb-4 print:flex">
        <Image src="/brand/logo.svg" alt="Impala Real Estate" width={402} height={434} className="h-20 w-auto" unoptimized loading="eager" />
        <p className="text-end"><b className="block text-lg">{t("app.name")}</b>{t("label.indicative")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="ember"><Info className="size-4" aria-hidden />{t("label.indicative")}</Chip>
        <Chip tone={l.source === "live" ? "royal" : "plain"}>{t(l.source === "live" ? "label.live" : "label.sample")}</Chip>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] print:block print:space-y-4">
        <Gallery listing={l} />
        <div className="card flex flex-col p-6 sm:p-7">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight"><bdi>{l.title[locale]}</bdi></h1>
          <p className="mt-2 flex items-center gap-1.5 text-muted"><MapPin className="size-4.5" aria-hidden />{l.areaLabel[locale]}{l.city !== "other" && <> · {t(`city.${l.city}`)}</>}</p>
          <p className="mt-6 text-sm text-muted">{t("report.asking")}</p>
          <p className="text-[38px] leading-tight font-bold tracking-tight">{money(l.priceAed)}</p>
          <ul className="my-6 flex flex-wrap gap-2">{facts.map((f) => <li key={f.text}><Chip className="px-3.5! py-1.5! text-sm!"><f.icon className="size-4" aria-hidden />{f.text}</Chip></li>)}</ul>
          <div className="mt-auto"><Actions listing={l} /></div>
          {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-1.5 self-center text-sm font-semibold text-royal hover:underline print:hidden">{t("report.original")}<ExternalLink className="size-4" aria-hidden /></a>}
        </div>
      </div>

      <AiSummary listing={l} />

      {!m || !area ? (
        <section className="card p-6">
          <h2 className="text-lg font-bold">{t("report.noBenchmark")}</h2>
          <p className="mt-1 max-w-[70ch] text-muted">{t("report.noBenchmarkBody", { area: l.areaLabel[locale] })}</p>
          <dl className="mt-3 max-w-sm"><Row label={t("report.ppsf")} value={money(pricePerSqft(l))} /></dl>
        </section>
      ) : <>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] print:block print:space-y-4">
          <Rise className="h-full"><ScoreCard m={m} /></Rise>
          <div className="grid gap-5 sm:grid-cols-2 print:grid-cols-2"><MetricCards m={m} /></div>
        </div>
        <div className="grid gap-5 xl:grid-cols-2 print:block print:space-y-4">
          <HistoryChart points={area.history[segment]} propertyPpsf={m.ppsf} areaName={area.name[locale]} />
          <AreaBars bars={bars} city={t(`city.${l.city}`)} />
        </div>
        <div className="grid gap-5 xl:grid-cols-2 print:block print:space-y-4">
          <section className="card avoid-break p-6">
            <h2 className="text-lg font-bold">{t("report.amenities")}</h2><p className="mt-0.5 text-sm text-muted">{t("report.amenitiesSub", { area: area.name[locale] })}</p>
            <ul className="mt-4 divide-y divide-line">{area.amenities.map((a) => { const I = AMENITY_ICON[a.type]; return (
              <li key={a.name.en} className="flex items-center gap-3 py-2.5"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-royal-soft text-royal"><I className="size-4.5" aria-hidden /></span><span className="min-w-0 flex-1">{a.name[locale]}</span><b className="whitespace-nowrap">{minutes.format(a.minutes)}</b></li>); })}</ul>
          </section>
          <section className="card avoid-break flex flex-col p-6">
            <h2 className="text-lg font-bold">{t("report.risks")}</h2>
            <ul className="mt-4 space-y-3.5">{risks.map((r) => <li key={r} className="flex gap-3"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-ember-ink" aria-hidden /><span className="max-w-[60ch]">{r}</span></li>)}</ul>
            <div className="mt-auto pt-6">{disclaimer}</div>
          </section>
        </div>
      </>}

      <AskPanel key={locale} listing={l} />
      {!m && disclaimer}
    </article>
  );
}

export function ReportView({ id }: { id: string }) {
  const { t } = useApp();
  const { find } = useData();
  const listing = find(id);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<MessageKey>("link.notFound");
  const [attempt, setAttempt] = useState(0);
  const known = useRef(listing);
  useEffect(() => { known.current = listing; }, [listing]);

  useEffect(() => {
    let off = false;
    (async () => {
      const pause = wait(store.hasReport(id) ? 250 : 2200);
      let l = known.current;
      let code = "notFound";
      if (!l && LIVE_ID.test(id)) {
        try {
          const res = await fetch("/api/resolve-link", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
          const data = (await res.json()) as { listing?: Listing; error?: string };
          l = data.listing;
          code = data.error ?? code;
        } catch { code = "unreachable"; }
      }
      if (l) await pause;
      if (off) return;
      if (l) { if (l.source === "live") store.saveLive(l); store.addReport(id); setPhase("ready"); }
      else { setError(`link.${code}` as MessageKey); setPhase("error"); }
    })();
    return () => { off = true; };
  }, [id, attempt]);

  if (phase === "error") return (
    <EmptyState icon={<SearchX className="size-6" aria-hidden />} title={t("report.errorTitle")} body={t(error)}>
      {error === "link.unreachable" && <Button onClick={() => { setPhase("loading"); setAttempt(attempt + 1); }}>{t("report.retry")}</Button>}
      <LinkButton href="/" variant="soft">{t("report.errorBack")}</LinkButton>
    </EmptyState>
  );
  if (phase === "loading" || !listing) return <ReportSkeleton />;
  return <Report listing={listing} />;
}
