"use client";
import { Bell, ChartNoAxesColumn, CircleHelp, FileText, Heart, House, LogOut, Plus, Scale, Search, Settings, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { useApp, useData, type MessageKey } from "@/lib/app-context";
import { useStore } from "@/lib/store";
import type { Currency } from "@/lib/types";
import { ReportStarter } from "./report-starter";
import { Button, Popover, Segmented, cx } from "./ui";

const MAIN = [
  { href: "/", key: "nav.home", icon: House },
  { href: "/reports", key: "nav.reports", icon: FileText },
  { href: "/compare", key: "nav.compare", icon: Scale },
  { href: "/favourites", key: "nav.favourites", icon: Heart },
  { href: "/trends", key: "nav.trends", icon: ChartNoAxesColumn },
] as const;
const MORE = [
  { href: "/settings", key: "nav.settings", icon: Settings },
  { href: "/help", key: "nav.help", icon: CircleHelp },
] as const;

function useNav() {
  const path = usePathname();
  const router = useRouter();
  return {
    isActive: (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/reports" && path.startsWith("/report/"))),
    logout: async () => {
      await fetch("/api/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    },
  };
}

export function LogoLink({ className }: { className?: string }) {
  const { t } = useApp();
  return (
    <Link href="/" className={cx("inline-flex items-center", className)} aria-label={`Impala Real Estate · ${t("nav.home")}`}>
      <Image src="/brand/logo.svg" alt="" width={402} height={434} priority className="h-24 w-auto" unoptimized />
    </Link>
  );
}

function Sidebar() {
  const { t } = useApp();
  const { isActive, logout } = useNav();
  const { compare } = useStore();
  const item = "flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-[15px] font-medium transition-colors";
  const link = (n: { href: string; key: MessageKey; icon: typeof House }) => {
    const on = isActive(n.href);
    return (
      <li key={n.href}>
        <Link href={n.href} aria-current={on ? "page" : undefined} className={cx(item, on ? "bg-royal text-white" : "text-ink hover:bg-sand")}>
          <n.icon className="size-5" strokeWidth={on ? 2.2 : 1.8} aria-hidden />
          {t(n.key)}
          {n.href === "/compare" && compare.length > 0 && (
            <span className={cx("ms-auto grid size-6 place-items-center rounded-full text-xs font-bold", on ? "bg-white text-royal" : "bg-royal-soft text-royal-deep")}>{compare.length}</span>
          )}
        </Link>
      </li>
    );
  };
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-e border-line bg-white px-4 py-7 lg:flex print:hidden">
      <LogoLink className="self-center" />
      <nav aria-label={t("nav.main")} className="mt-9 flex flex-1 flex-col">
        <ul className="space-y-1">{MAIN.map(link)}</ul>
        <ul className="mt-auto space-y-1 border-t border-line pt-4">
          {MORE.map(link)}
          <li><button type="button" onClick={logout} className={cx(item, "text-ink hover:bg-sand")}><LogOut className="flip-rtl size-5" strokeWidth={1.8} aria-hidden />{t("nav.logout")}</button></li>
        </ul>
      </nav>
    </aside>
  );
}

function BottomNav() {
  const { t } = useApp();
  const { isActive } = useNav();
  return (
    <nav aria-label={t("nav.main")} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {MAIN.map((n) => {
          const on = isActive(n.href);
          return (
            <li key={n.href}>
              <Link href={n.href} aria-current={on ? "page" : undefined} className={cx("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium", on ? "text-royal" : "text-muted")}>
                <span className={cx("grid h-7 w-12 place-items-center rounded-full", on && "bg-royal-soft")}><n.icon className="size-5" aria-hidden /></span>
                {t(n.key === "nav.trends" ? "nav.trendsShort" : n.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SearchBox({ className }: { className?: string }) {
  const { t, locale } = useApp();
  const { samples, areas } = useData();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const term = q.trim().toLowerCase();
  const match = (...s: string[]) => s.some((x) => x.toLowerCase().includes(term));
  const hits = term ? [
    ...samples.filter((l) => match(l.title.en, l.title.ar, l.areaLabel.en, l.areaLabel.ar, l.id)).slice(0, 5)
      .map((l) => ({ href: `/report/${l.id}`, title: l.title[locale], sub: l.areaLabel[locale] })),
    ...areas.filter((a) => match(a.name.en, a.name.ar, ...a.aliases)).slice(0, 3)
      .map((a) => ({ href: `/trends?area=${a.id}`, title: a.name[locale], sub: t("nav.trends") })),
  ] : [];
  return (
    <div ref={box} className={cx("relative", className)}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setQ(""); }}
      onKeyDown={(e) => { if (e.key === "Escape") setQ(""); }}>
      <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("top.search")} placeholder={t("top.search")}
        className="h-12 w-full rounded-full border border-field bg-white ps-12 pe-4 text-[15px] placeholder:text-muted" />
      {term && (
        <div className="card absolute inset-x-0 top-[calc(100%+8px)] z-50 p-2 shadow-lift">
          {hits.length ? (
            <ul>{hits.map((h) => (
              <li key={h.href}><Link href={h.href} onClick={() => setQ("")} className="block rounded-2xl px-4 py-2.5 hover:bg-cream">
                <span className="block font-semibold">{h.title}</span><span className="text-sm text-muted">{h.sub}</span>
              </Link></li>
            ))}</ul>
          ) : <p className="px-4 py-3 text-sm text-muted" role="status">{t("top.noResults")}</p>}
        </div>
      )}
    </div>
  );
}

const round = "grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white hover:border-ink/30";

function TopBar({ onGetReport }: { onGetReport: () => void }) {
  const { t, locale, setLocale, currency, setCurrency } = useApp();
  const { find } = useData();
  const { reports } = useStore();
  const { logout } = useNav();
  const recent = reports.slice(0, 5).flatMap((r) => { const l = find(r.id); return l ? [l] : []; });
  return (
    <header className="flex flex-wrap items-center gap-2.5 px-4 pt-4 sm:px-6 lg:px-9 lg:pt-7 print:hidden">
      <Link href="/" aria-label={`Impala Real Estate · ${t("nav.home")}`} className="me-auto lg:hidden">
        <Image src="/brand/mark.svg" alt="" width={200} height={280} className="h-11 w-auto" unoptimized priority />
      </Link>
      <SearchBox className="order-last w-full lg:order-none lg:me-auto lg:w-80 xl:w-96" />
      <Segmented<Currency> label={t("top.switchCurrency")} value={currency} onChange={setCurrency}
        options={[{ value: "AED", label: "AED" }, { value: "USD", label: "USD" }]} className="max-sm:hidden" />
      <button type="button" lang={locale === "ar" ? "en" : "ar"} aria-label={`${t("top.languageName")}: ${t("top.switchLanguage")}`} onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
        className="min-h-11 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-ink/30">{t("top.languageName")}</button>
      <Popover label={t("top.notifications")} buttonClass={cx(round, "relative")} className="w-72"
        trigger={<><Bell className="size-5" aria-hidden />{recent.length > 0 && <span className="absolute end-2.5 top-2.5 size-2.5 rounded-full border-2 border-white bg-ember" />}</>}>
        {(close) => recent.length ? (
          <ul>{recent.map((l) => (
            <li key={l.id}><Link href={`/report/${l.id}`} onClick={close} className="block rounded-2xl px-4 py-2.5 hover:bg-cream">
              <span className="block text-sm text-muted">{t("top.reportReady")}</span><span className="block truncate font-semibold" dir="auto">{l.title[locale]}</span>
            </Link></li>
          ))}</ul>
        ) : <p className="px-4 py-3 text-sm text-muted">{t("top.noNotifications")}</p>}
      </Popover>
      <Popover label={`DU: ${t("top.account")}`} className="w-60" buttonClass="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-white" trigger={<span aria-hidden>DU</span>}>
        {(close) => (
          <div>
            <p className="px-4 pt-2 pb-3"><span className="block font-semibold">{t("top.demoUser")}</span><span className="text-sm text-muted" dir="ltr">demo@impala.app</span></p>
            <div className="px-3 pb-2 sm:hidden"><Segmented<Currency> label={t("top.switchCurrency")} value={currency} onChange={setCurrency} options={[{ value: "AED", label: "AED" }, { value: "USD", label: "USD" }]} /></div>
            {MORE.map((n) => <Link key={n.href} href={n.href} onClick={close} className="flex min-h-11 items-center gap-3 rounded-2xl px-4 hover:bg-cream"><n.icon className="size-5" aria-hidden />{t(n.key)}</Link>)}
            <button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 hover:bg-cream"><LogOut className="flip-rtl size-5" aria-hidden />{t("nav.logout")}</button>
          </div>
        )}
      </Popover>
      <Button onClick={onGetReport} className="max-md:hidden">{t("top.getReport")}</Button>
      <Button onClick={onGetReport} aria-label={t("top.getReport")} className="w-11 px-0! md:hidden"><Plus className="size-5" aria-hidden /></Button>
    </header>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0);
  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4">{t("app.skip")}</a>
      <Sidebar />
      <div className="min-w-0 flex-1">
        <TopBar onGetReport={() => { setN(n + 1); dialog.current?.showModal(); }} />
        <main id="main" tabIndex={-1} className="mx-auto max-w-[1320px] px-4 pt-6 pb-28 outline-none sm:px-6 lg:px-9 lg:pt-8 lg:pb-14 print:max-w-none print:p-0">{children}</main>
      </div>
      <BottomNav />
      <dialog ref={dialog} aria-labelledby="gr-title" onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="w-[min(640px,calc(100vw-32px))] rounded-card bg-white p-0 shadow-lift print:hidden">
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div><h2 id="gr-title" className="text-2xl font-bold tracking-tight">{t("dialog.title")}</h2><p className="mt-1 text-muted">{t("dialog.sub")}</p></div>
            <button type="button" aria-label={t("dialog.close")} onClick={() => dialog.current?.close()} className={round}><X className="size-5" aria-hidden /></button>
          </div>
          <ReportStarter key={n} onDone={() => dialog.current?.close()} />
        </div>
      </dialog>
    </div>
  );
}
