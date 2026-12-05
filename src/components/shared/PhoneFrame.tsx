"use client";
// On laptops/projectors (md+) the survivor app is shown inside a phone frame for demos.
// On real phones (< md) there is no frame – the app is full screen.
// `transform` on .phone-screen makes `position: fixed` children (nav, Exit, chat bar)
// stick to the phone screen instead of the browser window.
import { DEMO_MODE } from "@/lib/demoMode";
import BrandMark from "@/components/shared/BrandMark";
import { useEffect, useState } from "react";
import Icon from "./Icon";

export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="md:flex md:min-h-screen md:items-center md:justify-center md:gap-16 md:bg-gradient-to-br md:from-secondary md:via-bg md:to-accent/40 md:p-6">
      {DEMO_MODE && <aside className="hidden max-w-xs lg:block">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
          <BrandMark size={28} /> Kelela demo
        </p>
        <p className="mt-3 text-4xl font-bold leading-tight text-primary">Hidden inside a moon calendar.</p>
        <p className="mt-4 text-sm text-ink/80">Tap the moon 3× to open Kelela. Exit or Esc twice leaves instantly.</p>
        <p className="mt-6 inline-block rounded bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">SYNTHETIC DATA ONLY</p>
        <nav className="mt-8 flex flex-col gap-2 text-sm font-semibold">
          <a href="/demo" className="text-primary underline">Demo guide (all links &amp; logins) →</a>
          <a href="/kelela" className="text-primary underline">Public website →</a>
          <a href="/login" className="text-primary underline">Partner portal (police, admin) →</a>
        </nav>
      </aside>}

      <div className="md:rounded-[56px] md:bg-ink md:p-3 md:shadow-2xl md:ring-1 md:ring-black/10">
        <div className="phone-screen relative bg-bg md:h-[min(844px,calc(100vh-48px))] md:w-[390px] md:overflow-hidden md:rounded-[44px]">
          {/* status bar + notch (frame only) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[60] hidden h-11 items-center justify-between px-7 text-xs font-bold text-ink md:flex">
            <span>{time}</span>
            <span className="absolute left-1/2 top-2 h-7 w-28 -translate-x-1/2 rounded-full bg-ink" />
            <span className="flex items-center gap-1"><Icon name="signal" size={14} /><Icon name="battery" size={16} /></span>
          </div>
          <div className="phone-scroll md:h-full md:overflow-y-auto md:pt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
