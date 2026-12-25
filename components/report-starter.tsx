"use client";
import { ArrowRight, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { useApp, useData, type MessageKey } from "@/lib/app-context";
import { EXAMPLE_LINK } from "@/lib/config";
import { parseLink } from "@/lib/link";
import { store } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { Button, cx } from "./ui";

/** Paste a link or pick a sample. Used in the hero and in the "Get a report" dialog. */
export function ReportStarter({ onDark, onDone }: { onDark?: boolean; onDone?: () => void }) {
  const { t, locale } = useApp();
  const { samples } = useData();
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);

  const open = (reportId: string) => { onDone?.(); router.push(`/report/${reportId}`); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return setError("link.empty");
    const link = parseLink(value);
    if (link.kind === "sample") return samples.some((s) => s.id === link.id) ? open(link.id) : setError("link.notFound");
    if (link.kind !== "live") return setError(`link.${link.kind}` as MessageKey);
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/resolve-link", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: value.trim() }) });
      const data = (await res.json()) as { listing?: Listing; error?: string };
      if (data.listing) { store.saveLive(data.listing); return open(data.listing.id); }
      const key = `link.${data.error}` as MessageKey;
      setError(t(key) === key ? "link.unreachable" : key);
    } catch {
      setError("link.unreachable");
    }
    setBusy(false);
  }

  return (
    <div>
      <form onSubmit={submit} noValidate>
        <div className={cx("flex flex-col gap-2 rounded-[28px] p-2 sm:flex-row sm:rounded-full", onDark ? "bg-white" : "border border-field bg-white")}>
          <label htmlFor={id} className="sr-only">{t("hero.placeholder")}</label>
          <div className="flex min-w-0 flex-1 items-center gap-3 ps-4">
            <Link2 className="size-5 shrink-0 text-royal" aria-hidden />
            <input id={id} type="url" inputMode="url" dir={value ? "ltr" : undefined} value={value} placeholder={t("hero.placeholder")}
              onChange={(e) => { setValue(e.target.value); setError(null); }} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined}
              className="h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-muted" />
          </div>
          <Button type="submit" variant="ember" disabled={busy} className="min-h-12 px-6">
            {busy ? t("hero.creating") : t("hero.create")}
            {!busy && <ArrowRight className="flip-rtl size-4" aria-hidden />}
          </Button>
        </div>
        {error && (
          <p id={`${id}-e`} role="alert" className="mt-3 rounded-2xl bg-ember-soft px-4 py-2.5 text-sm font-medium text-ember-ink">{t(error)}</p>
        )}
      </form>
      <div className={cx("mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm", onDark ? "text-white" : "text-ink")}>
        <label className="flex min-w-0 flex-wrap items-center gap-2">
          <span>{t("hero.pick")}</span>
          <select defaultValue="" onChange={(e) => e.target.value && open(e.target.value)}
            className={cx("h-10 max-w-64 rounded-full border px-3 font-semibold", onDark ? "border-white/50 bg-royal-deep/40 text-white [&>optgroup]:text-ink" : "border-field bg-white")}>
            <option value="" disabled>{t("compare.choose")}</option>
            {(["abu-dhabi", "dubai"] as const).map((c) => (
              <optgroup key={c} label={t(`city.${c}`)}>
                {samples.filter((s) => s.city === c).map((s) => <option key={s.id} value={s.id}>{`${s.title[locale]} · ${s.areaLabel[locale]}`}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => { setValue(EXAMPLE_LINK); setError(null); }} className="min-h-10 font-semibold underline underline-offset-4">{t("hero.try")}</button>
      </div>
    </div>
  );
}
