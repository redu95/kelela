"use client";
// Public awareness website – full-width, responsive. Shows the admin's news & events,
// rights, helplines and verified partners. It NEVER names or links the disguised app.
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon, { type IconName } from "@/components/shared/Icon";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import QuickExit from "@/components/shared/QuickExit";
import PublicAssistant from "@/components/assistant/PublicAssistant";
import { COPY, RIGHTS, tx } from "@/components/public/content";
import { api } from "@/lib/api";
import { allServices } from "@/lib/geo";
import { ROLE_ICON, ROLE_LABEL } from "@/lib/roles";
import type { Lang, Post, ServiceType } from "@/lib/types";

const LISTED: ServiceType[] = ["one_stop_centre", "police", "legal_aid"];

export default function PublicSite() {
  const [lang, setLang] = useState<Lang>("en");
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => { api.posts().then(setPosts).catch(() => setPosts([])); }, []);
  const today = new Date().toISOString().slice(0, 10);
  const events = posts.filter((p) => p.kind === "event" && (p.date ?? "") >= today).sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
  const tips = posts.filter((p) => p.kind === "post");

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <a href="#top" className="flex items-center gap-2 text-lg font-bold text-primary"><Icon name="shield" size={26} /> ከለላ Kelela</a>
          <nav className="hidden gap-6 text-sm font-semibold md:flex">
            <a href="#news" className="hover:text-primary">{tx(lang, COPY.nav.news)}</a>
            <a href="#rights" className="hover:text-primary">{tx(lang, COPY.nav.rights)}</a>
            <a href="#help" className="hover:text-primary">{tx(lang, COPY.nav.help)}</a>
            <a href="#app" className="hover:text-primary">{tx(lang, COPY.nav.app)}</a>
          </nav>
          <LanguageSwitcher lang={lang} setLang={setLang} />
        </div>
      </header>

      <section id="top" className="bg-primary text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">{tx(lang, COPY.heroTitle)}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">{tx(lang, COPY.heroBody)}</p>
          </div>
          <div className="flex flex-col gap-4 self-center">
            {[{ n: "991", l: COPY.call991 }, { n: "7711", l: COPY.call7711 }].map((h) => (
              <a key={h.n} href={`tel:${h.n}`} className="flex items-center justify-between rounded-3xl bg-white p-6 text-primary shadow-xl transition hover:scale-[1.02]">
                <span><span className="block text-sm font-semibold text-muted">{tx(lang, h.l)}</span><span className="text-5xl font-bold">{h.n}</span></span>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-ink"><Icon name="call" size={28} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-secondary">
        <p className="mx-auto flex max-w-6xl items-start gap-3 px-6 py-4 text-sm"><Icon name="anonymous" className="mt-0.5 shrink-0 text-primary" /> {tx(lang, COPY.safety)}</p>
      </div>

      <section id="news" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold md:text-4xl">{tx(lang, COPY.newsTitle)}</h2>
        {posts.length === 0 && <p className="mt-6 text-muted">{tx(lang, COPY.empty)}</p>}
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[...events, ...tips].map((p) => (
            <article key={p.id} className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-sm">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-strong">
                <Icon name={p.kind === "event" ? "calendar" : "tip"} size={16} /> {tx(lang, p.kind === "event" ? COPY.event : COPY.tip)}
              </span>
              <h3 className="mt-3 text-xl font-bold">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted">{p.body}</p>
              {p.kind === "event" && (
                <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4 text-sm font-semibold">
                  <span className="flex items-center gap-1"><Icon name="calendar" size={16} /> {p.date}</span>
                  {p.place && <span className="flex items-center gap-1"><Icon name="location" size={16} /> {p.place}</span>}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section id="rights" className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-bold md:text-4xl">{tx(lang, COPY.rightsTitle)}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {RIGHTS.map((r) => (
              <div key={r.title.en} className="rounded-3xl bg-bg p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Icon name={r.icon as IconName} size={24} /></span>
                <h3 className="mt-4 text-lg font-bold">{tx(lang, r.title)}</h3>
                <p className="mt-2 text-sm text-muted">{tx(lang, r.body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="help" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-bold md:text-4xl">{tx(lang, COPY.helpTitle)}</h2>
        <p className="mt-3 max-w-2xl text-muted">{tx(lang, COPY.helpBody)}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {LISTED.map((type) => (
            <div key={type} className="rounded-3xl border border-line bg-white p-6">
              <p className="flex items-center gap-2 text-lg font-bold"><Icon name={ROLE_ICON[type]} className="text-primary" /> {ROLE_LABEL[type]}</p>
              <ul className="mt-4 flex flex-col divide-y divide-line">
                {allServices.filter((s) => s.type === type).map((s) => (
                  <li key={s.id} className="py-3 text-sm">
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-muted">{s.hours} · <a href={`tel:${s.phone}`} className="font-semibold text-primary">{s.phone}</a></p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="app" className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">{tx(lang, COPY.appTitle)}</h2>
            <p className="mt-4 text-white/80">{tx(lang, COPY.appBody)}</p>
          </div>
          <ul className="flex flex-col gap-3 self-center">
            {(COPY.appHow[lang as "en" | "am"] ?? COPY.appHow.en).map((s, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-white/10 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-ink">{i + 1}</span> {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold">{tx(lang, COPY.partners)}</p>
          <Link href="/login" className="mt-1 inline-flex items-center gap-1 font-bold text-primary"><Icon name="org" size={16} /> {tx(lang, COPY.partnersCta)}</Link>
        </div>
        <p className="text-xs text-muted">BRUH-ENAT Hackathon 2026 · <b className="text-amber-700">SYNTHETIC DEMO DATA</b> · Partner names and numbers are fictional.</p>
      </footer>

      <PublicAssistant lang={lang} />
      <QuickExit lang={lang} />
    </div>
  );
}
