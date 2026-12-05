"use client";
import Icon from "@/components/shared/Icon";
import { useEffect, useRef } from "react";
import { quickExit } from "@/lib/quickExit";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

/** Always-visible exit button + press Esc twice within 1 s. */
export default function QuickExit({ lang }: { lang: Lang }) {
  const lastEsc = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const now = Date.now();
      if (now - lastEsc.current < 1000) quickExit();
      lastEsc.current = now;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      onClick={quickExit}
      aria-label="Quick exit"
      className="fixed right-4 bottom-36 z-50 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg active:scale-95"
    >
      <span className="flex items-center gap-1"><Icon name="exit" size={18} /> {t(lang, "exit")}</span>
    </button>
  );
}
