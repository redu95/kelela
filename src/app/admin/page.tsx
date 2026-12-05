"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/shared/Icon";
import { Card, PageHeader, StatCard } from "@/components/portal/ui";
import { api } from "@/lib/api";
import type { AdminStats } from "@/lib/types";

export default function AdminOverview() {
  const [s, setS] = useState<AdminStats | null>(null);
  useEffect(() => {
    const load = () => api.admin.stats().then(setS).catch(() => {});
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <PageHeader title="Overview" subtitle="Platform health at a glance. Admins see counts only – never case details." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Open alerts" value={s?.alertsOpen ?? "–"} icon="sos" tone="red" />
        <StatCard label="Reports received" value={s?.reportsTotal ?? "–"} icon="report" />
        <StatCard label="Verified experts" value={s?.professionalsVerified ?? "–"} icon="verified" />
        <StatCard label="Experts awaiting verification" value={s?.professionalsPending ?? "–"} icon="clock" tone="amber" />
        <StatCard label="Upcoming events" value={s?.upcomingEvents ?? "–"} icon="calendar" />
        <StatCard label="Partner accounts" value={s?.orgAccounts ?? "–"} icon="org" />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {[
          { href: "/admin/professionals", icon: "userAdd" as const, title: "Add a volunteer expert", body: "Doctors, lawyers, counsellors and social workers. Verify their licence before survivors can see them." },
          { href: "/admin/events", icon: "calendarAdd" as const, title: "Publish an event or tip", body: "Shows in the survivor News tab – e.g. 16 Days of Activism talks." },
          { href: "/admin/organisations", icon: "police" as const, title: "Create a partner account", body: "Police stations, One-Stop Centres, legal aid and shelters." },
        ].map((x) => (
          <Link key={x.href} href={x.href}>
            <Card className="h-full transition hover:border-primary hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon name={x.icon} /></span>
              <p className="mt-3 font-bold text-ink">{x.title}</p>
              <p className="mt-1 text-sm text-muted">{x.body}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
