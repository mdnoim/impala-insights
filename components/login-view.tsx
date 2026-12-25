"use client";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useApp } from "@/lib/app-context";
import { Button } from "./ui";

export function LoginView({ next }: { next: string }) {
  const { t, locale, setLocale } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("busy");
    try {
      const res = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (!res.ok) return setState("error");
      // A full page load, so the server sees the new session straight away.
      window.location.assign(next);
    } catch { setState("error"); }
  }
  const field = "mt-1.5 h-12 w-full rounded-2xl border border-field bg-white px-4 text-base";
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <button type="button" lang={locale === "ar" ? "en" : "ar"} aria-label={`${t("top.languageName")}: ${t("top.switchLanguage")}`} onClick={() => setLocale(locale === "ar" ? "en" : "ar")} className="min-h-11 self-end rounded-full border border-line bg-white px-4 text-sm font-semibold">{t("top.languageName")}</button>
        <div className="m-auto w-full max-w-md py-8">
          <Image src="/brand/logo.svg" alt="Impala Real Estate" width={402} height={434} className="h-28 w-auto" unoptimized priority />
          <h1 className="mt-9 text-3xl font-bold tracking-tight">{t("login.title")}</h1>
          <p className="mt-2 text-muted">{t("login.sub")}</p>
          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <label className="block text-sm font-semibold">{t("login.email")}<input type="email" name="email" autoComplete="username" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
            <label className="block text-sm font-semibold">{t("login.password")}<input type="password" name="password" autoComplete="current-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className={field} /></label>
            {state === "error" && <p role="alert" className="rounded-2xl bg-ember-soft px-4 py-2.5 text-sm text-ember-ink">{t("login.error")}</p>}
            <Button type="submit" disabled={state === "busy"} className="min-h-12 w-full">{t(state === "busy" ? "login.loading" : "login.submit")}</Button>
          </form>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-royal-soft p-4 text-sm">
            <p dir="ltr"><b>demo@impala.app</b> / <b>demo123</b></p>
            <button type="button" onClick={() => { setEmail("demo@impala.app"); setPassword("demo123"); setState("idle"); }} className="min-h-10 font-semibold text-royal-deep underline underline-offset-4">{t("login.fill")}</button>
          </div>
        </div>
      </div>
      <div className="hero-gradient relative m-4 hidden overflow-hidden rounded-[32px] text-white lg:block">
        <div className="p-12 xl:p-16"><p className="max-w-[14ch] text-5xl leading-[1.08] font-bold tracking-tight">{t("login.panelTitle")}</p><p className="mt-4 max-w-[38ch] text-lg">{t("login.panelBody")}</p></div>
        <div className="absolute start-12 -end-6 top-[52%] -bottom-6 overflow-hidden rounded-[32px] border-4 border-white/90 xl:start-16"><Image src="/photos/villa-9.jpg" alt="" fill sizes="50vw" className="object-cover" priority /></div>
      </div>
    </main>
  );
}
