"use client";
import Icon from "@/components/shared/Icon";
import { useState } from "react";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { ChatReply, Lang } from "@/lib/types";

type Msg = { from: "me" | "bot"; text: string; reply?: ChatReply };

// Messages live in React memory only – gone on exit, lock or refresh.
export default function ChatPanel({ lang, profileId }: { lang: Lang; profileId: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setMsgs((m) => [...m, { from: "me", text }]);
    setBusy(true);
    try {
      const reply = await api.chat({ profileId, message: text, lang });
      setMsgs((m) => [...m, { from: "bot", text: reply.reply, reply }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Icon name="chat" size={24} /> {t(lang, "chat.title")}</h2>
      <p className="flex gap-2 rounded-xl bg-secondary p-3 text-xs"><Icon name="bot" size={18} className="shrink-0" /> {t(lang, "chat.disclaimer")}</p>

      <div className="flex flex-col gap-2">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.from === "me" ? "self-end bg-primary text-white" : "self-start bg-white shadow-sm"}`}>
            <p>{m.text}</p>
            {m.reply?.helplines && (
              <div className="mt-2 flex gap-2">
                {m.reply.helplines.map((h) => (
                  <a key={h.number} href={`tel:${h.number}`} className="rounded-lg bg-accent-strong px-3 py-1.5 font-bold text-white"><span className="inline-flex items-center gap-1"><Icon name="call" size={14} /> {h.number}</span></a>
                ))}
              </div>
            )}
            {m.reply?.offerHuman && (
              <button className="mt-2 text-xs font-semibold text-primary underline">{t(lang, "chat.human")}</button>
            )}
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 left-1/2 flex w-full max-w-md -translate-x-1/2 gap-2 bg-bg p-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={t(lang, "chat.placeholder")} autoComplete="off"
          className="flex-1 rounded-xl border border-line px-3 py-2 text-sm" />
        <button onClick={send} disabled={busy} className="rounded-xl bg-primary px-4 text-sm text-white">{t(lang, "chat.send")}</button>
      </div>
    </section>
  );
}
