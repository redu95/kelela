"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/shared/Icon";
import { Badge, Button, Card, ConfirmButton, ErrorNote, Field, PageHeader, SyntheticNote, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import type { Post } from "@/lib/types";

const empty = { kind: "event" as Post["kind"], title: "", body: "", date: "", place: "", imageUrl: "", imageAlt: "" };

/** Resize & re-encode in the browser: max 1200px, JPEG 80%. Re-encoding also strips EXIF/GPS metadata. */
async function toSafeDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8);
}

export default function EventsAdmin() {
  const [list, setList] = useState<Post[]>([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const load = () => api.admin.events().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api.admin.addEvent({
        kind: form.kind, title: form.title, body: form.body,
        date: form.kind === "event" ? form.date : undefined,
        place: form.kind === "event" ? form.place || undefined : undefined,
        imageUrl: form.imageUrl || undefined,
        imageAlt: form.imageAlt || undefined,
      });
      setForm({ ...empty, kind: form.kind });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not publish."); }
  }

  async function remove(p: Post) {
    await api.admin.removeEvent(p.id);
    setList((xs) => xs.filter((x) => x.id !== p.id));
  }

  return (
    <>
      <PageHeader title="Events & posts" subtitle="Everything here appears in the survivor app's News tab." />
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-bg text-xs uppercase tracking-wider text-muted">
                <tr><th className="px-4 py-3">Type</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">When / where</th><th className="px-4 py-3">Published</th><th className="px-4 py-3 text-right" /></tr>
              </thead>
              <tbody>
                {list.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">Nothing published yet.</td></tr>}
                {list.map((p) => (
                  <tr key={p.id} className="border-t border-line align-top">
                    <td className="px-4 py-3">
                      {p.kind === "event"
                        ? <Badge tone={(p.date ?? "") >= today ? "pink" : "grey"}>{(p.date ?? "") >= today ? "Upcoming event" : "Past event"}</Badge>
                        : <Badge tone="grey">Post</Badge>}
                    </td>
                    <td className="max-w-sm px-4 py-3">
                      {p.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt={p.imageAlt ?? ""} className="mb-2 h-16 w-28 rounded-lg object-cover" />
                      )}
                      <p className="font-semibold text-ink">{p.title}</p>
                      <p className="line-clamp-2 text-xs text-muted">{p.body}</p>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {p.kind === "event" ? (<><p className="flex items-center gap-1"><Icon name="calendar" size={14} /> {p.date}</p>{p.place && <p className="flex items-center gap-1 text-muted"><Icon name="location" size={14} /> {p.place}</p>}</>) : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right"><ConfirmButton label="Delete" onConfirm={() => remove(p)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-ink"><Icon name="calendarAdd" /> Publish</h2>
          <form onSubmit={publish} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-bg p-1">
              {(["event", "post"] as const).map((k) => (
                <button key={k} type="button" onClick={() => setForm({ ...form, kind: k })}
                  className={`rounded-lg py-2 text-sm font-semibold ${form.kind === k ? "bg-white text-primary shadow-sm" : "text-muted"}`}>
                  {k === "event" ? "Event" : "Post / tip"}
                </button>
              ))}
            </div>
            <Field label="Title"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={120} className={inputCls} /></Field>
            <Field label="Description"><textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required rows={4} maxLength={1000} className={inputCls} /></Field>
            {form.kind === "event" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date"><input type="date" value={form.date} min={today} onChange={(e) => setForm({ ...form, date: e.target.value })} required className={inputCls} /></Field>
                <Field label="Place" hint="Public venues only – never a shelter address."><input value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} className={inputCls} /></Field>
              </div>
            )}
            <Field label="Image (optional)" hint="JPEG/PNG/WebP. Resized in your browser; location data is removed. Never use photos of real survivors or children.">
              {form.imageUrl ? (
                <div className="flex items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.imageUrl} alt="" className="h-24 w-40 rounded-xl object-cover" />
                  <Button small variant="ghost" icon="trash" onClick={() => setForm({ ...form, imageUrl: "", imageAlt: "" })}>Remove</Button>
                </div>
              ) : (
                <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try { setForm({ ...form, imageUrl: await toSafeDataUrl(f) }); } catch { setError("Could not read that image."); }
                  }} />
              )}
            </Field>
            {form.imageUrl && (
              <Field label="Image description" hint={'For screen readers, e.g. "Women at a community talk"'}>
                <input value={form.imageAlt} onChange={(e) => setForm({ ...form, imageAlt: e.target.value })} maxLength={140} className={inputCls} />
              </Field>
            )}
            <SyntheticNote />
            <ErrorNote message={error} />
            <Button type="submit" icon="megaphone">{saved ? "Published ✓" : "Publish"}</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
