import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Mechanic } from "@/prisma/client";
import { HourlyRate } from "@/components/forms/hourly-rate";
import { getMechanic } from "@/lib/fetchers";

export default async function MyAccount() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const mechanic = (await getMechanic(session.user.id)) as Mechanic;

  return (
    <>
      <HourlyRate
        mechanicRate={mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null}
      />
    </>
  );
}
