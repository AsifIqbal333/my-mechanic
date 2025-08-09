import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getServices, fetchMakes, getCategories } from "@/lib/fetchers";
import Section from "@/components/website/section";
import BackLink from "@/components/back-link";
import AddVehicle from "@/components/dashboard/add-vehicle";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const services = await getServices();
  const makes = await fetchMakes();
  const categories = await getCategories();

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-2">New Vehcile</h2>
        <BackLink link={`/admin/vehicles`} />
      </div>
      <AddVehicle services={services} makes={makes} categories={categories} />
    </Section>
  );
}
