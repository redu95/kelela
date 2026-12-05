"use client";
// Kelela Assistant – Flo-style guided chatbot: quick-reply chips, short self-check,
// vetted answers, typing indicator, "How the assistant works" page, and it can start
// a conversation itself. Used in the survivor app AND on the public site.
// Nothing is stored: messages live in React memory only.
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/shared/Icon";
import { api } from "@/lib/api";
import type { Helpline, Lang } from "@/lib/types";
import { CHECK_ORDER, FLOWS, TAG_LABEL, lx, type AppTab, type CheckTag, type L, type Option } from "./flows";
import type { Opener } from "./openers";

type Mode = "app" | "public";
interface Msg { id: number; from: "bot" | "me"; text: string; options?: Option[]; helplines?: Helpline[] }

const T = {
  title: { en: "Kelela Assistant", am: "የከለላ ረዳት" },
  sub: { en: "Automated · not a person", am: "አውቶማቲክ · ሰው አይደለም" },
  how: { en: "How it works", am: "እንዴት ይሰራል" },
  placeholder: { en: "Type your question…", am: "ጥያቄሽን ጻፊ…" },
  topics: { en: "Show topics", am: "ርዕሶችን አሳይ" },
  none: { en: "From your answers I don't see clear signs of abuse. But if something feels wrong, your feelings matter – a counsellor can help you think it through.", am: "ከመልሶችሽ ግልጽ የጥቃት ምልክቶች አላየሁም። ግን አንድ ነገር ትክክል ካልመሰለሽ ስሜትሽ አስፈላጊ ነው – አማካሪ ሊረዳሽ ይችላል።" },
  some: { en: "What you described can be signs of: {list}. This is not your fault, and help is available.", am: "የገለጽሽው የሚከተሉት ምልክቶች ሊሆን ይችላል፦ {list}። ያንቺ ጥፋት አይደለም፤ እርዳታ አለ።" },
  maybe: { en: "You weren't sure about: {list}. That's okay – talking to someone can help.", am: "እርግጠኛ ያልሆንሽው፦ {list}። ችግር የለም – ከሰው ጋር ማውራት ይረዳል።" },
  urgentBody: { en: "Because you mentioned physical or sexual violence: a One-Stop Centre gives free medical care – going within 72 hours matters.", am: "አካላዊ ወይም ወሲባዊ ጥቃት ስለጠቀስሽ፦ የአንድ ማዕከል አገልግሎት ነፃ ሕክምና ይሰጣል – በ72 ሰዓት ውስጥ መሄድ አስፈላጊ ነው።" },
  disclaimer: { en: "This is information, not a diagnosis or legal decision.", am: "ይህ መረጃ ነው፤ ምርመራ ወይም የሕግ ውሳኔ አይደለም።" },
};

