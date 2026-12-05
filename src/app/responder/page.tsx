import type { Metadata } from "next";
import AlertBoard from "@/components/responder/AlertBoard";

export const metadata: Metadata = { title: "Kelela – Responder Dashboard" };

// Demo: no login. Real version: verified org accounts with MFA + role-based access.
export default function ResponderPage() {
  return (
    <div className="min-h-screen bg-slate-100">
      <AlertBoard />
    </div>
  );
}
