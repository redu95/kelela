"use client";
// Makes the disguised app installable ("Add to Home Screen") with its NEUTRAL calendar name & icon.
// Injected only on the survivor route "/kelela" – never on the public site, so the public page
// never reveals the disguise. No service worker: nothing is cached on her phone.
import { useEffect } from "react";

export default function InstallMeta() {
  useEffect(() => {
    const tags: HTMLElement[] = [];
    const add = (tag: string, attrs: Record<string, string>) => {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.appendChild(el);
      tags.push(el);
    };
    add("link", { rel: "manifest", href: "/app/manifest.webmanifest" });
    add("link", { rel: "apple-touch-icon", href: "/app/icon-192.png" });
    add("meta", { name: "apple-mobile-web-app-title", content: "Chereka" });
    add("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
    return () => tags.forEach((t) => t.remove());
  }, []);
  return null;
}
