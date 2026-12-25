"use client";
import { MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";
import { AED_PER_USD, COOKIE } from "./config";
import type { Area, Currency, Listing, Locale } from "./types";
import { useStore } from "./store";

const DICT: Record<Locale, Record<string, string>> = { en, ar };
export type MessageKey = keyof typeof en;
type Vars = Record<string, string | number>;

interface AppValue {
  locale: Locale;
  currency: Currency;
  setLocale: (l: Locale) => void;
  setCurrency: (c: Currency) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  /** Formats an AED amount in the chosen currency. */
  money: (aed: number, opts?: { compact?: boolean }) => string;
  num: (n: number) => string;
  pct: (n: number) => string;
}

const Ctx = createContext<AppValue | null>(null);
const remember = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
};

export function AppProvider({ locale: l0, currency: c0, children }: { locale: Locale; currency: Currency; children: ReactNode }) {
  const [locale, setL] = useState(l0);
  const [currency, setC] = useState(c0);

  const setLocale = useCallback((l: Locale) => {
    setL(l);
    remember(COOKIE.locale, l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  }, []);
  const setCurrency = useCallback((c: Currency) => { setC(c); remember(COOKIE.currency, c); }, []);

  const value = useMemo<AppValue>(() => {
    const t: AppValue["t"] = (key, vars) => {
      let s = DICT[locale][key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    };
    const num = (n: number) => Math.round(n).toLocaleString("en-US");
    const money: AppValue["money"] = (aed, opts) => {
      const n = currency === "USD" ? aed / AED_PER_USD : aed;
      const abs = Math.abs(n);
      const body = opts?.compact && abs >= 10_000
        ? abs >= 1_000_000 ? `${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2).replace(/\.?0+$/, "")}M` : `${Math.round(abs / 1000)}K`
        : num(abs);
      const sign = n < 0 ? "−" : "";
      if (currency === "USD") return `${sign}$${body}`;
      return locale === "ar" ? `${sign}${body} د.إ` : `${sign}AED ${body}`;
    };
    const pct = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n).toFixed(1).replace(/\.0$/, "")}%`;
    return { locale, currency, setLocale, setCurrency, t, money, num, pct };
  }, [locale, currency, setLocale, setCurrency]);

  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export function useApp(): AppValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp needs AppProvider");
  return v;
}

const DataCtx = createContext<{ areas: Area[]; samples: Listing[] } | null>(null);

export function DataProvider({ areas, samples, children }: { areas: Area[]; samples: Listing[]; children: ReactNode }) {
  const value = useMemo(() => ({ areas, samples }), [areas, samples]);
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

/** Areas, sample listings, and lookups that also cover live listings already opened. */
export function useData() {
  const v = useContext(DataCtx);
  if (!v) throw new Error("useData needs DataProvider");
  const { live } = useStore();
  return useMemo(() => ({
    ...v,
    find: (id: string): Listing | undefined => v.samples.find((l) => l.id === id) ?? live[id],
    areaOf: (l: Listing): Area | undefined => v.areas.find((a) => a.id === l.areaId),
  }), [v, live]);
}
