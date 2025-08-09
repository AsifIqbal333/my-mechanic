import {
  getEstimateRequest,
  getEstimatorOfMechanic,
  getLabourTime,
  getMechanic,
  getMessages,
  getTransportId,
  getUser,
  getUserWallet,
} from "@/lib/fetchers";
import React from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateRequestWithRelation } from "@/types";
import ServiceRequest from "@/components/dashboard/service-request";
import { log } from "node:console";
import { Mechanic, MechanicEstimate, User, Wallet } from "@/prisma/client";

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
    params.id,
    session.user.id
  );

  if (!estiamteRequest) {
    notFound();
  }

  const mechanicEstimate = estiamteRequest.mechanicEstimates.find(
    (item: MechanicEstimate) => item.mechanicId === session.user.id
  );

  const labourTime = await getLabourTime(
    estiamteRequest.serviceId,
    estiamteRequest.vehicle?.generationCode!
  );

  const estimator = await getEstimatorOfMechanic(session.user.id);
  const messages = await getMessages(estiamteRequest.id, "estimate-request");
  const chatProps = {
    userId: session.user.id,
    estimateRequestId: estiamteRequest.id,
    uploadEstimateId: "",
    senderId: mechanicEstimate.mechanicId,
    receiverId: estimator?.userId!,
    name: mechanicEstimate.mechanic.name,
    messages,
    sender: "mechanic",
  };

  const wallet = (await getUserWallet(session.user.id)) as Wallet;
  const mechanic = (await getMechanic(session.user.id)) as Mechanic;

  return (
    <ServiceRequest
      estiamteRequest={estiamteRequest}
      mechanicEstimate={mechanicEstimate}
      labourTime={labourTime}
      chatProps={chatProps}
      role="mechanic"
      mechanicId={session.user.id}
      wallet={wallet}
      hourlyRate={mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null}
    />
  );
}
