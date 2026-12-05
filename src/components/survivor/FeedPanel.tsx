"use client";
import Icon from "@/components/shared/Icon";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Lang, Post } from "@/lib/types";

export default function FeedPanel({ lang }: { lang: Lang }) {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => { api.posts().then(setPosts).catch(() => setPosts([])); }, []);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{t(lang, "feed.title")}</h2>
      {posts.map((p) => (
        <article key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {p.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.imageUrl} alt={p.imageAlt ?? ""} className="aspect-[16/9] w-full object-cover" />
          )}
          <div className="p-4">
          <p className="flex items-center gap-1 text-xs font-semibold uppercase text-muted"><Icon name={p.kind === "event" ? "calendar" : "tip"} size={14} /> {p.kind === "event" ? "Event" : "Tip"}</p>
          <p className="mt-1 font-semibold">{p.title}</p>
          <p className="mt-1 text-sm text-primary">{p.body}</p>
          {p.kind === "event" && <p className="mt-2 text-xs">{p.date} · {p.place}</p>}
          </div>
        </article>
      ))}
    </section>
  );
}
