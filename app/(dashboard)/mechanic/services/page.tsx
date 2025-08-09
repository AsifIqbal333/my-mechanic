import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchMechanicServices } from "@/lib/fetchers";
import { DataTable } from "./data-table";
import { MechanicServiceRelation } from "@/types";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const services: MechanicServiceRelation[] = await fetchMechanicServices(
    session.user.id
  );

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Services Offer</h2>
      </div>
      <DataTable services={services} />
    </Section>
  );
}
