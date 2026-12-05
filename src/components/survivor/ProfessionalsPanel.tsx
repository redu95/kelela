"use client";
import Icon from "@/components/shared/Icon";
import { useEffect, useState } from "react";
import SyntheticBadge from "@/components/shared/SyntheticBadge";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Lang, Professional } from "@/lib/types";


// Mocked for the hackathon: requests are not sent anywhere yet.
export default function ProfessionalsPanel({ lang }: { lang: Lang }) {
  const [pros, setPros] = useState<Professional[]>([]);
  const [requested, setRequested] = useState<string | null>(null);
  useEffect(() => { api.professionals().then(setPros).catch(() => setPros([])); }, []);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{t(lang, "help.title")}</h2>
      {pros.map((p) => (
        <div key={p.id} className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-semibold"><Icon name={p.role === "doctor" ? "help" : "person"} /> {p.name}</p>
            <SyntheticBadge />
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-primary"><Icon name="check" size={14} /> {p.verifiedBy} · {p.availability} · {p.languages.join(", ").toUpperCase()}</p>
          {requested === p.id ? (
            <p className="mt-2 text-sm text-green-700">{t(lang, "help.requested")}</p>
          ) : (
            <button onClick={() => setRequested(p.id)} className="mt-2 rounded-xl bg-primary px-3 py-2 text-sm text-white">
              {t(lang, "help.request")}
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
