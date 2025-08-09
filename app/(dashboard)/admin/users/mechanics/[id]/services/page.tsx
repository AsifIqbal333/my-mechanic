import Section from "@/components/website/section";
import React from "react";
import { fetchMechanicServices, getServices } from "@/lib/fetchers";
import { MechanicService, Service } from "@/prisma/client";
import DataTable from "./data-table";
import BackLink from "@/components/back-link";

export default async function MechanicsBrands({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const services: Service[] = await getServices("all", true);
  const mechanicServices: MechanicService[] = await fetchMechanicServices(
    params.id,
    false
  );

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Services Offer</h2>
        <BackLink link={`/admin/users/mechanics`} />
      </div>
      <DataTable
        services={services}
        brands={mechanicServices}
        userId={params.id}
      />
    </Section>
  );
}
