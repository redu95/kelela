"use client";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/shared/Icon";
import { Badge, Button, Card, ConfirmButton, ErrorNote, Field, Modal, PageHeader, SyntheticNote, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import type { Lang, Professional, ProfessionalRole, ProfessionalStatus } from "@/lib/types";

const ROLES: { id: ProfessionalRole; label: string }[] = [
  { id: "doctor", label: "Doctor" }, { id: "lawyer", label: "Lawyer" },
  { id: "counsellor", label: "Counsellor" }, { id: "social_worker", label: "Social worker" },
];
const LANGS: { id: Lang; label: string }[] = [{ id: "am", label: "Amharic" }, { id: "om", label: "Afaan Oromo" }, { id: "en", label: "English" }];
const STATUS_TONE = { verified: "green", pending: "amber", suspended: "red" } as const;
const empty = { name: "", role: "doctor" as ProfessionalRole, languages: ["am"] as Lang[], verifiedBy: "", licenceNo: "", availability: "" };

export default function ProfessionalsAdmin() {
  const [list, setList] = useState<Professional[]>([]);
  const [filter, setFilter] = useState<"all" | ProfessionalStatus>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = () => api.admin.professionals().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => list
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => `${p.name} ${p.verifiedBy} ${p.licenceNo}`.toLowerCase().includes(q.toLowerCase())), [list, filter, q]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api.admin.addProfessional(form);
      setOpen(false);
      setForm(empty);
      load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add."); }
  }

  async function setStatus(p: Professional, status: ProfessionalStatus) {
    const updated = await api.admin.setProfessionalStatus(p.id, status);
    setList((xs) => xs.map((x) => (x.id === p.id ? updated : x)));
  }

  async function remove(p: Professional) {
    await api.admin.removeProfessional(p.id);
    setList((xs) => xs.filter((x) => x.id !== p.id));
  }

  const count = (s: ProfessionalStatus) => list.filter((p) => p.status === s).length;

  return (
    <>
      <PageHeader title="Volunteer experts" subtitle="Only verified experts appear in the survivor app."
        action={<Button icon="userAdd" onClick={() => setOpen(true)}>Add expert</Button>} />

      <Card className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <div className="flex gap-1">
            {(["all", "pending", "verified", "suspended"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize ${filter === f ? "bg-primary text-white" : "text-muted hover:bg-secondary"}`}>
                {f}{f !== "all" && ` (${count(f)})`}
              </button>
            ))}
          </div>
          <div className="relative">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, body, licence…" className={`${inputCls} w-64 pl-9`} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Expert</th><th className="px-4 py-3">Languages</th><th className="px-4 py-3">Licensing body</th>
                <th className="px-4 py-3">Licence no.</th><th className="px-4 py-3">Availability</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No experts here.</td></tr>}
              {shown.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-xs capitalize text-muted">{p.role.replace("_", " ")}</p>
                  </td>
                  <td className="px-4 py-3 uppercase">{p.languages.join(", ")}</td>
                  <td className="px-4 py-3">{p.verifiedBy}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.licenceNo}</td>
                  <td className="px-4 py-3">{p.availability || "—"}</td>
                  <td className="px-4 py-3"><Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {p.status !== "verified" && <Button small variant="soft" icon="verified" onClick={() => setStatus(p, "verified")}>Verify</Button>}
                      {p.status === "verified" && <Button small variant="ghost" icon="userBlock" onClick={() => setStatus(p, "suspended")}>Suspend</Button>}
                      <ConfirmButton label="Remove" onConfirm={() => remove(p)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Add volunteer expert" onClose={() => setOpen(false)}>
        <form onSubmit={add} className="flex flex-col gap-4">
          <SyntheticNote />
          <Field label="Full name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Test Doctor 05" className={inputCls} /></Field>
          <Field label="Role">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as ProfessionalRole })} className={inputCls}>
              {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </Field>
          <Field label="Languages">
            <div className="flex flex-wrap gap-2">
              {LANGS.map((l) => {
                const on = form.languages.includes(l.id);
                return (
                  <button key={l.id} type="button"
                    onClick={() => setForm({ ...form, languages: on ? form.languages.filter((x) => x !== l.id) : [...form.languages, l.id] })}
                    className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary text-white" : "border-line"}`}>{l.label}</button>
                );
              })}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Licensing body"><input value={form.verifiedBy} onChange={(e) => setForm({ ...form, verifiedBy: e.target.value })} required placeholder="Sample Medical Association" className={inputCls} /></Field>
            <Field label="Licence number"><input value={form.licenceNo} onChange={(e) => setForm({ ...form, licenceNo: e.target.value })} required placeholder="MOH-TEST-0005" className={inputCls} /></Field>
          </div>
          <Field label="Availability"><input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="Weekdays 18:00–20:00" className={inputCls} /></Field>
          <p className="text-xs text-muted">New experts start as <b>pending</b>. Verify their licence with the licensing body, then press Verify.</p>
          <ErrorNote message={error} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" icon="add">Add expert</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
