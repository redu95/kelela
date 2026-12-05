"use client";
import { DEMO_MODE } from "@/lib/demoMode";
import BrandMark from "@/components/shared/BrandMark";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/shared/Icon";
import { Button, ErrorNote, Field, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import { ROLE_ICON, ROLE_LABEL } from "@/lib/roles";
import type { OrgRole } from "@/lib/types";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";

// Shown only in development so the team and judges can switch roles quickly.
const DEMO = DEMO_ACCOUNTS;

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { account } = await api.login(email, password);
      const home = account.role === "admin" ? "/admin" : "/responder";
      // Only follow ?next= if it stays inside this portal area.
      const target = next && next.startsWith(home) ? next : home;
      router.replace(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <BrandMark size={52} tone="white" />
          <div>
            <p className="text-2xl font-bold leading-none">ከለላ Kelela</p>
            <p className="text-sm text-accent">Partner portal</p>
          </div>
        </div>
        <div>
          <h1 className="text-5xl font-bold leading-tight">Respond fast.<br />See only what she shares.</h1>
          <p className="mt-6 max-w-md text-white/80">
            For verified police stations, One-Stop Centres, legal aid providers and shelters in Ethiopia.
            Survivors choose who receives each report and alert.
          </p>
          <div className="mt-8 flex gap-3">
            {(["police", "one_stop_centre", "legal_aid", "shelter"] as OrgRole[]).map((r) => (
              <span key={r} className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs">
                <Icon name={ROLE_ICON[r]} size={16} /> {ROLE_LABEL[r]}
              </span>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/60">BRUH-ENAT Hackathon 2026 · Synthetic demo</p>
      </section>

      <section className="flex items-center justify-center bg-bg p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><p className="flex items-center gap-2 text-2xl font-bold text-primary"><BrandMark size={36} /> Kelela partner portal</p></div>
          <h2 className="text-3xl font-bold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-muted">Accounts are created by the Kelela admin after the organisation is verified.</p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
            <Field label="Work email">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" className={inputCls} />
            </Field>
            <Field label="Password">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className={inputCls} />
            </Field>
            <ErrorNote message={error} />
            <Button type="submit" icon="password" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
            <p className="text-xs text-muted">5 wrong attempts lock the account for 5 minutes.</p>
          </form>

          {DEMO_MODE && (
            <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">Demo accounts (synthetic, dev only)</p>
              <div className="grid gap-1">
                {DEMO.map((d) => (
                  <button key={d.email} type="button" onClick={() => { setEmail(d.email); setPassword(d.password); }}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-secondary">
                    <Icon name={ROLE_ICON[d.role]} size={16} className="text-primary" />
                    <span className="font-semibold text-ink">{ROLE_LABEL[d.role]}</span>
                    <span className="text-muted">{d.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
