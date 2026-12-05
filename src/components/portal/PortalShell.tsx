"use client";
// Full-width web layout for the partner portal: sidebar + top bar.
import BrandMark from "@/components/shared/BrandMark";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Icon, { type IconName } from "@/components/shared/Icon";
import { api } from "@/lib/api";
import { ROLE_ICON, ROLE_LABEL } from "@/lib/roles";
import type { PublicOrgAccount } from "@/lib/types";

export interface NavItem { href: string; label: string; icon: IconName }

export default function PortalShell({ account, nav, children }: { account: PublicOrgAccount; nav: NavItem[]; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();

  async function logout() {
    await api.logout().catch(() => {});
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-primary text-white md:flex">
        <div className="flex items-center gap-2 px-6 py-6">
          <BrandMark size={40} tone="white" />
          <div>
            <p className="text-lg font-bold leading-none">ከለላ Kelela</p>
            <p className="text-xs text-accent">Partner portal</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {nav.map((n) => {
            const active = n.href === path || (n.href !== "/admin" && n.href !== "/responder" && path.startsWith(n.href));
            return (
              <Link key={n.href} href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-white text-primary" : "text-white/80 hover:bg-white/10"}`}>
                <Icon name={n.icon} size={20} /> {n.label}
              </Link>
            );
          })}
        </nav>
        <p className="m-4 rounded-xl bg-white/10 p-3 text-[11px] leading-snug text-white/80">
          Verified partners only. Every action is logged. Survivors decide what you can see.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/90 px-6 py-3 backdrop-blur">
          <nav className="flex gap-1 md:hidden">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`rounded-lg p-2 ${n.href === path ? "bg-secondary text-primary" : "text-muted"}`} aria-label={n.label}>
                <Icon name={n.icon} />
              </Link>
            ))}
          </nav>
          <span className="hidden text-xs font-bold uppercase tracking-widest text-muted md:block">SYNTHETIC DEMO</span>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary"><Icon name={ROLE_ICON[account.role]} /></span>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-ink">{account.orgName}</p>
              <p className="text-xs text-muted">{ROLE_LABEL[account.role]} · {account.email}</p>
            </div>
            <button onClick={logout} className="ml-2 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary">
              <Icon name="logout" size={18} /> Log out
            </button>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
