import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { EstimateRequestDataTable } from "@/components/dashboard/estimate-request-table";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const requests = await prisma.estimateRequest.findMany({
    where: {
      query: {
        email: session.user.email,
      },
    },
    include: {
      service: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const data = requests.map((request) => ({
    id: request.id,
    mechanicId: "",
    type: request.service.type.replaceAll("-", " "),
    service: request.service.name,
    zip: request.zip,
    phone: request.phone,
    viewed: true,
    status: request.status,
    createdAt: request.createdAt.toLocaleString("en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Estimate Requests</h2>
      <EstimateRequestDataTable role={session.user.role} data={data} />
    </Section>
  );
}
