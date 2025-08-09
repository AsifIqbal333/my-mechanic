import Section from "@/components/website/section";
import React from "react";
import { columns } from "./columns";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchMechanicServiceArea, fetchServiceAreas } from "@/lib/fetchers";
import { DataTable } from "./data-table";

export default async function ServiceArea() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await fetchServiceAreas();
  const mechanicServiceAreas = await fetchMechanicServiceArea(session.user.id);

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">
        Zip codes of areas you provided services
      </h2>
      <DataTable
        data={data}
        mechanicServiceAreas={mechanicServiceAreas}
        mechanicId={session.user.id}
      />
    </Section>
  );
}
