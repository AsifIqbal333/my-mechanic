import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Garage } from "@/prisma/client";
import { getGarageByUser } from "@/lib/garages";
import { GarageForm } from "@/components/forms/garage-form";

export default async function MyAccount() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const garage = (await getGarageByUser(session.user.id)) as Garage;

  return <GarageForm garage={garage} />;
}
