import Section from "@/components/website/section";
import { getEstimateRequestsFormatted } from "@/lib/fetchers";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateRequestDataTable } from "@/components/dashboard/estimate-request-table";

export default async function EstimateRequests() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await getEstimateRequestsFormatted();

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Estimate Requests</h2>
      <EstimateRequestDataTable role={session.user.role} data={data} />
    </Section>
  );
}
