import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BrandMark from "@/components/shared/BrandMark";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";
import { DEMO_MODE } from "@/lib/demoMode";
import { ROLE_LABEL } from "@/lib/roles";

// Judges' hub: one link to every part of the demo. Exists only in demo mode – never in a real pilot.
export const metadata: Metadata = { title: "Kelela – demo guide", robots: { index: false, follow: false } };

const PARTS = [
  { href: "/", title: "1 · Survivor app (disguised)", body: "Looks like the Chereka cycle calendar. Tap the moon 3× → setup (or “use the demo profile”: PIN 1234, duress 0000, code phrase “red tomatoes”)." },
  { href: "/kelela", title: "2 · Public website", body: "Awareness site: helplines, news & events, rights, services, Ask Kelela assistant. Never names the disguised app." },
  { href: "/login", title: "3 · Partner portal", body: "Police, One-Stop Centre, legal aid, shelter → alerts, reports & consent-based referrals. Admin → experts, events, partner accounts, audit log." },
];

export default function DemoGuide() {
  if (!DEMO_MODE) notFound();
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-12 text-ink">
      <div className="flex items-center gap-3">
        <BrandMark size={56} />
        <div>
          <h1 className="text-3xl font-bold">Kelela – demo guide</h1>
          <p className="text-sm text-muted">BRUH-ENAT Hackathon 2026 · Track 1 · <b className="text-amber-700">SYNTHETIC DATA ONLY</b></p>
        </div>
      </div>

      <div className="mt-8 grid gap-4">
        {PARTS.map((p) => (
          <Link key={p.href} href={p.href} className="rounded-3xl border border-line bg-white p-6 shadow-sm transition hover:border-primary hover:shadow-md">
            <p className="text-xl font-bold text-primary">{p.title} →</p>
            <p className="mt-2 text-base text-muted">{p.body}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold">Partner portal logins (synthetic)</h2>
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-xs uppercase text-muted"><tr><th className="py-2">Role</th><th>Email</th><th>Password</th></tr></thead>
          <tbody>
            {DEMO_ACCOUNTS.map((a) => (
              <tr key={a.email} className="border-t border-line"><td className="py-2 font-semibold">{ROLE_LABEL[a.role]}</td><td className="font-mono">{a.email}</td><td className="font-mono">{a.password}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-6 rounded-3xl bg-secondary p-6">
        <h2 className="text-xl font-bold">3-minute walkthrough</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-base">
          <li>Open the survivor app and the partner portal (signed in as Police) side by side.</li>
          <li>In the app: Report → share with Police only → note the reference code.</li>
          <li>Lock, then type “red tomatoes” in the calendar note → a silent alert appears for Police.</li>
          <li>Police → Refer → Safe accommodation → “Ask her in the app”. In the app: My case → Yes.</li>
          <li>Sign in as Shelter → Referrals → Accept → send “Bed available”.</li>
          <li>Sign in as Admin → Overview shows the audit log. Then press Exit in the app.</li>
        </ol>
        <p className="mt-3 text-xs text-muted">Free hosting sleeps after 15 min idle (first load ~1 min) and resets data on restart.</p>
      </section>
    </main>
  );
}
