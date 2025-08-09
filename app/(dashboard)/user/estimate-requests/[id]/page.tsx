import {
  getEstimateRequest,
  getEstimatorOfMechanic,
  getMessages,
} from "@/lib/fetchers";
import React from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateRequestWithRelation, ServiceWithRelation } from "@/types";
import ServiceRequest from "@/components/dashboard/service-request";

export default async function page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const estiamteRequest: EstimateRequestWithRelation = await getEstimateRequest(
    params.id
  );

  if (!estiamteRequest) {
    notFound();
  }

  return (
    <ServiceRequest
      estiamteRequest={estiamteRequest}
      role="customer"
      showChat={false}
    />
  );
}
