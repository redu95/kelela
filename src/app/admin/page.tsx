"use client";
import Icon from "@/components/shared/Icon";
import { useState } from "react";
import { api } from "@/lib/api";

// Demo admin: add posts/events to the survivor News tab. Add auth before any real use.
export default function AdminPage() {
  const [kind, setKind] = useState<"post" | "event">("post");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [msg, setMsg] = useState("");

  async function publish() {
    if (!title || !body) return;
    await api.addPost({ kind, title, body, date: date || undefined, place: place || undefined });
    setTitle(""); setBody(""); setDate(""); setPlace("");
    setMsg("Published ✓");
    setTimeout(() => setMsg(""), 2000);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col gap-3 bg-slate-100 p-6 text-slate-800">
      <h1 className="flex items-center gap-2 text-2xl font-bold"><Icon name="shield" size={28} /> Kelela Admin – Posts & Events</h1>
      <select value={kind} onChange={(e) => setKind(e.target.value as "post" | "event")} className="rounded-lg border bg-white px-3 py-2">
        <option value="post">Post / tip</option>
        <option value="event">Event</option>
      </select>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="rounded-lg border bg-white px-3 py-2" />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Body" rows={4} className="rounded-lg border bg-white px-3 py-2" />
      {kind === "event" && (
        <>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border bg-white px-3 py-2" />
          <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Place" className="rounded-lg border bg-white px-3 py-2" />
        </>
      )}
      <button onClick={publish} className="rounded-lg bg-slate-800 py-2 font-semibold text-white">Publish</button>
      <p className="text-sm text-green-700">{msg}</p>
    </main>
  );
}
