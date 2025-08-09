import Section from "@/components/website/section";
import React from "react";
import { columns } from "./columns";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getEstimateRequestsFormatted } from "@/lib/fetchers";
import { EstimateRequestDataTable } from "@/components/dashboard/estimate-request-table";

export default async function EstimateRequests() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await getEstimateRequestsFormatted(session.user.id);

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Estimate Requests</h2>
      <EstimateRequestDataTable role={session.user.role} data={data} />
    </Section>
  );
}