export default function AssistantChat({
  lang, mode, profileId, opener, onOpen, proactive, setProactive, compact,
}: {
  lang: Lang; mode: Mode; profileId?: string; opener?: Opener | null; onOpen?: (tab: AppTab) => void;
  proactive?: boolean; setProactive?: (v: boolean) => void; compact?: boolean;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [about, setAbout] = useState(false);
  const [checkNode, setCheckNode] = useState<string | null>(null);
  const answers = useRef<Partial<Record<CheckTag, "yes" | "no" | "unsure">>>({});
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const visible = (opts?: Option[]) => (opts ?? []).filter((o) => !o.only || o.only === mode);

  /** Bot "types" each bubble, then shows quick replies on the last one. */
  async function botSay(texts: string[], options?: Option[], helplines?: Helpline[]) {
    for (let i = 0; i < texts.length; i++) {
      setTyping(true);
      await new Promise((r) => setTimeout(r, Math.min(900, 300 + texts[i].length * 6)));
      setTyping(false);
      const last = i === texts.length - 1;
      setMsgs((m) => [...m, { id: ++idRef.current, from: "bot", text: texts[i], options: last ? visible(options) : undefined, helplines: last ? helplines : undefined }]);
    }
  }
  const sayL = (ls: L[], options?: Option[]) => botSay(ls.map((x) => lx(lang, x)), options);

  function showNode(id: string) {
    const n = FLOWS[id];
    if (!n) return;
    setCheckNode(n.checkTag ? id : null);
    if (id === "check1") answers.current = {};
    sayL(n.say, n.options);
  }

  function showCheckResult() {
    const a = answers.current;
    const yes = (Object.keys(a) as CheckTag[]).filter((k) => a[k] === "yes");
    const unsure = (Object.keys(a) as CheckTag[]).filter((k) => a[k] === "unsure");
    const list = (tags: CheckTag[]) => tags.map((t) => lx(lang, TAG_LABEL[t])).join(", ");
    const texts: string[] = [];
    if (yes.length) texts.push(lx(lang, T.some).replace("{list}", list(yes)));
    else texts.push(lx(lang, T.none));
    if (unsure.length) texts.push(lx(lang, T.maybe).replace("{list}", list(unsure)));
    if (yes.includes("physical") || yes.includes("sexual")) texts.push(lx(lang, T.urgentBody));
    texts.push(lx(lang, T.disclaimer));
    const n = FLOWS.services;
    const opts: Option[] = [
      ...(yes.includes("online") ? [{ label: { en: "Help with online abuse", am: "በኦንላይን ጥቃት እርዳታ" }, action: { type: "go" as const, next: "online1" } }] : []),
      { label: { en: "Make a safety plan", am: "የደህንነት እቅድ አውጪ" }, action: { type: "go", next: "plan1" } },
      ...(n.options ?? []),
    ];
    botSay(texts, opts);
  }

  // Start: proactive opener if there is one, otherwise the topic menu.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (opener) sayL(opener.say, opener.options);
    else showNode("start");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing]);

  function choose(o: Option) {
    // hide chips on the message they came from
    setMsgs((m) => [...m.map((x) => ({ ...x, options: undefined })), { id: ++idRef.current, from: "me", text: lx(lang, o.label) }]);
    const a = o.action;
    if (a.type === "go") showNode(a.next);
    else if (a.type === "check" && checkNode) {
      const tag = FLOWS[checkNode].checkTag!;
      answers.current[tag] = a.answer;
      const nextId = CHECK_ORDER[CHECK_ORDER.indexOf(checkNode) + 1];
      if (nextId) showNode(nextId);
      else { setCheckNode(null); showCheckResult(); }
    } else if (a.type === "open") onOpen?.(a.tab);
    else if (a.type === "call") window.location.assign(`tel:${a.number}`);
    else if (a.type === "link") { document.querySelector(a.href)?.scrollIntoView({ behavior: "smooth" }); showNode("start"); }
    else if (a.type === "about") setAbout(true);
  }

  async function send() {
    const text = input.trim();
    if (!text || typing) return;
    setInput("");
    setMsgs((m) => [...m.map((x) => ({ ...x, options: undefined })), { id: ++idRef.current, from: "me", text }]);
    try {
      // In the app the server also checks her secret code phrase (silent alert, normal-looking reply).
      const r = await api.chat({ profileId: mode === "app" ? profileId : undefined, message: text, lang });
      const opts: Option[] = r.kind === "danger"
        ? visible(FLOWS.danger.options)
        : [{ label: T.topics, action: { type: "go", next: "start" } }, ...(r.offerHuman ? visible([
            { label: { en: "Talk to a verified expert", am: "ከተረጋገጠ ባለሙያ ጋር ተነጋገሪ" }, action: { type: "open", tab: "help" }, only: "app" },
            { label: { en: "📞 Call 7711", am: "📞 7711 ደውዪ" }, action: { type: "call", number: "7711" }, only: "public" },
          ]) : [])];
      await botSay([r.reply], opts, r.helplines);
    } catch {
      await botSay([lx(lang, { en: "Sorry, I couldn't answer right now. If you're in danger, call 991.", am: "ይቅርታ፣ አሁን መመለስ አልቻልሁም። አደጋ ላይ ከሆንሽ 991 ደውዪ።" })], visible(FLOWS.danger.options));
    }
  }

  if (about) return <AboutAssistant lang={lang} mode={mode} onBack={() => setAbout(false)} proactive={proactive} setProactive={setProactive} />;

  return (
    <div className={`flex flex-col ${compact ? "h-full" : ""}`}>
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary"><Icon name="bot" size={22} /></span>
        <div className="flex-1">
          <p className="font-bold leading-tight">{lx(lang, T.title)}</p>
          <p className="text-xs text-muted">{lx(lang, T.sub)}</p>
        </div>
        <button onClick={() => setAbout(true)} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-primary hover:bg-secondary"><Icon name="info" size={16} /> {lx(lang, T.how)}</button>
      </div>

      <div className={`flex flex-col gap-2 py-4 ${compact ? "flex-1 overflow-y-auto" : "pb-24"}`}>
        {msgs.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.from === "me" ? "items-end" : "items-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === "me" ? "rounded-br-md bg-primary text-white" : "rounded-bl-md bg-white shadow-sm"}`}>
              {m.text}
              {m.helplines && (
                <div className="mt-2 flex gap-2">
                  {m.helplines.map((h) => (
                    <a key={h.number} href={`tel:${h.number}`} className="inline-flex items-center gap-1 rounded-lg bg-accent-strong px-3 py-1.5 font-bold text-white"><Icon name="call" size={14} /> {h.number}</a>
                  ))}
                </div>
              )}
            </div>
            {m.options && m.options.length > 0 && (
              <div className="mt-2 flex max-w-[95%] flex-wrap gap-1.5">
                {m.options.map((o, i) => (
                  <button key={i} onClick={() => choose(o)}
                    className="rounded-full border border-accent bg-white px-3.5 py-1.5 text-sm font-semibold text-primary transition hover:bg-secondary active:scale-95">
                    {lx(lang, o.label)}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {typing && (
          <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
            {[0, 150, 300].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />)}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className={compact ? "flex gap-2 border-t border-line pt-3" : "fixed bottom-16 left-1/2 flex w-full max-w-md -translate-x-1/2 gap-2 bg-bg p-3"}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={lx(lang, T.placeholder)} autoComplete="off" maxLength={500}
          className="flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <button onClick={send} disabled={!input.trim() || typing} aria-label="Send"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white disabled:opacity-40"><Icon name="send" size={18} /></button>
      </div>
    </div>
  );
}

/** "How Assistant works" – modelled on Flo's disclosure page, adapted for GBV. */
function AboutAssistant({ lang, mode, onBack, proactive, setProactive }: {
  lang: Lang; mode: Mode; onBack: () => void; proactive?: boolean; setProactive?: (v: boolean) => void;
}) {
  const am = lang === "am";
  const can = am
    ? ["ጥቃት ምን እንደሆነ እንድትረጂ ለማገዝ አጭር የራስ ምርመራ", "የደህንነት እቅድ፣ የኦንላይን ደህንነትና የሕግ መረጃ", "ወደ ተረጋገጡ ባለሙያዎችና አገልግሎቶች መምራት", "አንዳንድ ጊዜ ራሱ ውይይት መጀመር – ለምሳሌ ከሪፖርትሽ በኋላ እንዴት እንደሆንሽ ለመጠየቅ"]
    : ["A short self-check to help you understand what is happening", "Safety planning, online safety and information about your rights", "Guiding you to verified experts and services", "Sometimes starting a conversation itself – e.g. checking in after you report, or when a service accepts your referral"];
  const never = am
    ? ["ውይይትሽን አያስቀምጥም – ሲወጪ ይጠፋል", "ያለ አንቺ ፈቃድ ለማንም አያጋራም", "የሕግ ወይም የሕክምና ውሳኔ አይሰጥም", "በስልክሽ ላይ ማሳወቂያ አይልክም"]
    : ["Save your chat – it disappears when you leave", "Share anything with anyone without your permission", "Give legal or medical decisions", "Send notifications to your phone"];
  return (
    <div className="flex flex-col gap-5 pb-24 text-sm leading-relaxed">
      <button onClick={onBack} className="flex items-center gap-2 font-semibold"><Icon name="backspace" /> {am ? "ረዳቱ እንዴት ይሰራል" : "How Assistant works"}</button>
      <h3 className="text-2xl font-bold">{am ? "የከለላ ረዳት" : "Kelela Assistant"}</h3>
      <p>{am ? "የከለላ ረዳት ቻትቦት ነው – አብረሽ የምታወሪው መሳሪያ። መልሶቹ አውቶማቲክ ናቸው፤ ከእውነተኛ ሰው አይመጡም።" : "Kelela Assistant is a chatbot – an interactive tool you can talk to. The responses are automated and don't come from a real person."}</p>
      <p className="font-bold">{am ? "ይህ ቻትቦት የሕግ ወይም የሕክምና አገልግሎት አይደለም።" : "This chatbot is not a legal or medical service."}</p>
      <p>{am ? "የሚመልሰው ከተገመገመ ይዘት ብቻ ነው። አደጋ የሚያመለክቱ ቃላትን ሲያይ መጀመሪያ 991 እና 7711ን ያሳያል።" : "It only answers from reviewed content. When it notices danger words it shows 991 and 7711 first, before anything else."}</p>
      <div>
        <p className="mb-2 font-bold">{am ? "ሊረዳሽ የሚችለው፦" : "It can help you by:"}</p>
        <ul className="flex flex-col gap-2">{can.map((c) => <li key={c} className="flex gap-2"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-accent" />{c}</li>)}</ul>
      </div>
      <div>
        <p className="mb-2 font-bold">{am ? "በፍጹም የማያደርገው፦" : "It will never:"}</p>
        <ul className="flex flex-col gap-2">{never.map((c) => <li key={c} className="flex gap-2"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-accent" />{c}</li>)}</ul>
      </div>
      {mode === "app" && (
        <p className="rounded-2xl bg-secondary p-4">{am ? "ሚስጥራዊ ሐረግሽን እዚህ ብትጽፊ በድብቅ ማስጠንቀቂያ ይላካል – ይህን ያዘጋጀሽው አንቺ ነሽ። መልሱ ተራ ይመስላል።" : "If you type your secret code phrase here, a silent alert is sent – you set this up yourself. The reply will look normal."}</p>
      )}
      <p className="text-xs text-muted">{am ? "ይዘቱ በጾታዊ ጥቃት ባለሙያዎችና በቋንቋ ተናጋሪዎች ይገመገማል።" : "Content is reviewed by GBV specialists and native speakers before it is used."}</p>
      {mode === "app" && setProactive && (
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <span>{am ? "ረዳቱ አንዳንድ ጊዜ ውይይት እንዲጀምር ፍቀጂ" : "Let the assistant start conversations sometimes"}</span>
          <input type="checkbox" checked={!!proactive} onChange={(e) => setProactive(e.target.checked)} className="h-5 w-5 accent-primary" />
        </label>
      )}
    </div>
  );
}
