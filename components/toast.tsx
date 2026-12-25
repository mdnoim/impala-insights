"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const EVENT = "impala:toast";
export const toast = (text: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: text }));

export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; n: number } | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setMsg({ text: (e as CustomEvent<string>).detail, n: Date.now() });
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(null), 5000);
    };
    window.addEventListener(EVENT, show);
    return () => { window.removeEventListener(EVENT, show); clearTimeout(timer); };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-8 print:hidden">
      <AnimatePresence>
        {msg && <motion.p key={msg.n} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="max-w-md rounded-3xl bg-ink px-6 py-3.5 text-center text-[15px] font-medium text-white shadow-lift">{msg.text}</motion.p>}
      </AnimatePresence>
    </div>
  );
}
