"use client";
import regions from "@/data/regions.json";
import type { Lang, Region } from "@/lib/types";

export default function RegionSelect({ lang, value, onChange }: { lang: Lang; value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-line bg-white px-3 py-2">
      {(regions as Region[]).map((r) => <option key={r.id} value={r.id}>{r.name[lang]}</option>)}
    </select>
  );
}
