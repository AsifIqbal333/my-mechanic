import Section from "@/components/website/section";
import { fetchMakes, getUserVehciles } from "@/lib/fetchers";
import { Make } from "@/prisma/client";
import React from "react";
import { DataTable } from "./data-table";
import CustomerAddVehicle from "@/components/dashboard/customer-add-vehicle";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UserVehicles } from "@/types";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: UserVehicles[] = await getUserVehciles(session.user.id);
  const makes: Make[] = await fetchMakes();

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Vehicles</h2>
        <CustomerAddVehicle makes={makes} userId={session.user.id} />
      </div>
      <DataTable data={data} userId={session.user.id} />
    </Section>
  );
}
