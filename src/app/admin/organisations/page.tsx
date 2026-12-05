"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/shared/Icon";
import { Badge, Button, Card, ErrorNote, Field, Modal, PageHeader, SyntheticNote, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import { ROLE_ICON, ROLE_LABEL } from "@/lib/roles";
import services from "@/data/services.json";
import type { OrgRole, PublicOrgAccount, Service } from "@/lib/types";

const PARTNER_ROLES: OrgRole[] = ["police", "one_stop_centre", "legal_aid", "shelter"];
const allServices = services as Service[];
const serviceName = (id?: string) => allServices.find((s) => s.id === id)?.name ?? "—";

function tempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#$%";
  const buf = new Uint32Array(14);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

const empty = { orgName: "", email: "", role: "police" as OrgRole, serviceId: "", password: "" };

export default function OrganisationsAdmin() {
  const [list, setList] = useState<PublicOrgAccount[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const load = () => api.admin.orgs().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  function openForm() {
    setForm({ ...empty, password: tempPassword() });
    setError("");
    setCreated(null);
    setOpen(true);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api.admin.addOrg({ ...form, serviceId: form.serviceId || undefined });
      setCreated({ email: form.email, password: form.password });
      load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create account."); }
  }

  async function toggle(a: PublicOrgAccount) {
    try {
      const updated = await api.admin.setOrgActive(a.id, !a.active);
      setList((xs) => xs.map((x) => (x.id === a.id ? updated : x)));
    } catch { /* own account etc. */ }
  }

  const partners = list.filter((a) => a.role !== "admin");

  return (
    <>
      <PageHeader title="Partner accounts" subtitle="Police stations and service organisations that receive survivors' alerts and reports."
        action={<Button icon="add" onClick={openForm}>Create account</Button>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PARTNER_ROLES.map((r) => (
          <Card key={r} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon name={ROLE_ICON[r]} /></span>
            <div><p className="text-2xl font-bold text-ink">{partners.filter((a) => a.role === r && a.active).length}</p><p className="text-xs text-muted">{ROLE_LABEL[r]}</p></div>
          </Card>
        ))}
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-4 py-3">Organisation</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Linked service</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created</th><th className="px-4 py-3 text-right" /></tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t border-line">
                  <td className="px-4 py-3"><p className="font-semibold text-ink">{a.orgName}</p><p className="text-xs text-muted">{a.email}</p></td>
                  <td className="px-4 py-3"><span className="flex items-center gap-2"><Icon name={ROLE_ICON[a.role]} size={16} className="text-primary" /> {ROLE_LABEL[a.role]}</span></td>
                  <td className="px-4 py-3 text-xs">{serviceName(a.serviceId)}</td>
                  <td className="px-4 py-3"><Badge tone={a.active ? "green" : "grey"}>{a.active ? "Active" : "Deactivated"}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    {a.role !== "admin" && (
                      <Button small variant={a.active ? "ghost" : "soft"} icon={a.active ? "userBlock" : "userCheck"} onClick={() => toggle(a)}>
                        {a.active ? "Deactivate" : "Activate"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Create partner account" onClose={() => setOpen(false)}>
        {created ? (
          <div className="flex flex-col gap-4">
            <p className="flex items-center gap-2 font-semibold text-emerald-700"><Icon name="verified" /> Account created</p>
            <p className="text-sm text-muted">Give these details to the organisation in person or by phone – never by public chat or email. They should change the password on first use.</p>
            <div className="rounded-xl bg-bg p-4 font-mono text-sm">
              <p>{created.email}</p>
              <p>{created.password}</p>
            </div>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </div>
        ) : (
          <form onSubmit={add} className="flex flex-col gap-4">
            <SyntheticNote />
            <Field label="Organisation name"><input value={form.orgName} onChange={(e) => setForm({ ...form, orgName: e.target.value })} required placeholder="Sample Zone Police – Yeka" className={inputCls} /></Field>
            <Field label="Work email"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="police.yeka@kelela.test" className={inputCls} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role">
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as OrgRole, serviceId: "" })} className={inputCls}>
                  {PARTNER_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>
              </Field>
              <Field label="Linked service (optional)">
                <select value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })} className={inputCls}>
                  <option value="">—</option>
                  {allServices.filter((s) => s.type === form.role).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Temporary password" hint="At least 10 characters. Shown once after creation.">
              <div className="flex gap-2">
                <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={10} className={`${inputCls} font-mono`} />
                <Button variant="soft" onClick={() => setForm({ ...form, password: tempPassword() })}>New</Button>
              </div>
            </Field>
            <ErrorNote message={error} />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" icon="userAdd">Create account</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
