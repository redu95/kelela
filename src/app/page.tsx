"use client";
// Public awareness website – full-width, responsive. Shows the admin's news & events,
// rights, helplines and verified partners. It NEVER names or links the disguised app.
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/shared/Icon";
import BrandMark from "@/components/shared/BrandMark";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import QuickExit from "@/components/shared/QuickExit";
import PublicAssistant from "@/components/assistant/PublicAssistant";
import { COPY, tx } from "@/components/public/content";
import { FOOTER_DANGER, HERO_CTA, lt } from "@/components/public/landing";
import { AppSection, FaqSection, HelpSection, HowSection, NewsSection, PartnersSection, PrivacySection, RightsSection, WhySection } from "@/components/public/Sections";
import { LANGS } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { Lang, Post } from "@/lib/types";


export default function PublicSite() {
  const [lang, setLang] = useState<Lang>("en");
  const [posts, setPosts] = useState<Post[]>([]);
  const [menu, setMenu] = useState(false);
  const NAV = [
    { href: "#news", label: COPY.nav.news }, { href: "#rights", label: COPY.nav.rights },
    { href: "#help", label: COPY.nav.help }, { href: "#app", label: COPY.nav.app },
  ];
  useEffect(() => { api.posts().then(setPosts).catch(() => setPosts([])); }, []);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <a href="#top" className="flex items-center gap-2 text-lg font-bold text-primary"><BrandMark size={40} /> ከለላ Kelela</a>
          <nav aria-label="Main" className="hidden gap-7 text-sm font-semibold md:flex">
            {NAV.map((n) => <a key={n.href} href={n.href} className="hover:text-primary">{tx(lang, n.label)}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher lang={lang} setLang={setLang} />
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-nav" aria-label="Menu"
              className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-secondary md:hidden">
              <Icon name={menu ? "close" : "menu"} size={24} />
            </button>
          </div>
        </div>
        {menu && (
          <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-cream px-6 py-3 md:hidden">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setMenu(false)} className="flex min-h-12 items-center border-b border-line/60 text-base font-semibold last:border-0">{tx(lang, n.label)}</a>
            ))}
          </nav>
        )}
      </header>

      {/* HERO – plum stage with a light centre beam, giant wordmark, woman under the umbrella */}
      <section id="top" className="relative isolate overflow-hidden text-white lg:min-h-[88vh]">
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_45%_80%_at_50%_30%,#ffe3f2_0%,#f39bcb_16%,#c2186f_38%,#6d0843_62%,#3a0226_100%)]" />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-full w-[34%] -translate-x-1/2 bg-gradient-to-b from-white/60 via-accent/25 to-transparent blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 pt-8 lg:pt-12">
          {/* Wordmark as SVG: "HELP" is stretched to exactly the cap height of the K and sits right in front of it */}
          <h1 className="mx-auto w-full max-w-[1100px] select-none">
            <span className="sr-only">Kelela – help</span>
            <svg viewBox="0 0 1000 250" aria-hidden className="w-full overflow-visible drop-shadow-[0_6px_30px_rgba(58,2,38,0.35)]" style={{ fontFamily: "var(--font-display)" }}>
              <text x="125" y="232" fontSize="280" fontWeight="900" textLength="860" lengthAdjust="spacingAndGlyphs" fill="#fdf7fd">KELELA</text>
              <text x="0" y="0" transform="translate(108 232) rotate(-90)" fontSize="64" fontWeight="700" textLength="198" lengthAdjust="spacingAndGlyphs"
                fill="none" stroke="#fd8bce" strokeWidth="2">HELP</text>
            </svg>
          </h1>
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
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a href="#app" className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-sm font-bold uppercase tracking-wider text-primary shadow-lg transition hover:scale-105 motion-reduce:transition-none">
                {lt(lang, HERO_CTA.getApp)}
              </a>
              <a href="#how" className="min-h-12 content-center text-sm font-semibold text-white underline underline-offset-4">{lt(lang, HERO_CTA.howItWorks)}</a>
            </div>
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

      <WhySection lang={lang} />
      <HowSection lang={lang} />
      <NewsSection lang={lang} posts={posts} />
      <RightsSection lang={lang} />
      <HelpSection lang={lang} />
      <AppSection lang={lang} />
      <PrivacySection lang={lang} />
      <FaqSection lang={lang} />
      <PartnersSection lang={lang} />

      <footer className="bg-cream">
        <div className="bg-primary text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg font-bold">{lt(lang, FOOTER_DANGER)}</p>
            <div className="flex gap-3">
              <a href="tel:991" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-bold text-primary"><Icon name="call" size={18} /> 991</a>
              <a href="tel:7711" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 font-bold text-primary"><Icon name="call" size={18} /> 7711</a>
            </div>
          </div>
        </div>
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
        <div className="mx-auto max-w-6xl overflow-hidden px-6 pt-14 text-center">
          <p aria-hidden className="select-none whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(4rem,17vw,14rem)] font-black leading-[0.8] tracking-tight">
            <span className="text-ink">Kele</span><span className="text-primary">la</span>
          </p>
          <p aria-hidden className="mt-3 select-none text-[clamp(2rem,7vw,5rem)] font-bold leading-none text-lavender">ከለላ</p>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-line px-6 py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© 2026 Kelela · BRUH-ENAT Hackathon · <b className="text-amber-700">SYNTHETIC DEMO DATA</b></p>
          <p className="flex gap-3">
            {LANGS.map((l) => <button key={l.id} onClick={() => setLang(l.id)} className={`underline-offset-2 hover:underline ${lang === l.id ? "font-bold text-primary" : ""}`}>{l.label}</button>)}
            <span>· support@kelela.test</span>
          </p>
        </div>
      </footer>

      <PublicAssistant lang={lang} />
      <QuickExit lang={lang} />
    </div>
  );
}
