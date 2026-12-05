"use client";
// Public awareness website – full-width, responsive. Shows the admin's news & events,
// rights, helplines and verified partners. It NEVER names or links the disguised app.
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon, { type IconName } from "@/components/shared/Icon";
import BrandMark from "@/components/shared/BrandMark";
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
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <a href="#top" className="flex items-center gap-2 text-lg font-bold text-primary"><BrandMark size={40} /> ከለላ Kelela</a>
          <nav className="hidden gap-7 text-sm font-semibold md:flex">
            <a href="#news" className="hover:text-primary">{tx(lang, COPY.nav.news)}</a>
            <a href="#rights" className="hover:text-primary">{tx(lang, COPY.nav.rights)}</a>
            <a href="#help" className="hover:text-primary">{tx(lang, COPY.nav.help)}</a>
            <a href="#app" className="hover:text-primary">{tx(lang, COPY.nav.app)}</a>
          </nav>
          <LanguageSwitcher lang={lang} setLang={setLang} />
        </div>
      </header>

      {/* HERO – plum stage with a light centre beam, giant wordmark, woman under the umbrella */}
      <section id="top" className="relative isolate overflow-hidden text-white lg:min-h-[88vh]">
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_45%_80%_at_50%_30%,#ffe3f2_0%,#f39bcb_16%,#c2186f_38%,#6d0843_62%,#3a0226_100%)]" />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-full w-[34%] -translate-x-1/2 bg-gradient-to-b from-white/60 via-accent/25 to-transparent blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 pt-8 lg:pt-12">
          {/* Wordmark */}
          <div className="relative flex items-start justify-center">
            <span aria-hidden className="mr-3 mt-[3%] hidden rotate-180 select-none font-[family-name:var(--font-display)] text-[clamp(2rem,5.5vw,4.6rem)] font-bold leading-none tracking-[0.2em] text-transparent [-webkit-text-stroke:2px_#fd8bce] [writing-mode:vertical-rl] sm:block">
              HELP
            </span>
            <h1 className="select-none font-[family-name:var(--font-display)] text-[clamp(4.5rem,19vw,17rem)] font-black leading-[0.85] tracking-tight text-bg drop-shadow-[0_6px_30px_rgba(58,2,38,0.35)]">
              KELELA
            </h1>
          </div>
        </div>

        {/* Stage: umbrella + woman (cut-out). Mobile = its own block; desktop = fills the hero */}
        <div className="pointer-events-none relative mx-auto -mt-[14vw] h-[115vw] max-h-[560px] w-full lg:absolute lg:inset-0 lg:mt-0 lg:h-auto lg:max-h-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/umbrella.webp" alt="" className="absolute left-1/2 top-[2%] z-10 w-[min(70vw,520px)] -translate-x-[42%] -rotate-6 drop-shadow-[0_12px_24px_rgba(58,2,38,0.45)] lg:top-[7%] lg:w-[min(40vw,560px)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hero-woman-cutout.webp" alt="" className="absolute bottom-0 left-1/2 z-20 h-[82%] w-auto max-w-none -translate-x-1/2 drop-shadow-[0_20px_40px_rgba(58,2,38,0.5)] lg:h-[76%]" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-ink/70 to-transparent" />
        </div>

        {/* Text + helplines */}
        <div className="relative z-30 mx-auto grid max-w-7xl gap-8 bg-ink px-6 py-10 lg:absolute lg:inset-x-0 lg:bottom-12 lg:grid-cols-[1fr_420px_1fr] lg:items-end lg:bg-transparent lg:py-0">
          <div>
            <p className="text-3xl font-bold leading-tight md:text-4xl">{tx(lang, COPY.heroTitle1)}</p>
            <p className="text-3xl font-bold leading-tight text-accent md:text-4xl">{tx(lang, COPY.heroTitle2)}</p>
            <p className="mt-4 max-w-md text-sm text-white/85">{tx(lang, COPY.heroBody)}</p>
            <a href="#help" className="mt-6 inline-block rounded-full bg-accent px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-primary shadow-lg transition hover:scale-105">
              {tx(lang, COPY.getHelp)}
            </a>
          </div>
          <div className="hidden lg:block" />
          <div className="flex flex-col gap-4 lg:items-end">
            {[{ n: "991", l: COPY.call991 }, { n: "7711", l: COPY.call7711 }].map((h) => (
              <a key={h.n} href={`tel:${h.n}`} className="flex w-full max-w-xs items-center justify-between rounded-2xl bg-cream px-6 py-4 text-ink shadow-xl transition hover:scale-[1.03]">
                <span><span className="block text-sm font-semibold">{tx(lang, h.l)}</span><span className="text-4xl font-bold">{h.n}</span></span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary"><Icon name="call" size={22} /></span>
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
            <article key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.imageAlt ?? ""} className="aspect-[16/9] w-full object-cover" />
              ) : (
                <div aria-hidden className="flex aspect-[16/9] w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#ffe0f4,#fd8bce_45%,#6d0843)]">
                  <BrandMark size={72} tone="white" className="opacity-80" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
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
              </div>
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

      <footer className="bg-cream">
        <div className="mx-auto max-w-6xl px-6 pt-16">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <a href="#top" className="flex items-center gap-2 text-xl font-bold text-primary"><BrandMark size={44} /> Kelela</a>
              <p className="mt-4 max-w-xs text-sm text-muted">{tx(lang, COPY.footerTagline)}</p>
            </div>
            {[
              { h: COPY.footLearn, items: [{ l: COPY.nav.news, href: "#news" }, { l: COPY.nav.rights, href: "#rights" }, { l: COPY.nav.app, href: "#app" }] },
              { h: COPY.footHelp, items: [{ l: { en: "Call 991 – police", am: "991 – ፖሊስ" }, href: "tel:991" }, { l: { en: "Call 7711 – helpline", am: "7711 – የስልክ መስመር" }, href: "tel:7711" }, { l: COPY.nav.help, href: "#help" }] },
              { h: COPY.footPartners, items: [{ l: COPY.partnersCta, href: "/login" }, { l: { en: "Become a partner", am: "አጋር ይሁኑ" }, href: "/login" }] },
            ].map((col) => (
              <div key={col.h.en}>
                <p className="text-sm text-muted">{tx(lang, col.h)}</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {col.items.map((it) => (
                    <li key={it.l.en}><a href={it.href} className="font-semibold text-ink hover:text-primary">{tx(lang, it.l)}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        {/* Giant two-tone wordmark */}
        <div className="mx-auto max-w-6xl overflow-hidden px-6 pt-14">
          <p aria-hidden className="select-none whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(4rem,17vw,14rem)] font-black leading-[0.8] tracking-tight">
            <span className="text-ink">Kele</span><span className="text-primary">la</span>
            <span className="ml-4 align-top text-[0.35em] text-lavender">ከለላ</span>
          </p>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-line px-6 py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© 2026 Kelela · BRUH-ENAT Hackathon · <b className="text-amber-700">SYNTHETIC DEMO DATA</b></p>
          <p>support@kelela.test</p>
        </div>
      </footer>

      <PublicAssistant lang={lang} />
      <QuickExit lang={lang} />
    </div>
  );
}
