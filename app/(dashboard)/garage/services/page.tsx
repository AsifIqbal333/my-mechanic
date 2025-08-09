import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchServices } from "@/lib/fetchers";
import { DataTable } from "./data-table";
import { Service } from "@/prisma/client";
import { getGarageServicesIds } from "@/lib/garages";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const services: Service[] = await fetchServices();
  const garageServicesIds: string[] = await getGarageServicesIds(
    session.user.id
  );

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Services Offer</h2>
      </div>
      <DataTable services={services} garageServicesIds={garageServicesIds} />
    </Section>
  );
}
