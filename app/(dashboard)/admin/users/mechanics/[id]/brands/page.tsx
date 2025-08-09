import Section from "@/components/website/section";
import React from "react";
import { fetchMakes, fetchMechanicMakes, getCategories } from "@/lib/fetchers";
import { Make } from "@/prisma/client";
import DataTable from "./data-table";
import BackLink from "@/components/back-link";
import { MechanicMakeRelation } from "@/types";

export default async function MechanicsBrands({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const data: Make[] = await fetchMakes(true);
  const brands: MechanicMakeRelation[] = await fetchMechanicMakes(params.id);
  const categories = await getCategories();

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">
          Services Offer For Brands/Makes
        </h2>
        <BackLink link={`/admin/users/mechanics`} />
      </div>
      <DataTable
        data={data}
        brands={brands}
        userId={params.id}
        categories={categories}
      />
    </Section>
  );
}
