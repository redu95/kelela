// SYNTHETIC partner-portal accounts for the local demo only.
// These are fake test credentials – never reuse a real password here.
// In production, accounts are created by the Kelela admin after verifying the organisation.
import type { OrgRole } from "@/lib/types";

export const DEMO_ACCOUNTS: { orgName: string; email: string; password: string; role: OrgRole; serviceId?: string }[] = [
  { orgName: "Kelela Platform Admin", email: "admin@kelela.test", password: "Admin#2026", role: "admin" },
  { orgName: "Sample Zone Police – Bole (SYNTHETIC)", email: "police.bole@kelela.test", password: "Police#2026", role: "police", serviceId: "svc-01" },
  { orgName: "Test One-Stop Centre – Kirkos (SYNTHETIC)", email: "osc.kirkos@kelela.test", password: "Osc#2026", role: "one_stop_centre", serviceId: "svc-04" },
  { orgName: "Sample Legal Aid – Lideta (SYNTHETIC)", email: "legal.lideta@kelela.test", password: "Legal#2026", role: "legal_aid", serviceId: "svc-06" },
  { orgName: "Test Safe House – Gulele (SYNTHETIC)", email: "shelter.gulele@kelela.test", password: "Shelter#2026", role: "shelter", serviceId: "svc-08" },
];
