"use client";
import { LANGS } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function LanguageSwitcher({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex gap-1 rounded-full bg-white/70 p-1 text-xs">
      {LANGS.map((l) => (
        <button
          key={l.id}
          onClick={() => setLang(l.id)}
          className={`rounded-full px-2.5 py-1 ${lang === l.id ? "bg-primary text-white" : "text-primary"}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
