"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useApp } from "@/lib/app-context";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap transition-colors disabled:opacity-60";
const variants = {
  primary: "bg-royal text-white hover:bg-royal-deep",
  ember: "bg-ember text-black hover:bg-[#ff7f49]",
  soft: "bg-white text-ink border border-line hover:border-ink/30",
  dark: "bg-ink text-white hover:bg-black/80",
  active: "bg-royal-soft text-royal-deep hover:bg-[#dfe4ff]",
};
type Variant = keyof typeof variants;

export const Button = ({ variant = "primary", className, ...p }: ComponentProps<"button"> & { variant?: Variant }) => (
  <button type="button" {...p} className={cx(base, variants[variant], className)} />
);
export const LinkButton = ({ variant = "primary", className, ...p }: ComponentProps<typeof Link> & { variant?: Variant }) => (
  <Link {...p} className={cx(base, variants[variant], className)} />
);

export const Chip = ({ tone = "plain", className, children }: { tone?: "plain" | "good" | "ember" | "royal"; className?: string; children: ReactNode }) => (
  <span className={cx(
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium",
    { plain: "bg-sand text-ink", good: "bg-good-soft text-good", ember: "bg-ember-soft text-ember-ink", royal: "bg-royal-soft text-royal-deep" }[tone],
    className,
  )}>{children}</span>
);

/** Circular score badge. The ring shows the score out of 10. */
export function ScoreRing({ score, size = 56, stroke = 5, big }: { score: number | null; size?: number; stroke?: number; big?: boolean }) {
  const { t } = useApp();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img"
      aria-label={score === null ? t("card.noScore") : t("card.score", { score: score.toFixed(1) })}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-royal-soft)" strokeWidth={stroke} />
        {score !== null && (
          <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-royal)" strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={len} initial={{ strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - score / 10) }}
            transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none" aria-hidden>
        <span className="font-bold tracking-tight" style={{ fontSize: big ? size * 0.3 : size * 0.3 }}>{score === null ? "–" : score.toFixed(1)}</span>
        {big && <span className="mt-1 text-sm text-muted" dir="ltr">{t("unit.outOf10")}</span>}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange, className }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; className?: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cx("inline-flex rounded-full bg-sand p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(o.value)}
            className={cx("relative min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors", on ? "text-ink" : "text-muted hover:text-ink")}>
            {on && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgb(17_17_17/0.14)]" transition={{ duration: 0.22 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Small dropdown that closes on outside click, Escape, or when an item is chosen. */
export function Popover({ label, trigger, children, className, buttonClass }: {
  label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; className?: string; buttonClass?: string;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button ref={btn} type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={buttonClass}>{trigger}</button>
      {open && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16 }}
          className={cx("card absolute end-0 top-[calc(100%+10px)] z-50 p-2 shadow-lift", className)}>
          {children(() => setOpen(false))}
        </motion.div>
      )}
    </div>
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-2 max-w-[60ch] text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ icon, title, body, children }: { icon: ReactNode; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-royal-soft text-royal">{icon}</span>
      <h2 className="mt-5 text-xl font-bold">{title}</h2>
      <p className="mt-1.5 max-w-[46ch] text-muted">{body}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export const Rise = ({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
);
