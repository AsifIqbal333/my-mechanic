import Section from "@/components/website/section";
import { getSession } from "@/lib/auth";
import { getWaitlistByUser } from "@/lib/garages";
import { notFound, redirect } from "next/navigation";
import WaitTable from "./wait-table";

export default async function Waitlist() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await getWaitlistByUser(session.user.id);

  return (
    <Section className="!pr-5">
      <h2 className="text-xl text-theme-blue mb-1">Wait List</h2>
      <WaitTable data={data} />
    </Section>
  );
}
