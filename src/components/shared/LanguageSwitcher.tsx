"use client";
// Language dropdown with a globe icon – used everywhere (app, setup, calendar, portal, public site).
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import type { Lang } from "@/lib/types";

const OPTIONS: { id: Lang; short: string; label: string }[] = [
  { id: "en", short: "EN", label: "English" },
  { id: "am", short: "አማ", label: "አማርኛ" },
  { id: "om", short: "OM", label: "Afaan Oromoo" },
];

export default function LanguageSwitcher({ lang, setLang, tone = "light" }: { lang: Lang; setLang: (l: Lang) => void; tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = OPTIONS.find((o) => o.id === lang) ?? OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={`Language: ${current.label}`}
        className={`flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition ${tone === "dark" ? "border-white/30 text-white hover:bg-white/10" : "border-line bg-white/80 text-primary hover:bg-secondary"}`}>
        <Icon name="globe" size={18} />
        {current.short}
        <Icon name="chevronDown" size={14} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Language" className="absolute right-0 z-[70] mt-2 w-44 overflow-hidden rounded-2xl border border-line bg-white py-1 text-ink shadow-xl">
          {OPTIONS.map((o) => (
            <li key={o.id} role="option" aria-selected={o.id === lang}>
              <button type="button" onClick={() => { setLang(o.id); setOpen(false); }}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-secondary ${o.id === lang ? "font-bold text-primary" : ""}`}>
                {o.label}
                {o.id === lang && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
