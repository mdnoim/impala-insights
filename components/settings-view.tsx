"use client";
import { useState } from "react";
import { useApp } from "@/lib/app-context";
import { store } from "@/lib/store";
import type { Currency, Locale } from "@/lib/types";
import { Button, PageHead, Segmented } from "./ui";

export function SettingsView() {
  const { t, locale, setLocale, currency, setCurrency } = useApp();
  const [step, setStep] = useState<"idle" | "confirm" | "done">("idle");
  const row = "flex flex-wrap items-center justify-between gap-4 p-6";
  return (
    <div className="max-w-3xl space-y-6">
      <PageHead title={t("settings.title")} sub={t("settings.sub")} />
      <div className="card divide-y divide-line">
        <section className={row}><h2 className="font-bold">{t("settings.language")}</h2><Segmented<Locale> label={t("settings.language")} value={locale} onChange={setLocale} options={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]} /></section>
        <section className={row}><div><h2 className="font-bold">{t("settings.currency")}</h2><p className="mt-1 text-sm text-muted">{t("settings.currencyNote")}</p></div><Segmented<Currency> label={t("settings.currency")} value={currency} onChange={setCurrency} options={[{ value: "AED", label: "AED" }, { value: "USD", label: "USD" }]} /></section>
        <section className={row}>
          <div className="max-w-[46ch]"><h2 className="font-bold">{t("settings.data")}</h2><p className="mt-1 text-sm text-muted" role={step === "idle" ? undefined : "status"}>{t(step === "confirm" ? "settings.clearConfirm" : step === "done" ? "settings.cleared" : "settings.dataBody")}</p></div>
          <Button variant={step === "confirm" ? "dark" : "soft"} onClick={() => { if (step === "confirm") { store.clear(); setStep("done"); } else setStep("confirm"); }}>{t("settings.clear")}</Button>
        </section>
      </div>
    </div>
  );
}
