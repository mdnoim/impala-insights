"use client";
import { ChevronDown, MessageCircle } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { WHATSAPP_NUMBER } from "@/lib/config";
import { PageHead } from "./ui";

export function HelpView() {
  const { t } = useApp();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHead title={t("help.title")} sub={t("help.sub")} />
      <div className="card divide-y divide-line px-6">
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <details key={n} open={n === 1} className="group">
            <summary className="flex min-h-16 list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">{t(`help.q${n}`)}<ChevronDown className="size-5 shrink-0 text-royal transition-transform group-open:rotate-180" aria-hidden /></summary>
            <p className="max-w-[64ch] pb-5 leading-relaxed text-muted">{t(`help.a${n}`)}</p>
          </details>
        ))}
      </div>
      <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div><h2 className="text-lg font-bold">{t("help.contact")}</h2><p className="text-muted">{t("help.contactBody")}</p></div>
        <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-royal px-5 font-semibold text-white hover:bg-royal-deep"><MessageCircle className="size-5" aria-hidden />{t("report.agent")}</a>
      </section>
    </div>
  );
}
