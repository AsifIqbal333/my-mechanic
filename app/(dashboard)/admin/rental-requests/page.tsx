import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getFormattedRentalCarRequests } from "@/lib/fetchers";
import { FormattedRentalCarRequest } from "@/types";
import { DataTable } from "./data-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: FormattedRentalCarRequest[] =
    await getFormattedRentalCarRequests();

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-2">Rental Requests</h2>
      <DataTable data={data} />
    </Section>
  );
}
