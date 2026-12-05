import { redirect } from "next/navigation";
import AlertBoard from "@/components/responder/AlertBoard";
import { currentOrg, toPublic } from "@/lib/auth";

export default async function ResponderPage() {
  const acc = await currentOrg();
  if (!acc) redirect("/login?next=/responder");
  return <AlertBoard account={toPublic(acc)} />;
}
