import { redirect } from "next/navigation";
import ReferralsBoard from "@/components/responder/ReferralsBoard";
import { currentOrg, toPublic } from "@/lib/auth";

export default async function ReferralsPage() {
  const acc = await currentOrg();
  if (!acc) redirect("/login?next=/responder/referrals");
  return <ReferralsBoard account={toPublic(acc)} />;
}
