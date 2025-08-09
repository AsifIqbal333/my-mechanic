import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { UploadEstimateDataTable } from "@/components/dashboard/upload-estimate-table";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await prisma.uploadEstimate.findMany({
    where: {
      query: {
        email: session.user.email,
      },
    },
    include: {
      query: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const estimates = data.map((estimate) => ({
    id: estimate.id,
    mechanicId: estimate.mechanicId,
    viewed: estimate.viewed,
    email: estimate.query.email,
    zip: estimate.query.zipCode,
    createdAt: estimate.createdAt,
  }));

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Uploaded Estimates</h2>
      <UploadEstimateDataTable role={session.user.role} data={estimates} />
    </Section>
  );
}
