"use client";
import { ArrowUp, MessagesSquare } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { useApp } from "@/lib/app-context";
import { MAX_QUESTION } from "@/lib/config";
import type { AiText } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { Chip, cx } from "./ui";

interface Msg { role: "user" | "assistant"; content: string; by?: AiText["by"] }

export function AskPanel({ listing }: { listing: Listing }) {
  const { t, locale } = useApp();
  const [log, setLog] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = useId();
  const end = useRef<HTMLDivElement>(null);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history = log.map(({ role, content }) => ({ role, content }));
    setLog([...log, { role: "user", content: question }]);
    setQ("");
    setBusy(true);
    setFailed(false);
    const show = () => setTimeout(() => end.current?.scrollTo({ top: end.current.scrollHeight, behavior: "smooth" }), 50);
    show();
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: listing.id, mode: "question", question, locale, history }) });
      if (!res.ok) throw new Error(String(res.status));
      const a = (await res.json()) as AiText;
      setLog((l) => [...l, { role: "assistant", content: a.text, by: a.by }]);
    } catch {
      setFailed(true);
      setLog((l) => l.slice(0, -1));
      setQ(question);
    }
    setBusy(false);
    show();
  }

  return (
    <section className="card overflow-hidden print:hidden" aria-labelledby={`${id}-t`}>
      <div className="hero-gradient flex items-center gap-4 px-6 py-5 text-white">
        <MessagesSquare className="size-7 shrink-0" aria-hidden />
        <div><h2 id={`${id}-t`} className="text-xl font-bold">{t("ask.title")}</h2><p className="text-[15px]">{t("ask.sub")}</p></div>
      </div>
      <div className="p-5 sm:p-6">
        <div ref={end} role="log" aria-live="polite" className={cx("max-h-96 space-y-4 overflow-y-auto", (log.length > 0 || busy) && "mb-5")}>
          {log.map((m, i) => m.role === "user"
            ? <p key={i} className="ms-auto w-fit max-w-[85%] rounded-[20px] rounded-ee-md bg-royal px-4 py-2.5 text-white" dir="auto">{m.content}</p>
            : <div key={i} className="w-fit max-w-[72ch] rounded-[20px] rounded-es-md bg-cream px-4 py-3" dir="auto"><p className="leading-relaxed">{m.content}</p><Chip className="mt-2.5">{t(m.by === "claude" ? "report.byClaude" : "report.byDemo")}</Chip></div>)}
          {busy && <p className="w-fit animate-pulse rounded-[20px] bg-cream px-4 py-3 text-muted">{t("ask.thinking")}</p>}
        </div>
        {failed && <p role="alert" className="mb-4 rounded-2xl bg-ember-soft px-4 py-2.5 text-sm text-ember-ink">{t("ask.error")}</p>}
        <div className="mb-4 flex flex-wrap gap-2">
          {(["ask.q1", "ask.q2", "ask.q3", "ask.q4"] as const).map((k) => (
            <button key={k} type="button" disabled={busy} onClick={() => ask(t(k))} className="min-h-10 rounded-full bg-royal-soft px-4 text-sm font-semibold text-royal-deep hover:bg-[#dfe4ff] disabled:opacity-60">{t(k)}</button>
          ))}
        </div>
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void ask(q); }} className="flex items-center gap-2 rounded-full border border-field bg-white p-1.5 focus-within:outline-3 focus-within:outline-royal">
          <label htmlFor={id} className="sr-only">{t("ask.placeholder")}</label>
          <input id={id} value={q} onChange={(e) => setQ(e.target.value)} maxLength={MAX_QUESTION} placeholder={t("ask.placeholder")} dir="auto" autoComplete="off" className="h-11 min-w-0 flex-1 bg-transparent px-4 outline-none placeholder:text-muted" />
          <button type="submit" disabled={busy || !q.trim()} aria-label={t("ask.send")} className="grid size-11 shrink-0 place-items-center rounded-full bg-royal text-white hover:bg-royal-deep disabled:bg-muted"><ArrowUp className="size-5" aria-hidden /></button>
        </form>
        {log.some((m) => m.by === "demo") && <p className="mt-3 text-sm text-muted">{t("ask.demoNote")}</p>}
      </div>
    </section>
  );
}
