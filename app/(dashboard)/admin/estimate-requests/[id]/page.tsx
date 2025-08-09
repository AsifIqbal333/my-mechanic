import {
  getEstimateRequest,
  getEstimatorOfMechanic,
  getMessages,
} from "@/lib/fetchers";
import React from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateRequestWithRelation } from "@/types";
import ServiceRequest from "@/components/dashboard/service-request";

export default async function EstimateRequest({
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

  // const estimator = await getEstimatorOfMechanic(estiamteRequest.mechanicId);
  // const messages = await getMessages(estiamteRequest.id, "estimate-request");
  // const chatProps = {
  //   userId: estiamteRequest.mechanicId,
  //   estimateRequestId: estiamteRequest.id,
  //   uploadEstimateId: "",
  //   senderId: estiamteRequest.mechanicId,
  //   receiverId: estimator?.userId!,
  //   name: estiamteRequest.mechanic.name,
  //   isAdmin: true,
  //   messages,
  //   sender: "",
  // };

  return (
    <ServiceRequest
      estiamteRequest={estiamteRequest}
      role="admin"
      // chatProps={chatProps}
      showChat={false}
    />
  );
}
