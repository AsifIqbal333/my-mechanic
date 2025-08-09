import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchMakes } from "@/lib/fetchers";
import DataTable from "./data-table";
import { GarageMakeRelation } from "@/types";
import { Make } from "@/prisma/client";
import { getGarageMakesIds } from "@/lib/garages";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: Make[] = await fetchMakes();
  const garageMakesIds: string[] = await getGarageMakesIds(session.user.id);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">
          Services Offer For Brands/Makes
        </h2>
      </div>
      <DataTable data={data} garageMakesIds={garageMakesIds} />
    </Section>
  );
}
