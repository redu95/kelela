"use client";
// Floating "Ask Kelela" assistant for the public website. Anonymous: no profile, nothing saved.
// After a few seconds it gently starts the conversation itself (once per visit).
import { useEffect, useState } from "react";
import Icon from "@/components/shared/Icon";
import AssistantChat from "./AssistantChat";
import { lx } from "./flows";
import { publicOpener } from "./openers";
import type { Lang } from "@/lib/types";

export default function PublicAssistant({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const opener = publicOpener();

  useEffect(() => {
    const id = setTimeout(() => setNudge(true), 8000);
    return () => clearTimeout(id);
  }, []);

  return (
    <>
      {nudge && !open && !dismissed && (
        <div className="fixed bottom-24 left-6 z-40 w-72 rounded-2xl rounded-bl-md bg-white p-4 text-sm shadow-2xl ring-1 ring-line">
          <button onClick={() => setDismissed(true)} aria-label="Close" className="absolute right-2 top-2 text-muted"><Icon name="close" size={16} /></button>
          <p className="pr-4">{lx(lang, opener.say[0])}</p>
          <button onClick={() => setOpen(true)} className="mt-3 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white">
            {lang === "am" ? "ውይይት ጀምሪ" : "Start chat"}
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-x-3 bottom-24 z-50 flex h-[70vh] flex-col rounded-3xl bg-bg p-4 shadow-2xl ring-1 ring-line sm:inset-x-auto sm:left-6 sm:h-[600px] sm:max-h-[80vh] sm:w-[400px]">
          <button onClick={() => setOpen(false)} aria-label="Close chat" className="absolute right-3 top-3 z-10 rounded-full bg-white p-1.5 text-muted shadow"><Icon name="close" size={16} /></button>
          <AssistantChat lang={lang} mode="public" opener={opener} compact />
        </div>
      )}

      <button onClick={() => { setOpen((o) => !o); setNudge(false); }}
        className="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 font-bold text-white shadow-xl transition hover:scale-105">
        <Icon name={open ? "close" : "bot"} size={22} /> {open ? (lang === "am" ? "ዝጋ" : "Close") : (lang === "am" ? "ከለላን ጠይቂ" : "Ask Kelela")}
        {!open && nudge && !dismissed && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
      </button>
    </>
  );
}
