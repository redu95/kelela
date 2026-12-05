"use client";
// Sections of the public landing page (/kelela). All copy lives in ./landing.ts.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Icon, { type IconName } from "@/components/shared/Icon";
import BrandMark from "@/components/shared/BrandMark";
import { DIRECTORY, type Need } from "@/data/directory";
import regions from "@/data/regions.json";
import type { Lang, Post, Region } from "@/lib/types";
import { COPY, RIGHTS, tx } from "./content";
import { APP, FAQ, FAQ_TITLE, FEATURES, HELP, HOW, NEWS_TABS, PARTNERS, PRIVACY, RIGHTS_FAQ, WHY, lt, type L } from "./landing";

const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <h2 id={id} className="text-3xl font-bold md:text-4xl">{children}</h2>
);

function Accordion({ lang, items }: { lang: Lang; items: { q: L; a: L }[] }) {
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-white">
      {items.map((it) => (
        <details key={it.q.en} className="group px-6 py-1">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-semibold focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
            {lt(lang, it.q)}
            <span aria-hidden className="text-2xl text-primary transition group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <p className="pb-5 text-base text-muted">{lt(lang, it.a)}</p>
        </details>
      ))}
    </div>
  );
}

export function WhySection({ lang }: { lang: Lang }) {
  // Small cards float gently around the logo + closing promise (animation off for reduced motion).
  const pos = ["lg:left-0 lg:top-4 float-a", "lg:right-0 lg:top-4 float-b", "lg:left-1/2 lg:-translate-x-1/2 lg:bottom-0 float-c"];
  return (
    <section aria-labelledby="why-title" className="mx-auto max-w-6xl px-6 py-16">
      <div className="text-center">
        <H2 id="why-title">{lt(lang, WHY.title)}</H2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted">{lt(lang, WHY.intro)}</p>
      </div>
      <div className="relative mt-10 flex flex-col items-center gap-6 lg:block lg:h-[520px]">
        {/* centre: logo + promise */}
        <div className="flex flex-col items-center text-center lg:absolute lg:left-1/2 lg:top-[44%] lg:-translate-x-1/2 lg:-translate-y-1/2">
          <span className="flex h-40 w-40 items-center justify-center rounded-full bg-white shadow-[0_0_0_14px_rgba(253,139,206,0.18),0_0_0_30px_rgba(253,139,206,0.08)]">
            <BrandMark size={120} />
          </span>
          <p className="mt-8 max-w-sm text-xl font-bold text-primary">{lt(lang, WHY.closing)}</p>
        </div>
        {/* floating cards */}
        {WHY.cards.map((c, i) => (
          <div key={c.title.en} className={`w-full max-w-xs rounded-2xl border border-line bg-white p-4 shadow-lg lg:absolute lg:w-64 ${pos[i]}`}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon name={c.icon} size={20} /></span>
              <h3 className="text-base font-bold">{lt(lang, c.title)}</h3>
            </div>
            <p className="mt-2 text-sm text-muted">{lt(lang, c.body)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowSection({ lang }: { lang: Lang }) {
  // Circular step cards + a stepper (done = check). Auto-advances unless reduced motion; tap to choose.
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStep((x) => (x + 1) % HOW.steps.length), 3500);
    return () => clearInterval(id);
  }, []);
  const icons: IconName[] = ["moon", "anonymous", "users"];
  return (
    <section id="how" aria-labelledby="how-title" className="bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16 text-center">
        <H2 id="how-title">{lt(lang, HOW.title)}</H2>

        {/* stepper */}
        <ol aria-label={lt(lang, HOW.title)} className="mx-auto mt-10 flex max-w-xl items-center">
          {HOW.steps.map((s, i) => (
            <li key={s.title.en} className="flex flex-1 items-center last:flex-none">
              <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} aria-label={lt(lang, s.title)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition motion-reduce:transition-none ${
                  i < step ? "border-primary bg-primary text-white" : i === step ? "border-primary bg-secondary text-primary" : "border-line bg-white text-muted"}`}>
                {i < step ? <Icon name="check" size={18} /> : String(i + 1).padStart(2, "0")}
              </button>
              {i < HOW.steps.length - 1 && <span className={`mx-3 h-0.5 flex-1 rounded transition-colors motion-reduce:transition-none ${i < step ? "bg-primary" : "bg-line"}`} />}
            </li>
          ))}
        </ol>

        {/* circular cards */}
        <div className="mt-10 flex flex-col items-center gap-8 md:flex-row md:justify-center md:gap-10">
          {HOW.steps.map((s, i) => (
            <button key={s.title.en} type="button" onClick={() => setStep(i)}
              className={`flex aspect-square w-72 flex-col items-center justify-center rounded-full p-8 text-center transition duration-500 motion-reduce:transition-none ${
                i === step ? "scale-105 bg-primary text-white shadow-2xl" : "bg-bg text-ink shadow-sm"}`}>
              <span className={`flex h-12 w-12 items-center justify-center rounded-full ${i === step ? "bg-accent text-primary" : "bg-secondary text-primary"}`}>
                <Icon name={icons[i]} size={24} />
              </span>
              <span className="mt-3 text-lg font-bold">{lt(lang, s.title)}</span>
              <span className={`mt-2 text-sm leading-snug ${i === step ? "text-white/85" : "text-muted"}`}>{lt(lang, s.body)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewsSection({ lang, posts }: { lang: Lang; posts: Post[] }) {
  const [tab, setTab] = useState<"all" | "event" | "post">("all");
  const today = new Date().toISOString().slice(0, 10);
  const shown = useMemo(() => {
    const events = posts.filter((p) => p.kind === "event" && (p.date ?? "") >= today).sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
    const tips = posts.filter((p) => p.kind === "post");
    return tab === "event" ? events : tab === "post" ? tips : [...events, ...tips];
  }, [posts, tab, today]);

  return (
    <section id="news" aria-labelledby="news-title" className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <H2 id="news-title">{tx(lang, COPY.newsTitle)}</H2>
        <div role="tablist" aria-label={tx(lang, COPY.newsTitle)} className="flex gap-1 rounded-full bg-white p-1 shadow-sm">
          {(["all", "event", "post"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} aria-controls="news-panel" onClick={() => setTab(k)}
              className={`min-h-11 rounded-full px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary ${tab === k ? "bg-primary text-white" : "text-muted hover:bg-secondary"}`}>
              {lt(lang, NEWS_TABS[k])}
            </button>
          ))}
        </div>
      </div>
      <div id="news-panel" role="tabpanel" className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.length === 0 && <p className="text-muted">{tx(lang, COPY.empty)}</p>}
        {shown.map((p) => (
          <article key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt={p.imageAlt ?? ""} loading="lazy" className="aspect-[16/9] w-full object-cover" />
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
              <p className="mt-2 flex-1 text-base text-muted">{p.body}</p>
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
  );
}

export function RightsSection({ lang }: { lang: Lang }) {
  return (
    <section id="rights" aria-labelledby="rights-title" className="bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <H2 id="rights-title">{tx(lang, COPY.rightsTitle)}</H2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {RIGHTS.map((r) => (
            <div key={r.title.en} className="rounded-3xl bg-bg p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary"><Icon name={r.icon as IconName} size={24} /></span>
              <h3 className="mt-4 text-lg font-bold">{tx(lang, r.title)}</h3>
              <p className="mt-2 text-base text-muted">{tx(lang, r.body)}</p>
            </div>
          ))}
        </div>
        <div className="mt-10"><Accordion lang={lang} items={RIGHTS_FAQ} /></div>
      </div>
    </section>
  );
}

export function HelpSection({ lang }: { lang: Lang }) {
  const [need, setNeed] = useState<Need | "">("");
  const [region, setRegion] = useState("");
  const [language, setLanguage] = useState<Lang | "">("");
  const list = DIRECTORY.filter((d) => (!need || d.needs.includes(need)) && (!region || d.regionId === region) && (!language || d.languages.includes(language)));
  const sel = "min-h-12 w-full rounded-xl border border-line bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-primary";
  const regionName = (id: string) => (regions as Region[]).find((r) => r.id === id)?.name[lang] ?? id;

  return (
    <section id="help" aria-labelledby="help-title" className="mx-auto max-w-6xl px-6 py-16">
      <H2 id="help-title">{tx(lang, COPY.helpTitle)}</H2>
      <p className="mt-3 max-w-2xl text-base text-muted">{tx(lang, COPY.helpBody)}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold">{lt(lang, HELP.need)}
          <select value={need} onChange={(e) => setNeed(e.target.value as Need | "")} className={`${sel} mt-1`}>
            <option value="">{lt(lang, HELP.any)}</option>
            {(Object.keys(HELP.needs) as Need[]).map((n) => <option key={n} value={n}>{lt(lang, HELP.needs[n])}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">{lt(lang, HELP.region)}
          <select value={region} onChange={(e) => setRegion(e.target.value)} className={`${sel} mt-1`}>
            <option value="">{lt(lang, HELP.any)}</option>
            {(regions as Region[]).map((r) => <option key={r.id} value={r.id}>{r.name[lang]}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">{lt(lang, HELP.language)}
          <select value={language} onChange={(e) => setLanguage(e.target.value as Lang | "")} className={`${sel} mt-1`}>
            <option value="">{lt(lang, HELP.any)}</option>
            <option value="am">አማርኛ</option><option value="om">Afaan Oromoo</option><option value="en">English</option>
          </select>
        </label>
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2" aria-live="polite">
        {list.length === 0 && <li className="rounded-3xl bg-white p-6 text-base text-muted">{lt(lang, HELP.none)}</li>}
        {list.map((d) => (
          <li key={d.id} className="flex flex-col gap-2 rounded-3xl border border-line bg-white p-6">
            <p className="text-lg font-bold">{d.name}</p>
            <p className="text-sm text-muted">{regionName(d.regionId)} · {d.hours} · {d.languages.map((l) => l.toUpperCase()).join(" / ")}</p>
            <div className="flex flex-wrap gap-2">
              {d.needs.map((n) => <span key={n} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{lt(lang, HELP.needs[n])}</span>)}
              {d.free && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{lt(lang, HELP.free)}</span>}
            </div>
            <a href={`tel:${d.phone}`} className="mt-2 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-primary px-5 font-bold text-white"><Icon name="call" size={18} /> {d.phone}</a>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-3xl bg-secondary p-6">
        <h3 className="flex items-center gap-2 text-lg font-bold"><Icon name="call" /> {lt(lang, HELP.expectTitle)}</h3>
        <p className="mt-2 text-base">{lt(lang, HELP.expect)}</p>
      </div>
    </section>
  );
}

export function AppSection({ lang }: { lang: Lang }) {
  return (
    <section id="app" aria-labelledby="app-title" className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <H2 id="app-title">{tx(lang, COPY.appTitle)}</H2>
        <p className="mt-4 max-w-2xl text-base text-white/80">{tx(lang, COPY.appBody)}</p>

        <h3 className="mt-12 text-2xl font-bold">{lt(lang, APP.featuresTitle)}</h3>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title.en} className="flex gap-4 rounded-2xl bg-white/10 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Icon name={f.icon} size={22} /></span>
              <div>
                <p className="flex flex-wrap items-center gap-2 font-bold">{lt(lang, f.title)}
                  {f.soon && <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">{lt(lang, APP.soon)}</span>}</p>
                <p className="mt-1 text-base text-white/80">{lt(lang, f.body)}</p>
              </div>
            </li>
          ))}
        </ul>

        <h3 className="mt-14 text-2xl font-bold">{lt(lang, APP.installTitle)}</h3>
        <p className="mt-3 max-w-3xl text-base text-white/80">{lt(lang, APP.installIntro)}</p>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <ol className="flex flex-col gap-3">
            {APP.get.map((g, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 text-base">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-ink">{i + 1}</span> {lt(lang, g)}
              </li>
            ))}
          </ol>
          {[{ t: APP.android, s: APP.androidSteps }, { t: APP.iphone, s: APP.iphoneSteps }].map((b) => (
            <div key={b.t.en} className="rounded-2xl bg-cream p-5 text-ink">
              <p className="font-bold">{lt(lang, b.t)}</p>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-base">
                {b.s.map((x) => <li key={x.en}>{lt(lang, x)}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PrivacySection({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="privacy-title" className="mx-auto max-w-6xl px-6 py-16">
      <H2 id="privacy-title">{lt(lang, PRIVACY.title)}</H2>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6">
          <h3 className="text-lg font-bold">{lt(lang, PRIVACY.neverTitle)}</h3>
          <ul className="mt-4 space-y-3">
            {PRIVACY.never.map((x) => <li key={x.en} className="flex gap-3 text-base"><Icon name="verified" className="mt-0.5 shrink-0 text-emerald-600" /> {lt(lang, x)}</li>)}
          </ul>
        </div>
        <div className="rounded-3xl bg-secondary p-6">
          <h3 className="text-lg font-bold">{lt(lang, PRIVACY.limitsTitle)}</h3>
          <ul className="mt-4 space-y-3">
            {PRIVACY.limits.map((x) => <li key={x.en} className="flex gap-3 text-base"><Icon name="info" className="mt-0.5 shrink-0 text-primary" /> {lt(lang, x)}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="faq-title" className="bg-white">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <H2 id="faq-title">{lt(lang, FAQ_TITLE)}</H2>
        <div className="mt-8"><Accordion lang={lang} items={FAQ} /></div>
      </div>
    </section>
  );
}

export function PartnersSection({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="partners-title" className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <H2 id="partners-title">{lt(lang, PARTNERS.title)}</H2>
          <p className="mt-3 text-base text-muted">{lt(lang, PARTNERS.body)}</p>
          <p className="mt-3 text-base font-semibold"><a href="mailto:partners@kelela.test" className="text-primary underline">{lt(lang, PARTNERS.contact)}</a></p>
        </div>
        <Link href="/login" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-white"><Icon name="org" /> {lt(lang, PARTNERS.signIn)}</Link>
      </div>
    </section>
  );
}
