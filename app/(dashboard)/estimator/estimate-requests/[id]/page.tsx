import {
  getEstimateRequest,
  getLabourTime,
  getEstimatorMechanic,
  getMessages,
  getTransportId,
  getMechanic,
} from "@/lib/fetchers";
import React from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateRequestWithRelation } from "@/types";
import ServiceRequest from "@/components/dashboard/service-request";
import { MechanicEstimate, Mechanic } from "@/prisma/client";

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

  const estimator = await getEstimatorMechanic(session.user.id);

  if (!estimator) {
    notFound();
  }

  const estiamteRequest: EstimateRequestWithRelation = await getEstimateRequest(
    params.id,
    estimator.mechanicId
  );

  if (!estiamteRequest) {
    notFound();
  }

  const mechanicEstimate = estiamteRequest.mechanicEstimates.find(
    (item: MechanicEstimate) => item.mechanicId === estimator.mechanicId
  );

  const transportId = (await getTransportId(
    estiamteRequest.vehicleId
  )) as string;
  const labourTime = await getLabourTime(
    estiamteRequest.serviceId,
    transportId
  );

  const messages = await getMessages(estiamteRequest.id, "estimate-request");
  const chatProps = {
    userId: session.user.id,
    estimateRequestId: estiamteRequest.id,
    uploadEstimateId: "",
    senderId: session.user.id,
    receiverId: estimator.mechanicId,
    name: session.user.name,
    messages,
    sender: "estimator",
  };

  const mechanic = (await getMechanic(estimator.mechanicId)) as Mechanic;

  return (
    <ServiceRequest
      estiamteRequest={estiamteRequest}
      mechanicEstimate={mechanicEstimate}
      chatProps={chatProps}
      labourTime={labourTime}
      role="estimator"
      mechanicId={estimator.mechanicId}
      hourlyRate={mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null}
    />
  );
}
