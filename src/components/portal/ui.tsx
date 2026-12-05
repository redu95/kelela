"use client";
// Small UI kit for the partner portal (admin + responders). Uses the Kelela palette.
import { useState } from "react";
import Icon, { type IconName } from "@/components/shared/Icon";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

export function Button({
  children, onClick, variant = "primary", icon, type = "button", disabled, small,
}: {
  children?: React.ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger" | "soft";
  icon?: IconName; type?: "button" | "submit"; disabled?: boolean; small?: boolean;
}) {
  const styles = {
    primary: "bg-primary text-white hover:bg-ink",
    soft: "bg-secondary text-primary hover:bg-line",
    ghost: "bg-transparent text-primary hover:bg-secondary",
    danger: "bg-red-50 text-red-700 hover:bg-red-100",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-xl font-semibold transition disabled:opacity-40 ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"} ${styles}`}>
      {icon && <Icon name={icon} size={small ? 14 : 18} />}
      {children}
    </button>
  );
}

const BADGE = {
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  pink: "bg-secondary text-primary",
  grey: "bg-slate-100 text-slate-600",
};
export function Badge({ children, tone = "pink" }: { children: React.ReactNode; tone?: keyof typeof BADGE }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[tone]}`}>{children}</span>;
}

export function StatCard({ label, value, icon, tone = "pink" }: { label: string; value: number | string; icon: IconName; tone?: "pink" | "red" | "amber" }) {
  const ring = { pink: "bg-secondary text-primary", red: "bg-red-50 text-red-700", amber: "bg-amber-50 text-amber-700" }[tone];
  return (
    <Card className="flex items-center gap-4">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${ring}`}><Icon name={icon} size={24} /></span>
      <div>
        <p className="text-3xl font-bold text-ink">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </div>
    </Card>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-secondary";

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-secondary" aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Two-click confirm for destructive actions (no browser confirm dialogs). */
export function ConfirmButton({ label, confirmLabel = "Confirm", onConfirm, icon = "trash" }: { label: string; confirmLabel?: string; onConfirm: () => void; icon?: IconName }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="inline-flex gap-1">
      <Button small variant="danger" onClick={() => { setArmed(false); onConfirm(); }}>{confirmLabel}</Button>
      <Button small variant="ghost" onClick={() => setArmed(false)}>Cancel</Button>
    </span>
  ) : (
    <Button small variant="ghost" icon={icon} onClick={() => setArmed(true)}>{label}</Button>
  );
}

export function ErrorNote({ message }: { message: string }) {
  if (!message) return null;
  return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>;
}

export function SyntheticNote() {
  return (
    <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
      <b>SYNTHETIC DATA ONLY.</b> Never enter a real person&apos;s details in this demo.
    </p>
  );
}
