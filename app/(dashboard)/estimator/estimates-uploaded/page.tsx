import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { getEstimator, getUploadedEstimates } from "@/lib/fetchers";
import { UploadEstimateDataTable } from "@/components/dashboard/upload-estimate-table";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const estimator = await getEstimator(session?.user.id);
  if (!estimator) {
    notFound();
  }

  const estimates = await getUploadedEstimates(
    estimator.mechanicId,
    "estimator"
  );

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Uploaded Estimates</h2>
      <UploadEstimateDataTable role={session.user.role} data={estimates} />
    </Section>
  );
}
