import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUploadedEstimates } from "@/lib/fetchers";
import { UploadEstimate, columns } from "./columns";
import { UploadEstimateDataTable } from "@/components/dashboard/upload-estimate-table";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const estimates = await getUploadedEstimates(session.user.id);

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Uploaded Estimates</h2>
      <UploadEstimateDataTable role={session.user.role} data={estimates} />
    </Section>
  );
}
